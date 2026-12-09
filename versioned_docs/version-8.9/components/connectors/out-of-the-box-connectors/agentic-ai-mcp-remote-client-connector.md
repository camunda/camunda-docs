---
id: agentic-ai-mcp-remote-client-connector
title: MCP Remote Client connector
sidebar_label: MCP Remote Client connector
description: "Connect an AI agent or a BPMN process to a remote MCP server over Streamable HTTP or HTTP with SSE."
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Connect an AI agent or a BPMN process to a remote MCP server over Streamable HTTP or HTTP with SSE.

## About this connector

The MCP Remote Client connector is an outbound connector that integrates your process with a remote [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server. It connects to a [Streamable HTTP](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#streamable-http) (recommended) or [HTTP with SSE](https://modelcontextprotocol.io/specification/2024-11-05/basic/transports#http-with-sse) (legacy) endpoint. It does not support STDIO servers. To use STDIO servers, use the [MCP Client](./agentic-ai-mcp-client-connector.md) connector.

The connector supports two modes:

- **AI Agent tool**: Use the connector in an ad-hoc sub-process in an agent loop. The AI agent discovers the tools of the MCP server and calls them. See [MCP Client tool discovery](./agentic-ai-mcp-client-tool-discovery.md).
- **Standalone**: Call an MCP operation directly from a BPMN process, without an AI agent.

### Limitations

Since the MCP client functionality is handled by a stateless [job worker](../../concepts/job-workers.md), each activation of an activity using the MCP Remote Client connector requires opening a dedicated HTTP connection/SSE subscription to the MCP server.

For example, each of the following actions in an agent loop opens and closes a dedicated MCP client connection to the remote server:

1. Tool discovery
2. Tool call
3. Every subsequent tool call

Due to this overhead, the MCP Remote Client connector is primarily intended for prototyping and testing purposes. To reduce the overhead, use [client caching](#client-caching). For production or more efficient usage, consider using the [MCP Client](./agentic-ai-mcp-client-connector.md) connector instead.

## Prerequisites

To use the MCP Remote Client connector, you need:

- A remote MCP server that exposes a Streamable HTTP or an HTTP with SSE endpoint, and the credentials for it if the server is secured.
- For an AI agent, an [AI agent ad-hoc sub-process](./agentic-ai-aiagent-subprocess-example.md).

In a Self-Managed environment, install the **MCP Remote Client** element template. Refer to the [element template index](https://github.com/camunda/connectors/blob/main/connectors/agentic-ai/connector-mcp/element-templates/README.md) to find the correct version for your Camunda release.

:::note
Use secrets to avoid exposing credentials as plain text. Refer to [manage secrets](/components/console/manage-clusters/manage-secrets.md) to learn more.
:::

<OutboundConnectorBasics />

## Configuration

### Transport

Select the transport protocol for connecting to the remote MCP server. Streamable HTTP is recommended for new implementations. The SSE transport is considered legacy.

| Property     | Type     | Required | Description                                                                                                                  | Example                           |
| :----------- | :------- | :------- | :--------------------------------------------------------------------------------------------------------------------------- | :-------------------------------- |
| Type         | Dropdown | Yes      | The MCP transport type: **Streamable HTTP** (default) or **SSE**.                                                            | `Streamable HTTP`                 |
| URL          | String   | Yes      | The URL of the MCP server. For Streamable HTTP, it typically ends in `/mcp`. For SSE, it typically ends in `/sse`.           | `https://mcp.example.com/mcp`     |
| HTTP headers | String   | No       | Custom HTTP headers as a FEEL map.                                                                                           | `={ "X-Custom-Header": "value" }` |
| Timeout      | String   | No       | Timeout as an ISO 8601 duration. The timeout applies to the connection to the MCP server and to every request to the server. | `PT60S`                           |

### Authentication

Authentication is configured per transport type. The same options are available for both transports.

| Property       | Type     | Required | Description                                                                                                                  |
| :------------- | :------- | :------- | :--------------------------------------------------------------------------------------------------------------------------- |
| Authentication | Dropdown | Yes      | The authentication method: **None** (default), **Basic**, **Bearer token**, or **OAuth 2.0**. The other inputs depend on it. |

#### None

No authentication headers are added to requests. You can still configure custom **HTTP headers** for API keys or other header-based authentication mechanisms.

#### Basic

Sends an `Authorization: Basic <base64(username:password)>` header with each request.

| Property | Type   | Required | Description                                                                                                                 | Example                    |
| :------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------------- | :------------------------- |
| Username | String | Yes      | The username for authentication.                                                                                            | `mcp-user`                 |
| Password | String | Yes      | The password for authentication. Camunda recommends using [secrets](/components/console/manage-clusters/manage-secrets.md). | `{{secrets.MCP_PASSWORD}}` |

#### Bearer token

Sends an `Authorization: Bearer <token>` header with each request.

| Property     | Type   | Required | Description                                                                                                        | Example                        |
| :----------- | :----- | :------- | :----------------------------------------------------------------------------------------------------------------- | :----------------------------- |
| Bearer token | String | Yes      | The bearer token value. Camunda recommends using [secrets](/components/console/manage-clusters/manage-secrets.md). | `{{secrets.MCP_BEARER_TOKEN}}` |

#### OAuth 2.0

Automatically retrieves and manages access tokens using the OAuth 2.0 client credentials flow (machine-to-machine authentication). Tokens are cached in memory and automatically refreshed when expired. For more details on the flow, see [REST connector OAuth](/components/connectors/protocol/rest.md#rest-connector-oauth-token).

| Property                 | Type     | Required | Description                                                                                                          | Example                          |
| :----------------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------- | :------------------------------- |
| OAuth 2.0 token endpoint | String   | Yes      | The URL to obtain access tokens.                                                                                     | `https://auth.example.com/token` |
| Client ID                | String   | Yes      | Your OAuth client identifier.                                                                                        | `my-client-id`                   |
| Client secret            | String   | Yes      | Your OAuth client secret. Camunda recommends using [secrets](/components/console/manage-clusters/manage-secrets.md). | `{{secrets.MCP_CLIENT_SECRET}}`  |
| Audience                 | String   | No       | The unique identifier of the target API. Required by some OAuth providers.                                           | `mcp-api`                        |
| Scopes                   | String   | No       | The scopes to request authorization for.                                                                             | `read:tools`                     |
| Client authentication    | Dropdown | Yes      | **Send as Basic Auth header** (default) or **Send client credentials in body**.                                      | `Send as Basic Auth header`      |

### Options

| Property              | Type    | Required | Description                                                                                                                   |
| :-------------------- | :------ | :------- | :---------------------------------------------------------------------------------------------------------------------------- |
| Enable client caching | Boolean | No       | Caches the MCP client instance on the connector runtime and reuses it across requests. See [Client caching](#client-caching). |

### Connector mode

| Property       | Type     | Required | Description                                                                                                                                                                                                               |
| :------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Connector mode | Dropdown | Yes      | How the connector is used: **AI Agent tool** (default) or **Standalone**. The operations, filters, and output of both modes are identical to the [MCP Client connector](./agentic-ai-mcp-client-connector.md#operations). |

### Filters

Filters limit which tools, resources, or prompts are available. They work as described for the [MCP Client connector](./agentic-ai-mcp-client-connector.md#filters). The properties are **Included tools**, **Excluded tools**, **Included resources**, **Excluded resources**, **Included prompts**, and **Excluded prompts**. In AI Agent tool mode, only tool filters are available.

### Output mapping

| Property          | Type   | Required | Description                                                                                                                                                                                                                                                                                                                 |
| :---------------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Result variable   | String | No       | Name of the variable to store the response in. Defaults to `toolCallResult`. Change it only if you use the AI Agent connector and the output mapping of the ad-hoc sub-process multi-instance uses a different variable for the [content mapping](./agentic-ai-aiagent-task-example.md#configure-multi-instance-execution). |
| Result expression | Text   | No       | A [FEEL context expression](../../concepts/expressions.md) to unpack the response into multiple process variables.                                                                                                                                                                                                          |

### Error handling

| Property         | Type | Required | Description                                                                                                                                                                            |
| :--------------- | :--- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Error expression | Text | No       | A [FEEL expression](../../concepts/expressions.md) to handle errors, for example to throw a BPMN error. See [BPMN errors](/components/connectors/use-connectors/index.md#bpmn-errors). |

### Retries

| Property      | Type   | Required | Description                                                                                              | Example |
| :------------ | :----- | :------- | :------------------------------------------------------------------------------------------------------- | :------ |
| Retries       | String | No       | Number of retries. The default is `3`.                                                                   | `3`     |
| Retry backoff | String | No       | ISO 8601 duration to wait between retries. The default is `PT30S`.                                       | `PT30S` |
| Job timeout   | String | No       | ISO 8601 duration after which Zeebe considers the job timed out. Leave empty to use the default timeout. | `PT5M`  |

## Operations

The operations are the same as for the [MCP Client connector](./agentic-ai-mcp-client-connector.md#operations). See that page for the input parameters and output of each operation:

- [AI Agent tool mode](./agentic-ai-mcp-client-connector.md#ai-agent-tool-mode): the **Method**, **Parameters**, and **Metadata** properties.
- [Standalone operations](./agentic-ai-mcp-client-connector.md#standalone-operations): List tools, Call tool, List resources, List resource templates, Read resource, List prompts, and Get prompt.

## Client caching

To reduce the connection overhead described in [Limitations](#limitations), the MCP Remote Client connector can cache MCP clients and reuse connections for calls to the same MCP server.

### Per-client caching options

Select **Enable client caching** in the **Options** section of the connector properties to reuse the MCP client connection for as long as configured on the runtime.

:::warning
Enable client caching **only** when authentication credentials do not depend on process-specific data. Cached clients reuse the authentication context from the first connection, which may conflict with process-specific credentials in subsequent calls.
:::

### Runtime cache configuration

In a Camunda 8 Self-Managed setup or a [custom connector runtime](../custom-built-connectors/connector-sdk.md#runtime-environments), configure overall client-caching behavior using the following properties:

:::note
Configuration properties can be defined as environment variables using [Spring Boot conventions](https://docs.spring.io/spring-boot/reference/features/external-config.html#features.external-config.typesafe-configuration-properties.relaxed-binding.environment-variables). To define an environment variable, convert the configuration property to uppercase, remove any dashes `-`, and replace any delimiters `.` with underscores `_`.

For example, the property `camunda.connector.agenticai.mcp.remote-client.client.cache.expire-after` is represented by the environment variable `CAMUNDA_CONNECTOR_AGENTICAI_MCP_REMOTECLIENT_CLIENT_CACHE_EXPIREAFTER`.
:::

```properties
camunda.connector.agenticai.mcp.remote-client.client.cache.enabled=true
camunda.connector.agenticai.mcp.remote-client.client.cache.expire-after=PT10M
camunda.connector.agenticai.mcp.remote-client.client.cache.maximum-size=15
```

## Troubleshooting

<ErrorHandling />

The MCP Remote Client connector can throw the same [error codes](./agentic-ai-mcp-client-connector.md#troubleshooting) as the MCP Client connector. Handle them with an [error expression](#error-handling).

If the connection to the MCP server fails or times out, check the **URL**, the **Timeout**, and the authentication settings. Confirm that the transport **Type** matches the endpoint of the server.

## Further resources

- [MCP Client](./agentic-ai-mcp-client.md)
- [MCP Client connector](./agentic-ai-mcp-client-connector.md)
- [MCP Client tool discovery](./agentic-ai-mcp-client-tool-discovery.md)
- [Model Context Protocol documentation](https://modelcontextprotocol.io/)
