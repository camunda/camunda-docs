// @ts-check
/**
 * Runs the guided pages through the same steps as the Markdown export of the
 * site (static/plugins/page-markdown, which cleans the content with
 * docusaurus-plugin-llms), and checks what an agent reads: the options and
 * rules as text, and no guided component tags.
 */

const fs = require("fs");
const path = require("path");
const { cleanMarkdownContent } = require("docusaurus-plugin-llms/lib/utils");
const pageMarkdown = require("../../../static/plugins/page-markdown");
const model = require("./model");
const engine = require("./engine");

const GUIDED = path.join(
  __dirname,
  "../../../docs/self-managed/reference-architecture/guided"
);
const SITE_URL = "https://docs.camunda.io";

/** @param {string} pagePath */
async function exported(pagePath) {
  const file = path.join(GUIDED, `${pagePath}.md`);
  const source = fs
    .readFileSync(file, "utf8")
    .split("\n---\n")
    .slice(1)
    .join("\n---\n");
  // No doc links to resolve: the test checks the text, not where links lead.
  const linkContext = {
    sourceToPermalink: new Map(),
    contentRoot: path.join(__dirname, "../../../docs"),
    siteUrl: SITE_URL,
  };
  /**
   * @param {string} text
   * @param {string} fromPath
   */
  const rewrite = (text, fromPath) =>
    pageMarkdown.rewriteDocLinks(text, fromPath, linkContext);
  const resolved = await pageMarkdown.resolvePartialImports(
    source,
    file,
    rewrite
  );
  return rewrite(cleanMarkdownContent(resolved, true, true), file);
}

const TAGS =
  /<\/?(GuidedProgress|GuidedNext|GuidedWhen|ChoicePanel|ChoiceSummary|FollowsFromChoices|ChosenNote|Recommendation|YourArchitecture|AllOptions|Options[A-Z]\w*|Rules|Examples|References|LinkKeys|DefaultArchitecture)\b/;

describe("Markdown export of the guided pages", () => {
  it.each(model.pages.map((page) => [page.id, page.path]))(
    "%s has no guided component tags and no imports",
    async (_, pagePath) => {
      const text = await exported(pagePath);
      expect(text).not.toMatch(TAGS);
      expect(text).not.toMatch(/^import /m);
      expect(text).not.toContain("<!-- Generated");
    }
  );

  it.each(model.pages.map((page) => [page.id, page.path]))(
    "%s has no sentence meant only for readers who chose",
    async (_, pagePath) => {
      const text = await exported(pagePath);
      expect(text).not.toMatch(/You chose/);
      expect(text).not.toMatch(/doesn't apply to your deployment/);
    }
  );

  it("holds the options and rules of every question on its page", async () => {
    for (const question of model.questions) {
      const text = await exported(model.pagesById[question.page].path);
      expect(text).toContain(`\`${question.id}\``);
      if (question.kind === "toggle") continue;
      expect(text).toContain(
        `Options for "${question.label}", with the link key \`${question.id}\`.`
      );
      for (const option of question.options) {
        expect(text).toContain(`| \`${option.id}\``);
      }
    }
    const platform = await exported("platform");
    expect(platform).toMatch(
      /\| `ec2` +\| Amazon EC2 +\|.*\| Runs on AWS\. The manual installation on virtual machines doesn't support Optimize, Management Identity, or Camunda Hub +\|/
    );
  });

  it("says which recommendation wins when several apply", async () => {
    const signIn = await exported("sign-in");
    expect(signIn).toContain(
      "When the recommendations of more than one available option apply, the first of them in this table is recommended: Your organization's identity provider, then Keycloak."
    );
    const { chosen, values } = engine.resolve({ tasks: "yes", analyze: "yes" });
    expect(chosen.signIn).toBeUndefined();
    expect(values.signIn).toBe("oidc");
    expect(engine.resolve({ analyze: "yes" }).values.signIn).toBe("keycloak");
  });

  it("keeps the discovery pages to a question and concept links", async () => {
    for (const step of model.steps.filter((s) => s.phase === "discover")) {
      const source = fs.readFileSync(
        path.join(GUIDED, `${model.pagesById[step.page].path}.md`),
        "utf8"
      );
      const body = source.split("\n---\n").slice(1).join("\n---\n");
      // No tables, headings, or admonitions of their own.
      expect([step.id, body]).not.toEqual([
        step.id,
        expect.stringMatching(/^\|/m),
      ]);
      expect([step.id, body]).not.toEqual([
        step.id,
        expect.stringMatching(/^#/m),
      ]);
      expect([step.id, body]).not.toEqual([
        step.id,
        expect.stringMatching(/^:::/m),
      ]);
      expect(body.split("\n").filter((l) => l.trim()).length).toBeLessThan(15);
    }
  });

  it("describes the architecture, the link format, and the examples", async () => {
    const overview = await exported("guided-deployment");
    expect(overview).toContain(
      `[model](${SITE_URL}/guided-deployment/model.json)`
    );
    expect(overview).toContain(
      `[choices schema](${SITE_URL}/guided-deployment/choices.schema.json)`
    );
    expect(overview).toContain("| `managementPlane` |");
    expect(overview).toContain("`platform.ec2.requires.analyze+design`");

    const architecture = await exported("your-architecture");
    expect(architecture).toContain(
      "Without choices, Find your architecture uses the recommendation or the default of every question."
    );
    expect(architecture).toContain("| Reference architecture");
    for (const example of model.examples) {
      expect(architecture).toContain(`### ${example.title}`);
    }
    expect(architecture.match(/```mermaid/g)?.length).toBe(
      model.examples.length + 1
    );
  });
});

describe("guided page sources", () => {
  it.each(model.pages.map((page) => [page.id, page.path]))(
    "%s keeps sentences for readers who chose in props",
    (_, pagePath) => {
      const source = fs.readFileSync(
        path.join(GUIDED, `${pagePath}.md`),
        "utf8"
      );
      expect(source).not.toContain("chosenOnly");
      const outsideProps = source.replace(/<ChosenNote\b[^>]*\/>/g, "");
      expect(outsideProps).not.toMatch(/You chose/);
    }
  );
});
