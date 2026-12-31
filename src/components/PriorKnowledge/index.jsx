import React from "react";
import Heading from "@theme/Heading";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import { usePluginData } from "@docusaurus/useGlobalData";

// Renders the "Who this page is for" box from the page's `prior-knowledge`
// frontmatter, using the topic definitions in prior-knowledge/prior-knowledge.yaml.
export default function PriorKnowledge() {
  const { frontMatter } = useDoc();
  const { topics } = usePluginData("prior-knowledge-plugin");
  const ids = frontMatter["prior-knowledge"] ?? [];
  const byId = new Map(topics.map((p) => [p.id, p]));
  const selected = ids.map((id) => byId.get(id)).filter(Boolean);

  if (selected.length === 0) return null;

  return (
    <div className="prior-knowledge-box">
      <Heading as="h2" id="who-this-page-is-for">
        Who this page is for
      </Heading>
      <p>This page is written for readers with working experience in:</p>
      <ul>
        {selected.map((p) => (
          <li key={p.id}>
            <strong>{p.name}</strong>
            {p.summary}
          </li>
        ))}
      </ul>
    </div>
  );
}
