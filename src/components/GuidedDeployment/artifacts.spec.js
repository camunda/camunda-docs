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
    ["two regions", { regions: "2" }],
    ["Amazon EC2 in one region", { regions: "1", compute: "ec2" }],
    ["an instance class while storage is open", { dbClass: "r6g" }],
    [
      "the management plane with OIDC",
      { auth: "oidc", managementPlane: "deploy" },
    ],
    ...model.examples.map((example) => [example.title, example.choices]),
  ])("accepts %s", (_, choices) => {
    expect(keptByEngine(choices)).toBe(true);
    expect(validate(choices)).toBe(true);
  });

  it.each([
    ["an unknown key", { size: "large" }],
    ["an unknown value", { regions: "4" }],
    ["an option outside the guided deployment", { cloud: "azure" }],
    ["Amazon EC2 in two regions", { regions: "2", compute: "ec2" }],
    ["a question that doesn't apply", { link: "peering" }],
    ["VPC peering with three regions", { regions: "3", link: "peering" }],
    [
      "an instance class when Amazon EC2 leaves only OpenSearch",
      { compute: "ec2", dbClass: "r6g" },
    ],
    ["OpenSearch with Amazon ECS", { compute: "ecs", storage: "opensearch" }],
    [
      "the management plane with the default basic sign-in",
      { managementPlane: "deploy" },
    ],
    [
      "the management plane on Amazon ECS in two regions",
      { regions: "2", compute: "ecs", auth: "oidc", managementPlane: "deploy" },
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
    expect(kept).toBeGreaterThan(1000);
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
    for (const page of document.pages) {
      expect(page.url).toMatch(
        /^\/docs\/next\/self-managed\/reference-architecture\/guided\/.+\/$/
      );
    }
    const ec2 = document.questions
      .find((q) => q.id === "compute")
      ?.options.find((o) => o.id === "ec2");
    expect(ec2?.rules).toEqual([
      "compute.ec2.requires.regions",
      "compute.ec2.excludes.storage",
    ]);
    const opensearch = document.questions
      .find((q) => q.id === "storage")
      ?.options.find((o) => o.id === "opensearch");
    expect(opensearch?.disabledBy).toEqual(["compute.ecs.excludes.storage"]);
  });

  it("describes the examples with links that keep every choice", () => {
    for (const example of document.examples) {
      const search = example.url.split("?")[1];
      expect(engine.decodeChoices(`?${search}`)).toEqual(example.choices);
      expect(example.mermaid).toMatch(/^flowchart/);
      expect(example.billOfMaterials.length).toBe(model.steps.length);
    }
    expect(document.examples.map((e) => e.id)).toEqual([
      "ecs-single-region",
      "eks-single-region",
      "eks-dual-region-management-plane",
    ]);
  });
});

describe("generated files", () => {
  it("are up to date: run node src/components/GuidedDeployment/generate.js", () => {
    expect(generate.stale()).toEqual([]);
  });

  it("include a partial for every question", () => {
    const partials = artifacts.partials();
    for (const question of model.questions) {
      const partial = partials[`_options-${question.id}.md`];
      expect(partial).toContain(`with the link key \`${question.id}\``);
      for (const option of question.options) {
        expect(partial).toContain(`| \`${option.id}\``);
      }
    }
  });
});

describe("exportMarkdown", () => {
  it("states which choices conditional content applies to", () => {
    const exported = artifacts.exportMarkdown(
      [
        '<GuidedWhen compute="ecs" storage="aurora">',
        "",
        "ECS text",
        "",
        '   <GuidedWhen vpc={["create"]}>',
        "   Nested",
        "   </GuidedWhen>",
        "",
        "</GuidedWhen>",
      ].join("\n")
    );
    expect(exported).toBe(
      [
        "_Applies to Amazon ECS with Fargate, with Aurora PostgreSQL (RDBMS):_",
        "",
        "ECS text",
        "",
        "   _Applies to Create a VPC:_",
        "   Nested",
        "   _End of the part for Create a VPC._",
        "",
        "_End of the part for Amazon ECS with Fargate, with Aurora PostgreSQL (RDBMS)._",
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
        '<ChoicePanel question="vpc">',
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
