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
        ...question.options.flatMap((o) =>
          (o.requires ?? []).flatMap((r) => [...keys(r.needs), ...keys(r.when)])
        ),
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

describe("option filtering", () => {
  it("enables every available option when nothing is chosen", () => {
    const compute = optionStates({}, "compute");
    expect(compute.eks.enabled).toBe(true);
    expect(compute.ecs.enabled).toBe(true);
    expect(compute.ec2.enabled).toBe(true);
    const storage = optionStates({}, "storage");
    expect(storage.aurora.enabled).toBe(true);
    expect(storage.opensearch.enabled).toBe(true);
  });

  it("keeps unavailable cloud providers visible but disabled", () => {
    const cloud = optionStates({}, "cloud");
    expect(Object.keys(cloud)).toEqual(["aws", "openshift", "azure", "gcp"]);
    expect(cloud.aws.enabled).toBe(true);
    expect(cloud.azure.enabled).toBe(false);
    expect(cloud.azure.reasons).toEqual(["Not part of the guided deployment"]);
  });

  it("disables Amazon EC2 for more than one region, with the reason", () => {
    const compute = optionStates({ regions: "2" }, "compute");
    expect(compute.ec2.enabled).toBe(false);
    expect(compute.ec2.reasons).toEqual(["Requires a single region"]);
    expect(compute.eks.enabled).toBe(true);
  });

  it("disables the document store after Amazon ECS, and Aurora after Amazon EC2", () => {
    expect(
      optionStates({ compute: "ecs" }, "storage").opensearch
    ).toMatchObject({
      enabled: false,
      reasons: ["Not available with Amazon ECS with Fargate"],
    });
    expect(optionStates({ compute: "ec2" }, "storage").aurora).toMatchObject({
      enabled: false,
      reasons: ["Not available with Amazon EC2"],
    });
  });

  it("requires relational storage for three regions", () => {
    const storage = optionStates({ regions: "3", compute: "eks" }, "storage");
    expect(storage.opensearch.enabled).toBe(false);
    expect(storage.aurora.enabled).toBe(true);
  });

  it("asks a question only when earlier choices raise it", () => {
    const one = engine.resolve({ regions: "1" });
    expect(one.questions.link.applicable).toBe(false);
    expect(one.questions.link.source).toBe("not-applicable");
    const two = engine.resolve({ regions: "2" });
    expect(two.questions.link.applicable).toBe(true);
    expect(two.values.link).toBe("peering");
    expect(
      engine.resolve({ compute: "eks" }).questions.raftNlb.applicable
    ).toBe(false);
    expect(engine.resolve({ compute: "ecs" }).values.raftNlb).toBe("yes");
  });

  it("falls back to the only option left", () => {
    const three = engine.resolve({ regions: "3" });
    expect(three.values.link).toBe("tgw");
    expect(three.questions.link.source).toBe("only");
    expect(engine.resolve({ regions: "2" }).values.zones).toBe("3-3");
  });

  it("applies the management plane rules to the options that follow it", () => {
    const ecsDual = optionStates(
      { regions: "2", managementPlane: "deploy" },
      "compute"
    );
    expect(ecsDual.ecs.reasons).toEqual([
      "With the management plane, requires a single region",
    ]);
    expect(ecsDual.eks.enabled).toBe(true);
    const ec2 = optionStates({ managementPlane: "deploy" }, "compute");
    expect(ec2.ec2.reasons).toEqual([
      "Camunda Hub isn't supported on Amazon EC2",
    ]);
    expect(
      optionStates({ managementPlane: "deploy" }, "compute").ecs.enabled
    ).toBe(true);
  });
});

