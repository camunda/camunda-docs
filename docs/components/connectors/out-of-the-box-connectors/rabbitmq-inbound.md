---
id: rabbitmq-inbound
title: RabbitMQ inbound connector
sidebar_label: RabbitMQ inbound
description: Receive messages from RabbitMQ to start or continue a BPMN process using the RabbitMQ inbound connector.
---

import InboundConnectorBasics from '../../../components/react-components/\_connector-inbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the RabbitMQ inbound connector to consume messages from a queue in [RabbitMQ](https://www.rabbitmq.com/) and start or continue a BPMN process.

## About this connector

The **RabbitMQ inbound connector** subscribes to a RabbitMQ queue and correlates each message it receives to a process. It is a long-running connector: it activates when you deploy the process and deactivates when you undeploy the process or replace it with a new version. You can use it with the following elements:

- Message start event
- Intermediate message catch event
- Boundary event
- Receive task

:::note
The **RabbitMQ Start Event** connector, which uses a none start event, is deprecated. It doesn't support **Connection credential**. Use the message start event variant instead.
:::

To publish messages to RabbitMQ from a process, use the [RabbitMQ outbound connector](./rabbitmq-outbound.md).

## Prerequisites

To use the **RabbitMQ inbound connector**, you need a RabbitMQ server, a queue, and a user with permission to consume from the queue. Learn more about [RabbitMQ credentials](https://www.rabbitmq.com/passwords.html) and the [access control specification](https://www.rabbitmq.com/access-control.html).

:::note
Use secrets to avoid exposing your RabbitMQ credentials as plain text. See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<InboundConnectorBasics />

## Configuration

### Authentication

| Property              | Type          | Required                                             | Description                                                                                                                                                                                                                                                                                                                                               | Example                                                  |
| :-------------------- | :------------ | :--------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------- |
| Connection credential | Configuration | No                                                   | Select a saved RabbitMQ credential instead of entering the connection details on each element. A RabbitMQ credential can hold a URI, or a username, password, virtual host, host name, and port. When you select a credential, the other connection fields are hidden. Learn more about [credentials](/components/hub/organization/credentials/index.md). |                                                          |
| Connection type       | Dropdown      | Yes, if no **Connection credential** is set          | How to connect to RabbitMQ: **URI** or **Username/Password**. The default is **URI**.                                                                                                                                                                                                                                                                     |                                                          |
| URI                   | String        | Yes, if **Connection type** is **URI**               | The RabbitMQ URI. Enter an `amqp://` or `amqps://` URI, or reference a secret containing the URI. If you specify a port, use a number. Learn more about the [RabbitMQ URI specification](https://www.rabbitmq.com/uri-spec.html).                                                                                                                         | `amqps://user:password@rabbitmq.example.com:5671/orders` |
| Username              | String        | Yes, if **Connection type** is **Username/Password** | The username of the RabbitMQ user.                                                                                                                                                                                                                                                                                                                        |                                                          |
| Password              | String        | Yes, if **Connection type** is **Username/Password** | The password of the RabbitMQ user.                                                                                                                                                                                                                                                                                                                        | `{{secrets.RABBITMQ_PASSWORD}}`                          |

### Routing {#routing-data-1}

With a **URI** connection, the URI already contains these values, so these fields are not shown.

| Property     | Type   | Required                                                                                     | Description                                                                                                                                  | Example |
| :----------- | :----- | :------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Virtual host | String | Yes, if **Connection type** is **Username/Password** and no **Connection credential** is set | The [virtual host](https://www.rabbitmq.com/vhosts.html) to connect to.                                                                      |         |
| Host name    | String | Yes, if **Connection type** is **Username/Password** and no **Connection credential** is set | The host name of the RabbitMQ server. Learn more about [networking, host, and port configuration](https://www.rabbitmq.com/networking.html). |         |
| Port         | String | Yes, if **Connection type** is **Username/Password** and no **Connection credential** is set | The port of the RabbitMQ server.                                                                                                             |         |

### Subscription

| Property           | Type     | Required | Description                                                                                                                                                                                                                                                                                          | Example                |
| :----------------- | :------- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------- |
| Queue name         | String   | Yes      | The name of the queue to subscribe to.                                                                                                                                                                                                                                                               |                        |
| Consumer tag       | String   | No       | If you leave this field empty, the connector generates a UUID for the consumer tag.                                                                                                                                                                                                                  |                        |
| Arguments          | String   | No       | The arguments passed to RabbitMQ when registering the consumer, as a [FEEL context expression](/components/modeler/feel/language-guide/feel-context-expressions.md). This field doesn't set [queue arguments](https://www.rabbitmq.com/queues.html#optional-arguments). See [arguments](#arguments). | `= {"x-priority": 10}` |
| Exclusive consumer | Dropdown | No       | Whether the consumer is exclusive: **Yes** or **No**. An exclusive consumer ensures that only one consumer at a time consumes from the queue. The default is **No**.                                                                                                                                 |                        |

#### Arguments

Inbound connectors run outside the BPMN process context and are not tied to a specific process instance. You cannot use process variables in the **Arguments** expression.

### Activation

| Property                 | Type    | Required | Description                                                                                                                                                                                                                                                             | Example                       |
| :----------------------- | :------ | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------- |
| Activation condition     | String  | No       | A FEEL expression evaluated against the message. The connector only triggers when it evaluates to `true`. Leave it empty to trigger for all messages. Learn more about the [activation condition](/components/connectors/use-connectors/index.md#activation-condition). | `=(message.body.role="USER")` |
| Consume unmatched events | Boolean | No       | Whether to acknowledge messages that do not match the activation condition and remove them from the queue. See [unmatched messages](#unmatched-messages). It is selected by default in the current element templates.                                                   |                               |

#### Unmatched messages

When **Consume unmatched events** is cleared, the connector rejects messages that do not match the **Activation condition** without re-queuing them. To handle these messages, set up a [dead-letter queue](https://www.rabbitmq.com/dlx.html) in RabbitMQ.

When **Consume unmatched events** is selected, the connector acknowledges messages that do not match the activation condition and removes them from the queue. These messages then do not end up in the dead-letter queue. Elements created before the checkbox existed behave as if it is cleared. Learn more about [consuming unmatched events](/components/connectors/use-connectors/inbound.md#consume-unmatched-events).

| **Consume unmatched events** | Activation condition | Outcome                                            |
| :--------------------------- | :------------------- | :------------------------------------------------- |
| Selected                     | Matched              | Message is acknowledged and removed from the queue |
| Cleared                      | Matched              | Message is acknowledged and removed from the queue |
| Selected                     | Unmatched            | Message is acknowledged and removed from the queue |
| Cleared                      | Unmatched            | Message is rejected without re-queuing             |

### Correlation

The **Correlation** section does not apply to the plain start event variant. A none start event is triggered by process instance creation and does not rely on message correlation.

| Property                        | Type     | Required                                                                                                | Description                                                                                                                                                                                                                                          | Example                        |
| :------------------------------ | :------- | :------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------- |
| Subprocess correlation required | Dropdown | Yes, for message start events                                                                           | Whether correlation is required: **Correlation not required** or **Correlation required**. Select **Correlation required** for message start events in an event-based sub-process.                                                                   |                                |
| Correlation key (process)       | String   | Yes. For message start events, only if **Subprocess correlation required** is **Correlation required**. | A FEEL expression that defines the correlation key for the subscription. Learn more about the [correlation key (process)](/components/connectors/use-connectors/index.md#correlation-key-process).                                                   | `=myCorrelationKey`            |
| Correlation key (payload)       | String   | Yes. For message start events, only if **Subprocess correlation required** is **Correlation required**. | A FEEL expression that extracts the correlation key from the incoming message. Learn more about the [correlation key (payload)](/components/connectors/use-connectors/index.md#correlation-key-payload).                                             | `=message.body.correlationKey` |
| Message ID expression           | String   | No                                                                                                      | A FEEL expression that extracts a unique identifier from the incoming message. Learn more about the [message ID expression](/components/connectors/use-connectors/index.md#message-id-expression).                                                   | `=message.body.transactionId`  |
| Message TTL                     | String   | No                                                                                                      | The time-to-live of the correlated message, as an ISO 8601 duration. It defines how long Zeebe buffers the message if it cannot be correlated immediately. Learn more about [message buffering](/components/concepts/messages.md#message-buffering). | `PT1H`                         |
| Message name                    | String   | No                                                                                                      | The name of the message. By default, a random UUID is generated. Use a unique message name for each connector element in the diagram. Learn more about [message subscriptions](/components/concepts/messages.md#message-subscriptions).              |                                |

### Deduplication

| Property         | Type    | Required                       | Description                                                                                                                                                                                                                                                                            | Example |
| :--------------- | :------ | :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Manual mode      | Boolean | No                             | Customize the deduplication ID instead of using the automatic deduplication. By default, connector elements with the same subscription properties share one subscription. Learn more about [inbound connector deduplication](/components/connectors/advanced-topics/deduplication.md). |         |
| Deduplication ID | String  | Yes, if **Manual mode** is set | The custom deduplication ID. It can only contain alphanumeric characters, dashes, and underscores.                                                                                                                                                                                     |         |

## Output

The connector provides the RabbitMQ message in a top-level `message` object with `consumerTag`, `body`, and `properties` fields. The connector deserializes the `body` as JSON if possible. If the body contains only a primitive value, such as a string, a number, or a boolean, the connector returns that value. If deserialization fails, it returns the body as a string.

```json
{
  "message": {
    "consumerTag": "myConsumerTag",
    "body": {
      "role": "USER",
      "action": "LOGIN"
    },
    "properties": {
      "contentType": "application/json",
      "contentEncoding": "UTF-8",
      "headers": {
        "x-first": "1",
        "x-second": "2"
      },
      "deliveryMode": 2,
      "priority": 0,
      "correlationId": "myCorrelationId",
      "replyTo": "myReplyTo",
      "expiration": "60000",
      "messageId": "myMessageId",
      "timestamp": "2025-01-15T10:30:00.000+00:00",
      "type": "myType",
      "userId": "myUserId",
      "appId": "myAppId",
      "clusterId": "myClusterId"
    }
  }
}
```

Use **Result variable** to store the entire message in a process variable, or **Result expression** to map fields into separate process variables. For example, to store the role from the message body in `messageRole`, use:

```
= {
  "messageRole": message.body.role
}
```

Use the same message to define the correlation and the activation condition. With the message above:

- **Correlation key (payload)**: `=message.body.role`
- **Activation condition**: `=(message.body.role="USER")`

Learn more about [variable and response mapping](/components/connectors/use-connectors/index.md#variable-and-response-mapping).

## Message acknowledgment

The connector handles each message as follows:

- If the connector execution succeeds and the **Activation condition** is met, the message is acknowledged and removed from the queue.
- If the **Activation condition** is not met and **Consume unmatched events** is selected, the message is acknowledged and removed from the queue.
- If the **Activation condition** is not met and **Consume unmatched events** is cleared, the message is rejected without re-queuing. If you configured a dead-letter queue, RabbitMQ moves the message there.
- If the connector execution fails due to an unexpected error, for example when Zeebe is unavailable, the message is rejected and re-queued.

<ErrorHandling />
