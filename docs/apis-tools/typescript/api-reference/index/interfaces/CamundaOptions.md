---
title: "Interface: CamundaOptions"
sidebar_label: "CamundaOptions"
mdx:
  format: md
---

# Interface: CamundaOptions

## Extended by

- [`CamundaEffectOptions`](../../effect/interfaces/CamundaEffectOptions.md)

## Properties

### \_\_camundaComponent?

```ts
__camundaComponent?: "CamundaCore" | "CamundaClient";
```

**`Internal`**

Explicit component discriminator for support diagnostics. Set only by SDK-internal
subclasses: `CamundaClientBase` passes `'CamundaClient'` so the construction log names
the real component even when a consumer subclasses the public `CamundaCore` (where
`new.target !== CamundaCore` alone could not distinguish core-subclass from client).

---

### authProvider?

```ts
authProvider?: AuthProvider;
```

Bring-your-own authentication. When set, the SDK calls `authProvider.getAuthHeaders()`
before every HTTP request and adds each returned header that the request does not
already carry. The configured `CAMUNDA_AUTH_STRATEGY` (BASIC / BEARER / OAUTH / NONE) is
not used while a provider is set (its credentials are not required, and the hydrated
config reports `NONE`); mTLS settings still apply. Returned header values are redacted
from logs and telemetry.
Caching and refreshing credentials is the provider's job.

While a provider is set:

- Redirects are refused: every request uses `redirect: 'error'` (same-origin too), because
  fetch forwards custom headers across origins. A redirecting gateway fails (no 3xx): client
  methods throw a `NetworkSdkError` whose `cause` is the fetch `TypeError`. The Falcon topology probe does the same when the provider returns
  headers other than `Authorization` (the worker then falls back to REST).
- `configure()` keeps the provider unless a new one is passed; it cannot be removed. Create a
  new client to return to `CAMUNDA_AUTH_STRATEGY`.