describe("requirements before preferences", () => {
  it("asks the management plane before sign-in and compute", () => {
    const order = model.questionOrder;
    expect(order.indexOf("managementPlane")).toBeLessThan(
      order.indexOf("auth")
    );
    expect(order.indexOf("managementPlane")).toBeLessThan(
      order.indexOf("compute")
    );
    expect(order.indexOf("optimize")).toBeLessThan(order.indexOf("regions"));
    expect(order.indexOf("managementPlane")).toBeLessThan(
      order.indexOf("regions")
    );
  });

  it("makes OIDC the only sign-in with the management plane", () => {
    const states = optionStates({ managementPlane: "deploy" }, "auth");
    expect(states.basic.reasons).toEqual([
      "Camunda Hub and Management Identity need an OIDC provider",
    ]);
    const auth = engine.resolve({ managementPlane: "deploy" }).questions.auth;
    expect(auth.value).toBe("oidc");
    expect(auth.source).toBe("only");
  });

  it("clears the identity provider when the management plane goes back to none", () => {
    const { choices, cleared } = engine.choose(
      { managementPlane: "deploy", auth: "oidc", idp: "guide" },
      "managementPlane",
      "none"
    );
    expect(choices).toEqual({ managementPlane: "none", auth: "oidc" });
    expect(cleared.map((c) => c.question)).toEqual(["idp"]);
  });

  it("rules out ECS and Aurora when the reader needs Optimize", () => {
    const compute = optionStates({ optimize: "yes" }, "compute");
    expect(compute.ecs.reasons).toContain(
      "Optimize isn't available with Amazon ECS: it uses relational secondary storage"
    );
    const resolution = engine.resolve({ optimize: "yes", kubernetes: "no" });
    expect(resolution.values.compute).toBe("ec2");
    expect(resolution.values.storage).toBe("opensearch");
    expect(resolution.questions.storage.source).toBe("only");
  });

  it("rules out three regions when the reader needs Optimize", () => {
    expect(optionStates({ optimize: "yes" }, "regions")["3"].reasons).toEqual([
      "Not available with Optimize: three regions use relational secondary storage",
    ]);
    expect(optionStates({ optimize: "no" }, "regions")["3"].enabled).toBe(true);
  });

  it("recommends compute from the answers", () => {
    expect(engine.resolve({ kubernetes: "yes" }).values.compute).toBe("eks");
    expect(engine.resolve({ kubernetes: "any" }).values.compute).toBe("eks");
    const noKubernetes = engine.resolve({ kubernetes: "no" });
    expect(noKubernetes.values.compute).toBe("ecs");
    expect(noKubernetes.questions.compute.source).toBe("default");
    // Hub in two regions rules out ECS and EC2: Kubernetes is the only option.
    const hub = engine.resolve({
      kubernetes: "no",
      regions: "2",
      managementPlane: "deploy",
    });
    expect(hub.values.compute).toBe("eks");
    expect(hub.questions.compute.source).toBe("only");
  });

  it("sets production defaults from the purpose", () => {
    const production = engine.resolve({ purpose: "production" }).values;
    expect(production).toMatchObject({ tls: "https", backup: "create" });
    const evaluation = engine.resolve({ purpose: "evaluation" }).values;
    expect(evaluation).toMatchObject({ tls: "http", backup: "none" });
    // Before the reader answers, the defaults of the page stay.
    expect(engine.resolve({}).values).toMatchObject({
      tls: "http",
      backup: "create",
    });
  });
});

