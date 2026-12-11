---
id: release-versions
title: "Release versions"
description: "Camunda 8 releases including SaaS generations, Helm chart versions, and component version details."
toc_max_heading_level: 2
---

import PageDescription from '@site/src/components/PageDescription';
import ReleaseVersions from '@site/src/components/ReleaseVersions';
import RssTip from '@site/src/components/ReleaseVersions/RssTip';
import releaseData from '@site/src/data/release-versions.json';

export const toc = (() => {
const entries = [
{ value: 'About', id: 'about', level: 2 },
{ value: 'Browse release versions', id: 'browse-release-versions', level: 2 },
];
const seenMonths = new Set();
const dates = [...new Set(releaseData.map((r) => r.releaseDate))].sort().reverse();
for (const date of dates) {
const [year, month, day] = date.split('-').map(Number);
const monthKey = date.slice(0, 7);
if (!seenMonths.has(monthKey)) {
seenMonths.add(monthKey);
const monthValue = new Date(year, month - 1, 1).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
entries.push({ value: monthValue, id: monthKey, level: 2 });
}
const dateValue = new Date(year, month - 1, day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
entries.push({ value: dateValue, id: date, level: 3 });
}
return entries;
})();

<PageDescription />

<RssTip />

## About

Each release shows the component versions shipped with the release as well as GitHub/Docker Hub component links.

**SaaS**: Generation numbers (for example, 8.9+gen9) indicate a patch deployment to the SaaS platform. A higher generation number means a newer patch within the same minor version.

**Self-Managed:** Use the version tabs to find the component versions that correspond to your Helm chart release. To map Helm chart versions to component versions, see the [Camunda Helm chart version matrix](https://helm.camunda.io/camunda-platform/version-matrix/).

## Browse release versions

Filter releases by version to find the component versions that ship with a release. Releases are listed newest first.

<ReleaseVersions />
