---
id: orchestration-cluster-api
title: Camunda Orchestration Cluster API connector
sidebar_label: Orchestration Cluster API
description: Query process, decision, user task, and audit data from the Camunda 8 Orchestration Cluster REST API (v2).
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Query process, decision, user task, and audit data from the Camunda 8 Orchestration Cluster REST API (v2) in your BPMN process.

## About this connector

The **Orchestration Cluster API connector** reads data from the [Camunda 8 Orchestration Cluster REST API (v2)](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md). It is compatible with both Camunda 8 SaaS and Camunda 8 Self-Managed.

For example, use this connector to look up the active process instances of a process definition, fetch an incident by key, or list the user tasks assigned to a group.

This connector replaces the deprecated Camunda Operate connector, which was compatible with Camunda 8.8 and earlier.

This connector is read-only by design. It only issues `GET` and `POST /search` requests, and exposes no state-changing operations such as create, update, delete, cancel, migrate, modify, or resolve. To trigger state-changing calls against the Orchestration Cluster API, use the [REST connector](../protocol/rest.md) instead.

## Prerequisites

To use the **Orchestration Cluster API connector**, you need:

- An active Camunda 8.9 or later cluster, either Camunda 8 SaaS or Camunda 8 Self-Managed.
- OAuth 2.0 client credentials with permission to call the Orchestration Cluster API. Basic authentication (username and password) is not supported.

For more information about API client configuration, see:

