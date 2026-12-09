---
id: uipath
title: UiPath connector
sidebar_label: UiPath
description: Orchestrate your UiPath bots with Camunda to create new queue items and get the result from them.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Add items to a UiPath Orchestrator queue and read their results to orchestrate UiPath bots from your BPMN process.

## About this connector

The UiPath connector is an outbound connector that integrates your process with [UiPath](https://cloud.uipath.com) Orchestrator. Use it to add a queue item that a UiPath bot processes, and to get the status and result of a queue item by its ID.

A queue item isn't necessarily processed right away. To check the result, model your process to poll periodically, for example with a timer and a loop. See the _Solution with Timer and Loop_ entry on the [Camunda BPMN examples](https://camunda.com/bpmn/examples/) page. To avoid performance issues, limit the number of loop retries.

## Prerequisites

To use the UiPath connector, you need:

- A [UiPath Automation Cloud](https://docs.uipath.com/automation-cloud/docs/introduction) account, with your organization and tenant set up.
- A UiPath bearer token, or OAuth 2.0 client credentials (client ID and client secret) that can access Orchestrator.
- The ID of the Orchestrator folder (organization unit) that contains your queue.

:::note
Use secrets to avoid exposing your bearer token, client ID, and client secret as plain text. Refer to [manage secrets](/components/saas/clusters/manage-secrets.md) to learn more.
:::

<OutboundConnectorBasics />

## Configuration

### Operation

| Property       | Type     | Required | Description                                                                                                                                            |
| :------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operation type | Dropdown | Yes      | The operation to run: [Add queue item](#add-queue-item) or [Get queue item result by ID](#get-queue-item-result-by-id). The other inputs depend on it. |

### Authentication

Choose a reusable **Authentication credential**, or select an authentication **Type** and enter the details in the task. A UiPath credential can hold a bearer token or OAuth 2.0 client credentials. For more information, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials) and [credentials](/components/hub/organization/credentials/index.md).

| Property                  | Type          | Required                                             | Description                                                                                                                                                                                                                                            |
| :------------------------ | :------------ | :--------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authentication credential | Configuration | No                                                   | A reusable UiPath credential. If you select a credential, it supplies the authentication details, **UiPath instance URL**, **UiPath organization**, and **UiPath tenant**, and these fields are hidden. Leave it empty to configure the task manually. |
| Type                      | Dropdown      | Yes, if no **Authentication credential** is selected | The authentication type: **Bearer token** or **OAuth 2.0 client credentials**.                                                                                                                                                                         |
| Bearer token              | String        | Yes, if **Type** is **Bearer token**                 | Your UiPath bearer token. Use a secret, for example `{{secrets.UIPATH_BEARER_TOKEN}}`.                                                                                                                                                                 |
| Client ID                 | String        | Yes, if **Type** is **OAuth 2.0 client credentials** | The UiPath OAuth 2.0 client ID. Use a secret, for example `{{secrets.UIPATH_CLIENT_ID}}`.                                                                                                                                                              |
| Client secret             | String        | Yes, if **Type** is **OAuth 2.0 client credentials** | The UiPath OAuth 2.0 client secret. Use a secret, for example `{{secrets.UIPATH_CLIENT_SECRET}}`. For more information about the flow, see the [OAuth 2.0 client credentials grant](https://www.rfc-editor.org/rfc/rfc6749#section-4.4).               |

### UiPath instance

| Property             | Type   | Required                                             | Description                                                                                                                                                                                                               | Example            |
| :------------------- | :----- | :--------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------- |
| UiPath instance URL  | String | Yes, if no **Authentication credential** is selected | The URL of your UiPath instance. The default is `cloud.uipath.com`. Supports secrets.                                                                                                                                     | `cloud.uipath.com` |
| UiPath organization  | String | Yes, if no **Authentication credential** is selected | Your organization ID or name. See [about organizations](https://docs.uipath.com/automation-cloud/docs/about-organizations). Supports secrets.                                                                             | `MyOrg`            |
| UiPath tenant        | String | Yes, if no **Authentication credential** is selected | The name of your tenant. See [about tenants](https://docs.uipath.com/automation-cloud/docs/about-tenants). Supports secrets.                                                                                              | `MyTenant`         |
| Organization unit ID | String | Yes                                                  | The ID of the UiPath folder (organization unit). In Orchestrator, open the folder and copy the `fid` value from the URL. For example, in `.../orchestrator_/?tid=26929&fid=112233`, the ID is `112233`. Supports secrets. | `112233`           |

### Advanced

| Property           | Type   | Required | Description                                                                                                                                               | Example |
| :----------------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Connection timeout | String | No       | Timeout in seconds to establish a connection to UiPath, or `0` for an infinite timeout. Accepts a number or a FEEL expression. The default is 20 seconds. | `20`    |

## Operations

### Add queue item

Creates a queue item and adds it to a queue in UiPath Orchestrator. For details about queues and queue items, see [queues and transactions](https://docs.uipath.com/orchestrator/docs/about-queues-and-transactions).

#### Input parameters

| Property                          | Type     | Required | Description                                                                                                                                                     | Example                     |
| :-------------------------------- | :------- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------- |
| Queue name                        | String   | Yes      | The queue to add the queue item to.                                                                                                                             | `MyQueue`                   |
| Defer date                        | String   | No       | The earliest date and time at which the item is available for processing. If empty, the item can be processed as soon as possible. Use the format `yyyy-MM-dd`. | `2026-01-15`                |
| Due date                          | String   | No       | The latest date and time at which the item should be processed. If empty, the item can be processed at any time. Use the format `yyyy-MM-dd`.                   | `2026-01-31`                |
| Priority                          | Dropdown | No       | The priority of the queue item: **Low**, **Normal**, or **High**. The default is **Low**.                                                                       | `High`                      |
| Specific content for a UiPath job | String   | No       | Data to pass to the job, as a FEEL expression that evaluates to a JSON object.                                                                                  | `={"Name": "testItemName"}` |
| Reference                         | String   | No       | A string reference for the queue item.                                                                                                                          | `order-4711`                |

#### Output

The response contains the HTTP `status`, the `headers`, and the `body` returned by UiPath Orchestrator. The `body` describes the new queue item:

```json
{
  "status": 201,
  "headers": {
    "content-type": "application/json; odata.metadata=minimal; odata.streaming=true",
    "location": "https://cloud.uipath.com/MyOrg/MyTenant/orchestrator_/odata/QueueItems(436141352)"
  },
  "body": {
    "@odata.context": "https://cloud.uipath.com/MyOrg/MyTenant/orchestrator_/odata/$metadata#QueueItems/$entity",
    "QueueDefinitionId": 165001,
    "Encrypted": false,
    "Status": "New",
    "ReviewStatus": "None",
    "Key": "2196eb07-c96a-4f47-a734-326dd5d58a9d",
    "Reference": "test",
    "Priority": "Low",
    "DeferDate": "2023-01-12T00:00:00Z",
    "SecondsInPreviousAttempts": 0,
    "RetryNumber": 0,
    "SpecificData": "{\"DynamicProperties\":{\"test\":\"test\"}}",
    "CreationTime": "2023-01-20T10:13:20.6603953Z",
    "RowVersion": "AAAAAE2f4GY=",
    "OrganizationUnitId": 112233,
    "Id": 436141352,
    "SpecificContent": {
      "test": "test"
    }
  }
}
```

The headers are shortened in this example. The pre-filled **Result expression** returns the ID of the new queue item, which you need for the **Get queue item result by ID** operation:

```feel
={itemId: response.body.Id}
```

### Get queue item result by ID

Gets a queue item from UiPath Orchestrator by its ID, for example to check whether a bot processed it.

#### Input parameters

| Property | Type   | Required | Description                                                                                                                                  | Example   |
| :------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------- | :-------- |
| Item ID  | String | Yes      | The ID of the queue item. Supports FEEL, so you can use the ID of a previously [added queue item](#add-queue-item) from the process context. | `=itemId` |

#### Output

The response contains the HTTP `status`, the `headers`, and the `body` returned by UiPath Orchestrator. The `value` array in the `body` holds the queue item:

```json
{
  "status": 200,
  "headers": {
    "content-type": "application/json; odata.metadata=minimal; odata.streaming=true"
  },
  "body": {
    "@odata.context": "https://cloud.uipath.com/MyOrg/MyTenant/orchestrator_/odata/$metadata#QueueItems",
    "@odata.count": 1,
    "value": [
      {
        "QueueDefinitionId": 165001,
        "Encrypted": false,
        "Status": "New",
        "ReviewStatus": "None",
        "Key": "2196eb07-c96a-4f47-a734-326dd5d58a9d",
        "Reference": "test",
        "Priority": "Low",
        "DeferDate": "2023-01-12T00:00:00Z",
        "SecondsInPreviousAttempts": 0,
        "RetryNumber": 0,
        "SpecificData": "{\"DynamicProperties\":{\"test\":\"test\"}}",
        "CreationTime": "2023-01-20T10:13:20.66Z",
        "RowVersion": "AAAAAE2f4GY=",
        "OrganizationUnitId": 1964413,
        "OrganizationUnitFullyQualifiedName": "MyCorporateWorkspace",
        "Id": 436141352,
        "SpecificContent": {
          "test": "test"
        }
      }
    ]
  }
}
```

The headers are shortened in this example. The pre-filled **Result expression** returns the status of the queue item, which tells you whether the item was processed:

```feel
={itemStatus: response.body.value[1].Status}
```

<ErrorHandling />
