import React from "react";
import Admonition from "@theme/Admonition";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import { usePluginData } from "@docusaurus/useGlobalData";

// Renders the "Who this page is for" box from the page's `target-personas`
// frontmatter, using the persona definitions in personas/personas.yaml.
export default function TargetPersonas() {
  const { frontMatter } = useDoc();
  const { personas } = usePluginData("personas-plugin");
  const ids = frontMatter["target-personas"] ?? [];
  const byId = new Map(personas.map((p) => [p.id, p]));
  const selected = ids.map((id) => byId.get(id)).filter(Boolean);

  if (selected.length === 0) return null;

  return (
    <div className="personas-box">
      <Admonition type="info" title="Who this page is for">
        <p>This page is written for readers with working experience in:</p>
        <ul>
          {selected.map((p) => (
            <li key={p.id}>
              <strong>{p.name}</strong>
              {p.summary}
            </li>
          ))}
        </ul>
      </Admonition>
    </div>
  );
}
