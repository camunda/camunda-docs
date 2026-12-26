---
id: transient-retry
title: "Transient retry"
sidebar_label: "Transient retry"
sidebar_position: 12
mdx:
  format: md
---

# Transient retry

:::caution Technical Preview
The Go SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

Retries are layered _below_ backpressure in the `http.RoundTripper` chain, so a
retried request is still subject to the concurrency limiter and cannot amplify a
load spike:

```go
// Transient failures (429, 502, 503, 504 and network errors) are retried with
// exponential backoff and full jitter. Non-transient 4xx are never retried, nor is a
// 504 that reports a probe as over (WORKER_DID_NOT_ANSWER, SECRET_RESOLUTION_TIMEOUT).
client, err := camunda.New(
	camunda.WithRetry(camunda.RetryConfig{
		MaxAttempts: 5,
		BaseDelay:   100 * time.Millisecond,
		MaxDelay:    5 * time.Second,
	}),
)
```

Only transient failures are retried. A `400`, `403`, or `404` is returned to you
immediately — retrying a request the server has definitively rejected wastes time
and hides the real error.

## Initiating calls on 429 / 503 (fail fast)

Initiating calls — `CreateProcessInstance`, `CreateDeployment` (deployResource),
`PublishMessage` and `BroadcastSignal` — **fail fast** on backpressure by default:
a `429` or `503` answer is not retried. The call is sent once and returns a
`*camunda.BackpressureError` (`errors.Is(err, camunda.ErrBackpressure)`), distinct
from a terminal `*camunda.APIError` and from `*camunda.OutcomeUnknownError`. The
server did not apply the request, so the application decides whether to slow
down, shed or retry: the SDK keeps no hidden queue on the producer path.

To have the SDK retry them with the normal retry backoff and budget, opt in with
`CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE=true` (backoff and budget from
`CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS`, `CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS` and
`CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS`), `camunda.WithRetryInitiationBackpressure(true)`
per client, or `camunda.ContextWithRetryInitiationBackpressure(ctx, true)` per call
(the per-call override wins). When the budget is spent the call still returns a
`*camunda.BackpressureError`. Other calls, job commands and the unknown-outcome
rule for creates are unchanged.

## Job commands (complete, fail, throw error)

Job commands are **not idempotent**: if a command was applied but its response
was lost, a retry gets `404 Job not found`. Whether a retry is safe depends on
whether the command is **fenced by a job lease token**.

Jobs activated with `withLease` (`WithJobLease(true)` / `WithStreamJobLease(true)`)
carry a lease token, and the SDK sends it on complete, fail and throw-error. The
engine (8.10+) applies a command bearing the current token, rejects one bearing a
stale token with `409` (the job was re-activated), and rejects a command without a
token on a leased job. A token therefore makes a retried command safe: if the first
attempt landed, the retry gets `404` or `409` and cannot act on another worker's
activation. When you hold the `*Job`, use `CompleteActivatedJob`,
`FailActivatedJob` and `ThrowActivatedJobError` so the token is sent; with the
generated `CompleteJob` / `FailJob` / `ThrowJobError` set `JobLeaseToken` in the
request body yourself.

Failures fall into two classes:

- **not-applied**: `429`, `503`, or a connection failure before the request was
  sent (connect refused, DNS, TLS handshake). Always retried.
- **unknown**: `502`, `504`, a read timeout, or a connection reset after the
  request was sent. The command may have been applied. Any other `5xx`
  except `503` (e.g. `500`) also counts as unknown and is retried the same way,
  over REST, the gRPC stream and FALCON alike.
  A response whose body cannot be read (truncated or reset), whatever its
  status, is unknown too: the error is returned as a `*camunda.ResponseBodyError`
  (which also matches `*camunda.APIError` for its status) and is attributed to the
  command, never to the handler, so it neither fails the job nor uses up its
  retries.

| Command       | Lease token present           | No lease token                                                 |
| ------------- | ----------------------------- | -------------------------------------------------------------- |
| `completeJob` | Retry not-applied and unknown | Retry not-applied and unknown                                  |
| `failJob`     | Retry not-applied and unknown | Retry not-applied only (default); unknown per the switch below |
| `throwError`  | Retry not-applied and unknown | Same as `failJob`                                              |

`completeJob` is always safe to retry: the handler's side effects are done and the
completion only reports them. If a retry lands after another worker re-activated
the job, that worker gets `404` on its own completion — ordinary at-least-once
behaviour. An unfenced `failJob`/`throwError` is different: once the lease has
expired, a late retry could fail or error-throw another worker's activation.

Retries use the transient retry policy above (attempt limit and jittered backoff).
Their outcome:

- `404` on a retry: the first attempt landed or the job is gone. Treated as done
  (logged at debug); not an error.
