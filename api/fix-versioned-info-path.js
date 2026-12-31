// Corrects the info_path of API pages that were generated for a numbered docs version.
//
// The plugin writes the folder of the pages into info_path, for example
// versioned_docs/version-8.10/apis-tools/hub-api-sm/specifications/hub-api.
// The theme uses info_path as the site address of the info page: it builds the
// link in the Authorization box of each API page from it. The pages of a numbered
// version aren't served from /versioned_docs/, so that link opens "Page not found".
//
// This script replaces the folder with the site address:
//   - The current version is served from /docs/.
//   - An older version is served from /docs/<version>/.
// The info_path of the next version isn't changed.

const fs = require("fs");
const path = require("path");

const VERSIONED_INFO_PATH = /^versioned_docs\/version-([^/]+)\/(.+)$/;
const INFO_PATH_LINE = /^info_path: (\S+)$/m;

// "versioned_docs/version-8.10/apis-tools/hub-api-sm/specifications/hub-api" gives
// "docs/apis-tools/hub-api-sm/specifications/hub-api" if 8.10 is the current
// version, and "docs/8.10/apis-tools/hub-api-sm/specifications/hub-api" if it isn't.
function siteInfoPath(infoPath, currentVersion) {
  const match = infoPath.match(VERSIONED_INFO_PATH);
  if (!match) {
    return infoPath;
  }
  const [, version, rest] = match;
  return version === currentVersion
    ? `docs/${rest}`
    : `docs/${version}/${rest}`;
}

// Corrects the info_path of every page in the given output folder.
// Returns the number of pages that changed.
function fixVersionedInfoPath(outputDir, currentVersion) {
  let changed = 0;
  for (const file of fs.readdirSync(outputDir)) {
    if (!file.endsWith(".mdx")) {
      continue;
    }
    const filePath = path.join(outputDir, file);
    const content = fs.readFileSync(filePath, "utf8");
    const updated = content.replace(
      INFO_PATH_LINE,
      (_line, infoPath) =>
        `info_path: ${siteInfoPath(infoPath, currentVersion)}`
    );
    if (updated !== content) {
      fs.writeFileSync(filePath, updated);
      changed += 1;
    }
  }
  return changed;
}

module.exports = { siteInfoPath, fixVersionedInfoPath };
