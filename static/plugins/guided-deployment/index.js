// Generates the files of the guided deployment from its model
// (src/components/GuidedDeployment/model.js) before the site builds: the
// Markdown partials that the guided pages import, and the model and choices
// schema published under /guided-deployment/. A unit test fails when the
// committed files are out of date; the build writes them in any case.
const generate = require("../../../src/components/GuidedDeployment/generate");

module.exports = function guidedDeploymentPlugin() {
  return {
    name: "guided-deployment",
    async loadContent() {
      const changed = generate.write();
      if (changed.length > 0) {
        console.warn(
          `[guided-deployment] Regenerated out-of-date files from the model:\n${changed.join("\n")}`
        );
      }
    },
  };
};
