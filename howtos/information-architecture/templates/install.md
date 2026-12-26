---
id: install-<feature>
title: Install <Feature>
sidebar_label: Install
description: "<One sentence: what gets installed, where, and the outcome.>"
keywords: [<feature>, install, <platform>]
---

<!--
TEMPLATE: Install (how-to variant)
Purpose: get <feature> from nothing to a running, verified installation using one recommended method.
Scope: installation guides, which today exist for Self-Managed. SaaS features and client libraries that have no install step do not use this template. Get started pages are not covered by it.
Install is a how-to guide. Apply the how-to guide rules, plus the rules below.
Model: the Camunda 8 Run and Docker Compose "Install and start" pages (about 350 words).
File location: docs/<area>/<feature>/install-<feature>.md (how-tos sit in the feature folder and are grouped as "How-tos" in the sidebar).
Title pattern: "Install <Feature>".
Do not include: architecture, option tables, or a configuration reference. Link to the concept and reference pages.
Do not include: troubleshooting sections. Link to the troubleshoot page.
Delete every "TEMPLATE:" comment before committing.
-->

import PageDescription from '@site/src/components/PageDescription';
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

<PageDescription />

## About this guide

<!-- TEMPLATE: 1–2 sentences. What the reader will have installed and where it runs. Link to the About page for what the feature is, and to the other install method pages (for example Helm and manual) instead of covering them here. -->

Use this guide to install <feature> on <platform>. For <other method>, see <link>.

## Prerequisites

<!-- TEMPLATE: Always include this heading, even if the list is short. Do not rename it to "Requirements" or "Before you begin". Name supported OS, runtimes, versions, permissions, and accounts. Link to guides rather than repeating them. -->

- <Prerequisite 1>
- <Prerequisite 2>

## Install <Feature>

<!-- TEMPLATE: Ordered list, one action per step, bold action then detail. Use tabs only when the steps have the same shape for each OS or method. If the steps diverge for more than a few commands, write one install page per method. Take version numbers from a shared component or a variable. Never hardcode them in prose or commands. -->

<Tabs groupId="os" defaultValue="maclinux" values={[
{ label: 'macOS and Linux', value: 'maclinux' },
{ label: 'Windows', value: 'windows' },
]}>
<TabItem value="maclinux">

1. **<Action>.**

   <Detail or command.>

2. **<Action>.**

   <Detail or command.>

</TabItem>
<TabItem value="windows">

1. **<Action>.**

   <Detail or command.>

</TabItem>
</Tabs>

## Verify the installation

<!-- TEMPLATE: Required. One observable result: a URL that loads, a command with its expected output, or a log line. Say what success looks like. -->

## Stop or uninstall <Feature>

<!-- TEMPLATE: Optional. Include it for local installs and for installs the reader has to shut down cleanly. Remove it otherwise. -->

## Next steps

<!-- TEMPLATE: 2–4 links, most likely first. Say why to follow each, for example Configure or Troubleshoot. -->

- [Configure <feature>](./configure-<feature>.md) to <outcome>.
- [Troubleshoot <feature>](./troubleshoot-<feature>.md) if <symptom>.

<!--
TEMPLATE checklist
- [ ] Title starts with "Install", and the file name and id are install-<feature>.
- [ ] Sections: About this guide, Prerequisites, Install, Verify, Next steps (Stop or uninstall is optional).
- [ ] One recommended method per page. Other methods are linked, not covered.
- [ ] No architecture, no configuration reference, no inline troubleshooting.
- [ ] No hardcoded version numbers.
- [ ] Verify says what success looks like.
-->
