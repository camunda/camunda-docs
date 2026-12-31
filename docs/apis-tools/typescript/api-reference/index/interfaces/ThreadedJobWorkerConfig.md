---
title: "Interface: ThreadedJobWorkerConfig<In, Out, Headers>"
sidebar_label: "ThreadedJobWorkerConfig<In, Out, Headers>"
mdx:
  format: md
---

# Interface: ThreadedJobWorkerConfig\<In, Out, Headers\>

Configuration for a threaded job worker.
Same as JobWorkerConfig but replaces `jobHandler` with `handlerModule`.

## Extends

- `AuthFailureBackoffWorkerConfig`

## Type Parameters

### In

`In` _extends_ `z.ZodTypeAny` = `any`

### Out

`Out` _extends_ `z.ZodTypeAny` = `any`

### Headers

`Headers` _extends_ `z.ZodTypeAny` = `any`

## Properties

### authFailureBackoffJitter?

```ts
authFailureBackoffJitter?: AuthBackoffJitter;
```

Jitter applied to the auth-failure backoff window. Default `'none'` (the kernel window as is).

#### Inherited from

`AuthFailureBackoffWorkerConfig.authFailureBackoffJitter`

---

### authFailureBackoffMaxMs?

```ts
authFailureBackoffMaxMs?: number;
```

Ceiling (ms) of the client-shared auth-failure backoff. Default `60000` (1 minute).

#### Inherited from

`AuthFailureBackoffWorkerConfig.authFailureBackoffMaxMs`

---

### authFailureBackoffMinMs?

```ts
authFailureBackoffMinMs?: number;
```

Floor (ms) of the client-shared backoff after activation is rejected with 401/403. Default `2000`.

#### Inherited from

`AuthFailureBackoffWorkerConfig.authFailureBackoffMinMs`

---

### authFailureReminderMs?

```ts
authFailureReminderMs?: number;
```

Minimum interval (ms) between "credentials still rejected" reminder logs. Default `300000`.

#### Inherited from

`AuthFailureBackoffWorkerConfig.authFailureReminderMs`

---

### autoStart?

```ts
autoStart?: boolean;
```

Immediately start polling for work - default `true`

---

### customHeadersSchema?

```ts
customHeadersSchema?: Headers;
```

Zod schema for custom headers in the activated job

---

### fetchVariables?

```ts
fetchVariables?: In extends ZodTypeAny<unknown, unknown, $ZodTypeInternals<unknown, unknown>> ? Extract<keyof output<In>, string>[] : string[];
```

Optional list of variable names to fetch during activation

---

### handlerModule

```ts
handlerModule: string;
```

Absolute or relative path to a JS/TS module that exports a default handler function.
The function signature must be: `(job, client) => Promise<JobActionReceipt>`

---

### inputSchema?

```ts
inputSchema?: In;
```

Zod schema for variables in the activated job

---

### jobCommandRetry?

```ts
jobCommandRetry?: Partial<JobCommandRetryConfig>;
```

Job-command retry rule for this worker; overrides the client config. See
[JobWorkerConfig.jobCommandRetry](JobWorkerConfig.md#jobcommandretry).

---

### jobTimeoutMs?

```ts
jobTimeoutMs?: number;
```

Job activation timeout in ms — default `60000`. Overridden by CAMUNDA_WORKER_TIMEOUT env var.

---

### jobType

```ts
jobType: string;
```

Zeebe job type

---

### maxParallelJobs?

```ts
maxParallelJobs?: number;
```

Concurrency limit — default `10`. Overridden by CAMUNDA_WORKER_MAX_CONCURRENT_JOBS env var.

---

### outputSchema?

```ts
outputSchema?: Out;
```

Zod schema for variables in the complete command

---

### pollBackoffMaxMs?

```ts
pollBackoffMaxMs?: number;
```

Ceiling (ms) of the between-failed-poll exponential backoff. Default `60000` (Ada `activate.error-backoff`).

---

### pollBackoffMinMs?

```ts
pollBackoffMinMs?: number;
```

Floor (ms) of the exponential backoff applied between _failed_ activation
requests (connection refused, connect timeout, broker restart, LAN blip …).
The first retry waits ≈ this/2–this ms; subsequent consecutive failures
double the window up to [pollBackoffMaxMs](#pollbackoffmaxms), with jitter, and reset to
zero on the first successful (or empty) poll. Default `2000` (Ada `activate.error-backoff`). Set to `0` to disable backoff (failed polls then fall back to [pollIntervalMs](#pollintervalms) rather than retrying immediately).

---

### pollIntervalMs?

```ts
pollIntervalMs?: number;
```

Delay (ms) before re-polling after an empty activation (Ada `activate.empty-pacing`). Re-polls immediately after a batch with jobs. Default `100`.

---

### pollTimeoutMs?

```ts
pollTimeoutMs?: number;
```

The request will be completed when at least one job is activated or after the requestTimeout.
If the requestTimeout = 0, the request will be completed after a default configured timeout in the broker.
To immediately complete the request when no job is activated set the requestTimeout to a negative value

---

### startupJitterMaxSeconds?

```ts
startupJitterMaxSeconds?: number;
```

Maximum random delay (in seconds) before the worker starts polling.
When multiple application instances restart simultaneously, this spreads out
initial activation requests to avoid saturating the server.
`0` (the default) means no delay.

---

### tenantFilter?

```ts
tenantFilter?: TenantFilterEnum;
```

Tenant filtering strategy for activation. See [JobWorkerConfig.tenantFilter](JobWorkerConfig.md#tenantfilter).

---

### tenantIds?

```ts
tenantIds?: (string | TenantId)[];
```

Tenants to activate jobs for. See [JobWorkerConfig.tenantIds](JobWorkerConfig.md#tenantids).

---

### threadPoolSize?

```ts
threadPoolSize?: number;
```

Number of threads in the shared pool (used only when the pool is first created;
subsequent workers share the existing pool).
Default: number of CPU cores available to the process.

---

### validateSchemas?

```ts
validateSchemas?: boolean;
```

Validate any provided input, output, customheader schema
default: false

---

### withLease?

```ts
withLease?: boolean;
```

Activate jobs with a lease — default `false`.

When `true`, each activated job is assigned a distinct, opaque lease token
(`ActivatedJobResult.jobLeaseToken`) that is automatically threaded back into the
fenced `complete` / `fail` / `error` commands. See [JobWorkerConfig.withLease](JobWorkerConfig.md#withlease).

Note: the threaded `jobHandler` intentionally keeps the base job shape
(`jobLeaseToken` remains optional/nullable); the token is threaded back into
fenced commands automatically, so handlers do not read it directly.

---

### workerName?

```ts
workerName?: string;
```

Optional explicit name
