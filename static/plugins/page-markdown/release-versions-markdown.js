// Renders src/data/release-versions.json as Markdown, so the exported .md of the
// release versions page lists every release instead of the <ReleaseVersions />
// component tag. Mirrors the grouping in src/components/ReleaseVersions:
// month, then release date (newest first), then one entry per minor version.
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");

const DATA_PATH = "src/data/release-versions.json";

// The minor line comes from the SaaS name (8.9+gen10), or from the Helm chart
// version (8.9-14.6.0) when a release has no SaaS part.
function minorVersion({ saas, helm, trainName }) {
  const match = (saas || helm || trainName || "").match(/^(\d+\.\d+)/);
  return match ? match[1] : saas || helm || trainName;
}

function formatMonth(isoDate) {
  const [year, month] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}

function groupByDate(entries) {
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
}

const link = (component, label) => {
  const found = component.links.find((l) => l.label === label);
  return found
    ? `[${label === "GitHub changelog" ? "GitHub" : label}](${found.url})`
    : "-";
};

function renderVersion(version) {
  const lines = [];
  const meta = [];
  if (version.saas) meta.push(`**SaaS:** ${version.saas}`);
  if (version.helm) {
    meta.push(
      `**Self-Managed:** Helm chart ${version.helm.replace(/^\d+\.\d+-/, "")}`
    );
  }
  if (meta.length) lines.push(meta.join(" | "), "");
  if (version.note) lines.push(`> **Note:** ${version.note}`, "");

  const helm = version.components.filter(
    (c) => c.name === "Camunda Platform (Helm)"
  );
  const rest = version.components.filter(
    (c) => c.name !== "Camunda Platform (Helm)"
  );
  lines.push(
    "| Component | Version | Changelog | Docker Hub |",
    "| --- | --- | --- | --- |"
  );
  for (const component of [...helm, ...rest]) {
    const name = component.subtext
      ? `${component.name} (${component.subtext})`
      : component.name;
    lines.push(
      `| ${name} | ${component.version} | ${link(component, "GitHub changelog")} | ${link(component, "Docker Hub")} |`
    );
  }
  return lines.join("\n");
}

function renderReleaseVersions(entries) {
  const out = [];
  let currentMonth = null;
  for (const release of groupByDate(entries)) {
    const month = release.date.slice(0, 7);
    if (month !== currentMonth) {
      currentMonth = month;
      out.push(`## ${formatMonth(release.date)}`);
    }
    out.push(`### ${formatDate(release.date)}`);

    const counts = new Map();
    for (const v of release.versions) {
      counts.set(minorVersion(v), (counts.get(minorVersion(v)) || 0) + 1);
    }
    for (const version of release.versions) {
      const minor = minorVersion(version);
      const name = counts.get(minor) > 1 ? version.trainName : minor;
      out.push(
        `#### ${version.label ? `${name} ${version.label}` : name}`,
        renderVersion(version)
      );
    }
  }
  return out.join("\n\n");
}

// Replaces <ReleaseVersions /> with the rendered releases. Also drops the page's
// <RssTip /> and its `export const toc` block, which mean nothing in Markdown.
// Pages without the component are returned unchanged.
async function expandReleaseVersions(content, siteDir) {
  if (!/<ReleaseVersions\s*\/>/.test(content)) return content;
  const entries = JSON.parse(await readFile(join(siteDir, DATA_PATH), "utf8"));
  return content
    .replace(/^export const toc = [\s\S]*?^\}\)\(\);?\s*$/m, "")
    .replace(/<RssTip\b[\s\S]*?\/>/, "")
    .replace(/<ReleaseVersions\s*\/>/, () => renderReleaseVersions(entries));
}

module.exports = { expandReleaseVersions, renderReleaseVersions };
