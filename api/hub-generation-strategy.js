const path = require("path");
const { makeServerDynamic } = require("./make-server-dynamic");
const removeDuplicateVersionBadge = require("./remove-duplicate-version-badge");
const { filterByAvailability } = require("./filter-availability");
const { fixVersionedInfoPath } = require("./fix-versioned-info-path");
const { currentVersion } = require("../src/versions");

function createHubGenerationStrategy(environment) {
  function preGenerateDocs(config) {
    const specFilePath = config.specPath;
    const specDir = path.dirname(specFilePath);

    makeServerDynamic(specFilePath);
    filterByAvailability(specDir, environment);
  }

  function postGenerateDocs(config) {
    removeDuplicateVersionBadge(`${config.outputDir}/hub-api.info.mdx`);

    // For a numbered version, the plugin writes a folder into info_path, and the
    // link in the Authorization box of each page then opens "Page not found".
    fixVersionedInfoPath(config.outputDir, currentVersion);
  }

  return { preGenerateDocs, postGenerateDocs };
}

module.exports = createHubGenerationStrategy;
