---
id: salesforce
title: Salesforce connector
sidebar_label: Salesforce
description: Manage your Salesforce Instance from your BPMN process. Learn how to create a Salesforce connector task, and get started.
---

The **Salesforce connector** is an outbound protocol connector that allows you to connect your BPMN service with [Salesforce](https://salesforce.com/) to interact with the [Salesforce APIs](https://developer.salesforce.com/docs/apis).

## Prerequisites

To use the **Salesforce connector**, you must have a [Salesforce Connected App with OAuth 2.0 Client Credentials Flow](https://help.salesforce.com/s/articleView?id=sf.connected_app_client_credentials_setup.htm&type=5).

:::note
Use secrets to avoid exposing your _Salesforce Connected App_ client ID and client secret as plain text. Learn more in our documentation on [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

## Create a Salesforce connector task

import ConnectorTask from '../../../components/react-components/connector-task.md'

<ConnectorTask/>

## Instance

Each operation requires information about the **Salesforce Base URL**.

Example: `https://MyDomainName.my.salesforce.com`

The Salesforce API version should be the one you want to use. You can search for this information [in your Salesforce API](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/dome_versions.htm).

## Authentication

In the **Authentication** section, select **Bearer Token** to provide a static access token or **OAuth 2.0** to configure client credentials.

:::note
While the static access token is useful for getting started, it is recommended to provide the **OAuth 2.0** client credentials.
:::

In Camunda 8.11 and later, you can select a reusable credential in the **Authentication credential** field instead of entering the authentication details on each element. When you select a credential, the authentication fields are hidden, and the credential supplies them. Leave the field empty to configure authentication manually.

A Salesforce credential can hold a bearer token or OAuth 2.0 client credentials. The **Salesforce base URL** is still set on the task.

For more information, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials) and [credentials](/components/hub/organization/credentials/index.md).

## Operation

### Operation types

This connector supports the following operation types:

- [SOQL Query](https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_soql.htm)
- [sObject records](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_list.htm)
- [Apex REST](#apex-rest)
- [Composite Request](#composite-request)

### SOQL Query

The **SOQL Query** only requires the query itself as input. A query is useful for receiving data based on a structured query language. Take a closer look at some available [examples](https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_soql_select_examples.htm).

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

### sObject records

**sObject records** support **Create record**, **Get record**, **Update record**, and **Delete record**.

:::note
Every operation explanation contains a link to the Salesforce API docs which will explain the request and provide an example.
:::

#### Create record

- **Salesforce object:** The Salesforce object to create, e.g. _Account_.
- **Record fields:** Field values for the Salesforce object to create, e.g. `{ Name: "Express Logistics and Transport" }`.

Review an example including the response body format in the [Salesforce documentation](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/dome_sobject_create.htm).

#### Get record

- **Salesforce object:** The Salesforce object to create, e.g. _Account_.
- **Salesforce object ID:** Identifier of the Salesforce object, e.g. _001R0000005hDFYIA2_.
- **Relationship field name _(optional)_:** Name of the field that contains the relationship, e.g. _Opportunities_.
- **Query Parameters _(optional)_:** Additional query parameters that can be provided along with the request, e.g. `{ fields: "AccountNumber,BillingPostalCode" }`.

When omitting the **Relationship field name**, a [get request for a record](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_sobject_retrieve_get.htm) is performed. Otherwise, a [get request for records using sObject relationships](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_sobject_relationships_get.htm) is performed. In the documentation linked above, you can find the possible use case for **Query parameters**; for example, [filtering fields](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/dome_get_field_values.htm).

The response body will contain the requested object as the root object:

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

Find another example [here](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/dome_get_field_values.htm).

#### Update object

- **Salesforce object:** The Salesforce object to create, e.g. _Account_.
- **Salesforce object ID:** Identifier of the Salesforce object, e.g. _001R0000005hDFYIA2_.
- **Record fields:** Field values for the Salesforce object to update, e.g. `{ BillingCity : "San Francisco" }`.

[These update the record](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_sobject_retrieve_patch.htm) using the given fields.

As an update does not return a body, you will not be able to map any data from the response back to the process.

#### Delete object

- **Salesforce object:** The Salesforce object to create, e.g. _Account_.
- **Salesforce object ID:** Identifier of the Salesforce object, e.g. _001R0000005hDFYIA2_.

[These delete the record](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_sobject_retrieve_delete.htm).

As a delete does not return a body, you will not be able to map any data from the response back to the process.

### Apex REST

Use **Apex REST** to invoke a custom Apex REST endpoint.

- **Method:** The HTTP method of the request: `GET` (default), `POST`, `PATCH`, `DELETE`, or `PUT`.
- **Path:** The path appended to `/services/apexrest/` to build the request URL, for example, `MyApexClass` or `MyApexClass/action`.
- **Request body:** (Optional) The request payload for the Apex REST call, provided as a FEEL context. This field is available for the `POST`, `PATCH`, and `PUT` methods.

### Composite Request

Use **Composite Request** to batch any combination of Salesforce REST API calls into a single request. The connector sends the request to `/services/data/<Salesforce API version>/composite`.

- **All or none:** Roll back all subrequests if any of them fails. If disabled, subrequests are processed independently. Enabled by default.
- **Collate subrequests:** Batch compatible subrequests together where possible. Disabled by default.
- **Subrequests:** A FEEL list of subrequests, each a context with `method`, `url`, `referenceId`, and optional `body` entries. To reference an earlier subrequest's result in a later subrequest's `url` or `body`, use its `referenceId`. See the [Composite API reference](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/resources_composite.htm).

## Handle connector response

The **Salesforce connector** is a protocol connector, meaning it is built on top of the **HTTP REST connector**. Therefore,
handling response is still applicable [as described](/components/connectors/protocol/rest.md#response).
