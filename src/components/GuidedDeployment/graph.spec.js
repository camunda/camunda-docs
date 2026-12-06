// @ts-check

const fs = require("fs");
const path = require("path");
const model = require("./model");
const engine = require("./engine");
const graph = require("./graph");

const DOCS = path.join(__dirname, "../../../docs");

/** A small deterministic random generator, so failures reproduce. */
function random(seed) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** @param {Record<string, string>} choices */
const componentsOf = (choices) =>
  graph.derive(choices).components.map((c) => c.id);

/**
 * A compact view of an architecture, for the golden recommendations.
 *
 * @param {Record<string, string>} choices
 */
function summary(choices) {
  const a = graph.derive(choices);
  return {
    platform: a.answers.platform,
    regions: a.answers.regions,
    storage: a.storage.orchestrationCluster,
    signIn: a.answers.signIn,
    components: a.components.map((c) => c.id),
    references: a.references.map((r) => `${r.id} (${r.match})`),
    gaps: a.references.flatMap((r) => r.gaps),
    warnings: a.warnings.map((w) => w.id),
  };
}

describe("component mappings", () => {
  it("always include the Orchestration Cluster, which bundles Zeebe, Operate, Tasklist, and Admin", () => {
    const architecture = graph.derive({});
    const oc = architecture.components.find(
      (c) => c.id === "orchestration-cluster"
    );
    expect(oc?.includes).toEqual(["Zeebe", "Operate", "Tasklist", "Admin"]);
    expect(componentsOf({})).toEqual([
      "orchestration-cluster",
      "secondary-storage",
      "backup",
    ]);
  });

  it("don't add Tasklist or Operate deployments for human tasks or monitoring", () => {
    expect(
      componentsOf({ tasks: "yes", monitor: "yes", signIn: "builtin" })
    ).toEqual(componentsOf({}));
  });

  it("change the capabilities, exposure, and recommendations for human tasks and monitoring", () => {
    const before = graph.derive({});
    const after = graph.derive({ tasks: "yes", monitor: "yes" });
    const oc = (a) =>
      a.components
        .find((c) => c.id === "orchestration-cluster")
        ?.because.map((b) => b.rule);
    expect(oc(before)).toEqual(["component.orchestration-cluster.always"]);
    expect(oc(after)).toEqual([
      "component.orchestration-cluster.always",
      "component.orchestration-cluster.tasks",
      "component.orchestration-cluster.monitor",
    ]);
    expect(before.exposure.map((e) => e.id)).toEqual([
      "exposure.apis",
      "exposure.tasklist.unused",
      "exposure.admin",
    ]);
    expect(after.exposure.map((e) => e.id)).toEqual([
      "exposure.apis",
      "exposure.tasklist",
      "exposure.operate",
      "exposure.admin",
    ]);
    // People in Tasklist get HTTPS and the organization's sign-in.
    expect([before.answers.tls, before.answers.signIn]).toEqual([
      "http",
      "builtin",
    ]);
    expect([after.answers.tls, after.answers.signIn]).toEqual([
      "https",
      "oidc",
    ]);
    // Monitoring alone changes the capability and exposure only.
    const monitor = graph.derive({ monitor: "yes" });
    expect([monitor.answers.tls, monitor.answers.signIn]).toEqual([
      "http",
      "builtin",
    ]);
    expect(monitor.exposure.map((e) => e.id)).toContain("exposure.operate");
  });

  it("warn when people work on tasks over plain HTTP or with built-in users", () => {
    expect(
      graph
        .derive({ tasks: "yes", signIn: "builtin", tls: "http" })
        .warnings.map((w) => w.id)
    ).toEqual(["tasks.http", "tasks.builtin"]);
  });

  it("select Optimize with Management Identity and Elasticsearch or OpenSearch, even with a relational database", () => {
    expect(componentsOf({ analyze: "yes" })).toEqual([
      "orchestration-cluster",
      "optimize",
      "management-identity",
      "keycloak",
      "secondary-storage",
      "backup",
    ]);
    const rdbms = graph.derive({ analyze: "yes", storage: "rdbms" });
    expect(rdbms.components.map((c) => c.id)).toContain("optimize-storage");
    expect(rdbms.dependencies).toContainEqual({
      from: "optimize",
      to: "optimize-storage",
      label: "Imports exported records and stores its data",
    });
    expect(rdbms.dependencies).toContainEqual({
      from: "optimize",
      to: "management-identity",
      label: "Reads permissions and tenants",
    });
  });

  it("select Camunda Hub with Management Identity, a relational database, and an identity provider", () => {
    const architecture = graph.derive({ design: "yes" });
    expect(architecture.components.map((c) => c.id)).toEqual([
      "orchestration-cluster",
      "hub",
      "management-identity",
      "keycloak",
      "secondary-storage",
      "management-database",
      "backup",
    ]);
    expect(architecture.components.map((c) => c.label)).not.toContain(
      "Web Modeler"
    );
    expect(architecture.components.map((c) => c.label)).not.toContain(
      "Console"
    );
    const hub = architecture.components.find((c) => c.id === "hub");
    expect(hub?.because.map((b) => b.rule)).toEqual(["component.hub.design"]);
  });

  it("select Connectors as a workload of the Orchestration Cluster release", () => {
    const architecture = graph.derive({ connect: "yes" });
    expect(architecture.components.map((c) => c.id)).toContain("connectors");
    expect(
      architecture.components.find((c) => c.id === "connectors")?.role
    ).toMatch(/same release/);
  });

  it("derive direct OIDC or Keycloak from sign-in, and keep Management Identity", () => {
    const oidc = graph.derive({ analyze: "yes", signIn: "oidc" });
    expect(oidc.components.map((c) => c.id)).toEqual(
      expect.arrayContaining(["management-identity", "oidc-provider"])
    );
    expect(oidc.components.map((c) => c.id)).not.toContain("keycloak");
    expect(oidc.identity.managementIdentity).toMatch(/OIDC/);
    const keycloak = graph.derive({ design: "yes", signIn: "keycloak" });
    expect(keycloak.components.map((c) => c.id)).toContain(
      "management-identity"
    );
    expect(keycloak.identity.managementIdentity).toMatch(/Keycloak/);
    expect(graph.derive({}).identity.orchestrationCluster).toMatch(/Basic/);
  });

  it("trace every component to the rules that selected it", () => {
    const architecture = graph.derive({
      analyze: "yes",
      design: "yes",
      connect: "yes",
    });
    for (const component of architecture.components) {
      expect(component.because.length).toBeGreaterThan(0);
      for (const because of component.because) {
        expect(because.rule).toMatch(/^component\./);
      }
    }
  });
});

