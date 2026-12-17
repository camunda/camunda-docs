---
id: message-send
title: Message Send connector
sidebar_label: Message Send
description: Send BPMN messages in Camunda by publishing buffered messages or correlating messages directly with a process instance.
---

import ConnectorTask from '../../../components/react-components/connector-task.md'

Publish or correlate BPMN messages to start or continue process instances from your process.

## About this connector

The Message Send connector is an outbound connector that sends a BPMN message to a receiving [message event](/components/modeler/bpmn/message-events/message-events.md). Use it to hand over data from one process to another, or to start a new process instance with a message.

The connector works in one of two modes:

- **Publish message (with buffer):** Calls the [PublishMessage RPC](/apis-tools/zeebe-api/gateway-service.md#publishmessage-rpc) of the Zeebe API. Zeebe [buffers the message](/components/concepts/messages.md#message-buffering) for the time to live you set.
- **Correlate message (with result):** Calls the [Correlate a message REST API](/apis-tools/orchestration-cluster-api-rest/specifications/correlate-message.api.mdx). The message isn't buffered, and you get the key of the process instance that received it. See [message response](/components/concepts/messages.md#message-response).

The element template is available for send tasks, intermediate throw events, and message end events.

## Prerequisites

To use the Message Send connector, you need a process with a receiving message event, for example a message start event or an intermediate message catch event. The **Message name** you set in the connector must match the name of that event.

<ConnectorTask/>

## Configuration

### Operation

| Property         | Type     | Required | Description                                                                                                                                                                                                        |
| :--------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Correlation mode | Dropdown | Yes      | How to send the message: [Publish message (with buffer)](#publish-a-message-with-buffer) or [Correlate message (with result)](#correlate-a-message-with-result). The default is **Publish message (with buffer)**. |

### Message

These properties apply to both modes.

| Property        | Type   | Required | Description                                                                                                                                        | Example                        |
| :-------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------- |
| Message name    | String | Yes      | Name of the message. Must match the name of the receiving message event.                                                                           | `order-confirmed`              |
| Correlation key | String | No       | Value used to correlate the message with a process instance. Can be empty, for example to start a new process instance with a message start event. | `=orderId`                     |
| Payload         | String | No       | Variables to transfer to the receiving process instance, as a JSON object. You can define multiple variables.                                      | `={"customerName": cust_name}` |
| Tenant id       | String | No       | Tenant ID of the receiving process instance. If empty, the message is sent to the `<default>` tenant.                                              |                                |
| Request timeout | String | No       | Timeout for the publish or correlate command as an ISO 8601 duration. If empty, the connector default applies.                                     | `PT30S`                        |

## Operations

### Publish a message (with buffer)

Publishes a message that Zeebe buffers until a matching process instance can receive it, or until the time to live expires.

#### Input parameters

In addition to the [message properties](#message), set the following properties when **Correlation mode** is **Publish message (with buffer)**.

| Property                   | Type   | Required | Description                                                                                                                                                                                                                      | Example |
| :------------------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Time to live (as ISO 8601) | String | No       | Duration for which the message remains buffered, as an ISO 8601 duration.                                                                                                                                                        | `PT1H`  |
| Message id (optional)      | String | No       | Unique message ID for idempotency. Zeebe rejects a message if a message with the same message name, correlation key, and ID is already buffered. After Zeebe discards the buffered message, you can send an equal message again. |         |

#### Output

The connector returns the following fields:

| Field      | Type   | Description                        |
| :--------- | :----- | :--------------------------------- |
| messageKey | int64  | Unique ID of the published message |
| tenantId   | string | Tenant ID of the message           |

For example, use this **Result expression** to store the message key:

```feel
={publishedMessageKey: response.messageKey}
```

### Correlate a message (with result)

Correlates a message directly with a process instance without buffering it, and returns the key of the process instance that received the message. This operation has no properties beyond the [message properties](#message).

#### Output

The connector returns the following fields:

| Field              | Type   | Description                                                   |
| :----------------- | :----- | :------------------------------------------------------------ |
| messageKey         | int64  | Unique ID of the correlated message                           |
| processInstanceKey | int64  | Key of the first process instance the message correlated with |
| tenantId           | string | Tenant ID of the message                                      |

For example, use this **Result expression** to store the key of the receiving process instance:

```feel
={receiverInstanceKey: response.processInstanceKey}
```

## Troubleshooting

To learn about general error handling in Camunda, see [BPMN errors and failing jobs](/components/connectors/use-connectors/index.md#bpmn-errors).

### Message could not be correlated

If you use **Correlate message (with result)** and no process instance can receive the message, the connector raises an incident with a detailed error message that contains the 404 status `Not found`. To resolve it, check that the **Message name** and **Correlation key** match a waiting message event, and that **Tenant id** matches the tenant of the receiving process instance. Alternatively, use **Publish message (with buffer)** so Zeebe buffers the message until it can be correlated.
