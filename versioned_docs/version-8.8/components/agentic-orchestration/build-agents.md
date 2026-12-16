---
id: build-agents
title: Build AI agents
sidebar_label: Build AI agents
description: "Build AI agents in Camunda by modeling an AI agent, connecting it to an LLM, and giving it tools and memory."
keywords:
  ["build AI agent", "AI agent", "agentic orchestration", "tools", "LLM"]
---

import PageDescription from '@site/src/components/PageDescription';
import AoGrid from '../react-components/\_ao-card';
import AoGetStartedBanner from '../react-components/\_ao-get-started-banner';
import { buildCards } from '../react-components/\_ao-card-data';

<PageDescription />

## About

Ready to start building [AI agents](/reference/glossary.md#ai-agent) in Camunda? An AI agent runs its agent loop in Camunda's engine, which activates each tool call as a governed BPMN activity. You model the agent with the [AI Agent connector](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent.md).

:::tip
Get started by [building your first AI agent](/guides/getting-started-agentic-orchestration.md).
:::

## Choose an LLM

A [large language model (LLM)](/reference/glossary.md#large-language-model-llm) provides the agent's reasoning. The agent sends it a [prompt](/reference/glossary.md#prompt) and the available tools, and the LLM decides what to do next.

- To get started quickly in Camunda SaaS, use the [Camunda-provided LLM](/components/agentic-orchestration/camunda-provided-llm.md).
- To choose a model, see [choose the right LLM](/components/agentic-orchestration/choose-right-model-agentic.md).
- To compare recommendations and write effective prompts, see [LLM recommendations](/components/agentic-orchestration/model-recommendations-agentic.md).

## Extend your agent capabilities

Use these guides to add tools and long-term memory to your agent.

Tools are the BPMN activities an agent can call to act on your systems, such as service tasks, [human tasks](/reference/glossary.md#human-task), and sub-processes. The agent selects which tools to run, and Camunda applies retries and incident handling to each call.

By default, an agent only knows what is in its conversation context. To give it long-term memory, store [embeddings](/reference/glossary.md#embedding-vector-embedding) in a vector database and retrieve them when the agent needs them.

<AoGrid ao={buildCards} columns={3}/>

<AoGetStartedBanner />
