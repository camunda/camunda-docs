---
id: rabbitmq-outbound
title: RabbitMQ outbound connector
sidebar_label: RabbitMQ outbound
description: Send messages to RabbitMQ from your BPMN process using the RabbitMQ outbound connector.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the RabbitMQ outbound connector to publish messages to an exchange in [RabbitMQ](https://www.rabbitmq.com/) from your BPMN process.

## About this connector

The **RabbitMQ outbound connector** publishes a message to a RabbitMQ exchange with a routing key, and returns a `success` status when RabbitMQ accepts the message. You can set the message body and, optionally, the message properties.

To start or continue a process when a message arrives in a queue, use the [RabbitMQ inbound connector](./rabbitmq-inbound.md).

## Prerequisites

To use the **RabbitMQ outbound connector**, you need a RabbitMQ server and a user with permission to publish to the exchange. Learn more about [RabbitMQ credentials](https://www.rabbitmq.com/passwords.html) and the [access control specification](https://www.rabbitmq.com/access-control.html).

:::note
Use secrets to avoid exposing your RabbitMQ credentials as plain text. See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

:::note
Enter the correct routing key. If the exchange exists but no queue is bound with a matching routing key, RabbitMQ drops the message silently, and the connector can't report an error.
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

| Property              | Type          | Required                                             | Description                                                                                                                                                                                                                                                                                                                                               | Example                                                  |
| :-------------------- | :------------ | :--------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------- |
| Connection credential | Configuration | No                                                   | Select a saved RabbitMQ credential instead of entering the connection details on each element. A RabbitMQ credential can hold a URI, or a username, password, virtual host, host name, and port. When you select a credential, the other connection fields are hidden. Learn more about [credentials](/components/hub/organization/credentials/index.md). |                                                          |
| Connection type       | Dropdown      | Yes, if no **Connection credential** is set          | How to connect to RabbitMQ: **URI** or **Username/Password**. The default is **URI**.                                                                                                                                                                                                                                                                     |                                                          |
| URI                   | String        | Yes, if **Connection type** is **URI**               | The RabbitMQ URI. Enter an `amqp://` or `amqps://` URI, or reference a secret containing the URI. If you specify a port, use a number. Learn more about the [RabbitMQ URI specification](https://www.rabbitmq.com/uri-spec.html).                                                                                                                         | `amqps://user:password@rabbitmq.example.com:5671/orders` |
| Username              | String        | Yes, if **Connection type** is **Username/Password** | The username of the RabbitMQ user.                                                                                                                                                                                                                                                                                                                        |                                                          |
| Password              | String        | Yes, if **Connection type** is **Username/Password** | The password of the RabbitMQ user.                                                                                                                                                                                                                                                                                                                        | `{{secrets.RABBITMQ_PASSWORD}}`                          |

### Routing {#routing-data}

| Property     | Type   | Required                                                                                     | Description                                                                                                                                                                                                     | Example |
| :----------- | :----- | :------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Exchange     | String | Yes                                                                                          | The name of the exchange to publish the message to. Learn more about [exchanges, routing keys, and bindings](https://www.cloudamqp.com/blog/part4-rabbitmq-for-beginners-exchanges-routing-keys-bindings.html). |         |
| Routing key  | String | Yes                                                                                          | The routing key of the message.                                                                                                                                                                                 |         |
| Virtual host | String | Yes, if **Connection type** is **Username/Password** and no **Connection credential** is set | The [virtual host](https://www.rabbitmq.com/vhosts.html) to connect to.                                                                                                                                         |         |
| Host name    | String | Yes, if **Connection type** is **Username/Password** and no **Connection credential** is set | The host name of the RabbitMQ server. Learn more about [networking, host, and port configuration](https://www.rabbitmq.com/networking.html).                                                                    |         |
| Port         | String | Yes, if **Connection type** is **Username/Password** and no **Connection credential** is set | The port of the RabbitMQ server.                                                                                                                                                                                |         |

## Operations

### Publish message

Publish a message to a RabbitMQ exchange.

#### Input parameters

| Property   | Type | Required | Description                                                                                                                                                                            | Example                                                    |
| :--------- | :--- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------- |
| Message    | Text | Yes      | The message payload, as text or JSON.                                                                                                                                                  | `= {"myMessageKey":"Hello Camunda Team"}`                  |
| Properties | Text | No       | The [message properties](https://www.rabbitmq.com/publishers.html#message-properties), as JSON or a [FEEL](/components/modeler/feel/what-is-feel.md) expression. The default is `={}`. | `= {"contentEncoding":"UTF-8","contentType":"text/plain"}` |

#### Output

The connector returns a `statusResult` field with the value `success`.

```json
{
  "statusResult": "success"
}
```

To use the status in your process, map it with a **Result expression**, for example:

```
= {
  "myResultVariable": response.statusResult
}
```

### Publish errors

The connector waits up to 30 seconds for RabbitMQ to confirm the message. It fails with the error code `RABBITMQ_PUBLISH_FAILED` if RabbitMQ rejects the message, closes the channel (for example, because the exchange does not exist), or does not confirm in time. Use an [error expression](/components/connectors/use-connectors/index.md#bpmn-errors) to handle it.

<ErrorHandling />
