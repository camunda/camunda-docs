---
id: resilience
title: "Resilience"
sidebar_label: "Resilience"
sidebar_position: 8
mdx:
  format: md
---

# Resilience

## HTTP Retry

Automatic retry with exponential backoff and jitter for transient failures: 429, 502, 503, 504, a 500 carrying `RESOURCE_EXHAUSTED`, timeouts and transport errors. Other statuses, including a plain 500, fail fast. The retry decision is the shared Camunda SDK contract kernel (`Camunda.Orchestration.Sdk.Contract.Kernel.Step`), replayed in the tests against the golden traces from orchestration-cluster-api-ada.

### Initiating calls: fail fast on backpressure

Initiating calls start new work on the cluster: `CreateProcessInstanceAsync`, `CreateDeploymentAsync` (and the `DeployResourcesFromFilesAsync` helpers), `PublishMessageAsync` and `BroadcastSignalAsync`. When the cluster answers one of them with backpressure (`429`, `503`, or a `500` carrying `RESOURCE_EXHAUSTED`), the SDK sends it **once** and throws `BackpressureException` (with `Attempts`, `Status` and `OperationId`). The call was not applied. There is no hidden SDK queue on the producer path: your code decides whether and when to try again.

`BackpressureException` is distinct from a terminal failure (`HttpSdkException`) and from `OutcomeUnknownException`. If an earlier attempt had an unknown outcome (for example a 504 or a timeout on a retried deployment, message or signal, or any unknown outcome of `CreateProcessInstanceAsync` with `CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME`), a later 429/503 raises `OutcomeUnknownException` instead, because the earlier attempt may have landed.

"No hidden queue" means the SDK does not retry backpressure rejections. Admission control is separate: with an adaptive backpressure profile (the default `BALANCED`), initiating calls still take a permit from the shared concurrency gate and their 429/503 responses tighten it, so a call can wait for a permit before it is sent. Use `CAMUNDA_SDK_BACKPRESSURE_PROFILE=LEGACY` to disable that gate.

