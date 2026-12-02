// @ts-check

// Ajv is installed with Docusaurus; the tests use it to check that the choices
// schema works with a standard JSON Schema validator.
const Ajv = require("ajv");
const model = require("./model");
const engine = require("./engine");
const artifacts = require("./artifacts");
const generate = require("./generate");

/** A small deterministic random generator, so failures reproduce. */
function random(seed) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** @param {Record<string, string>} choices */
const keptByEngine = (choices) => engine.resolve(choices).dropped.length === 0;

describe("rules", () => {
  const rules = artifacts.rules();

  it("have unique ids", () => {
    const ids = rules.map((rule) => rule.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("name questions, options, and pages of the model", () => {
    for (const rule of rules) {
      if (rule.page) {
        expect(model.pagesById[rule.page]).toBeDefined();
        continue;
      }
      expect(model.questionsById[rule.question ?? ""]).toBeDefined();
      if (rule.option) {
        expect(
          engine.findOption(rule.question ?? "", rule.option)
        ).toBeDefined();
      }
      for (const id of rule.nearest ?? []) {
        expect(engine.findOption(rule.question ?? "", id)).toBeDefined();
      }
      for (const condition of [
        rule.condition,
        rule.when,
        rule.needs,
        rule.excludes,
      ]) {
        for (const [key, ids] of Object.entries(condition ?? {})) {
          for (const id of ids)
            expect(engine.findOption(key, id)).toBeDefined();
        }
      }
    }
  });

  it("give the same reasons as the engine", () => {
    const reasons = new Set(rules.map((rule) => rule.reason));
    const next = random(7);
    for (let i = 0; i < 5000; i++) {
      /** @type {Record<string, string>} */
      const choices = {};
      for (const question of model.questions) {
        if (next() < 0.5) {
          choices[question.id] =
            question.options[Math.floor(next() * question.options.length)].id;
        }
      }
      for (const dropped of engine.resolve(choices).dropped) {
        for (const reason of dropped.reason.split(". ")) {
          expect(reasons).toContain(reason);
        }
      }
    }
  });
});

describe("choices schema", () => {
  const validate = new Ajv({ strict: false }).compile(
    artifacts.choicesSchema()
  );

  it.each([
    ["no choices", {}],
    ["two regions on Amazon EKS", { platform: "eks", regions: "2" }],
    ["Amazon EC2 in one region", { regions: "1", platform: "ec2" }],
    ["Optimize with Keycloak", { analyze: "yes", signIn: "keycloak" }],
    [
      "Camunda Hub on Amazon ECS with OIDC",
      { design: "yes", signIn: "oidc", platform: "ecs" },
    ],
    ["AKS on Azure", { provider: "azure", platform: "aks" }],
    ...model.examples.map((example) => [example.title, example.choices]),
  ])("accepts %s", (_, choices) => {
    expect(keptByEngine(choices)).toBe(true);
    expect(validate(choices)).toBe(true);
  });

  it.each([
    ["an unknown key", { size: "large" }],
    ["an unknown value", { regions: "4" }],
    ["a legacy key", { compute: "ecs" }],
    ["Amazon EC2 in two regions", { regions: "2", platform: "ec2" }],
    [
      "two regions on the default platform of Azure",
      { provider: "azure", regions: "2" },
    ],
    ["a question that doesn't apply", { link: "peering" }],
    ["basic sign-in with Optimize", { analyze: "yes", signIn: "builtin" }],
    ["Optimize on Amazon ECS", { analyze: "yes", platform: "ecs" }],
    ["Camunda Hub on Amazon EC2", { design: "yes", platform: "ec2" }],
    ["AKS on AWS", { platform: "aks" }],
    ["Elasticsearch on Amazon ECS", { platform: "ecs", storage: "search" }],
    [
      "a relational database with dual-region on Amazon EKS",
      { platform: "eks", regions: "2", storage: "rdbms" },
    ],
    [
      "no management plane with Optimize",
      { analyze: "yes", managementPlane: "none" },
    ],
    [
      "plain HTTP with OIDC on Amazon ECS",
      { signIn: "oidc", platform: "ecs", tls: "http" },
    ],
    ["a number instead of a string", { regions: 2 }],
  ])("rejects %s", (_, choices) => {
    // @ts-ignore The last case is deliberately not a string.
    expect(validate(choices)).toBe(false);
  });

  it("accepts exactly the choices that the engine keeps", () => {
    const next = random(42);
    let kept = 0;
    for (let i = 0; i < 50000; i++) {
      /** @type {Record<string, string>} */
      const choices = {};
      for (const question of model.questions) {
        if (next() < 0.5) {
          const options = question.options.filter((o) => !o.unavailable);
          choices[question.id] =
            options[Math.floor(next() * options.length)].id;
        }
      }
      const expected = keptByEngine(choices);
      if (expected) kept += 1;
      expect([choices, validate(choices)]).toEqual([choices, expected]);
    }
    // Both outcomes are well represented.
    expect(kept).toBeGreaterThan(500);
    expect(kept).toBeLessThan(49000);
  });
});

describe("model document", () => {
  const document = artifacts.modelDocument();

  it("lists every question with its query key, options, and default", () => {
    expect(document.questionOrder).toEqual(model.questionOrder);
    for (const question of model.questions) {
      const published = document.questions.find((q) => q.id === question.id);
      expect(published?.queryKey).toBe(question.id);
      expect(published?.options.map((o) => o.id)).toEqual(
        question.options.map((o) => o.id)
      );
      expect(published?.default).toBe(
        question.options.find((o) => o.default)?.id ?? null
      );
    }
  });

  it("links every page and names the rules of each option", () => {
    expect(document.version).toBe(2);
    expect(document.camunda).toBe("8.11");
    for (const page of document.pages) {
      expect(page.url).toMatch(
        /^\/docs\/next\/self-managed\/reference-architecture\/guided\/.+\/$/
      );
    }
    const ec2 = document.questions
      .find((q) => q.id === "platform")
      ?.options.find((o) => o.id === "ec2");
    expect(ec2?.rules).toEqual([
      "platform.ec2.requires.provider",
      "platform.ec2.requires.analyze+design",
      "platform.ec2.recommends.0",
      "platform.ec2.nearest",
    ]);
    expect(ec2?.recommendedWhen).toEqual([
      { provider: ["aws"], operations: ["vms"] },
    ]);
  });

  it("publishes the graph with the reference architectures", () => {
    expect(document.graph.components.map((c) => c.id)).toContain("hub");
    for (const reference of document.graph.references) {
      for (const doc of reference.docs) {
        expect(doc.url).toMatch(/^\/docs\/next\/.+\/$/);
      }
      if (reference.repo) {
        expect(reference.repoUrl).toBe(
          `https://github.com/camunda/camunda-deployment-references/tree/main/${reference.repo}`
        );
      }
    }
    expect(
      document.graph.references.find((r) => r.id === "aws-eks-single-region")
        ?.docs[0].url
    ).toBe(
      "/docs/next/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/eks-terraform/"
    );
  });

  it("describes the examples with links that keep every choice", () => {
    for (const example of document.examples) {
      const search = example.url.split("?")[1];
      expect(engine.decodeChoices(`?${search}`)).toEqual(example.choices);
      expect(example.mermaid).toMatch(/^flowchart/);
      expect(example.billOfMaterials.length).toBe(model.steps.length);
      expect(example.components[0].id).toBe("orchestration-cluster");
      expect(example.references.length).toBeGreaterThan(0);
    }
    expect(document.examples.map((e) => e.id)).toEqual([
      "aws-ecs-single-region",
      "aws-eks-optimize",
      "azure-aks-hub",
      "aws-eks-dual-region",
    ]);
  });
});

describe("generated files", () => {
  it("are up to date: run node src/components/GuidedDeployment/generate.js", () => {
    expect(generate.stale()).toEqual([]);
  });

  it("include a partial for every step with questions", () => {
    const partials = artifacts.partials();
    for (const step of model.steps) {
      if (step.questions.length === 0) continue;
      const partial = partials[`_options-${step.id}.md`];
      for (const id of step.questions) {
        const question = model.questionsById[id];
        expect(partial).toContain(`\`${question.id}\``);
        if (question.kind !== "toggle") {
          for (const option of question.options) {
            expect(partial).toContain(`| \`${option.id}\``);
          }
        }
      }
    }
  });

  it("map every linked docs page to its doc id", () => {
    const ids = artifacts.docIds();
    expect(Object.keys(ids)).toEqual(artifacts.docLinks());
    expect(ids["/components/hub/index.md"]).toBe("components/hub/camunda-hub");
  });
});

describe("exportMarkdown", () => {
  it("states which choices conditional content applies to", () => {
    const exported = artifacts.exportMarkdown(
      [
        '<GuidedWhen platform="ecs" storage="rdbms">',
        "",
        "ECS text",
        "",
        '   <GuidedWhen network={["create"]}>',
        "   Nested",
        "   </GuidedWhen>",
        "",
        "</GuidedWhen>",
      ].join("\n")
    );
    expect(exported).toBe(
      [
        "_Applies to Amazon ECS with Fargate, with A relational database (RDBMS):_",
        "",
        "ECS text",
        "",
        "   _Applies to Create the network:_",
        "   Nested",
        "   _End of the part for Create the network._",
        "",
        "_End of the part for Amazon ECS with Fargate, with A relational database (RDBMS)._",
      ].join("\n")
    );
  });

  it("removes the other guided tags and keeps their content", () => {
    const exported = artifacts.exportMarkdown(
      [
        "Intro",
        "",
        "<GuidedProgress />",
        "",
        "<Recommendation />",
        "",
        '<ChoicePanel step="platform">',
        "",
        "| Value |",
        "",
        "</ChoicePanel>",
        "",
        '<ChosenNote managementPlane="none" text="You chose no management plane." />',
        "",
        "[model](pathname:///guided-deployment/model.json)",
      ].join("\n")
    );
    expect(exported).toBe(
      [
        "Intro",
        "",
        "| Value |",
        "",
        "[model](/guided-deployment/model.json)",
      ].join("\n")
    );
  });
});
