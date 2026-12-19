---
id: kafka-inbound
title: Kafka inbound connector
sidebar_label: Kafka inbound
description: Consume messages from Apache Kafka topics to start or continue a BPMN process.
---

import InboundConnectorBasics from '../../../components/react-components/\_connector-inbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the Kafka inbound connector to consume messages from a topic in [Apache Kafka](https://kafka.apache.org/) and start or continue a BPMN process.

## About this connector

The **Kafka inbound connector**, also called the Kafka consumer connector, subscribes to a Kafka topic and correlates each message it consumes to a process. You can use it with the following elements:

- Message start event
- Intermediate message catch event
- Boundary event
- Receive task

:::note
The **Kafka Start Event** connector, which uses a none start event, is deprecated. Use the message start event variant instead.
:::

To produce messages to a topic from a process, use the [Kafka outbound connector](./kafka-outbound.md).

## Prerequisites

To use the **Kafka inbound connector**, you need a Kafka instance with a configured bootstrap server.

:::note
Use secrets to avoid exposing your sensitive data as plain text. See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<InboundConnectorBasics />

## Reuse a Kafka connection

Use a **Kafka Connection** credential to share broker and authentication settings between Kafka inbound and Kafka outbound connectors. Select the credential in the **Connection credential** field of the **Connection** section. Reusable credentials require Camunda 8.10 or later. Learn more about [credentials](/components/hub/organization/credentials/index.md).

- The selected credential replaces the inline broker and authentication settings. An invalid credential fails consumer activation. The connector doesn't fall back to inline values.
- Topic, consumer group, offsets, and schema settings remain local to each event.
- **Additional properties** still overrides the final connection and security properties, including `bootstrap.servers`.
- Updating a credential follows the existing consumer activation and reload lifecycle. Don't rely on credential edits automatically rotating the connection of an already-running consumer.

