---
id: http-proxy-configuration
title: HTTP proxy configuration
sidebar_label: HTTP proxy configuration
description: Configure HTTP proxy settings for Camunda connectors in Self-Managed environments.
---

Configure HTTP proxy settings for Camunda connectors in Self-Managed environments.

## Configuration methods

In Self-Managed environments, you can configure connectors to route HTTP requests through a proxy server using one of these two methods:

| Configuration type                                                                        | Scope                                                                                                                                                  | Example                                                                                                                                                                            |
| :---------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [JVM properties](https://docs.oracle.com/javase/8/docs/technotes/guides/net/proxies.html) | JVM, **the whole runtime** will be affected. **Any HTTP client** used internally (for example, in a connector, or the Zeebe client) might be affected. | `-Dhttp.proxyHost=proxy -Dhttp.proxyPort=3128 -Dhttps.proxyHost=proxy -Dhttps.proxyPort=3128 -Dhttp.nonProxyHosts=OTHER_DOMAIN`                                                    |
| Environment variables                                                                     | Connector-scoped, **only supported connectors** such as the REST connector will be affected                                                            | `CONNECTOR_HTTP_PROXY_HOST=proxy; CONNECTOR_HTTP_PROXY_PORT=3128; CONNECTOR_HTTPS_PROXY_HOST=proxy; CONNECTOR_HTTPS_PROXY_PORT=3128; CONNECTOR_HTTP_NON_PROXY_HOSTS=OTHER_DOMAIN;` |

## HTTP/HTTPS properties

Depending on the **target URL**, you can set the proxy as an HTTP or HTTPS protocol handler:

- A target URL such as `http://example.com` will use the HTTP protocol handler.
- A target URL such as `https://example.com` will use the HTTPS protocol handler.

### JVM properties

You can set the following standard JVM properties for HTTP and HTTPS:

| Property (HTTP target URL) | Property (HTTPS target URL) | Description                                              |
| :------------------------- | :-------------------------- | :------------------------------------------------------- |
| `http.proxyHost`           | `https.proxyHost`           | The host name of the proxy server.                       |
| `http.proxyPort`           | `https.proxyPort`           | The port number (default is 80 for HTTP, 443 for HTTPS). |

Some HTTP clients might offer more properties to configure the proxy. For example, the [Apache HTTP client](https://hc.apache.org/httpcomponents-client-5.6.x/current/httpclient5/apidocs/org/apache/hc/client5/http/impl/classic/HttpClientBuilder.html) used in the REST connector offers the following properties:

| Property (HTTP target URL) | Property (HTTPS target URL) | Description                                       |
| :------------------------- | :-------------------------- | :------------------------------------------------ |
| `http.proxyUser`           | `https.proxyUser`           | _(optional)_ The username to log in to the proxy. |
| `http.proxyPassword`       | `https.proxyPassword`       | _(optional)_ The password to log in to the proxy. |

The `http.nonProxyHosts` property applies to both HTTP and HTTPS target URLs:

| Property             | Description                                                                                                                                                                                                                                                                                                                     |
| :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `http.nonProxyHosts` | <p> _(optional)_ A list of hosts to connect to directly, bypassing the proxy.</p><p><ul><li>Specify as a list of patterns, separated by <code>\|</code>.</li><li>Patterns can start or end with a `*` for wildcards.</li><li>Any host matching one of these patterns uses a direct connection instead of a proxy.</li></ul></p> |

:::note
To ensure Camunda can properly access Camunda components when using JVM properties, non-proxy hosts must contain `camunda-platform-zeebe|camunda-platform-keycloak`.
:::

:::important
The connector runtime uses internal HTTP calls between pods (for example, for `/connectors/inbound-instances`) by resolving the headless service name to pod IPs. These internal calls use the resolved IP (for example, `10.7.108.230`), not the original service hostname. If you configure JVM-wide proxies using `-Dhttp.proxyHost` or `-Dhttps.proxyHost`, make sure `http.nonProxyHosts` (and/or `CONNECTOR_HTTP_NON_PROXY_HOSTS`) also includes patterns for your cluster CIDRs (for example, `10.*` or `10.244.*`), not only service DNS names like `*.svc.cluster.local`. Otherwise, internal pod-to-pod traffic may be routed through your corporate proxy and fail with 403 or TLS parsing errors.
:::

### Environment variables

As an alternative to using JVM properties, the proxy settings can also be set with environment variables:

| Variable (HTTP target URL)      | Variable (HTTPS target URL)      | Description                                                                                                                            |
| :------------------------------ | :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| `CONNECTOR_HTTP_PROXY_HOST`     | `CONNECTOR_HTTPS_PROXY_HOST`     | The host name of the proxy server.                                                                                                     |
| `CONNECTOR_HTTP_PROXY_PORT`     | `CONNECTOR_HTTPS_PROXY_PORT`     | The port number.                                                                                                                       |
| `CONNECTOR_HTTP_PROXY_USER`     | `CONNECTOR_HTTPS_PROXY_USER`     | _(optional)_ The username to log in to the proxy.                                                                                      |
| `CONNECTOR_HTTP_PROXY_PASSWORD` | `CONNECTOR_HTTPS_PROXY_PASSWORD` | _(optional)_ The password to log in to the proxy.                                                                                      |
| `CONNECTOR_HTTP_PROXY_SCHEME`   | `CONNECTOR_HTTPS_PROXY_SCHEME`   | _(optional)_ The scheme of the proxy server. This allows you to use the `https` protocol to contact your proxy. The default is `http`. |

The proxy is used only if you set both the host and the port variable. The `CONNECTOR_HTTP_NON_PROXY_HOSTS` variable applies to both HTTP and HTTPS target URLs:

| Variable                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| :------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CONNECTOR_HTTP_NON_PROXY_HOSTS` | <p> _(optional)_ A list of hosts to connect to directly, bypassing the proxy.</p><p><ul><li>Specify as a list of patterns, separated by <code>\|</code>.</li><li>Patterns can start or end with a `*` for wildcards.</li><li>Patterns are matched ignoring case (Connectors 8.10.12+).</li><li>Any host matching one of these patterns uses a direct connection instead of a proxy.</li></ul>Connectors will also use the exception list provided by the `http.nonProxyHosts` JVM property if existing.</p> |

### Plain proxy variables

The standard proxy variables support configuring a TLS-based proxy (running under `https://`) with the `SCHEME` variable. However, some connections use HTTP clients, such as the JDK HttpClient, that can't connect to a TLS-based proxy. For these connections, an alternative set of **plain proxy variables** is available. Use them to point to a proxy endpoint that accepts plain HTTP connections. See [connections that use the proxy settings](#connections-that-use-the-proxy-settings) for the connections that need them.

The connectors that support plain proxy variables resolve the proxy separately for HTTP and HTTPS target URLs:

1. If both the plain host and the plain port variable are set, all settings, including user, password, and scheme, come from the plain variables. The standard variables are not mixed in.
1. Otherwise, the connector falls back to the standard variables.

| Variable (HTTP target URL)            | Variable (HTTPS target URL)            | Description                                                         |
| :------------------------------------ | :------------------------------------- | :------------------------------------------------------------------ |
| `CONNECTOR_HTTP_PLAIN_PROXY_HOST`     | `CONNECTOR_HTTPS_PLAIN_PROXY_HOST`     | The host name of the proxy server.                                  |
| `CONNECTOR_HTTP_PLAIN_PROXY_PORT`     | `CONNECTOR_HTTPS_PLAIN_PROXY_PORT`     | The port number.                                                    |
| `CONNECTOR_HTTP_PLAIN_PROXY_USER`     | `CONNECTOR_HTTPS_PLAIN_PROXY_USER`     | _(optional)_ The username to log in to the proxy.                   |
| `CONNECTOR_HTTP_PLAIN_PROXY_PASSWORD` | `CONNECTOR_HTTPS_PLAIN_PROXY_PASSWORD` | _(optional)_ The password to log in to the proxy.                   |
| `CONNECTOR_HTTP_PLAIN_PROXY_SCHEME`   | `CONNECTOR_HTTPS_PLAIN_PROXY_SCHEME`   | _(optional)_ The scheme of the proxy server. The default is `http`. |

:::note
There is no plain variant of `NON_PROXY_HOSTS`. The standard `CONNECTOR_HTTP_NON_PROXY_HOSTS` variable applies to both standard and plain proxy configurations.
:::

The [REST connector](/components/connectors/protocol/rest.md) and the core SDK HTTP client use only the standard proxy variables.

## Connections that use the proxy settings

The AI Agent, MCP Client, A2A Client, and Vector database connectors route the connections in this section through the connector proxy settings. These connectors read the [plain proxy variables](#plain-proxy-variables) first and fall back to the standard variables. The `CONNECTOR_HTTP_NON_PROXY_HOSTS` variable applies to all connections. For LLM calls to Anthropic, OpenAI, and Mistral AI, this requires Connectors 8.10.12+.

The **Proxy connection** column shows how a connection reaches the proxy:

- HTTP: The connection always reaches the proxy over plain HTTP and ignores the `SCHEME` variable. If your proxy requires TLS, set the plain variables to a proxy endpoint that accepts plain HTTP connections.
- HTTP or HTTPS: The connection honors the `SCHEME` variable, so it can reach a TLS-based proxy with either set of variables.

OAuth 2.0 client credentials token requests read the standard variables only.

### AI Agent connector

| Connection                                                                                                          | Proxy connection |
| :------------------------------------------------------------------------------------------------------------------ | :--------------- |
| LLM calls to Anthropic, OpenAI, Google Gemini, and Mistral AI                                                       | HTTP             |
| LLM calls to AWS Bedrock Converse                                                                                   | HTTP or HTTPS    |
| Microsoft Entra ID token requests for the Microsoft Foundry (Azure) backends with client credentials authentication | HTTP             |
| Google service account token requests for Google Gemini with service account credentials (Connectors 8.10.12+)      | HTTP             |
| OAuth 2.0 client credentials token requests for custom or compatible endpoints (standard variables only)            | HTTP or HTTPS    |
| AWS AgentCore memory storage                                                                                        | HTTP or HTTPS    |

### MCP Client connector

| Connection                                                            | Proxy connection |
| :-------------------------------------------------------------------- | :--------------- |
| Streamable HTTP and SSE transports                                    | HTTP             |
| OAuth 2.0 client credentials token requests (standard variables only) | HTTP or HTTPS    |

### A2A Client connector

| Connection                                                                                                  | Proxy connection |
| :---------------------------------------------------------------------------------------------------------- | :--------------- |
| HTTP requests, such as retrieving the agent card and sending messages with the JSON-RPC and REST transports | HTTP             |
| gRPC connections (Connectors 8.10.12+)                                                                      | HTTP             |

### Vector database connector

For embedding models:

| Embedding model                                                                                             | Proxy connection |
| :---------------------------------------------------------------------------------------------------------- | :--------------- |
| Amazon Bedrock                                                                                              | HTTP or HTTPS    |
| OpenAI                                                                                                      | HTTP             |
| Azure OpenAI                                                                                                | HTTP             |
| Azure OpenAI Microsoft Entra ID token requests with client credentials authentication (Connectors 8.10.12+) | HTTP             |
| Google Vertex AI service account token requests (Connectors 8.10.12+)                                       | HTTP             |

For vector stores:

| Vector store                                                                                                   | Proxy connection |
| :------------------------------------------------------------------------------------------------------------- | :--------------- |
| Amazon Managed OpenSearch                                                                                      | HTTP or HTTPS    |
| Elasticsearch                                                                                                  | HTTP or HTTPS    |
| OpenSearch                                                                                                     | HTTP or HTTPS    |
| Azure AI Search Microsoft Entra ID token requests with client credentials authentication (Connectors 8.10.12+) | HTTP             |

Not all providers within each connector support proxy configuration. Refer to the individual connector documentation for details on unsupported providers.

## How proxy configuration works

The process consists of two main steps: configuration and request handling.

### Set your configuration

First, define how the proxy should behave.
These are the available configuration options:

- Enable or disable proxying.
- Define which URLs should skip the proxy, listed as `nonProxyHosts`.
- Define which URLs require authentication.

### Handle requests

When a connector makes an HTTP request, it's handled according to your previously set configuration:

1. Check if the proxy is enabled:
   1. Yes: Proceed with proxying.
   1. No: Do not proxy; the request is handled directly.
1. Check if the host is listed in `nonProxyHosts`:
   1. Yes: Do not proxy; the request bypasses the proxy.
   1. No: Proceed with proxying.
1. Check if the proxy requires authentication:
   1. Yes: The request is proxied only if authentication succeeds; otherwise, it returns an authentication error.
   1. No: The request is proxied normally.