- `409` on a retry of a leased command: the job was re-activated. Treated as
  superseded (logged at info); not an error.
- Retries exhausted after an unknown outcome: one warning, "job <key>: <command>
  outcome unknown after N attempts; the job will time out and be re-activated".
  No `failJob` is sent — the engine is unreachable, so it would fail the same way.

An error from a job command (including its retries) is never turned into a
`failJob` for that job. `failJob` is sent only for errors returned by the handler.
When the handler itself sent a terminal command for its job (`complete`, `fail`
or `throwError`) that may have been applied (it succeeded, or its outcome is
unknown), the worker sends no second terminal command, whatever the handler
returns: no automatic complete when it returns normally, and no automatic
`failJob` / `throwError` when it returns an error or panics. The worker consults
the per-activation command ledger before every automatic command and logs the
skip at debug level.

The `*ActivatedJob` helpers (`CompleteActivatedJob`, `FailActivatedJob`,
`ThrowActivatedJobError`) always record their command in the job's ledger,
whatever context they are called with (`context.Background()` included) and
whatever HTTP client the SDK uses. Only a recorded terminal command suppresses
the automatic one: an unrelated handler error (or panic) with no recorded
command that may have been applied still triggers the automatic `failJob`. The
generated `CompleteJob` / `FailJob` / `ThrowJobError` are recorded only when sent
with the handler's context (or one derived from it) through the SDK's transport
chain; a fresh context or a client built with `WithHTTPClient` bypasses the
ledger, so prefer the helpers. To customise HTTP, use `WithTransport`, which
keeps the SDK chain.

> **Behaviour change (11.0.0-alpha):** earlier versions sent the automatic
> `failJob` when a handler panicked after sending its own terminal command. The
> rule is the same across all Camunda SDKs
> (https://github.com/camunda/orchestration-cluster-api-go/issues/262).

An activation gets **at most one terminal command**. A handler command sent with
the handler's context is refused with `camunda.ErrTerminalCommandRefused`, and
nothing is sent, when an earlier one for the same job may have been applied, when
another is still in flight, or after the handler has returned. A command still in
flight when the handler returns decides the job, so the worker sends nothing.
Commands sent with a context not derived from the handler's are not tracked.

Each worker resolves its job-command retry configuration once, when it is built,
into a value it owns. Later changes to the client's `Config()` or to a shared
option value do not reach it.

**Handlers must be idempotent.** When a job command's outcome stays unknown, the
job times out and is activated again, so the handler runs again. This is already
the case under at-least-once delivery.

### Unfenced `failJob` / `throwError` after an unknown outcome

`WithJobCommandRetry(camunda.JobCommandRetryConfig{...})` (client),
`CAMUNDA_JOB_COMMAND_RETRY_UNFENCED` / `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS`
(environment), and `WithWorkerJobCommandRetry` / `WithStreamJobCommandRetry` (per
worker) set `UnfencedFailAndError`:

- `off` (default, `camunda.UnfencedRetryOff`): never retry them after an unknown
  outcome.
- `within-lease` (`camunda.UnfencedRetryWithinLease`): retry them only while this
  worker can still hold the job, stopping at the job deadline minus `LeaseMargin`
  (default 2 s). In this mode every retry of such a command, including a retry
  after a not-applied failure, stops at that point.

The trade-off: before the deadline no other worker can hold the job, so a retry
that lands only makes the job available again sooner (fail) or takes the error
path the handler chose (throw error) instead of waiting out the timeout. After the
deadline the job may belong to another worker, so retries stop there; the margin
covers clock skew and request latency. `within-lease` buys faster recovery at the
cost of trusting the local clock against the job deadline.

A retry after an unknown outcome is also sent only while no newer activation of
the same job is known to this client: once one of its workers has activated the
job again, the old activation's lost `failJob`/`throwError` is not retried.

**Unfenced mode cannot guarantee exclusive ownership.** The deadline cutoff and
the newer-activation check only use what this client knows: another client or
process may already hold the job (for example after clock skew larger than the
margin, or an early timeout), and a retry can then fail or error-throw that
activation. Activate with a job lease token (`withLease`) when a command must
never act on another worker's activation.

Precedence: per-worker option, then client option, then environment, then `off`.
The client copies the setting when it is built, and each worker resolves its own
copy when it is created; changing the `*Config` afterwards affects neither.
Camunda 8 jobs activated without `withLease` are unfenced, so with the default
their `failJob` behaviour is unchanged.

The gRPC streaming worker applies the same rule to its gRPC commands
(`RESOURCE_EXHAUSTED` → not applied; `DEADLINE_EXCEEDED` / `UNAVAILABLE` /
`UNKNOWN` / `INTERNAL` → unknown; `NOT_FOUND` and, on a leased command,
`FAILED_PRECONDITION` on a retry → done). Other operations keep the transient
retry policy above.