See [reuse a Kafka connection](./kafka-outbound.md#reuse-a-kafka-connection) for the fields a credential stores and how to test it.

## Configuration

### Connection

| Property              | Type          | Required    | Description                                                                                                                                                                                                                                                                                                                                 | Example                         |
| :-------------------- | :------------ | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------ |
| Connection credential | Configuration | No          | Select a reusable Kafka connection credential, or configure the connection in the fields below. See [reuse a Kafka connection](#reuse-a-kafka-connection).                                                                                                                                                                                  |                                 |
| Authentication type   | Dropdown      | Conditional | How the connector authenticates: **Credentials** (username and password) or **Custom**. The default is **Credentials**. For **Custom**, configure your security method in **Additional properties**. See [authentication](#what-mechanism-is-used-to-authenticate-against-kafka). Required if you don't select a **Connection credential**. |                                 |
| Username              | String        | No          | The Kafka username, if **Authentication type** is **Credentials**. Shown when no **Connection credential** is selected.                                                                                                                                                                                                                     | `{{secrets.MY_KAFKA_USERNAME}}` |
| Password              | String        | No          | The Kafka password, if **Authentication type** is **Credentials**. Shown when no **Connection credential** is selected.                                                                                                                                                                                                                     | `{{secrets.MY_KAFKA_PASSWORD}}` |
| Bootstrap servers     | String        | Conditional | The bootstrap server or servers of your Kafka instance. Use comma-separated values if you need more than one server. Required if you don't select a **Connection credential**.                                                                                                                                                              |                                 |

### Kafka

| Property              | Type     | Required | Description                                                                                                                                                                                                                                                                                                                                                                                                                                | Example                  |
| :-------------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------- |
| Topic                 | String   | Yes      | The name of the topic to consume messages from.                                                                                                                                                                                                                                                                                                                                                                                            |                          |
| Consumer group ID     | String   | No       | The consumer group ID for this connector. Always provide an explicit, stable value that identifies the logical consumer group, for example `my-app-order-processor`. If you leave it empty, the connector generates an ID from its internal deduplication key. That ID can change across connector upgrades, including from 8.8 to 8.9. Kafka then treats the connector as a new consumer group and can replay already processed messages. | `my-app-order-processor` |
| Additional properties | String   | No       | Additional Kafka consumer properties as a FEEL map. These can override the generated properties, including the brokers and authentication from a connection credential. See [set or override additional client properties](#how-do-i-set-or-override-additional-client-properties).                                                                                                                                                        |                          |
| Offsets               | String   | No       | The offsets for the partitions, for example `10` or `=[10, 23]`. The number of offsets must match the number of partitions of the topic.                                                                                                                                                                                                                                                                                                   |                          |
| Auto offset reset     | Dropdown | Yes      | What to do when there is no initial offset in Kafka or the current offset does not exist on the server anymore: **None**, **Latest**, or **Earliest**. The default is **Latest**. Select **None** only if you specified **Offsets**.                                                                                                                                                                                                       |                          |

#### Modify an existing inbound Kafka connector

Editing the **Consumer group ID** or **Offsets** properties on an already deployed inbound Kafka connector element can cause unexpected behavior. Delete the element and create a new one instead of editing these properties in place.

- **Consumer group ID**: If you clear this field on an existing element, the connector generates a new ID from its internal deduplication key instead of reusing the previous one. Kafka then treats the connector as a new consumer group, which can cause it to replay already processed messages.
- **Offsets**: If the number of offsets you provide does not match the topic's actual partition count, activation fails with an error.

This is one example of a general pattern for inbound connectors. Learn more about [modifying an existing inbound connector element](../advanced-topics/inbound-lifecycle.md#modify-an-existing-inbound-connector-element).

### Schema

| Property            | Type     | Required                                                     | Description                                                                                                                                                                                | Example |
| :------------------ | :------- | :----------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Schema strategy     | Dropdown | Yes                                                          | How the message value is deserialized: **No schema**, **Avro Inline schema**, or **Confluent Schema registry**. The default is **No schema**. See [schema strategies](#schema-strategies). |         |
| Schema              | Text     | Yes, if **Schema strategy** is **Avro Inline schema**        | The Avro schema of the message value.                                                                                                                                                      |         |
| Schema type         | Dropdown | Yes, if **Schema strategy** is **Confluent Schema registry** | The format used to deserialize the message value: **JSON** or **Avro**. The default is **Avro**.                                                                                           |         |
| Schema registry URL | String   | Yes, if **Schema strategy** is **Confluent Schema registry** | The URL of the schema registry.                                                                                                                                                            |         |

### Activation

| Property                 | Type    | Required | Description                                                                                                                                                                                                                                                             | Example                      |
| :----------------------- | :------ | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------- |
| Activation condition     | String  | No       | A FEEL expression evaluated against the message. The connector only triggers when it evaluates to `true`. Leave it empty to trigger for all messages. Learn more about the [activation condition](/components/connectors/use-connectors/index.md#activation-condition). | `=(value.itemId = "a4f6j2")` |
| Consume unmatched events | Boolean | No       | Whether to commit the offset of messages that do not match the activation condition. See [unmatched messages](#unmatched-messages). It is selected by default.                                                                                                          |                              |

#### Unmatched messages

:::warning
The connector does not commit the offset if it cannot process a message. If **Consume unmatched events** is cleared, this includes messages that do not match the activation condition. If a message on the topic does not match the activation condition, the Kafka subscription stops.
:::

To ignore messages that do not match the activation condition and commit their offset, select **Consume unmatched events**. Learn more about [consuming unmatched events](/components/connectors/use-connectors/inbound.md#consume-unmatched-events).

| **Consume unmatched events** | Activation condition | Outcome                                                    |
| :--------------------------- | :------------------- | :--------------------------------------------------------- |
| Selected                     | Matched              | The connector is triggered, offsets are committed.         |
| Cleared                      | Matched              | The connector is triggered, offsets are committed.         |
| Selected                     | Unmatched            | The connector is not triggered, offsets are committed.     |
| Cleared                      | Unmatched            | The connector is not triggered, offsets are not committed. |

##### Upgrade from a version without the Consume unmatched events checkbox

If your inbound Kafka connector element was deployed before the **Consume unmatched events** checkbox existed, the underlying property is absent from that element and defaults to cleared. Upgrading the runtime does not change this default, so the element keeps its original behavior: it does not commit the offset when a message does not match the activation condition.

To adopt the selected behavior on an existing element, update its element template and redeploy it. Creating a new element with a current template also picks up the new default of selected.

This is one example of a general pattern for inbound connectors. Learn more about [modifying an existing inbound connector element](../advanced-topics/inbound-lifecycle.md#modify-an-existing-inbound-connector-element).

### Correlation

| Property                        | Type     | Required                                                                                                | Description                                                                                                                                                                                                                                            | Example                 |
| :------------------------------ | :------- | :------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------- |
| Subprocess correlation required | Dropdown | Yes, for message start events                                                                           | Whether correlation is required: **Correlation not required** or **Correlation required**. Select **Correlation required** for message start events in an event-based sub-process. The default is **Correlation not required**.                        |                         |
| Correlation key (process)       | String   | Yes. For message start events, only if **Subprocess correlation required** is **Correlation required**. | A FEEL expression that defines the correlation key for the subscription. Learn more about the [correlation key (process)](/components/connectors/use-connectors/index.md#correlation-key-process).                                                     | `=myCorrelationKey`     |
| Correlation key (payload)       | String   | Yes. For message start events, only if **Subprocess correlation required** is **Correlation required**. | A FEEL expression that extracts the correlation key from the incoming message. Learn more about the [correlation key (payload)](/components/connectors/use-connectors/index.md#correlation-key-payload). You can also use the message key with `=key`. | `=value.correlationKey` |
| Message ID expression           | String   | No                                                                                                      | A FEEL expression that extracts a unique identifier from the incoming message. Learn more about the [message ID expression](/components/connectors/use-connectors/index.md#message-id-expression).                                                     | `=value.transactionId`  |
| Message TTL                     | String   | No                                                                                                      | The time-to-live of the correlated message, as an ISO 8601 duration. It defines how long Zeebe buffers the message if it cannot be correlated immediately. Learn more about [message buffering](/components/concepts/messages.md#message-buffering).   | `PT1H`                  |
| Message name                    | String   | No                                                                                                      | The name of the message. By default, a random UUID is generated. Use a unique message name for each connector element in the diagram. Learn more about [message subscriptions](/components/concepts/messages.md#message-subscriptions).                |                         |

### Deduplication

| Property         | Type    | Required                       | Description                                                                                                                                                                                                                                                                            | Example |
| :--------------- | :------ | :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Manual mode      | Boolean | No                             | Customize the deduplication ID instead of using the automatic deduplication. By default, connector elements with the same subscription properties share one subscription. Learn more about [inbound connector deduplication](/components/connectors/advanced-topics/deduplication.md). |         |
| Deduplication ID | String  | Yes, if **Manual mode** is set | The custom deduplication ID. It can only contain alphanumeric characters, dashes, and underscores.                                                                                                                                                                                     |         |

## Output

The connector provides the consumed message as the response. The following fields are available in the `response` variable:

| Field      | Description                                                                                                         |
| :--------- | :------------------------------------------------------------------------------------------------------------------ |
| `key`      | The key of the message                                                                                              |
| `value`    | The value of the message                                                                                            |
| `rawValue` | The value of the message as a JSON string                                                                           |
| `headers`  | The headers of the message as a map of header names to UTF-8 string values. Only present if the message has headers |

Use **Result variable** to store the response in a process variable, or **Result expression** to map fields from the response into process variables. For example:

```
= {
  "itemId": value.itemId
}
```

If the incoming message has the value `{"correlationKey": "myValue"}`, set the correlation key as follows:

- **Correlation key (process)**: `=myCorrelationKey`, where `myCorrelationKey` is a process variable
- **Correlation key (payload)**: `=value.correlationKey`

Learn more about [variable and response mapping](/components/connectors/use-connectors/index.md#variable-and-response-mapping).

### How is the message payload deserialized?

As Kafka messages usually use JSON format, the connector first tries to deserialize the value as a `JsonElement`. If this fails, for example because of a wrong format, the connector uses the `String` representation of the original raw value. The connector always stores the original raw value as a `String` in `rawValue`.

The deserialized object structure:

```
{
  key: "String"
  rawValue: "String"
  value: {}
  headers: {}
}
```

## Schema strategies

The connector supports different schema strategies, offering a compact, fast, and binary data exchange format for Kafka messages. Learn more about [inline Avro serialization](https://docs.confluent.io/platform/current/schema-registry/fundamentals/serdes-develop/serdes-avro.html) and the [Apache Avro documentation](https://avro.apache.org/docs/).

### No schema

Select **No schema** to consume messages without a schema. This option is suitable for simple messages that don't require a schema.

### Avro inline schema

Select **Avro Inline schema** to consume messages with an Avro schema.

- This option is appropriate for messages that require a schema but are not (or do not need to be) registered in a schema registry.
- Enter the Avro schema that defines the message structure into the **Schema** field in the **Schema** section.

### Confluent Schema registry

Select **Confluent Schema registry** to consume messages with a schema registered in a schema registry.

- This option is appropriate for messages that require a schema and are registered in a [schema registry](https://docs.confluent.io/platform/current/schema-registry/index.html). Avro and JSON schemas are supported.
- Provide the **Schema registry URL** and the **Schema type** in the **Schema** section.
- Provide the credentials for the schema registry, if required. See the [Schema Registry documentation](https://docs.confluent.io/platform/current/schema-registry/sr-client-configs.html#basic-auth-credentials-source) for more details.

The connector supports only the [Confluent Schema Registry](https://docs.confluent.io/platform/current/schema-registry/index.html). Other schema registry implementations are not supported.

### Example Avro schema and data

If the expected Kafka message looks like this:

- **Key**: `employee1`
- **Value**:

  ```json
  {
    "name": "John Doe",
    "age": 29,
    "emails": ["johndoe@example.com"]
  }
  ```

The corresponding Avro schema to describe this message's structure is:

```json
{
  "doc": "Sample schema to help you get started.",
  "fields": [
    {
      "name": "name",
      "type": "string"
    },
    {
      "name": "age",
      "type": "int"
    },
    {
      "name": "emails",
      "type": {
        "items": "string",
        "type": "array"
      }
    }
  ],
  "name": "sampleRecord",
  "namespace": "com.mycorp.mynamespace",
  "type": "record"
}
```

This schema defines a structure for a record that includes a name (string), an age (integer), and emails (an array of strings), aligning with the value format of the Kafka message.

### Avro unions

The Kafka inbound connector doesn't use a schema to read messages, so Avro union handling applies to the [Kafka outbound connector](/components/connectors/out-of-the-box-connectors/kafka-outbound.md#avro-unions) only.

## Kafka client properties

### What mechanism is used to authenticate against Kafka?

If you selected **Credentials** as the **Authentication type** and the fields **Username** and **Password** are not empty, by default the **Kafka inbound connector** enables the credentials-based SASL SSL authentication and sets the following properties:

```
sasl.jaas.config=org.apache.kafka.common.security.plain.PlainLoginModule   required username='<Your Username>'   password='<Your Password>';
security.protocol=SASL_SSL
sasl.mechanism=PLAIN
```

If any of the fields are not populated, you must configure your security method for your Kafka configuration. You can do this using the **Additional properties** field.

### What are the default Kafka consumer client properties?

- Authentication properties (only if both **Username** and **Password** are not empty):

  ```
  sasl.jaas.config=org.apache.kafka.common.security.plain.PlainLoginModule   required username='<Your Username>'   password='<Your Password>';
  security.protocol=SASL_SSL
  sasl.mechanism=PLAIN
  ```

- Bootstrap server property:

  ```
  bootstrap.servers=<bootstrap server(s) from BPMN>
  ```

- Message properties:

  ```
  key.deserializer=org.apache.kafka.common.serialization.StringDeserializer
  value.deserializer=org.apache.kafka.common.serialization.StringDeserializer
  ```

  The `value.deserializer` depends on the schema strategy. With **Avro Inline schema**, the connector uses `org.apache.kafka.common.serialization.ByteArrayDeserializer`. With **Confluent Schema registry**, it uses `io.confluent.kafka.serializers.KafkaAvroDeserializer` for Avro or `io.confluent.kafka.serializers.json.KafkaJsonSchemaDeserializer` for JSON.

- Miscellaneous properties:

  ```
  session.timeout.ms=45000
  client.dns.lookup=use_all_dns_ips
  acks=all
  delivery.timeout.ms=45000
  max.block.ms=60000
  linger.ms=0
  request.timeout.ms=30000
  heartbeat.interval.ms=3000
  default.api.timeout.ms=60000
  metadata.cluster.check.enable=false
  group.id=kafka-inbound-connector-<deduplicationId>
  enable.auto.commit=false
  ```

:::warning
The `group.id` value above is auto-generated when you don't set an explicit **Consumer group ID**. This generated ID is derived from the connector's internal deduplication key and can change across connector upgrades, including from 8.8 to 8.9. When the group ID changes, Kafka treats the connector as a new consumer group, which means committed offsets are not reused and messages may be replayed. To avoid this, always set an explicit **Consumer group ID**. You can [look up existing consumer groups](https://docs.confluent.io/kafka/operations-tools/manage-consumer-groups.html#list-groups-and-view-offsets) to find the current group ID in use.
:::

To learn more about supported consumer configurations, see the [official Kafka documentation](https://kafka.apache.org/41/configuration/consumer-configs/).

### What is the precedence of client properties loading?

Properties loading consists of three steps:

1. Construct client properties from the BPMN diagram: authentication, bootstrap server, message properties. If selected, the **Connection credential** supplies authentication and bootstrap servers instead of the inline fields.
2. Load miscellaneous properties.
3. Load and **override** properties from the field **Additional properties**.

### How do I set or override additional client properties?

The following example sets a new client property `client.id` and overrides the SASL mechanism to `SCRAM SHA-256` instead of plain text:

```
= {
  "client.id":"MyDemoClientId",
  "sasl.mechanism":"SCRAM-SHA-256"
}
```

### When is the offset committed? What happens if the connector execution fails?

The following outcomes are possible:

- If the connector execution is successful and the **Activation condition** was met, the offset is committed.
- If the **Activation condition** was not met and **Consume unmatched events** is selected, the offset is committed.
- If the **Activation condition** was not met and **Consume unmatched events** is cleared, the offset is not committed.
- If the connector execution fails due to an unexpected error, for example because Zeebe is unavailable, the offset is not committed.

### What lifecycle does the Kafka inbound connector have?

The Kafka inbound connector is a long-running connector. It is activated when you deploy the process, and deactivated when you undeploy the process or overwrite it with a new version. When you deploy your diagram, the connector starts consuming messages from the specified topic.

<ErrorHandling />

## Further resources

- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
