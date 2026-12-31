---
title: "Interface: CamundaConfig"
sidebar_label: "CamundaConfig"
mdx:
  format: md
---

# Interface: CamundaConfig

## Properties

### \_\_raw

```ts
__raw: Record<string, string | Secret | undefined>;
```

---

### auth

```ts
auth: object;
```

#### basic?

```ts
basic?: object;
```

##### basic.password?

```ts
password?: Secret;
```

##### basic.username?

```ts
username?: string;
```

#### bearer?

```ts
bearer?: object;
```

##### bearer.token?

```ts
token?: Secret;
```

#### strategy

```ts
strategy: AuthStrategy;
```

---

### backpressure

```ts
backpressure: object;
```

#### decayQuietMs

```ts
decayQuietMs: number;
```

#### enabled

```ts
enabled: boolean;
```

#### floor

```ts
floor: number;
```

#### healthyRecoveryMultiplier

```ts
healthyRecoveryMultiplier: number;
```

#### initialMax

```ts
initialMax: number;
```

#### maxWaiters

```ts
maxWaiters: number;
```

#### observeOnly

```ts
observeOnly: boolean;
```

#### profile

```ts
profile: string;
```

#### recoveryIntervalMs

```ts
recoveryIntervalMs: number;
```

#### recoveryStep

```ts
recoveryStep: number;
```

#### severeFactor

```ts
severeFactor: number;
```

#### severeThreshold

```ts
severeThreshold: number;
```

#### softFactor

```ts
softFactor: number;
```

#### unlimitedAfterHealthyMs

```ts
unlimitedAfterHealthyMs: number;
```

---

### defaultTenantId

```ts
defaultTenantId: string;
```

---

### eventual?

```ts
eventual?: object;
```

#### pollDefaultMs

```ts
pollDefaultMs: number;
```

---

### falcon?

```ts
falcon?: object;
```

Job-worker transport selection (Falcon, issue #843).

#### connectTimeoutMs?

```ts
connectTimeoutMs?: number;
```

#### transport

```ts
transport: "auto" | "falcon" | "rest";
```

---

### httpPool

```ts
httpPool: object;
```

Node connection pool of the client's shared undici Agent (issue #1037).

#### keepAliveTimeoutMs

```ts
keepAliveTimeoutMs: number;
```

#### maxConnections

```ts
maxConnections: number;
```

#### maxWaitMs?

```ts
maxWaitMs?: number;
```

#### overflow?

```ts
overflow?: "BLOCK" | "FAIL_FAST";
```

Over the in-flight cap: wait (BLOCK, up to maxWaitMs) or fail at once (issue #1071).

---

### httpRetry

```ts
httpRetry: object;
```

#### baseDelayMs

```ts
baseDelayMs: number;
```

#### maxAttempts

```ts
maxAttempts: number;
```

#### maxDelayMs

```ts
maxDelayMs: number;
```

---

### initiationLimiter

```ts
initiationLimiter: object;
```

Initiation limiter knobs (CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT / _OVERFLOW / _MAX_WAIT_MS).
maxInFlight 0 (default) disables the limiter; invalid values fall back to the defaults.

#### maxInFlight

```ts
maxInFlight: number;
```

#### maxWaitMs

```ts
maxWaitMs: number;
```

#### overflow

```ts
overflow: "failFast" | "block";
```

---

### initiationRetryBackpressure

```ts
initiationRetryBackpressure: boolean;
```

Retry initiating calls on 429/503 (CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE, default
false: fail fast with a BackpressureSdkError).

---

### jobCommandRetry

```ts
jobCommandRetry: object;
```

Job-command retry rule for unfenced failJob/throwJobError (issue #744).

#### leaseMarginMs

```ts
leaseMarginMs: number;
```

#### unfencedFailAndError

```ts
unfencedFailAndError: "off" | "within-lease";
```

---

### logLevel

```ts
logLevel: "trace" | "error" | "silent" | "warn" | "info" | "debug";
```

---

### mtls?

```ts
mtls?: object;
```

#### ca?

```ts
ca?: string;
```

#### caPath?

```ts
caPath?: string;
```

#### cert?

```ts
cert?: string;
```

#### certPath?

```ts
certPath?: string;
```

#### key?

```ts
key?: Secret;
```

#### keyPassphrase?

```ts
keyPassphrase?: Secret;
```

#### keyPath?

```ts
keyPath?: string;
```

---

### oauth

```ts
oauth: object;
```

#### cacheDir?

```ts
cacheDir?: string;
```

#### clientId?

```ts
clientId?: string;
```

#### clientSecret?

```ts
clientSecret?: Secret;
```

#### grantType

```ts
grantType: string;
```

#### oauthUrl

```ts
oauthUrl: string;
```

#### retry

```ts
retry: object;
```

##### retry.baseDelayMs

```ts
baseDelayMs: number;
```

##### retry.max

```ts
max: number;
```

#### scope?

```ts
scope?: string;
```

#### timeoutMs

```ts
timeoutMs: number;
```

---

### restAddress

```ts
restAddress: string;
```

---

### restAddressExact

```ts
restAddressExact: boolean;
```

---

### retryUnknownOutcome

```ts
retryUnknownOutcome: boolean;
```

Retry non-idempotent creates after an unknown outcome (CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME,
default false: no retry, OutcomeUnknownSdkError).

---

### supportLog?

```ts
supportLog?: object;
```

#### enabled

```ts
enabled: boolean;
```

#### filePath

```ts
filePath: string;
```

---

### telemetry?

```ts
telemetry?: object;
```

#### correlation

```ts
correlation: boolean;
```

#### log

```ts
log: boolean;
```

---

### tenantIds

```ts
tenantIds: string[];
```

Tenants job workers activate for: CAMUNDA_TENANT_IDS split on commas, untrimmed (workers
trim entries and drop blanks). Empty when unset.

---

### tokenAudience

```ts
tokenAudience: string;
```

---

### userAgent?

```ts
userAgent?: string;
```

Application user agent appended after the SDK identifier (CAMUNDA_USER_AGENT).

---

### validation

```ts
validation: object;
```

#### raw

```ts
raw: string;
```

#### req

```ts
req: ValidationMode;
```

#### res

```ts
res: ValidationMode;
```

---

### workerDefaults?

```ts
workerDefaults?: object;
```

#### jobTimeoutMs?

```ts
jobTimeoutMs?: number;
```

#### maxParallelJobs?

```ts
maxParallelJobs?: number;
```

#### pollTimeoutMs?

```ts
pollTimeoutMs?: number;
```

#### startupJitterMaxSeconds?

```ts
startupJitterMaxSeconds?: number;
```

#### workerName?

```ts
workerName?: string;
```
