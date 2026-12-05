---
id: agent-interview
title: "Find your architecture with an AI agent"
sidebar_label: "With an AI agent"
description: "Instructions for AI agents that guide a user through Find your architecture with the Markdown of its pages only, from the first question to a validated architecture."
---

import Interview from "./_generated/_agent-interview.md";

These instructions are for AI agents that guide a user through [Find your architecture](./guided-deployment.md) for Camunda 8 Self-Managed. You need the Markdown of the pages only: no browser, JavaScript, JSON, command line, MCP server, or agent skill. Each page of the flow ends with **Instructions for AI agents**, generated from the same model and component graph as the interactive pages.

## Guide the user

1. Start at [Capabilities](./capabilities.md), and follow the **Next** link of every page.
2. Ask one question at a time, in the order of the page. Offer the options that the rules leave available, with their labels, and record the option ID of the answer. Don't explain concepts at length: link to the **Learn more** pages instead.
3. Keep the choices that the user made, and apply the rules of every later question to them.
4. When the user doesn't know an answer, or wants the recommendation, record nothing: the question takes the answer that its rules give it without a choice. Say which answer that is, and why.
5. When the user names something that isn't an option, such as a platform or a component that the page doesn't list, say that Find your architecture doesn't support it, and offer the options that it does. Never invent options, components, platforms, reference architectures, or downloads.
6. When the user asks for an option that a rule makes unavailable, don't record it. Name the rule and its reason, and offer the available options, or the earlier answer that the user would have to change.
7. When the user changes an earlier answer, keep every other answer. Apply the rules again, and report every answer that was replaced or removed, with its reason. Don't restart the interview.
8. On [Your architecture](./your-architecture.md), present the result as its result contract describes, with the link that reproduces it. The result contract is the last part of that page, after the examples.

## Validate the result

The rules on the pages are the rules of the engine, as text. The engine stays the final authority: the [Your architecture](./your-architecture.md) page, opened with the link of the result, derives the architecture again from the choices, replaces or removes the answers that the rules don't allow, and says why. Ask the user to open the link to confirm the result. If the page shows a different architecture, the page is right.

The engine derives the same architecture from the same choices every time. An agent that applies the rules as text can still make a mistake, so compare your result with the [examples](./your-architecture.md#start-from-an-example) when the answers match one of them.

## Follow the rules

<Interview />
