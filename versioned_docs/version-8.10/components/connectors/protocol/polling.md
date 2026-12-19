---
id: polling
title: HTTP Polling connector
sidebar_label: HTTP Polling
description: The HTTP Polling connector polls an endpoint at regular intervals, enabling periodic data fetching as an intermediate step in your BPMN processes.
---

import InboundConnectorBasics from '../../react-components/\_connector-inbound-basics.md'
import ErrorHandling from '../../react-components/\_connector-error-handling.md'

Poll an HTTP endpoint at regular intervals and continue a process when the response meets your condition.

## About this connector

The **HTTP Polling connector** polls an endpoint at regular intervals, enabling periodic data fetching as an intermediate step in your BPMN processes. It is built on top of the [REST connector](rest.md), so requests, authentication, and responses work the same way.

Use this connector when a service offers no webhook or callback, and your process must wait until a resource reaches a certain state, for example until a GitHub issue is closed or a stock level drops below a threshold.

The connector is available as two element templates:

| Element                                                | Template                                            |
| ------------------------------------------------------ | --------------------------------------------------- |
| Intermediate catch event (or intermediate throw event) | **HTTP Polling Intermediate Catch Event Connector** |
| Boundary event                                         | **HTTP Polling Boundary Catch Event Connector**     |

Both templates have the same properties.

:::caution
Do not name a process variable after one of the following words, because they are reserved for this connector: `body`, `url`, `method`, `headers`, `authentication`, `queryParameters`, `connectionTimeoutInSeconds`, and `httpRequestInterval`.
:::

## Prerequisites

