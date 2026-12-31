---
id: application-configs
sidebar_label: Components
title: Configure Helm chart components
description: "Learn how to configure individual Camunda components in Helm charts."
---

This page explains how to configure Camunda components in Helm charts. You can define options in `values.yaml` and provide custom files for additional configuration.

## Prerequisites

- A deployed Camunda Helm chart release.
- Access to the `values.yaml` file.
- Basic understanding of Spring Boot configuration (`application.yaml` or `application.properties`).

## Configuration

### Parameters

| Key                                  | Type   | Description                                                                                                             |
| ------------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------- |
| `<componentName>.configuration`      | string | Full application configuration content (for example, the contents of `application.yaml`).                               |
| `<componentName>.extraConfiguration` | map    | Additional configuration files. Keys are filenames, values are file contents. Mounted into the container at `./config`. |

### Configuration options

Two Helm values are available for component configuration:

- `<componentName>.configuration`
- `<componentName>.extraConfiguration`

:::note
In Camunda 8.8, Zeebe, Operate, and Tasklist are merged into the **Orchestration Cluster**. The Helm key for all three components is `orchestration`, replacing the former `zeebe`, `operate`, and `tasklist` keys.
:::

#### componentName.configuration

Use `<componentName>.configuration` to define an application configuration file directly in `values.yaml`.

For example, to configure the Orchestration Cluster's Elasticsearch connection:

```yaml
orchestration:
  configuration: |-
    camunda.operate:
      # ELS instance to store Operate data
      elasticsearch:
        # Cluster name
        clusterName: elasticsearch
        # Host
        host: <your-release-name>-elasticsearch
        # Transport port
        port: 9200
        numberOfShards: 3
      # ELS instance to export Zeebe data to
      zeebeElasticsearch:
        # Cluster name
        clusterName: elasticsearch
        # Host
        host: <your-release-name>-elasticsearch
        # Transport port
        port: 9200
        # Index prefix, configured in Zeebe Elasticsearch exporter
        prefix: zeebe-record
    #Spring Boot Actuator endpoints to be exposed
    management.endpoints.web.exposure.include: health,info,conditions,configprops,prometheus,loggers,usage-metrics,backups
```

#### componentName.extraConfiguration

Use `<componentName>.extraConfiguration` to provide additional configuration files.
Each key is the filename, and each value is the file content. A common use case is providing a custom `log4j2.xml` file. When the Helm chart processes this option, it mounts the file under the `./config` directory:

```xml
orchestration:
  extraConfiguration:
    log4j2.xml: |-
      <?xml version="1.0" encoding="UTF-8"?>
      <Configuration status="WARN" monitorInterval="30">
        <Properties>
          <Property name="LOG_PATTERN">%clr{%d{yyyy-MM-dd HH:mm:ss.SSS}}{faint} %clr{%5p} %clr{${sys:PID}}{magenta} %clr{---}{faint} %clr{[%15.15t]}{faint} %clr{%-40.40c{1.}}{cyan} %clr{:}{faint} %m%n%xwEx</Property>
          <Property name="log.stackdriver.serviceName">${env:ZEEBE_LOG_STACKDRIVER_SERVICENAME:-orchestration}</Property>
          <Property name="log.stackdriver.serviceVersion">${env:ZEEBE_LOG_STACKDRIVER_SERVICEVERSION:-}</Property>
        </Properties>
        <Appenders>
          <Console name="Console" target="SYSTEM_OUT" follow="true">
            <PatternLayout pattern="${LOG_PATTERN}"/>
          </Console>
          <Console name="Stackdriver" target="SYSTEM_OUT" follow="true">
            <StackdriverLayout serviceName="${log.stackdriver.serviceName}"
              serviceVersion="${log.stackdriver.serviceVersion}" />
          </Console>
        </Appenders>
        <Loggers>
          <Logger name="io.camunda" level="debug" />
          <Root level="debug">
            <AppenderRef ref="${env:CAMUNDA_LOG_APPENDER:-Console}"/>
          </Root>
        </Loggers>
      </Configuration>
```

### Default properties

