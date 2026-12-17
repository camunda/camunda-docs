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
    - localhost:9600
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
  prometheus.metrics.export.enabled: false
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

## Scrape metrics with the Helm chart

The Camunda Helm chart can create a Prometheus Operator `ServiceMonitor` resource for each component that exposes metrics. Install the Prometheus Operator in your cluster before you set `prometheusServiceMonitor.enabled` to `true`.

### Configure the `ServiceMonitor` resources

Use the following Helm values to configure the `ServiceMonitor` resources:

| Value                                     | Default            | Description                                                                                                                                                                                                        |
| :---------------------------------------- | :----------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `prometheusServiceMonitor.enabled`        | `false`            | If `true`, the chart creates a `ServiceMonitor` resource for each deployed component listed in [Metrics endpoints by component](#metrics-endpoints-by-component).                                                  |
| `prometheusServiceMonitor.scrapeInterval` | `10s`              | The interval at which Prometheus scrapes each metrics endpoint.                                                                                                                                                    |
| `prometheusServiceMonitor.labels`         | `release: metrics` | Labels the chart adds to each `ServiceMonitor` resource. The Prometheus Operator selects `ServiceMonitor` resources by label, so set labels that match the `serviceMonitorSelector` of your `Prometheus` resource. |

The following example enables the `ServiceMonitor` resources, sets a 30-second scrape interval, and replaces the default `release` label:

```yaml
prometheusServiceMonitor:
  enabled: true
  scrapeInterval: 30s
  labels:
    release: my-prometheus
```

### Metrics endpoints by component

The following table lists the default metrics endpoint of each component that exposes metrics. The Service port is the port of the Kubernetes Service. The container port is the port the pod listens on.

| Component             | Default Service port | Default container port | Default path           | Helm value for the path                 |
| :-------------------- | :------------------- | :--------------------- | :--------------------- | :-------------------------------------- |
| Orchestration Cluster | `9600`               | `9600`                 | `/actuator/prometheus` | `orchestration.metrics.prometheus`      |
| Connectors            | `8080`               | `8080`                 | `/actuator/prometheus` | `connectors.metrics.prometheus`         |
| Management Identity   | `82`                 | `8082`                 | `/actuator/prometheus` | `identity.metrics.prometheus`           |
| Optimize              | `8092`               | `8092`                 | `/actuator/prometheus` | `optimize.metrics.prometheus`           |
| Camunda Hub REST API  | `8091`               | `8091`                 | `/metrics`             | `camundaHub.restapi.metrics.prometheus` |

The chart creates the Management Identity `ServiceMonitor` resource only if `global.identity.auth.enabled` is `true`. The chart configures no metrics port for Camunda Hub WebSockets, so no `ServiceMonitor` resource covers it.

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

| Metric                                     | Description                                                                                                                                                                                                                        |
| :----------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `zeebe_stream_processor_records_total`     | The number of events processed by the stream processor. The `action` label separates processed, skipped, and written events.                                                                                                       |
| `zeebe_exporter_events_total`              | The number of events processed by the exporter processor. The `action` label separates exported and skipped events.                                                                                                                |
| `zeebe_element_instance_events_total`      | The number of occurred process element instance events. The `action` label separates the number of activated, completed, and terminated elements. The `type` label separates different BPMN element types.                         |
| `zeebe_job_events_total`                   | The number of job events. The `action` label separates the number of created, activated, timed out, completed, failed, and canceled jobs.                                                                                          |
| `zeebe_incident_events_total`              | The number of incident events. The `action` label separates the number of created and resolved incident events.                                                                                                                    |
| `zeebe_pending_incidents`                  | The number of currently pending incidents, that is, not resolved.                                                                                                                                                                  |
| `zeebe_process_definitions_draining_count` | The number of process definitions currently draining, that is, deleted but retained until their running process instances finish. Metric type: gauge, reported on the partition leader.<br/>Labels: `physicalTenant`, `partition`. |

### Baseline metrics

Start with four rates to see whether a cluster is making progress. They use two counters and work in Prometheus and Grafana without extra configuration.

| Baseline metric             | Counter                               | Label filter                           |
| :-------------------------- | :------------------------------------ | :------------------------------------- |
| Process instances created   | `zeebe_element_instance_events_total` | `type="PROCESS"`, `action="activated"` |
| Process instances completed | `zeebe_element_instance_events_total` | `type="PROCESS"`, `action="completed"` |
| Jobs created                | `zeebe_job_events_total`              | `action="created"`                     |
| Jobs completed              | `zeebe_job_events_total`              | `action="completed"`                   |

The `PROCESS` element type is the process instance itself. An activated `PROCESS` element is a created process instance. The counters also carry a `partition` label, and `zeebe_job_events_total` carries a `type` label with the job type, which differs for each application.

The following example queries sum across partitions and job types, so the result is one rate for each metric. They sum every matching series, so if Prometheus collects more than one cluster, a healthy cluster can hide a stalled one. In that case, add selectors for the labels that distinguish your clusters, such as the ones you configure under [common tags](#common-tags), for example `{cluster="my-cluster", type="PROCESS", action="activated"}`. Use the label names from your own setup.

```promql
# Process instances created per second
sum(rate(zeebe_element_instance_events_total{type="PROCESS", action="activated"}[5m]))

# Process instances completed per second
sum(rate(zeebe_element_instance_events_total{type="PROCESS", action="completed"}[5m]))

# Jobs created per second
sum(rate(zeebe_job_events_total{action="created"}[5m]))

# Jobs completed per second
sum(rate(zeebe_job_events_total{action="completed"}[5m]))
```

To break a rate down, use `sum by (type)` on the job queries or `sum by (partition)` on any query.

#### Read the baseline metrics together

- **Created and completed process instances are close to each other.** In steady state, the completion rate follows the creation rate. Long-running processes, such as those that wait for timers or messages, legitimately keep the completion rate below the creation rate.
- **Jobs created and jobs completed are close to each other.** If created stays above completed, workers can be slow, missing, or failing jobs. Jobs that are canceled, for example when a process instance is canceled or a job's element is terminated, are never completed, so first compare with the `canceled` action of `zeebe_job_events_total`. Then compare `created` with `activated` and `pushed` to find out which.
- **Rates drop to zero while load continues.** Check [health metrics](#health-metrics) and [backpressure](#performance-metrics) next.

The rates depend on your processes. Jobs come from job-producing elements such as service tasks, send tasks, and script tasks with a job worker. A process without such elements creates no jobs, and a process with several of them creates several jobs per process instance. Compare against your own normal load rather than a fixed number. In a load test that started 10 process instances per second with one service task each, the rate of created process instances stayed within 50% of the start rate, and the other three rates were above zero.

:::note
The `terminated` action of `zeebe_element_instance_events_total` doesn't appear in this baseline, because it only occurs when element instances are canceled.
:::

#### Map the baseline to other monitoring systems

Other monitoring systems receive the same counters through [OpenTelemetry export](#opentelemetry-protocol) or by scraping the Prometheus endpoint. Metric names can change depending on the integration, so look up the name in your tool first. For example, Datadog may rename or prefix imported metrics.

In any tool, keep the same structure: filter the counter by the `type` and `action` labels listed above, sum across `partition` and job `type`, and display the result as a per-second rate (in Datadog, counters imported through the OpenMetrics integration are normally COUNT metrics, so sum them and apply `.as_rate()`; don't apply `per_second()` on top. If you ingest raw cumulative counters instead, convert them with a reset-aware rate function before you sum).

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

### Schema initialization metrics

Use these metrics to monitor secondary-storage readiness and schema initialization:

| Metric name                                       | Type  | Description                                                                       | Labels           |
| ------------------------------------------------- | ----- | --------------------------------------------------------------------------------- | ---------------- |
| `camunda.physical.tenant.secondary.storage.ready` | Gauge | Whether the Physical Tenant's secondary storage is ready (`1`) or degraded (`0`). | `physicalTenant` |
| `camunda.schema.init.time`                        | Timer | Duration of secondary-storage schema initialization for the tenant.               | `physicalTenant` |

## Execution latency metrics

Brokers can export optional execution latency metrics.

To enable export of execution metrics, set the `CAMUNDA_MONITORING_METRICS_ENABLEEXPORTEREXECUTIONMETRICS` environment variable to `true` in your Zeebe [configuration file](/self-managed/components/orchestration-cluster/zeebe/configuration/configuration.md).

## Optimize error metrics

Optimize exposes a counter metric for tracking errors by type.

| Metric name            | Type    | Description                                              | Labels                   |
| ---------------------- | ------- | -------------------------------------------------------- | ------------------------ |
| `optimize_error_total` | Counter | Number of errors occurring in Optimize, grouped by type. | `ERROR_TYPE` (see below) |

The `ERROR_TYPE` label can have the following values:

| Value                    | Description                                                                 |
| ------------------------ | --------------------------------------------------------------------------- |
| `too_many_buckets`       | Aggregation bucket limit exceeded during report evaluation.                 |
| `version_conflict`       | Document version conflict on write, for example, during imports or updates. |
| `index_not_found`        | Required index is missing, for example, in metadata queries or scrollers.   |
| `search_context_missing` | Search context expired during pagination, for example, JSON export.         |
| `nested_limit_exceeded`  | Nested document limit exceeded in complex queries.                          |
| `elasticsearch_error`    | Generic Elasticsearch error that does not match a more specific type.       |
| `opensearch_error`       | Generic OpenSearch error that does not match a more specific type.          |

Each time series uses the same metric name and differs only by the `ERROR_TYPE` label value. For example:

```
optimize_error_total{ERROR_TYPE="too_many_buckets"} 5
optimize_error_total{ERROR_TYPE="version_conflict"} 12
```

## Optimize report latency metrics

Optimize exposes a timer metric for tracking how long report evaluations take.

| Metric name                       | Type  | Description                    | Labels                     |
| --------------------------------- | ----- | ------------------------------ | -------------------------- |
| `optimize_report_reportLatency_*` | Timer | Duration of report evaluation. | `REPORT_NAME`, `REPORT_ID` |

The `REPORT_NAME` and `REPORT_ID` labels identify the evaluated report or dashboard.

Report latency metrics are controlled by the `optimize.metrics.report-latency.enabled=true` configuration property. Set the property to `false` to disable report latency metrics.

## Secret resolution and cache metrics

Camunda emits meters for secret resolution and for the in-memory cache associated with each configured store. Use these meters to distinguish a slow or unavailable secret store from a cold cache when jobs don't activate.

These meters don't use secret names as labels because secret-name cardinality is unbounded and secret names contain customer data.

### Secret resolution metrics

These meters cover resolving secret references against a secret store.

| Metric name                             | Type    | Description                                                                                                                                                                                                                                                                                                                                                          | Labels                                                       |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `camunda.secret.resolution.duration`    | Timer   | Latency of one batch resolution call against a secret store. Measures the store call only, not the follow-up commands the engine writes for its results. The `result` label separates calls by outcome so store timeouts don't distort the latency of successful calls.                                                                                              | `store`, `result` (see below), `physicalTenant`, `partition` |
| `camunda.secret.resolution.outcome`     | Counter | Number of secret reference resolutions that produced an outcome, per store. Every result value is terminal for the reference it counts, so the values can be summed or divided by one another to derive rates. A reference whose store is unavailable but still has retry attempts left is not counted at all, since it has not reached a terminal outcome.          | `store`, `result` (see below), `physicalTenant`, `partition` |
| `camunda.secret.resolution.cycle.error` | Counter | Number of resolution cycles in which a store encounters an unexpected exception that the engine does not model as a per-secret failure or unavailable store. Counted per store. A nonzero value indicates a bug in either the store implementation or the engine. Counts cycles, not references, so it is a separate meter from `camunda.secret.resolution.outcome`. | `store`, `physicalTenant`, `partition`                       |
| `camunda.secret.resolution.cycle.delay` | Timer   | Delay before the next resolution cycle, grouped by the reason for the delay. Monitor `IDLE_BACKOFF` to verify that the delay increases geometrically after consecutive misses. Its distribution shows the backoff behavior without requiring you to infer it from the cycle rate.                                                                                    | `result` (see below), `physicalTenant`, `partition`          |

The `store` label carries the ID of the secret store a reference belongs to. `camunda.secret.resolution.cycle.delay` carries no `store` label, since a resolution cycle isn't scoped to one store. Every resolution meter also carries the `physicalTenant` and `partition` labels applied to Zeebe metrics generally.

The `result` label uses different values depending on the meter:

`result` values on `camunda.secret.resolution.duration`:

| Value               | Description                                                                  |
| ------------------- | ---------------------------------------------------------------------------- |
| `RETURNED`          | The store returned, whatever the per-reference results were.                 |
| `STORE_UNAVAILABLE` | The store could not be reached for this call.                                |
| `ERROR`             | The store threw something the engine does not model. Always indicates a bug. |

`result` values on `camunda.secret.resolution.outcome`:

| Value               | Description                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `RESOLVED`          | The store returned a value for the reference.                                                                                         |
| `NOT_FOUND`         | The store does not hold the reference.                                                                                                |
| `ACCESS_DENIED`     | The store refused to read the reference.                                                                                              |
| `INVALID_REF`       | The reference is not valid for the store.                                                                                             |
| `UNREADABLE`        | The store holds the reference but could not read a value from it.                                                                     |
| `STORE_UNAVAILABLE` | The store could not serve the reference at all: either it is not configured, or it could not be reached and no retry attempt is left. |

`result` values on `camunda.secret.resolution.cycle.delay` (why the cycle chose its delay, not a per-reference outcome):

| Value            | Description                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| `DRAINING`       | More pending references remained than the batch cap allowed this cycle to take. The delay is always zero. |
| `WAKE`           | This cycle resolved something, or a reference was requested since the last cycle ran.                     |
| `IDLE_BACKOFF`   | Neither of the above, and no store is in retry cooldown.                                                  |
| `RETRY_COOLDOWN` | Neither of the above, and a store's retry cooldown deadline set the delay instead.                        |

### Secret store sign-in metrics

The [Azure Key Vault store](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#azure-key-vault-store) counts its failed sign-in attempts. It's the only store that emits this meter: the file, environment variable, AWS Secrets Manager, and GCP Secret Manager stores don't.

| Metric name                            | Type    | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Labels                                 |
| -------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `camunda.secret.store.signin.failures` | Counter | Number of failed attempts of a secret store to obtain a sign-in token from its backend's identity provider. Every failed token request is counted, including a background refresh that fails while the previous token is still valid. That is the warning before resolutions start failing, so alert on any sustained increase rather than waiting for `camunda.secret.resolution.outcome` to report the store unavailable. The log names the sign-in method and the reason, once when sign-in starts failing and once when it recovers. | `store`, `storeType`, `physicalTenant` |

The `store` label is the store ID, the same as on the cache and resolution meters, so a dashboard can join them. The `storeType` label is the store type, for example `azure`. The `physicalTenant` label is applied because each store publishes to a registry scoped to its physical tenant.

### Interpret secret cache metrics

Each configured secret store uses an in-memory cache during resolution. Use these metrics to evaluate cache behavior and distinguish cache misses from store-level resolution failures.

| Metric name                      | Type    | Description                                                                                                                                                                                                                                                                                                                                   | Labels                                          |
| -------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `camunda.secret.cache.result`    | Counter | Number of secret cache lookups, grouped by store and result. Use `HIT / (HIT + MISS)` to calculate the cache hit rate. Each lookup is counted once. References that result in permanent failures, such as not found, access denied, or invalid, are never cached and therefore produce a `MISS` on every lookup while they remain referenced. | `store`, `result` (see below), `physicalTenant` |
| `camunda.secret.cache.evictions` | Counter | Number of entries removed from a secret cache, grouped by store and cause.                                                                                                                                                                                                                                                                    | `store`, `cause` (see below), `physicalTenant`  |
| `camunda.secret.cache.size`      | Gauge   | Estimated number of entries currently held in a secret cache, per store. Because eviction is asynchronous, the value can briefly exceed the configured maximum. Use this metric to compare the current cache level with the configured maximum rather than as an exact count.                                                                 | `store`, `physicalTenant`                       |

The `store` label contains the ID of the secret store associated with the cache. Every cache metric also includes `physicalTenant` because the registry that publishes these metrics is scoped per tenant. Cache metrics don't include `partition` because a secret cache exists outside any partition.

#### `result` values for `camunda.secret.cache.result`

| Value  | Description                                                                                               |
| ------ | --------------------------------------------------------------------------------------------------------- |
| `HIT`  | The cache contains a value for the requested name.                                                        |
| `MISS` | The cache contains no value for the requested name, so resolution must continue against the secret store. |

#### `cause` values for `camunda.secret.cache.evictions`

| Value       | Description                                                                                                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SIZE`      | The cache reached its configured maximum and evicted an entry to make room for another.                                                                                                  |
| `EXPIRED`   | The entry's time-to-live expired.                                                                                                                                                        |
| `EXPLICIT`  | An entry was explicitly removed by name. In the current implementation, this occurs when a store reports a permanent failure, such as not found, access denied, or an invalid reference. |
| `COLLECTED` | The entry's key or value was garbage collected. The current cache configuration does not emit this value because it uses neither weak keys nor soft values.                              |

### Read cache and resolution metrics together

`camunda.secret.cache.result` and `camunda.secret.resolution.outcome` describe different parts of secret resolution.

A low cache hit rate does not necessarily indicate a cache problem. References that result in permanent failures, such as not found, access denied, or invalid, are never cached and therefore produce a `MISS` on every lookup.

When the cache hit rate is low, check `camunda.secret.resolution.outcome` first. If the misses correspond to references that never resolve successfully, address the resolution failures rather than the cache configuration.

### Cache size and the configured maximum

`camunda.secret.cache.size` is bounded per store by the
[`camunda.secrets.cache.max-size`](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#secret-cache)
property. The bound applies per store, not as a shared budget, so the worst-case memory footprint
across a deployment is the number of configured stores multiplied by that maximum.

### Metric names in Prometheus

The tables above name meters by their Micrometer meter ID. When Prometheus scrapes them, dots
become underscores, and Micrometer appends a type suffix: `_total` for a counter, the base unit for
a timer (plus `_count` and `_sum`; both timers here also declare fixed histogram buckets, so
`_bucket` is always emitted for them too), and no suffix for a gauge:

| Metric name                             | Prometheus metric name                          |
| --------------------------------------- | ----------------------------------------------- |
| `camunda.secret.resolution.duration`    | `camunda_secret_resolution_duration_seconds`    |
| `camunda.secret.resolution.cycle.delay` | `camunda_secret_resolution_cycle_delay_seconds` |
| `camunda.secret.resolution.outcome`     | `camunda_secret_resolution_outcome_total`       |
| `camunda.secret.resolution.cycle.error` | `camunda_secret_resolution_cycle_error_total`   |
| `camunda.secret.cache.result`           | `camunda_secret_cache_result_total`             |
| `camunda.secret.cache.evictions`        | `camunda_secret_cache_evictions_total`          |
| `camunda.secret.cache.size`             | `camunda_secret_cache_size`                     |
| `camunda.secret.store.signin.failures`  | `camunda_secret_store_signin_failures_total`    |

`camunda.secret.cache.size` is the one exception with no unit suffix at all, so it stays exactly
`camunda_secret_cache_size`. For example, the cache hit rate described above becomes:

```promql
camunda_secret_cache_result_total{result="HIT"} / ignoring(result) sum without (result) (camunda_secret_cache_result_total)
```

For how the broker resolves secret references before job activation, see
[Secret resolution and job activation](/components/concepts/secret-resolution-and-job-activation.md).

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
[monitor/grafana/zeebe.json](https://github.com/camunda/camunda/blob/main/monitor/grafana/zeebe.json).

- [Import](https://grafana.com/docs/grafana/latest/reference/export_import/#importing-a-dashboard) the dashboard into your Grafana instance and select the correct Prometheus data source (if you have more than one).
- The dashboard displays a healthy cluster topology, general throughput metrics, handled requests, exported events per second, disk and memory usage, and more.

The following image shows an example of the Zeebe Grafana dashboard after import.

![Example Zeebe Grafana dashboard](assets/grafana-preview.png)

#### Physical Tenant filtering

Partition-scoped Zeebe metrics include a `physicalTenant` label. Most node-level metrics that are not partition-scoped do not carry this label. Per-tenant Hikari connection-pool metrics are an exception. The Zeebe dashboard supports filtering and aggregating metrics by `physicalTenant` and `partition`, and exposes `physicalTenant` as a variable selector, so you can monitor throughput, latency, and resource usage for each Physical Tenant independently.

To compare across tenants in Prometheus queries, use the `physicalTenant` label directly. For example:

```promql
sum by (physicalTenant) (zeebe_stream_processor_latency_seconds_count)
```

:::note
Other Grafana dashboards (API panels, gateway panels) are being updated to include `physicalTenant` filtering, tracked in [camunda/camunda#56250](https://github.com/camunda/camunda/issues/56250).
:::

### Data layer

A pre-built Grafana dashboard is available for the data layer in the repository:

[monitor/grafana/dashboards/data_layer.json](https://github.com/camunda/camunda/blob/main/monitor/grafana/dashboards/data_layer.json)

To use it:

1. [Import](https://grafana.com/docs/grafana/latest/reference/export_import/#importing-a-dashboard) the dashboard into your Grafana instance.
2. When prompted, select the appropriate Prometheus data source (especially if multiple are configured).

The dashboard provides insights into key data layer components for Camunda versions `>= 8.8`, with a focus on the Camunda exporter through which all data flows.

![Example panels](assets/example-panels-data-layer.png)

## Troubleshoot metrics and dashboards

### Grafana dashboard shows no data after import

**Observed behavior:** The dashboard renders, but panels show "No data" or stay empty.

**Why this happens:** The dashboard's panels aren't bound to a Prometheus data source, either because none was selected during import, or because the wrong one was selected when more than one is configured in Grafana.

**How to fix:**

1. Open the dashboard's settings and check the data source assigned under its variables and panels.
2. If it's missing or wrong, re-import the dashboard and explicitly select your Prometheus data source when prompted.
3. Confirm the data source itself can reach Prometheus by testing it from **Connections > Data sources** in Grafana.

### Prometheus scraping endpoint returns no data, or the target shows as down

**Observed behavior:** `/actuator/prometheus` returns an empty response or `404`, or Prometheus shows the Camunda target as down in its **Targets** page.

**Why this happens:** The Prometheus endpoint is available when the default Prometheus export settings are in place. If those defaults were changed, `management.endpoint.prometheus.access` or `management.prometheus.metrics.export.enabled` can prevent the endpoint from exporting metrics. A mismatch between the scraping job's `scheme` and the management context's actual protocol (HTTP vs. HTTPS) also causes the target to show as down.

**How to fix:**

1. Confirm both properties above are set. See [Prometheus](#prometheus).
2. Confirm the scraping job's `scheme` matches the management context's actual protocol, and its `targets` port matches the management port (default `9600`).
3. Query the endpoint directly (`curl http://<host>:9600/actuator/prometheus`) to confirm it responds before checking Prometheus.

### A metric you expect to see is missing

**Observed behavior:** A documented metric name doesn't appear in Prometheus or Grafana, even though scraping otherwise works.

**Why this happens:** One of three causes, in order of likelihood:

- The metric is processing-related and only recorded when its triggering event occurs. For example, `zeebe_incident_events_total` only appears after an incident is created or resolved, see [available metrics](#available-metrics).
- The metric was filtered out. Filtering matches by prefix, so a rule intended to filter `zeebe.foo` also filters `zeebe.foobar` and anything else starting with that prefix. See [filtering](#filtering).
- The node role doesn't expose that metric. Brokers and gateways expose different metric sets, see the note under [available metrics](#available-metrics).

**How to fix:** Trigger the underlying event and check again, then review your filter configuration for an overly broad prefix match, then confirm you're querying the node role that actually exposes that metric.

### Physical Tenant filtering is missing from a panel

**Observed behavior:** The `physicalTenant` variable or label isn't available on a specific Grafana panel, even though it works elsewhere in the same dashboard.

**Why this happens:** See [Physical Tenant filtering](#physical-tenant-filtering) for which metrics and dashboards expose the `physicalTenant` label.

**How to fix:** Confirm the panel's underlying metric is partition-scoped. If it is and still lacks the label, check the linked issue in [Physical Tenant filtering](#physical-tenant-filtering) for status before assuming a misconfiguration.

### OTLP export fails or backend rejects the data

**Observed behavior:** Metrics reach your OTLP endpoint's logs as errors, or don't appear in the target system at all.

**Why this happens:** OTLP backends vary in what they require beyond a reachable `url`. Some need authentication headers (`otlp.metrics.export.headers`), and some don't support the default `cumulative` aggregation temporality and require `delta` instead (for example, Dynatrace). See [OpenTelemetry Protocol](#opentelemetry-protocol).

**How to fix:** Check your target system's OTLP requirements for authentication headers and its required aggregation temporality, and set both explicitly rather than relying on Micrometer's defaults.

## Configure metrics

Configure metrics for each Camunda 8 component as follows:

- [Orchestration Cluster](/self-managed/components/orchestration-cluster/core-settings/concepts/monitoring.md)
- [Camunda Hub](/self-managed/components/hub/monitoring.md)
