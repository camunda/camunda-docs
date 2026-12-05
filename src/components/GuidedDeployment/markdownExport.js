// @ts-check
/**
 * Runs a guided page through the same steps as the Markdown export of the
 * site (static/plugins/page-markdown, which cleans the content with
 * docusaurus-plugin-llms), for the tests of what an agent reads. Links stay
 * docs paths, such as `/self-managed/reference-architecture/guided/users.md`.
 */

const fs = require("fs");
const path = require("path");
const { cleanMarkdownContent } = require("docusaurus-plugin-llms/lib/utils");
const pageMarkdown = require("../../../static/plugins/page-markdown");

const GUIDED = path.join(
  __dirname,
  "../../../docs/self-managed/reference-architecture/guided"
);
const SITE_URL = "https://docs.camunda.io";

/**
 * The Markdown export of a guided page, by its path below `guided/`.
 *
 * @param {string} pagePath
 */
async function exported(pagePath) {
  const file = path.join(GUIDED, `${pagePath}.md`);
  const source = fs
    .readFileSync(file, "utf8")
    .split("\n---\n")
    .slice(1)
    .join("\n---\n");
  // No doc links to resolve: the tests check the text, not where links lead.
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

module.exports = { GUIDED, SITE_URL, exported };
