import React from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import entries from "@site/src/data/release-versions.json";
import RssLink from "../ReleasesAndNotices/RssLink";
import styles from "./styles.module.css";

const MAX_MINORS = 4;
const RELEASE_VERSIONS_PATH = "/docs/reference/release-versions/";
// Components shown in the details, in order. Names match the data file.
const COMPONENTS = ["Orchestration Cluster", "Connectors", "Optimize"];

function minorOf({ trainName, version }) {
  const match = (version.saas || version.helm || trainName || "").match(
    /^(\d+\.\d+)/
  );
  return match ? match[1] : null;
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Patch trains are sparse: one train can carry only a Helm chart or a single
// component. For each minor, walk the trains newest first and keep the first
// value found for SaaS, Helm, and each component.
const latest = (() => {
  const sorted = [...entries].sort((a, b) =>
    b.releaseDate.localeCompare(a.releaseDate)
  );
  const byMinor = new Map();
  for (const entry of sorted) {
    const minor = minorOf(entry);
    if (!minor) continue;
    if (!byMinor.has(minor)) {
      byMinor.set(minor, {
        minor,
        date: entry.releaseDate,
        saas: null,
        helm: null,
        components: {},
      });
    }
    const item = byMinor.get(minor);
    const { saas, helm, components } = entry.version;
    if (saas && !item.saas) item.saas = saas;
    if (helm && !item.helm) item.helm = helm.replace(/^\d+\.\d+-/, "");
    for (const c of components) {
      if (!item.components[c.name]) item.components[c.name] = c.version;
    }
  }
  return [...byMinor.values()]
    .sort((a, b) =>
      b.minor.localeCompare(a.minor, undefined, { numeric: true })
    )
    .slice(0, MAX_MINORS);
})();

function Item({ label, value }) {
  if (!value) return null;
  return (
    <span className={styles.item}>
      {label} <code>{value}</code>
    </span>
  );
}

// Collapsed, a card shows the version and date. Opening it shows the details.
function ReleaseCard({ item }) {
  const to = useBaseUrl(
    `${RELEASE_VERSIONS_PATH}?camunda-version=${item.minor}#${item.date}`
  );
  return (
    <details className={styles.card}>
      <summary
        className={styles.summary}
        title={`Show Camunda ${item.minor} release details`}
      >
        <h4 className={styles.cardTitle}>Camunda {item.minor}</h4>
        <span className={styles.date}>{formatDate(item.date)}</span>
      </summary>
      <div className={styles.items}>
        <Item label="SaaS" value={item.saas} />
        <Item label="Helm chart" value={item.helm} />
        {COMPONENTS.map((name) => (
          <Item key={name} label={name} value={item.components[name]} />
        ))}
      </div>
      <Link
        className={styles.details}
        to={to}
        title={`View Camunda ${item.minor} release versions`}
      >
        View release versions <span aria-hidden="true">→</span>
      </Link>
    </details>
  );
}

export default function LatestReleases() {
  const allUrl = useBaseUrl(RELEASE_VERSIONS_PATH);
  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h3 id="latest-releases" className={styles.panelTitle}>
          Latest releases
        </h3>
        <div className={styles.actions}>
          <RssLink
            feedUrl="pathname:///rss/releases/versions.xml"
            label="Subscribe to the release versions RSS feed"
          />
          <Link
            className={styles.viewAll}
            to={allUrl}
            title="View all release versions"
            aria-label="View all: see every Camunda 8 release version"
          >
            View all
          </Link>
        </div>
      </div>
      <div className={styles.stack}>
        {latest.map((item) => (
          <ReleaseCard key={item.minor} item={item} />
        ))}
      </div>
    </div>
  );
}
