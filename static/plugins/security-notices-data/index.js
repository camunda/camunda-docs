// Plugin that exposes the newest security notices to the home page.
// The notices stay in the released notices.md (see noticesFile). This plugin parses the
// "## Notice N" sections and publishes a short summary as global data.
const { existsSync, readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { currentVersion } = require("../../../src/versions");

const PLUGIN_NAME = "security-notices-data";
const NEXT_NOTICES_FILE = "docs/reference/notices.md";

// The home page links to the released docs, so read the notices from the
// released version (src/versions.js), not the unreleased docs in /docs. Fall back
// to /docs if the released copy is missing.
function noticesFile(siteDir) {
  const released = `versioned_docs/version-${currentVersion}/reference/notices.md`;
  return existsSync(resolve(siteDir, released)) ? released : NEXT_NOTICES_FILE;
}

// Remove Markdown links, code ticks, and emphasis so the text reads as plain text.
function stripMarkdown(text) {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function section(body, heading) {
  const match = body.match(
    new RegExp(`### ${heading}\\n+([\\s\\S]*?)(?=\\n### |$)`)
  );
  return match ? match[1].trim() : "";
}

function parseNotices(markdown, maxItems) {
  const notices = [];
  const re = /^## Notice (\d+)\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/gm;
  let match;
  while ((match = re.exec(markdown)) && notices.length < maxItems) {
    const [, number, body] = match;
    const date = section(body, "Publication date").split("\n")[0].trim();
    const products = section(body, "Products affected")
      .split("\n")
      .filter((line) => line.startsWith("- "))
      .map((line) => stripMarkdown(line.slice(2)).split(/,| \(|, when/)[0]);
    // First sentence of the first Impact paragraph, without a trailing colon.
    const impactParagraph = stripMarkdown(
      section(body, "Impact").split(/\n\s*\n/)[0] || ""
    );
    const impact = (impactParagraph.match(/^.*?[.!?](?=\s|$)/) || [
      impactParagraph,
    ])[0].replace(/:$/, ".");
    const cves = [...new Set(body.match(/CVE-\d{4}-\d+/g) || [])];
    notices.push({ number, date, products, impact, cves });
  }
  return notices;
}

module.exports = function securityNoticesDataPlugin(context, opts = {}) {
  const { maxItems = 3 } = opts;
  return {
    name: PLUGIN_NAME,
    getPathsToWatch() {
      return [resolve(context.siteDir, noticesFile(context.siteDir))];
    },
    async contentLoaded({ actions }) {
      const markdown = readFileSync(
        resolve(context.siteDir, noticesFile(context.siteDir)),
        "utf8"
      );
      actions.setGlobalData({ notices: parseNotices(markdown, maxItems) });
    },
  };
};