- An HTTP endpoint that supports polling.
- Credentials for the endpoint, if it requires authentication. Store them as [secrets](/components/connectors/use-connectors/index.md#using-secrets).

<InboundConnectorBasics />

## Configuration

Fill out the mandatory fields in the properties panel. Some fields appear only for specific selections, as noted in the **Description** column.

### Authentication

Use the **Authentication** section to authenticate against the endpoint. For a step-by-step guide per authentication type, see [REST connector authentication](rest.md#authentication).

Instead of configuring authentication on the event, you can select a reusable authentication credential in the **Authentication credential** field. When you select a credential, the other authentication fields are hidden. For details, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials).

| Property                  | Type          | Required                                             | Description                                                                                                                                          | Example |
| ------------------------- | ------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Authentication credential | Configuration | No                                                   | A reusable authentication credential. When you select one, the **Type** field and the fields for each authentication type are hidden.                |         |
| Type                      | Dropdown      | Yes, if no **Authentication credential** is selected | The authentication type: **API key**, **Basic**, **Bearer token**, **None**, **OAuth 2.0**, or **OAuth 2.0 Refresh Token**. The default is **None**. |         |

#### API key

Available when **Type** is **API key**.

| Property         | Type     | Required                                             | Description                                                     | Example               |
| ---------------- | -------- | ---------------------------------------------------- | --------------------------------------------------------------- | --------------------- |
| Api key location | Dropdown | Yes, if no **Authentication credential** is selected | Where to send the API key: **Headers** or **Query parameters**. |                       |
| API key name     | String   | Yes, if no **Authentication credential** is selected | The name of the header or query parameter the API expects.      |                       |
| API key value    | String   | Yes, if no **Authentication credential** is selected | The API key.                                                    | `{{secrets.API_KEY}}` |

#### Basic

Available when **Type** is **Basic**.

| Property | Type   | Required                                             | Description                    | Example                |
| -------- | ------ | ---------------------------------------------------- | ------------------------------ | ---------------------- |
| Username | String | Yes, if no **Authentication credential** is selected | The username for the endpoint. |                        |
| Password | String | Yes, if no **Authentication credential** is selected | The password for the endpoint. | `{{secrets.PASSWORD}}` |

#### Bearer token

Available when **Type** is **Bearer token**.

| Property     | Type   | Required                                             | Description                        | Example                    |
| ------------ | ------ | ---------------------------------------------------- | ---------------------------------- | -------------------------- |
| Bearer token | String | Yes, if no **Authentication credential** is selected | The bearer token for the endpoint. | `{{secrets.BEARER_TOKEN}}` |

#### OAuth 2.0

Available when **Type** is **OAuth 2.0**.

| Property                 | Type     | Required                                             | Description                                                                                               | Example                     |
| ------------------------ | -------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------- |
| OAuth 2.0 token endpoint | String   | Yes, if no **Authentication credential** is selected | The URL of the token endpoint that issues the access token.                                               |                             |
| Client ID                | String   | Yes, if no **Authentication credential** is selected | The client ID.                                                                                            |                             |
| Client secret            | String   | Yes, if no **Authentication credential** is selected | The client secret.                                                                                        | `{{secrets.CLIENT_SECRET}}` |
| Audience                 | String   | No                                                   | The audience of the access token.                                                                         |                             |
| Client authentication    | Dropdown | Yes, if no **Authentication credential** is selected | How to send the client credentials: **Send client credentials in body** or **Send as Basic Auth header**. |                             |
| Scopes                   | String   | No                                                   | The scopes to request.                                                                                    |                             |

#### OAuth 2.0 Refresh Token

Available when **Type** is **OAuth 2.0 Refresh Token**.

| Property                 | Type   | Required                                             | Description                                                 | Example                     |
| ------------------------ | ------ | ---------------------------------------------------- | ----------------------------------------------------------- | --------------------------- |
| OAuth 2.0 token endpoint | String | Yes, if no **Authentication credential** is selected | The URL of the token endpoint that issues the access token. |                             |
| Client ID                | String | Yes, if no **Authentication credential** is selected | The client ID.                                              |                             |
| Client secret            | String | No                                                   | The client secret.                                          | `{{secrets.CLIENT_SECRET}}` |
| Refresh token            | String | Yes, if no **Authentication credential** is selected | The refresh token used to request a new access token.       | `{{secrets.REFRESH_TOKEN}}` |
| Scopes                   | String | No                                                   | The scopes to request.                                      |                             |

### HTTP polling configuration

| Property         | Type     | Required                  | Description                                                                                                                                                                            | Example                                                   |
| ---------------- | -------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Method           | Dropdown | Yes                       | The HTTP method: **POST**, **GET**, **DELETE**, **PATCH**, or **PUT**. The default is **GET**.                                                                                         | `GET`                                                     |
| URL              | String   | Yes, without a credential | The URL of the endpoint to poll. When you select an authentication credential, the value overrides the URL carried by the credential. It is required if the credential carries no URL. | `https://api.github.com/repos/camunda/camunda/issues/212` |
| Query parameters | String   | No                        | The query parameters to send. See [REST connector query parameters](rest.md#query-parameters).                                                                                         | `={"state": "open"}`                                      |
| Headers          | String   | No                        | The headers the external service requires. See [REST connector headers](rest.md#http-headers).                                                                                         | `={"Accept": "application/json"}`                         |
| Follow redirects | Boolean  | No                        | If enabled, HTTP 3xx redirects are followed automatically. Disabled by default. See [allow redirects](rest.md#allow-redirects).                                                        |                                                           |

### Payload

| Property     | Type | Required | Description                                                                                                                              | Example |
| ------------ | ---- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Request body | Text | No       | The request body. Available when **Method** is **POST**, **PUT**, or **PATCH**. See [REST connector request body](rest.md#request-body). |         |

### Polling interval and timeouts

| Property                      | Type   | Required | Description                                                                                                                                                                                               | Example |
| ----------------------------- | ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Http request interval         | String | Yes      | The delay between HTTP requests, in ISO 8601 duration format. The default is `PT50S` (50 seconds). See [how to configure a time duration](../../modeler/bpmn/timer-events/timer-events.md#time-duration). | `PT10M` |
| Connection timeout in seconds | String | Yes      | How long the connector waits to establish a connection. The default is `20`. Use `0` for an infinite timeout. See [network communication timeouts](rest.md#network-communication-timeouts).               | `20`    |
| Read timeout in seconds       | String | Yes      | How long the connector waits to read data from the server. The default is `20`. Use `0` for an infinite timeout.                                                                                          | `20`    |

### Activation and correlation

Each poll result is checked against the activation condition. If it matches, the connector correlates the result to the waiting process instance by comparing the two correlation keys. For more information, see [message correlation](/components/concepts/messages.md) and [using inbound connectors](../use-connectors/inbound.md).

The expressions run against the response of the poll, so you can reference `status`, `headers`, and `body` directly.

| Property                  | Type   | Required | Description                                                                                                                            | Example                 |
| ------------------------- | ------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| Activation condition      | String | No       | A FEEL expression that decides whether a poll result triggers the connector. Leave empty to catch all results.                         | `=(body.status = "OK")` |
| Correlation key (process) | String | Yes      | A FEEL expression that sets the correlation key from process variables.                                                                | `=orderId`              |
| Correlation key (payload) | String | Yes      | A FEEL expression that extracts the correlation key from the poll result.                                                              | `=body.orderId`         |
| Message ID expression     | String | No       | A FEEL expression that extracts a unique identifier of the message from the poll result.                                               |                         |
| Message TTL               | String | No       | The time-to-live of the message in the broker, in ISO 8601 duration format.                                                            | `PT1H`                  |
| Message name              | String | Yes      | The message name. It is an auto-generated random UUID by default. Use a unique message name for each connector element in the diagram. |                         |

### Output mapping

| Property          | Type   | Required | Description                                                                                                                           | Example                       |
| ----------------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Result variable   | String | No       | The name of the variable that stores the complete response. See [result variable](../use-connectors/index.md#result-variable).        | `pollingData`                 |
| Result expression | Text   | Yes      | A FEEL expression that maps the response to process variables. See [result expression](../use-connectors/index.md#result-expression). | `={orderStatus: body.status}` |

## Operations

### Poll an HTTP endpoint

The connector sends the configured request every time the interval elapses, and correlates a result only if it matches the activation condition and correlation keys. The configuration properties above are the input of this operation.

#### Output

Each poll result contains the following fields:

| Field     | Description                           |
| --------- | ------------------------------------- |
| `status`  | The HTTP status code of the response. |
| `headers` | The response headers.                 |
| `body`    | The response body.                    |

For the full response structure, see the [REST connector response](rest.md#response).

For example, to store only the status of an order, set the **Result expression** to:

```
={orderStatus: body.status}
```

## Examples

### Monitor GitHub issues

Monitor a GitHub issue to see when it's closed and if it has the label `needs review`.

1. Add an intermediate catch event to your BPMN diagram.
2. Select the **HTTP Polling Intermediate Catch Event Connector** template.
3. Configure the connector:

   | Property                  | Value                                                                                       |
   | ------------------------- | ------------------------------------------------------------------------------------------- |
   | Type (Authentication)     | **Bearer token**                                                                            |
   | Bearer token              | `{{secrets.BEARER_TOKEN}}`                                                                  |
   | Method                    | **GET**                                                                                     |
   | URL                       | `https://api.github.com/repos/[YourRepoOwner]/[YourRepoName]/issues/[IssueNumber]`          |
   | Headers                   | `={"Content-Type": "application/vnd.github+json","X-GitHub-Api-Version": "2022-11-28"}`     |
   | Http request interval     | `PT10M` (every 10 minutes)                                                                  |
   | Correlation key (process) | `=issueNumber`                                                                              |
   | Correlation key (payload) | `=body.number`                                                                              |
   | Activation condition      | `=(body.state = "closed")`                                                                  |
   | Result expression         | `={issueUrl:body.html_url, needsReview: list contains((body.labels).name, "needs review")}` |

A poll result like the following matches the activation condition:

```json
{
  "status": 200,
  "body": {
    "number": 212,
    "title": "Important Issue",
    "labels": [{ "name": "bug" }, { "name": "needs review" }],
    "state": "closed",
    "html_url": "https://github.com/YourRepoOwner/YourRepoName/issues/212"
  }
}
```

Once issue 212 is closed, the process continues. The result expression extracts the issue URL and whether the issue has the `needs review` label, which later steps can use, for example to create a review task.

### Monitor product stock levels

Check the stock level of a popular product every hour, and continue the process when it falls below 10 units.

1. Add an intermediate catch event to your BPMN diagram.
2. Select the **HTTP Polling Intermediate Catch Event Connector** template.
3. Configure the connector:

   | Property                  | Value                                                         |
   | ------------------------- | ------------------------------------------------------------- |
   | Type (Authentication)     | **Basic**                                                     |
   | Username                  | `[YourInventoryAPIUsername]`                                  |
   | Password                  | `{{secrets.PASSWORD}}`                                        |
   | URL                       | `https://inventory.yourstore.com/api/v2/products/12345/stock` |
   | Http request interval     | `PT1H` (every hour)                                           |
   | Correlation key (process) | `=productID`                                                  |
   | Correlation key (payload) | `=body.productID`                                             |
   | Activation condition      | `=(body.stockLevel < 10)`                                     |
   | Result expression         | `={stockLevelResponse:body.stockLevel}`                       |

A poll result like the following matches the activation condition:

```json
{
  "status": 200,
  "body": {
    "productID": 12345,
    "productName": "Wireless Bluetooth Earbuds",
    "stockLevel": 8,
    "lastUpdated": "2023-09-17T11:20:32Z"
  }
}
```

When the stock level drops below 10 units, the process can notify the supply chain team, alert marketing, or show a "Low in stock" badge on the product page.

<ErrorHandling />

### Polling errors are ignored

**Symptom:** The process instance keeps waiting at the HTTP Polling event, and the connector logs contain `Error executing http request: <URL>` or `Error binding properties for HTTP request`.

**Cause:** If a poll fails, for example because of a network error, a timeout, or invalid properties, the connector logs the error and ignores it. It sends the request again after the next interval. The process instance does not fail.

**Fix:** Monitor the connector logs for recurring errors. Check the URL, the authentication settings, the timeouts, and that the endpoint is reachable from the connector runtime.

## Further resources

- [REST connector](rest.md) for details about requests, authentication, and responses.
- [Available connectors](../out-of-the-box-connectors/available-connectors-overview.md) to integrate with other systems and services.
- [Use connectors](../use-connectors/index.md) to learn how to use connectors in your BPMN processes.
- [Use an inbound connector](../use-connectors/inbound.md) to learn about inbound connectors.