- The hydrated config reports `CAMUNDA_AUTH_STRATEGY` as `NONE`.
- An invalid returned header name or value rejects the request: client methods throw a
  `ValidationSdkError` ("authProvider returned an invalid header name or value; request
  refused") whose `cause` is a sanitized `TypeError` that has no cause of its own.
- Error bodies of non-2xx responses are rewritten: provider values are redacted, and the
  body may be reduced to Problem Details fields.

---

### clock?

```ts
clock?: Clock;
```

---

### config?

```ts
config?: Partial<{
  CAMUNDA_AUTH_STRATEGY: "OAUTH" | "NONE" | "BASIC" | "BEARER";
  CAMUNDA_BASIC_AUTH_PASSWORD: string | SecretLike;
  CAMUNDA_BASIC_AUTH_USERNAME: string;
  CAMUNDA_BEARER_TOKEN: string | SecretLike;
  CAMUNDA_CLIENT_ID: string;
  CAMUNDA_CLIENT_SECRET: string | SecretLike;
  CAMUNDA_DEFAULT_TENANT_ID: string;
  CAMUNDA_FALCON_CONNECT_TIMEOUT_MS: number;
  CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS: number;
  CAMUNDA_JOB_COMMAND_RETRY_UNFENCED: "off" | "within-lease";
  CAMUNDA_MTLS_CA: string;
  CAMUNDA_MTLS_CA_PATH: string;
  CAMUNDA_MTLS_CERT: string;
  CAMUNDA_MTLS_CERT_PATH: string;
  CAMUNDA_MTLS_KEY: string | SecretLike;
  CAMUNDA_MTLS_KEY_PASSPHRASE: string | SecretLike;
  CAMUNDA_MTLS_KEY_PATH: string;
  CAMUNDA_OAUTH_CACHE_DIR: string;
  CAMUNDA_OAUTH_GRANT_TYPE: string;
  CAMUNDA_OAUTH_RETRY_BASE_DELAY_MS: number;
  CAMUNDA_OAUTH_RETRY_MAX: number;
  CAMUNDA_OAUTH_SCOPE: string;
  CAMUNDA_OAUTH_TIMEOUT_MS: number;
  CAMUNDA_OAUTH_URL: string;
  CAMUNDA_REST_ADDRESS: string;
  CAMUNDA_REST_ADDRESS_EXACT: boolean;
  CAMUNDA_SDK_BACKPRESSURE_DECAY_QUIET_MS: number;
  CAMUNDA_SDK_BACKPRESSURE_FLOOR: number;
  CAMUNDA_SDK_BACKPRESSURE_HEALTHY_RECOVERY_MULTIPLIER: number;
  CAMUNDA_SDK_BACKPRESSURE_INITIAL_MAX: number;
  CAMUNDA_SDK_BACKPRESSURE_MAX_WAITERS: number;
  CAMUNDA_SDK_BACKPRESSURE_PROFILE: "BALANCED" | "CONSERVATIVE" | "AGGRESSIVE" | "LEGACY";
  CAMUNDA_SDK_BACKPRESSURE_RECOVERY_INTERVAL_MS: number;
  CAMUNDA_SDK_BACKPRESSURE_RECOVERY_STEP: number;
  CAMUNDA_SDK_BACKPRESSURE_SEVERE_FACTOR: number;
  CAMUNDA_SDK_BACKPRESSURE_SEVERE_THRESHOLD: number;
  CAMUNDA_SDK_BACKPRESSURE_SOFT_FACTOR: number;
  CAMUNDA_SDK_BACKPRESSURE_UNLIMITED_AFTER_HEALTHY_MS: number;
  CAMUNDA_SDK_EVENTUAL_POLL_DEFAULT_MS: number;
  CAMUNDA_SDK_HTTP_KEEP_ALIVE_TIMEOUT_MS: number;
  CAMUNDA_SDK_HTTP_MAX_CONNECTIONS: number;
  CAMUNDA_SDK_HTTP_POOL_MAX_WAIT_MS: number;
  CAMUNDA_SDK_HTTP_POOL_OVERFLOW: "BLOCK" | "FAIL_FAST";
  CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS: number;
  CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS: number;
  CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS: number;
  CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT: string;
  CAMUNDA_SDK_INITIATION_MAX_WAIT_MS: string;
  CAMUNDA_SDK_INITIATION_OVERFLOW: string;
  CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE: boolean;
  CAMUNDA_SDK_LOG_LEVEL: "trace" | "error" | "silent" | "warn" | "info" | "debug" | "silly";
  CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME: boolean;
  CAMUNDA_SDK_TELEMETRY_CORRELATION: boolean;
  CAMUNDA_SDK_TELEMETRY_LOG: boolean;
  CAMUNDA_SDK_VALIDATION: string;
  CAMUNDA_SUPPORT_LOG_ENABLED: boolean;
  CAMUNDA_SUPPORT_LOG_FILE_PATH: string;
  CAMUNDA_SUPPORT_LOGGER: boolean;
  CAMUNDA_TENANT_IDS: string;
  CAMUNDA_TOKEN_AUDIENCE: string;
  CAMUNDA_USER_AGENT: string;
  CAMUNDA_WORKER_MAX_CONCURRENT_JOBS: number;
  CAMUNDA_WORKER_NAME: string;
  CAMUNDA_WORKER_REQUEST_TIMEOUT: number;
  CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS: number;
  CAMUNDA_WORKER_TIMEOUT: number;
  CAMUNDA_WORKER_TRANSPORT: "auto" | "falcon" | "rest";
}>;
```

---

### env?

```ts
env?: Record<string, string | undefined>;
```

---

### fetch?

```ts
fetch?: (input, init?) => Promise<Response>;
```

Transport-injection seam (public, stable API). When set, this function fully replaces the
network: every outbound HTTP request — generated operations, job-worker activation and job
commands, and the OAuth token exchange done by the auth interceptor — is sent through it, and
the global `fetch` is never called. This covers HTTP traffic only: with
`CAMUNDA_WORKER_TRANSPORT=auto` (when advertised) or `falcon`, workers use a WebSocket that
bypasses `fetch`; set `CAMUNDA_WORKER_TRANSPORT=rest` to keep worker traffic on it. SDK layers (User-Agent, mTLS dispatcher, telemetry) wrap
it, so it is always the innermost call. `configure()` preserves it unless a new `fetch` is
passed, which replaces it. Omit it to use the global `fetch`.

#### Parameters

##### input

`RequestInfo` \| `URL`

##### init?

`RequestInit`

#### Returns

`Promise`\<`Response`\>

---

### jobCommandRetry?

```ts
jobCommandRetry?: Partial<JobCommandRetryConfig>;
```

Job-command retry rule (explicit client config; wins over `config` and the environment):

- `unfencedFailAndError`: `'off'` (default) or `'within-lease'` — retry of failJob /
  throwJobError without a lease token after an unknown outcome
  (`CAMUNDA_JOB_COMMAND_RETRY_UNFENCED`).
- `leaseMarginMs`: stop `within-lease` retries this long before the job deadline
  (default 2000; `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS`).

Every activation this client receives is tracked in a client-wide job-lease registry:
once its timeout is changed through `updateJob` / `updateJobsBatchOperation` (by any
caller on this client), a newer activation of the same job arrives, or the client may
have missed an activation of its type, its unfenced fail/error commands are no longer
retried (see docs/design/job-lease-tracking.md).

---

### jobLeaseMaxPendingAgeMs?

```ts
jobLeaseMaxPendingAgeMs?: number;
```

Maximum age (ms) of a pending lease invalidation that cannot otherwise retire (an
unknown-outcome `updateJob` on a job never confirmed removed). After this long the entry
retires so the registry's `overflow` barrier can clear. **Opt-in; disabled by default**
(`Infinity`). Residual risk when enabled: an unknown-outcome update processed by the
server after the entry aged out can shorten the lease of a later activation that is no
longer retry-fenced. Must be a positive number (or `Infinity`).

---

### log?

```ts
log?: object;
```

#### level?

```ts
level?: LogLevel;
```

#### transport?

```ts
transport?: LogTransport;
```

---

### random?

```ts
random?: RandomSource;
```

---

### retryInitiationBackpressure?

```ts
retryInitiationBackpressure?: boolean;
```

Retry initiating calls (`createProcessInstance`, `createDeployment`, `publishMessage`,
`broadcastSignal`) on HTTP 429/503 with the normal HTTP retry backoff and budget
(`CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE`; wins over `config` and the environment).
Default `false`: such a call is sent once and raises a `BackpressureSdkError`.

---

### retryUnknownOutcome?

```ts
retryUnknownOutcome?: boolean;
```

Retry non-idempotent creates (`createProcessInstance`, `createDeployment`,
`publishMessage`, `broadcastSignal`) after an unknown outcome (HTTP 502/504, or a
transport error after the request was sent) with the normal HTTP retry backoff and
budget (`CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME`; wins over `config` and the environment).
A retry may apply the call twice. Default `false`: such a call is not retried and raises
an `OutcomeUnknownSdkError`.

---

### supportLogger?

```ts
supportLogger?: SupportLogger;
```

---

### telemetry?

```ts
telemetry?: object;
```

#### correlation?

```ts
correlation?: boolean;
```

#### hooks?

```ts
hooks?: TelemetryHooks;
```

#### mirrorToLog?

```ts
mirrorToLog?: boolean;
```

---

### throwOnError?

```ts
throwOnError?: boolean;
```