To retry them instead, set `CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE=true` (or `HttpRetry:RetryInitiationBackpressure`). A 429/503 is then retried with the backoff and budget above (`CAMUNDA_SDK_HTTP_RETRY_*`); once the budget is spent the call still throws `BackpressureException`. This is the Camunda SDK contract decision `initiate.retry-backpressure` ([orchestration-cluster-api-ada#99](https://github.com/camunda/orchestration-cluster-api-ada/issues/99)). To override the setting for specific calls (in either direction), wrap them in `using (CamundaClient.OverrideInitiationBackpressureRetry(true)) { ... }`; the override applies to initiating calls in the current async flow until disposed. Other statuses, job commands and all non-initiating calls are unchanged.

### Job commands

Job commands (`CompleteJobAsync`, `FailJobAsync`, `ThrowJobErrorAsync`) are not idempotent: if a command was applied but the response was lost, a retry gets `404 Job not found`, or acts on a later activation of the job. Whether they are retried depends on the error class and on whether the command is **fenced by a job lease token**.

Error classes:

- **not-applied**: HTTP `429`, `503`, or a connection failure before the request was sent (connection refused, DNS, TLS handshake).
- **unknown**: `500`, `502`, `504`, a client timeout, or a connection lost after the request was sent. The command may have been applied.

| Command                   | Lease token present           | No lease token                                                             |
| ------------------------- | ----------------------------- | -------------------------------------------------------------------------- |
| `completeJob`             | Retry not-applied and unknown | Retry not-applied and unknown                                              |
| `failJob`                 | Retry not-applied and unknown | Retry not-applied only (default). Unknown is governed by the switch below. |
| `throwError` (BPMN error) | Retry not-applied and unknown | Same as `failJob`                                                          |

On Camunda 8.10+, a job worker created with `WithLease = true` activates jobs with a lease, and each job carries `JobLeaseToken`. The worker sends the token on complete, fail and throwError. When you issue a command yourself, pass the `ActivatedJob` (`client.CompleteJobAsync(job, ...)`, `FailJobAsync(job, ...)`, `ThrowJobErrorAsync(job, ...)`) and the token is attached for you. A command with the current token is applied; a stale token is rejected with `409`, so a retry can never act on another worker's activation. `completeJob` is always safe to retry: the handler's work is done, and a late completion only completes the job early (the other worker then gets `404`).

Outcome of a retry:

- `404` on a retry (any command): the first attempt landed, or the job is gone. Treated as done, logged at debug.
- `409` on a retry of a leased command: the job was re-activated (stale token). Treated as done, logged at info.
- Retries exhausted: the SDK does **not** send `failJob` (the engine is unreachable, so it would fail the same way). It logs one warning, "job <key>: <command> outcome unknown after N attempts; the job will time out and be re-activated".

An error from the SDK's own job command is never turned into `failJob`. `failJob` is only sent for errors thrown by your handler's code. A `404`/`409` on a first attempt is logged at warning level without a stack trace.

**Handlers must be idempotent.** When a command's outcome is unknown, the job times out and is re-activated, and your handler runs again. This is already true under at-least-once delivery.

#### Unfenced `failJob` / `throwError` after an unknown outcome

| Setting                                | Env var                                     | Default | Values                |
| -------------------------------------- | ------------------------------------------- | ------- | --------------------- |
| `JobCommandRetry:UnfencedFailAndError` | `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED`        | `off`   | `off`, `within-lease` |
| `JobCommandRetry:LeaseMarginMs`        | `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS` | `2000`  | milliseconds          |

- `off` (default): an unfenced `failJob`/`throwError` is not retried after an unknown outcome.
- `within-lease`: it is retried, but only while this worker can still hold the job: retries stop at `deadline - margin`, with `deadline` from the activated job. A `failJob`/`throwError` called by job key from inside a job worker handler, for the job that handler is processing, inherits that activation's deadline and worker settings and is retried the same way. A standalone by-key call (outside a handler, or for another job) carries no deadline and is not retried.

Whenever the deadline is known, every retry of an unfenced `failJob`/`throwError` (also one after a `429`/`503`) is checked against `deadline - margin` immediately before it is sent, after the backoff and any token acquisition. A retry that would leave at or after that point is dropped unsent, and the previous attempt's error is reported.

The trade-off: before the job deadline no other worker can hold the job, so a retry that lands only shortens the time until the job is re-activated or the error path is taken. After the deadline another worker may have re-activated the job, and a late retry would fail or error-throw that worker's activation. That is why retries stop at the deadline and there is no `always` value. Jobs activated without `WithLease` are unfenced, so the default leaves their `failJob` behaviour unchanged.

A job worker can override both values with `JobWorkerConfig.JobCommandRetry`. Precedence: per-worker option, then explicit client config, then environment, then the default `off`.

<!-- snippet-source: docs/examples/ReadmeExamples.cs | regions: JobCommandRetry -->

```csharp
client.CreateJobWorker(new JobWorkerConfig
{
    JobType = "payment",
    JobTimeoutMs = 30_000,
    JobCommandRetry = new JobCommandRetryOptions
    {
        UnfencedFailAndError = UnfencedJobCommandRetry.WithinLease,
        LeaseMarginMs = 5_000,
    },
}, async (job, ct) =>
{
    await SendNotification(job.GetVariables<NotificationInput>()!, ct);
});
```

All other operations keep the retry policy above.

| Variable                                    | Default | Description                                                                                                                                                                                                                                                         |
| ------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS`       | `3`     | Total attempts (initial + retries)                                                                                                                                                                                                                                  |
| `CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS`      | `100`   | Base backoff delay (ms)                                                                                                                                                                                                                                             |
| `CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS`       | `2000`  | Maximum backoff cap (ms)                                                                                                                                                                                                                                            |
| `CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME`         | `false` | Resend non-idempotent `createProcessInstance` after an unknown outcome (500/502/504, timeout or reset after send). Off: one attempt, then `OutcomeUnknownException`. Per call: `CreateProcessInstanceWithUnknownOutcomeRetryAsync(body, retryUnknownOutcome: true)` |
| `CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE` | `false` | Retry initiating calls (`createProcessInstance`, `createDeployment`, `publishMessage`, `broadcastSignal`) on 429/503 within the budget above. Off: one attempt, then `BackpressureException`.                                                                       |

## Transport pool

Every REST call is admitted through the client's transport pool before it is sent (Camunda SDK contract decisions `transport.pool-overflow`, `transport.capacity` and `transport.reuse`, [orchestration-cluster-api-ada#108](https://github.com/camunda/orchestration-cluster-api-ada/issues/108)). At most `CAMUNDA_SDK_HTTP_MAX_IN_FLIGHT` requests (default `256`) are on the wire at once, and the client's HTTP connection pool is sized to carry exactly that many, so an admitted request never waits in the HTTP library's own queue. The pool sizes the HTTP library's connection limit; the HTTP library itself opens, reuses and closes the connections, and the SDK does not observe those closes.

A call over the cap waits in the SDK (`CAMUNDA_SDK_HTTP_OVERFLOW=BLOCK`, the default) for up to `CAMUNDA_SDK_HTTP_MAX_WAIT_MS` (default `30000`), or raises at once (`FAIL_FAST`). Either way a refused call throws `TransportPoolExhaustedException` (with `Cap` and `WaitedMs`); it was never sent. With a caller-supplied `HttpMessageHandler` or `HttpClient`, admission still applies but the connection pool is yours to configure.

A terminal job command (complete, fail, throw error) the pool refuses is not given up at once (contract decision `transport.pool-rejected-command`, [orchestration-cluster-api-ada#124](https://github.com/camunda/orchestration-cluster-api-ada/issues/124)): it is retried with the HTTP retry backoff (`CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS` / `CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS`) while the retry would still be sent before the job's lease deadline, so a pending activation long poll cannot make a finished handler's command fail unsent. Only then, or when the job's deadline is unknown, does it throw `TransportPoolExhaustedException`. Every other request keeps the fail-fast behaviour above.

| Variable                         | Default | Description                               |
| -------------------------------- | ------- | ----------------------------------------- |
| `CAMUNDA_SDK_HTTP_MAX_IN_FLIGHT` | `256`   | REST requests in flight at once (1–10000) |
| `CAMUNDA_SDK_HTTP_OVERFLOW`      | `BLOCK` | `BLOCK` or `FAIL_FAST`                    |
| `CAMUNDA_SDK_HTTP_MAX_WAIT_MS`   | `30000` | Longest `BLOCK` wait for a slot (ms)      |

## Global Backpressure (Adaptive Concurrency)

The client includes an adaptive backpressure manager that throttles the number of in-flight operations when the cluster signals resource exhaustion. It complements (not replaces) per-request HTTP retry.

### Signals Considered

An HTTP response is treated as a backpressure signal when it matches one of:

- `429` (Too Many Requests) — always
- `503` with `title === "RESOURCE_EXHAUSTED"`
- `500` whose RFC 9457 / 7807 `detail` text contains `RESOURCE_EXHAUSTED`

All other 5xx variants are treated as non-retryable (fail fast) and do **not** influence the adaptive gate.

### How It Works

1. The gate starts unlimited. The first backpressure signal caps it at `CAMUNDA_SDK_BACKPRESSURE_INITIAL_MAX` (default 16), and every signal reduces the cap by the soft factor (70% by default, rounded up).
2. Requests already in flight when the cap drops still count against it, so the gate never overshoots the new cap.
3. Repeated consecutive signals escalate severity to `severe`, applying a stronger reduction factor (50%).
4. Successful (non-backpressure) completions trigger recovery checks, at most once per recovery interval: while still under pressure the cap steps back up by `recoveryStep` towards the initial cap; once healthy it grows by 3/2.
5. Quiet periods (no signals for a configurable decay interval) downgrade severity and reset the consecutive counter. After 30 seconds healthy the gate returns to unlimited.
6. Job commands (complete, fail, throwError) free capacity: they never wait for a permit and never feed the gate.

The policy is intentionally conservative: it only engages after genuine pressure signals and recovers gradually to avoid oscillation.

### Configuration

| Variable                                        | Default    | Description                                             |
| ----------------------------------------------- | ---------- | ------------------------------------------------------- |
| `CAMUNDA_SDK_BACKPRESSURE_PROFILE`              | `BALANCED` | Preset profile (see below)                              |
| `CAMUNDA_SDK_BACKPRESSURE_INITIAL_MAX`          | `16`       | Bootstrap concurrency cap                               |
| `CAMUNDA_SDK_BACKPRESSURE_SOFT_FACTOR`          | `70`       | Percentage multiplier on soft backpressure (70 → 0.70×) |
| `CAMUNDA_SDK_BACKPRESSURE_SEVERE_FACTOR`        | `50`       | Percentage multiplier on severe backpressure            |
| `CAMUNDA_SDK_BACKPRESSURE_RECOVERY_INTERVAL_MS` | `1000`     | Interval between passive recovery checks (ms)           |
| `CAMUNDA_SDK_BACKPRESSURE_RECOVERY_STEP`        | `1`        | Permits regained per recovery interval                  |
| `CAMUNDA_SDK_BACKPRESSURE_DECAY_QUIET_MS`       | `2000`     | Quiet period to downgrade severity (ms)                 |
| `CAMUNDA_SDK_BACKPRESSURE_FLOOR`                | `1`        | Minimum concurrency floor while degraded                |
| `CAMUNDA_SDK_BACKPRESSURE_SEVERE_THRESHOLD`     | `3`        | Consecutive signals required to enter severe state      |

### Profiles

Profiles supply coordinated defaults. Any explicitly set env var overrides the profile value.

| Profile        | initialMax | softFactor% | severeFactor% | recoveryMs | recoveryStep | quietDecayMs | floor | severeThreshold | Use case                     |
| -------------- | ---------- | ----------- | ------------- | ---------- | ------------ | ------------ | ----- | --------------- | ---------------------------- |
| `BALANCED`     | 16         | 70          | 50            | 1000       | 1            | 2000         | 1     | 3               | General workloads            |
| `CONSERVATIVE` | 12         | 60          | 40            | 1200       | 1            | 2500         | 1     | 2               | Tighter capacity constraints |
| `AGGRESSIVE`   | 24         | 80          | 60            | 800        | 2            | 1500         | 2     | 4               | High throughput scenarios    |
| `LEGACY`       | —          | —           | —             | —          | —            | —            | —     | —               | Observe-only (no gating)     |

Select via environment:

```bash
CAMUNDA_SDK_BACKPRESSURE_PROFILE=AGGRESSIVE
```

Override individual knobs on top of a profile:

```bash
CAMUNDA_SDK_BACKPRESSURE_PROFILE=AGGRESSIVE
CAMUNDA_SDK_BACKPRESSURE_INITIAL_MAX=32
```

The `LEGACY` profile disables adaptive gating entirely — signals are still tracked for observability but no concurrency limits are applied. Use this to opt out of backpressure management while retaining per-request retry.

### Inspecting State Programmatically

<!-- snippet-source: docs/examples/ReadmeExamples.cs | regions: BackpressureState -->

```csharp
var state = client.GetBackpressureState();
// state.Severity: "healthy", "soft", or "severe"
// state.Consecutive: consecutive backpressure signals observed
// state.PermitsMax: current concurrency cap (null while unlimited, or when LEGACY)
```

## Eventual Consistency

Built-in polling for eventually consistent endpoints with configurable wait times and predicates.