The `helm template` command generates the application's default configuration. Keep the original `values.yaml` unchanged and maintain a separate file with your custom settings. For details, see [Creating your own values files](/self-managed/deployment/helm/chart-parameters.md#creating-your-own-values-files). To generate the default configuration, replace `<your-release-name>` with your release name and run:

```bash
helm template <your-release-name> \
    -f values.yaml \
    camunda/camunda-platform \
    --show-only templates/orchestration/configmap-unified.yaml
```

The `--show-only` flag prints the `configmap`. Copy the `application.yml` content and place it under the appropriate `<component>.configuration` key in `values.yaml`.

## Practical example: migrating from environment variables to a configuration file

This example shows how to convert a Zeebe backup configuration from environment variables to the `application.yaml` file format.

### Step 1: Review the existing environment variable configuration

To configure Zeebe backups, earlier charts required environment variables:

```yaml
orchestration:
  clusterSize: "1"
  partitionCount: "1"
  replicationFactor: "1"
  env:
    - name: CAMUNDA_DATA_BACKUP_S3_BUCKETNAME
      value: zeebebackuptest
    - name: CAMUNDA_DATA_BACKUP_S3_REGION
      value: us-east-1
    - name: CAMUNDA_DATA_BACKUP_STORE
      value: S3
    - name: CAMUNDA_DATA_BACKUP_S3_ENDPOINT
      value: http://loki-minio.monitoring.svc.cluster.local:9000
    - name: CAMUNDA_DATA_BACKUP_S3_ACCESSKEY
      value: supersecretaccesskey
    - name: CAMUNDA_DATA_BACKUP_S3_SECRETKEY
      value: supersecretkey
    - name: CAMUNDA_DATA_BACKUP_S3_APICALLTIMEOUT
      value: PT180S
    - name: CAMUNDA_DATA_BACKUP_S3_BASEPATH
      value: zeebebackup
```

### Step 2: Generate the default configuration file

Replace `<your-release-name>` with your release name, then run the following command to render the default configuration file and fill in Helm values:

```bash
helm template <your-release-name> \
    -f values.yaml \
    camunda/camunda-platform \
    --show-only templates/orchestration/configmap-unified.yaml
```

The output includes an `application.yaml` section similar to the following excerpt:

```yaml
camunda:
  cluster:
    node-id: "${VALUES_ORCHESTRATION_NODE_ID:}"
    size: "1"
    replication-factor: "1"
    partition-count: "1"
  data:
    snapshot-period: "5m"
    primary-storage:
      disk:
        free-space:
          processing: "2GB"
          replication: "1GB"
    secondary-storage:
      autoconfigure-camunda-exporter: true
      type: "elasticsearch"
      elasticsearch:
        url: "http://my-release-elasticsearch:9200"
        cluster-name: "elasticsearch"
        username: ""
        password: "${VALUES_ELASTICSEARCH_PASSWORD:}"
        index-prefix: ""
```

### Step 3: Map environment variables to configuration properties

For each environment variable, find the corresponding property in the [Zeebe configuration](/self-managed/components/orchestration-cluster/zeebe/configuration/broker.md).

