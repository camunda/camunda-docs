---
id: kafka-outbound
title: Kafka outbound connector
sidebar_label: Kafka outbound
description: Produce messages to Apache Kafka topics from your BPMN process.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'
import KafkaAvroUnions from '../../../components/react-components/\_kafka-avro-unions.md'

Use the Kafka outbound connector to produce messages to a topic in [Apache Kafka](https://kafka.apache.org/) from your BPMN process.

## About this connector

The **Kafka outbound connector**, also called the Kafka producer connector, publishes a message to a Kafka topic and returns the metadata of the record that Kafka acknowledged. You can send messages without a schema, with an inline Avro schema, or with a schema from a Confluent Schema Registry.

To start or continue a process when a message arrives on a topic, use the [Kafka inbound connector](./kafka-inbound.md).

## Prerequisites

To use the **Kafka outbound connector**, you need a Kafka instance with a configured bootstrap server.

:::note
Use secrets to avoid exposing your sensitive data as plain text. See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<OutboundConnectorBasics />

## Reuse a Kafka connection

Use a **Kafka Connection** credential to share broker and authentication settings between Kafka outbound and Kafka inbound connectors.

Reusable credentials require Camunda 8.10 or later and a Kafka element template with the optional **Connection credential** chooser in the **Connection** section. Select the same credential on outbound tasks and inbound events, or leave **Connection credential** empty to keep configuring brokers and authentication inline in the **Connection** section. Learn more about [credentials](/components/hub/organization/credentials/index.md).

A Kafka Connection credential stores these required fields:

| Field              | Description                                                                        |
| ------------------ | ---------------------------------------------------------------------------------- |
| `bootstrapServers` | Bootstrap server addresses, separated by commas when you use more than one server. |
| `username`         | Kafka username. For a secret reference, use `camunda.secrets.MY_KAFKA_USERNAME`.   |
| `password`         | Kafka password. For a secret reference, use `camunda.secrets.MY_KAFKA_PASSWORD`.   |

Create referenced secrets before using the credential. Inside a credential, use `camunda.secrets.NAME`, not the legacy `{{secrets.NAME}}` syntax. Legacy secret references remain supported in inline connector fields.

Selecting a credential binds the whole object to `kafkaConnectionConfiguration` using `=camunda.vars.env.<name>`, where `<name>` is the credential's cluster variable name. The credential supplies authentication using `SASL_SSL` with the `PLAIN` mechanism, so the connector runtime must trust the TLS certificates of your Kafka brokers. Keep custom authentication configured inline.

The selected credential replaces inline broker and authentication settings. An invalid credential fails execution or consumer activation; the connector doesn't fall back to inline values. Topic, consumer group, offsets, schema settings, and message configuration remain local to each task or event.

:::warning
**Additional properties** still overrides the final connection and security properties, including `bootstrap.servers`. Selecting a credential doesn't restrict the destination or prevent these overrides.
:::

### Test a Kafka connection

**Test connection** performs a read-only Kafka metadata probe to check connectivity and authentication, using the connector runtime's trust configuration. It uses bounded timeouts and reports a failure if the connection can't be established.

The result applies only to the stored credential, not to **Additional properties** overrides configured on a task or event.

The test doesn't publish or consume messages, join a consumer group, or change offsets. Success doesn't verify topic, consumer group, publishing, or consumption permissions.

Updating a credential follows the existing consumer activation and reload lifecycle. Don't rely on credential edits automatically rotating the connection of an already-running consumer.

## Configuration

### Connection

| Property              | Type          | Required    | Description                                                                                                                                                                    | Example                         |
| :-------------------- | :------------ | :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------ |
| Connection credential | Configuration | No          | Select a reusable Kafka connection credential, or configure the connection in the fields below. See [reuse a Kafka connection](#reuse-a-kafka-connection).                     |                                 |
| Username              | String        | No          | The Kafka username. The user must have permission to produce messages to the topic. Shown when no **Connection credential** is selected.                                       | `{{secrets.MY_KAFKA_USERNAME}}` |
| Password              | String        | No          | The Kafka password. Shown when no **Connection credential** is selected. See [authentication](#what-mechanism-is-used-to-authenticate-against-kafka).                          | `{{secrets.MY_KAFKA_PASSWORD}}` |
| Bootstrap servers     | String        | Conditional | The bootstrap server or servers of your Kafka instance. Use comma-separated values if you need more than one server. Required if you don't select a **Connection credential**. |                                 |

### Kafka

| Property              | Type   | Required | Description                                                                                                                                                                                                                                                                     | Example |
| :-------------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------ |
| Topic                 | String | Yes      | The name of the topic to publish the message to.                                                                                                                                                                                                                                |         |
| Additional properties | String | No       | Additional Kafka producer properties as a FEEL map. These override the generated properties, including the brokers and authentication from a connection credential. See [set or override additional client properties](#how-do-i-set-or-override-additional-client-properties). |         |

### Schema

| Property            | Type     | Required                                                     | Description                                                                                                                                                                                         | Example |
| :------------------ | :------- | :----------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Schema strategy     | Dropdown | Yes                                                          | How the message value is serialized: **No schema**, **Avro Inline schema**, or **Confluent Schema registry**. The default is **No schema**. See [schema strategies](#schema-strategies).            |         |
| Schema              | Text     | Yes, if **Schema strategy** is **Avro Inline schema**        | The Avro schema of the message value.                                                                                                                                                               |         |
| Schema type         | Dropdown | Yes, if **Schema strategy** is **Confluent Schema registry** | The format used to serialize the message value: **JSON** or **Avro**. The default is **Avro**.                                                                                                      |         |
| Schema registry URL | String   | Yes, if **Schema strategy** is **Confluent Schema registry** | The URL of the schema registry.                                                                                                                                                                     |         |
| Schema source       | Dropdown | Yes, if **Schema strategy** is **Confluent Schema registry** | Where the connector gets the schema from: **Inline schema** or **From registry**. The default is **Inline schema**. Available from 8.11. See [schema source](#schema-source).                       |         |
| Schema              | Text     | Yes, if **Schema source** is **Inline schema**               | The schema of the message value, as JSON or Avro. The connector registers it in the schema registry if it is not available there yet. Available from 8.11.                                          |         |
| Subject             | String   | No                                                           | The registry subject of the schema, if **Schema source** is **From registry**. The default is `<topic>-value`. Available from 8.11.                                                                 |         |
| Schema version      | Number   | No                                                           | The version of the schema in the subject, if **Schema source** is **From registry**. Leave it empty to use the latest version. It is ignored if you set a **Schema ID**. Available from 8.11.       |         |
| Schema ID           | Number   | No                                                           | The global registry ID of the schema, if **Schema source** is **From registry**. The schema must be registered under the subject. It takes precedence over **Schema version**. Available from 8.11. |         |

#### Schema source

When **Schema source** is **Inline schema**, the connector uses the schema you enter and registers it in the schema registry if it is not available there yet.

When **Schema source** is **From registry**, the connector uses the schema that is already registered in the schema registry and registers nothing. The task fails if the schema does not exist. Use **From registry** if your schema is a union of records. The connector takes the record type from the type name if the message value is wrapped in it, for example `{"my.namespace.CreateTask": {...}}`. Otherwise, it infers the record type from the fields.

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
- Provide the **Schema registry URL** and the **Schema type** in the **Schema** section, and the schema as described in [schema source](#schema-source).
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

### Avro unions

This section describes how the Kafka outbound connector handles Avro unions. For changes compared to earlier versions, see the [8.11 release announcements](/reference/announcements-release-notes/8110/8110-announcements.md#kafka-producer-avro-union-record-selection).

<KafkaAvroUnions />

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

- Schema registry properties (only if **Schema source** is **From registry**, available from 8.11):

  ```
  auto.register.schemas=false
  use.latest.version=false
  use.schema.id=<resolved schema ID>
  value.subject.name.strategy=<fixed subject name strategy>
  ```

  The connector also sets the subject of the resolved schema as the fixed subject. These properties take precedence over **Additional properties**.

To learn more about supported producer configurations, see the [official Kafka documentation](https://kafka.apache.org/41/configuration/producer-configs/).

### What is the precedence of client properties loading?

Properties loading consists of three steps. If **Schema source** is **From registry**, the connector then sets the schema registry properties, which take precedence over **Additional properties**.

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

<ErrorHandling />

## Further resources

- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
