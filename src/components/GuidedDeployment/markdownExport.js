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

/**
 * What an agent reads about downloads in the result contract of the Your
 * architecture export: the download table, the refusals of each bundle, and
 * the download of some answers by the rules of the contract.
 *
 * @param {string} page The export of Your architecture.
 */
function agentDownloads(page) {
  const part = page.slice(page.indexOf("#### Downloads"));
  const code = (/** @type {string} */ cell) =>
    [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  const rows = part
    .split("\n")
    .filter((l) => l.startsWith("| `"))
    .map((l) =>
      l
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim())
    )
    .map((r) => ({
      platform: code(r[0])[0],
      // "Any" storage: no code.
      regions: code(r[1])[0],
      storage: code(r[2])[0],
      bundle: code(r[3])[0],
      text: r[4],
    }));
  const refusals = part
    .split("\n")
    .map((l) => l.match(/^- `([^`]+)` refuses (.*?): (.*)$/))
    .filter((m) => m !== null)
    .map((m) => ({
      bundle: m[1],
      when: Object.fromEntries(
        [...m[2].matchAll(/`([^`]+)` is `([^`]+)`/g)].map((c) => [c[1], c[2]])
      ),
      reasons: m[3],
    }));
  /**
   * The bundle that the contract sends the user to, or none with the reasons.
   *
   * @param {Record<string, string>} values
   */
  const of = (values) => {
    const row = rows.find(
      (r) =>
        r.platform === values.platform &&
        (r.regions === undefined || r.regions === values.regions) &&
        (r.storage === undefined || r.storage === values.storage)
    );
    if (!row) return { none: "no row" };
    if (!row.bundle) return { none: row.text };
    const refused = refusals.filter(
      (r) =>
        r.bundle === row.bundle &&
        Object.entries(r.when).every(([k, v]) => values[k] === v)
    );
    return refused.length > 0
      ? { none: refused.map((r) => r.reasons).join(" ") }
      : { bundle: row.bundle };
  };
  return { rows, refusals, of };
}

module.exports = { GUIDED, SITE_URL, exported, agentDownloads };