describe("invalidation of later choices", () => {
  it("clears the choices that an earlier change rules out, and says why", () => {
    const start = {
      regions: "1",
      compute: "ec2",
      storage: "opensearch",
    };
    expect(engine.resolve(start).dropped).toEqual([]);

    const { choices, cleared } = engine.choose(start, "regions", "2");
    expect(choices).toEqual({
      regions: "2",
      storage: "opensearch",
    });
    expect(cleared).toEqual([
      {
        question: "compute",
        option: "ec2",
        reason: "Requires a single region",
      },
    ]);
    expect(engine.describeCleared(cleared[0])).toBe(
      'Compute: "Amazon EC2" was cleared. Requires a single region.'
    );
  });

  it("cascades: a cleared answer can clear the answers after it", () => {
    const start = {
      compute: "ecs",
      storage: "aurora",
      dbClass: "t3",
      raftNlb: "no",
    };
    const { choices, cleared } = engine.choose(start, "regions", "2");
    expect(choices).toEqual({
      regions: "2",
      compute: "ecs",
      storage: "aurora",
    });
    expect(cleared.map((c) => c.question)).toEqual(["dbClass", "raftNlb"]);
  });

  it("clears an answer to a question that no longer applies", () => {
    const { choices, cleared } = engine.choose(
      { compute: "ecs", raftNlb: "no" },
      "compute",
      "eks"
    );
    expect(choices).toEqual({ compute: "eks" });
    expect(cleared).toEqual([
      { question: "raftNlb", option: "no", reason: "Only with Amazon ECS" },
    ]);
  });

  it("clears one answer without touching the others", () => {
    const { choices, cleared } = engine.choose(
      { regions: "1", compute: "ecs" },
      "regions",
      undefined
    );
    expect(choices).toEqual({ compute: "ecs" });
    expect(cleared).toEqual([]);
  });
});

describe("URL encoding", () => {
  it("encodes choices in the order of the guide", () => {
    expect(
      engine.encodeChoices({ compute: "ecs", regions: "2", cloud: "aws" })
    ).toBe("cloud=aws&regions=2&compute=ecs");
  });

  it("round-trips valid choices", () => {
    const choices = {
      regions: "2",
      vpc: "existing",
      link: "tgw",
      compute: "eks",
      storage: "aurora",
      dbClass: "serverless",
      tls: "https",
      auth: "oidc",
      zones: "3-3",
      managementPlane: "deploy",
      idp: "own",
    };
    expect(engine.decodeChoices(engine.encodeChoices(choices))).toEqual(
      choices
    );
  });

  it("ignores unknown keys and values, and drops forbidden combinations", () => {
    expect(
      engine.decodeChoices("?regions=2&compute=ec2&storage=nope&utm_source=x")
    ).toEqual({ regions: "2" });
  });

  it("returns undefined when the query string has no choices", () => {
    expect(engine.decodeChoices("?utm_source=x")).toBeUndefined();
    expect(engine.decodeChoices("")).toBeUndefined();
  });

  it("keeps other parameters when writing the choices", () => {
    expect(
      engine.searchWithChoices("?utm_source=x&compute=eks", { compute: "ecs" })
    ).toBe("?utm_source=x&compute=ecs");
    expect(engine.searchWithChoices("?compute=eks", {})).toBe("");
  });
});

describe("flow and progress", () => {
  it("follows the order of the guide and skips the management plane pages when there is no management plane", () => {
    expect(engine.nextPage("exposure", {})?.id).toBe("identity");
    expect(engine.nextPage("identity", {})?.id).toBe("orchestration-cluster");
    expect(engine.nextPage("management-plane", {})?.id).toBe(
      "identity-provider"
    );
    expect(
      engine.nextPage("management-plane", { managementPlane: "none" })?.id
    ).toBe("your-architecture");
    expect(
      engine.nextPage("camunda-hub", { managementPlane: "deploy" })?.id
    ).toBe("your-architecture");
    expect(
      engine.nextPage("management-plane", {
        managementPlane: "deploy",
        idp: "own",
      })?.id
    ).toBe("management-identity");
    expect(
      engine.previousPage("your-architecture", { managementPlane: "none" })?.id
    ).toBe("management-plane");
  });

  it("marks steps done once every question that applies is answered", () => {
    const steps = engine.progress(
      engine.resolve({ cloud: "aws", regions: "1", vpc: "create" })
    );
    const status = Object.fromEntries(steps.map((s) => [s.step.id, s.status]));
    expect(status["cloud-provider"]).toBe("done");
    expect(status.network).toBe("done");
    expect(status.compute).toBe("open");
    expect(status["object-storage"]).toBe("open");
  });

  it("shows content for unanswered questions and hides it for other answers", () => {
    expect(engine.contentApplies({ compute: ["ecs"] }, {})).toBe(true);
    expect(
      engine.contentApplies({ compute: ["ecs"] }, { compute: "ecs" })
    ).toBe(true);
    expect(
      engine.contentApplies({ compute: ["ecs"] }, { compute: "eks" })
    ).toBe(false);
  });

  it("requires a lease bucket for each zone only with Amazon ECS", () => {
    const notes = (choices) =>
      engine
        .billOfMaterials(engine.resolve(choices))
        .find((s) => s.step.id === "object-storage")?.notes;
    expect(notes({ compute: "eks" })).toEqual([]);
    expect(notes({ compute: "ec2" })).toEqual([]);
    expect(notes({ compute: "ecs" })).toEqual([
      "Required with Amazon ECS: one node ID lease bucket for each zone, in the region of the zone",
    ]);
  });

  it("makes the backup bucket optional and recommended for every compute", () => {
    for (const compute of ["eks", "ecs", "ec2"]) {
      const resolution = engine.resolve({ compute });
      expect(resolution.values.backup).toBe("create");
      expect(resolution.questions.backup.source).toBe("default");
      expect(resolution.questions.backup.options.every((o) => o.enabled)).toBe(
        true
      );
    }
  });
});

