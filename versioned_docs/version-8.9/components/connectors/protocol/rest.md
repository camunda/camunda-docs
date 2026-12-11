---
id: rest
title: REST connector
sidebar_label: REST
description: Make a request to a REST API and use the response in the next steps of your process.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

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

<OutboundConnectorBasics />

To make the connector executable, select the authentication type and fill out the mandatory fields highlighted in red in the properties panel. Depending on your authentication selection, more fields are required.

### Configure a proxy server in Self-Managed

In Self-Managed environments, you can configure the connector runtime to route HTTP requests through a proxy server using JVM properties or environment variables. See [HTTP proxy configuration](/self-managed/components/connectors/http-proxy-configuration.md) for details.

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
| Follow redirects | Boolean  | Yes      | If enabled, the connector follows HTTP 3xx redirects automatically. Disabled by default.           | `false`                                           |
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

<ErrorHandling />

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
