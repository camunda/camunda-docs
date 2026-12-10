---
id: salesforce
title: Salesforce connector
sidebar_label: Salesforce
description: Query and manage Salesforce records, call Apex REST endpoints, and send composite requests from your BPMN process with the Salesforce connector.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the Salesforce connector to query data, manage records, and call custom endpoints in [Salesforce](https://salesforce.com/) from your BPMN process.

## About this connector

The **Salesforce connector** is an outbound connector that calls the [Salesforce APIs](https://developer.salesforce.com/docs/apis). It supports four operation types: **SOQL Query** retrieves data with a Salesforce Object Query Language (SOQL) statement, **sObject records** creates, gets, updates, and deletes records, **Apex REST** invokes a custom Apex REST endpoint, and **Composite Request** batches several Salesforce REST API calls into one request.

The connector is built on the [REST connector](/components/connectors/protocol/rest.md) with an element template that is preconfigured for Salesforce. For example, use it to create an account when a customer signs up, or to read open opportunities before a process decides on the next step.

## Prerequisites

To use the **Salesforce connector**, you need a [Salesforce Connected App with OAuth 2.0 Client Credentials Flow](https://help.salesforce.com/s/articleView?id=sf.connected_app_client_credentials_setup.htm&type=5), or a static access token.

:::note
Use secrets to avoid exposing your _Salesforce Connected App_ client ID and client secret as plain text. Learn more in our documentation on [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<OutboundConnectorBasics />

## Configuration

### Instance

| Property            | Type   | Required | Description                                                                                          | Example                                  |
| :------------------ | :----- | :------- | :--------------------------------------------------------------------------------------------------- | :--------------------------------------- |
| Salesforce base URL | String | Yes      | The base URL of your Salesforce instance. It must be an HTTP(S) URL, a FEEL expression, or a secret. | `https://MyDomainName.my.salesforce.com` |

### Authentication

Choose a reusable **Authentication credential**, or configure the authentication in the task. If you select a credential, the other authentication properties are hidden and not required, and the credential supplies them. The **Salesforce base URL** is still set on the task.

A Salesforce credential can hold a bearer token or OAuth 2.0 client credentials. Learn more about [using credentials](/components/connectors/use-connectors/index.md#using-credentials) and [managing credentials](/components/hub/organization/credentials/index.md).

| Property                  | Type          | Required                             | Description                                                                                                                                                                                                           | Example |
| :------------------------ | :------------ | :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Authentication credential | Configuration | No                                   | A reusable Salesforce credential. Leave it empty to configure the authentication on the task.                                                                                                                         |         |
| Type                      | Dropdown      | Yes, if no credential is selected    | The authentication method: **Bearer token** or **OAuth 2.0**. **OAuth 2.0** requests an access token from Salesforce with the client ID and client secret. **Bearer token** is a static access token that you supply. |         |
| Bearer token              | String        | Yes, if **Type** is **Bearer token** | The static access token. Use a secret to store this value securely.                                                                                                                                                   |         |
| Client ID                 | String        | Yes, if **Type** is **OAuth 2.0**    | The client ID of your Salesforce Connected App. Use a secret to store this value securely.                                                                                                                            |         |
| Client secret             | String        | Yes, if **Type** is **OAuth 2.0**    | The client secret of your Salesforce Connected App. Use a secret to store this value securely.                                                                                                                        |         |

### Connection

| Property           | Type   | Required | Description                                                                                                                                                      | Example |
| :----------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Connection timeout | String | No       | The time in seconds to wait to establish a connection, or `0` for an infinite timeout. It accepts a number of seconds or a FEEL expression. The default is `20`. |         |

## Operations

Select a **Salesforce operation type**. The **Operation** properties depend on the type you select. For **sObject records**, you also select an **Interaction type**.

| Property                  | Type     | Required                                | Description                                                                                       | Example |
| :------------------------ | :------- | :-------------------------------------- | :------------------------------------------------------------------------------------------------ | :------ |
| Salesforce operation type | Dropdown | Yes                                     | The operation type: **sObject records**, **SOQL Query**, **Apex REST**, or **Composite Request**. |         |
| Interaction type          | Dropdown | Yes, if the type is **sObject records** | The record action: **Get record**, **Create record**, **Update record**, or **Delete record**.    |         |

The connector returns the Salesforce API response. The **Result expression** can access it as `response`, which has the same structure as the [REST connector response](/components/connectors/protocol/rest.md#response). Use `response.body` to access the content that Salesforce returns.

### Run a SOQL query

Retrieve data with a structured query. Select **SOQL Query** as the **Salesforce operation type**. Salesforce API: [Query](https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_soql.htm). See the Salesforce [SOQL examples](https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_soql_select_examples.htm).

#### Input parameters

| Property               | Type   | Required | Description                                                | Example |
| :--------------------- | :----- | :------- | :--------------------------------------------------------- | :------ |
| Salesforce API version | String | Yes      | The Salesforce API version to use. The default is `v67.0`. | `v67.0` |
| SOQL query             | Text   | Yes      | The SOQL statement used to retrieve records.               |         |

#### Output

The response body looks like the following:

```json
{
  "totalSize": 1,
  "done": true,
  "records": [
    {
      "attributes": {
        "type": "<object>",
        "url": "/services/data/<API version>/sobjects/<object>/<object id>"
      },
      "<queried field name>": "<field value>",
      "...": "..."
    }
  ]
}
```

For example, the following **Result expression** stores the returned records:

```feel
= { records: response.body.records }
```

### Create a record

Create a record of a Salesforce object. Select **sObject records** as the **Salesforce operation type** and **Create record** as the **Interaction type**. Salesforce API: [Create a record](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/dome_sobject_create.htm).

#### Input parameters

| Property               | Type   | Required | Description                                                      | Example                                       |
| :--------------------- | :----- | :------- | :--------------------------------------------------------------- | :-------------------------------------------- |
| Salesforce API version | String | Yes      | The Salesforce API version to use. The default is `v67.0`.       | `v67.0`                                       |
| Salesforce object      | String | Yes      | The Salesforce object to create a record of.                     | `Account`                                     |
| Record fields          | String | Yes      | The field values for the new record, provided as a FEEL context. | `{ Name: "Express Logistics and Transport" }` |

#### Output

The connector returns the Salesforce API response. See the Salesforce documentation for the response body format.

### Get a record

Get a record, or the records of a relationship field. Select **sObject records** as the **Salesforce operation type** and **Get record** as the **Interaction type**. Salesforce API: [Get a record](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_sobject_retrieve_get.htm) or [Get records using sObject relationships](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_sobject_relationships_get.htm).

#### Input parameters

| Property                | Type   | Required | Description                                                                                                                                                                              | Example                                         |
| :---------------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------- |
| Salesforce API version  | String | Yes      | The Salesforce API version to use. The default is `v67.0`.                                                                                                                               | `v67.0`                                         |
| Salesforce object       | String | Yes      | The Salesforce object to get a record of.                                                                                                                                                | `Account`                                       |
| Salesforce object ID    | String | Yes      | The identifier of the record.                                                                                                                                                            | `001R0000005hDFYIA2`                            |
| Relationship field name | String | No       | The name of the child relation. If you leave it empty, the connector gets the record. Otherwise, it gets the related records.                                                            | `Opportunities`                                 |
| Query parameters        | String | No       | A map of query parameters to add to the request URL, for example to [filter fields](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/dome_get_field_values.htm). | `{ fields: "AccountNumber,BillingPostalCode" }` |

#### Output

The response body contains the requested object as the root object:

```json
{
  "attributes": {
    "type": "<object>",
    "url": "/services/data/<API version>/sobjects/<object>/<object id>"
  },
  "<field name>": "<field value>",
  "...": "..."
}
```

For example, the following **Result expression** stores the whole record:

```feel
= { account: response.body }
```

### Update a record

Update the fields of a record. Select **sObject records** as the **Salesforce operation type** and **Update record** as the **Interaction type**. Salesforce API: [Update a record](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_sobject_retrieve_patch.htm).

#### Input parameters

| Property               | Type   | Required | Description                                                | Example                            |
| :--------------------- | :----- | :------- | :--------------------------------------------------------- | :--------------------------------- |
| Salesforce API version | String | Yes      | The Salesforce API version to use. The default is `v67.0`. | `v67.0`                            |
| Salesforce object      | String | Yes      | The Salesforce object type of the record.                  | `Account`                          |
| Salesforce object ID   | String | Yes      | The identifier of the record to update.                    | `001R0000005hDFYIA2`               |
| Record fields          | String | Yes      | The field values to update, provided as a FEEL context.    | `{ BillingCity: "San Francisco" }` |

#### Output

An update does not return a body, so you can't map data from the response back to the process.

### Delete a record

Delete a record. Select **sObject records** as the **Salesforce operation type** and **Delete record** as the **Interaction type**. Salesforce API: [Delete a record](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_sobject_retrieve_delete.htm).

#### Input parameters

| Property               | Type   | Required | Description                                                | Example              |
| :--------------------- | :----- | :------- | :--------------------------------------------------------- | :------------------- |
| Salesforce API version | String | Yes      | The Salesforce API version to use. The default is `v67.0`. | `v67.0`              |
| Salesforce object      | String | Yes      | The Salesforce object type of the record.                  | `Account`            |
| Salesforce object ID   | String | Yes      | The identifier of the record to delete.                    | `001R0000005hDFYIA2` |

#### Output

A delete does not return a body, so you can't map data from the response back to the process.

### Call an Apex REST endpoint

Invoke a custom Apex REST endpoint. Select **Apex REST** as the **Salesforce operation type**. The connector sends the request to `/services/apexrest/<Path>`.

#### Input parameters

| Property     | Type     | Required | Description                                                                                                          | Example              |
| :----------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------- | :------------------- |
| Method       | Dropdown | Yes      | The HTTP method of the request: `GET`, `POST`, `PATCH`, `DELETE`, or `PUT`. The default is `GET`.                    |                      |
| Path         | String   | Yes      | The path appended to `/services/apexrest/` to build the request URL.                                                 | `MyApexClass/action` |
| Request body | String   | No       | The request payload, provided as a FEEL context. This field is available for the `POST`, `PATCH`, and `PUT` methods. |                      |

#### Output

The connector returns the response of your Apex REST endpoint. Its body depends on your Apex class.

### Send a composite request

Batch any combination of Salesforce REST API calls into a single request. Select **Composite Request** as the **Salesforce operation type**. The connector sends a `POST` request to `/services/data/<Salesforce API version>/composite`. Salesforce API: [Composite](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_composite.htm).

#### Input parameters

| Property               | Type    | Required | Description                                                                                                                                                                                                              | Example |
| :--------------------- | :------ | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Salesforce API version | String  | Yes      | The Salesforce API version to use. The default is `v67.0`.                                                                                                                                                               | `v67.0` |
| All or none            | Boolean | Yes      | Roll back all subrequests if any of them fails. If disabled, the connector processes subrequests independently. The default is enabled.                                                                                  |         |
| Collate subrequests    | Boolean | Yes      | Batch compatible subrequests together where possible. The default is disabled.                                                                                                                                           |         |
| Subrequests            | Text    | Yes      | A FEEL list of subrequests, each a context with `method`, `url`, `referenceId`, and optional `body` entries. To reference an earlier subrequest's result in a later subrequest's `url` or `body`, use its `referenceId`. |         |

#### Output

The connector returns the Salesforce API response. See the [Composite API reference](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_composite.htm) for the response format.

<ErrorHandling />
