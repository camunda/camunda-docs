---
id: troubleshoot-<feature>
title: Troubleshoot <Feature>
sidebar_label: Troubleshoot
description: "<One sentence: the problems this page helps diagnose and fix for <feature>.>"
keywords: [<feature>, troubleshoot, <error name>, <symptom term>]
---

<!--
TEMPLATE: Troubleshoot (how-to variant)
Purpose: help a reader who sees a problem find the cause and fix it.
Troubleshoot is a how-to guide organized by symptom. Apply the how-to guide rules, plus the rules below.
Models: "Troubleshoot secret resolution failures" (symptom table up front) and "Troubleshoot app integrations" (SaaS and Self-Managed tabs).
File location, one troubleshoot page: docs/<area>/<feature>/troubleshoot-<feature>.md (grouped as "How-tos" in the sidebar).
File location, more than one troubleshoot page: move them into docs/<area>/<feature>/troubleshooting/ (see "Several troubleshoot pages" below).
Title pattern: "Troubleshoot <Feature>" for a page that covers several problems, or "Troubleshoot <specific problem>" for a page about one problem.
Do not include: how the feature works or why it behaves this way (link to the concept page), or install steps (link to the install page).
Headings name what the reader sees: the symptom or the exact error text. They never name the cause or the fix.
Delete every "TEMPLATE:" comment before committing.
-->

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

## About this guide

<!-- TEMPLATE: 1–2 sentences: which feature and which kinds of problems this page covers. Link to the install, configure, and concept pages for anything out of scope. -->

Use this guide to diagnose and fix common problems with <feature>.

## Before you start

<!-- TEMPLATE: Optional. What to collect or enable first: versions, where the logs are, how to turn on debug logging. Remove if not needed. -->

## Find your symptom

<!-- TEMPLATE: Include when the page has four or more symptoms. One row per symptom. Quote error messages exactly, in code format, so that search and agents can match them. -->

| Symptom                | Likely cause  | Go to                          |
| :--------------------- | :------------ | :----------------------------- |
| <What the reader sees> | <Short cause> | [<Symptom heading>](#<anchor>) |

## <Symptom, as the reader sees it>

<!-- TEMPLATE: One H2 per symptom, with the same three labels each time. Use tabs when the fix differs between SaaS and Self-Managed. A symptom with a one-line fix can stay in the table above with no section of its own. -->

**Cause:** <What is wrong, in one or two sentences.>

**Fix:**

1. <Action.>
2. <Action.>

**Verify:** <How the reader confirms the problem is gone.>

## <Next symptom>

**Cause:** <...>

**Fix:** <...>

## Get more help

<!-- TEMPLATE: Optional. What to send to support or where to ask if this page did not solve the problem: versions, logs, the incident ID. -->

<!--
TEMPLATE: Several troubleshoot pages
When a feature has more than one troubleshoot page, put them in a troubleshooting/ folder:
  troubleshooting/troubleshoot-<feature>.md   Landing page of the folder. Keep only About this guide and the "Find your symptom" table, linking to the pages below.
  troubleshooting/troubleshoot-<problem>.md   One page per problem, written with this template.
Use the landing page template rules: no fixes on the landing page. The folder is a "Troubleshooting" category in the sidebar.
When a single page becomes a folder, its URL changes. Add a redirect to static/.htaccess (see the repo instructions).
-->

<!--
TEMPLATE checklist
- [ ] Title starts with "Troubleshoot", and the file name and id are troubleshoot-<feature> or troubleshoot-<problem>.
- [ ] Every heading is a symptom or an exact error message, not a cause.
- [ ] Every symptom has a Cause and a Fix.
- [ ] A "Find your symptom" table exists if there are four or more symptoms.
- [ ] No explanation of how the feature works (linked to the concept page instead).
- [ ] Error text is quoted exactly, in code format.
- [ ] Out-of-scope third-party tool usage is linked, not taught.
- [ ] More than one troubleshoot page: they live in troubleshooting/ with a landing page.
-->
