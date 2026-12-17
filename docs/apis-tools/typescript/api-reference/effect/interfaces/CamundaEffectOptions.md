---
title: "Interface: CamundaEffectOptions"
sidebar_label: "CamundaEffectOptions"
mdx:
  format: md
---

# Interface: CamundaEffectOptions

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

Options for [createCamundaEffectClient](../functions/createCamundaEffectClient.md): the client options plus observability switches.

## Extends

- [`CamundaOptions`](../../index/interfaces/CamundaOptions.md)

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

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`__camundaComponent`](../../index/interfaces/CamundaOptions.md#__camundacomponent)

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

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`authProvider`](../../index/interfaces/CamundaOptions.md#authprovider)

---

### clock?

```ts
clock?: Clock;
```

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`clock`](../../index/interfaces/CamundaOptions.md#clock)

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
  CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS: number;
  CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS: number;
  CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS: number;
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

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`config`](../../index/interfaces/CamundaOptions.md#config)

---

### env?

```ts
env?: Record<string, string | undefined>;
```

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`env`](../../index/interfaces/CamundaOptions.md#env)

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

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`fetch`](../../index/interfaces/CamundaOptions.md#fetch)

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

`within-lease` is bounded by the activation's original deadline only. A timeout
shortened through `updateJob` / `updateJobsBatchOperation` is not tracked (see
https://github.com/camunda/orchestration-cluster-api-js/issues/940).

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`jobCommandRetry`](../../index/interfaces/CamundaOptions.md#jobcommandretry)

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

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`log`](../../index/interfaces/CamundaOptions.md#log)

---

### observability?

```ts
readonly observability?: CamundaEffectObservabilityOptions;
```

Metrics, tracing and logging integration with Effect. Everything is on by default;
see [CamundaEffectObservabilityOptions](CamundaEffectObservabilityOptions.md).

---

### random?

```ts
random?: RandomSource;
```

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`random`](../../index/interfaces/CamundaOptions.md#random)

---

### retryInitiationBackpressure?

```ts
retryInitiationBackpressure?: boolean;
```

Retry initiating calls (`createProcessInstance`, `createDeployment`, `publishMessage`,
`broadcastSignal`) on HTTP 429/503 with the normal HTTP retry backoff and budget
(`CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE`; wins over `config` and the environment).
Default `false`: such a call is sent once and raises a `BackpressureSdkError`.

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`retryInitiationBackpressure`](../../index/interfaces/CamundaOptions.md#retryinitiationbackpressure)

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

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`retryUnknownOutcome`](../../index/interfaces/CamundaOptions.md#retryunknownoutcome)

---

### supportLogger?

```ts
supportLogger?: SupportLogger;
```

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`supportLogger`](../../index/interfaces/CamundaOptions.md#supportlogger)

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

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`telemetry`](../../index/interfaces/CamundaOptions.md#telemetry)

---

### throwOnError?

```ts
throwOnError?: boolean;
```

#### Inherited from

[`CamundaOptions`](../../index/interfaces/CamundaOptions.md).[`throwOnError`](../../index/interfaces/CamundaOptions.md#throwonerror)
