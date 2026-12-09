import React from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";
import Art from "./art";

// Highlights from "What's new in Camunda 8.10". Update this list and VERSION
// when a new version ships.
const VERSION = "8.10";
const BASE = "/docs/reference/announcements-release-notes/8100/";

const HIGHLIGHTS = [
  {
    title: "Agentic orchestration",
    description:
      "Live agent state, tool calls, and conversation history, plus testing, auditability, and control-plane monitoring.",
    to: `${BASE}whats-new-in-810/#agentic-orchestration`,
    art: "agent",
    tint: "var(--wn-accent)",
  },
  {
    title: "ProcessOS",
    description:
      "Discover existing processes, re-engineer them against outcomes, and generate executable Camunda solutions.",
    to: `${BASE}whats-new-in-810/#processos`,
    art: "processos",
    tint: "var(--wn-warm)",
  },
  {
    title: "Camunda Hub",
    description:
      "One place to build, govern, and run process solutions. It replaces Web Modeler and Console.",
    to: `${BASE}whats-new-in-810/#camunda-hub`,
    art: "hub",
    tint: "var(--wn-accent)",
  },
  {
    title: "Multi-region resilience",
    description:
      "Replicate process state synchronously across regions, so losing a region costs no committed data.",
    to: `${BASE}whats-new-in-810/#multi-region-resilience`,
    art: "regions",
    tint: "var(--wn-green)",
  },
  {
    title: "Physical tenant isolation",
    description:
      "Per-tenant APIs, web apps, roles, and identity provider selection. Logical multi-tenancy is officially supported on SaaS.",
    to: `${BASE}whats-new-in-810/#strong-tenant-isolation-via-physical-tenants`,
    art: "tenants",
    tint: "var(--wn-warm)",
  },
  {
    title: "Camunda design system",
    description:
      "A new look and a persistent sidebar across all components, with clear context and better accessibility.",
    to: `${BASE}whats-new-in-810/#camunda-design-system`,
    art: "design",
    tint: "var(--wn-accent)",
  },
];

function Highlight({ item }) {
  return (
    <Link to={useBaseUrl(item.to)} className={styles.card}>
      <div className={styles.art} style={{ "--wn-tint": item.tint }}>
        <Art name={item.art} />
      </div>
      <div className={styles.cardBody}>
        <h3 className={styles.cardTitle}>{item.title}</h3>
        <p className={styles.cardText}>{item.description}</p>
      </div>
    </Link>
  );
}

export default function WhatsNewVersion() {
  return (
    <section className={styles.section} aria-labelledby="whats-new-version">
      <div className="container">
        <h2 id="whats-new-version" className={styles.title}>
          What's new in Camunda {VERSION}
        </h2>
        <p className={styles.intro}>
          Upgrading to Camunda {VERSION} delivers significant benefits and keeps
          your installation aligned and ready for future releases.
        </p>
        <div className={styles.links}>
          <Link
            className={styles.button}
            to={useBaseUrl(`${BASE}whats-new-in-810/`)}
          >
            What's new in Camunda {VERSION}
          </Link>
          <Link
            className={styles.button}
            to={useBaseUrl(`${BASE}8100-announcements/`)}
          >
            Release announcements
          </Link>
          <Link
            className={styles.button}
            to={useBaseUrl(`${BASE}8100-release-notes/`)}
          >
            Release notes
          </Link>
        </div>
        <div className={styles.grid}>
          {HIGHLIGHTS.map((h) => (
            <Highlight key={h.title} item={h} />
          ))}
        </div>
      </div>
    </section>
  );
}
