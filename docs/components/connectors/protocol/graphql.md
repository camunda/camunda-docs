---
id: graphql
title: GraphQL connector
sidebar_label: GraphQL
description: Execute a GraphQL query or mutation from your BPMN process.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the GraphQL connector to execute a GraphQL query or mutation against a GraphQL API endpoint from your BPMN process.

## About this connector

The **GraphQL connector** is an outbound protocol connector. It sends a query or mutation, with optional variables, to a GraphQL endpoint over HTTP and returns the response to your process.

For example, use this connector to fetch records from a GraphQL API in a service task, or to trigger a mutation in an external system.

## Prerequisites

To use the GraphQL connector, you need the GraphQL endpoint URL, the authentication details for the API, and the query or mutation you want to run.

Store sensitive values, such as passwords, tokens, and client secrets, as [secrets](/components/connectors/use-connectors/index.md#using-secrets) and reference them with `{{secrets.MY_SECRET}}`. To create a secret, see [manage secrets](/components/saas/clusters/manage-secrets.md).

<OutboundConnectorBasics />

## Configuration

Configure the connector in the properties panel. Fill out the mandatory fields highlighted in red to make the connector executable.

### Authentication

Choose how the connector authenticates against the GraphQL endpoint.

| Property                  | Type          | Required | Description                                                                                                                                                                                                                            | Example |
| :------------------------ | :------------ | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Authentication credential | Configuration | No       | A reusable authentication credential. When you select one, the other authentication fields are hidden. Learn more about [using credentials](/components/connectors/use-connectors/index.md#using-credentials).                         |         |
| Type                      | Dropdown      | Depends  | The authentication type, shown when no authentication credential is selected. Options: **API key**, **Basic**, **Bearer token**, **None**, **OAuth 2.0**, **OAuth 2.0 Refresh Token**. The fields below depend on the type you choose. |         |

#### API key

Use **API key** for services that expect an API key in a header or query parameter.

| Property         | Type     | Required | Description                                                                                                        | Example                       |
| :--------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------- | :---------------------------- |
| Api key location | Dropdown | Yes      | Where to include the API key. **Headers** adds it to the request headers, **Query parameters** adds it to the URL. |                               |
| API key name     | String   | Yes      | The name of the header or query parameter the API expects.                                                         |                               |
| API key value    | String   | Yes      | The API key.                                                                                                       | `{{secrets.GRAPHQL_API_KEY}}` |

#### Basic

| Property | Type   | Required | Description                            | Example                        |
| :------- | :----- | :------- | :------------------------------------- | :----------------------------- |
| Username | String | Yes      | The username for basic authentication. | `{{secrets.GRAPHQL_USERNAME}}` |
| Password | String | Yes      | The password for basic authentication. | `{{secrets.GRAPHQL_PASSWORD}}` |

#### Bearer token

| Property     | Type   | Required | Description                   | Example                            |
| :----------- | :----- | :------- | :---------------------------- | :--------------------------------- |
| Bearer token | String | Yes      | The bearer token for the API. | `{{secrets.GRAPHQL_BEARER_TOKEN}}` |

#### OAuth 2.0

Use the OAuth 2.0 client credentials flow. Find more information in the [OAuth 2.0 RFC](https://www.rfc-editor.org/rfc/rfc6749#section-4.4).

| Property                 | Type     | Required | Description                                                                                                      | Example                            |
| :----------------------- | :------- | :------- | :--------------------------------------------------------------------------------------------------------------- | :--------------------------------- |
| OAuth 2.0 token endpoint | String   | Yes      | The token endpoint of the authorization server.                                                                  | `{{secrets.OAUTH_TOKEN_ENDPOINT}}` |
| Client ID                | String   | Yes      | The client ID of your OAuth client.                                                                              | `{{secrets.CLIENT_ID}}`            |
| Client secret            | String   | Yes      | The client secret of your OAuth client.                                                                          | `{{secrets.CLIENT_SECRET}}`        |
| Audience                 | String   | No       | The audience for the token. Whether you need it depends on your OAuth provider.                                  | `{{secrets.AUDIENCE}}`             |
| Client authentication    | Dropdown | Yes      | How to send the client credentials. Options: **Send client credentials in body**, **Send as Basic Auth header**. |                                    |
| Scopes                   | String   | No       | The scopes to request. Whether you need them depends on your OAuth provider.                                     | `read:clients`                     |

#### OAuth 2.0 Refresh Token

Use a refresh token to obtain a new access token. Find more information in the [OAuth 2.0 RFC](https://www.rfc-editor.org/rfc/rfc6749#section-6).

| Property                 | Type   | Required | Description                                          | Example                            |
| :----------------------- | :----- | :------- | :--------------------------------------------------- | :--------------------------------- |
| OAuth 2.0 token endpoint | String | Yes      | The token endpoint of the authorization server.      | `{{secrets.OAUTH_TOKEN_ENDPOINT}}` |
| Client ID                | String | Yes      | The client ID of your OAuth client.                  | `{{secrets.CLIENT_ID}}`            |
| Client secret            | String | No       | The client secret of your OAuth client.              | `{{secrets.CLIENT_SECRET}}`        |
| Refresh token            | String | Yes      | The refresh token used to obtain a new access token. | `{{secrets.REFRESH_TOKEN}}`        |
| Scopes                   | String | No       | The scopes to request, separated by spaces.          | `read:clients`                     |

### HTTP endpoint

| Property        | Type     | Required | Description                                                                                                                                                                          | Example                           |
| :-------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------- |
| Method          | Dropdown | Yes      | The HTTP method. Options: **GET**, **POST**. With **GET**, the query and variables are sent as query parameters. With **POST**, they are sent in the request body. Default: **GET**. |                                   |
| Headers         | String   | No       | A [FEEL map](/components/modeler/feel/language-guide/feel-data-types.md#context) of HTTP headers to add to the request.                                                              | `={"Accept": "application/json"}` |
| URL             | String   | Depends  | The GraphQL endpoint URL. If you select an authentication credential, the URL is optional and overrides the URL of the credential. It is required if the credential has no URL.      | `https://example.com/graphql`     |
| Response format | Dropdown | Yes      | How the connector returns the response body. Options: **as JSON** (default), **as text**, **Document reference**. See [response format](#response-format).                           |                                   |
| Encoding        | String   | Yes      | The character set used to decode the response. Shown when **Response format** is **as text**. Default: `UTF-8`.                                                                      | `UTF-8`                           |

### GraphQL query

| Property       | Type   | Required | Description                                                                                                                                                                                           | Example                                  |
| :------------- | :----- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------- |
| Query/Mutation | Text   | Yes      | The GraphQL query or mutation to execute. See [Query/Mutation](#querymutation).                                                                                                                       | `query { allFilms { films { title } } }` |
| Variables      | String | No       | A [FEEL map](/components/modeler/feel/language-guide/feel-data-types.md#context) of [variables](https://graphql.org/learn/queries/#variables) for the query or mutation. See [Variables](#variables). | `={"id": "cGVvcGxlOjE="}`                |

#### Query/Mutation

Enter the query or mutation to execute. It must be a syntactically valid GraphQL operation. For more details, see the [GraphQL documentation](https://graphql.org/learn/queries/).

You can use [arguments](https://graphql.org/learn/queries/#arguments), [aliases](https://graphql.org/learn/queries/#aliases), [directives](https://graphql.org/learn/queries/#directives), and [fragments](https://graphql.org/learn/queries/#fragments). For example:

```text
query Root($id: ID) {
  person (id: $id) {
    id
    name
  }
}
```

:::note
You can reference connector secrets in both **Query/Mutation** and **Variables**. Use **POST** if the request contains sensitive values so they aren't included in the URL.
:::

To test queries, you can use the publicly available [Star Wars GraphQL API](https://studio.apollographql.com/public/star-wars-swapi/home?variant=current). For example:

```text
query Query {
  allFilms {
    films {
      title
      director
      releaseDate
      speciesConnection {
        species {
          name
          classification
        }
      }
    }
  }
}
```

#### Variables

Configure **Variables** with a [FEEL map](/components/modeler/feel/language-guide/feel-data-types.md#context):

```text
= {
    "id": "{{secrets.GRAPHQL_ENTITY_ID}}",
    "includeGender": false
}
```

:::note
Secrets are not like regular variables and must be wrapped in double quotes (`"`) when used in an expression.
:::

For example, with this query:

```text
query Root($id: ID, $includeGender: Boolean!) {
  person (id: $id) {
    name,
    height,
    gender @include(if: $includeGender)
  }
}
```

Use these variables:

```text
{
  "id": "cGVvcGxlOjE=",
  "includeGender": false
}
```

### Connection timeout

| Property                      | Type   | Required | Description                                                                                                            | Example |
| :---------------------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------- | :------ |
| Connection timeout in seconds | Number | No       | The time the client waits to establish a connection with the server. Use `0` for an infinite timeout. Default: 20.     | `20`    |
| Read timeout in seconds       | Number | No       | The time the client waits to read data from the server after connecting. Use `0` for an infinite timeout. Default: 20. | `20`    |

## Operations

### Execute a GraphQL query or mutation

The connector sends the configured query or mutation to the endpoint. The input parameters are the [configuration](#configuration) properties above.

#### Output

The HTTP response is available in a temporary local `response` variable. Map it to the process with **Result variable** or **Result expression**. The `response` variable contains these fields:

| Field      | Description                                                                                                              |
| :--------- | :----------------------------------------------------------------------------------------------------------------------- |
| `status`   | The HTTP response status.                                                                                                |
| `headers`  | The HTTP response headers.                                                                                               |
| `body`     | The response body. Populated when **Response format** is **as JSON** or **as text**.                                     |
| `document` | A reference to the response in the Camunda document store. Populated when **Response format** is **Document reference**. |

For example, a successful query returns:

```json
{
  "status": 200,
  "headers": { "Content-Type": "application/json" },
  "body": {
    "data": {
      "person": { "name": "Luke Skywalker", "height": 172 }
    }
  }
}
```

Use a FEEL context expression in **Result expression** to extract the data you need:

```text
= {
    person: response.body.data.person
}
```

The next steps in your process can then access the `person` process variable.

#### Response format

Use the **Response format** dropdown to choose how the connector returns the response body, as a [return format](/components/document-handling/send-document-to-external-system.md#return-formats):

- **as JSON** (default): The body is parsed as JSON and returned in `body`.
- **as text**: The body is decoded as a string, using the **Encoding** you set (default `UTF-8`), and returned in `body`.
- **Document reference**: The body is streamed to the Camunda document store and a reference is returned in `document`.

:::note
The **as JSON** default fails the job when the response body is not valid JSON. Use **as text** for non-JSON responses. Both **as text** and **as JSON** are subject to a size guard of approximately 1.5 MiB. Use **Document reference** for large responses.
:::

<ErrorHandling />

### GraphQL response contains errors

A job fails with the error code `GRAPHQL_ERROR` and the message of the first error in the response, for example `Cannot query field 'unknownField' on type 'Query'`.

This happens when the GraphQL server responds with HTTP status 200 and a non-empty `errors` array in the response body, which is how GraphQL servers commonly report invalid queries or resolver failures. The connector does not check the body when **Response format** is **Document reference**.

To fix it, correct the query or variables as the message describes. To handle the error in your process, use an [error expression](/components/connectors/use-connectors/index.md#error-expression) that matches `error.code = "GRAPHQL_ERROR"`. The error variables contain a `response` with the `body` and `headers` of the GraphQL response.
