---
id: http-webhook
title: HTTP Webhook connector
sidebar_label: HTTP Webhook
description: Start a process instance with your custom webhook configuration, triggered by an external HTTP call.
---

import InboundConnectorBasics from '../../react-components/\_connector-inbound-basics.md'
import ErrorHandling from '../../react-components/\_connector-error-handling.md'

Start a process instance, or correlate a message to a running process instance, when an external system sends an HTTP request to your webhook endpoint.

## About this connector

The **HTTP Webhook connector** is an inbound connector that exposes a webhook endpoint for external callers. When the endpoint receives a request, the connector starts a BPMN process instance or correlates a message to a running process instance.

You can use the HTTP Webhook connector with the following BPMN elements:

- **Start event**
- **Message start event**
- **Intermediate catch event**
- **Boundary event**
- **Receive task**

For example, use this connector to start a process when a payment provider reports a completed payment, or to resume a waiting process instance when a third-party system confirms an order.

:::note
For GitHub, there is a simplified [GitHub Webhook connector](/components/connectors/out-of-the-box-connectors/github-inbound.md).
:::

## Prerequisites

- An external system, or webhook provider, that can send HTTP requests to your connector runtime. The URL pattern is described in [Activate the HTTP Webhook connector by deploying your diagram](#activate-the-http-webhook-connector-by-deploying-your-diagram).
- The details your provider requires you to match, such as the HMAC shared secret key and header name, or the credentials for Basic, API key, or JWT authorization.

:::note
Use secrets to avoid exposing sensitive data such as HMAC keys and passwords as plain text.
See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<InboundConnectorBasics />

## Configure the HTTP Webhook connector {#make-your-http-webhook-connector-executable}

<a id="make-your-http-webhook-connector-for-receiving-messages-executable"></a>

Configure the properties in the following sections. The properties that appear depend on the element type and on your selections. For example, the **Correlation** properties do not appear for the plain **start event** element template. Deploying the diagram activates the webhook.

### Webhook configuration

| Property       | Type     | Required | Description                                                                                                                                                                                                                                                                                  | Example         |
| -------------- | -------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Webhook method | Dropdown | Yes      | HTTP method the webhook accepts: **Any** (default), **GET**, **POST**, **PUT**, or **DELETE**. Requests that use a different method are rejected with HTTP `405`.                                                                                                                            | `POST`          |
| Webhook ID     | String   | Yes      | Part of the webhook URL. The field is pre-filled with a random value. It can contain letters, numbers, and single hyphens or underscores, and can't begin or end with a hyphen or underscore. See [the webhook URL pattern](#activate-the-http-webhook-connector-by-deploying-your-diagram). | `myWebhookPath` |

### Authentication

Use [HMAC authentication](https://en.wikipedia.org/wiki/HMAC) to verify that a request comes from the expected sender and wasn't modified.

| Property                 | Type     | Required | Description                                                                                                                                                                                            | Example                    |
| ------------------------ | -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| HMAC authentication      | Dropdown | Yes      | Select **Enabled** or **Disabled** (default). The following HMAC properties appear when you select **Enabled**.                                                                                        |                            |
| HMAC secret key          | String   | No       | Shared secret key used to calculate the message hash. The webhook provider gives you this value. Set it when HMAC authentication is enabled.                                                           | `{{secrets.MY_GH_SECRET}}` |
| HMAC header              | String   | No       | Name of the header that contains the hash. The external caller sets the exact value of this header. Set it when HMAC authentication is enabled.                                                        | `X-Hub-Signature-256`      |
| HMAC algorithm           | Dropdown | Yes      | HMAC algorithm used for the signature calculation: **SHA-1**, **SHA-256**, or **SHA-512**. The external caller must use the same algorithm.                                                            | `SHA-256`                  |
| HMAC scopes              | String   | No       | FEEL array of scopes that select which parts of the request the signature covers. Defaults to `BODY`. See [HMAC scopes](#hmac-scopes).                                                                 | `=["URL","PARAMETERS"]`    |
| HMAC timestamp header    | String   | No       | Name of the header that carries the request timestamp. Required when **HMAC scopes** include `TIMESTAMP`. See [HMAC timestamp validation](#hmac-timestamp-validation).                                 | `X-Request-Timestamp`      |
| HMAC timestamp tolerance | String   | No       | Maximum allowed difference between the signed timestamp and the current time, as a whole-second ISO 8601 duration. The default is `PT5M`. See [HMAC timestamp validation](#hmac-timestamp-validation). | `PT5M`                     |

#### HMAC scopes

**HMAC scopes** is an array that specifies which parts of the webhook request are included in the HMAC signature calculation. The available scopes are:

- `BODY` (default value): Includes the body of the webhook request in the HMAC signature calculation.
- `URL`: Includes the URL of the webhook request in the HMAC signature calculation.
- `PARAMETERS`: Includes the query parameters of the URL in the HMAC signature calculation.
- `TIMESTAMP`: Prefixes the signature data with the request timestamp. See [HMAC timestamp validation](#hmac-timestamp-validation).

Example: `=["URL","PARAMETERS"]`

Based on the selected HMAC scopes, the connector selects the strategy used to build the signature data. The selected scopes must match one of the following combinations exactly, in any order:

| HMAC scopes                 | Strategy                                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `BODY`, or leave empty      | **Body encoding** (default): the signature data is the raw request body.                                      |
| `URL`, `PARAMETERS`         | **URL and parameters encoding**, for any HTTP method.                                                         |
| `URL`, `BODY`               | **URL and body encoding**, for any HTTP method.                                                               |
| `URL`, `PARAMETERS`, `BODY` | **URL and parameters encoding** for `GET` requests, and **URL and body encoding** for all other HTTP methods. |

`TIMESTAMP` is not part of these combinations. It is added on top of them, and selecting only `TIMESTAMP` is the same as selecting `TIMESTAMP` and `BODY`.
Any other combination, for example `URL` alone or a scope listed twice, fails when you deploy the process.

In both URL strategies, the URL is the request URL received by the connector runtime, without the query string.

**URL and parameters encoding**: The signature data is the URL, followed by `?`, followed by the query parameters as `key=value` pairs joined with `&`. Keys and values are form URL-encoded, so a space is encoded as `+`. The parameters are not sorted. They keep the order in which they appear in the request. If a parameter appears more than once, only its first value is used.

For example, for the following request:

```
HTTP Method: GET
Webhook URL: https://example.com/webhook?id=123456&name=John%20Doe
```

The signature data is `https://example.com/webhook?id=123456&name=John+Doe`.

**URL and body encoding**: The signature data is the URL, followed by a representation of the request body:

- If the `Content-Type` header is exactly `application/x-www-form-urlencoded`, or the body is a non-empty JSON object whose values are all strings, the keys are sorted alphabetically and each key is followed directly by its value, without separators.
- If the body is JSON but not an object, for example an array, the body is serialized as compact JSON.
- If the body is an empty JSON object, or a JSON object with any value that isn't a string, the signature data can't be built and the request fails with an error.
- If the body is neither form data with the exact `Content-Type` above nor valid JSON, for example XML, plain text, an empty body, or form data sent with `Content-Type: application/x-www-form-urlencoded; charset=UTF-8`, the request fails with an error.

For example, for the following request:

```
HTTP Method: POST
Webhook URL: https://example.com/webhook
Content-Type: application/json
Webhook Body: {"name": "John Doe", "id": "123456"}
```

The signature data is `https://example.com/webhookid123456nameJohn Doe`.

The signature data is then used to calculate the HMAC signature with the provided secret key and algorithm.

#### HMAC timestamp validation

If **HMAC scopes** include `TIMESTAMP`, the connector also validates a request timestamp to reject replayed requests. Configure the following fields:

- **HMAC timestamp header**: The name of the header carrying the request timestamp, as a base-10 Unix epoch timestamp in seconds (not milliseconds, not ISO 8601). This field is required when **HMAC scopes** include `TIMESTAMP`, and must be different from **HMAC header**.
- **HMAC timestamp tolerance**: The maximum allowed difference between the signed timestamp and the current time, as a whole-second ISO 8601 duration. The default is `PT5M` (5 minutes).

The signature data is `<timestamp>:<signature data>`, where `<timestamp>` is the exact value of the timestamp header and `<signature data>` is built by the strategy selected for the other scopes. A request with a missing or malformed timestamp, or a timestamp outside the tolerance, is rejected with HTTP `401`.

Deploying the process fails if the timestamp header isn't set, if it's the same as **HMAC header**, or if the tolerance isn't a positive whole-second ISO 8601 duration.

### Authorization

Use the **Authorization type** property to require callers to authorize their requests.

| Property                     | Type     | Required | Description                                                                                                                                                                                           | Example                                   |
| ---------------------------- | -------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Authorization type           | Dropdown | Yes      | Authorization method for incoming requests: **None**, **Basic**, **API key**, or **JWT**.                                                                                                             |                                           |
| Username                     | String   | Yes      | Shown when **Authorization type** is **Basic**. Expected username. Enter plain text, not base64-encoded.                                                                                              | `myUser`                                  |
| Password                     | String   | Yes      | Shown when **Authorization type** is **Basic**. Expected password. Enter plain text, not base64-encoded.                                                                                              | `{{secrets.WEBHOOK_PASSWORD}}`            |
| API key                      | String   | Yes      | Shown when **Authorization type** is **API key**. Expected value of the API key.                                                                                                                      | `{{secrets.WEBHOOK_API_KEY}}`             |
| API key locator              | String   | Yes      | Shown when **Authorization type** is **API key**. FEEL expression evaluated against the request to extract the API key. See [API key authorization](#how-to-configure-api-key-authorization).         | `=request.body.secret`                    |
| JWK URL                      | String   | Yes      | Shown when **Authorization type** is **JWT**. Well-known public URL used to fetch the [JWKs](https://auth0.com/docs/secure/tokens/json-web-tokens/json-web-key-sets).                                 | `https://idp.local/.well-known/jwks.json` |
| Issuer                       | String   | Yes      | Shown when **Authorization type** is **JWT**. Expected value of the JWT `iss` claim.                                                                                                                  | `https://idp.local`                       |
| Audience                     | String   | Yes      | Shown when **Authorization type** is **JWT**. Expected value of the JWT `aud` claim.                                                                                                                  | `api1`                                    |
| JWT role property expression | String   | Yes      | Shown when **Authorization type** is **JWT**. FEEL expression evaluated against the JWT payload to extract the list of roles. See [extract roles from JWT data](#how-to-extract-roles-from-jwt-data). | `=roles`                                  |
| Required roles               | String   | Yes      | Shown when **Authorization type** is **JWT**. FEEL array of roles that the JWT must all contain. See [extract roles from JWT data](#how-to-extract-roles-from-jwt-data).                              | `=["admin"]`                              |

- **Basic**: The incoming requests must contain an `Authorization` header that contains the word `Basic` followed by a space and a base64-encoded string `username:password`.
- **API key**: The caller can provide the API key anywhere in the request, for example in the `Authorization` header or in the request body.
- **[JWT](https://jwt.io/)**: The token must be in the `Authorization` header of the request in the format `Bearer {JWT_TOKEN}`.

The JWT must contain an `exp` (expiration time) claim. A JWT is rejected if its `iss` claim doesn't match **Issuer**, if its `aud` claim doesn't include **Audience**, or if it has no `exp` claim.

If **Issuer** or **Audience** is empty, the webhook fails to activate with an error such as `issuer is required for JWT webhook authorization`. For existing JWT webhooks, update the element template to the latest version, set both fields, and redeploy the process.

### Webhook response

| Property                                  | Type | Required | Description                                                                                                                                                   | Example                                                                                                     |
| ----------------------------------------- | ---- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| One time verification response expression | Text | No       | FEEL expression that returns a custom HTTP response without triggering process correlation. See [verification expression](#verification-expression).          | `=if request.body.type = "url_verification" then {"body": {"challenge": request.body.challenge}} else null` |
| Response expression                       | Text | No       | FEEL expression that builds the HTTP response (body, headers, and status code) after the webhook is invoked. See [response expression](#response-expression). | `={"body": {"myCustomKey": request.body.myDataKey1}}`                                                       |

### Activation

| Property                 | Type    | Required | Description                                                                                                                                                                                                                                                          | Example                         |
| ------------------------ | ------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Activation condition     | String  | No       | FEEL expression that decides whether the webhook triggers. For example, if the caller sends the body `{"id": 1, "status": "OK"}`, the example value triggers on status `OK`. Leave empty to trigger on every request. You can't use process variables in this field. | `=(request.body.status = "OK")` |
| Consume unmatched events | Boolean | Yes      | Select to return a success response for events that don't match the activation condition. Clear to reject them. The default is selected. See [consume unmatched events](/components/connectors/use-connectors/inbound.md#consume-unmatched-events).                  |                                 |

### Response mode

| Property      | Type     | Required | Description                                                                                                                   | Example |
| ------------- | -------- | -------- | ----------------------------------------------------------------------------------------------------------------------------- | ------- |
| Response mode | Dropdown | Yes      | **Asynchronous** (default) returns immediately. **Synchronous** waits for the correlation to complete and returns its result. |         |

**Response mode** controls whether the webhook waits for the correlation to complete (synchronous) or returns immediately (asynchronous).

Use synchronous mode only when the caller requires the process result:

- **Start event**: Creates a new process instance and returns its result.
- **Message start event** (and other message-based events): Correlates the message and returns the matched process instance key.

In asynchronous mode:

- **Start event**: Returns the process instance key of the newly created process.
- **Message-based events**: Publishes the message and returns the message key.

### Correlation

The **Correlation** section configures the message correlation parameters.

The **Message ID expression** and **Message TTL** fields are only available when **Response mode** is set to **Asynchronous**.

:::note
The **Correlation** section is not applicable for the plain **start event** element template of the Webhook connector. Plain **start events** are triggered by process instance creation and do not rely on message correlation.
:::

| Property                        | Type     | Required | Description                                                                                                                                                                                                                    | Example                       |
| ------------------------------- | -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| Subprocess correlation required | Dropdown | Yes      | Message start event only. Select **Correlation required** for event-based sub-process message start events, or **Correlation not required** (default).                                                                         |                               |
| Correlation key (process)       | String   | Yes      | FEEL expression that defines the correlation key for the subscription. For the message start event, shown when **Subprocess correlation required** is **Correlation required**. See [correlation key](#correlation-key).       | `=orderId`                    |
| Correlation key (payload)       | String   | Yes      | FEEL expression that extracts the correlation key from the incoming request. For the message start event, shown when **Subprocess correlation required** is **Correlation required**. See [correlation key](#correlation-key). | `=request.body.orderId`       |
| Message ID expression           | String   | No       | FEEL expression that extracts a unique message ID from the request. See [message ID expression](#message-id-expression).                                                                                                       | `=request.body.transactionId` |
| Message TTL                     | String   | No       | Time-to-live of the correlated message as an ISO 8601 duration. See [message TTL](#message-ttl).                                                                                                                               | `PT1H`                        |
| Message name                    | String   | No       | Name of the message. Pre-filled with a random UUID. Use a unique name for each connector element in the diagram, or override it to set a custom name.                                                                          |                               |

#### Correlation key

- **Correlation key (process)** is a FEEL expression that defines the correlation key for the subscription. This corresponds to the **Correlation key** property of a regular **Message Intermediate Catch Event**.
- **Correlation key (payload)** is a FEEL expression used to extract the correlation key from the incoming message. This expression is evaluated in the connector Runtime and the result is used to correlate the message.

For example, given that your correlation key is defined with `orderId` process variable, and the request body contains `{"orderId": "123"}`, your correlation key settings will look like this:

- **Correlation key (process)**: `=orderId`
- **Correlation key (payload)**: `=request.body.orderId`

Learn more about correlation keys in the [messages guide](/components/concepts/messages.md).

#### Message ID expression

The **Message ID expression** is an optional field that allows you to extract the message ID from the incoming request. The message ID serves as a unique identifier for the message and is used for message correlation.
This expression is evaluated in the connector Runtime and the result is used to correlate the message.

In most cases, it is not necessary to configure the **Message ID expression**. However, it is useful if you want to ensure message deduplication or achieve a certain message correlation behavior.
Learn more about how message IDs influence message correlation in the [messages guide](/components/concepts/messages.md#message-correlation-overview).

For example, if you want to set the message ID to the value of the `transactionId` field in the incoming message, you can configure the **Message ID expression** as follows:

```
= request.body.transactionId
```

#### Message TTL

The **Message TTL** is an optional field that allows you to set the time-to-live (TTL) for the correlated messages. TTL defines the time for which the message is buffered in Zeebe before being correlated to the process instance (if it can't be correlated immediately).
The value is specified as an ISO 8601 duration. For example, `PT1H` sets the TTL to one hour. Learn more about the TTL concept in Zeebe in the [message correlation guide](/components/concepts/messages.md#message-buffering).

### Deduplication

| Property         | Type    | Required | Description                                                                                                                                                     | Example      |
| ---------------- | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Manual mode      | Boolean | Yes      | By default, similar connectors receive the same deduplication ID. Select to set your own ID. The default is cleared.                                            |              |
| Deduplication ID | String  | Yes      | Shown when **Manual mode** is selected. Can contain alphanumeric characters, dashes, and underscores. See [deduplication](../advanced-topics/deduplication.md). | `my-webhook` |

### Output mapping

Use the **Result variable** and **Result expression** properties to map the request into process variables using [FEEL](/components/modeler/feel/what-is-feel.md). Learn more about the [result variable](/components/connectors/use-connectors/index.md#result-variable) and the [result expression](/components/connectors/use-connectors/index.md#result-expression).

| Property          | Type   | Required | Description                                                                                                                                                                                | Example                            |
| ----------------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| Result variable   | String | No       | Name of the process variable that stores the connector result.                                                                                                                             | `webhookResult`                    |
| Result expression | Text   | Yes      | FEEL expression that maps fields of the request into process variables. For example, to extract `id` from the body `{"id": 1, "status": "OK"}` into `myDocumentId`, use the example value. | `={myDocumentId: request.body.id}` |

### XML payloads

You can send XML to the webhook or return XML using the response expression, but XML content is treated as a plain string. It will not be parsed or extracted into process variables.

If you need to use correlation keys with XML payloads, send the correlation key in a request header and retrieve it using the **Correlation key (payload)** property. For example:

```feel
=request.headers["x-correlation-id"]
```

## Activate the HTTP Webhook connector by deploying your diagram

Once you click the **Deploy** button, your HTTP Webhook will be activated and publicly available.
You can trigger it by sending a request to the generated URL, using the HTTP method selected in **Webhook method**.
If you make changes to your HTTP Webhook connector configuration, you need to redeploy the BPMN diagram for the changes to take effect.

:::warning Webhook endpoints and process versions
When you deploy a new process version that uses the same webhook endpoint as an existing version:

- A webhook on a start event or message start event moves to the new version once the connector runtime picks up the new version.
- A webhook on an intermediate catch event, boundary event, or receive task in the new version won't become active while the older version still has active message subscriptions. Webhook endpoints can't be shared across multiple active process versions.

To activate the new version, complete the process instances on the older version that are waiting on message subscriptions, or migrate them using [process instance migration](/components/concepts/process-instance-migration.md). If you need both versions active, use a different webhook endpoint path in the new version.

For related behavior across versions, see [Cross-version deduplication](../advanced-topics/deduplication.md#cross-version-deduplication).
:::

URLs of the exposed HTTP Webhooks adhere to the following pattern:

`http(s)://<base URL>/inbound/<webhook ID>`

- `<base URL>` is the URL of connectors component deployment. When using the Camunda 8 SaaS offering, this will typically contain your **region Id** and **cluster Id**, found in your client credentials under the **API** tab within your cluster.
- `<webhook ID>` is the ID (path) you configured in the properties of your HTTP Webhook connector.

When you click on the event with HTTP Webhook connector applied to it, a new **Webhooks** tab will appear in the properties panel.
This tab displays the URL of the HTTP Webhook connector for every cluster where you have deployed your BPMN diagram.

:::note
The **Webhooks** tab is only supported in Camunda Hub as part of the Camunda 8 SaaS offering.
You can still use HTTP Webhook connector in Desktop Modeler, or with your Camunda 8 Self-Managed.
In that case, HTTP Webhook connector deployments and URLs will not be displayed in Desktop Modeler.
:::

For self-managed installations, the webhook URL format is:

`http(s)://<base URL>/<contextPath>/inbound/<webhook ID>`

If no `contextPath` is specified in the Helm chart, it must be omitted from the URL.

If the connector runtime serves multiple physical tenants, webhook paths can include the physical tenant ID and tenant ID. See [webhook path routing](/self-managed/concepts/physical-tenants/connectors-runtime.md#webhook-path-routing).

### Request limits

The Connector Runtime applies the following limits to HTTP Webhook requests:

| Request                                   | Default limit                                      | Response when exceeded |
| ----------------------------------------- | -------------------------------------------------- | ---------------------- |
| Request body except `multipart/form-data` | 10 MB                                              | HTTP `413`             |
| `multipart/form-data` request body        | 10 MB total                                        | HTTP `413`             |
| `multipart/form-data` file                | 10 MB per file                                     | HTTP `413`             |
| Request rate                              | 1,000 requests per second across all webhook paths | HTTP `429`             |

One global rate limiter is shared by all webhook paths, including unregistered paths. For non-multipart requests, the controller applies the rate limit before it returns HTTP `404` for an unregistered path or reads the request body. The servlet container can parse and size-check `multipart/form-data` requests before the controller applies the rate limit. Requests that exceed the global rate limit return HTTP `429`. HTTP `404`, `413`, and `429` responses have an empty body.

For Self-Managed deployments, you can [configure the request limits](/self-managed/components/connectors/connectors-configuration.md#configure-inbound-webhook-request-limits).

## Example

Consider a use case where you configure a GitHub webhook with an **HTTP Webhook connector** so that your BPMN process starts on every opened pull request (PR) and the PR URL is exposed as a process variable.
Say you choose `mySecretKey` as a shared secret passphrase. GitHub [declares](https://docs.github.com/en/developers/webhooks-and-events/webhooks/securing-your-webhooks) that they use the `X-Hub-Signature-256` header for `SHA-256` HMAC.
Therefore, you would need to set the following:

1. **Webhook ID**: any webhook ID that is unique to your cluster. This will generate a URL to trigger your webhook. For example, `myWebhookPath`.
2. **HMAC authentication**: `enabled`.
3. **HMAC secret key**: `mySecretKey` or `{{secrets.MY_GH_SECRET}}`.
4. **HMAC header**: `X-Hub-Signature-256`.
5. **HMAC algorithm**: `SHA-256`.
6. **HMAC scopes**: `=["BODY"]` or leave empty.
7. **Activation Condition**: `=(request.body.action = "opened")`.
8. **Variable Mapping**: `={prUrl: request.body.pull_request.url}`.
9. Click **Deploy**.

## How to configure API key authorization

External callers can provide an API key anywhere in the requests. Some webhook providers use an `Authorization` header, while others pass the API key in the request body.
To support any scenario, you can configure the HTTP Webhook connector to extract the API key from the request.

Use the **API Key locator** field to provide a FEEL expression that will be evaluated against the request to extract the API key.
The result of this expression will be used as the API key and compared against the expected API key value.

Use the **API Key** field to provide the expected API key value.

### API key locator examples

Suppose an external caller triggers a webhook endpoint with the following request body:

```json
{
  "id": 1,
  "status": "OK",
  "secret": "my_secret"
}
```

You want to extract the `secret` field and use it as the API key to authorize the webhook request.
In this case, you can set the **API Key locator** to:

```feel
=request.body.secret
```

The expression above will be evaluated to `my_secret`, which will be used as the API key.

Alternatively, you can use the **API Key locator** to extract the API key from the `Authorization` header:

```feel
=request.headers.authorization
```

If your `Authorization` header contains the **Bearer** prefix, you can use the [`split`](/components/modeler/feel/builtin-functions/feel-built-in-functions-string.md#splitstring-delimiter) function to remove it:

```feel
=split(request.headers.authorization, " ")[2]
```

## How to extract roles from JWT data

To extract roles from the JWT payload, specify the **JWT role property expression** using the FEEL expression syntax.

:::note
This expression will be evaluated only against the JWT payload, therefore you cannot access process variables or secrets here.
:::

### JWT payload and role property expression example

Let's observe a typical JWT payload example below:

```json
{
  "iss": "https://idp.local",
  "aud": "api1",
  "sub": "5be86359073c434bad2da3932222dabe",
  "client_id": "my_client_app",
  "exp": 1786822616,
  "iat": 1686819016,
  "jti": "114f8c84c53703ac2120d302611e358c",
  "roles": ["admin", "superadmin"],
  "admin": true
}
```

To extract the roles you can set the **JWT role property expression** to:

```feel
if admin = true then ["admin"] else roles
```

Note: the result of this expression should always be an array.

In this particular case, the if statement is evaluated to true, the extracted roles will be:

```feel
["admin"]
```

If you provide _["admin"]_ for **Required roles**, the message _can be correlated_.

If you provide _["superadmin"]_ or _["admin","superadmin"]_, for **Required roles**, for example, the message _can NOT be correlated_ and the connector will throw an exception.

## Return data from your HTTP Webhook connector

Below, find several ways to return data from your Webhook connector.

### Verification expression

The verification expression, configured in the **One time verification response expression** field, lets you return a custom HTTP response without triggering process correlation. This feature supports multiple scenarios beyond one-time verification challenges, including:

- **One-time verification challenges**: Respond to webhook provider verification requests (e.g., Slack, GitHub).
- **Request validation**: Reject invalid or malformed requests before a process instance is created.
- **Conditional responses**: Return different responses based on request content.

#### How it works

Before the verification expression is evaluated, the webhook validates the HTTP method, the HMAC signature (if configured), and the authorization (if configured). A request that fails any of these checks is rejected and the verification expression is not evaluated. Verification requests from a webhook provider must therefore pass the same HMAC and authorization checks as regular requests.

When the verification expression evaluates to a **non-null** value:

1. The webhook returns the specified response immediately.
2. Process correlation does not occur.
3. Activation conditions and the rest of the webhook pipeline are skipped.

When the verification expression evaluates to **null**:

1. The webhook continues with normal processing.
2. Activation conditions are evaluated.
3. Process correlation proceeds as usual.

#### Response format

Use the following references to access incoming request data:

- Body: `request.body.`
- Headers: `request.headers.`
- URL parameters: `request.params.`

To construct a response, use these fields in the returned object:

- **`body`** – for example:
  `{"body": {"challenge": request.body.challenge}}`
- **`statusCode`** – for example:
  `{"statusCode": 201, "body": {"result": "ok"}}`
  If omitted, the default status code is **200**.
- **`headers`** – for example:
  `{"headers": {"Content-Type": "application/json"}, "body": {"result": "ok"}}`

Use FEEL expressions to build and transform the response content as needed.

#### Example: One-time verification challenge

A common use-case is a [one-time verification challenge](https://webhooks.fyi/security/one-time-verification-challenge).

For example, consider the following verification challenge from [Slack](https://slack.com/):

```json
{
  "token": "Jhj5dZrVaK7ZwHHjRyZWjbDl",
  "challenge": "3eZbrw1aBm2rZgRNFdxV2595E9CY3gmdALWMmHkvFXO7tYXAYM8P",
  "type": "url_verification"
}
```

To confirm the Slack events subscription, you must return the following response:

```
HTTP 200 OK
Content-type: application/json
{"challenge":"3eZbrw1aBm2rZgRNFdxV2595E9CY3gmdALWMmHkvFXO7tYXAYM8P"}
```

To do so, the **Verification expression** field may look like:

```feel
=if request.body.type = "url_verification"
then {"body": {"challenge": request.body.challenge}, "statusCode": 200}
else null
```

#### Example: Request validation

You can validate incoming requests and reject invalid payloads before creating a process instance:

```feel
=if request.body.requiredField = null
then {"body": {"error": "Missing required field"}, "statusCode": 400}
else null
```

This expression checks if `requiredField` is missing and returns a `400 Bad Request` status with an error message. If the field is present, it returns `null`, allowing normal webhook processing to continue.

#### Example: Custom status codes

You can return any HTTP status code, including non-standard or conflict codes:

```feel
=if request.body.challenge != null
then {"body": {"challenge": request.body.challenge}, "statusCode": 409}
else null
```

#### Example: Custom headers

You can include custom headers in your response:

```feel
=if request.body.challenge != null
then {
  "body": {"challenge": request.body.challenge},
  "headers": {"Content-Type": "application/camunda-bin"}
}
else null
```

#### Example: Nested body structure

You can access and respond to nested data structures in the request:

```feel
=if request.body.event_type = "verification"
then {"body": {"challenge": request.body.event.challenge}}
else null
```

This example extracts the challenge from a nested `event` object and returns it in the response.

### Response expression

:::note
Prior to 8.6, the HTTP Webhook connector supported a response body expression.
As of 8.6, this was replaced with a more powerful construct that allows control over
not only the response body, but also the headers and the HTTP status returned by
the connector.
:::

If any element of a deployed process still sets the legacy `responseBodyExpression` property, the webhook fails to activate with the error `The webhook property 'responseBodyExpression' is deprecated and no longer supported.` Replace it with a **Response expression**.

#### Use the request

You can use a response expression to return data after the webhook has been invoked. You can use FEEL to return the request body, headers, and the HTTP status to the client invoking the Webhook connector endpoint.

For example, given a webhook request with the payload body:

```json
{
  "myDataKey1": "myValue1",
  "myDataKey2": "myValue2"
}
```

You can return `myValue1` in a new key `myCustomKey` with a response expression such as:

```json
={
  "body": {"myCustomKey": request.body.myDataKey1}
}
```

The default HTTP status code is `200`. You can change it by including a `statusCode` key in your expression:

```json
={
  "body": "hello",
  "statusCode": 201
}
```

Headers are also supported, using the `headers` key in the response expression:

```json
={
  "headers": {"Content-Type": "text/html"},
  "body": "<h1>Hello world!</h1>"
}
```

When working with `request` data, use the following references to access data:

- Body: `request.body.`.
- Headers: `request.headers.`.
- URL parameters: `request.params.`.

You can also use FEEL expressions to modify the data you return.

#### Use the `correlation` object

When using the Webhook connector with a start event that correlates a message, you can access the `correlation` object in the response expression.
In addition to the `request` object you have access to the `correlation` result.

The data available via the `correlation` object depends on the type of BPMN element you are using the Webhook connector with.

The following overview summarizes the different data points available when using the Webhook connector with different element types and configuration options.

**`correlation` payload by response mode**

The table below shows which `correlation` result type is produced for each supported BPMN element type and response mode.

The result type determines what is available in the **response expression** context (`correlation` property) and in the HTTP response returned to the caller.

<table>
<tr>
  <td>*Element Type*</td>
  <td>Response mode: **Synchronous**</td>
  <td>Response mode: **Asynchronous**</td>
</tr>
<tr>
  <td>**Start Event**</td>
  <td>
  ```
  {
    "processInstanceKey": 123,
    "tenantId": "abc",
    "variables": {...}
  }
```
The `variables` contain the result of the process execution.
</td>
<td>
  ```
  {
    "processInstanceKey": 123,
    "tenantId": "abc"
  }
```
The result of the process execution is not available, but it can be fetched via the API using the `processInstanceKey`.
</td>
</tr>
<tr>
  <td>
    **Message Start Event**

    **Intermediate Catch Event**

    **Boundary Event**

    **Receive Task**

  </td>
  <td>
  ```
  {
    "processInstanceKey": 123,
    "messageKey": 123,
    "tenantId": "abc"
  }
```
The `processInstanceKey` contains the first process instance key with which the message correlated.
</td>
<td>
  ```
  {
    "messageKey": 123,
    "tenantId": "abc"
  }
```
The message is buffered and only the `messageKey` is returned. Correlation to a subscription happens asynchronously in the engine.
</td>
</tr>
</table>

A start event with a message definition uses message publishing internally to correlate an incoming request with Zeebe.

A successful correlation therefore publishes a message, and the `correlation` object contains the following properties when using the `asynchronous` response mode:

```json
{
  "messageKey": 2251799813774245,
  "tenantId": "<default>"
}
```

If a Webhook request is processed more than once using the same _Message ID_ (for example, because of a retry), the `correlation` object is empty.

A start event without a message creates a new process instance. You therefore have access to the newly created process instance key when accessing the `correlation` object:

```json
{
  "processInstanceKey": 6755399441144562,
  "tenantId": "<default>"
}
```

If the `synchronous` response mode is selected, the response also contains the result `variables` from the execution.

```json
{
  "processInstanceKey": 6755399441144562,
  "tenantId": "<default>",
  "variables": {...}
}
```

#### Use the `documents` object

You can access created documents in both the response expression and the result expression.

The `documents` object contains the references for created documents. See additional details and limitations in [document handling](/components/document-handling/getting-started.md).

**Example response expression**

```json
{
  "body": {
      "message": "Document created",
      "documents": documents
  }
}
```

If the `documents` list is not empty, document items are returned in the following format (example values provided):

```json
{
  "storeId": "in-memory",
  "documentId": "2b7215da-12b1-4374-8743-85d6854fcba5",
  "metadata": {
    "size": 405551,
    "expiresAt": null,
    "fileName": "my-image.jpg",
    "customProperties": null,
    "contentType": "image/jpeg"
  }
}
```

:::note
Request parts are automatically stored in the configured document store when sending a multipart request.
:::

To extract a document from a base64-encoded field in a non-multipart request body, use the [`createDocument` FEEL function](/components/connectors/use-connectors/index.md#createdocument-function) in the **Result expression** field.

<ErrorHandling />
