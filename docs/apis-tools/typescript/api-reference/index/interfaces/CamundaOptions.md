---
title: "Interface: CamundaOptions"
sidebar_label: "CamundaOptions"
mdx:
  format: md
---

# Interface: CamundaOptions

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
  CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS: number;
  CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS: number;
  CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS: number;
  CAMUNDA_SDK_LOG_LEVEL: "trace" | "error" | "silent" | "warn" | "info" | "debug" | "silly";
  CAMUNDA_SDK_TELEMETRY_CORRELATION: boolean;
  CAMUNDA_SDK_TELEMETRY_LOG: boolean;
  CAMUNDA_SDK_VALIDATION: string;
  CAMUNDA_SUPPORT_LOG_ENABLED: boolean;
  CAMUNDA_SUPPORT_LOG_FILE_PATH: string;
  CAMUNDA_SUPPORT_LOGGER: boolean;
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