For example, the environment variable `CAMUNDA_DATA_BACKUP_S3_BUCKETNAME` maps to the property `camunda.data.backup.s3.bucket-name`, documented under [Zeebe S3 Backup](/self-managed/components/orchestration-cluster/zeebe/configuration/broker.md#camundadatabackups3).

Environment variable names from 8.7 and earlier, such as `ZEEBE_BROKER_*`, are covered in [Property changes in Camunda 8.8](/self-managed/components/orchestration-cluster/core-settings/configuration/configuration-mapping.md).

Add the property to the configuration file. Add the `backup` section under `camunda.data`:

```yaml
camunda:
  cluster:
    node-id: "${VALUES_ORCHESTRATION_NODE_ID:}"
    size: "1"
    replication-factor: "1"
    partition-count: "1"
  data:
    backup:
      s3:
        bucket-name: "zeebebackuptest"
    snapshot-period: "5m"
    primary-storage:
      disk:
        free-space:
          processing: "2GB"
          replication: "1GB"
    secondary-storage:
      autoconfigure-camunda-exporter: true
      type: "elasticsearch"
      elasticsearch:
        url: "http://my-release-elasticsearch:9200"
        cluster-name: "elasticsearch"
        username: ""
        password: "${VALUES_ELASTICSEARCH_PASSWORD:}"
        index-prefix: ""
```

### Step 4: Repeat for all environment variables

Follow the same process for each environment variable. The resulting configuration looks like this:

```yaml
camunda:
  cluster:
    node-id: "${VALUES_ORCHESTRATION_NODE_ID:}"
    size: "1"
    replication-factor: "1"
    partition-count: "1"
  data:
    backup:
      store: "S3"
      s3:
        bucket-name: "zeebebackuptest"
        region: "us-east-1"
        endpoint: "http://loki-minio.monitoring.svc.cluster.local:9000"
        access-key: "supersecretaccesskey"
        secret-key: "supersecretkey"
        api-call-timeout: "PT180S"
        base-path: "zeebebackup"
    snapshot-period: "5m"
    primary-storage:
      disk:
        free-space:
          processing: "2GB"
          replication: "1GB"
    secondary-storage:
      autoconfigure-camunda-exporter: true
      type: "elasticsearch"
      elasticsearch:
        url: "http://my-release-elasticsearch:9200"
        cluster-name: "elasticsearch"
        username: ""
        password: "${VALUES_ELASTICSEARCH_PASSWORD:}"
        index-prefix: ""
```

### Step 5: Add the configuration to `values.yaml`

Finally, place the updated configuration under `orchestration.configuration` in `values.yaml`. This replaces the entire default application configuration, so keep the remaining content of the rendered file from step 2:

```yaml
orchestration:
  configuration: |-
    # Keep the remaining content of the rendered application.yaml here.
    camunda:
      cluster:
        node-id: "${VALUES_ORCHESTRATION_NODE_ID:}"
        size: "1"
        replication-factor: "1"
        partition-count: "1"
      data:
        backup:
          store: "S3"
          s3:
            bucket-name: "zeebebackuptest"
            region: "us-east-1"
            endpoint: "http://loki-minio.monitoring.svc.cluster.local:9000"
            access-key: "supersecretaccesskey"
            secret-key: "supersecretkey"
            api-call-timeout: "PT180S"
            base-path: "zeebebackup"
        snapshot-period: "5m"
        primary-storage:
          disk:
            free-space:
              processing: "2GB"
              replication: "1GB"
        secondary-storage:
          autoconfigure-camunda-exporter: true
          type: "elasticsearch"
          elasticsearch:
            url: "http://my-release-elasticsearch:9200"
            cluster-name: "elasticsearch"
            username: ""
            password: "${VALUES_ELASTICSEARCH_PASSWORD:}"
            index-prefix: ""
```

## Connectors configuration

:::info
Connectors are **enabled by default** in Camunda 8.8. This section covers configuration options for Connectors, including how to disable them if needed.
:::

The Connector runtime is enabled by default. To use connectors, install connector element templates. For details, see [Manage connector templates in Web Modeler](/components/connectors/manage-connector-templates.md) or [Configuring templates in Desktop Modeler](/components/modeler/desktop-modeler/element-templates/configuring-templates.md).

For the full list of options, see the [Connectors Helm values](https://artifacthub.io/packages/helm/camunda/camunda-platform#connectors-parameters).

### Disable Connectors

To disable Connectors, set `connectors.enabled: false` when deploying the Helm chart:

```yaml
connectors:
  enabled: false
```

### Polling authentication mode

Connectors use the [Operate API](/apis-tools/operate-api/overview.md) to fetch process definitions that contain inbound connectors. Depending on your Camunda architecture, choose one of the following values for the `inbound.mode` parameter:

- `disabled` — Polling from Operate is disabled. The connector runtime supports only outbound interactions, such as HTTP REST calls.
- `credentials` — The connector runtime authenticates to the Operate API with basic HTTP authentication.
- `oauth` — _(Recommended, and enabled by default)_ The connector runtime authenticates to the Operate API with OAuth 2.0. Camunda uses Keycloak as the default OAuth provider.

## Troubleshooting

### Conflicting options

If both an environment variable and a configuration file define the same option, the environment variable takes precedence.

Example:

```yaml
orchestration:
  env:
    - name: CAMUNDA_DATA_BACKUP_S3_BUCKETNAME
      value: "zeebetest1"

  configuration: |
    camunda:
      data:
        backup:
          s3:
            bucket-name: "zeebeOtherBucketName"
    ...
```

Here, the bucket name is set twice. The environment variable `zeebetest1` overrides `zeebeOtherBucketName` from the configuration file. See [Spring externalized configuration](https://docs.spring.io/spring-boot/reference/features/external-config.html) for precedence details.

### Limitations

`configuration` is written as a full file replacement. It is not merged with defaults from the chart or container image.

- During upgrades, the component may fail to start until your custom file matches any new required schema.
- Multiline values must use a YAML block scalar (`|` or `|-`) to avoid Helm/YAML parse issues.
- If the same setting is defined in both `env` and `configuration`, `env` takes precedence at runtime.

## Component-specific notes

Some components deviate from the standard `application.yaml`/`log4j2.xml` behavior.

### Optimize

Optimize does not use Spring Boot's `application.yaml`. It reads `environment-config.yaml`. Setting `optimize.configuration` writes the provided content to `environment-config.yaml` inside the container.

```yaml
optimize:
  configuration: |-
    # Contents go into environment-config.yaml, not application.yaml
    container:
      host: 0.0.0.0
      ports:
        http: 8090
    es:
      connection:
        nodes:
          - host: <your-release-name>-elasticsearch
            httpPort: 9200
```

In Camunda **8.8 and earlier**, Optimize does **not** load additional configuration files. The Helm chart renders `optimize.extraConfiguration` entries as separate files and imports them into the **Spring** environment, but Optimize's configuration loader does **not** consume these files.

As a result, `optimize.extraConfiguration` affects Spring and Identity behavior, but you **cannot use it to set Optimize-native options** in these versions. To change Optimize configuration, override `environment-config.yaml` directly by using `optimize.configuration` or by editing the Optimize ConfigMap.

```yaml
optimize:
  extraConfiguration:
    environment-logback.xml: |-
      <configuration>
        ...
      </configuration>
```

:::note
Starting with Camunda 8.9, Optimize can load additional configuration files referenced through Spring's `spring.config.import` and `spring.config.location` properties. This means you can use `optimize.extraConfiguration` for Optimize-native settings. For details, see the [8.9 documentation](/versioned_docs/version-8.9/self-managed/deployment/helm/configure/application-configs.md#custom-configuration-loading).
:::

For the full list of Optimize configuration options, see [Optimize system configuration](/self-managed/components/optimize/configuration/system-configuration.md).

### Console

Console does not support `extraConfiguration`. Use `console.overrideConfiguration`, which merges into the generated Console configuration (or into configuration supplied via `console.configuration`). Use it for Console-specific properties such as `customerId`, cluster `tags`, and `custom-properties`:

```yaml
console:
  overrideConfiguration: |-
    customerId: "<your-customer-id>"
    clusters:
      - uuid: "<cluster-uuid>"
        name: "<cluster-name>"
        tags:
          - "<tag>"
```

For the full list of Console configuration options, see [Console configuration](/self-managed/components/console/configuration/configuration.md).

## References

For more details on where to find configuration options for specific components, see the following pages:

- [Zeebe Broker](/self-managed/components/orchestration-cluster/zeebe/configuration/broker.md)
- [Zeebe Gateway](/self-managed/components/orchestration-cluster/zeebe/configuration/gateway.md)
- [Operate](/self-managed/components/orchestration-cluster/operate/operate-configuration.md)
- [Tasklist](/self-managed/components/orchestration-cluster/tasklist/tasklist-configuration.md)
- [Web Modeler](/self-managed/components/modeler/web-modeler/configuration/configuration.md)
- [Console](/self-managed/components/console/configuration/configuration.md)
- [Connectors](/self-managed/components/connectors/connectors-configuration.md)
- [Identity](/self-managed/components/management-identity/miscellaneous/configuration-variables.md)
- [Optimize](/self-managed/components/optimize/configuration/system-configuration.md)
