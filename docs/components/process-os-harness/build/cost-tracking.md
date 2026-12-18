---
id: cost-tracking
title: Track the cost of agent work
sidebar_label: Cost tracking
description: "ProcessOS Harness records token usage and the approximate cost in USD of agent work in your project, so you can compare the cost of each iteration."
keywords: ["ProcessOS Harness", "cost tracking", "token usage", "usage entries"]
---

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

:::note
Cost tracking is available from ProcessOS Harness 2.0.0-alpha.1. It is not in the stable release 1.0.0. See the [changelog](../changelog.md#alpha).
:::

## About

With cost tracking, you can see the token usage and approximate cost in USD for each project iteration. The goal is to distinguish a $5 iteration from a $500 one, not to reproduce a bill.

The agent performing the work reports its own usage. ProcessOS Harness validates each report, stores it as an entry in your project, and adds up the entries when you request totals.

| Feature                                                      | Use it to                                                   |
| ------------------------------------------------------------ | ----------------------------------------------------------- |
| [Automatic recording](#record-builder-tasks-automatically)   | Record the usage of every builder task without any action.  |
| [Ad-hoc recording](#record-other-work-with-ad-hoc-recording) | Log agent work for the project that happens outside a task. |
| [Summary](#view-the-summary)                                 | Print the totals by phase and kind.                         |

## Record builder tasks automatically

ProcessOS Harness records one `job` entry for each [builder task](builder-task.md). You don't need to do anything.

- The entry covers the period from task activation to completion or failure.
- The entry is stored when the task completes and is committed with the task's output.
- The completion report includes a `Usage:` line.
- If the agent runs several builder tasks in one session, each task gets its own entry, and no part of the session is counted twice.
- Recording never blocks a task. If the agent can't produce a valid entry, the task still completes, and the report states why no usage was stored.

## Record other work with ad-hoc recording

Ad-hoc recording logs a one-off agent session, or part of one, outside a builder task as an `adhoc` entry. Use it for agent work that belongs to the project's delivery, such as optimizing a report or fixing a BPMN model after review.

1. In the session that did the work, ask the agent to log the session's usage, or run `/process-os-usage ad-hoc`.
2. Review the stored entry the skill reports.
3. Commit the entry file under `.camunda/usage/`. The skill doesn't commit it for you.

The skill supports these arguments:

| Argument             | Description                                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--phase <phase>`    | The lifecycle phase of the work: `initialization`, `discovery`, `transformation`, or `implementation`. If you omit it, the phase comes from the active builder task. |
| `--since <ISO-8601>` | The start of the window, for example `2026-11-16T09:00:00Z`. If you omit it, the window is the whole session so far.                                                |

The skill never asks you for the phase. An entry without a phase appears in the `—` row of the summary.

### Decide what to log

| Work                                                 | What to do                                                |
| ---------------------------------------------------- | --------------------------------------------------------- |
| A builder task                                       | Nothing. Completing the task records it.                  |
| Other agent work for the project                     | Log it with `/process-os-usage ad-hoc`.                   |
| Research, co-innovation, or work on ProcessOS itself | Don't log it. Work you don't log stays out of the totals. |

### Log a session correctly

- Use one session per task, so each entry covers one piece of work.
- Log the session in the session that did the work, before you close it. The agent reads only its own current session's usage, so a new session logs only itself.
- Don't log a builder task's work manually. It's already recorded.

If an entry has the agent's session ID, no part of a session is stored twice. The store uses the session ID to match the entries of one session:

- Logging the same session again without `--since` replaces the session's earlier one-off entries.
- To add only later work beside an earlier entry, set `--since` to the time the earlier window ended.
- If the new window partly overlaps a stored one, the skill asks which of the two start times to use.
- If the session also ran builder tasks, the skill logs only the work after the last builder task ended.

If the agent can't report a session ID, these checks don't apply. Logging the same session again then creates a second entry.

## View the summary

To see the totals, ask the agent what the project has cost so far, or run `/process-os-usage summary`.

The summary displays totals by phase and kind in a table. Each row lists the number of entries, model calls, tokens, wall time, and cost in USD. The table also includes a grand total. A `job` entry takes its phase from the builder task's skill and mode.

ProcessOS Harness does not store aggregate totals. It calculates them from the entry files whenever you request a summary. Entries recorded on different branches merge as separate files, so they do not create conflicting totals.

If an entry file in `.camunda/usage/` is invalid, the summary fails and identifies the file rather than printing an understated total. Fix or remove the file, then run the summary again.

## Understand the accuracy

The numbers are approximate. Each entry states how the agent obtained its values:

| Field        | Values                                             | Meaning                                                                                                               |
| ------------ | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `confidence` | `measured`, `estimated`, `unavailable`             | Whether the agent read the numbers from its own recorded usage, estimated them, or had no data.                       |
| `costBasis`  | `agent-reported`, `list-price-estimate`, or `null` | Whether the agent recorded the cost itself or estimated it from published list prices. `null` if `costUsd` is `null`. |

- If the AI coding agent doesn't record a cost, the agent estimates it from the published list prices of the models and names the prices in the entry's `notes` field.
- The agent records an unknown value as `null`, not as `0`.
- A total that includes a `null` value is marked `(partial)`. Read it as a lower bound. A total with no known value is marked `unknown`.

## Privacy

An entry contains counts, timestamps, model names, effort labels, the agent's session ID, an optional builder pseudonym, and the free-text `notes` and `source` fields. The agent is instructed not to write prompts, transcript content, real names, or email addresses into an entry. ProcessOS Harness doesn't check this, so review each entry before you commit it.

ProcessOS Harness never reads an agent's session files. The agent reads its own recorded usage and reports it. ProcessOS Harness stores entries only in your project's `.camunda/usage/` directory and does not send them anywhere. If you commit and push them, they are shared with everyone who can read the repository. Drafts the agent writes before recording are excluded from Git, so they are not included in commits.

The agent reporting its usage runs on an AI platform, which can receive project context. To control what is sent to the platform, see [data handling](../best-practices/data-handling.md#control-what-reaches-the-ai-platform).