describe("golden recommendations", () => {
  it.each([
    ["defaults", {}],
    [
      "containers on AWS with Connectors",
      { connect: "yes", operations: "containers" },
    ],
    ["virtual machines on AWS", { operations: "vms", monitor: "yes" }],
    [
      "Optimize for the organization on Amazon EKS",
      { tasks: "yes", analyze: "yes", users: "organization" },
    ],
    [
      "Optimize on a relational database on Amazon EKS",
      { analyze: "yes", storage: "rdbms" },
    ],
    [
      "Camunda Hub on Amazon ECS",
      { design: "yes", operations: "containers", signIn: "oidc" },
    ],
    ["OpenShift on AWS", { operations: "openshift", analyze: "yes" }],
    [
      "business critical on Amazon EKS",
      { availability: "critical", tasks: "yes" },
    ],
    [
      "business critical on Amazon ECS",
      { availability: "critical", operations: "containers" },
    ],
    [
      "business critical on Amazon EC2, single region with a warning",
      { availability: "critical", operations: "vms" },
    ],
    ["continuous processing on Amazon EKS", { availability: "continuous" }],
    [
      "Camunda Hub on Azure with Keycloak",
      { design: "yes", provider: "azure" },
    ],
    [
      "Azure with a relational database",
      { provider: "azure", storage: "rdbms", retention: "years" },
    ],
    [
      "business critical on Azure, single region with a warning",
      { provider: "azure", availability: "critical" },
    ],
    ["Google Cloud", { provider: "gcp", analyze: "yes", users: "external" }],
  ])("%s", (_, choices) => {
    expect(summary(choices)).toMatchSnapshot();
  });
});

describe("topology", () => {
  it("counts brokers and replicas separately, as the references do", () => {
    const three = graph.derive({ availability: "continuous" }).topology;
    // multi-region-rdbms.md: six brokers, replicas 2-2-1, replication factor 5.
    expect(three).toMatchObject({
      regions: 3,
      brokers: 6,
      brokersPerRegion: [2, 2, 2],
      replicasPerRegion: [2, 2, 1],
      replicationFactor: 5,
    });
    // aws-ecs-dual-region.md and dual-region.md: eight brokers, replication factor 4.
    expect(graph.derive({ availability: "critical" }).topology).toMatchObject({
      regions: 2,
      brokers: 8,
      replicationFactor: 4,
    });
    expect(graph.derive({}).topology).toMatchObject({
      regions: 1,
      brokers: 3,
      replicationFactor: 3,
    });
  });

  it("only offers zone layouts that a reference uses", () => {
    expect(model.questionsById.zones.options.map((o) => o.id)).toEqual([
      "1-zone",
      "4-4",
      "2-2-1",
    ]);
    expect(engine.decodeChoices("?regions=3&zones=3-3-1")).toEqual({
      regions: "3",
      zones: "2-2-1",
    });
  });
});

