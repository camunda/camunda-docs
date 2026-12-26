import React from "react";
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";
import Heading from "@theme/Heading";
import entries from "@site/src/data/release-versions.json";
import styles from "./styles.module.css";

// Each entry in the data file is one release train:
// { trainName, releaseDate, trainStartDate?, note?, version }.
// Group the entries by releaseDate, newest date first. Entries that share a date
// are ordered by minor version, newest first, so 8.10 shows before 8.9 and 8.8.
const releases = (() => {
  const sorted = [...entries].sort((a, b) =>
    b.releaseDate.localeCompare(a.releaseDate)
  );
  const byDate = new Map();
  for (const { releaseDate, trainName, note, version } of sorted) {
    if (!byDate.has(releaseDate)) {
      byDate.set(releaseDate, { date: releaseDate, versions: [] });
    }
    byDate.get(releaseDate).versions.push({ ...version, trainName, note });
  }
  for (const release of byDate.values()) {
    release.versions.sort((a, b) =>
      minorVersion(b).localeCompare(minorVersion(a), undefined, {
        numeric: true,
      })
    );
  }
  return [...byDate.values()];
})();

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}

function formatMonth(isoDate) {
  const [year, month] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });
}

function monthKey(isoDate) {
  return isoDate.slice(0, 7);
}

function monthId(isoDate) {
  return isoDate.slice(0, 7);
}

// The minor line comes from the SaaS name (8.9+gen10), or from the Helm chart
// version (8.9-14.6.0) when a release has no SaaS part.
function minorVersion({ saas, helm, trainName }) {
  const match = (saas || helm || trainName || "").match(/^(\d+\.\d+)/);
  return match ? match[1] : saas || helm || trainName;
}

// Hides the right-hand and mobile table of contents entries for months and
// dates that the filter removed, so the TOC matches the visible page. The TOC
// is built from the page front matter, so it is filtered in the DOM.
function setHidden(el, hidden) {
  el.hidden = hidden;
  el.style.display = hidden ? "none" : "";
}

function syncToc(hiddenIds) {
  document
    .querySelectorAll('.table-of-contents a[href^="#"]')
    .forEach((link) => {
      const item = link.closest("li");
      if (!item) return;
      const id = decodeURIComponent(link.getAttribute("href").slice(1));
      setHidden(item, hiddenIds.has(id));
    });
}

