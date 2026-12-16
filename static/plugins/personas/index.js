// Exposes the persona catalog (personas/personas.yaml) to the client so the
// <TargetPersonas /> component can resolve `target-personas` frontmatter.
const { loadPersonas } = require("../../../personas/lib");

module.exports = function () {
  return {
    name: "personas-plugin",
    async contentLoaded({ actions }) {
      const personas = loadPersonas().map(({ id, name, summary }) => ({
        id,
        name,
        summary,
      }));
      actions.setGlobalData({ personas });
    },
  };
};