- [API client configuration in Camunda 8 SaaS](/components/saas/clusters/manage-api-clients.md)
- [Token-based authentication in Camunda 8 Self-Managed](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-authentication.md#using-a-token-oidcjwt)

:::note
Use secrets to store credentials so you don't expose sensitive information directly from the process. For more information, see [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<OutboundConnectorBasics />

## Configuration

The following sections describe the properties that apply to all operations.

### Cluster

In the **Type** field, choose **Camunda SaaS** or **Camunda Self-managed**, depending on your Camunda 8 installation type. The other cluster fields update accordingly.

| Property             | Type     | Required                                                               | Description                                                                                       | Example                                                                             |
| :------------------- | :------- | :--------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------- |
| Type                 | Dropdown | Yes, if no **Authentication credential** is selected                   | **Camunda SaaS** for SaaS clusters, or **Camunda Self-managed** for clusters you host yourself.   | `Camunda SaaS`                                                                      |
| Region               | String   | Yes, for SaaS, if no **Authentication credential** is selected         | The region of your SaaS cluster. Accepts a secret reference or a FEEL expression.                 | `bru-2`                                                                             |
| Cluster ID           | String   | Yes, for SaaS, if no **Authentication credential** is selected         | The UUID of your SaaS cluster. Accepts a secret reference or a FEEL expression.                   | `2f1d5c1e-4b7a-4c1e-9a54-0c8e2d6b7f31`                                              |
| OAuth token endpoint | String   | Yes, for Self-Managed, if no **Authentication credential** is selected | The token endpoint of your identity provider, for example Keycloak, Microsoft Entra ID, or Auth0. | `http://localhost:18080/auth/realms/camunda-platform/protocol/openid-connect/token` |
| Base URL             | String   | Yes, for Self-Managed, if no **Authentication credential** is selected | The base URL of the Orchestration Cluster REST API. Must end with `/v2`.                          | `http://localhost:8080/v2`                                                          |

For SaaS clusters, you see the **Region** and **Cluster ID** values when you [create an API client](/components/saas/clusters/manage-api-clients.md#create-a-client) for your cluster.

To test this connector on your local machine with the [full Camunda 8 Docker Compose configuration](/self-managed/quickstart/developer-quickstart/docker-compose/configuration.md#full-configuration), which includes Keycloak, use the example values for **OAuth token endpoint** and **Base URL** in the table.

### Authentication

For both SaaS and Self-Managed clusters, provide the **Client ID** and **Client secret** of your API client. You see these values when you [create an API client](/components/saas/clusters/manage-api-clients.md#create-a-client) for your cluster.

| Property      | Type   | Required                                             | Description                                                                                                                                                            | Example                            |
| :------------ | :----- | :--------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------- |
| Client ID     | String | Yes, if no **Authentication credential** is selected | The OAuth 2.0 client ID with permission to call the Orchestration Cluster API.                                                                                         | `my-client-id`                     |
| Client secret | String | Yes, if no **Authentication credential** is selected | The OAuth 2.0 client secret. Use a secret reference in production.                                                                                                     | `{{secrets.ORCHESTRATION_SECRET}}` |
| Audience      | String | No                                                   | Self-Managed only. The OAuth audience expected by your identity provider. Leave empty unless your identity provider requires a specific value.                         | `orchestration-api`                |
| Scopes        | String | No                                                   | Self-Managed only. Space-separated OAuth 2.0 scopes. Required by some identity providers, for example Microsoft Entra ID, which requires `api://<client-id>/.default`. | `api://<client-id>/.default`       |

#### Use a reusable credential

In Camunda 8.11 and later, you can select a reusable credential in the **Authentication credential** field instead of entering the cluster information and the client credentials on each element. When you select a credential, the cluster and authentication fields are hidden, and the credential supplies them. Leave the field empty to configure authentication manually.

An Orchestration credential can hold a SaaS or a Self-Managed cluster.

For more information, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials) and [credentials](/components/hub/organization/credentials/index.md).

### Output mapping

| Property          | Type   | Required | Description                                                                                                                                 | Example                                                               |
| :---------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------- |
| Result variable   | String | No       | The name of a process variable to store the full response in.                                                                               | `orchestrationResult`                                                 |
| Result expression | Text   | No       | A FEEL expression that returns a context whose keys become process variables. Defaults to `={orchestrationClusterResponse: response.body}`. | `={items: response.body.items, total: response.body.page.totalItems}` |

For details, see [result variable](/components/connectors/use-connectors/index.md#result-variable) and [result expression](/components/connectors/use-connectors/index.md#result-expression).

### Error handling

| Property           | Type   | Required | Description                                                                                                                                                                                                     | Example                                                                       |
| :----------------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Connection timeout | String | No       | The number of seconds the connector waits to connect to the Orchestration Cluster and to receive the response. Defaults to `20`. Setting it to `0` disables the timeout, which isn't recommended in production. | `30`                                                                          |
| Error expression   | Text   | No       | A FEEL expression that maps connector errors to a BPMN error.                                                                                                                                                   | `=if error.code = "404" then bpmnError("NOT_FOUND", error.message) else null` |

For details, see [BPMN errors](/components/connectors/use-connectors/index.md#bpmn-errors).

### Retries

| Property      | Type   | Required | Description                                                                                                                        | Example |
| :------------ | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Retries       | String | Yes      | The number of times the job is retried when it fails. Defaults to `3`.                                                             | `3`     |
| Retry backoff | String | Yes      | The ISO-8601 duration to wait between retries. Defaults to `PT30S`.                                                                | `PT30S` |
| Job timeout   | String | No       | The ISO-8601 duration after which Zeebe considers the job timed out if it isn't completed. Leave empty to use the default timeout. | `PT5M`  |

## Operations

In the **Entity** field, select the Orchestration Cluster API v2 entity to query. Then, in the **Operation** field, select an operation. The operations available depend on the entity.

| Entity                           | Search | Get by key | Get XML |
| :------------------------------- | :----- | :--------- | :------ |
| Process instances                | Yes    | Yes        | No      |
| Process definitions              | Yes    | Yes        | Yes     |
| Element instances                | Yes    | Yes        | No      |
| Incidents                        | Yes    | Yes        | No      |
| Variables                        | Yes    | Yes        | No      |
| User tasks                       | Yes    | Yes        | No      |
| Jobs                             | Yes    | Yes        | No      |
| Decision instances               | Yes    | Yes        | No      |
| Decision definitions             | Yes    | Yes        | No      |
| Decision requirements            | Yes    | Yes        | No      |
| Batch operations                 | Yes    | Yes        | No      |
| Batch operation items            | Yes    | No         | No      |
| Message subscriptions            | Yes    | No         | No      |
| Correlated message subscriptions | Yes    | No         | No      |
| Audit logs                       | Yes    | Yes        | No      |
| Authorizations                   | Yes    | Yes        | No      |
| Groups                           | Yes    | Yes        | No      |
| Roles                            | Yes    | Yes        | No      |
| Tenants                          | Yes    | Yes        | No      |
| Mapping rules                    | Yes    | Yes        | No      |

Refer to the [Orchestration Cluster API REST documentation](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md) for the full list of endpoints, filter fields, and response shapes per entity.

### Search entities

Search returns a page of entities that match a filter, with optional sorting and pagination. It issues a `POST` request to `/{entity}/search`.

#### Input parameters

| Property                      | Type   | Required | Description                                                                                                                                                                                                                                                                                                                               | Example                                                    |
| :---------------------------- | :----- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------- |
| Filter                        | String | No       | A FEEL context with per-entity filter fields. Filters also support the advanced operators `$eq`, `$neq`, `$gt`, `$gte`, `$lt`, `$lte`, `$like`, `$in`, `$notIn`, `$exists`, and `$or`. See [advanced search filters](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-data-fetching.md#advanced-search-filters). | `={state: "ACTIVE", processDefinitionId: "order-process"}` |
| Sort                          | String | No       | A list of sort objects. The order is `ASC` or `DESC`.                                                                                                                                                                                                                                                                                     | `=[{field: "startDate", order: "ASC"}]`                    |
| Limit                         | String | No       | The maximum number of results to return per page. Defaults to `100`; the maximum is `10000`. Leave empty to use the server default.                                                                                                                                                                                                       | `50`                                                       |
| Page after (forward cursor)   | String | No       | The `page.endCursor` value from the previous response, to fetch the next page.                                                                                                                                                                                                                                                            | `negbkjeh84tzh4gk0kwegj`                                   |
| Page before (backward cursor) | String | No       | The `page.startCursor` value from the previous response, to fetch the previous page.                                                                                                                                                                                                                                                      | `jfenj8vhekgj98uzfafhu7`                                   |
| Page from (offset)            | String | No       | The zero-based index of the first result, for offset-based pagination.                                                                                                                                                                                                                                                                    | `20`                                                       |

**Page after**, **Page before**, and **Page from** are mutually exclusive. See [pagination](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-data-fetching.md#page) for more details.

#### Output

The response body contains the matching entities in `items` and pagination information in `page`. The following example shows a **Search** on process instances:

```json
{
  "status": 200,
  "headers": {
    "content-type": "application/json"
  },
  "body": {
    "items": [
      {
        "processInstanceKey": "2251799814052469",
        "processDefinitionId": "order-process",
        "processDefinitionKey": "2251799814052467",
        "processDefinitionVersion": 1,
        "startDate": "2023-03-21T08:25:04.499+0000",
        "endDate": "2023-03-21T08:25:12.093+0000",
        "state": "COMPLETED"
      },
      {
        "processInstanceKey": "2251799814052613",
        "processDefinitionId": "order-process",
        "processDefinitionKey": "2251799814052610",
        "processDefinitionVersion": 2,
        "startDate": "2023-03-21T08:27:49.784+0000",
        "endDate": "2023-03-21T08:27:58.838+0000",
        "state": "COMPLETED"
      }
    ],
    "page": {
      "totalItems": 55,
      "startCursor": "jfenj8vhekgj98uzfafhu7",
      "endCursor": "negbkjeh84tzh4gk0kwegj"
    }
  }
}
```

By default, the connector stores `response.body` in the `orchestrationClusterResponse` variable. To keep only the items and the total count, use the following result expression:

```feel
={items: response.body.items, total: response.body.page.totalItems}
```

### Get an entity by key

Get by key returns a single entity. It issues a `GET` request to `/{entity}/{key}`. This operation isn't available for **Batch operation items**, **Message subscriptions**, and **Correlated message subscriptions**.

#### Input parameters

| Property | Type   | Required | Description                                                                                                                                                                                                                                                                                                                 | Example            |
| :------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------- |
| Key / ID | String | Yes      | The numeric key (for example `processInstanceKey`, `incidentKey`, or `userTaskKey`) or string identifier (for example `groupId`, `roleId`, or `tenantId`) of the entity to retrieve. It can't contain path separators (`/`, `..`) or whitespace. If you use a FEEL expression, make sure the result contains none of these. | `2251799814052469` |

#### Output

The response body contains the requested entity. For the fields per entity, see the [Orchestration Cluster API REST documentation](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md).

### Get process definition XML

In Camunda 8.11 and later, the **Process definitions** entity also supports **Get XML**. It issues a `GET` request to `/process-definitions/{key}/xml` and returns the BPMN XML as a string. The XML is the whole deployed file, which can contain more than one process.

#### Input parameters

| Property | Type   | Required | Description                                   | Example            |
| :------- | :----- | :------- | :-------------------------------------------- | :----------------- |
| Key / ID | String | Yes      | The `processDefinitionKey` of the definition. | `2251799814052467` |

#### Output

The response body contains the BPMN XML of the deployed file as a string.

<ErrorHandling />

## Further resources

- [Orchestration Cluster REST API overview](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md)
- [Search and pagination in the Orchestration Cluster REST API](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-data-fetching.md)