describe("operating preference warnings", () => {
  it.each([
    [
      "Optimize rules out Amazon ECS on AWS",
      { operations: "containers", analyze: "yes" },
      "eks",
      ["platform.operations.containers.optimize"],
    ],
    [
      "managed containers on Azure",
      { operations: "containers", provider: "azure" },
      "aks",
      ["platform.operations.mismatch"],
    ],
    ["managed containers on AWS", { operations: "containers" }, "ecs", []],
    [
      "Camunda Hub rules out Amazon EC2",
      { operations: "vms", design: "yes" },
      "eks",
      ["platform.operations.vms"],
    ],
    [
      "virtual machines on Google Cloud",
      { operations: "vms", provider: "gcp" },
      "gke",
      ["platform.operations.vms.provider"],
    ],
    [
      "OpenShift on Azure",
      { operations: "openshift", provider: "azure" },
      "aks",
      ["platform.operations.openshift"],
    ],
  ])("%s", (_, choices, platform, ids) => {
    const architecture = graph.derive(choices);
    expect(architecture.answers.platform).toBe(platform);
    expect(
      architecture.warnings
        .map((w) => w.id)
        .filter((id) => id.startsWith("platform.operations"))
    ).toEqual(ids);
  });
});

describe("wording", () => {
  it("names sign-in options in lowercase inside a sentence", () => {
    const [aks] = graph.derive({ provider: "azure" }).references;
    expect(aks.gaps[0]).toBe(
      "It doesn't configure sign-in through Basic authentication with users that Camunda manages: it uses your organization's identity provider or Keycloak."
    );
  });

  it("names the capability of a checkbox in recommendations", () => {
    expect(engine.describeApplies({ tasks: ["yes"] })).toBe("Human tasks");
    expect(engine.describeApplies({ analyze: ["no"] })).toBe(
      "without analyze and report"
    );
  });
});

describe("cross-provider paths", () => {
  it("recommend a reference architecture on every provider", () => {
    for (const provider of ["aws", "azure", "gcp"]) {
      const architecture = graph.derive({ provider });
      expect(architecture.references.length).toBeGreaterThan(0);
      expect(architecture.references[0].id.split("-")[0]).toBe(provider);
    }
  });

  it("say when a platform has guidance but no Terraform", () => {
    const [gke] = graph.derive({ provider: "gcp" }).references;
    expect(gke.status).toBe("guidance");
    expect(gke.repo).toBeNull();
    expect(gke.note).toMatch(/No Terraform/);
  });

  it("list the gaps between a reference and the architecture", () => {
    const [aks] = graph.derive({ design: "yes", provider: "azure" }).references;
    expect(aks.id).toBe("azure-aks-single-region");
    expect(aks.gaps).toEqual([
      "It doesn't deploy Camunda Hub: add the management plane as a separate release.",
      "It doesn't create a backup bucket.",
    ]);
  });

  it("enable Camunda Hub in the same release on single-region ROSA only", () => {
    const [single] = graph.derive({
      design: "yes",
      platform: "rosa",
    }).references;
    expect(single.id).toBe("aws-rosa-single-region");
    expect(single.gaps[0]).toMatch(/same release .* single-region OpenShift/);
    const [dual] = graph.derive({
      design: "yes",
      platform: "rosa",
      regions: "2",
    }).references;
    expect(dual.id).toBe("aws-rosa-dual-region");
    expect(dual.gaps[0]).toBe(
      "It deploys the Orchestration Cluster only, not Camunda Hub: add the management plane as a separate release in one region."
    );
    expect(dual.gaps.join(" ")).not.toMatch(/same release/);
  });

  it("flag experimental references", () => {
    const architecture = graph.derive({
      availability: "critical",
      operations: "containers",
    });
    expect(architecture.references[0]).toMatchObject({
      id: "aws-ecs-dual-region",
      status: "experimental",
    });
    expect(architecture.warnings.map((w) => w.id)).toContain(
      "reference.aws-ecs-dual-region.experimental"
    );
  });

  it("warn when business-critical availability runs in one region", () => {
    const warnings = graph
      .derive({ availability: "critical", provider: "azure" })
      .warnings.map((w) => w.id);
    expect(warnings).toContain("availability.critical.single-region");
  });
});

