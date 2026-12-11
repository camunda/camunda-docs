import React from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";

// Quick links shown in a strip under the hero. Edit this list to change them.
const POPULAR_LINKS = [
  { label: "Downloads", to: "/downloads" },
  { label: "Desktop Modeler", to: "/docs/components/modeler/desktop-modeler/" },
  { label: "What is FEEL?", to: "/docs/components/modeler/feel/what-is-feel/" },
  {
    label: "Timer events",
    to: "/docs/components/modeler/bpmn/timer-events/",
  },
  {
    label: "Agentic orchestration",
    to: "/docs/components/agentic-orchestration/overview/",
  },
  {
    label: "Release information",
    to: "/docs/reference/announcements-release-notes/overview/",
  },
];

function PopularLink({ item }) {
  return (
    <Link to={useBaseUrl(item.to)} className={styles.link}>
      {item.label}
    </Link>
  );
}

export default function PopularLinks() {
  return (
    <nav className={styles.strip} aria-label="Popular pages">
      <div className={`container ${styles.inner}`}>
        <span className={styles.label}>Popular</span>
        {POPULAR_LINKS.map((item) => (
          <PopularLink key={item.to} item={item} />
        ))}
      </div>
    </nav>
  );
}
