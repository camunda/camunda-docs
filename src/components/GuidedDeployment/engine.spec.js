// @ts-check

const model = require("./model");
const engine = require("./engine");

/** @param {import("./engine").Choices} choices @param {string} question */
const optionStates = (choices, question) =>
  Object.fromEntries(
    engine
      .resolve(choices)
      .questions[question].options.map((o) => [o.option.id, o])
  );

describe("model", () => {
  const order = model.questionOrder;
  /** @param {import("./model").Condition | undefined} condition */
  const keys = (condition) => Object.keys(condition ?? {});

  it("only lets questions depend on earlier questions", () => {
    for (const question of model.questions) {
      const position = order.indexOf(question.id);
      const referenced = [
        ...keys(question.appliesWhen),
        ...question.options.flatMap((o) => [
          ...(o.requires ?? []).flatMap((r) => [
            ...keys(r.needs),
            ...keys(r.when),
          ]),
          ...(o.defaultWhen ?? []).flatMap(keys),
        ]),
      ];
      for (const id of referenced) {
        expect(order.indexOf(id)).toBeGreaterThanOrEqual(0);
        expect(order.indexOf(id)).toBeLessThan(position);
      }
      for (const option of question.options) {
        for (const id of keys(option.excludes)) {
          expect(order.indexOf(id)).toBeGreaterThan(position);
        }
      }
    }
  });

  it("references existing questions, options, steps, and pages", () => {
    /** @param {import("./model").Condition | undefined} condition */
    const check = (condition) => {
      for (const [question, options] of Object.entries(condition ?? {})) {
        for (const option of options) {
          expect(engine.findOption(question, option)).toBeDefined();
        }
      }
    };
    for (const question of model.questions) {
      expect(model.stepsById[question.step].questions).toContain(question.id);
      expect(model.pagesById[question.page]).toBeDefined();
      check(question.appliesWhen);
      for (const option of question.options) {
        check(option.excludes);
        for (const r of option.requires ?? []) {
          check(r.needs);
          check(r.when);
        }
        (option.defaultWhen ?? []).forEach(check);
        for (const id of option.nearest ?? []) {
          expect(engine.findOption(question.id, id)).toBeDefined();
          expect(id).not.toBe(option.id);
        }
      }
    }
    for (const step of model.steps) {
      expect(model.pagesById[step.page].step).toBe(step.id);
    }
    for (const page of model.pages) check(page.shownWhen);
  });

  it("has one entry per question for every step and unique option ids", () => {
    expect(new Set(order).size).toBe(order.length);
    expect([...order].sort()).toEqual(model.questions.map((q) => q.id).sort());
    for (const question of model.questions) {
      const ids = question.options.map((o) => o.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("legacy keys", () => {
  it("translate to current questions and options", () => {
    for (const [key, legacy] of Object.entries(model.legacy)) {
      const target = model.questionsById[legacy.key ?? key];
      expect([key, target]).toEqual([key, expect.anything()]);
      for (const value of Object.values(legacy.values ?? {})) {
        expect(engine.findOption(target.id, value)).toBeDefined();
      }
    }
  });
});

describe("discovery questions", () => {
  it("are the six business questions, without workload or physical tenants", () => {
    const discovery = model.steps.filter((s) => s.phase === "discover");
    expect(discovery.map((s) => s.id)).toEqual([
      "capabilities",
      "users",
      "sign-in",
      "availability",
      "retention",
      "operations",
    ]);
    const ids = model.questions.map((q) => q.id.toLowerCase());
    for (const banned of ["workload", "tenant", "physical", "isolation"]) {
      expect(ids.filter((id) => id.includes(banned))).toEqual([]);
    }
  });

  it("come before the platform, the technical options, and the recommendation", () => {
    const phases = model.steps.map((s) => s.phase);
    expect(phases).toEqual([
      ...Array(6).fill("discover"),
      "platform",
      "refine",
      "recommend",
    ]);
    const position = (id) => model.questionOrder.indexOf(id);
    expect(position("operations")).toBeLessThan(position("provider"));
    expect(position("platform")).toBeLessThan(position("regions"));
  });

  it("show capabilities as checkboxes, with automation always included", () => {
    const step = model.stepsById.capabilities;
    expect(step.always).toEqual(["Automate processes"]);
    for (const id of step.questions) {
      expect(model.questionsById[id].kind).toBe("toggle");
    }
  });
});

describe("option filtering", () => {
  it("offers the platform of the operations preference only", () => {
    const platform = optionStates({}, "platform");
    expect(platform.eks.enabled).toBe(true);
    for (const id of ["rosa", "ecs", "ec2"]) {
      expect(platform[id].enabled).toBe(false);
    }
    expect(platform.ecs.reasons).toEqual([
      "Only when your team prefers managed containers",
    ]);
    expect(platform.aks.reasons).toEqual(["Runs on Microsoft Azure"]);
    expect(platform.gke.reasons).toEqual(["Runs on Google Cloud"]);
    /** @param {import("./engine").Choices} choices */
    const enabled = (choices) =>
      Object.values(optionStates(choices, "platform"))
        .filter((o) => o.enabled)
        .map((o) => o.option.id);
    expect(enabled({ operations: "kubernetes" })).toEqual(["eks"]);
    expect(enabled({ operations: "openshift" })).toEqual(["rosa"]);
    expect(enabled({ operations: "containers" })).toEqual(["ecs"]);
    expect(enabled({ operations: "vms" })).toEqual(["ec2"]);
    expect(enabled({ provider: "azure" })).toEqual(["aks"]);
    expect(enabled({ provider: "gcp" })).toEqual(["gke"]);
  });

  it("never offers Amazon ECS or Amazon EC2 to a team that chose Kubernetes", () => {
    const resolution = engine.resolve({
      operations: "kubernetes",
      platform: "ecs",
    });
    expect(resolution.values.platform).toBe("eks");
    expect(resolution.questions.platform.options[2].enabled).toBe(false);
    expect(
      engine.resolve({ operations: "kubernetes", platform: "ec2" }).values
        .platform
    ).toBe("eks");
  });

  it("offers Kubernetes only on Microsoft Azure and Google Cloud", () => {
    for (const operations of ["openshift", "containers", "vms"]) {
      const provider = optionStates({ operations }, "provider");
      expect([
        operations,
        provider.azure.enabled,
        provider.gcp.enabled,
      ]).toEqual([operations, false, false]);
    }
    expect(optionStates({}, "provider").azure.enabled).toBe(true);
    expect(
      engine.resolve({ operations: "containers", provider: "azure" }).values
    ).toMatchObject({ provider: "aws", platform: "ecs" });
  });

  it("offers Microsoft Azure and Google Cloud for standard availability only", () => {
    for (const availability of ["critical", "continuous"]) {
      const provider = optionStates({ availability }, "provider");
      expect([
        availability,
        provider.azure.enabled,
        provider.gcp.enabled,
      ]).toEqual([availability, false, false]);
      // One reason each, the first the page shows.
      expect(provider.azure.reasons).toEqual([
        "The Microsoft Azure reference architecture runs in one region only, so it can't recover from a region loss in minutes",
      ]);
      expect(provider.gcp.reasons).toEqual([
        "The Google Cloud reference architecture runs in one region only, so it can't recover from a region loss in minutes",
      ]);
      const platform = optionStates({ availability }, "platform");
      expect([
        availability,
        platform.aks.enabled,
        platform.gke.enabled,
      ]).toEqual([availability, false, false]);
    }
    const standard = optionStates({ availability: "standard" }, "provider");
    expect([standard.azure.enabled, standard.gcp.enabled]).toEqual([
      true,
      true,
    ]);
    const platform = optionStates(
      { availability: "standard", provider: "gcp" },
      "platform"
    );
    expect(platform.gke.enabled).toBe(true);
  });

  it("disables basic sign-in when Optimize or Camunda Hub need Management Identity", () => {
    for (const capability of ["analyze", "design"]) {
      const signIn = optionStates({ [capability]: "yes" }, "signIn");
      expect(signIn.builtin.enabled).toBe(false);
      expect(signIn.builtin.reasons[0]).toMatch(/Management Identity/);
      expect(signIn.oidc.enabled).toBe(true);
      expect(signIn.keycloak.enabled).toBe(true);
    }
  });

  it("disables continuous availability with Optimize", () => {
    const availability = optionStates({ analyze: "yes" }, "availability");
    expect(availability.continuous.enabled).toBe(false);
    expect(availability.continuous.reasons[0]).toMatch(/Optimize/);
  });

  it("rules out the operations preferences that can't run the components", () => {
    const withOptimize = optionStates({ analyze: "yes" }, "operations");
    expect(withOptimize.vms.enabled).toBe(false);
    expect(withOptimize.containers.enabled).toBe(false);
    expect(withOptimize.containers.reasons).toEqual([
      "Amazon ECS doesn't run Optimize",
    ]);
    expect(withOptimize.kubernetes.enabled).toBe(true);
    expect(withOptimize.openshift.enabled).toBe(true);
    const withHub = optionStates({ design: "yes" }, "operations");
    expect(withHub.vms.enabled).toBe(false);
    expect(withHub.containers.enabled).toBe(true);
    // A link or an earlier choice can't reach Amazon ECS with Optimize.
    expect(
      engine.resolve({ analyze: "yes", operations: "containers" }).values
    ).toMatchObject({ operations: "kubernetes", platform: "eks" });
    expect(
      engine.resolve(engine.withImplied({ analyze: "yes", platform: "ecs" }))
        .values.platform
    ).toBe("eks");
  });

  it("rules out the operations preferences that can't meet the availability", () => {
    /** @param {import("./engine").Choices} choices */
    const enabled = (choices) =>
      Object.values(optionStates(choices, "operations"))
        .filter((o) => o.enabled)
        .map((o) => o.option.id);
    expect(enabled({ availability: "standard", design: "yes" })).toEqual([
      "kubernetes",
      "openshift",
      "containers",
    ]);
    expect(enabled({ availability: "critical" })).toEqual([
      "kubernetes",
      "openshift",
      "containers",
    ]);
    // Amazon ECS with Camunda Hub runs in one region only.
    expect(enabled({ availability: "critical", design: "yes" })).toEqual([
      "kubernetes",
      "openshift",
    ]);
    expect(
      optionStates({ availability: "critical", design: "yes" }, "operations")
        .containers.reasons[0]
    ).toMatch(/Camunda Hub, Amazon ECS runs in one region only/);
    // Only Amazon EKS has a reference for three regions.
    expect(enabled({ availability: "continuous" })).toEqual(["kubernetes"]);
  });

  it("offers two regions only on platforms with a dual-region reference", () => {
    for (const [platform, enabled] of [
      ["eks", true],
      ["rosa", true],
      ["ecs", true],
      ["ec2", false],
    ]) {
      expect([
        platform,
        optionStates(engine.withImplied({ platform }), "regions")["2"].enabled,
      ]).toEqual([platform, enabled]);
    }
    expect(optionStates({ provider: "azure" }, "regions")["2"].enabled).toBe(
      false
    );
    expect(optionStates({ provider: "gcp" }, "regions")["2"].enabled).toBe(
      false
    );
  });

  it("offers three regions only on Amazon EKS, without Optimize", () => {
    expect(
      optionStates(engine.withImplied({ platform: "eks" }), "regions")["3"]
        .enabled
    ).toBe(true);
    expect(
      optionStates(engine.withImplied({ platform: "rosa" }), "regions")["3"]
        .enabled
    ).toBe(false);
    const withOptimize = optionStates(
      engine.withImplied({ analyze: "yes", platform: "eks" }),
      "regions"
    );
    expect(withOptimize["3"].enabled).toBe(false);
  });

  it("matches the secondary storage to the reference architectures", () => {
    expect(
      optionStates(engine.withImplied({ platform: "ecs" }), "storage").search
        .enabled
    ).toBe(false);
    const dual = optionStates(
      engine.withImplied({ platform: "eks", regions: "2" }),
      "storage"
    );
    expect(dual.search.enabled).toBe(true);
    expect(dual.rdbms.enabled).toBe(false);
    const ecsDual = optionStates(
      engine.withImplied({ platform: "ecs", regions: "2" }),
      "storage"
    );
    expect(ecsDual.rdbms.enabled).toBe(true);
    const three = optionStates(
      engine.withImplied({ platform: "eks", regions: "3" }),
      "storage"
    );
    expect(three.search.enabled).toBe(false);
    expect(three.rdbms.enabled).toBe(true);
  });

  it("requires TLS for OIDC sign-in on Amazon ECS", () => {
    const tls = optionStates(
      engine.withImplied({ signIn: "oidc", platform: "ecs" }),
      "tls"
    );
    expect(tls.http.enabled).toBe(false);
    expect(tls.http.reasons[0]).toMatch(/ACM certificate/);
    expect(
      optionStates(
        engine.withImplied({ signIn: "oidc", platform: "eks" }),
        "tls"
      ).http.enabled
    ).toBe(true);
  });

  it("keeps Management Identity whenever Optimize or Camunda Hub needs it", () => {
    const optimize = optionStates({ analyze: "yes" }, "managementPlane");
    expect(optimize.none.enabled).toBe(false);
    expect(optimize.identity.enabled).toBe(true);
    const hub = optionStates({ design: "yes" }, "managementPlane");
    expect(hub.none.enabled).toBe(false);
    expect(hub.identity.enabled).toBe(false);
    expect(hub.hub.enabled).toBe(true);
  });

  it("asks about the cross-region network only with several regions", () => {
    expect(engine.resolve({}).questions.link.applicable).toBe(false);
    expect(
      engine.resolve(engine.withImplied({ platform: "eks", regions: "2" }))
        .questions.link.applicable
    ).toBe(true);
    expect(
      engine.resolve({ provider: "gcp" }).questions.network.applicable
    ).toBe(false);
  });

  it("offers a transit gateway with two regions on ECS only", () => {
    expect(
      optionStates(
        engine.withImplied({ platform: "ecs", regions: "2" }),
        "link"
      ).tgw.enabled
    ).toBe(true);
    expect(
      optionStates(
        engine.withImplied({ platform: "eks", regions: "2" }),
        "link"
      ).tgw.enabled
    ).toBe(false);
    expect(
      optionStates(
        engine.withImplied({ platform: "rosa", regions: "2" }),
        "link"
      ).tgw.enabled
    ).toBe(false);
    expect(
      optionStates(
        engine.withImplied({ platform: "eks", regions: "3" }),
        "link"
      ).tgw.enabled
    ).toBe(true);
  });

  it("offers only the backup answers that the pinned bundles of the platform accept", () => {
    const pin = require("./release.pin.json");
    const family = pin.families["kubernetes-production-bundles"];
    const platforms = model.questionsById.platform.options.map((o) => o.id);
    /** @type {Record<string, string>} */
    const provider = { aks: "azure", gke: "gcp" };
    let checked = 0;
    for (const { key, target } of family.selector) {
      if (!target) continue;
      const [platform, regions, storage] = JSON.parse(key);
      const refused = family.targets[target].refusals
        .filter((r) => Object.keys(r.when).join() === "backup")
        .map((r) => r.when.backup);
      const resolution = engine.resolve(
        engine.withImplied({
          provider: provider[platform] ?? "aws",
          platform,
          regions,
          storage,
        })
      );
      expect(resolution.values).toMatchObject({ platform, regions, storage });
      const states = resolution.questions.backup.options;
      for (const { option, enabled, reasons } of states) {
        expect([target, option.id, enabled]).toEqual([
          target,
          option.id,
          !refused.includes(option.id),
        ]);
        if (!enabled) {
          expect(reasons).toHaveLength(1);
          expect(reasons[0]).not.toMatch(/=| on /);
        }
      }
      expect(refused).not.toContain(resolution.values.backup);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(0);
    // Every platform the bundles don't refuse keeps its answers.
    for (const option of model.questionsById.backup.options) {
      for (const r of option.requires ?? []) {
        for (const p of r.needs.platform) expect(platforms).toContain(p);
      }
    }
  });

  it("makes the bucket the only backup answer on dual-region EKS and ROSA, and no bucket the only one on single-region Kubernetes", () => {
    for (const platform of ["eks", "rosa"]) {
      const states = optionStates(
        engine.withImplied({ platform, regions: "2" }),
        "backup"
      );
      expect(states.create.enabled).toBe(true);
      expect(states.none.enabled).toBe(false);
      expect(states.none.reasons).toEqual([
        "The dual-region reference always creates the Elasticsearch snapshot bucket",
      ]);
    }
    for (const [provider, platform] of [
      ["aws", "eks"],
      ["aws", "rosa"],
      ["azure", "aks"],
      ["gcp", "gke"],
    ]) {
      const { values, questions } = engine.resolve(
        engine.withImplied({ provider, platform })
      );
      expect([platform, values.backup, questions.backup.source]).toEqual([
        platform,
        "none",
        "only",
      ]);
    }
    for (const regions of ["1", "2"]) {
      const states = optionStates(
        engine.withImplied({ platform: "ecs", regions }),
        "backup"
      );
      expect(states.create.enabled && states.none.enabled).toBe(true);
    }
  });
});

describe("recommendations", () => {
  const values = (choices) => engine.resolve(choices).values;

  it("recommend the platform from how the team runs software", () => {
    expect(values({}).platform).toBe("eks");
    expect(values({ operations: "containers" }).platform).toBe("ecs");
    expect(values({ operations: "vms" }).platform).toBe("ec2");
    expect(values({ operations: "openshift" }).platform).toBe("rosa");
    expect(values({ provider: "azure" }).platform).toBe("aks");
    expect(values({ provider: "gcp" }).platform).toBe("gke");
    // Kubernetes on AWS leaves one platform.
    expect(engine.resolve({}).questions.platform.source).toBe("only");
  });

  it("recommend sign-in from the users and the components", () => {
    expect(values({}).signIn).toBe("builtin");
    expect(values({ users: "organization" }).signIn).toBe("oidc");
    expect(values({ analyze: "yes" }).signIn).toBe("keycloak");
    expect(values({ analyze: "yes", users: "external" }).signIn).toBe("oidc");
  });

  it("recommend the regions from the availability", () => {
    expect(values({ availability: "critical" }).regions).toBe("2");
    expect(values({ availability: "continuous" }).regions).toBe("3");
    expect(values({ availability: "continuous" }).storage).toBe("rdbms");
    expect(values({ availability: "continuous" }).zones).toBe("2-2-1");
  });

  it("replace a cloud provider without a multi-region reference, and say why", () => {
    for (const [availability, regions] of [
      ["critical", "2"],
      ["continuous", "3"],
    ]) {
      for (const [provider, platform] of [
        ["azure", "aks"],
        ["gcp", "gke"],
      ]) {
        const resolution = engine.resolve({ availability, provider, platform });
        expect([availability, provider, resolution.values]).toMatchObject([
          availability,
          provider,
          { provider: "aws", platform: "eks", regions },
        ]);
        expect(resolution.dropped.map((d) => d.question)).toEqual([
          "provider",
          "platform",
        ]);
        expect(resolution.dropped[0].reason).toMatch(/runs in one region only/);
      }
    }
    expect(
      engine.resolve({ availability: "standard", provider: "azure" }).values
    ).toMatchObject({ provider: "azure", platform: "aks", regions: "1" });
  });

  it("recommend the management plane from the capabilities", () => {
    expect(values({}).managementPlane).toBe("none");
    expect(values({ analyze: "yes" }).managementPlane).toBe("identity");
    expect(values({ design: "yes" }).managementPlane).toBe("hub");
    expect(values({ analyze: "yes", design: "yes" }).managementPlane).toBe(
      "hub"
    );
  });

  it("recommend HTTPS for people outside the team", () => {
    expect(values({}).tls).toBe("http");
    expect(values({ users: "organization" }).tls).toBe("https");
    expect(values({ signIn: "oidc", operations: "containers" }).tls).toBe(
      "https"
    );
  });
});

describe("no restart", () => {
  it("replaces a platform that a new capability rules out with the nearest one, and says why", () => {
    const start = { operations: "vms", platform: "ec2", backup: "none" };
    const { choices, cleared } = engine.choose(start, "analyze", "yes");
    expect(choices).toEqual({
      analyze: "yes",
      platform: "eks",
      backup: "none",
    });
    expect(cleared.map(engine.describeCleared)).toEqual([
      'Operations: "On virtual machines" was cleared. Amazon EC2 doesn\'t run Optimize or Camunda Hub. It\'s now "On Kubernetes".',
      'Platform: "Amazon EC2" was replaced by the nearest alternative, "Amazon EKS". Only when your team prefers virtual machines. The manual installation on virtual machines doesn\'t support Optimize, Management Identity, or Camunda Hub.',
    ]);
  });

  it("moves a platform to the new cloud provider", () => {
    const { choices, cleared } = engine.choose(
      { platform: "ecs", connect: "yes" },
      "provider",
      "azure"
    );
    expect(choices).toEqual({
      provider: "azure",
      platform: "aks",
      connect: "yes",
    });
    expect(cleared[0]).toMatchObject({
      question: "platform",
      option: "ecs",
      now: "aks",
      replaced: true,
    });
  });

  it("keeps every valid choice when the availability changes", () => {
    const start = {
      tasks: "yes",
      users: "organization",
      platform: "eks",
      regions: "2",
      storage: "search",
      tls: "https",
    };
    const { choices, cleared } = engine.choose(
      start,
      "availability",
      "standard"
    );
    expect(choices).toEqual({ ...start, availability: "standard" });
    expect(cleared).toEqual([]);
  });

  it("steps back from three regions to two when Optimize is added", () => {
    const { choices, cleared } = engine.choose(
      { availability: "continuous", platform: "eks", regions: "3" },
      "analyze",
      "yes"
    );
    expect(choices.availability).toBe("critical");
    expect(choices.regions).toBe("2");
    expect(cleared.map((c) => [c.question, c.option, c.now])).toEqual([
      ["availability", "continuous", "critical"],
      ["regions", "3", "2"],
    ]);
  });

  it("clears a choice without an alternative, and says what applies now", () => {
    const { choices, cleared } = engine.choose(
      { signIn: "builtin" },
      "design",
      "yes"
    );
    expect(choices).toEqual({ design: "yes" });
    expect(engine.describeCleared(cleared[0])).toBe(
      'Sign-in: "Users that Camunda manages" was cleared. Optimize and Camunda Hub sign in through Management Identity, which needs Keycloak or an OIDC provider. It\'s now "Keycloak".'
    );
  });

  it("clears one answer without touching the others", () => {
    const { choices } = engine.choose(
      { users: "organization", operations: "openshift", platform: "rosa" },
      "users",
      undefined
    );
    expect(choices).toEqual({ operations: "openshift", platform: "rosa" });
  });
});

describe("defaults on every page", () => {
  // Earlier answers that change what later pages show by default.
  const starts = [
    {},
    { tasks: "yes", users: "organization" },
    { analyze: "yes" },
    { design: "yes", provider: "azure" },
    { availability: "critical" },
    { availability: "continuous" },
    { operations: "openshift" },
    { operations: "containers" },
    { operations: "vms" },
    { provider: "gcp" },
  ];

  it("shows an answer as selected for every question that applies", () => {
    for (const start of starts) {
      const { questions } = engine.resolve(start);
      for (const step of model.steps) {
        for (const id of step.questions) {
          const state = questions[id];
          if (!state.applicable) continue;
          const selected = state.options.filter(
            (o) => o.option.id === state.value
          );
          expect([start, id, selected.length]).toEqual([start, id, 1]);
          expect(selected[0].enabled).toBe(true);
        }
      }
    }
  });

  it("shows another option selected when earlier answers disable the plain default", () => {
    /** @type {Set<string>} */
    const replaced = new Set();
    for (const start of starts) {
      const { questions } = engine.resolve(engine.withImplied(start));
      for (const question of model.questions) {
        const state = questions[question.id];
        const plain = state.options.find((o) => o.option.default);
        if (!state.applicable || !plain || plain.enabled) continue;
        const selected = state.options.find((o) => o.option.id === state.value);
        expect([question.id, selected?.enabled]).toEqual([question.id, true]);
        replaced.add(question.id);
      }
    }
    // The cases the walk above covers, among others.
    expect([...replaced]).toEqual(
      expect.arrayContaining([
        "signIn",
        "managementPlane",
        "backup",
        "platform",
        "zones",
      ])
    );
  });

  it("records the selected answers when the reader clicks Next, as a click would", () => {
    for (const start of starts) {
      let choices = engine.resolve(start).chosen;
      let page = model.pagesById.overview;
      const visited = [];
      while (page) {
        visited.push(page.id);
        const before = engine.resolve(choices);
        const confirmed = engine.confirmPage(choices, page.id);
        const after = engine.resolve(confirmed);
        // Nothing changes but who picked the answers.
        expect(after.values).toEqual(before.values);
        expect(after.dropped).toEqual([]);
        if (page.step) {
          const step = model.stepsById[page.step];
          for (const id of step.questions) {
            const clicked = before.questions[id].applicable
              ? engine.resolve(
                  engine.choose(choices, id, before.values[id]).choices
                ).values
              : before.values;
            expect(clicked).toEqual(after.values);
            if (before.questions[id].applicable) {
              expect([id, after.questions[id].source]).toEqual([id, "chosen"]);
            }
          }
          const status = engine
            .progress(after)
            .find((s) => s.step.id === step.id)?.status;
          expect([page.id, status]).toEqual([
            page.id,
            step.questions.length ? "done" : "info",
          ]);
        }
        choices = confirmed;
        page = engine.nextPage(page.id, choices);
      }
      expect(visited).toContain("your-architecture");
      // Every decision is recorded at the end, as clicks on every page.
      expect(
        engine
          .progress(engine.resolve(choices))
          .filter((s) => s.status === "open")
      ).toEqual([]);
      expect(engine.resolve(choices).values).toEqual(
        engine.resolve(start).values
      );
    }
  });
});

describe("URL encoding", () => {
  it("encodes choices in the order of the flow", () => {
    expect(
      engine.encodeChoices({ platform: "ecs", analyze: "yes", users: "team" })
    ).toBe("analyze=yes&users=team&platform=ecs");
  });

  it("round-trips valid choices", () => {
    const choices = { design: "yes", provider: "azure", storage: "rdbms" };
    expect(engine.decodeChoices(`?${engine.encodeChoices(choices)}`)).toEqual(
      choices
    );
  });

  it("ignores unknown keys and values, and replaces forbidden combinations", () => {
    expect(engine.decodeChoices("?utm=1")).toBeUndefined();
    expect(engine.decodeChoices("?regions=4&size=large")).toEqual({});
    expect(engine.decodeChoices("?analyze=yes&platform=ec2")).toEqual({
      analyze: "yes",
      platform: "eks",
    });
    expect(engine.decodeChoices("?platform=ecs")).toEqual({
      operations: "containers",
      platform: "ecs",
    });
    expect(engine.decodeChoices("?operations=kubernetes&platform=ecs")).toEqual(
      {
        operations: "kubernetes",
        platform: "eks",
      }
    );
    // No Microsoft Azure or Google Cloud reference spans several regions.
    expect(
      engine.decodeChoices("?availability=critical&provider=azure&platform=aks")
    ).toEqual({
      availability: "critical",
      operations: "kubernetes",
      platform: "eks",
    });
    expect(
      engine.decodeChoices("?availability=continuous&platform=gke")
    ).toEqual({
      availability: "continuous",
      operations: "kubernetes",
      platform: "eks",
    });
    expect(
      engine.decodeChoices("?availability=critical&provider=gcp&regions=1")
    ).toEqual({ availability: "critical", regions: "1" });
  });

  it("translates the keys of the infrastructure-first guided deployment", () => {
    expect(
      engine.decodeChoices(
        "?regions=2&compute=ecs&storage=aurora&auth=oidc&managementPlane=deploy&dbClass=r6g"
      )
    ).toEqual({
      signIn: "oidc",
      // A platform implies its operations preference.
      operations: "containers",
      platform: "ecs",
      regions: "2",
      storage: "rdbms",
      // The ECS dual-region reference deploys the Orchestration Cluster only,
      // so the management plane is dropped.
    });
    expect(engine.withoutChoices("?compute=ecs&utm=1")).toBe("utm=1");
  });

  it("keeps other parameters when writing the choices", () => {
    expect(
      engine.searchWithChoices("?utm=1&platform=eks", { tasks: "yes" })
    ).toBe("?utm=1&tasks=yes");
    expect(engine.searchWithChoices("", {})).toBe("");
  });
});

describe("flow and progress", () => {
  it("follows the order of the pages", () => {
    const ids = [];
    let page = model.pagesById.overview;
    while (page) {
      ids.push(page.id);
      page = engine.nextPage(page.id, {});
    }
    expect(ids).toEqual(model.pages.map((p) => p.id));
    expect(engine.previousPage("recommendation", {})?.id).toBe(
      "technical-options"
    );
    expect(engine.nextPage("operations", {})?.id).toBe("platform");
    expect(engine.nextPage("technical-options", {})?.id).toBe("recommendation");
    expect(engine.nextPage("recommendation", {})?.id).toBe("your-architecture");
  });

  it("marks the capabilities done once a box is checked or cleared", () => {
    const status = (choices) =>
      engine
        .progress(engine.resolve(choices))
        .find((s) => s.step.id === "capabilities");
    expect(status({}).status).toBe("open");
    expect(status({}).selections.map((s) => s.label)).toEqual([
      "Automate processes",
    ]);
    expect(status({ analyze: "yes" }).status).toBe("done");
    expect(status({ analyze: "yes" }).selections.map((s) => s.label)).toEqual([
      "Automate processes",
      "Analyze and report",
    ]);
    expect(status({ analyze: "no" }).status).toBe("done");
  });

  it("marks a step done once every question that applies is answered", () => {
    const step = (choices, id) =>
      engine.progress(engine.resolve(choices)).find((s) => s.step.id === id);
    expect(step({}, "platform").status).toBe("open");
    expect(step({ platform: "eks" }, "platform").status).toBe("open");
    expect(step({ provider: "aws", platform: "eks" }, "platform").status).toBe(
      "done"
    );
    // On Azure, AKS is the only platform left.
    expect(step({ provider: "azure" }, "platform").status).toBe("done");
    expect(step({}, "recommendation").status).toBe("info");
  });
});