describe("invariants over random answers", () => {
  const next = random(11);
  const samples = Array.from({ length: 3000 }, () => {
    /** @type {Record<string, string>} */
    const choices = {};
    for (const question of model.questions) {
      if (next() < 0.4) {
        choices[question.id] =
          question.options[Math.floor(next() * question.options.length)].id;
      }
    }
    return choices;
  });

  it("never derive an impossible component set", () => {
    for (const choices of samples) {
      const architecture = graph.derive(choices);
      const ids = architecture.components.map((c) => c.id);
      const values = architecture.answers;
      const has = (/** @type {string} */ id) => ids.includes(id);
      const context = { choices, ids };
      if (has("optimize")) {
        expect([context, has("management-identity")]).toEqual([context, true]);
        expect([
          context,
          values.storage === "search" || has("optimize-storage"),
        ]).toEqual([context, true]);
        expect([context, values.regions]).not.toEqual([context, "3"]);
      }
      if (has("hub")) {
        expect([
          context,
          has("management-identity"),
          has("management-database"),
        ]).toEqual([context, true, true]);
        expect([context, has("keycloak") || has("oidc-provider")]).toEqual([
          context,
          true,
        ]);
        expect([context, values.platform]).not.toEqual([context, "ec2"]);
      }
      if (has("management-identity")) {
        expect([context, values.signIn]).not.toEqual([context, "builtin"]);
      }
      if (values.analyze === "yes")
        expect([context, has("optimize")]).toEqual([context, true]);
      if (values.design === "yes")
        expect([context, has("hub")]).toEqual([context, true]);
      if (values.connect === "yes")
        expect([context, has("connectors")]).toEqual([context, true]);
      expect([context, has("orchestration-cluster")]).toEqual([context, true]);
    }
  });

  it("always resolve every applicable question and match a reference", () => {
    for (const choices of samples) {
      const resolution = engine.resolve(choices);
      for (const state of Object.values(resolution.questions)) {
        if (state.applicable) {
          expect([choices, state.question.id, state.value]).not.toEqual([
            choices,
            state.question.id,
            undefined,
          ]);
        }
      }
      expect(graph.derive(choices).references.length).toBeGreaterThan(0);
    }
  });

  it("keep the choices of a resolution stable", () => {
    for (const choices of samples) {
      const { chosen } = engine.resolve(choices);
      expect(engine.resolve(chosen).chosen).toEqual(chosen);
      expect(engine.resolve(chosen).dropped).toEqual([]);
    }
  });
});

describe("references and links", () => {
  /** @param {string} href */
  const file = (href) => path.join(DOCS, href.split("#")[0]);

  it("point at existing pages of the next documentation", () => {
    const hrefs = [
      ...Object.values(model.concepts),
      ...model.questions.flatMap((q) => q.concepts ?? []),
      ...graph.components,
      ...graph.references.flatMap((r) => r.docs),
      ...graph.warnings.flatMap((w) => w.links ?? []),
      ...graph.storageGuidance.flatMap((g) => g.links ?? []),
      ...graph.assumptions.flatMap((a) => a.links),
    ].map((l) => l.href);
    for (const href of hrefs) {
      expect([href, fs.existsSync(file(href))]).toEqual([href, true]);
    }
  });

  it("point at headings that exist", () => {
    const hrefs = [
      ...Object.values(model.concepts),
      ...graph.components,
      ...graph.assumptions.flatMap((a) => a.links),
      ...graph.warnings.flatMap((w) => w.links ?? []),
    ]
      .map((l) => l.href)
      .filter((href) => href.includes("#"));
    for (const href of hrefs) {
      const anchor = href.split("#")[1];
      const source = fs.readFileSync(file(href), "utf8");
      const slugs = [...source.matchAll(/^#+ (.+?)(?: \{#([\w-]+)\})?$/gm)].map(
        ([, title, id]) =>
          id ??
          title
            .toLowerCase()
            .replace(/[^\w\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-")
      );
      expect([href, slugs]).toEqual([href, expect.arrayContaining([anchor])]);
    }
  });

  it("cover every platform with at least one reference, and every reference with a platform", () => {
    const platforms = model.questionsById.platform.options.map((o) => o.id);
    for (const platform of platforms) {
      expect(graph.references.some((r) => r.platform === platform)).toBe(true);
    }
    for (const reference of graph.references) {
      expect(platforms).toContain(reference.platform);
      expect(
        engine.findOption("platform", reference.platform)?.requires?.[0].needs
          .provider
      ).toEqual([reference.provider]);
      for (const region of reference.regions) {
        expect(engine.findOption("regions", region)).toBeDefined();
      }
      for (const storage of reference.storage) {
        expect(engine.findOption("storage", storage)).toBeDefined();
      }
    }
  });

  it("only offer regions and storage that a reference of the platform covers", () => {
    for (const platform of ["eks", "rosa", "ecs", "ec2", "aks", "gke"]) {
      for (const regions of ["2", "3"]) {
        const provider = graph.references.find(
          (r) => r.platform === platform
        )?.provider;
        const enabled = engine
          .resolve({ provider: provider ?? "aws", platform })
          .questions.regions.options.find(
            (o) => o.option.id === regions
          )?.enabled;
        const covered = graph.references.some(
          (r) => r.platform === platform && r.regions.includes(regions)
        );
        expect([platform, regions, enabled]).toEqual([
          platform,
          regions,
          covered,
        ]);
      }
    }
  });
});
