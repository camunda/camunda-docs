// @ts-check
/**
 * Runs the guided pages through the same steps as the Markdown export of the
 * site (docusaurus-plugin-llms, then exportMarkdown), and checks what an agent
 * reads: the options and rules as text, and no guided component tags.
 */

const fs = require("fs");
const path = require("path");
const llms = require("docusaurus-plugin-llms/lib/utils");
const model = require("./model");
const artifacts = require("./artifacts");

const GUIDED = path.join(
  __dirname,
  "../../../docs/self-managed/reference-architecture/guided"
);

/** @param {string} pagePath */
async function exported(pagePath) {
  const file = path.join(GUIDED, `${pagePath}.md`);
  const source = fs
    .readFileSync(file, "utf8")
    .split("\n---\n")
    .slice(1)
    .join("\n---\n");
  const resolved = await llms.resolvePartialImports(source, file);
  // The options of the site configuration: excludeImports, removeDuplicateHeadings.
  return artifacts.exportMarkdown(
    llms.cleanMarkdownContent(resolved, true, true)
  );
}

const TAGS =
  /<\/?(GuidedProgress|GuidedNext|GuidedWhen|ChoicePanel|ChoiceSummary|FollowsFromChoices|ChosenNote|YourArchitecture|AllOptions|Options[A-Z]\w*|Rules|Examples|LinkKeys|DefaultArchitecture)\b/;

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
      expect(text).toContain(
        `Options for "${question.label}", with the link key \`${question.id}\`.`
      );
      for (const option of question.options) {
        expect(text).toContain(`| \`${option.id}\``);
      }
    }
    const compute = await exported("compute");
    expect(compute).toMatch(
      /\| `ec2` +\| Amazon EC2 +\|.*\| Requires a single region +\|/
    );
  });

  it("states which choices conditional content applies to", async () => {
    const text = await exported("management-plane/identity-provider");
    expect(text).toContain(
      "_Applies to Deploy the management plane, with Deploy the identity provider of this guide, with Amazon ECS with Fargate:_"
    );
    expect(text).toContain(
      "_End of the part for Deploy the management plane, with Deploy the identity provider of this guide, with Amazon ECS with Fargate._"
    );
    const network = await exported("network");
    expect(network).toContain("   _Applies to Create a VPC:_");
  });

  it("describes the architecture, the link format, and the examples", async () => {
    const overview = await exported("guided-deployment");
    expect(overview).toContain("[model](/guided-deployment/model.json)");
    expect(overview).toContain(
      "[choices schema](/guided-deployment/choices.schema.json)"
    );
    expect(overview).toContain("| `managementPlane` |");
    expect(overview).toContain("`compute.ec2.requires.regions`");

    const architecture = await exported("your-architecture");
    expect(architecture).toContain(
      "Without choices, the guide uses the default of every question."
    );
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
