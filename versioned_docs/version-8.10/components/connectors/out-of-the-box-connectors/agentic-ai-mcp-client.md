---
id: agentic-ai-mcp-client
title: MCP Client
sidebar_label: MCP Client
description: "Integrate MCP (Model Context Protocol) clients with agentic orchestration."
---

import AoGrid from '../../react-components/\_ao-card';
import { fundamentalCards } from '../../react-components/\_mcp-card-data';

Integrate [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) clients with [agentic orchestration](../../agentic-orchestration/agentic-orchestration-overview.md).

:::tip Camunda as an MCP server
The Orchestration Cluster includes two built-in MCP servers that can be used as remote MCP server targets with the MCP Client connectors:

- The [Orchestration Cluster MCP Server](/apis-tools/orchestration-cluster-api-mcp/orchestration-cluster-api-mcp-overview.md) exposes Camunda's operational capabilities (incidents, user tasks, process instances…). See [Enable and connect](/apis-tools/orchestration-cluster-api-mcp/orchestration-cluster-api-mcp-setup.md#use-with-the-mcp-client-connectors) for configuration details.
- The [Processes MCP Server](/apis-tools/processes-mcp/processes-mcp-overview.md) exposes your deployed BPMN processes as callable tools (served at `/mcp/processes`). See [Enable and connect](/apis-tools/processes-mcp/processes-mcp-setup.md#use-with-the-mcp-client-connectors) for configuration details.
  :::

## About

Camunda's MCP Client enables you to use the [AI Agent connector](./agentic-ai-aiagent.md) together with MCP clients to access tools provided by MCP servers.

:::info
In [AI Agent tool mode](./agentic-ai-mcp-client-config.md#ai-agent-tool-mode), the MCP Client connectors support only tool-related functionality (`tools/list` and `tools/call`). In [standalone mode](./agentic-ai-mcp-client-config.md#standalone-mode), they also support listing resources and resource templates, reading resources, and listing and getting prompts.
:::

This includes:

- Locally started standard input/output servers [STDIO](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#stdio). These are operating system processes launched and managed by the connector runtime.
- Remote MCP servers using [Streamable HTTP](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#streamable-http) and [HTTP with SSE](https://modelcontextprotocol.io/specification/2024-11-05/basic/transports#http-with-sse) (deprecated).

See the MCP Client architecture below:

![MCP Client architecture](agentic-ai/img/mcp-clients-architecture.png)

## MCP Client connectors

Camunda provides two MCP connectors with distinct purposes.

| Connector                                                                  | STDIO       | Remote/HTTP | Configuration                        | Availability                                                                                                | Description                                                                                                            |
| :------------------------------------------------------------------------- | :---------- | :---------- | :----------------------------------- | :---------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| [MCP Remote Client connector](./agentic-ai-mcp-remote-client-connector.md) | Unsupported | Supported   | Properties panel                     | Available on SaaS                                                                                           | Suitable for prototyping with remote MCP servers. Uses on-demand HTTP connections instead of persistent ones.          |
| [MCP Client connector](./agentic-ai-mcp-client-connector.md)               | Supported   | Supported   | Connector runtime + properties panel | Not directly available on SaaS, but a custom runtime running the client connector can be connected to SaaS. | Flexible MCP integration based on persistent connections managed by the connector runtime. Supports STDIO MCP servers. |

:::info
The two connectors are not mutually exclusive and can be used together as long as your environment is configured accordingly.
:::

## HTTP proxy support

In Self-Managed environments, the MCP Client connector supports HTTP proxy configuration, including [plain proxy variables](/self-managed/components/connectors/http-proxy-configuration.md#plain-proxy-variables). See the [AI Agent connector proxy configuration](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-customization.md#http-proxy-configuration) for details, including how to disable proxy support.

The MCP Client connector sends the following connections through the proxy:

In the **Proxy connection** column, `HTTP` means the connection always reaches the proxy over plain HTTP and ignores the `SCHEME` variable. `HTTP or HTTPS` means it honors the `SCHEME` variable, so it can reach a TLS-based proxy.

| Connection                                                                                                                                                                                | Proxy connection |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- |
| Streamable HTTP and SSE transports                                                                                                                                                        | HTTP             |
| OAuth 2.0 client credentials token requests (standard variables only, see [environment variables](/self-managed/components/connectors/http-proxy-configuration.md#environment-variables)) | HTTP or HTTPS    |

## Learn the fundamentals

Understand the fundamental concepts of the MCP Client.

<AoGrid ao={fundamentalCards} columns={3}/>

## Explore further resources

Dive into practical resources to see the MCP Client in action.

<p><a href="https://github.com/camunda/connectors/tree/main/connectors/agentic-ai/examples/ai-agent/ad-hoc-sub-process/ai-agent-chat-mcp#readme" class="link-arrow" target="_blank">Try out this example</a></p>

<p><a href="https://page.camunda.com/webinar-using-mcp-with-camunda-success" class="link-arrow" target="_blank"> Watch this webinar on using MCP with Camunda</a></p>
