// docusaurus-plugin-llms, followed by one step for the guided deployment: its
// pages use components such as <ChoicePanel> and <GuidedWhen>, which the
// plugin copies into the Markdown export as tags. After the plugin has written
// the export, this step turns them into text (see exportMarkdown in
// src/components/GuidedDeployment/artifacts.js). The plugin has no hook for it.
const fs = require("node:fs/promises");
const path = require("node:path");
const llms = require("docusaurus-plugin-llms").default;
const {
  exportMarkdown,
} = require("../../../src/components/GuidedDeployment/artifacts");

const GUIDED = `${path.sep}reference-architecture${path.sep}guided${path.sep}`;

/** The exported Markdown files of the guided pages, and the full LLM files. */
async function exportedFiles(outDir) {
  const entries = await fs.readdir(outDir, {
    recursive: true,
    withFileTypes: true,
  });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name))
    .filter(
      (file) =>
        (file.endsWith(".md") && file.includes(GUIDED)) ||
        /^llms.*\.txt$/.test(path.basename(file))
    );
}

module.exports = function llmsWithGuidedDeployment(context, options) {
  const plugin = llms(context, options);
  return {
    ...plugin,
    async postBuild(props) {
      await plugin.postBuild(props);
      try {
        for (const file of await exportedFiles(props.outDir)) {
          const content = await fs.readFile(file, "utf8");
          const exported = exportMarkdown(content);
          if (exported !== content) await fs.writeFile(file, exported);
        }
      } catch (error) {
        // Like the plugin itself, report the error without failing the build.
        console.error(
          `[guided-deployment] Couldn't export the guided pages as text: ${error}`
        );
      }
    },
  };
};
