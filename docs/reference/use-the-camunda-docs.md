---
id: use-the-camunda-docs
title: Use the Camunda docs
sidebar_label: Use the docs
description: "Find the right documentation version, search, use Ask AI, and read the Camunda 8 docs with your own AI tools."
toc_max_heading_level: 2
---

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

## Find the right section

The top navigation groups the docs by what you want to do. Choose the section that matches your goal:

| I want to...                                                     | Start here                                                             |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Try Camunda and follow a first guide                             | [Get started](/guides/introduction-to-camunda-8.md)                    |
| Build AI agents and orchestrate them with people and systems     | [Agentic orchestration](/components/agentic-orchestration/overview.md) |
| Model, run, and monitor processes                                | [Using Camunda](/components/components-overview.md)                    |
| Install, configure, and operate Camunda myself                   | [Self-Managed](/self-managed/about-self-managed.md)                    |
| Call an API or use a client, SDK, or command line tool           | [APIs & tools](/apis-tools/working-with-apis-tools.md)                 |
| Check release notes, security notices, or supported environments | [Reference](/reference/overview.md)                                    |

If you don't recognize a term, look it up in the [glossary](/reference/glossary.md).

## Choose the documentation version

Each Camunda minor version has its own copy of the docs, and the version dropdown at the top left of every page switches between them. Always check that the version matches the Camunda version you run.

| Version                       | Where you find it                                                                       | URL pattern                                         |
| ----------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Latest release                | Opens by default.                                                                       | `/docs/...`                                         |
| Other maintained versions     | Version dropdown.                                                                       | `/docs/<version>/...`                               |
| Unreleased (Next)             | Version dropdown. A warning banner links to the same page in the latest release.        | `/docs/next/...`                                    |
| Versions no longer maintained | **Unmaintained versions** in the version dropdown, which opens a separate archive site. | `https://unsupported.docs.camunda.io/<version>/...` |

Camunda maintains each minor version for 18 months. To learn more, see the [release policy](/reference/announcements-release-notes/release-policy.md).

### Share a link that doesn't change

Links without a version always show the latest release, so their content changes when a new version ships. To pin a link to one version:

1. On the page, select the arrow next to **Copy page**.
2. Select **Copy page link** with the version number to pin the link. Select the entry labeled **latest** or **next** if you want a link that follows the newest content.

Search engines usually rank the latest release first, so check the version when you arrive from a web search. API endpoint pages show an **Added in** badge with the version that introduced the endpoint.

## Search the docs

Select the search box, or press `Ctrl+K` (`Cmd+K` on macOS), to search the version you're viewing. Results come only from that version, so switch versions first if you need another one.

| Search tip                                     | What happens                                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| Misspell a word, for example `incidnet`        | Search still finds the page about incidents.                                        |
| Type part of a word, for example `incid`       | Search matches the beginning of the last word you typed.                            |
| Put a phrase in quotation marks                | Search matches the words in that exact order. A reversed phrase returns no results. |
| Use `*` as a wildcard or `-` to exclude a word | Not supported. Search doesn't treat these characters as operators.                  |
| Paste an error message                         | Use the fixed part of the message and leave out IDs, paths, and timestamps.         |

If search doesn't find what you need, describe your question in plain language to [Ask AI](#ask-ai).

## Ask AI

Select **Ask AI** in the top navigation to ask a question about Camunda in plain language. To ask about the page you're reading, select the arrow next to **Copy page**, and then select **Ask AI about this page**.

Ask AI draws on the latest released documentation, release notes, support articles, forum posts, and blog posts. Keep these limits in mind:

- Answers can be wrong or incomplete. Check answers and code against the documentation before you use them in your environment.
- Ask AI is built from the latest released documentation, so it might not know about unreleased features.
- Forum posts and blog posts can describe older versions. Check the version of anything Ask AI refers to.
- Ask AI doesn't see your environment. Include your Camunda version and whether you use SaaS or Self-Managed in your question.

To help improve answers, rate each response with the thumbs up or thumbs down.

## Use the docs with your own AI tools

You can bring Camunda documentation into your own AI assistant, IDE, or scripts in four ways.

| You want to...                              | Use                                                                                                                                     |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Copy one page to a prompt                   | **Copy page** copies the page as Markdown.                                                                                              |
| Open one page in an assistant               | The arrow next to **Copy page** offers **View as Markdown**, **Open in Claude**, and **Open in ChatGPT**.                               |
| Get the Markdown of a specific page version | Add `.md` to the end of the page URL, without the trailing slash. API endpoint pages don't have a Markdown version.                     |
| Give an AI tool an index or the full docs   | Use `/llms.txt` for an index of links and `/llms-full.txt` for the content in one large file.                                           |
| Query the docs from your IDE or AI tool     | Connect the [Camunda Docs MCP server](/reference/mcp-docs/mcp-docs.md). It uses the same assistant as Ask AI, so the same limits apply. |

## Read admonitions

Admonitions are highlighted boxes that call out information outside the main text. The docs use three types.

| Type    | Meaning                                                                                    |
| ------- | ------------------------------------------------------------------------------------------ |
| Warning | An action that can cause serious or irreversible harm, such as data loss or security risk. |
| Note    | Optional context that helps but isn't required for success.                                |
| Tip     | Optional guidance that helps you work more effectively.                                    |

The three types look like this:

:::warning
Deleting a cluster permanently removes its data and can't be undone.
:::

Notes add context that isn't required.

:::note
This setting applies only to newly created clusters.
:::

Tips suggest a better way to work.

:::tip
Use the version dropdown to compare a feature between releases.
:::

## Follow release and security updates

Three pages cover each Camunda release. Read them in this order when you plan an upgrade:

| Page          | What you find                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------- |
| Announcements | Breaking changes, deprecations, and supported environment changes to act on before you upgrade. |
| What's new    | Curated highlights that help you decide whether to upgrade.                                     |
| Release notes | Every notable feature and fix, organized by release tag.                                        |

Find them under [Release information](/reference/announcements-release-notes/overview.md). To get notified, subscribe to the [security notices RSS feed](pathname:///rss/security/notices.xml) or the [release versions RSS feed](pathname:///rss/releases/versions.xml). The [security notices](/reference/notices.md) and [release versions](/reference/release-versions.md) pages list the same entries.

## Get help and give feedback

- **Help** in the top navigation links to support, downloads, Academy, community, the forum, the blog, and the roadmap.
- Answer **Was this helpful?** at the bottom of a page to send feedback to the docs team.
- Select **Edit this page** to suggest a change on GitHub.
- For product support, bug reports, and feature requests, see [support and feedback](/reference/contact.md).
- To learn what the docs and Ask AI collect, see [data collection](/reference/data-collection/data-collection.md).
