---
id: whats-new-in-811
title: What's new in Camunda 8.11
sidebar_label: What's new in Camunda 8.11
description: "Highlights and important changes to consider when upgrading to Camunda 8.11."
keywords:
  [
    "what's changed",
    "what's new",
    "whats changed in 8.11",
    "what's changed in 8.11",
    "8.11 changes",
  ]
page_rank: 90
toc_max_heading_level: 2
---

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

:::note Release information

For a full summary of what's included in Camunda 8.11, including all breaking changes, deprecations, and supported environment changes, see [release announcements](/reference/announcements-release-notes/8110/8110-announcements.md) and [release notes](/reference/announcements-release-notes/8110/8110-release-notes.md).

:::

## Upgrade guides {#upgrade-guides}

Ready to upgrade? The following guides offer detailed information on how to upgrade to Camunda 8.11.

<table className="table-callout">
<tr>
    <td width="25%">**Guide**</td>
    <td>**Description**</td>
    <td>**Who is this guide for?**</td>
</tr>
<tr>
    <td>-</td>
    <td>-</td>
    <td>-</td>
</tr>
</table>

## Summary of important changes

Important changes in Camunda 8.11 are summarized as follows:

<table className="table-callout">
<tr>
    <td width="30%">**What's new/changed**</td>
    <td>**Summary**</td>
</tr>
<tr>
    <td>[Agentic orchestration](#agentic-orchestration)</td>
    <td>AI agents work with documents by reference, load document content on demand, pass documents to tools, and return documents to the process.</td>
</tr>
</table>

## Agentic orchestration

Important changes and new features for agentic orchestration are available in 8.11:

### Documents in AI agents

AI agents can now orchestrate documents without reading them. The model sees a short reference for each document from the user prompt, tool results, and events, and loads the content only when it needs it.

- Pass documents to tools with the new `fromAi` type `document`. For example, an agent can hand a large CSV export to a processing tool without loading it into its context window.
- Return documents with the final response of the agent, such as a chart the agent created, and read them in your process from `responseDocuments`.
- Choose per agent if the model gets document references or the full content, and how documents of the user prompt are delivered.

<p class="link-arrow">[How documents flow through an AI agent](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-documents.md#how-documents-flow)</p>
