---
id: probes
title: "Probes"
description: "Create probes and answer them with a probe worker from the Camunda Java client."
keywords: ["probe", "probes", "probe worker", "connection validation"]
---

Use the Java client to send a [probe](/reference/glossary.md#probe) to a worker and wait for its answer, or to open a probe worker that answers probes.

:::note
Probes are an [alpha feature](/components/early-access/alpha/alpha-features.md) in Camunda 8.11. `newCreateProbeCommand()` and `newProbeWorker()` are marked `@ExperimentalApi` and may change in future releases.
:::

For what a probe is and how probe IDs, permissions, and secrets work, see [Probes](/components/concepts/probes.md). For the REST contract behind these commands, see [Probes in the Orchestration Cluster REST API](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-probes.md).

## Create a probe

`newCreateProbeCommand()` sends a probe and returns the worker's answer:

```java
ProbeResult result = client.newCreateProbeCommand()
    .probeId("validate-configuration/io.camunda:aws-credential:1")
    .input("={region: \"eu-west-1\", accessKey: camunda.secrets.awsKey}")
    .requestTimeout(Duration.ofSeconds(10))
    .send()
    .join();

switch (result.getOutcome()) {
  case OK -> handle(result.getData());
  case UNSUPPORTED -> log.info("{} can't answer this input", result.getWorker());
  case ERROR -> log.warn("{} failed: {}", result.getWorker(), result.getMessage());
}
```

| Method                        | Required | Description                                                                                                                                     |
| :---------------------------- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------- |
| `probeId(String)`             | Yes      | The probe ID a worker polls for.                                                                                                                |
| `input(String)`               | Yes      | A FEEL expression that evaluates to a context. It can reference `camunda.secrets.<name>` and `camunda.vars.<scope>.<name>`.                     |
| `input(Map)`, `input(Object)` | Yes      | The input as values. The client serializes it to JSON and sends it as a FEEL context of literal values, so a value never becomes an expression. |
| `tenantId(String)`            | No       | The tenant of the probe. Defaults to the client's default tenant.                                                                               |
| `requestTimeout(Duration)`    | No       | How long to wait for an answer, at most 30 seconds. Absent: the cluster's request timeout.                                                      |

The client waits for the HTTP response `requestTimeout` plus one second, so you get the reason a probe ended rather than a client-side timeout. Without `requestTimeout`, the client can't know the cluster's request timeout, so it waits 31 seconds.

A probe that ends without an answer, such as `404 NO_WORKER` or `504 WORKER_DID_NOT_ANSWER`, completes the future exceptionally with a `ProblemException`, as every REST command does. See [handle errors](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-probes.md#handle-errors).

## Open a probe worker

`newProbeWorker()` opens a worker that polls for one or more probe IDs in one request, each with its own handler:

```java
ProbeWorker worker = client.newProbeWorker()
    .probeId("validate-configuration/io.camunda:aws-credential:1", awsCredentialHandler)
    .probeId("validate-configuration/io.camunda:slack:1", slackHandler)
    .name("my-runtime")
    .maxProbesActive(8)
    .open();
```

Call `probeId(probeId, handler)` once for each probe ID the worker answers, up to 100 probe IDs. A duplicate probe ID throws an `IllegalArgumentException`.

Close the worker with `worker.close()`. Closing stops polling. The worker still answers the probes it already collected.

The worker needs `PROBE:ANSWER` on each probe ID it polls for. It silently skips the probe IDs it lacks the permission on, so the clients of those probes get `404 NO_WORKER`.

### Write a probe handler

A `ProbeHandler` returns the answer, and the worker sends it:

```java
ProbeHandler awsCredentialHandler = probe -> {
  AwsCredential credential = probe.getInputAsType(AwsCredential.class);
  return validate(credential)
      ? ProbeAnswer.ok(Map.of("status", "SUCCESS"))
      : ProbeAnswer.ok(Map.of("status", "FAILURE", "message", "AWS rejected the credential."));
};
```

| Answer                       | Outcome       | Use it when                                                             |
| :--------------------------- | :------------ | :---------------------------------------------------------------------- |
| `ProbeAnswer.ok(data)`       | `OK`          | The handler produced an answer. `data` must serialize to a JSON object. |
| `ProbeAnswer.unsupported()`  | `UNSUPPORTED` | The handler can't answer this input.                                    |
| `ProbeAnswer.error(message)` | `ERROR`       | The handler failed. A message longer than 500 characters is cut.        |

Because the handler returns the answer, it can't forget to answer or answer twice. Unlike a job handler, it gets no client to send commands with.

If `data` doesn't serialize to a JSON object, the worker answers `ERROR` with the message `The probe handler answered with data that is not a JSON object.`

A worker can receive the same probe more than once, so write handlers that only read and change nothing.

### Read the activated probe

`ActivatedProbe` carries the probe, with the secret values the input references already injected:

| Method                                                   | Returns                                                                   |
| :------------------------------------------------------- | :------------------------------------------------------------------------ |
| `getKey()`                                               | The probe key.                                                            |
| `getProbeId()`                                           | The probe ID, so one handler can serve several probe IDs.                 |
| `getInput()`, `getInputAsMap()`, `getInputAsType(Class)` | The evaluated input, with secret values injected.                         |
| `getSecretPointers()`                                    | The JSON pointers of the input leaves that hold an injected secret value. |
| `getDeadline()`                                          | The probe's deadline, in epoch milliseconds. Bound your own calls by it.  |
| `getWorker()`                                            | The worker name of the poll that collected the probe.                     |
| `getTenantId()`, `getPhysicalTenantId()`                 | The tenant and the physical tenant of the probe.                          |
| `toJson()`                                               | The whole probe as JSON, injected values included.                        |

`toString()` leaves out the values at the leaves `getSecretPointers()` names, so logging an `ActivatedProbe` doesn't print its secrets. `toJson()` and the input getters return the values, so don't log them, and don't put them into an answer: the cluster writes the answer to its log as the worker sends it.

### Handle exceptions

If a handler throws, the worker answers `ERROR` with a message built by its `ProbeExceptionHandler`. The default message is the exception's message, or the exception's class name when it has none. The default replaces the probe's injected secret values with `***`, then cuts the message to 500 characters. The message reaches the client, for example a user's dialog in Camunda Hub, so the default doesn't send a stack trace.

To build your own message, set a `ProbeExceptionHandler`:

```java
client.newProbeWorker()
    .probeId("validate-configuration/io.camunda:aws-credential:1", awsCredentialHandler)
    .probeExceptionHandler(
        ProbeExceptionHandler.withErrorMessageProvider(
            context -> "Validation could not be completed: " + context.getException().getClass().getSimpleName()))
    .open();
```

If your provider returns `null` or throws, the worker uses the default message. The default replaces a secret value only where the message holds the whole injected value. Don't build messages from parts of secret values.

### Configure the probe worker

The probe worker takes the options of the [job worker](job-worker.md) that have a meaning for probes. Each option defaults to the client's job worker configuration.

| Option                                         | Default                    | Description                                                           |
| :--------------------------------------------- | :------------------------- | :-------------------------------------------------------------------- |
| `name(String)`                                 | `default`                  | The worker name, returned to the client in the answer.                |
| `tenantIds(...)`, `tenantFilter(...)`          | Default tenant, `PROVIDED` | The tenants to collect probes for, as for job workers.                |
| `maxProbesActive(int)`                         | 32                         | How many probes the worker handles at once, across all its probe IDs. |
| `pollInterval(Duration)`                       | 100 ms                     | How long to wait between polls.                                       |
| `requestTimeout(Duration)`                     | 10 seconds                 | How long the gateway holds a poll when no probe is waiting.           |
| `backoffSupplier(BackoffSupplier)`             | The job worker's backoff   | How long to wait before retrying a failed poll or a failed answer.    |
| `probeExceptionHandler(ProbeExceptionHandler)` | `createDefault()`          | Builds the `ERROR` message for a handler that throws.                 |

The probe worker has no `timeout`, because the client sets the probe's deadline, and no `fetchVariables`, because the input is always complete. It doesn't stream and has no metrics.

Handlers run on the client's job handling executor.

### Understand retries

The worker retries instead of stopping:

- After a failed poll, including a `404` from a cluster without probes, it retries with exponential backoff, as a job worker does.
- After a `503` or a network error while sending an answer, it retries with its backoff until the probe's deadline, then logs and gives up.
- After a `413`, because the answer is too large, it sends `ProbeAnswer.error("The answer is too large.")`, so the client gets an answer instead of waiting for the deadline.
- It never retries a `400`, `403`, `404`, or `409`. A `404` means the probe already ended, usually because its deadline passed, and is logged at debug level.

The worker logs with the logger `io.camunda.client.probe.worker`.