function VersionContent({ version }) {
  return (
    <>
      <p>
        {version.saas && (
          <>
            <strong>SaaS:</strong> {version.saas}
          </>
        )}
        {version.saas && version.helm && <>&nbsp;&nbsp; </>}
        {version.helm && (
          <>
            <strong>Self-Managed:</strong> Helm chart{" "}
            {version.helm.replace(/^\d+\.\d+-/, "")}
          </>
        )}
      </p>
      {version.note && (
        <div className="alert alert--warning" role="alert">
          {version.note}
        </div>
      )}
      <table>
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}>Component</th>
            <th style={{ textAlign: "left" }}>Version</th>
            <th style={{ textAlign: "left" }}>Changelog</th>
            <th style={{ textAlign: "left" }}>Docker Hub</th>
          </tr>
        </thead>
        <tbody>
          {[
            ...version.components.filter(
              (c) => c.name === "Camunda Platform (Helm)"
            ),
            ...version.components.filter(
              (c) => c.name !== "Camunda Platform (Helm)"
            ),
          ].map((component) => {
            const githubLink = component.links.find(
              (l) => l.label === "GitHub changelog"
            );
            const dockerLink = component.links.find(
              (l) => l.label === "Docker Hub"
            );
            return (
              <tr key={component.name}>
                <td>
                  {component.name}
                  {component.subtext && (
                    <>
                      <br />
                      <span
                        style={{
                          fontSize: "0.85em",
                          color: "var(--ifm-color-emphasis-700)",
                        }}
                      >
                        ({component.subtext})
                      </span>
                    </>
                  )}
                </td>
                <td>{component.version}</td>
                <td>
                  {githubLink ? (
                    <a
                      href={githubLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
                <td>
                  {dockerLink ? (
                    <a
                      href={dockerLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Docker Hub
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

function ReleaseEntry({ release }) {
  const { versions } = release;
  const multiVersion = versions.length > 1;

  // Tab values are the minor line, so the chosen tab is shared across the page.
  // Two releases of the same minor on one date (for example a SaaS generation
  // and a Helm chart fix) would otherwise give the date two identical tabs, so
  // both fall back to the train name.
  const minorCounts = new Map();
  for (const version of versions) {
    const minor = minorVersion(version);
    minorCounts.set(minor, (minorCounts.get(minor) || 0) + 1);
  }

  const tabs = versions.map((version) => {
    const minor = minorVersion(version);
    const repeated = minorCounts.get(minor) > 1;
    return {
      version,
      value: repeated ? `${minor}-${version.trainName}` : minor,
      tabLabel: repeated ? version.trainName : minor,
    };
  });

  return (
    <section>
      <Heading
        as="h3"
        id={release.date}
        style={{
          marginTop:
            "calc(var(--ifm-h3-vertical-rhythm-top, 2) * var(--ifm-leading, 1.25rem))",
        }}
      >
        {formatDate(release.date)}
      </Heading>
      {multiVersion ? (
        <Tabs
          groupId="camunda-version"
          queryString="camunda-version"
          defaultValue={tabs[0].value}
        >
          {tabs.map(({ version, tabLabel, value }) => {
            const label = version.label
              ? `${tabLabel} ${version.label}`
              : tabLabel;
            return (
              <TabItem key={version.trainName} value={value} label={label}>
                <VersionContent version={version} />
              </TabItem>
            );
          })}
        </Tabs>
      ) : (
        <VersionContent version={versions[0]} />
      )}
    </section>
  );
}

function MonthGroup({ month, monthReleases, isLatest }) {
  const id = monthId(monthReleases[0].date);
  const topMargin =
    "calc(var(--ifm-h2-vertical-rhythm-top, 3) * var(--ifm-leading, 1.25rem))";
  const [open, setOpen] = React.useState(false);
  const content = monthReleases.map((release) => (
    <ReleaseEntry key={release.date} release={release} />
  ));

  if (isLatest) {
    return (
      <section style={{ overflow: "hidden" }}>
        <Heading as="h2" id={id} style={{ marginTop: topMargin }}>
          {month}
        </Heading>
        {content}
        <hr />
      </section>
    );
  }

  return (
    <details
      id={id}
      style={{ marginTop: topMargin }}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary style={{ listStyle: "none", cursor: "pointer" }}>
        <Heading as="h2" id={id} style={{ marginTop: 0 }}>
          <span
            style={{
              display: "inline-block",
              marginRight: "0.4em",
              fontSize: "0.7em",
              transform: open ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 0.2s",
            }}
          >
            ▶
          </span>
          {month}
        </Heading>
      </summary>
      {content}
      <hr />
    </details>
  );
}

export default function ReleaseVersions() {
  const [filterVersion, setFilterVersion] = React.useState(null);
  const hiddenIdsRef = React.useRef(new Set());

  const allVersions = [
    ...new Set(releases.flatMap((r) => r.versions.map((v) => minorVersion(v)))),
  ].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));

  const groups = [];
  const seen = new Map();
  const hiddenIds = new Set();

  for (const release of releases) {
    const filteredVersions = filterVersion
      ? release.versions.filter((v) => minorVersion(v) === filterVersion)
      : release.versions;

    if (filteredVersions.length === 0) {
      hiddenIds.add(release.date);
      continue;
    }

    const key = monthKey(release.date);
    if (!seen.has(key)) {
      seen.set(key, []);
      groups.push({
        key,
        label: formatMonth(release.date),
        releases: seen.get(key),
      });
    }
    seen.get(key).push({ ...release, versions: filteredVersions });
  }
  for (const release of releases) {
    const key = monthKey(release.date);
    if (!seen.has(key)) hiddenIds.add(monthId(release.date));
  }

  // Reapply after every render, and when the mobile TOC or a route change
  // re-renders its entries.
  hiddenIdsRef.current = hiddenIds;
  React.useEffect(() => {
    syncToc(hiddenIds);
  });
  React.useEffect(() => {
    let frame = null;
    const observer = new MutationObserver(() => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        syncToc(hiddenIdsRef.current);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      syncToc(new Set());
    };
  }, []);

  return (
    <>
      <div className={styles.controls}>
        <div
          className={styles.chips}
          role="toolbar"
          aria-label="Filter releases by version"
        >
          {allVersions.map((v) => (
            <button
              key={v}
              type="button"
              className={`${styles.chip} ${
                filterVersion === v ? styles.chipActive : ""
              }`}
              aria-pressed={filterVersion === v}
              onClick={() => setFilterVersion(filterVersion === v ? null : v)}
            >
              {v}
            </button>
          ))}
        </div>
        {filterVersion && (
          <button
            type="button"
            className={styles.clear}
            onClick={() => setFilterVersion(null)}
          >
            Clear filter
          </button>
        )}
      </div>
      {groups.map(({ key, label, releases: monthReleases }, i) => (
        <MonthGroup
          key={key}
          month={label}
          monthReleases={monthReleases}
          isLatest={i <= 1}
        />
      ))}
    </>
  );
}
