---
id: agentic-ai-mcp-client-connector
title: MCP Client connector
sidebar_label: MCP Client connector
description: "Connect an AI agent or a BPMN process to MCP servers through MCP clients managed by the connector runtime."
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Connect an AI agent or a BPMN process to local (STDIO) and remote MCP servers through MCP clients managed by the connector runtime.

:::note
This connector is not directly available on Camunda 8 SaaS. Instead, you can connect a custom connector runtime configured to run the MCP Client connector to your Camunda 8 SaaS instance.
:::

## About this connector

The MCP Client connector is an outbound connector that integrates your process with a [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server. The connector runtime starts and manages the MCP client connections, unlike the job worker in the [MCP Remote Client connector](./agentic-ai-mcp-remote-client-connector.md#limitations). This lets you use both STDIO and remote MCP servers without the overhead of repeatedly opening and closing connections for each interaction.

The connector supports two modes:

- **AI Agent tool**: Use the connector in an ad-hoc sub-process in an [agent loop](/reference/glossary.md#agent-loop). The AI agent discovers the tools of the MCP server and calls them. See [MCP Client tool discovery](./agentic-ai-mcp-client-tool-discovery.md).
- **Standalone**: Call an MCP operation directly from a BPMN process, without an AI agent.

For an overview of the MCP Client connectors, see [MCP Client](./agentic-ai-mcp-client.md).

## Prerequisites

To use the MCP Client connector, you need:

- A connector runtime with the MCP Client connector enabled and the MCP clients you want to use defined. See [Runtime configuration](#runtime-configuration).
- An MCP server the runtime can reach: a STDIO server the runtime can start, or a remote server that uses Streamable HTTP or HTTP with SSE.
- For an AI agent, an [AI agent ad-hoc sub-process](./agentic-ai-aiagent-subprocess-example.md).

In a Self-Managed environment, install the **MCP Client** element template. Refer to the [element template index](https://github.com/camunda/connectors/blob/stable/8.10/connectors/agentic-ai/connector-agentic-ai/element-templates/README.md#mcp-client-connectors) to find the correct version for your Camunda release.

<OutboundConnectorBasics />

## Runtime configuration

:::note
Configuration properties can be defined as environment variables using [Spring Boot conventions](https://docs.spring.io/spring-boot/reference/features/external-config.html#features.external-config.typesafe-configuration-properties.relaxed-binding.environment-variables).

To define an environment variable, convert the configuration property to uppercase, remove any dashes `-`, and replace any delimiters `.` with underscores `_`.

For example, the property `camunda.connector.agenticai.mcp.remote-client.client.cache.expire-after` is represented by the environment variable `CAMUNDA_CONNECTOR_AGENTICAI_MCP_REMOTECLIENT_CLIENT_CACHE_EXPIREAFTER`.
:::

To use the MCP Client connector, it must be enabled in the connector runtime. Any clients that should be available to the connector must also be defined in the runtime configuration.

STDIO servers can use any programming language or execution runtime available on the machine running the connector runtime. The example below starts MCP servers using both Node.js and Docker, and therefore requires a Node.js and Docker environment to be available.

:::warning
Configuring STDIO servers results in the connector runtime starting and managing the lifecycle of the configured processes. When configuring third-party MCP servers, ensure that the configured commands are trusted and secure.
:::

```yaml
camunda:
  connector:
    agenticai:
      mcp:
        client:
          enabled: true # <-- disabled by default
          clients:
            # STDIO server started as Node.js process (requires Node.js runtime)
            filesystem: # <-- client ID, needed to reference the client in the MCP Client connector configuration
              type: stdio
              stdio:
                command: npx
                args:
                  - "-y"
                  - "@modelcontextprotocol/server-filesystem"
                  - "<path-to-files>"
                env:
                  MY_ENV_VAR: "my-value" # <-- optional environment variables

            # STDIO server started as docker container (requires Docker being available)
            time:
              type: stdio
              stdio:
                command: docker
                args:
                  - "run"
                  - "-i"
                  - "--rm"
                  - "mcp/time"

            # Remote Streamable HTTP MCP server (recommended for remote servers)
            # fetch:
            #   enabled: true
            #   type: http
            #   http:
            #     url: https://remote.mcpservers.org/fetch/mcp
            #     headers:
            #       X-Dummy: dummy-value
            #     # authentication examples
            #     authentication:
            #       type: basic # or bearer or oauth
            #       basic:
            #         username: my-username
            #         password: my-password
            #       bearer:
            #         token: my-token
            #       oauth:
            #         oauth-token-endpoint: http://example.com/oauth/token
            #         client-id: my-client-id
            #         client-secret: my-client-secret
            #         scopes: my-scope
            #         audience: my-audience
            #         client-authentication: basic-auth-header # or credentials-body

            # Connection to a remote HTTP/SSE MCP server
            # some-remote-sse-server:
            #   enabled: false
            #   type: sse
            #   sse:
            #     url: https://example.com/mcp/sse
            #     headers:
            #       X-Dummy: dummy-value
            #     authentication:
            #       ...
```

The YAML structure above describes the overall configuration structure of the MCP Client connector. How to configure
this for your specific use case varies on the connector runtime you are using.

### Camunda 8 Run

1. Download and extract the latest [Camunda 8 Run](/self-managed/quickstart/developer-quickstart/c8run.md) release (at
   least version 8.8.0-alpha6).
2. Before starting Camunda 8 Run, create a config file (for example `mcp-clients.yml`) in the same directory as
   `connectors-application.properties` and add the MCP Client configuration as shown above. Adapt the configuration as
   needed.
3. Edit `connectors-application.properties` and add the following line to include your custom config file:
   ```properties
   spring.config.import=file:./mcp-clients.yml
   ```
4. [Start Camunda 8 Run](/self-managed/quickstart/developer-quickstart/c8run/install-start.md#install-and-start-camunda-8-run).
5. While starting up, you can follow `logs/connectors.log`. If configured correctly, you should see log messages for the
   initialization of the configured MCP clients and the registration of the MCP Client connector:
   ```log
   [...] Creating MCP client with ID 'filesystem'
   [...] Creating MCP client with ID 'time'
   [...] Starting job worker: JobWorkerValue{type='io.camunda.agenticai:mcpclient:xxx', name='MCP Client', ...}
   ```

### Custom project using the Spring Boot starter runtime

1. Create a new Spring Boot project.
2. Add the [Camunda Connector Spring Boot starter](../custom-built-connectors/connector-sdk.md#spring-boot-starter-runtime) and the Agentic AI dependencies to your `pom.xml`:

   ```xml
   <project>
       <!-- .... -->

       <properties>
           <version.connectors>8.8.0</version.connectors>
       </properties>

       <dependencies>
           <!-- .... -->

           <dependency>
               <groupId>io.camunda.connector</groupId>
               <artifactId>spring-boot-starter-camunda-connectors</artifactId>
               <version>${version.connectors}</version>
           </dependency>
           <dependency>
               <groupId>io.camunda.connector</groupId>
               <artifactId>connector-agentic-ai</artifactId>
               <version>${version.connectors}</version>
           </dependency>

           <!-- .... -->
       </dependencies>

       <!-- .... -->
   </project>
   ```

3. Configure the SDK to connect to your cluster, according to [the Camunda SDK documentation](../../../apis-tools/camunda-spring-boot-starter/getting-started.md).
4. In your application configuration file (e.g., `application.yml`), add the MCP client configuration as shown above.
5. If you only want to run the MCP Client connector (for example, because you're connecting the runtime to SaaS), disable the other Agentic AI connectors provided by the `connector-agentic-ai` dependency:

   ```yaml
   camunda:
     connector:
       agenticai:
         aiagent:
           outbound-connector:
             enabled: false
           job-worker:
             enabled: false
         ad-hoc-tools-schema-resolver:
           enabled: false
         mcp:
           remote-client:
             enabled: false
         a2a:
           client:
             outbound:
               enabled: false
             polling:
               enabled: false
             webhook:
               enabled: false
   ```

## Configuration

### Client

| Property  | Type   | Required | Description                                                                                                         | Example      |
| :-------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------ | :----------- |
| Client ID | String | Yes      | The ID of the MCP client. It must match a client ID configured on your [connector runtime](#runtime-configuration). | `filesystem` |

### Connector mode

| Property       | Type     | Required | Description                                                                                                                                                                                                                |
| :------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Connector mode | Dropdown | Yes      | How the connector is used: **AI Agent tool** (default) or **Standalone**. For AI Agent tool mode, see [AI Agent tool mode](#ai-agent-tool-mode). For standalone mode, see [Standalone operations](#standalone-operations). |

### Filters

Filters limit which tools, resources, or prompts are available. If you don't configure filters, everything the MCP server provides is available. Filters also prevent excluded items from being executed, for example in tool calls.

In AI Agent tool mode, only tool filters are available. In standalone mode, the filters shown depend on the selected operation.

| Property           | Type | Required | Description                                                            | Example                                |
| :----------------- | :--- | :------- | :--------------------------------------------------------------------- | :------------------------------------- |
| Included tools     | Text | No       | Tools that can be used. By default, all tools are allowed.             | `["read_file", "read_multiple_files"]` |
| Excluded tools     | Text | No       | Tools that cannot be used. Overrides any included tools.               | `["write_file"]`                       |
| Included resources | Text | No       | Resources that can be accessed. By default, all resources are allowed. | `["file:///docs/readme.md"]`           |
| Excluded resources | Text | No       | Resources that cannot be accessed. Overrides any included resources.   | `["file:///docs/secret.md"]`           |
| Included prompts   | Text | No       | Prompts that can be accessed. By default, all prompts are allowed.     | `["summarize"]`                        |
| Excluded prompts   | Text | No       | Prompts that cannot be accessed. Overrides any included prompts.       | `["internal_prompt"]`                  |

For example, an MCP client connected to a [file system MCP server](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem) could include only `["read_file", "read_multiple_files"]` to allow read-only access, or exclude `["write_file"]` to prevent write operations.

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

### HTTP proxy

In Self-Managed environments, the MCP Client connector supports HTTP proxy configuration, including [plain proxy variables](/self-managed/components/connectors/http-proxy-configuration.md#plain-proxy-variables). See the [AI Agent connector proxy configuration](./agentic-ai-aiagent-customization.md#http-proxy-configuration) for details, including how to disable proxy support.

## Operations

### AI Agent tool mode

Use when an AI agent in an ad-hoc sub-process calls the connector as a tool. This is the default mode. The AI agent populates the `toolCall` variable during tool discovery and tool calling. In AI Agent tool mode, the connector supports only the `tools/list` and `tools/call` methods.

#### Input parameters

You typically only need to change the defaults if the ad-hoc sub-process multi-instance uses an input element other than `toolCall`.

| Property   | Type   | Required | Description                                                                                                                                                                    | Example                 |
| :--------- | :----- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------- |
| Method     | String | Yes      | The [MCP method](https://modelcontextprotocol.io/specification/2025-06-18/server/tools#protocol-messages) to call. Defaults to `=toolCall.method`.                             | `=toolCall.method`      |
| Parameters | String | No       | The parameters to pass to the MCP method. Defaults to `=toolCall.params`.                                                                                                      | `=toolCall.params`      |
| Metadata   | String | No       | MCP `_meta` parameters to pass with the request. The value is forwarded unmodified as the `_meta` field of the MCP request. The MCP server defines which metadata is required. | `={ "traceId": "abc" }` |

#### Output

The response of the MCP method is returned to the AI agent. You don't map it manually.

### Standalone operations

Use to call an MCP operation directly from a BPMN process. Select an **Operation**. All standalone operations also accept the optional **Metadata** property described in [AI Agent tool mode](#input-parameters).

| Property  | Type     | Required | Description                                                                                                                                                                                                                                                                  |
| :-------- | :------- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operation | Dropdown | Yes      | One of [List tools](#list-tools), [Call tool](#call-tool), [List resources](#list-resources), [List resource templates](#list-resource-templates), [Read resource](#read-resource), [List prompts](#list-prompts), or [Get prompt](#get-prompt). Defaults to **List Tools**. |

#### List tools

Retrieves the tools available on the MCP server. Subject to the **Included tools** and **Excluded tools** filters. This operation has no additional input parameters.

**Output:** an object with a `toolDefinitions` list.

#### Call tool

Invokes a tool on the MCP server. Subject to the tool filters.

| Property       | Type   | Required | Description                                      | Example                         |
| :------------- | :----- | :------- | :----------------------------------------------- | :------------------------------ |
| Tool name      | String | Yes      | The name of the tool to call.                    | `read_file`                     |
| Tool arguments | String | No       | The tool arguments as a FEEL context expression. | `={ "path": "/tmp/readme.md" }` |

**Output:** an object with the tool `name`, a `content` list, and `isError`, which indicates whether the tool reported an error.

#### List resources

Retrieves the resources available on the MCP server. Subject to the resource filters. This operation has no additional input parameters.

**Output:** an object with a `resources` list.

#### List resource templates

Retrieves the resource templates available on the MCP server. Resource templates are similar to resources, but include parameters for dynamic resource access. Subject to the resource filters. This operation has no additional input parameters.

**Output:** an object with a `resourceTemplates` list.

#### Read resource

Retrieves the content of a resource.

| Property     | Type   | Required | Description                      | Example                  |
| :----------- | :----- | :------- | :------------------------------- | :----------------------- |
| Resource URI | String | Yes      | The URI of the resource to read. | `file:///docs/readme.md` |

**Output:** an object with a `contents` list.

#### List prompts

Retrieves the prompts available on the MCP server. Subject to the prompt filters. This operation has no additional input parameters.

**Output:** an object with a `promptDescriptions` list.

#### Get prompt

Retrieves a prompt and its messages, optionally customized by arguments.

| Property         | Type   | Required | Description                                                    | Example                    |
| :--------------- | :----- | :------- | :------------------------------------------------------------- | :------------------------- |
| Prompt name      | String | Yes      | The name of the prompt to get.                                 | `summarize`                |
| Prompt arguments | String | No       | The arguments for the prompt generation, as a FEEL expression. | `={ "topic": "invoices" }` |

**Output:** an object with a `description` and a `messages` list.

## Troubleshooting

<ErrorHandling />

The MCP Client connector can throw the following error codes. Handle them with an [error expression](#error-handling).

| Error code                       | Description                                                 |
| :------------------------------- | :---------------------------------------------------------- |
| `MCP_CLIENT_INVALID_PARAMS`      | A required parameter is missing or has an invalid type.     |
| `MCP_CLIENT_INVALID_METHOD`      | The requested MCP method is not supported by the connector. |
| `MCP_CLIENT_READ_RESOURCE_ERROR` | Reading the resource failed.                                |
| `MCP_CLIENT_GET_PROMPT_ERROR`    | Getting the prompt failed.                                  |

If the process cannot find your MCP client, check that the **Client ID** matches a client ID in the runtime configuration and that the client is enabled. On startup, the runtime logs a message for each configured client.

## Further resources

- [MCP Client](./agentic-ai-mcp-client.md)
- [Configure MCP Client connectors](./agentic-ai-mcp-client-config.md)
- [MCP Client tool discovery](./agentic-ai-mcp-client-tool-discovery.md)
- [Model Context Protocol documentation](https://modelcontextprotocol.io/)
