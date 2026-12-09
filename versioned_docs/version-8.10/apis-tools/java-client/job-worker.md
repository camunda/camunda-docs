---
id: job-worker
title: "Job worker"
description: "Let's take a deeper look at job workers to handle jobs."
keywords: ["backpressure", "back-pressure", "back pressure"]
---

**Job workers are the backbone of process automation in Camunda 8.** They handle automated tasks (service tasks) in your BPMN processes by continuously polling for available jobs and executing your business logic when jobs become available.

This guide covers everything you need to know about implementing and configuring job workers with the Camunda Java Client, from basic concepts to advanced features such as streaming, metrics, and multi-tenancy.

## Quick start

Before diving into the details, here is a simple example of creating a job worker:

```java
try (final JobWorker workerRegistration = client.newWorker()
        .jobType(jobType)
        .handler(new EmailJobHandler())
        .open()) {

    System.out.println("Job worker opened and receiving jobs of type: " + jobType);

    // Keep the worker running
    Thread.sleep(Duration.ofMinutes(10));
} catch (InterruptedException e) {
    throw new RuntimeException(e);
}

private static class EmailJobHandler implements JobHandler {
    @Override
    public void handle(final JobClient client, final ActivatedJob job) {
        // Perform your business logic here
        System.out.println("Processing job: " + job.getKey() + " for a process instance: " + job.getProcessInstanceKey());

        // Complete the job (or use client.newFailCommand() if something goes wrong)
        client.newCompleteCommand(job.getKey())
                .variables(Map.of("emailSent", true))
                .send()
                .join();
    }
}
```

For a complete walkthrough, see the [getting started guide](getting-started.md).

## What are job workers?

A job worker is a service that:

- **Polls for jobs** of a specific type from the Camunda cluster
- **Executes your business logic** when jobs are activated
- **Reports job completion or failure** back to the cluster
- **Handles retries and error scenarios** automatically

When you model a service task in your BPMN process and assign it a job type (e.g., `send-email`, `process-payment`), job workers subscribe to these job types and process them as they become available.

## Key benefits

- **Decoupled architecture**: Workers run independently from the process engine
- **Scalable processing**: Add more workers to handle increased load
- **Fault tolerance**: Built-in retry mechanisms and error handling
- **Language flexibility**: Implement workers in any language with a Camunda client

## Related resources

- [Job worker basics](/components/concepts/job-workers.md)

## How job workers work

The Java client provides a job worker that handles polling for available jobs. This allows you to focus on writing code to handle the activated jobs.

:::caution REST API limitations
When the job worker activates jobs through the Orchestration Cluster REST API with long polling, be aware of the following:

- **Jobs can be activated for a closed client.** If a client is closed while its long-polling request is open, the gateway does not detect that the connection is gone. The request stays open and can still activate jobs. Nothing processes these jobs, so they stay locked until their job timeout elapses, and then become available to other workers.
- **The response size is not limited on the client.** The gateway limits the jobs it returns from each partition to the [maximum message size](../../self-managed/components/orchestration-cluster/zeebe/configuration/gateway.md#zeebegatewaynetwork), but combines the jobs from all partitions into a single response. With large variables and many partitions, one response can be several times the maximum message size, and the Java client holds all of it in memory. To keep responses small, limit `maxJobsActive` and use `fetchVariables` to fetch only the variables the handler needs.
- **Before 8.10.5**, a long-polling request with a request timeout longer than 30 seconds fails with `503 Service Unavailable` after 30 seconds, and the abandoned request can still activate jobs. Upgrade to 8.10.5 or later, or keep the request timeout at 30 seconds or less.

If these limitations affect you, use the Zeebe gRPC protocol for job activation, or disable long polling for REST job activation.
:::

On `open`, the job worker waits `pollInterval` milliseconds and then polls for `maxJobsActive` jobs. It then continues with the following schedule:

1. If a poll did not activate any jobs, it waits for `pollInterval` milliseconds and then polls for more jobs.
2. If a poll activated jobs, the worker submits each job to the job handler.
3. Every time a job is handled, the worker checks whether the number of unhandled jobs have dropped below 30% (rounded up) of `maxJobsActive`. The first time that happens, it will poll for more jobs.
4. If a poll fails with an error response, a backoff strategy is applied. This strategy waits for the delay provided by the `backoffSupplier` and polls for more jobs.

For example, imagine you have 10 process instances and a single job worker configured with `maxJobsActive = 3`. The job worker will first pull three jobs and begin executing them. The threshold to poll for new jobs is 1 (30% of 3 rounded up). After two jobs have completed, the threshold is reached and the job worker will poll for up to 2 additional jobs. This process repeats until the jobs from all 10 process instances are completed.

If streaming is enabled (via `streamEnabled`), it will also open a long-living stream over which jobs will be pushed without having to be polled. In such cases, a worker will only buffer up to `maxJobsActive` jobs at the same time. You can then estimate its memory usage as `maxJobsActive` times the max message size.

## Backoff configuration

When a poll fails with an error response, the job worker applies a backoff strategy. It waits for some time, after which it polls again for more jobs. This gives a Zeebe cluster some time to recover from a failure. In some cases, you may want to configure this backoff strategy to better fit your situation.

The retry delay (i.e. the time the job worker waits after an error before the next poll for new jobs) is provided by the [`BackoffSupplier`](https://github.com/camunda/camunda/blob/stable/8.10/clients/java/src/main/java/io/camunda/client/api/worker/BackoffSupplier.java). You can replace it using the `.backoffSupplier()` method on the [`JobWorkerBuilder`](https://github.com/camunda/camunda/blob/stable/8.10/clients/java/src/main/java/io/camunda/client/api/worker/JobWorkerBuilderStep1.java).

By default, the job worker uses an exponential backoff implementation, which you can configure using `BackoffSupplier.newBackoffBuilder()`.

The backoff strategy is especially useful for dealing with the `GRPC_STATUS_RESOURCE_EXHAUSTED` error response (refer to [gRPC Technical Error Handling](/apis-tools/zeebe-api/technical-error-handling.md)).

This error code indicates the Zeebe cluster is currently under too large of a load and has decided to reject this request.

By backing off, the job worker helps Zeebe by reducing the load.

:::note
Zeebe's [backpressure mechanism](../../../self-managed/components/orchestration-cluster/zeebe/operations/backpressure) can also be configured.
:::

## Metrics

The job worker exposes metrics through a custom interface: [JobWorkerMetrics](https://github.com/camunda/camunda/blob/stable/8.10/clients/java/src/main/java/io/camunda/client/api/worker/JobWorkerMetrics.java). These represent specific callbacks used by the job worker to keep track of various internals, e.g. count of jobs activated, count of jobs handled, etc.

:::note
By default, job workers will not track any metrics, and it's up to the caller to specify an implementation if they wish to make use of this feature.
:::

### Available metrics

The API reports the following events:

- **The count of jobs activated** is incremented every time a worker activates new jobs. This is done by calling `JobWorkerMetrics#jobActivated(int)`, with the first argument being the count of jobs newly activated. The method is called before the job is passed to the job handler.
- **The count of jobs handled** is incremented every time a worker's `JobHandler` (passed to the builder via `JobWorkerBuilderStep2#handler(JobHandler)`) returns (regardless of whether it was successful). This is done by calling `JobWorkerMetrics#jobHandled(int)`, with the first argument being the count of jobs newly handled.
- **The count of jobs refused** is incremented when the executor that runs the job handler refuses jobs before the handler could run. This is done by calling `JobWorkerMetrics#jobRefused(int)`. Such jobs are reported as activated but never as handled.
- **The count of jobs expired** is incremented when jobs wait for a free job handler thread for longer than the timeout they were activated with, so the worker drops them. This is done by calling `JobWorkerMetrics#jobExpired(int)`. A count that keeps climbing means the worker takes on more jobs than it can start in time.
- **The count of stream inactivity recreations** is incremented when a streaming worker recreates its stream because the configured stream inactivity timeout elapsed without any activity. This is done by calling `JobWorkerMetrics#streamInactivityRecreated()`.
- **The polls in flight** are the job activation polls that were sent and have no response yet. The worker calls `JobWorkerMetrics#pollStarted()` before each poll and runs the returned callback when the poll ends. Measuring how long the oldest poll is in flight shows a worker that silently stopped polling, which the job counters can't show. See [detect stuck job workers](#detect-stuck-job-workers).

For the activated and handled counts, the expectation is that implementations will simply increment an underlying counter, and track the rate or increase of this counter to derive the speed at which jobs are activated/handled by a given worker.

Additionally, by subtracting both counters, you can derive the count of queued or buffered jobs - jobs which have yet to be handled by the worker. This can help you tune your workers, e.g. scaling in or out, tuning the amount of jobs activated, etc.

### Usage

To use job worker metrics, create a new instance of a `JobWorkerMetrics` implementation, and pass it along to the builder:

```java
public final JobWorker openWorker(final CamundaClient client, final JobHandler handler) {
  final JobWorkerMetrics metrics = new MyCustomJobWorkerMetrics();
  return client.newJobWorker()
    .jobType("foo")
    .handler(handler)
    .metrics(metrics)
    .open();
}
```

#### Micrometer implementation

The Java client comes with an optional, built-in [Micrometer](https://micrometer.io/) implementation of `JobWorkerMetrics`.

:::note
[Micrometer](https://micrometer.io/) is a popular metrics facade in the Java ecosystem - what SLF4J is to logging. It can be configured to export metrics to many other systems, such as OpenTelemetry, Prometheus, StatsD, Datadog, etc.
:::

If your project does not yet use Micrometer, you need to add it to your dependencies, and wire it up to your metrics backend, [as described in the Micrometer docs](https://micrometer.io/docs).

Once Micrometer is set up in your project, you can start using the implementation. For example:

```java
public final JobWorker openWorker(final CamundaClient client, final JobHandler handler) {
  final MeterRegistry meterRegistry = new PrometheusMeterRegistry(PrometheusConfig.DEFAULT);
  final JobWorkerMetrics metrics = JobWorkerMetrics
    .micrometer()
    .withMeterRegistry(meterRegistry)
    .withTags(Tags.of("zeebe.client.worker.jobType", "foo", "zeebe.client.worker.name", "bee"))
    .build();
  return client.newJobWorker()
    .jobType("foo")
    .handler(handler)
    .metrics(metrics)
    .name("bee")
    .open();
}
```

:::note
There are currently no built-in tags, primarily because these are likely to be high cardinality, which can become an issue with some metric registries. If you want per-worker tags, create a different `JobWorkerMetrics` instance per worker.
:::

This implementation creates the following metrics:

| Metric name                                       | Description                                                                   | Notes                                                                     |
| ------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| camunda.client.worker.job.activated               | Counts the number of jobs activated                                           | New                                                                       |
| camunda.client.worker.job.handled                 | Counts the number of jobs handled                                             | New                                                                       |
| camunda.client.worker.job.refused                 | Counts the number of jobs refused before the handler ran                      |                                                                           |
| camunda.client.worker.job.expired                 | Counts the number of jobs dropped after waiting too long for a handler thread |                                                                           |
| camunda.client.worker.stream.inactivity.recreated | Counts how often a streaming worker recreated its stream after inactivity     |                                                                           |
| camunda.client.worker.poll.in.flight              | Long task timer for job activation polls that have no response yet            | Its maximum is the age of the oldest such poll                            |
| zeebe.client.worker.job.activated                 | Deprecated counter for jobs activated                                         | Will be removed at 8.10. Use camunda.client.worker.job.activated instead. |
| zeebe.client.worker.job.handled                   | Deprecated counter for jobs handled                                           | Will be removed at 8.10. Use camunda.client.worker.job.handled instead.   |

:::warning Deprecated metrics
The following metrics are deprecated and will be removed in version 8.10:

- `zeebe.client.worker.job.activated`, replace with `camunda.client.worker.job.activated`
- `zeebe.client.worker.job.handled`, replace with `camunda.client.worker.job.handled`

Please update your monitoring integrations to use the new metrics before upgrading to version 8.10.
:::

### Detect stuck job workers

A stuck job worker stops activating jobs without logging an error, so jobs pile up in your processes while the worker looks healthy. An idle worker and a stalled worker look the same in the job counters, because both activate nothing. To tell them apart, combine a broker signal and a client signal.

Job worker metrics are off by default. With the Spring Boot starter, add Spring Boot Actuator and the starter registers them. With the Java client, pass a `JobWorkerMetrics` implementation to each worker, as described in [Usage](#usage).

These signals indicate a stuck worker but don't catch every case. Tune the thresholds to your workload, and treat an alert as a prompt to investigate.

#### Alert on jobs that nobody takes

The broker counts every job event in `zeebe_job_events_total`. Compare jobs created with jobs activated by polling or pushed by [job streaming](/components/concepts/job-workers.md#job-streaming), per job `type`. The following query returns job types that received more than 10 new jobs in 15 minutes while no worker took any:

```promql
sum by (type) (increase(zeebe_job_events_total{action="created"}[15m])) > 10
unless
sum by (type) (increase(zeebe_job_events_total{action=~"activated|pushed"}[15m])) > 0
```

An empty result suggests every job type with traffic is being picked up. Adjust the threshold to your traffic, and add a `for` duration to your alert rule so short pauses don't fire it. The query sums over all workers of a job type, so it can't show one stuck worker among healthy ones. A worker you scaled to zero or redeployed looks the same as a stuck one.

#### Alert on a poll that never returns

Use `camunda.client.worker.poll.in.flight` to alert on a worker that sent a job activation poll and never got a response. This long task timer tracks polls without a response, and its maximum is the age of the oldest such poll, per job type. A healthy long poll waits up to the request timeout, so some age is normal.

1. Find the longest request timeout of the workers of the job type. With the Spring Boot starter, this is [`camunda.client.request-timeout`](/apis-tools/camunda-spring-boot-starter/properties-reference.md#camundaclientrequesttimeout) unless you override it per worker. With the Java client, it is the `requestTimeout` of the job worker builder.
1. Fire the alert when the maximum age stays above the request timeout plus a margin, for example twice the timeout, for several minutes.
1. Add an alert on the scrape target, such as `up == 0`. A frozen or crashed application exposes no metrics, so the poll metric can't alert on it.

The name of the series in your metrics backend depends on the registry and its version. For Prometheus, dots become underscores and a long task timer exports several series, so check the exact names on your own scrape before you write the rule.

A value of 0 doesn't prove the worker is healthy, because a worker with no poll in flight also reads 0. A threshold at or below the request timeout fires on healthy workers. The age includes the time a poll waits for a pooled HTTP connection, so a busy connection pool can raise the age.

#### Check the client thread pool

Use the client thread pool metrics to find job handlers that are blocked or too slow. With the Spring Boot starter, the client thread pool is instrumented with Micrometer executor metrics: `executor_active_threads`, `executor_queued_tasks`, and `executor_completed_tasks_total`, all with `name="zeebe_client_thread_pool"`. If the active threads stay at the pool size, the queue grows, and the completed tasks stop increasing, your job handlers are probably blocked or too slow. Blocked handlers are a different failure than a stuck poll. With the Java client alone, use the [executor metrics](#executor-metrics) workaround.

#### Match signals to failure scenarios

| Situation                                             | Signal that covers it                                                                                  |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| A poll is sent and never answered                     | `camunda.client.worker.poll.in.flight`                                                                 |
| Jobs are created but no worker of the type takes them | `zeebe_job_events_total`, comparing `created` with `activated` and `pushed`                            |
| The application is down or frozen                     | Alert on the scrape target, for example `up == 0`                                                      |
| Job handlers are blocked or the thread pool is full   | Executor metrics, and the job `activated` count compared with the `handled` count                      |
| The poll loop stopped with no poll in flight          | `zeebe_job_events_total` on the broker, comparing `created` with `activated`. The poll metric reads 0. |
| A job stream dies while polls still complete          | `zeebe_job_events_total` on the broker, comparing `created` with `activated` and `pushed`              |

#### Respond to an alert

Follow these steps to respond to a stuck job worker alert. A poll that gets neither a response nor an error can leave the worker waiting, so the worker stops asking for jobs. Restarting the application usually clears the hang, and the logs, thread dumps, and network path show what caused the hang.

1. Identify the job type, and for the client alert the application instance, from the labels.
1. Check the application logs around the time the metric started to rise. Warnings about failed polls often point to a network or gateway problem. No warnings at all often points to a silent hang.
1. Check the network path from the application to the gateway, for example a proxy, a load balancer, or a recent gateway restart. For streaming workers, see [job streaming troubleshooting](/components/concepts/job-workers.md#troubleshooting).
1. Before you restart, take two or three thread dumps of the application, 10 to 30 seconds apart, for example with `jcmd <pid> Thread.print`. A restart removes the evidence of where the threads were waiting. Don't take a heap dump unless Camunda support asks for one, because it is large and contains your process data.
1. Restart the affected application instance. Afterward, the maximum age of the poll metric should return to near 0 and jobs should be activated again.
1. If the problem returns, keep the alert history, logs, and thread dumps, and share them with [Camunda support](/reference/contact.md).

### Workarounds for additional metrics

The decision to track a small set of metrics directly in the client is a conscious one. The idea is we should only be tracking what is not possible for users to track themselves. If you believe a specific metric should be tracked by us, do open a feature request for it. In the meantime, here is a list of workarounds to help you track additional job worker-related metrics that you can already use:

#### Job polling count

You can use a gRPC [ClientInterceptor](https://grpc.github.io/grpc-java/javadoc/io/grpc/ClientInterceptor.html) or an Apache HttpClient [AsyncExecChainHandler](https://hc.apache.org/httpcomponents-client-5.3.x/current/httpclient5/apidocs/org/apache/hc/client5/http/async/AsyncExecChainHandler.html) to track any client calls, including the `ActivateJobsCommand` call that is sent every time a worker polls for more jobs.

Here's an example using Micrometer APIs that integrate a gRPC [ClientInterceptor](https://javadoc.io/doc/io.micrometer/micrometer-core/1.7.2/io/micrometer/core/instrument/binder/grpc/MetricCollectingServerInterceptor.html) and Apache HttpClient [AsyncExecChainHandler](https://javadoc.io/doc/io.micrometer/micrometer-core/1.12.0/io/micrometer/core/instrument/binder/httpcomponents/hc5/ObservationExecChainHandler.html):

```java
import java.nio.channels.AsynchronousCloseException;

public CamundaClientBuilder configureClientMetrics(final CamundaClientBuilder builder, final MeterRegistry meterRegistry, final ObservationRegistry observationRegistry) {
    final ClientInterceptor monitoringInterceptor = new MetricCollectingClientInterceptor(meterRegistry);
    final AsyncExecChainHandler monitoringHandler = new ObservationExecChainHandler(observationRegistry);
    return builder.withInterceptors(monitoringInterceptor).withChainHandlers(monitoringHandler);
}
```

#### Executor metrics

If you wish to tune your job worker executor, you can pass a custom, instrumented executor to the client builder. For example, if we use Micrometer:

```java
public CamundaClientBuilder configureClientMetrics(
    final CamundaClientBuilder builder,
    final ScheduledExecutorService executor,
    final MeterRegistry meterRegistry) {
  final ScheduledExecutorService instrumentedExecutor = ExecutorServiceMetrics.monitor(meterRegistry, executor, "job-worker-executor");
  return builder.jobWorkerExecutor(instrumentedExecutor);
}
```

## Job streaming

Job streaming requires the Zeebe API (gRPC). For guidance on when to use streaming instead of polling, see [choose between REST and gRPC](/apis-tools/choose-between-rest-and-grpc.md#streaming-or-polling).

Job workers are designed to regularly poll and activate jobs. It's also possible to use them in a streaming fashion, such that jobs are automatically activated and pushed downstream to workers without requiring an extra round of polling. This greatly cuts down on overall activation latency by completely removing the poll request.

### Usage

Enabling job streaming consists of toggling a single flag in the job worker builder:

```java
public JobWorkerBuilderStep3 enableStreaming(final JobWorkerBuilderStep3 builder) {
  return builder.streamEnabled(true);
}
```

This configures the job worker to open a long-living stream between itself and a gateway, through which activated jobs will be pushed. **If the stream is closed for any reason - e.g. the gateway crashed, there is a temporary network issue, etc. - it is automatically recreated.**

:::note
It's also possible to set an overall timeout - so called `streamTimeout` - which ensures the underlying long-living stream is refreshed once the timeout is reached. This is useful to trigger load balancing of your workers overtime, instead of having workers pinned to the same gateway.
:::

#### Backfilling

Even with streaming enabled, job workers still occasionally poll the cluster for jobs. Due to implementation constraints, when a job is made activate-able, it is pushed out only if there exists a stream for it; if not, it remains untouched. However, if a stream exists, then streaming is always prioritized over polling.

This ensures polling will not activate any new jobs, and the worker will back off and poll less often as long as it receives empty responses overtime.

#### Backpressure

To avoid your workers being overloaded with too many jobs, e.g. running out of memory, the Java job worker relies on the [built-in gRPC flow control mechanism](https://grpc.io/docs/guides/flow-control/). If streaming is enabled, this means the worker will never work on more jobs than the configured `maxJobsActive` parameter. For example, if `maxJobsActive = 32`, then your worker will only work on at most 32 jobs concurrently. If this is already the case, and a 33rd job comes in, the gRPC thread will block, thus signaling the gateway to stop sending more jobs.

**If streaming is enabled, back pressure applies to both pushing and polling**. You can then use `maxJobsActive` as a way to soft-bound the memory usage of your worker. For example, if your max message size is 4MB, and `maxJobsActive = 32`, then a single worker could use up to 128MB of memory in the worst case.

:::note
If the worker blocks longer than the job's deadline, the job will **not** be passed to the worker, but will be dropped. As it will time out on the broker side, it will be pushed again.
:::

#### Proxying

If you're using a reverse proxy or a load balancer between your worker and your gateway, you may need to configure additional parameters to ensure the job stream is not closed unexpectedly with an error. If you observe regular 504 timeouts or `RST_STREAM closed stream. HTTP/2 error code: INTERNAL_ERROR` warnings, read our guide on [job streaming](../../../self-managed/components/orchestration-cluster/zeebe/zeebe-gateway/job-streaming).

The default stream timeout is higher than the idle timeout of most proxies, so set an explicit value. See the [`stream-timeout` property](../camunda-spring-boot-starter/properties-reference.md#camundaclientworkerdefaultsstreamtimeout) for the default. You can overwrite it by calling the `streamTimeout` of the job worker builder:

```java
final JobWorkerBuilderStep3 builder = ...;
builder.streamTimeout(Duration.ofSeconds(45));
```

The value must be lower than the idle timeout of every proxy between the worker and the gateway. With the Spring Boot Starter, use [`camunda.client.worker.defaults.stream-timeout`](../camunda-spring-boot-starter/properties-reference.md#camundaclientworkerdefaultsstreamtimeout).

## Multi-tenancy

You can configure a job worker to pick up jobs belonging to one or more tenants. The job worker builder provides two ways to control which tenants a worker retrieves jobs for: explicitly providing tenant IDs, or using the tenants assigned to the worker in the engine.

### Filtering by assigned tenants

Use `.tenantFilter()` to control how the worker resolves tenants. It accepts a `TenantFilter` enum with two options:

- `TenantFilter.PROVIDED` _(default)_: The worker retrieves jobs for the tenant IDs explicitly provided via `.tenantId()` or `.tenantIds()`. See [Filtering by provided tenant IDs](#filtering-by-provided-tenant-ids) below.
- `TenantFilter.ASSIGNED`: The worker retrieves jobs for the tenants assigned to it in the engine. When this option is set, any tenant IDs configured via `.tenantId()` or `.tenantIds()` are ignored.

Using `TenantFilter.ASSIGNED`:

```java
client.newWorker()
    .jobType("myJobType")
    .handler(new MyJobTypeHandler())
    .tenantFilter(TenantFilter.ASSIGNED)
    .open();
```

### Filtering by provided tenant IDs

When using `TenantFilter.PROVIDED` (the default), you must also specify the tenant IDs the worker should retrieve jobs for.

:::note
The client must be authorized for **all** the provided tenants. If it is not, the job worker will not work on any jobs.
:::

Opening a job worker for a single tenant:

```java
client.newWorker()
    .jobType("myJobType")
    .handler(new MyJobTypeHandler())
    .tenantId("myTenant")
    .open();
```

Opening a job worker for multiple tenants:

```java
client.newWorker()
    .jobType("myJobType")
    .handler(new MyJobTypeHandler())
    .tenantIds("myTenant", "myOtherTenant")
    .open();
```

### Default tenant

You can configure the default tenant(s) using environment variables or system properties. It's configured using
`CAMUNDA_DEFAULT_JOB_WORKER_TENANT_IDS` or `camunda.client.worker.tenantIds` respectively.
