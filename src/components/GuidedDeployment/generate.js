// @ts-check
/**
 * Writes the generated files of Find your architecture: the Markdown partials
 * that the guided pages import (the downloads partial from the snapshot pin), the published model and choices schema, and
 * the doc ids of the pages that the components link to.
 * The files are committed: the build reads them as they are, and a unit test
 * fails when they are out of date.
 *
 * Usage: node src/components/GuidedDeployment/generate.js [--check]
 */

const fs = require("fs");
const path = require("path");
const artifacts = require("./artifacts");

const ROOT = path.join(__dirname, "../../..");
const PARTIALS = "docs/self-managed/reference-architecture/guided/_generated";
const STATIC = "static/guided-deployment";
const COMPONENT = "src/components/GuidedDeployment";

/** @param {unknown} value */
function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/**
 * Every generated file, by path from the root of the repository.
 *
 * @returns {Record<string, string>}
 */
function files() {
  return {
    ...Object.fromEntries(
      Object.entries(artifacts.partials()).map(([name, content]) => [
        `${PARTIALS}/${name}`,
        content,
      ])
    ),
    [`${PARTIALS}/_downloads.md`]: artifacts.downloadsMarkdown(
      require("./snapshot.pin.json")
    ),
    [`${STATIC}/model.json`]: json(artifacts.modelDocument()),
    [`${STATIC}/choices.schema.json`]: json(artifacts.choicesSchema()),
    [`${COMPONENT}/docIds.generated.json`]: json(artifacts.docIds()),
  };
}

/**
 * The generated files that are missing or differ from the files on disk.
 *
 * @param {string} root
 */
function stale(root = ROOT) {
  return Object.entries(files())
    .filter(([file, content]) => {
      const target = path.join(root, file);
      return (
        !fs.existsSync(target) || fs.readFileSync(target, "utf8") !== content
      );
    })
    .map(([file]) => file);
}

/**
 * Writes the files that are out of date, and returns their paths.
 *
 * @param {string} root
 */
function write(root = ROOT) {
  const all = files();
  const changed = stale(root);
  for (const file of changed) {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, all[file]);
  }
  return changed;
}

module.exports = { files, stale, write };

if (require.main === module) {
  if (process.argv.includes("--check")) {
    const changed = stale();
    if (changed.length > 0) {
      console.error(
        `Out of date, run node src/components/GuidedDeployment/generate.js:\n${changed.join("\n")}`
      );
      process.exit(1);
    }
  } else {
    const changed = write();
    console.log(
      changed.length > 0 ? `Wrote:\n${changed.join("\n")}` : "Up to date"
    );
  }
}
