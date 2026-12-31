---
title: "Variable: CamundaMetrics"
sidebar_label: "CamundaMetrics"
mdx:
  format: md
---

# Variable: CamundaMetrics

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

```ts
const CamundaMetrics: object;
```

The Effect `Metric`s the `/effect` client and worker record. Read them with
`Metric.value` / `Metric.snapshot`, or export them with any Effect metrics exporter.

Attributes:

- HTTP metrics: `method`, `status_class` (`2xx`…`5xx`, or `network` / `abort`).
- Operation metrics: `operation` (the client method name), `outcome` (`success` / `failure`).
- Retry metric: `operation`, `reason`.
- Job metrics: `job_type`.

## Type Declaration

### backpressureBackoffMs

```ts
readonly backpressureBackoffMs: Gauge<number>;
```

Current backoff delay applied before acquiring a permit at the floor, in ms.

### backpressurePermitsCurrent

```ts
readonly backpressurePermitsCurrent: Gauge<number>;
```

Permits currently held against the backpressure cap.

### backpressurePermitsMax

```ts
readonly backpressurePermitsMax: Gauge<number>;
```

Backpressure concurrency cap. `-1` while the gate is unlimited (not capping).

### backpressureSeverity

```ts
readonly backpressureSeverity: Gauge<number>;
```

Backpressure severity: `0` healthy, `1` soft, `2` severe.

### backpressureWaiters

```ts
readonly backpressureWaiters: Gauge<number>;
```

Calls queued waiting for a backpressure permit.

### httpRequestDuration

```ts
readonly httpRequestDuration: Histogram<number>;
```

Duration of one HTTP attempt, in milliseconds.

### httpRequests

```ts
readonly httpRequests: Counter<number>;
```

HTTP attempts sent by the SDK (each retry is one more attempt).

### httpRetries

```ts
readonly httpRetries: Counter<number>;
```

HTTP retries scheduled by the SDK's retry policy.

### jobHandlerDuration

```ts
readonly jobHandlerDuration: Histogram<number>;
```

Job handler duration (including in-process retries), in milliseconds.

### jobsActivated

```ts
readonly jobsActivated: Counter<number>;
```

Jobs activated by the Effect worker.

### jobsCompleted

```ts
readonly jobsCompleted: Counter<number>;
```

Jobs the handler completed (`completeJob` sent).

### jobsDefect

```ts
readonly jobsDefect: Counter<number>;
```

Jobs whose handler died with an unexpected defect.

### jobsFailed

```ts
readonly jobsFailed: Counter<number>;
```

Jobs failed back with a `RetryableJobError` (`failJob` sent).

### jobsTerminal

```ts
readonly jobsTerminal: Counter<number>;
```

Jobs ended with a `TerminalJobError` (`throwJobError` sent).

### operationDuration

```ts
readonly operationDuration: Histogram<number>;
```

Duration of one client operation in milliseconds, including retries and
backpressure waits. With `operation=activateJobs` it is the activation round trip.
