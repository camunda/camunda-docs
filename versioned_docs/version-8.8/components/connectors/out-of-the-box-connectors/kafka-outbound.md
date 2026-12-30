---
id: kafka-outbound
title: Kafka outbound connector
sidebar_label: Kafka outbound
description: Produce messages to Apache Kafka topics from your BPMN process.
---

Use the Kafka outbound connector to produce messages to a topic in [Apache Kafka](https://kafka.apache.org/) from your BPMN process.

## About this connector

The **Kafka outbound connector**, also called the Kafka producer connector, publishes a message to a Kafka topic and returns the metadata of the record that Kafka acknowledged. You can send messages without a schema, with an inline Avro schema, or with a schema from a Confluent Schema Registry.

To start or continue a process when a message arrives on a topic, use the [Kafka inbound connector](./kafka-inbound.md).

## Prerequisites

To use the **Kafka outbound connector**, you need a Kafka instance with a configured bootstrap server.

:::note
Use secrets to avoid exposing your sensitive data as plain text. See [managing secrets](/components/console/manage-clusters/manage-secrets.md).
:::

## Create a Kafka outbound connector task

import ConnectorTask from '../../../components/react-components/connector-task.md'

<ConnectorTask/>

## Configuration

### Authentication

| Property | Type   | Required | Description                                                                                      | Example                         |
| :------- | :----- | :------- | :----------------------------------------------------------------------------------------------- | :------------------------------ |
| Username | String | No       | The Kafka username. The user must have permission to produce messages to the topic.              | `{{secrets.MY_KAFKA_USERNAME}}` |
| Password | String | No       | The Kafka password. See [authentication](#what-mechanism-is-used-to-authenticate-against-kafka). | `{{secrets.MY_KAFKA_PASSWORD}}` |

### Kafka

| Property              | Type   | Required | Description                                                                                                                                                                                              | Example |
| :-------------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Bootstrap servers     | String | Yes      | The bootstrap server or servers of your Kafka instance. Use comma-separated values if you need more than one server.                                                                                     |         |
| Topic                 | String | Yes      | The name of the topic to publish the message to.                                                                                                                                                         |         |
| Additional properties | String | No       | Additional Kafka producer properties as a FEEL map. These override the generated properties. See [set or override additional client properties](#how-do-i-set-or-override-additional-client-properties). |         |

### Schema

| Property            | Type     | Required                                                     | Description                                                                                                                                                                              | Example |
| :------------------ | :------- | :----------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Schema strategy     | Dropdown | Yes                                                          | How the message value is serialized: **No schema**, **Avro Inline schema**, or **Confluent Schema registry**. The default is **No schema**. See [schema strategies](#schema-strategies). |         |
| Schema              | Text     | Yes, if **Schema strategy** is **Avro Inline schema**        | The Avro schema of the message value.                                                                                                                                                    |         |
| Schema type         | Dropdown | Yes, if **Schema strategy** is **Confluent Schema registry** | The format used to serialize the message value: **JSON** or **Avro**. The default is **Avro**.                                                                                           |         |
| Schema registry URL | String   | Yes, if **Schema strategy** is **Confluent Schema registry** | The URL of the schema registry.                                                                                                                                                          |         |
| Schema              | Text     | Yes, if **Schema strategy** is **Confluent Schema registry** | The schema of the message value, as JSON or Avro.                                                                                                                                        |         |

## Operations

### Publish message

Publish a message to a Kafka topic.

#### Input parameters

| Property | Type   | Required | Description                                                                                   | Example |
| :------- | :----- | :------- | :-------------------------------------------------------------------------------------------- | :------ |
| Key      | String | No       | The key of the Kafka message.                                                                 |         |
| Value    | String | Yes      | The value of the Kafka message.                                                               |         |
| Headers  | String | No       | The Kafka message headers as a FEEL map. Only `UTF-8` strings are supported as header values. |         |

#### Output

The connector returns the metadata of the record that Kafka acknowledged. The following fields are available in the `response` variable:

| Field       | Description                  |
| :---------- | :--------------------------- |
| `timestamp` | The timestamp of the message |
| `offset`    | The message offset           |
| `partition` | The message partition        |
| `topic`     | The topic name               |

Use **Result variable** to store the response in a process variable, or **Result expression** to map fields from the response into process variables. For example, to store the time Kafka acknowledged the message:

```
= {
  "messageAcknowledgedAt": response.timestamp
}
```

Learn more about the fields in the [Kafka documentation](https://kafka.apache.org/41/getting-started/introduction/).

## Schema strategies

The connector supports different schema strategies, offering a compact, fast, and binary data exchange format for Kafka messages.

When you use a schema strategy, the connector serializes each message according to a schema written in JSON format. The schema defines the Kafka message structure, ensures the data conforms to a predefined format, and enables schema evolution strategies.

### No schema

Select **No schema** to send messages without a schema. This option is suitable for simple messages that do not require a schema.

### Avro inline schema

Select **Avro Inline schema** to send messages with an Avro schema.

- This option is suitable for messages that require a schema and that are not (or do not need to be) registered in a schema registry.
- Enter the Avro schema that defines the message structure into the **Schema** field in the **Schema** section.

Learn more about [inline Avro serialization](https://docs.confluent.io/platform/current/schema-registry/fundamentals/serdes-develop/serdes-avro.html) and the [Apache Avro documentation](https://avro.apache.org/docs/).

### Confluent Schema registry

Select **Confluent Schema registry** to send messages with a schema registered in a schema registry.

- This option is suitable for messages that require a schema and that are registered in a [schema registry](https://docs.confluent.io/platform/current/schema-registry/index.html). Avro and JSON schemas are supported.
- Provide the **Schema registry URL**, the **Schema type**, and the schema itself in the **Schema** section.
- Provide the credentials for the schema registry, if required. See the [Schema Registry documentation](https://docs.confluent.io/platform/current/schema-registry/sr-client-configs.html#basic-auth-credentials-source) for more information.

The connector supports only the [Confluent Schema Registry](https://docs.confluent.io/platform/current/schema-registry/index.html). Other schema registry implementations are not supported.

### Example Avro schema and data

The following Avro schema describes a message with a name, an age, and a list of email addresses:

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

A matching Kafka message uses the following values:

- **Key**: `employee1`
- **Value**:

  ```json
  {
    "name": "John Doe",
    "age": 29,
    "emails": ["johndoe@example.com"]
  }
  ```

## Kafka client properties

### What mechanism is used to authenticate against Kafka?

If the fields **Username** and **Password** are not empty, by default the **Kafka outbound connector** enables the credentials-based SASL SSL authentication and sets the following properties:

```
sasl.jaas.config=org.apache.kafka.common.security.plain.PlainLoginModule   required username='<Your Username>'   password='<Your Password>';
security.protocol=SASL_SSL
sasl.mechanism=PLAIN
```

If any of the fields are not populated, you must configure your security method for your Kafka configuration. You can do this using the **Additional properties** field.

### What are the default Kafka producer client properties?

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
  key.serializer=org.apache.kafka.common.serialization.StringSerializer
  value.serializer=org.apache.kafka.common.serialization.StringSerializer
  ```

  The `value.serializer` depends on the schema strategy. With **Avro Inline schema**, the connector uses `org.apache.kafka.common.serialization.ByteArraySerializer`. With **Confluent Schema registry**, it uses `io.confluent.kafka.serializers.KafkaAvroSerializer` for Avro or `io.confluent.kafka.serializers.json.KafkaJsonSchemaSerializer` for JSON.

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
  ```

To learn more about supported producer configurations, see the [official Kafka documentation](https://kafka.apache.org/41/configuration/producer-configs/).

### What is the precedence of client properties loading?

Properties loading consists of three steps:

1. Construct client properties from the BPMN diagram: authentication, bootstrap server, message properties.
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

## Troubleshooting

To learn about general error handling in Camunda, see [BPMN errors and failing jobs](/components/connectors/use-connectors/index.md#bpmn-errors).

## Further resources

- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