describe("questionnaire", () => {
  it("asks the requirements first and skips what has one option left", () => {
    const start = engine.questionnaire(engine.resolve({}));
    expect(start.asked.slice(0, 5)).toEqual([
      "purpose",
      "optimize",
      "managementPlane",
      "regions",
      "auth",
    ]);
    expect(start.current).toBe("purpose");
    expect(start.done).toBe(false);
    const hub = engine.questionnaire(
      engine.resolve({ managementPlane: "deploy" })
    );
    expect(hub.asked).not.toContain("auth");
    const auth = hub.decided.find((d) => d.question.id === "auth");
    expect(auth?.reason).toBe("The only option that fits your answers.");
    expect(auth?.ruledOut[0].reasons).toEqual([
      "Camunda Hub and Management Identity need an OIDC provider",
    ]);
  });

  it("is done once every asked question is answered, and explains the recommendation", () => {
    let choices = {};
    for (let i = 0; i < 30; i++) {
      const { current } = engine.questionnaire(engine.resolve(choices));
      if (!current) break;
      const state = engine.resolve(choices).questions[current];
      const option =
        state.options.find((o) => o.enabled && o.option.id === state.value) ??
        state.options.find((o) => o.enabled);
      choices = engine.choose(choices, current, option?.option.id).choices;
    }
    const result = engine.questionnaire(engine.resolve(choices));
    expect(result.done).toBe(true);
    expect(result.decided.length).toBeGreaterThan(5);
  });

  it("says why each decision was selected and what else was possible", () => {
    const result = engine.questionnaire(
      engine.resolve({
        kubernetes: "no",
        purpose: "production",
        optimize: "no",
        managementPlane: "none",
        regions: "1",
      })
    );
    const compute = result.decided.find((d) => d.question.id === "compute");
    expect(compute?.option?.id).toBe("ecs");
    expect(compute?.reason).toBe(
      "Recommended because you'd rather not operate Kubernetes."
    );
    expect(compute?.alternatives).toEqual(["Amazon EKS", "Amazon EC2"]);
  });

  it("marks decisions that nothing depends on as independent", () => {
    const decided = engine.questionnaire(
      engine.resolve({
        purpose: "production",
        optimize: "no",
        managementPlane: "none",
        regions: "1",
        auth: "basic",
        vpc: "create",
        kubernetes: "yes",
        storage: "aurora",
        raftNlb: "yes",
      })
    ).decided;
    const byId = Object.fromEntries(decided.map((d) => [d.question.id, d]));
    for (const id of ["vpc", "backup", "tls", "dbClass"]) {
      expect([id, byId[id].independent]).toEqual([id, true]);
    }
    expect(byId.regions.independent).toBe(false);
    expect(byId.regions.affects).toContain(
      "How are brokers and replicas laid out over zones?"
    );
    expect(byId.compute.independent).toBe(false);
    expect(byId.purpose.independent).toBe(false);
  });
});
