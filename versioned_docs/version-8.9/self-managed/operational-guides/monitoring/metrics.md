---
id: metrics
sidebar_label: Metrics
title: Camunda components metrics
keywords: ["observability", "metrics", "monitoring", "monitor"]
Description: "Learn about Camunda distributed system monitoring metrics using the Micrometer library as a facade for exporting metrics."
---

For distributed system monitoring, Camunda uses the [Micrometer](https://micrometer.io/) library as a facade to export metrics to [supported implementations](https://docs.micrometer.io/micrometer/reference/implementations.html) such as Prometheus, OpenTelemetry, Datadog, and Dynatrace.

## Access metrics

You can access your metrics data using your chosen monitoring implementation. Metrics data is only stored in-memory in Camunda, so it needs to be consumed and aggregated by a monitoring system.

Monitoring typically uses either a polling (default) or pushing system.

### Polling

The system (for example, Prometheus) polls an endpoint exposed by Camunda at a regular interval.

- Each request constitutes a data point for each metric.
- When working with such systems, configure the polling interval to get information quickly but without overwhelming Camunda itself (which still has to serve this data) or having to store too much data in your monitoring system itself.
- Additionally, this means exposing the Camunda endpoint to your external monitoring system.

### Pushing

For a pushing system (for example, OpenTelemetry), Camunda is configured to asynchronously push metric updates to an external endpoint at a regular interval.

- This implies that the system is accessible to Camunda via the network, so you should ensure communication is secure.
- Similarly to the polling approach, balance how fast you are pushing (and getting updates/data points) without overwhelming your external system.

## Configuration

Configure your metrics using the built-in [Spring Boot Micrometer configuration](https://docs.spring.io/spring-boot/reference/actuator/metrics.html).

### Defaults

Camunda includes built-in support for [Prometheus](https://prometheus.io) and [OpenTelemetry](https://opentelemetry.io/). By default, the configuration only exports Prometheus metrics via [a scraping endpoint](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.export.prometheus), with OpenTelemetry disabled.

#### Prometheus

The scraping endpoint for Prometheus is located under the management context (default `:9600/actuator/prometheus`).

Configure this via the following properties:

```yaml
management:
  endpoint.prometheus.access: unrestricted
  prometheus.metrics.export.enabled: true
```

To collect metrics, you must define the new scraping endpoint for Prometheus.

Add the following scraping job:

```
- job_name: camunda
  scrape_interval: 30s
  metrics_path: /actuator/prometheus
  scheme: http
  static_configs:
  - targets:
    - localhost: 9600
```

:::warning
If you've configured your management context to use HTTPS, you must also update the `scheme` for the scraping job above. This also applies if you change the management port.
:::

:::note

The scraping interval is `30s` by default. This means you will get new data points in Prometheus every 30 seconds.

- This is a good default to minimize the storage requirements for Prometheus.
- To run alerts or auto-scaling based on the provided metrics, you can configure a shorter interval. As this results in more data
  being ingested, use at your own risk.

:::

#### OpenTelemetry Protocol

Zeebe also comes built-in with support to export metrics via OpenTelemetry (using the `micrometer-registry-otlp`).

Configure this via the following properties:

```yaml
management:
  # Disable Prometheus
  promethus.metrics.export.enabled: false
  # Configure OpenTelemetry Metrics
  otlp:
    metrics:
      export:
        # Enable OTLP
        enabled: true
        # Since metrics are pushed, you will need to configure at least one endpoint
        url: "https://otlp.example.com:4318/v1/metrics"
```

For a complete list of configuration options for OTLP, refer to the [Micrometer](https://docs.micrometer.io/micrometer/reference/implementations/otlp.html#_configuring) documentation.

:::warning
When using the OTLP exporter, check the requirements of your target endpoint, as it might require additional configuration. For example, you might need to pass a client secret and ID for authentication via the `otlp.metrics.export.headers` options, or your system might not support `cumulative` aggregation temporality and instead require `delta` (for example, Dynatrace).
:::

:::tip
A wide variety of existing monitoring systems also support ingesting OpenTelemetry data (for example, Dynatrace, Datadog, and so on). Camunda recommends using these instead of the specific Micrometer implementations.
:::

### Use a different monitoring system

To use a different monitoring system, refer to the [Spring Boot](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.export) documentation.
Zeebe only ships with built-in support for the [Prometheus](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.export.prometheus)
and [OTLP](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.export.otlp) systems.

To use a different system, you must add the required dependencies to your Zeebe installation, specifically to the distribution's `lib/` folder.

:::note
When using the container image, you must add it to the following paths, based on your image:

- `camunda/zeebe`: `/usr/local/zeebe/lib`
- `camunda/camunda`: `/usr/local/camunda/lib`
  :::

For example, to export to Datadog, download the `io.micrometer:micrometer-registry-datadog` JAR and place it in the `./lib` folder of the distribution.

Running from the root of the distribution, you can use Maven to do this for you:

```shell
mvn dependency:copy -Dartifact=io.micrometer:micrometer-registry-datadog:1.14.4 -Dtransitive=false -DoutputDirectory=./lib
```

:::note
The version must be the same as the Micrometer version used by Camunda.

- Find this information by checking the distribution artifact on [Maven Central](https://central.sonatype.com/artifact/io.camunda/camunda-zeebe/dependencies).
- Select the distribution version you are using, and filter for `micrometer` to get the expected Micrometer version.

:::

### Customize metrics

You can modify and filter the metrics exposed in Camunda via configuration.

#### Common tags

[Tags provide a convenient way of aggregating metrics over common attributes](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.customizing.common-tags). Via configuration, you can ensure that all metrics for a specific instance of Camunda share common tags.

For example, if you deployed two different clusters and wanted to differentiate them:

The first cluster could be configured as:

```yaml
management:
  metrics:
    tags:
      cluster: "foo"
```

And the second cluster configured as:

```yaml
management:
  metrics:
    tags:
      cluster: "bar"
```

#### Filtering

[You can additionally disable certain metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.customizing.per-meter-properties).
This can be useful for high cardinality metrics which you do not care for, but which may end up being expensive to store in your target system.

To filter a metric called `zeebe.foo`, you would configure the following property:

```yaml
management:
  metrics:
    enable:
      zeebe:
        foo: false
```

:::note
Filtering applies not only to direct name matches (for example, `zeebe.foo`), but as a prefix. This means any metric starting with the prefix `zeebe.foo` in the example would also be filtered out, and would not be exported.
:::

## Alerting rules with the Helm chart (experimental)

The Camunda Helm chart can create a Prometheus Operator `PrometheusRule` resource with baseline alerts for the Orchestration Cluster brokers. Install the Prometheus Operator custom resource definitions (CRDs) in your cluster before you set `prometheusRule.enabled` to `true`.

:::warning Experimental
The alerting rules are experimental. Their queries haven't been checked against a live Prometheus yet, so metric names, labels, and thresholds may change in a later release.
:::

The chart creates one `PrometheusRule` resource if the release deploys the Orchestration Cluster. The alerts select the broker pods of the release, and each alert carries a `camunda_release` label with the Helm release name.

The alerts select broker series by their `namespace` and `pod` labels. The Prometheus Operator adds these labels when it scrapes the brokers through the chart's `ServiceMonitor` resources, so also set `prometheusServiceMonitor.enabled` to `true`. If you scrape the brokers another way, for example with a static scrape configuration, add `namespace` and `pod` labels with the broker's namespace and pod name, or the alerts match no series.

| Value                    | Default            | Description                                                                                                                                                                                             |
| :----------------------- | :----------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `prometheusRule.enabled` | `false`            | If `true`, the chart creates a `PrometheusRule` resource with the alerts listed in [Alerts in the `PrometheusRule` resource](#alerts-in-the-prometheusrule-resource).                                   |
| `prometheusRule.labels`  | `release: metrics` | Labels the chart adds to the `PrometheusRule` resource. The Prometheus Operator selects `PrometheusRule` resources by label, so set labels that match the `ruleSelector` of your `Prometheus` resource. |
| `prometheusRule.alerts`  | See below          | The settings of each alert.                                                                                                                                                                             |

The following example scrapes the brokers through the `ServiceMonitor` resources and enables the alerting rules with their default settings. It replaces the default `release` label of both, so that your `Prometheus` resource selects them:

```yaml
prometheusServiceMonitor:
  enabled: true
  labels:
    release: my-prometheus
prometheusRule:
  enabled: true
  labels:
    release: my-prometheus
```

### Alerts in the `PrometheusRule` resource

The following table lists the alerts and their default settings. The values key is the key under `prometheusRule.alerts`.

| Alert                         | Values key         | Metric                                   | Default condition                                                                                                    | Default `for` | Default severity | Enabled by default |
| :---------------------------- | :----------------- | :--------------------------------------- | :------------------------------------------------------------------------------------------------------------------- | :------------ | :--------------- | :----------------- |
| `CamundaPartitionUnhealthy`   | `partitionHealth`  | `zeebe_health`                           | The value is below `1`: the partition is unhealthy (`0`) or dead (`-1`). A recovering partition (`2`) doesn't alert. | `5m`          | `critical`       | Yes                |
| `CamundaExporterNotExporting` | `exporterState`    | `zeebe_exporter_state`                   | The value isn't `0`, that is, an exporter isn't in the exporting state.                                              | `15m`         | `warning`        | Yes                |
| `CamundaExporterLagHigh`      | `exporterLag`      | `zeebe_exporting_latency_seconds_bucket` | The P99 exporting latency of a partition is above `thresholdSeconds` (default `5`).                                  | `10m`         | `warning`        | Yes                |
| `CamundaPendingIncidents`     | `pendingIncidents` | `zeebe_pending_incidents`                | The sum of pending incidents is above `threshold` (default `0`).                                                     | `30m`         | `warning`        | No                 |

`CamundaPendingIncidents` is off by default, because incidents are an application-level signal and are normal in many workloads. The default buckets of the exporting latency histogram end at 10 seconds, and a quantile never exceeds the highest finite bucket. A `thresholdSeconds` of `10` or more can't fire unless you configure larger buckets.

### Tune or turn off an alert

Each alert has its own settings under `prometheusRule.alerts.<values key>`: `enabled`, `for`, and `severity`. The `exporterLag` alert also has `thresholdSeconds`, and the `pendingIncidents` alert has `threshold`.

The following example makes the partition health alert fire after 10 minutes with severity `warning`, turns off the exporter lag alert, and turns on the pending incidents alert with a threshold of 10:

```yaml
prometheusRule:
  enabled: true
  alerts:
    partitionHealth:
      for: 10m
      severity: warning
    exporterLag:
      enabled: false
    pendingIncidents:
      enabled: true
      threshold: 10
```

## Available metrics

[Spring already exposes various metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.supported), some of which will be made available
through Camunda:

- [JVM metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.supported.jvm)
- [System metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.supported.system)
- [Application startup metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.supported.application-startup)
- [Logger metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.supported.logger)
- [Spring MVC metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html#actuator.metrics.supported.spring-mvc)

Camunda also exposes several custom metrics, most of them under the `zeebe`, `atomix`, `operate`, `tasklist`, or `optimize` prefixes.

:::note
While all nodes in a Camunda cluster expose metrics, they will expose relevant metrics based on their role. For example, brokers will expose processing related metrics,
while gateways will expose REST API relevant metrics.
:::

:::note
**Not all metrics are available at all times.** This can apply to various metrics, but is especially noticeable for **processing-related metrics**, which are recorded on events that can occur infrequently. For example, the `zeebe_incident_events_total` metric is only recorded when an incident is **created** or **resolved**.
:::

### Process processing metrics

The following metrics are related to process processing:

| Metric                                 | Description                                                                                                                                                                                                |
| :------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `zeebe_stream_processor_records_total` | The number of events processed by the stream processor. The `action` label separates processed, skipped, and written events.                                                                               |
| `zeebe_exporter_events_total`          | The number of events processed by the exporter processor. The `action` label separates exported and skipped events.                                                                                        |
| `zeebe_element_instance_events_total`  | The number of occurred process element instance events. The `action` label separates the number of activated, completed, and terminated elements. The `type` label separates different BPMN element types. |
| `zeebe_job_events_total`               | The number of job events. The `action` label separates the number of created, activated, timed out, completed, failed, and canceled jobs.                                                                  |
| `zeebe_incident_events_total`          | The number of incident events. The `action` label separates the number of created and resolved incident events.                                                                                            |
| `zeebe_pending_incidents`              | The number of currently pending incidents, that is, not resolved.                                                                                                                                          |

### Performance metrics

The following metrics are related to performance. For example, Zeebe has a backpressure mechanism to reject requests when it receives more requests than it can handle without incurring high processing latency.

Monitor backpressure and processing latency of the commands using the following metrics:

| Metric                                  | Description                                                             |
| :-------------------------------------- | :---------------------------------------------------------------------- |
| `zeebe_dropped_request_count_total`     | The number of user requests rejected by the broker due to backpressure. |
| `zeebe_backpressure_requests_limit`     | The limit for the number of inflight requests used for backpressure.    |
| `zeebe_stream_processor_latency_bucket` | The processing latency for commands and event.                          |

### Health metrics

The health of partitions in a broker can be monitored using the metric `zeebe_health`.

The Helm chart can alert on `zeebe_health`, exporter state, exporting latency, and `zeebe_pending_incidents`. See [alerting rules with the Helm chart](#alerting-rules-with-the-helm-chart-experimental).

## Execution latency metrics

Brokers can export optional execution latency metrics.

To enable export of execution metrics, set the `CAMUNDA_MONITORING_METRICS_ENABLEEXPORTEREXECUTIONMETRICS` environment variable to `true` in your Zeebe [configuration file](/self-managed/components/orchestration-cluster/zeebe/configuration/configuration.md).

## Job worker metrics

The broker counts job events, and the Java client reports what each worker does. Use both to find workers that stopped activating jobs.

| Metric                                                                               | Exposed by                                                        | Meaning                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `zeebe_job_events_total`                                                             | Broker                                                            | Counts job events, labeled by `action` (for example `created`, `activated`, `pushed`) and job `type`. If `created` keeps rising while `activated` and `pushed` stay flat for a job type, no worker is taking that type's jobs. All `action` values are listed in [Process processing metrics](#process-processing-metrics). |
| `camunda.client.worker.poll.in.flight`                                               | Your application, with the Java client or the Spring Boot starter | Age of the oldest job activation poll that has no response yet. A value far above the request timeout means a worker is stuck waiting.                                                                                                                                                                                      |
| `executor_active_threads`, `executor_queued_tasks`, `executor_completed_tasks_total` | Your application, with the Spring Boot starter                    | Thread pool of the Camunda client, labeled `name="zeebe_client_thread_pool"`. All threads busy, a growing queue, and no completed tasks mean your job handlers are blocked or too slow.                                                                                                                                     |

For alert rules and how to respond, see [detect stuck job workers](/apis-tools/java-client/job-worker.md#detect-stuck-job-workers).

## Grafana

### Zeebe

Zeebe comes with a pre-built dashboard, available in the repository:
[monitor/grafana/zeebe.json](https://github.com/camunda/camunda/blob/stable/8.9/monitor/grafana/zeebe.json).

- [Import](https://grafana.com/docs/grafana/latest/reference/export_import/#importing-a-dashboard) the dashboard into your Grafana instance and select the correct Prometheus data source (if you have more than one).
- The dashboard displays a healthy cluster topology, general throughput metrics, handled requests, exported events per second, disk and memory usage, and more.

The following image shows an example of the Zeebe Grafana dashboard after import.

![Example Zeebe Grafana dashboard](assets/grafana-preview.png)

### Data layer

A pre-built Grafana dashboard is available for the data layer in the repository:

[monitor/grafana/data_layer.json](https://github.com/camunda/camunda/blob/stable/8.9/monitor/grafana/dashboards/data_layer.json)

To use it:

1. [Import](https://grafana.com/docs/grafana/latest/reference/export_import/#importing-a-dashboard) the dashboard into your Grafana instance.
2. When prompted, select the appropriate Prometheus data source (especially if multiple are configured).

The dashboard provides insights into key data layer components for Camunda versions `>= 8.8`, with a focus on the Camunda exporter through which all data flows.

![Example panels](assets/example-panels-data-layer.png)

## Configure metrics

Configure metrics for each Camunda 8 component as follows:

- [Orchestration Cluster](/self-managed/components/orchestration-cluster/core-settings/concepts/monitoring.md)
- [Web Modeler](/self-managed/components/modeler/web-modeler/monitoring.md)
