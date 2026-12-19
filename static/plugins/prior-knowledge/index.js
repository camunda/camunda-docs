// Exposes the prior-knowledge catalog (prior-knowledge/prior-knowledge.yaml)
// to the client so the <PriorKnowledge /> component can resolve
// `prior-knowledge` frontmatter.
const { loadTopics } = require("../../../prior-knowledge/lib");

module.exports = function () {
  return {
    name: "prior-knowledge-plugin",
    async contentLoaded({ actions }) {
      const topics = loadTopics().map(({ id, name, summary }) => ({
        id,
        name,
        summary,
      }));
      actions.setGlobalData({ topics });
    },
  };
};
