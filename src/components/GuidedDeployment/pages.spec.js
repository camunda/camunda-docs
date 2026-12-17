// @ts-check

const fs = require("fs");
const path = require("path");
const model = require("./model");

const GUIDED = path.join(
  __dirname,
  "../../../docs/self-managed/reference-architecture/guided"
);

/** @param {string} pagePath */
const read = (pagePath) =>
  fs.readFileSync(path.join(GUIDED, `${pagePath}.md`), "utf8");

describe("guided pages", () => {
  it("ask every question on exactly one page, the one the model names", () => {
    /** @type {Record<string, string[]>} */
    const askedOn = {};
    for (const page of model.pages) {
      const source = read(page.path);
      for (const [, kind, id] of source.matchAll(
        /<ChoicePanel (step|question)="([^"]+)"/g
      )) {
        const ids = kind === "step" ? model.stepsById[id].questions : [id];
        for (const q of ids) askedOn[q] = [...(askedOn[q] ?? []), page.id];
      }
    }
    for (const question of model.questions) {
      expect([question.id, askedOn[question.id]]).toEqual([
        question.id,
        [question.page],
      ]);
    }
  });

  it("show the generated options and rules inside every choice panel", () => {
    for (const page of model.pages) {
      const source = read(page.path);
      for (const [, id] of source.matchAll(/<ChoicePanel step="([^"]+)"/g)) {
        const name = `Options${id
          .split("-")
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join("")}`;
        expect(source).toContain(
          `import ${name} from "./_generated/_options-${id}.md";`
        );
        expect(source).toContain(
          `<ChoicePanel step="${id}">\n\n<${name} />\n\n</ChoicePanel>`
        );
      }
    }
  });

  it("replace the sidebar pagination with the guided flow", () => {
    for (const page of model.pages) {
      const source = read(page.path);
      expect([page.id, source.includes("<GuidedNext />")]).toEqual([
        page.id,
        true,
      ]);
      const frontMatter = source.split("\n---\n")[0];
      expect(frontMatter).toContain("pagination_prev: null");
      expect(frontMatter).toContain("pagination_next: null");
    }
  });

  it("list the pages in the sidebar in the order of the flow", () => {
    const sidebar = fs.readFileSync(
      path.join(__dirname, "../../../sidebars.js"),
      "utf8"
    );
    const prefix = "self-managed/reference-architecture/guided/";
    const listed = [
      ...sidebar.matchAll(
        /"self-managed\/reference-architecture\/guided\/([^"]+)"/g
      ),
    ]
      .map((m) => m[1])
      .filter((p) => p !== "agent-interview");
    expect(listed).toEqual(model.pages.map((p) => p.path));
    expect(sidebar).toContain(`${prefix}agent-interview`);
  });

  it("keep the generated text for agents out of the rendered page", () => {
    // These components take generated partials as children for the
    // Markdown export, and don't render them.
    const exportOnly = [
      "ChoicePanel",
      "YourArchitecture",
      "Downloads",
      "ForAgents",
    ];
    for (const page of model.pages) {
      const source = read(page.path);
      const body = source.split("\n---\n").slice(1).join("\n---\n");
      for (const [, name] of body.matchAll(
        /^import (\w+) from "\.\/_generated\/[^"]+";$/gm
      )) {
        const at = body.indexOf(`<${name} />`);
        expect([page.id, name, at]).not.toEqual([page.id, name, -1]);
        const open = exportOnly.filter((tag) => {
          const before = body.slice(0, at);
          return (
            before.lastIndexOf(`<${tag}`) > before.lastIndexOf(`</${tag}>`)
          );
        });
        expect([page.id, name, open.length]).toEqual([page.id, name, 1]);
      }
    }
    const components = [
      fs.readFileSync(path.join(__dirname, "index.tsx"), "utf8"),
      fs.readFileSync(path.join(__dirname, "BundleDownload.tsx"), "utf8"),
    ].join("\n");
    expect(components).not.toContain("{children}");
    expect(components).not.toContain("AllOptions");
  });

  it("link to supporting docs one way: the links of the questions", () => {
    for (const page of model.pages.filter((p) => p.step)) {
      const step = model.stepsById[/** @type {string} */ (page.step)];
      if (step.questions.length === 0) continue;
      const body = read(page.path).split("\n---\n").slice(1).join("\n---\n");
      expect([page.id, body]).not.toEqual([
        page.id,
        expect.stringMatching(/Learn more|\]\(\/(self-managed|components)\//),
      ]);
    }
  });
});
