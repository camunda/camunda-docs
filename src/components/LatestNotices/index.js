import React, { useState } from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import { usePluginData } from "@docusaurus/useGlobalData";
import { useHistory } from "@docusaurus/router";
import RssLink from "../ReleasesAndNotices/RssLink";
import styles from "./styles.module.css";

const NOTICES_PATH = "/docs/reference/notices/";

function NoticeCard({ notice }) {
  const to = useBaseUrl(`${NOTICES_PATH}#notice-${notice.number}`);
  return (
    <Link
      to={to}
      className={styles.card}
      title={`Read security notice ${notice.number}`}
      aria-label={`Notice ${notice.number}, ${notice.date}: read the security notice${
        notice.cves.length ? ` (${notice.cves.join(", ")})` : ""
      }`}
    >
      <div className={styles.cardHeader}>
        <h4 className={styles.cardTitle}>Notice {notice.number}</h4>
        <span className={styles.date}>{notice.date}</span>
      </div>
      {notice.impact && <p className={styles.impact}>{notice.impact}</p>}
      {notice.cves.length > 0 && (
        <p className={styles.cves}>{notice.cves.join(", ")}</p>
      )}
    </Link>
  );
}

function NoticeSearch({ action }) {
  const [query, setQuery] = useState("");
  const history = useHistory();
  const onSubmit = (event) => {
    event.preventDefault();
    const q = query.trim();
    history.push(q ? `${action}?q=${encodeURIComponent(q)}` : action);
  };
  return (
    <form
      className={styles.search}
      role="search"
      onSubmit={onSubmit}
      aria-label="Search security notices"
    >
      <h4 className={styles.searchLabel}>Search security notices</h4>
      <div className={styles.searchRow}>
        <input
          className={styles.searchInput}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by CVE, product, or keyword"
          aria-label="Search security notices by CVE, product, or keyword"
          title="Search security notices by CVE, product, or keyword"
        />
        <button
          className={styles.searchButton}
          type="submit"
          title="Search the security notices page"
          aria-label="Search: search the security notices page"
        >
          Search
        </button>
      </div>
    </form>
  );
}

export default function LatestNotices() {
  const { notices } = usePluginData("security-notices-data") || {};
  const allUrl = useBaseUrl(NOTICES_PATH);
  if (!notices || notices.length === 0) return null;
  return (
    <div className={styles.panel}>
      <div className={styles.head}>
        <div className={styles.panelHeader}>
          <h3 id="latest-notices" className={styles.panelTitle}>
            Security notices
          </h3>
          <div className={styles.actions}>
            <RssLink
              feedUrl="pathname:///rss/security/notices.xml"
              label="Subscribe to the security notices RSS feed"
            />
            <Link
              className={styles.viewAll}
              to={allUrl}
              title="View all security notices"
              aria-label="View all: see every Camunda 8 security notice"
            >
              View all
            </Link>
          </div>
        </div>
      </div>
      <div className={styles.stack}>
        <NoticeSearch action={allUrl} />
        {notices.slice(0, 1).map((n) => (
          <NoticeCard key={n.number} notice={n} />
        ))}
      </div>
    </div>
  );
}
