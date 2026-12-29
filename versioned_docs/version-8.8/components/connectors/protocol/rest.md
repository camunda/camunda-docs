---
id: rest
title: REST connector
sidebar_label: REST
description: Make a request to a REST API and use the response in the next steps of your process.
---

import ConnectorTask from '../../../components/react-components/connector-task.md'

:::caution
If you use the REST connector, ensure you do not have any process variable named in the list below:

- `body`, `url`, `method`, `headers`, `authentication`, `queryParameters`, `connectionTimeoutInSeconds`, `readTimeoutInSeconds`

:::

Make a request to a REST API and use the response in the next steps of your process.

## About this connector

The **REST connector** is an outbound protocol connector that sends an HTTP request to a REST API and returns the response to your process. Use it to integrate any service that exposes an HTTP API, including APIs that follow the [OData protocol](#odata-support).

For example, use this connector to query a weather service, create a record in a third-party system, or upload a file to an external service.

## Prerequisites

To use the **REST connector**, you need:

- A REST API endpoint that the connector runtime can reach.
- The credentials the API requires, such as an API key, a username and password, a bearer token, or OAuth 2.0 client details.

:::note
Use secrets to avoid exposing your credentials as plain text in the BPMN XML. Name each secret (for example, `REST_API_KEY_SECRET`) and reference it as `{{secrets.REST_API_KEY_SECRET}}`. See [managing secrets](/components/console/manage-clusters/manage-secrets.md).
:::

## Create a REST connector task

<ConnectorTask/>

To make the connector executable, select the authentication type and fill out the mandatory fields highlighted in red in the properties panel. Depending on your authentication selection, more fields are required.

### Configure a proxy server in Self-Managed

In Camunda Self-Managed you can configure the connector to use an HTTP or HTTPS proxy server.

Depending on how you want the proxy to be used, configure it using either JVM properties or environment variables.

The difference between these two configuration types is the scope of the configuration:

| Configuration type                                                                        | Scope                                                                                                                                                  | Example                                                                                                                                                                            |
| :---------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [JVM properties](https://docs.oracle.com/javase/8/docs/technotes/guides/net/proxies.html) | JVM, **the whole runtime** will be affected. **Any HTTP client** used internally (for example, in a connector, or the Zeebe client) might be affected. | `-Dhttp.proxyHost=proxy -Dhttp.proxyPort=3128 -Dhttps.proxyHost=proxy -Dhttps.proxyPort=3128 -Dhttp.nonProxyHosts=OTHER_DOMAIN`                                                    |
| Environment variables                                                                     | connector, **only the connector (and REST-based connectors)** will be affected                                                                         | `CONNECTOR_HTTP_PROXY_HOST=proxy; CONNECTOR_HTTP_PROXY_PORT=3128; CONNECTOR_HTTPS_PROXY_HOST=proxy; CONNECTOR_HTTPS_PROXY_PORT=3128; CONNECTOR_HTTP_NON_PROXY_HOSTS=OTHER_DOMAIN;` |

:::note
To ensure Camunda can properly access Camunda components when using JVM properties, non-proxy hosts must contain `camunda-platform-zeebe|camunda-platform-keycloak`.
:::

#### HTTP/HTTPS properties

Depending on the **target URL**, you can set the proxy as an HTTP or HTTPS protocol handler. A target URL such as `http://example.com` will use the HTTP protocol handler, while a target URL such as `https://example.com` will use the HTTPS protocol handler.

##### JVM properties

You can set the following standard JVM properties for HTTP and HTTPS:

| Property (HTTP target URL) | Property (HTTPS target URL)                         | Description                                                                                                                                                                                                                                                                                                                     |
| :------------------------- | :-------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `http.proxyHost`           | `https.proxyHost`                                   | The host name of the proxy server.                                                                                                                                                                                                                                                                                              |
| `http.proxyPort`           | `https.proxyPort`                                   | The port number (default is 80).                                                                                                                                                                                                                                                                                                |
| `http.nonProxyHosts`       | `http.nonProxyHosts` (similar to the HTTP property) | <p> _(optional)_ A list of hosts to connect to directly, bypassing the proxy.</p><p><ul><li>Specify as a list of patterns, separated by <code>\|</code>.</li><li>Patterns can start or end with a `*` for wildcards.</li><li>Any host matching one of these patterns uses a direct connection instead of a proxy.</li></ul></p> |

Some HTTP clients might offer more properties to configure the proxy. For example, the [Apache HTTP client](https://hc.apache.org/httpcomponents-client-5.6.x/current/httpclient5/apidocs/org/apache/hc/client5/http/impl/classic/HttpClientBuilder.html) used in the REST connector offers the following properties:

| Property (HTTP target URL) | Property (HTTPS target URL) | Description                                       |
| :------------------------- | :-------------------------- | :------------------------------------------------ |
| `http.proxyUser`           | `https.proxyUser`           | _(optional)_ The username to log in to the proxy. |
| `http.proxyPassword`       | `https.proxyPassword`       | _(optional)_ The password to log in to the proxy. |

##### Environment variables

As an alternative to using JVM properties, the proxy settings can also be set with environment variables:

| Property (HTTP target URL)       | Property (HTTPS target URL)                                     | Description                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| :------------------------------- | :-------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CONNECTOR_HTTP_PROXY_HOST`      | `CONNECTOR_HTTPS_PROXY_HOST`                                    | The host name of the proxy server.                                                                                                                                                                                                                                                                                                                                                                                                                |
| `CONNECTOR_HTTP_PROXY_PORT`      | `CONNECTOR_HTTPS_PROXY_PORT`                                    | The port number (default is 80).                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `CONNECTOR_HTTP_NON_PROXY_HOSTS` | `CONNECTOR_HTTP_NON_PROXY_HOSTS` (similar to the HTTP property) | <p> _(optional)_ A list of hosts to connect to directly, bypassing the proxy.</p><p><ul><li>Specify as a list of patterns, separated by <code>\|</code>.</li><li>Patterns can start or end with a `*` for wildcards.</li><li>Any host matching one of these patterns uses a direct connection instead of a proxy.</li></ul>The REST connector will also use the exception list provided by the `http.nonProxyHosts` JVM property if existing.</p> |
| `CONNECTOR_HTTP_PROXY_USER`      | `CONNECTOR_HTTPS_PROXY_USER`                                    | _(optional)_ The username to log in to the proxy.                                                                                                                                                                                                                                                                                                                                                                                                 |
| `CONNECTOR_HTTP_PROXY_PASSWORD`  | `CONNECTOR_HTTPS_PROXY_PASSWORD`                                | _(optional)_ The password to log in to the proxy.                                                                                                                                                                                                                                                                                                                                                                                                 |
| `CONNECTOR_HTTP_PROXY_SCHEME`    | `CONNECTOR_HTTPS_PROXY_SCHEME`                                  | _(optional)_ The scheme of the proxy server. This allows you to the `https` protocol to contact your proxy. The default is `http`.                                                                                                                                                                                                                                                                                                                |

:::note
The HTTPS properties also use the `http.nonProxyHosts` or `CONNECTOR_HTTP_NON_PROXY_HOSTS` property to specify non-proxy hosts.
:::

#### Learn how the proxy configuration works

The process consists of two main steps: configuration and request handling.

##### Set your configuration

First, define how the proxy should behave.
These are the available configuration options:

- Enable or disable proxying.
- Define which URLs should skip the proxy, listed as `nonProxyHosts`.
- Define which URLs require authentication.

##### Handle incoming requests

When a URL request comes in, it’s handled according to your previously set configuration:

1. Check if the proxy is enabled:
   1. Yes: Proceed with proxying.
   1. No: Do not proxy; the request is handled directly.
1. Check if the site is listed in `nonProxyHosts`:
   1. Yes: Do not proxy; the request bypasses the proxy.
   1. No: Proceed with proxying.
1. Check if the site requires authentication:
   1. Yes: The request is proxied only if authentication succeeds; otherwise, it returns an authentication error.
   1. No: The request is proxied normally.

## Configuration

### Authentication

Select the authentication type in the **Type** field. The fields shown depend on your selection.

| Property | Type     | Required | Description                                                                                    | Example |
| -------- | -------- | -------- | ---------------------------------------------------------------------------------------------- | ------- |
| Type     | Dropdown | Yes      | The authentication type: **None**, **API key**, **Basic**, **Bearer token**, or **OAuth 2.0**. | `None`  |

#### REST connector (None)

Select **None** in the **Type** field. No extra authentication configuration is required. Continue with [HTTP endpoint](#http-endpoint).

#### REST connector (API key)

For services that require an API key, the connector includes your API key in the request.

| Property         | Type     | Required | Description                                                                            | Example                           |
| ---------------- | -------- | -------- | -------------------------------------------------------------------------------------- | --------------------------------- |
| Api key location | Dropdown | Yes      | Where the API key is included: **Query parameters** (added to the URL) or **Headers**. | `Headers`                         |
| API key name     | String   | Yes      | The parameter name the API expects.                                                    | `apiKey`                          |
| API key value    | String   | Yes      | The API key. Reference a secret.                                                       | `{{secrets.REST_API_KEY_SECRET}}` |

#### REST connector (Basic)

| Property | Type   | Required | Description                       | Example                         |
| -------- | ------ | -------- | --------------------------------- | ------------------------------- |
| Username | String | Yes      | The username.                     | `{{secrets.YOUR_USERNAME}}`     |
| Password | String | Yes      | The password. Reference a secret. | `{{secrets.REST_BASIC_SECRET}}` |

#### REST connector (Bearer Token)

| Property     | Type   | Required | Description                           | Example                         |
| ------------ | ------ | -------- | ------------------------------------- | ------------------------------- |
| Bearer token | String | Yes      | The bearer token. Reference a secret. | `{{secrets.REST_BEARER_TOKEN}}` |

#### REST connector (OAuth token) {#rest-connector-oauth-token}

Select **OAuth 2.0** in the **Type** field to use the OAuth 2.0 client credentials flow. Find more information at the [RFC reference](https://www.rfc-editor.org/rfc/rfc6749#section-4.4).

| Property                 | Type     | Required | Description                                                                                                | Example                            |
| ------------------------ | -------- | -------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| OAuth 2.0 token endpoint | String   | Yes      | The token endpoint of the authorization server.                                                            | `{{secrets.OAUTH_TOKEN_ENDPOINT}}` |
| Client ID                | String   | Yes      | The client ID of your OAuth client.                                                                        | `{{secrets.CLIENT_ID}}`            |
| Client secret            | String   | Yes      | The client secret of your OAuth client.                                                                    | `{{secrets.CLIENT_SECRET}}`        |
| Audience                 | String   | No       | The audience of the token. Depending on your OAuth provider, you might not need this field.                | `{{secrets.AUDIENCE}}`             |
| Client authentication    | Dropdown | Yes      | How the client credentials are sent: **Send client credentials in body** or **Send as Basic Auth header**. | `Send client credentials in body`  |
| Scopes                   | String   | No       | The scopes to request. Depending on your OAuth provider, you might not need this field.                    | `read:clients`                     |

### HTTP endpoint

Under the **HTTP endpoint** section, select the **Method** and fill the **URL** with your REST API.

| Property         | Type     | Required | Description                                                                                        | Example                                           |
| ---------------- | -------- | -------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Method           | Dropdown | Yes      | The HTTP method: **POST**, **GET**, **DELETE**, **PATCH**, or **PUT**.                             | `GET`                                             |
| URL              | String   | Yes      | The URL of the REST API.                                                                           | `https://api.openweathermap.org/data/2.5/weather` |
| Headers          | String   | No       | The HTTP headers, as a FEEL map. See [HTTP headers](#http-headers).                                | `={Origin: "https://modeler.camunda.io/"}`        |
| Query parameters | String   | No       | The query parameters, as a FEEL map. See [Query parameters](#query-parameters).                    | `={q: "Berlin"}`                                  |
| Store response   | Boolean  | Yes      | If enabled, the response is stored as a document in the document store. See [Response](#response). | `false`                                           |

#### Query parameters

The **Query parameters** field can be configured using the [FEEL Map](/components/modeler/feel/language-guide/feel-data-types.md#context) data type.

```text
= {
    q: "Berlin",
    appid: "{{secrets.OPEN_WEATHER_MAP_API_KEY}}",
    units: "metric",
    lang:"en"
}
```

:::note
Secrets are not like regular variables and must be wrapped in double quotes (`"`) when used in an expression.
:::

#### HTTP headers

Similarly to the query parameters, the **Headers** can be specified using the [FEEL Map](/components/modeler/feel/language-guide/feel-data-types.md#context) data type.

```
= {
    Origin: "https://modeler.camunda.io/"
}
```

##### Content-Type

If you do not set the `Content-Type` header in your HTTP headers, the connector automatically sets the `Content-Type` to `application/json`.

If you set the `Content-Type` header to `multipart/form-data`, only body fields that are documents or plain strings are sent as multipart form data. All other fields, such as JSON objects, are ignored.

#### Encoding

In certain scenarios, such as when working with APIs that require pre-encoded URL elements, the default behavior of the REST connector may inadvertently modify encoded segments.

To avoid this, set the `skipEncoding` value to `"true"` in the XML. This disables the automatic decoding and re-encoding process, ensuring the URL is sent to the server exactly as provided.

### Payload

When you make a PUT, POST, or PATCH request, you might need to provide a body. These fields are shown only for these methods.

| Property           | Type    | Required | Description                                                                 | Example                           |
| ------------------ | ------- | -------- | --------------------------------------------------------------------------- | --------------------------------- |
| Request body       | Text    | No       | The request body, usually a FEEL map.                                       | `={"temp": 25, "pressure": 1013}` |
| Ignore null values | Boolean | Yes      | If enabled, fields with `null` values are omitted from a JSON request body. | `false`                           |

#### Request body

Provide a body in the **Request body** field under the **Payload** section:

```
= {
     "temp": 25,
     "pressure": 1013,
     "humidity": 44,
     "temp_min": 16,
     "temp_max": 30
}
```

##### File upload

To upload a file, you can take advantage of [Camunda document handling](/components/document-handling/getting-started.md).

Depending on the `Content-Type`, the file is uploaded as a binary or a JSON object (base64 encoded).

- **Binary**: The file is uploaded as a binary object. The `Content-Type` header **must** be set to `multipart/form-data`. The body must be a map, where the key is the name of the file field and the value is a document reference.
  ![connectors-rest-upload](../../../images/connectors/connectors-rest-upload.png)
- **JSON**: The file is uploaded as a JSON object. The `Content-Type` header **must** be set to `application/json` (this is the default). The body must be a map, where the key is the name of the file field and the value is a document reference, similar to the binary upload. The file is **base64 encoded** and included in the JSON object.

### Network communication timeouts

| Property                      | Type   | Required | Description                                                                                                                                               | Example |
| ----------------------------- | ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Connection timeout in seconds | Number | Yes      | The time frame in which the client tries to establish a connection with the server. The default is 20 seconds. Set to 0 to wait indefinitely.             | `20`    |
| Read timeout in seconds       | Number | Yes      | The time the client waits to read data from the server after the connection is made. The default is 20 seconds. Set to 0 to allow an unlimited wait time. | `20`    |

## Response

The following variables are available in the context of the response expression:

- **status**: Response status.
- **body**: Response body of your request.
- **headers**: Response headers.
- **document**: If the **Store response** checkbox is selected, this field represents the stored document:
  - **documentId**: The ID of the stored document.
  - **contentHash**: The hash of the stored document.
  - **storeId**: The store ID.
  - **metadata**: Metadata of the stored document (if available).
    - **size**: Size of the stored document (in bytes).
    - **expiresAt**: Expiration date of the stored document.
    - **fileName**: Name of the stored document.
    - **customProperties**: Custom properties of the stored document.
    - **contentType**: Content type of the stored document.

:::note
The REST connector supports storing the response as a document. See additional details and limitations in [document handling](/components/document-handling/getting-started.md).
:::

## Output mapping

Use the **Result variable** and **Result expression** fields to map the response to process variables. See [Use an outbound connector](/components/connectors/use-connectors/outbound.md) for how they work.

### Result variable

To export the complete response into a variable accessible anywhere in a process, enter a variable name in the **Result variable** field. Use a unique name to avoid overwriting variables, for example `currentWeather`.

### Result expression

To unpack the content of the `response` into multiple process variables, use the **Result expression**, which is a [FEEL Context Expression](/components/modeler/feel/language-guide/feel-context-expressions.md).

```
= {
    actual_temp: response.body.main.temp,
    feel_temp: response.body.main.feels_like,
    weather: response.body.weather[1].main
}
```

If you select **Store response** instead, map the document ID with `= { weather_report_id: response.document.documentId }`. The response body isn't available in this mode.

## Troubleshooting

To learn about general error handling in Camunda, see [using connectors](/components/connectors/use-connectors/index.md).

### Error handling

If an error occurs, the connector throws an error and includes the error response in the `error` variable in Operate. Click on the REST connector in Operate to see this variable.

The following example shows the `error` variable in an error response:

```json
{
  "code": "400",
  "variables": {
    "response": {
      "headers": {
        "Content-Length": "70",
        "Date": "Thu, 17 Oct 2024 09:31:51 GMT",
        "Content-Type": "application/json"
      },
      "body": {
        "temperature": 36,
        "message": "My custom error message",
        "booleanField": true
      }
    }
  },
  "message": "Bad Request",
  "type": "io.camunda.connector.api.error.ConnectorException"
}
```

You can handle this error using an Error Boundary Event and the following error expression:

```text
if error.code = "400" and error.variables.response.body.temperature = 36
then bpmnError("Too hot", error.variables.response.body.message, error.variables.response.body)
else null
```

In this example, passing `error.variables.response.body` as the third argument to the `bpmnError` function allows you to pass additional information about the error to the error boundary event. For example, the `message`, `temperature`, and `booleanField` fields from the error response are passed to the error boundary event.

## OData support

The **REST connector** supports JSON-based [OData protocol](https://www.odata.org/).

### Requesting resources

Requesting resources works the same way regular REST requests work:

1. Under the **HTTP endpoint** section, select the desired **Method**.
2. Fill in the **URL** with your desired REST API.
3. Depending on your provider, you may also need to set `OData-Version` and `OData-MaxVersion` headers.

### Requesting an individual resource

Similar to requesting resources, to request an individual resource you need a process variable. Use a FEEL string concatenation when building the **URL**, for example `="https://my.odata.service/v4/Service/Resource('" + resourceId + "')"`.

### Queries

If your provider supports OData queries, such as `$top`, you can use these when defined in the **Query parameters** field, for example `={"$top": 3, "$select": "FirstName, LastName"}`.
