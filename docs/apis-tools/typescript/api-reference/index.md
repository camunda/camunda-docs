---
title: "TypeScript SDK API Reference"
sidebar_label: "Overview"
sidebar_position: 0
mdx:
  format: md
---

# Camunda 8 Orchestration Cluster TypeScript SDK

[![npm](https://img.shields.io/npm/v/@camunda8/orchestration-cluster-api)](https://www.npmjs.com/package/@camunda8/orchestration-cluster-api)
[![npm downloads](https://img.shields.io/npm/dw/@camunda8/orchestration-cluster-api)](https://www.npmjs.com/package/@camunda8/orchestration-cluster-api)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](https://github.com/camunda/orchestration-cluster-api-js/blob/main/LICENSE)
[![GitHub release](https://img.shields.io/github/v/release/camunda/orchestration-cluster-api-js)](https://github.com/camunda/orchestration-cluster-api-js/releases)

<!-- WARNING: The content and specific structure of this file drives Docusaurus generation in camunda-docs. Also, code examples are injected during build. Please refer to MAINTAINER.md before editing. -->

Type‑safe, promise‑based client for the Camunda 8 Orchestration Cluster REST API.

## Highlights

- Strong TypeScript models (requests, responses, discriminated unions)
- Branded key types to prevent mixing IDs at compile time
- Optional request/response schema validation (Zod) via a single env variable
- OAuth2 client‑credentials & Basic auth (token cache, early refresh, jittered retry, singleflight)
- Optional mTLS (Node) with inline or \*\_PATH environment variables
- Cancelable promises for all operations
- Eventual consistency helper for polling endpoints
- Immutable, deep‑frozen configuration accessible through a factory‑created client instance
- Automatic body-level tenantId defaulting: if a request body supports an optional tenantId and you omit it, the SDK fills it from CAMUNDA_DEFAULT_TENANT_ID (path params are never auto-filled)
- Automatic transient HTTP retry (429, 503, network) with exponential backoff + full jitter (configurable via CAMUNDA_SDK_HTTP_RETRY\*). Non-retryable 500s fail fast. Initiating calls (create process instance, deploy, publish message, broadcast signal) fail fast on 429/503 with a typed `BackpressureSdkError` unless you opt in (see [Initiating Calls Under Backpressure](#initiating-calls-under-backpressure-429--503)), and are not retried after an unknown outcome such as a 504 (see [Creates With an Unknown Outcome](#creates-with-an-unknown-outcome-504--502--500)). Job commands are retried only when not applied (see [Job Command Retries](#job-command-retries-complete--fail--error)).
- Per-method retry override: disable or customize retry policy on any individual API call without changing global settings

## Install

```bash
npm install @camunda8/orchestration-cluster-api
```

Runtime support:

- Node 22+ (`engines.node` is `>=22`). Post-quantum TLS needs a Node build with OpenSSL 3.5+ (official Node 22.20.0+ or 24.5.0+) — see [Post-quantum TLS](#post-quantum-tls).
- Modern browsers (Chromium, Firefox, Safari) – global `fetch` & `File` available

For older Node versions supply a fetch ponyfill AND a `File` shim (or upgrade). For legacy browsers, add a fetch polyfill (e.g. `whatwg-fetch`).

### Versioning

This SDK has a different release cadence from the Camunda server. Features and fixes land in the SDK during a server release.

The major version of the SDK signals a 1:1 type coherence with the server API for a Camunda minor release.

SDK version `n.y.z` -> server version `8.n`, so the type surface of SDK version 9.y.z matches the API surface of Camunda 8.9.

Using a later SDK version, for example: SDK version 10.y.z with Camunda 8.9, means that the SDK contains additive surfaces that are not guaranteed at runtime, and the compiler cannot warn of unsupported operations.

Using an earlier SDK version, for example: SDK version 9.y.z with Camunda 8.10, results in slightly degraded compiler reasoning: exhaustiveness checks cannot be guaranteed by the compiler for any extended surfaces (principally, enums with added members).

In the vast majority of use-cases, this will not be an issue; but you should be aware that using the matching SDK major version for the server minor version provides the strongest compiler guarantees about runtime reliability.

**Recommended approach**:

- Check the [CHANGELOG](https://github.com/camunda/orchestration-cluster-api-js/releases).
- As a sanity check during server version upgrade, rebuild applications with the matching SDK major version to identify any affected runtime surfaces.

## Migrating from 8.8

SDK 9.x (for Camunda 8.9) introduces two categories of breaking type changes relative to SDK 8.x (for Camunda 8.8). Neither change affects runtime behavior — existing code that compiled against 8.x will run identically — but the compiler will flag type mismatches until you update.

### Search results: optional → required fields

The search result types changed several fields from **optional** to **required**:

**`SearchQueryPageResponse` (page metadata)**

| Field               | SDK 8.x (Camunda 8.8)         | SDK 9.x (Camunda 8.9)              |
| ------------------- | ----------------------------- | ---------------------------------- |
| `totalItems`        | `totalItems?: number`         | `totalItems: number`               |
| `hasMoreTotalItems` | `hasMoreTotalItems?: boolean` | `hasMoreTotalItems: boolean`       |
| `endCursor`         | `endCursor?: EndCursor`       | `endCursor: EndCursor \| null`     |
| `startCursor`       | `startCursor?: StartCursor`   | `startCursor: StartCursor \| null` |

**`*SearchQueryResult` types (result containers)**

| Field   | SDK 8.x (Camunda 8.8)            | SDK 9.x (Camunda 8.9)           |
| ------- | -------------------------------- | ------------------------------- |
| `items` | `items?: T[]`                    | `items: T[]`                    |
| `page`  | `page?: SearchQueryPageResponse` | `page: SearchQueryPageResponse` |

This reflects upstream OpenAPI spec changes where these fields are now always present in the response, with `null` indicating "no value" for cursors rather than being absent.

**What to change**: Update code that checks for these fields using optional chaining or `undefined` comparisons. The `items` array and `page` object are now always present, so optional chaining on them is unnecessary:

<!-- snippet-exempt: migration example showing before/after patterns -->

```ts
// Before (8.x) — checking for undefined
if (result.page?.endCursor !== undefined) {
  nextPage(result.page.endCursor);
}
const count = result.items?.length ?? 0;

// After (9.x) — page and items are always present; check cursors for null
if (result.page.endCursor !== null) {
  nextPage(result.page.endCursor);
}
const count = result.items.length;
```

If you have a custom `PagedResponse` type, update its `page` shape to match:

<!-- snippet-exempt: migration example showing type definition update -->

```ts
// Before (8.x)
type PagedResponse<T> = {
  items?: T[];
  page?: {
    totalItems?: number;
    endCursor?: string;
    startCursor?: string;
    hasMoreTotalItems?: boolean;
  };
};

// After (9.x)
type PagedResponse<T> = {
  items: T[];
  page: {
    totalItems: number;
    endCursor: EndCursor | null;
    startCursor: StartCursor | null;
    hasMoreTotalItems: boolean;
  };
};
```

### Branded key types for `tenantId`

The `tenantId` field on request types (e.g. `CreateDeploymentData`) changed from `string` to the branded `TenantId` type. A plain `string` is no longer assignable:

<!-- snippet-exempt: migration example showing branded type usage -->

```ts
import { TenantId } from "@camunda8/orchestration-cluster-api";

// Before (8.x) — plain string worked
await camunda.createDeployment({
  tenantId: "my-tenant",
  resources: [file],
});

// After (9.x) — use the branded type helper
await camunda.createDeployment({
  tenantId: TenantId.assumeExists("my-tenant"),
  resources: [file],
});
```

`TenantId.assumeExists()` validates the string against the tenant ID pattern and returns a branded value. The branded value is just a string at runtime, but `assumeExists()` performs validation and can throw if the input is malformed. See [Branded Keys](#branded-keys) for more on this pattern.

> **Tip**: If your tenant ID comes from a validated source (environment variable, config file), call `TenantId.assumeExists()` once at startup and pass the branded value throughout your application.

## Migrating from 8.9

SDK 10.x (for Camunda 8.10) promotes several identifier fields from plain `string` to **branded types**, changes the `getResourceContent` response from a string to an object, and makes `BatchOperationItemResponse.processInstanceKey` nullable. Nothing was removed or renamed, and the wire format is unchanged.

**→ See [MIGRATION.md](https://github.com/camunda/orchestration-cluster-api-js/blob/main/MIGRATION.md) for the full guide**, including the complete list of affected fields.

The common case is branding an identifier at the boundary:

<!-- snippet-source: examples/readme.ts | regions: V9ToV10Migration -->

```ts
// v9 — plain strings were accepted
// await camunda.assignRoleToGroup({
//   roleId: 'developer',
//   groupId: 'engineering',
// });

// v10 — use the branded type helpers at the boundary
await camunda.assignRoleToGroup({
  roleId: RoleId.assumeExists("developer"),
  groupId: GroupId.assumeExists("engineering"),
});
```

Each branded type has an `.assumeExists()` method that validates the string and returns the branded value. Validation runs at call time and can throw if the input is malformed, so call it once at the boundary (startup, config parsing, API response) and pass the branded value through your application. See [Branded Keys](#branded-keys) for more on this pattern.

## Quick Start (Zero‑Config – Recommended)

Keep configuration out of application code. Let the factory read `CAMUNDA_*` variables from the environment (12‑factor style). This makes rotation, secret management, and environment promotion safer & simpler.

<!-- snippet-source: examples/readme-imports.txt,examples/readme.ts | regions: ReadmeDefaultImport+ReadmeQuickStart -->

```ts
import createCamundaClient from "@camunda8/orchestration-cluster-api";

// Zero‑config construction: reads CAMUNDA_* from process.env. If no configuration is present, defaults to Camunda 8 Run on localhost.
const camunda = createCamundaClient();

const topology = await camunda.getTopology();
console.log("Brokers:", topology.brokers?.length ?? 0);
```

Typical `.env` (example):

```bash
CAMUNDA_REST_ADDRESS=https://cluster.example   # SDK will use https://cluster.example/v2/... unless /v2 already present
# CAMUNDA_REST_ADDRESS_EXACT=true               # optional (specialized): suppress the /v2 suffix (trailing slashes/whitespace are still normalized) — only for gateway/reverse-proxy base paths
CAMUNDA_AUTH_STRATEGY=OAUTH
CAMUNDA_CLIENT_ID=***
CAMUNDA_CLIENT_SECRET=***
CAMUNDA_DEFAULT_TENANT_ID=<default>   # optional: override default tenant resolution
CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS=4  # optional: total attempts (initial + 3 retries)
CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS=100  # optional: base backoff (ms)
CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS=2000  # optional: cap (ms)
```

> Prefer environment / secret manager injection over hard‑coding values in source. Treat the SDK like a leaf dependency: construct once near process start, pass the instance where needed.

> **Why zero‑config?**
>
> - Separation of concerns: business code depends on an interface, not on secret/constants wiring.
> - 12‑Factor alignment: config lives in the environment → simpler promotion (dev → staging → prod).
> - Secret rotation & incident response: rotate credentials without a code change or redeploy of application containers built with baked‑in values.
> - Immutable start: single hydration pass prevents drift / mid‑request mutations.
> - Test ergonomics: swap an `.env.test` (or injected vars) without touching source; create multiple clients for multi‑tenant tests.
> - Security review: fewer code paths handling secrets; scanners & vault tooling work at the boundary.
> - Deploy portability: same artifact runs everywhere; only the environment differs.
> - Observability clarity: configuration diffing is an ops concern, not an application code diff.

### Advanced: Programmatic Overrides

Use only when you must supply or mutate configuration dynamically (e.g. multi‑tenant routing, tests, ephemeral preview environments) or in the browser. Keys mirror their `CAMUNDA_*` env names.

<!-- snippet-source: examples/readme.ts | regions: ReadmeOverrides -->

```ts
const camunda = createCamundaClient({
  config: {
    CAMUNDA_REST_ADDRESS: "https://cluster.example",
    CAMUNDA_AUTH_STRATEGY: "BASIC",
    CAMUNDA_BASIC_AUTH_USERNAME: "alice",
    CAMUNDA_BASIC_AUTH_PASSWORD: "secret",
  },
});
```

### Advanced: Custom Fetch Implementation

Inject a custom `fetch` to add tracing, mock responses, instrumentation, circuit breakers, or to redirect the SDK to an in-process transport (for example a test kit that serves the REST API from an embedded engine).

`fetch` is a public, stable transport-injection seam:

- **Signature:** `(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>` — the standard WHATWG `fetch` shape.
- **Fully replaces the network.** Every outbound HTTP request the client makes goes through it: generated operations, job-worker activation and job commands, and the OAuth token exchange performed by the auth interceptor. The global `fetch` is not called. This covers HTTP traffic only: with `CAMUNDA_WORKER_TRANSPORT=auto` (when the cluster advertises it) or `falcon`, job workers open a WebSocket that does not go through `fetch`. Set `CAMUNDA_WORKER_TRANSPORT=rest` to keep all worker traffic on the injected transport.
- **Composes with the SDK's own layers.** User-Agent, mTLS dispatcher and telemetry wrappers are applied _over_ your function; your function is always the innermost call.
- **Survives reconfiguration.** `client.configure({...})` keeps the injected `fetch` unless you pass a new `fetch`, which then replaces it.
- Omitting it uses the global `fetch`, as before.

<!-- snippet-source: examples/readme.ts | regions: ReadmeCustomFetch -->

```ts
const camunda = createCamundaClient({
  fetch: (input, init) => {
    // inspect / modify request here
    return fetch(input, init);
  },
});
```

### Reconfiguration At Runtime (Rare)

You can call `client.configure({ config: { ... } })` to re‑hydrate. The exposed `client.getConfig()` stays `Readonly` and deep‑frozen. Prefer creating a new client instead of mutating a shared one in long‑lived services.

## Validation

This allows you to validate that requests to the API from your application and responses from the API have the expected types and shape declared in the type system.

This protects your application from runtime bugs or errors in the type system leading to undefined states hitting your business logic.

Recommended to use `fanatical` or `strict` in development and then switch to `strict` or `warn` in production.

Or you can just YOLO it and leave it on `none` all the time.

Controlled by `CAMUNDA_SDK_VALIDATION` (or `config` override). Grammar:

```
none | warn | strict | req:<mode>[,res:<mode>] | res:<mode>[,req:<mode>]
<mode> = none|warn|strict|fanatical
```

Examples:

```bash
CAMUNDA_SDK_VALIDATION=warn           # warn on both
CAMUNDA_SDK_VALIDATION=req:strict,res:warn # strict on requests, warn on responses
CAMUNDA_SDK_VALIDATION=none
```

Behavior:

- `none` - no validation performed
- `warn` - emit warning on invalid shape
- `strict` - fail on type mismatch or missing required fields
- `fanatical` - fail on type mismatch, missing required fields, or unknown additional fields

> **Note on `int64` fields**: The upstream OpenAPI spec declares some fields (e.g. `totalItems`, `timeout`, `timestamp`) as `integer` with `format: int64`. The TypeScript types map these to `number`. JSON responses also deserialize as `number` (with precision loss beyond `Number.MAX_SAFE_INTEGER`). The Zod schemas use `z.coerce.number().int()` for these fields, preserving the integer constraint while keeping the runtime type aligned with TypeScript. All validation modes (`none`, `warn`, `strict`, `fanatical`) return `number`.

## Per-Method Retry Override

Every API method accepts an optional trailing `options` parameter that lets you override or disable the global retry policy for that single call.

### Disable Retry for a Single Call

<!-- snippet-source: examples/readme.ts | regions: ReadmeDisableRetry -->

```ts
// This call will not retry on transient errors
await camunda.completeJob({ jobKey }, { retry: false });
```

### Override Specific Retry Settings

Pass a partial `HttpRetryPolicy` to override individual fields. Unspecified fields inherit from the global configuration.

<!-- snippet-source: examples/readme.ts | regions: ReadmeRetryOverride -->

```ts
// More aggressive retry for this operation only
await camunda.createProcessInstance(
  { processDefinitionId },
  { retry: { maxAttempts: 8, maxDelayMs: 5000 } }
);

// Minimal retry: single retry with short backoff
await camunda.getTopology({ retry: { maxAttempts: 2, baseDelayMs: 50 } });
```

### How It Works

| `options.retry` value | Behavior                                                             |
| --------------------- | -------------------------------------------------------------------- |
| omitted / `undefined` | Uses global policy (`CAMUNDA_SDK_HTTP_RETRY_*` env vars)             |
| `false`               | Disables retry entirely (single attempt, no backoff)                 |
| `{ maxAttempts: 5 }`  | Merges with global policy — only the specified fields are overridden |

The `HttpRetryPolicy` fields available for override:

| Field         | Type     | Description                             |
| ------------- | -------- | --------------------------------------- |
| `maxAttempts` | `number` | Total attempts (initial + retries)      |
| `baseDelayMs` | `number` | Base delay for exponential backoff (ms) |
| `maxDelayMs`  | `number` | Maximum delay cap (ms)                  |

## Initiating Calls Under Backpressure (429 / 503)

Initiating calls start new work on the cluster: `createProcessInstance`, `createDeployment` (including `deployResourcesFromFiles`), `publishMessage` and `broadcastSignal`. When the cluster answers one of them with HTTP `429` or `503`, the SDK **does not retry it by default**. The call is sent once and rejects with a typed `BackpressureSdkError`, so no hidden queue builds up inside the SDK on the producer path. The request was not applied, so your code can decide to wait, shed load or retry.

`BackpressureSdkError` is distinct from `HttpSdkError` (terminal and other statuses) and from errors marked `outcomeUnknown: true` (the request may have been applied, for example after a 504). It carries `status`, `operationId`, `attempts` and, when the opt-in budget was spent, `exhausted: true`.

To have the SDK retry initiating calls on 429/503, opt in. Retries then use the normal HTTP retry backoff and budget (`CAMUNDA_SDK_HTTP_RETRY_*`, or a per-call `retry` override); a spent budget still raises `BackpressureSdkError`.

| Setting                                             | Client option                       | Environment variable                             |
| --------------------------------------------------- | ----------------------------------- | ------------------------------------------------ |
| Retry initiating calls on 429/503 (default `false`) | `retryInitiationBackpressure: true` | `CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE=true` |

<!-- snippet-exempt: short configuration and error-handling illustration -->

```ts
import {
  createCamundaClient,
  isBackpressureSdkError,
} from "@camunda8/orchestration-cluster-api";

const client = createCamundaClient(); // default: fail fast on 429/503
try {
  await client.createProcessInstance({ processDefinitionId: "order" as any });
} catch (e) {
  if (isBackpressureSdkError(e)) {
    // Not applied: back off and try again later, or shed load.
  }
}

// Opt in to SDK retries for initiating calls:
const retrying = createCamundaClient({ retryInitiationBackpressure: true });
```

Job commands and all other calls keep their own retry rules. This follows the Camunda SDK contract rows `initiate.fail-fast` and `initiate.retry-backpressure` (https://github.com/camunda/orchestration-cluster-api-ada/issues/99).

## Creates With an Unknown Outcome (504 / 502 / 500)

The same initiating calls are not idempotent. A `504` is the gateway's `DEADLINE_EXCEEDED`: the broker may already have applied the call, so resending `createProcessInstance` can start a second instance. When one of these calls ends with an **unknown outcome** (any 5xx other than `503`, or a connection reset / read timeout after the request was sent), the SDK **does not retry it by default** and rejects with a typed `OutcomeUnknownSdkError` (`outcomeUnknown: true`, plus `status`, `operationId` and `attempts`). Catch it to reconcile, for example by searching for the instance by business key. A transport error _before_ the request was sent (connection refused, DNS failure) was not applied and is still retried. Searches and other idempotent reads are unaffected.

To accept possible duplicates and retry anyway, opt in. A `502`, a `504` or a transport error after send is then retried with the normal HTTP retry backoff and budget; a spent budget still raises `OutcomeUnknownSdkError`, and so does a later rejection after an unknown attempt.

| Setting                                                  | Client option               | Environment variable                     |
| -------------------------------------------------------- | --------------------------- | ---------------------------------------- |
| Retry creates after an unknown outcome (default `false`) | `retryUnknownOutcome: true` | `CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME=true` |

<!-- snippet-exempt: short configuration and error-handling illustration -->

```ts
import {
  createCamundaClient,
  isOutcomeUnknownSdkError,
} from "@camunda8/orchestration-cluster-api";

const client = createCamundaClient(); // default: no retry after an unknown outcome
try {
  await client.createProcessInstance({ processDefinitionId: "order" as any });
} catch (e) {
  if (isOutcomeUnknownSdkError(e)) {
    // May have been applied: look the instance up before creating it again.
  }
}

// Opt in to retries (may create duplicates):
const retrying = createCamundaClient({ retryUnknownOutcome: true });
```

This follows the Camunda SDK retry contract for non-idempotent calls (https://github.com/camunda/orchestration-cluster-api-ada/issues/87).

## Job Command Retries (complete / fail / error)

Job commands (`completeJob`, `failJob`, `throwJobError`, and the `job.complete()` / `job.fail()` / `job.error()` helpers) are not idempotent: if a command was applied but its response was lost, a retry gets `404 Job not found`. Whether a job command is retried depends on whether it carries a **job lease token** (`jobLeaseToken`). A job activated with a lease (`withLease: true` on the worker or on `activateJobs`, Camunda 8.10+) gets a token. Job workers and the activated job's helpers (`job.complete()`, `job.fail()`, `job.error()`, `job.modifyJobTimeout()`) send it automatically; direct client calls (`client.completeJob(...)`, `client.failJob(...)`, `client.throwJobError(...)`, `client.updateJob(...)`) send only the body you pass, so include the activated job's `jobLeaseToken` yourself. The engine rejects a command with a stale token with `409 INVALID_STATE`, so a fenced command cannot act on a newer activation of the same job.

Outcomes:

- **Not applied** — HTTP `429`, HTTP `503`, or a connection failure _before_ the request was sent (connection refused, DNS failure, TLS handshake failure).
- **Unknown** — `504`, `502`, `500`, a read timeout, or a connection reset after the request was sent. The command may have been applied.

| Command         | With a lease token                  | Without a lease token                                      |
| --------------- | ----------------------------------- | ---------------------------------------------------------- |
| `completeJob`   | Retry on not applied and on unknown | Retry on not applied and on unknown                        |
| `failJob`       | Retry on not applied and on unknown | Retry on not applied; on unknown only if the switch allows |
| `throwJobError` | Retry on not applied and on unknown | Same as `failJob`                                          |

Retries use the HTTP retry policy (`CAMUNDA_SDK_HTTP_RETRY_*`, or the per-call `retry` option). After a retry:

- `404` means the command already landed or the job is gone. It counts as done and is logged at debug level.
- `409` on a leased command means the job was re-activated (superseded). It counts as done and is logged at info level.

**Switch for unfenced `failJob` / `throwJobError`.** A repeated unfenced failure can decrement the job's retries twice or act on a newer activation, so an unknown outcome is not retried by default:

- `off` (default) — never retry them on an unknown outcome.
- `within-lease` — retry until the job deadline minus a margin (`leaseMarginMs`, default `2000`). If the job deadline is unknown, no retry. The cutoff is checked again right before each retry is sent. A negative or non-finite margin disables these retries. After `job.modifyJobTimeout()` the activation deadline is stale, so that job's commands are no longer retried within the lease. The bound is the activation's original deadline: a timeout changed through `updateJob` (or `updateJobsBatchOperation`) is not tracked, so do not shorten a job's timeout that way while relying on `within-lease` retries (full lease tracking: https://github.com/camunda/orchestration-cluster-api-js/issues/940). In the Effect worker, once a newer activation of the same job key arrives, the older activation's commands are no longer retried.

Precedence: per-worker option > client config > environment > default.

| Setting                        | Worker / client option                      | Environment variable                        |
| ------------------------------ | ------------------------------------------- | ------------------------------------------- |
| Switch (`off`, `within-lease`) | `jobCommandRetry: { unfencedFailAndError }` | `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED`        |
| Margin before deadline (ms)    | `jobCommandRetry: { leaseMarginMs }`        | `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS` |

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobCommandRetry -->

```ts
const client = createCamundaClient({
  jobCommandRetry: {
    unfencedFailAndError: "within-lease",
    leaseMarginMs: 5000,
  },
});
client.createJobWorker({
  jobType: "payment",
  withLease: true,
  jobCommandRetry: { unfencedFailAndError: "off" }, // overrides the client setting
  jobHandler: async (job) => job.complete(),
});
// Direct calls: pass the job deadline so `within-lease` can apply.
await client.failJob(
  { jobKey, errorMessage: "x" },
  { jobCommandRetry: { deadline } }
);
```

When a job command's outcome stays unknown, or its retries are exhausted, the job worker **does not send a follow-up `failJob`**. It logs one warning (`job <key>: <command> outcome unknown after <n> attempts; the job will time out and be re-activated`) and frees the slot. A `404` on the first attempt is logged at warn level as `job not found (already completed, failed or timed out)`, and no `failJob` follows.

Any other error from the job's own command (for example a `400`, or a `409` on the first attempt) is not turned into a `failJob` either: it is logged at warn level (`job.command.failed`) and the job times out and is re-activated. Handlers must therefore be idempotent. An error thrown by your handler itself, including a failed command for a _different_ job, still fails the job (`failJob` with `retries - 1`). All other operations keep the retry policy described above.

**Behaviour change:** the worker never sends an automatic terminal command after your handler sent one itself. Each activation runs its terminal commands (`job.complete()`, `job.fail()`, `job.error()`, `job.cancelWorkflow()` and the automatic `failJob`) one at a time through a state machine: _idle_ (nothing sent) → _terminal-sent_ (a command reached the broker, or got an error response such as `400`) → _settled_ (a command may have been applied: it succeeded, its outcome is unknown, or the job is gone). Once settled, every later terminal command for that activation is skipped. A command rejected with an error response leaves your handler free to send another one, but no automatic `failJob` follows it. A command that provably never left the client (for example, its body could not be serialized or failed request validation) does not count, so a later valid command is still sent and, if the handler threw, the automatic `failJob` still follows. A handler error is logged as soon as the handler settles, without waiting for a command it left in flight; `job.autoFail.skipped` is logged at debug level when the automatic `failJob` is skipped. The threaded worker behaves the same: the main thread runs the handler's terminal commands in the order the handler issued them.

## Advanced HTTP Retry: Cockatiel Adapter (Optional)

For advanced resilience patterns beyond per-method overrides — circuit breakers, timeouts, custom classification, combining policies — you can integrate [cockatiel](https://github.com/connor4312/cockatiel).

> **Tip:** For most use cases, per-method retry override (above) is sufficient. Reach for Cockatiel when you need circuit breaking, hedging, or bulkhead controls.

### When To Use Cockatiel

- You want circuit breaking, hedging, timeout, or bulkhead controls
- You want to add custom classification (e.g. retry certain 5xx only on safe verbs)
- You need to compose multiple resilience policies together

### Disable Built‑In HTTP Retries

Set `CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS=1` so the SDK does only the initial attempt; then wrap operations with cockatiel.

### Minimal Example (Single Operation)

<!-- snippet-exempt: uses external cockatiel library -->

```ts
import { createCamundaClient } from "@camunda8/orchestration-cluster-api";
import { retry, ExponentialBackoff, handleAll } from "cockatiel";

const client = createCamundaClient({
  config: {
    CAMUNDA_REST_ADDRESS: "https://cluster.example",
    CAMUNDA_AUTH_STRATEGY: "NONE",
    CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS: 1, // disable SDK automatic retries
  } as any,
});

// Policy: up to 5 attempts total (1 + 4 retries) with exponential backoff & jitter
const policy = retry(handleAll, {
  maxAttempts: 5,
  backoff: new ExponentialBackoff({
    initialDelay: 100,
    maxDelay: 2000,
    jitter: true,
  }),
});

// Wrap getTopology
const origGetTopology = client.getTopology.bind(client);
client.getTopology = (() => policy.execute(() => origGetTopology())) as any;

const topo = await client.getTopology();
console.log(topo.brokers?.length);
```

### Bulk Wrapping All Operations

<!-- snippet-exempt: uses external cockatiel library -->

```ts
import { createCamundaClient } from "@camunda8/orchestration-cluster-api";
import { retry, ExponentialBackoff, handleAll } from "cockatiel";

const client = createCamundaClient({
  config: {
    CAMUNDA_REST_ADDRESS: "https://cluster.example",
    CAMUNDA_AUTH_STRATEGY: "OAUTH",
    CAMUNDA_CLIENT_ID: process.env.CAMUNDA_CLIENT_ID,
    CAMUNDA_CLIENT_SECRET: process.env.CAMUNDA_CLIENT_SECRET,
    CAMUNDA_OAUTH_URL: process.env.CAMUNDA_OAUTH_URL,
    CAMUNDA_TOKEN_AUDIENCE: "zeebe.camunda.io",
    CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS: 1,
  } as any,
});

const retryPolicy = retry(handleAll, {
  maxAttempts: 4,
  backoff: new ExponentialBackoff({
    initialDelay: 150,
    maxDelay: 2500,
    jitter: true,
  }),
});

const skip = new Set([
  "logger",
  "configure",
  "getConfig",
  "withCorrelation",
  "deployResourcesFromFiles",
]);
for (const key of Object.keys(client)) {
  const val: any = (client as any)[key];
  if (typeof val === "function" && !key.startsWith("_") && !skip.has(key)) {
    const original = val.bind(client);
    (client as any)[key] = (...a: any[]) =>
      retryPolicy.execute(() => original(...a));
  }
}

// Now every public operation is wrapped.
```

## Support Logger (Node Only)

For diagnostics during support interactions you can enable an auxiliary file logger that captures a sanitized snapshot of environment & configuration plus selected runtime events.

Enable by setting one of:

```bash
CAMUNDA_SUPPORT_LOG_ENABLED=true        # canonical
```

Optional override for output path (default is `./camunda-support.log` in the current working directory):

```bash
CAMUNDA_SUPPORT_LOG_FILE_PATH=/var/log/camunda-support.log
```

Behavior:

- File is created eagerly on first client construction (one per process; if the path exists a numeric suffix is appended to avoid clobbering).
- Initial preamble includes SDK package version, timestamp, and redacted environment snapshot.
- Secrets (client secret, passwords, mTLS private key, etc.) are automatically masked or truncated.
- Designed to be low‑impact: append‑only, newline‑delimited JSON records may be added in future releases for deeper inspection (current version writes the preamble only unless additional events are wired).

Recommended usage:

```bash
CAMUNDA_SUPPORT_LOG_ENABLED=1 CAMUNDA_SDK_LOG_LEVEL=debug node app.js
```

Keep the file only as long as needed for troubleshooting; it may contain sensitive non‑secret operational metadata. Do not commit it to version control.

To disable, unset the env variable or set `CAMUNDA_SUPPORT_LOG_ENABLED=false`.

Refer to `./docs/CONFIG_REFERENCE.md` for the full list of related environment variables.

### Custom Classification Example

Retry only network errors + 429/503, plus optionally 500 on safe GET endpoints you mark:

<!-- snippet-exempt: uses external cockatiel library -->

```ts
import { retry, ExponentialBackoff, handleWhen } from "cockatiel";

const classify = handleWhen((err) => {
  const status = (err as any)?.status;
  if (status === 429 || status === 503) return true;
  if (status === 500 && (err as any).__opVerb === "GET") return true; // custom tagging optional
  return err?.name === "TypeError"; // network errors from fetch
});

const policy = retry(classify, {
  maxAttempts: 5,
  backoff: new ExponentialBackoff({
    initialDelay: 100,
    maxDelay: 2000,
    jitter: true,
  }),
});
```

### Notes

- Keep SDK retries disabled to prevent duplicate layers.
- SDK synthesizes `Error` objects with a `status` for retry-significant HTTP responses (429, 503, 500), enabling classification.
- You can tag errors (e.g. assign `err.__opVerb`) in a wrapper if verb-level logic is needed.
- For per-operation retry customization without external dependencies, use the built-in [per-method retry override](#per-method-retry-override) instead.

> Combine cockatiel retry with a circuit breaker, timeout, or bulkhead policy for more robust behavior in partial outages.

## Global Backpressure (Adaptive Concurrency)

The client now includes an internal global backpressure manager that adaptively throttles the number of _initiating_ in‑flight operations when the cluster signals resource exhaustion. It complements (not replaces) per‑request HTTP retry.

### Signals Considered

An HTTP response is treated as a backpressure signal when it is classified retryable **and** matches one of:

- `429` (Too Many Requests) – always
- `503` with `title === "RESOURCE_EXHAUSTED"`
- `500` whose RFC 9457 / 7807 `detail` text contains `RESOURCE_EXHAUSTED`

All other 5xx / 503 variants are treated as non‑retryable (fail fast) and do **not** influence the adaptive gate.

### How It Works

1. Normal state starts with effectively unlimited concurrency (no global semaphore enforced) until the first backpressure event.
2. On the first signal the manager boots with a provisional concurrency cap (e.g. 16) and immediately reduces it (soft state).
3. Repeated consecutive signals escalate severity to `severe`, applying a stronger reduction factor.
4. Successful (non‑backpressure) completions trigger passive recovery checks that gradually restore permits over time if the system stays quiet.
5. Quiet periods (no signals for a configurable decay interval) downgrade severity (`severe → soft → healthy`) and reset the consecutive counter when fully healthy.

The policy is intentionally conservative: it only engages after genuine pressure signals and recovers gradually to avoid oscillation.

### Exempt Operations

Certain operations that help drain work or complete execution are _exempt_ from gating so they are never queued behind initiating calls:

- `completeJob`
- `failJob`
- `throwJobError`
- `completeUserTask`
- `activateProbes`
- `answerProbe`

These continue immediately even during severe backpressure to promote system recovery. The probe pair is exempt because `createProbe` holds its permit until a worker answers: if activating and answering queued behind it, a client at concurrency one could never complete its own probe.

### Interaction With HTTP Retry

Per‑request retry still performs exponential backoff + jitter for classified transient errors. The adaptive concurrency layer sits _outside_ retry:

1. A call acquires a permit (unless exempt) before its first attempt.
2. Internal retry re‑attempts happen _within_ the held permit.
3. On final success the permit is released and a healthy hint is recorded (possible gradual recovery).
4. On final failure (non‑retryable or attempts exhausted) the permit is released; a 429 on the terminal attempt still records backpressure.

This design prevents noisy churn (permits would not shrink/expand per retry attempt) and focuses on admission control of distinct logical operations.

### Observability

Enable debug logging (`CAMUNDA_SDK_LOG_LEVEL=debug` or `trace`) to see events emitted under the scoped logger `bp` (e.g. `backpressure.permits.scale`, `backpressure.permits.recover`, `backpressure.severity`). These are trace‑level; use `trace` for the most granular insight.

### Configuration

Current release ships with defaults tuned for conservative behavior. Adaptive gating is controlled by a profile (no separate boolean toggle). Use the `LEGACY` profile for observe‑only mode (no global gating, still records severity). Otherwise choose a tuning profile and optionally override individual knobs.

Tuning environment variables (all optional; defaults shown):

| Variable                                        | Default    | Description                                                                                     |
| ----------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------- |
| `CAMUNDA_SDK_BACKPRESSURE_INITIAL_MAX`          | `16`       | Bootstrap concurrency cap once the first signal is observed (null/unlimited before any signal). |
| `CAMUNDA_SDK_BACKPRESSURE_SOFT_FACTOR`          | `70`       | Percentage multiplier applied on each soft backpressure event (70 => 0.70x permits).            |
| `CAMUNDA_SDK_BACKPRESSURE_SEVERE_FACTOR`        | `50`       | Percentage multiplier when entering or re-triggering in severe state.                           |
| `CAMUNDA_SDK_BACKPRESSURE_RECOVERY_INTERVAL_MS` | `1000`     | Interval between passive recovery checks.                                                       |
| `CAMUNDA_SDK_BACKPRESSURE_RECOVERY_STEP`        | `1`        | Permits regained per recovery interval until reaching the bootstrap cap.                        |
| `CAMUNDA_SDK_BACKPRESSURE_DECAY_QUIET_MS`       | `2000`     | Quiet period to downgrade severity (`severe→soft→healthy`).                                     |
| `CAMUNDA_SDK_BACKPRESSURE_FLOOR`                | `1`        | Minimum concurrency floor while degraded.                                                       |
| `CAMUNDA_SDK_BACKPRESSURE_SEVERE_THRESHOLD`     | `3`        | Consecutive signals required to enter severe state.                                             |
| `CAMUNDA_SDK_BACKPRESSURE_PROFILE`              | `BALANCED` | Preset profile: BALANCED, CONSERVATIVE, AGGRESSIVE, LEGACY (LEGACY = observe-only, no gating).  |

#### Profiles

Profiles supply coordinated defaults when you don't want to reason about individual knobs. Any explicitly set knob env var overrides the profile value.

| Profile      | initialMax | softFactor% | severeFactor% | recoveryIntervalMs | recoveryStep | quietDecayMs | floor | severeThreshold | Intended Use                                                    |
| ------------ | ---------- | ----------- | ------------- | ------------------ | ------------ | ------------ | ----- | --------------- | --------------------------------------------------------------- |
| BALANCED     | 16         | 70          | 50            | 1000               | 1            | 2000         | 1     | 3               | General workloads with moderate spikes                          |
| CONSERVATIVE | 12         | 60          | 40            | 1200               | 1            | 2500         | 1     | 2               | Protect cluster under tighter capacity / cost constraints       |
| AGGRESSIVE   | 24         | 80          | 60            | 800                | 2            | 1500         | 2     | 4               | High throughput scenarios aiming to utilize headroom quickly    |
| LEGACY       | n/a        | 70          | 50            | 1000               | 1            | 2000         | 1     | 3               | Observe signals only (severity metrics) without adaptive gating |

Select via:

```bash
CAMUNDA_SDK_BACKPRESSURE_PROFILE=AGGRESSIVE
```

Then optionally override a single parameter, e.g.:

```bash
CAMUNDA_SDK_BACKPRESSURE_PROFILE=AGGRESSIVE
CAMUNDA_SDK_BACKPRESSURE_INITIAL_MAX=32
```

If the profile name is unrecognized the SDK falls back to BALANCED silently (future versions may emit a warning).

Factors use integer percentages to avoid floating point drift in env parsing; the SDK converts them to multipliers internally (e.g. `70` -> `0.7`).

If you have concrete tuning needs, open an issue describing workload patterns (operation mix, baseline concurrency, observed broker limits) to help prioritize which knobs to surface.

### What Should I Set?

If you're unsure about your workload shape, **don't set anything**. The default BALANCED profile activates automatically and outperforms no-gating (LEGACY) in most scenarios — on raw throughput alone, not just error reduction.

Benchmark results against a single-node local cluster with multiple independent clients (no shared state between them):

| Scenario                      | BALANCED        | LEGACY (no gating) |
| ----------------------------- | --------------- | ------------------ |
| Single-client (1K processes)  | **80.1 ops/s**  | 67.8 ops/s         |
| Single-client sustained (10K) | **119.6 ops/s** | 87.8 ops/s         |
| Multi-client 3+2 spike        | **86.3 ops/s**  | 48.0 ops/s         |
| Stress 8 clients ×1000        | 76.3 ops/s      | **106.4 ops/s**    |

BALANCED wins 3 of 4 on pure throughput. The only scenario where LEGACY is faster is extreme overload (800 concurrent requests against a single broker) — and in that case LEGACY accumulates 44,505 errors vs BALANCED's 15,527. The default just works.

## Typed Variable Map (DTO-driven search)

`searchVariablesAsDto` fetches process variables and binds them to a [Zod](https://zod.dev) schema that acts as the DTO. The schema's keys are the exact variable names to fetch, and its shape drives validation. Only the declared variables are queried (via a `name $in [...]` filter), so memory stays bound by the DTO shape rather than the total number of variables on the instance. Results are paged internally until every declared variable is found or the result set is exhausted.

The returned `VariableMap` offers two access modes:

- **Lenient** — `has(name)` / `get(name)` for defensive reads that never throw on missing variables.
- **Strict** — `validate()` returns a fully-typed object, or throws a `ZodError` when a required variable is missing or malformed.

If a declared variable is found at more than one scope (for example a local variable shadowing a process-level one), the search throws a `VariableScopeCollisionError` rather than silently picking one. Pass an explicit `scopeKey` to disambiguate.

<!-- snippet-source: examples/readme.ts | regions: ReadmeTypedVariables -->

```ts
// The Zod schema is the DTO: its keys are the variable names to fetch, and its
// shape drives validation. Only these declared variables are queried, so memory
// stays bound by the DTO — not by the total number of variables on the instance.
const OrderVariables = z.object({
  orderId: z.string(), // required
  amount: z.number().optional(), // optional
});

const map = await camunda.searchVariablesAsDto(OrderVariables, {
  processInstanceKey,
});

// Lenient access: defensive reads that never throw on missing variables.
if (map.has("amount")) {
  console.log("Amount:", map.get("amount"));
}

// Strict access: returns a fully-typed object, or throws a ZodError when a
// required variable is missing or malformed.
const order = map.validate(); // { orderId: string; amount?: number }
console.log("Order:", order.orderId);
```

## Job Workers (Polling API)

The SDK provides a lightweight polling job worker for service task job types using `createJobWorker`. It activates jobs in batches (respecting a concurrency limit), validates variables (optional), and offers action helpers on each job.

### Minimal Example

<!-- snippet-source: examples/readme-imports.txt,examples/readme.ts | regions: ReadmeJobWorkerImport+ReadmeJobWorkerMinimal -->

```ts
import createCamundaClient from "@camunda8/orchestration-cluster-api";
import { z } from "zod";

const client = createCamundaClient();

// Define schemas (optional)
const Input = z.object({ orderId: z.string() });
const Output = z.object({ processed: z.boolean() });

const worker = client.createJobWorker({
  jobType: "process-order",
  maxParallelJobs: 10,
  jobTimeoutMs: 15_000, // long‑poll timeout (server side requestTimeout)
  pollIntervalMs: 100, // delay between polls when no jobs / at capacity
  // Optional: only fetch specific variables during activation
  fetchVariables: ["orderId"],
  inputSchema: Input, // validates incoming variables if validateSchemas true
  outputSchema: Output, // validates variables passed to complete(...)
  validateSchemas: true, // set false for max throughput (skip Zod)
  autoStart: true, // default true; start polling immediately
  startupJitterMaxSeconds: 5, // random delay up to 5s before first poll (default 0)
  jobHandler: (job) => {
    // Access typed variables
    const vars = job.variables; // inferred from Input schema
    console.log(`Processing order: ${vars.orderId}`);
    // Do work...
    return job.complete({ processed: true });
  },
});

// Later, on shutdown:
process.on("SIGINT", () => {
  worker.stop();
});
```

Note on variable fetching:

- `fetchVariables: string[]` limits variables returned on activated jobs to the specified keys. If omitted, all visible variables at activation scope are returned. This maps to the REST API field `fetchVariable`.

TypeScript inference:

- When you provide `inputSchema`, the type of `fetchVariables` is constrained to the keys of the inferred `variables` type from that schema. Example:

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobWorkerInference -->

```ts
const Input = z.object({ orderId: z.string(), amount: z.number() });
client.createJobWorker({
  jobType: "process-order",
  maxParallelJobs: 5,
  jobTimeoutMs: 30_000,
  inputSchema: Input,
  // Only allows 'orderId' | 'amount' here at compile-time
  fetchVariables: ["orderId", "amount"],
  jobHandler: async (job) => job.complete(),
});
```

- Without `inputSchema`, `fetchVariables` defaults to `string[]`.

### Job Handler Semantics

Your `jobHandler` must ultimately invoke exactly one of:

- `job.complete(variables?, result?, options?)` OR `job.complete()` (`options` takes the other `JobCompletionRequest` fields, such as `businessId`)
- `job.fail({ errorMessage, retries?, retryBackOff?, variables? })`
- `job.cancelWorkflow({})` (cancels the process instance)
- `job.error({ errorCode, errorMessage?, variables? })` (throws a business error)
- `job.ignore()` (marks as done locally without reporting to broker – can be used for decoupled flows)

If the handler throws, the worker fails the job with the error message and `retries - 1`. To choose the failure options, throw a `JobFailureError`; its options (`retries`, `retryBackOff`, `variables`) are sent with the automatic `failJob`. This works in `JobWorker` and `ThreadedJobWorker` handlers.

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobFailureOptions -->

```ts
const worker = client.createJobWorker({
  jobType: "charge-card",
  jobTimeoutMs: 30_000,
  maxParallelJobs: 5,
  jobHandler: async (job) => {
    const paid = await chargeCard();
    if (!paid) {
      // Thrown: the worker fails the job with these options (retries default to retries - 1).
      throw new JobFailureError("Payment provider unavailable", {
        retryBackOff: 10_000,
        variables: { paymentStatus: "unavailable" },
      });
    }
    // Remaining JobCompletionRequest fields, such as businessId, go in the third argument.
    return job.complete({ paid }, undefined, {
      businessId: BusinessId.assumeExists("order-42"),
    });
  },
});
```

Each action returns an opaque unique symbol receipt (`JobActionReceipt`). The handler's declared return type (`Promise<JobActionReceipt>`) is intentional:

Why this design:

- Enforces a single terminal code path: every successful handler path should end by returning the sentinal obtained by invoking an action.
- Enables static reasoning: TypeScript can identify if your handler has a code path that does not acknowledge the job (catch unintended behavior early).
- Makes test assertions simple: e.g. `expect(await job.complete()).toBe(JobActionReceipt)`.

Acknowledgement lifecycle:

- Calling any action (`complete`, `fail`, `cancelWorkflow`, `ignore`) sets `job.acknowledged = true` internally. This surfaces multiple job resolution code paths at runtime.
- If the handler resolves (returns the symbol manually or via an action) without any acknowledgement having occurred, the worker logs `job.handler.noAction` and locally marks the job finished WITHOUT informing the broker (avoids a leak of the in-memory slot, but the broker will eventually time out and re-dispatch the job).

Recommended usage:

- Always invoke an action; if you truly mean to skip broker acknowledgement (for example: forwarding a job to another system which will complete it) use `job.ignore()`.

Example patterns:

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobCompletionPatterns -->

```ts
// GOOD: explicit completion
return job.complete({ variables: { processed: true } });

// GOOD: No-arg completion example, sentinel stored for ultimate return
// biome-ignore lint/correctness/noUnreachable: intentional — showing multiple completion patterns
const ack = await job.complete();
// ...
return ack;

// GOOD: explicit ignore
const ack2 = await job.ignore();
```

### Deterministic Time (`job.clock`)

The SDK resolves its own cadence — worker poll intervals, retry backoff, eventual-consistency
polling, backpressure decay — through an injectable clock. Pinning that clock runs all of it
on virtual time, so tests that would otherwise wait out a 30-second poll finish immediately.

The clock is configured on the client and available as `client.clock`. Handlers reach it as
`job.clock`, a narrowed view exposing only `now()` and `sleep(ms, signal?)` — `deadline` is
withheld because a handler that built one against a pinned clock would hang rather than time
out:

<!-- snippet-source: examples/readme.ts | regions: ReadmeHandlerClock -->

```ts
const startedAt = job.clock.now();

// A short back-off around a flaky dependency. Waiting here rather than on
// setTimeout means a test that pins the client's clock also drives the handler.
await job.clock.sleep(250);

return job.complete({ variables: { waitedMs: job.clock.now() - startedAt } });
```

Read and wait through `job.clock` rather than `Date.now()` / `setTimeout`, and a test that
pins the client's clock drives your handler too.

`job.clock.sleep` is for **short in-handler coordination** — spacing retries within one job,
backing off around a flaky dependency. Long or business-meaningful waits belong in the
process as BPMN timers, where they survive a crash and are visible to operations.

Pass `createTestClock()` to pin the clock in your own tests:

<!-- snippet-source: examples/readme.ts | regions: ReadmeTestClock -->

```ts
// Pin the client's clock and the SDK's own cadence runs on virtual time: poll intervals,
// retry backoff and backpressure decay all settle without waiting in real time.
const clock = createTestClock({ start: 0, autoAdvance: false });
const client = createCamundaClient({ clock });

// Nothing settles until the test moves time, so start the wait and advance into it.
const waiting = client.clock.sleep(30_000);
await clock.advance(30_000);
await waiting;

console.log(client.clock.now()); // 30000
console.log(clock.sleeps); // [30000] — every duration the SDK asked to wait
```

`autoAdvance` defaults to `true`, where each sleep settles itself on the next macrotask
having moved time to its wake point — the SDK's loops make progress without the test driving
them. Set it to `false`, as above, when you need to assert on state _between_ two waits.

#### Binding the SDK to the engine clock

`createTestClock` pins the SDK in isolation: the engine carries on at real time. When you are
testing against a live engine, `createEngineClock` binds the two together so they advance as
one — `sleep` moves engine time forward via `PUT /clock` instead of waiting:

<!-- snippet-source: examples/readme.ts | regions: ReadmeEngineClock -->

```ts
// Bind the SDK's cadence to the engine's own clock. `sleep` no longer waits — it moves
// engine time forward — so a worker polling for something that never arrives advances the
// engine instead of burning real seconds.
//
// Two clients, deliberately. `client` issues the pins and must stay on the live clock:
// HTTP retry sleeps on whatever clock its client was given, so pointing the engine clock
// at its own driver would have a failed pin back off through `sleep`, which issues another
// pin, and so on.
const client = createCamundaClient();
const clock = createEngineClock(client, { start: Date.now() });
const pinned = createCamundaClient({ clock });

await clock.pin(Date.now());
try {
  // A minute of engine time. BPMN timers due inside it fire; the test does not wait.
  await pinned.clock.sleep(60_000);
} finally {
  await clock.reset(); // hand the engine back to real time
}
```

This is what makes a worker loop deterministic end to end: the poll interval _drives_ engine
time rather than racing it, so a test that would spend a real minute waiting on something
that never becomes ready finishes as fast as the requests complete.

> [!WARNING]
> Pinning is global to the cluster. Only point an engine clock at an engine you own —
> never a shared environment. Always `reset()` in a `finally`.

> [!IMPORTANT]
> The client you hand to `createEngineClock` must not itself be configured with that clock.
> HTTP retry backs off on whatever clock its client was given, so a self-referential setup
> would have a failed `pinClock` retry through `sleep`, which issues another `pinClock`.
> Keep the driving client on the live clock, as in the example above.

Prefer `createTestClock` over hand-writing a `Clock`. The contract has clauses that are easy
to get subtly wrong — most notably that `sleep` must not settle in a microtask, because the
worker schedules its next poll on resolution and would otherwise spin.

Two things deliberately stay on real time even when the clock is pinned, so that pinning it
cannot hang a process: **liveness bounds** (shutdown drain, request and config-fetch
timeouts) and **observational timestamps** (log, telemetry and support-bundle records).

### Job Corrections (User Task Listeners)

When a job worker handles a [user task listener](https://docs.camunda.io/docs/components/concepts/user-task-listeners/), it can correct task properties (assignee, due date, candidate groups, etc.) by passing a `result` to `job.complete()`:

<!-- snippet-source: examples/readme-imports.txt,examples/readme.ts | regions: ReadmeJobCorrectionsImport+ReadmeJobCorrections -->

```ts
import type { JobResult } from "@camunda8/orchestration-cluster-api";

const worker = client.createJobWorker({
  jobType: "io.camunda:userTaskListener",
  jobTimeoutMs: 30_000,
  maxParallelJobs: 5,
  jobHandler: async (job) => {
    const result: JobResult = {
      type: "userTask",
      corrections: {
        assignee: "corrected-user",
        priority: 80,
      },
    };
    return job.complete({}, result);
  },
});
```

To deny a task completion (reject the work):

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobCorrectionsDenial -->

```ts
return job.complete(
  {},
  {
    type: "userTask",
    denied: true,
    deniedReason: "Insufficient documentation",
  }
);
```

| Correctable attribute | Type                | Clear value       |
| --------------------- | ------------------- | ----------------- |
| `assignee`            | `string`            | Empty string `""` |
| `dueDate`             | `string` (ISO 8601) | Empty string `""` |
| `followUpDate`        | `string` (ISO 8601) | Empty string `""` |
| `candidateUsers`      | `string[]`          | Empty array `[]`  |
| `candidateGroups`     | `string[]`          | Empty array `[]`  |
| `priority`            | `number` (0–100)    | —                 |

Omitting an attribute or passing `null` preserves the persisted value.

### Concurrency & Backpressure

Set `maxParallelJobs` to the maximum number of jobs you want actively processing concurrently. The worker will long‑poll for up to the remaining capacity each cycle. Global backpressure (adaptive concurrency) still applies to the underlying REST calls; activation itself is a normal operation.

### Validation

If `validateSchemas` is true:

- Incoming `variables` are parsed with `inputSchema` (fail => job is failed with a validation error message).
- Incoming `customHeaders` parsed with `customHeadersSchema` if provided.
- Completion payload `variables` parsed with `outputSchema` (warns & proceeds on failure).

### Job variables are untrusted input

`job.variables` reach your handler from the Orchestration Cluster, but their **content is set by whoever started the process instance or wrote to it since** — a form submission, an API caller, an upstream service, a message payload. Treat every value as attacker-controlled: validate it before using it in a database query, a file path, a shell command, an outbound URL or a template.

`job.customHeaders` have a different provenance: they are defined during modelling and reach you from the deployed process model, so they are controlled by whoever deploys processes rather than by whoever starts an instance. That is a narrower trust boundary, not an absent one — validate them too if your handler uses a header to pick a code path, a destination or a credential.

What the SDK does:

- **JSON only.** Variables are deserialized as plain JSON. No constructor is invoked and no user class is instantiated from the payload — there is no mechanism in the worker path that can turn a payload into an arbitrary object.
- **No sharing between jobs.** Each activated job owns its own variables object. Nothing is shared or mutated across concurrently running jobs, including across threads in a threaded worker.

What the SDK does **not** do:

- **No size or depth limit.** The SDK enforces no limit of its own on the size or nesting depth of a variable payload, over and above whatever the cluster accepts. If you need a bound, impose it in your schema (`z.string().max(...)`, a closed object shape) or in your handler.
- **No shape validation by default.** `validateSchemas` is `false` unless you set it.

Constraining the shape of what reaches your handler is what `validateSchemas` with an `inputSchema` is for. With it enabled, variables that do not match the schema are rejected and the job is failed with a validation error **before** your handler runs:

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobVariablesUntrusted -->

```ts
client.createJobWorker({
  jobType: "charge-card",
  validateSchemas: true,
  inputSchema: z
    .object({
      orderId: z.string().uuid(),
      amountCents: z.number().int().positive(),
    })
    .strict(), // reject variables the process sent that this handler does not expect
  jobHandler: async (job) => {
    // job.variables is now known to match the schema
    return job.complete();
  },
});
```

Without it, `job.variables` is handed to your handler exactly as deserialized, and the TypeScript type you get from `inputSchema` is a compile-time convenience only — it is not enforced at runtime.

### Graceful Shutdown

Use `await worker.stopGracefully({ waitUpToMs?, checkIntervalMs? })` to drain without force‑cancelling the current activation request.

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobWorkerGraceful -->

```ts
// Attempt graceful drain for up to 8 seconds
const { remainingJobs, timedOut } = await worker.stopGracefully({
  waitUpToMs: 8000,
});
if (timedOut) {
  console.warn("Graceful stop timed out; remaining jobs:", remainingJobs);
}
```

Behavior:

- Stops scheduling new polls immediately.
- Lets any in‑flight activation finish (not cancelled proactively).
- Waits for active jobs to acknowledge (complete/fail/cancelWorkflow/ignore).
- On timeout: falls back to hard stop semantics (cancels activation) and logs `worker.gracefulStop.timeout` at debug.

For immediate termination call `worker.stop()` (or `client.stopAllWorkers()`) which cancels the in‑flight activation if present.

Activation cancellations during stop are logged at debug (`activation.cancelled`) instead of error noise.

### Multiple Workers

You can register multiple workers on a single client instance—one per job type is typical. The client exposes `client.getWorkers()` for inspection and `client.stopAllWorkers()` for coordinated shutdown.

### Startup Jitter

When deploying multiple application instances simultaneously (e.g. a rolling restart or scale-up), all workers start polling at the same time and can saturate the server with activation requests. Set `startupJitterMaxSeconds` to spread out the initial poll across a random window:

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobWorkerJitter -->

```ts
client.createJobWorker({
  jobType: "process-order",
  maxParallelJobs: 10,
  jobTimeoutMs: 30_000,
  startupJitterMaxSeconds: 5, // each instance delays 0–5s before first poll
  jobHandler: async (job) => job.complete(),
});
```

A value of `0` (the default) means no delay.

### Multi-tenant Workers

A worker activates jobs for a tenant set resolved in this order:

1. `tenantIds` on the worker config (when non-empty);
2. `CAMUNDA_TENANT_IDS` — a comma-separated list, e.g. `CAMUNDA_TENANT_IDS=tenant-a,tenant-b`;
3. `[CAMUNDA_DEFAULT_TENANT_ID]`.

Set `tenantFilter: 'ASSIGNED'` to activate for the tenants assigned to the authenticated principal instead; no `tenantIds` are sent then. The same `tenantIds` / `tenantFilter` options exist on `createThreadedJobWorker` and the Effect worker.

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobWorkerTenants -->

```ts
client.createJobWorker({
  jobType: "process-order",
  // Activate jobs for these tenants. Overrides CAMUNDA_TENANT_IDS / CAMUNDA_DEFAULT_TENANT_ID.
  tenantIds: ["tenant-a", "tenant-b"],
  jobHandler: async (job) => job.complete(),
});
```

### Heritable Worker Defaults

When running many workers with the same base configuration, you can set global defaults via environment variables (or equivalent keys in `CamundaOptions.config`). These apply to every worker created by the client (both `createJobWorker` and `createThreadedJobWorker`) unless the individual worker config explicitly overrides them.

| Environment Variable                        | Worker Config Field       | Type   |
| ------------------------------------------- | ------------------------- | ------ |
| `CAMUNDA_WORKER_TIMEOUT`                    | `jobTimeoutMs`            | number |
| `CAMUNDA_WORKER_MAX_CONCURRENT_JOBS`        | `maxParallelJobs`         | number |
| `CAMUNDA_WORKER_REQUEST_TIMEOUT`            | `pollTimeoutMs`           | number |
| `CAMUNDA_WORKER_NAME`                       | `workerName`              | string |
| `CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS` | `startupJitterMaxSeconds` | number |

**Precedence:** explicit worker config value > `CAMUNDA_WORKER_*` (from environment variables or `CamundaOptions.config` overrides) > hardcoded default (where applicable).

Example — set defaults via environment:

```bash
export CAMUNDA_WORKER_TIMEOUT=30000
export CAMUNDA_WORKER_MAX_CONCURRENT_JOBS=8
export CAMUNDA_WORKER_NAME=order-service
```

<!-- snippet-source: examples/readme.ts | regions: ReadmeWorkerDefaultsEnv -->

```ts
// Workers inherit timeout, concurrency, and name from environment
const w1 = client.createJobWorker({
  jobType: "validate-order",
  jobHandler: async (job) => job.complete(),
});

const w2 = client.createJobWorker({
  jobType: "ship-order",
  jobHandler: async (job) => job.complete(),
});

// Per-worker override: this worker uses 32 concurrent jobs instead of the global 8
const w3 = client.createJobWorker({
  jobType: "bulk-import",
  maxParallelJobs: 32,
  jobHandler: async (job) => job.complete(),
});
```

You can also pass defaults programmatically via the client constructor:

<!-- snippet-source: examples/readme.ts | regions: ReadmeWorkerDefaultsClient -->

```ts
const client = createCamundaClient({
  config: {
    CAMUNDA_WORKER_TIMEOUT: 30000,
    CAMUNDA_WORKER_MAX_CONCURRENT_JOBS: 8,
  },
});
```

### Worker Transport: REST or Falcon (Nano)

Job workers created with `createJobWorker` receive jobs over one of two transports:

- **REST** (default): long-polling `activateJobs`, available on every Camunda 8 server.
- **Falcon**: jobs pushed over a single WebSocket per client, offered by [Nano](https://github.com/jwulf/nano-sdk-js) servers. Completions, failures and errors travel over the same socket (requests the Falcon frame cannot carry, such as a completion with a `result`, still go over REST). A job command settles when Nano's correlated `commandResult` arrives, not when it is sent, so the worker's slot is held until the engine has acknowledged it, as on REST. A 429/503 reply re-sends the command over REST (with the REST retry policy); any other non-2xx rejects with that `status`; a dropped link or no reply within 30 seconds rejects with `outcomeUnknown: true`, and no automatic `failJob` follows. The handler API, `maxParallelJobs` capacity, `stop()` / `stopGracefully()` behaviour are the same on both transports. On Falcon, a client streams one subscription per job type, so create one worker per job type per client.

Select the transport with `CAMUNDA_WORKER_TRANSPORT`:

| Value    | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rest`   | Default. Always long-poll over REST. No probe request.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `auto`   | Probe the server once per client (`GET /v2/topology`). If it advertises a Falcon endpoint, all job workers of the client stream over Falcon; otherwise (Camunda 8) they use REST. Workers created while the probe is in flight wait for its result. If the WebSocket cannot be opened, or the handshake does not finish within `CAMUNDA_FALCON_CONNECT_TIMEOUT_MS` (default 30 seconds; for example a proxy that blocks WebSocket upgrades, or a busy gateway), workers fall back to REST. The fallback is not permanent: the client keeps re-probing Falcon in the background with jittered, capped exponential backoff (up to 30 seconds between attempts) and moves its REST workers to Falcon once it connects. |
| `falcon` | Always use Falcon at `/falcon`; never falls back to REST. A failed connect or a handshake that misses `CAMUNDA_FALCON_CONNECT_TIMEOUT_MS` is logged and retried with jittered, capped exponential backoff until it connects or `stopAllWorkers()` is called; the worker reports `'pending'` meanwhile. Failures that a retry cannot fix (obtaining credentials fails, the gateway rejects the upgrade with 401/403, no WebSocket implementation) stop the worker from starting. The 401/403 is only visible with the `ws` package; browsers and Node.js's built-in WebSocket hide the upgrade status, so there an authentication rejection is retried like any other connect failure.                               |

Workers created with `withLease: true` use Falcon only when the server advertises leased activation over Falcon (it lists the `falconLease` capability in `nano.capabilities` of `GET /v2/topology`; the version string is never used to infer it. Under `falcon` the client makes that one request for its leased workers, and never after `stopAllWorkers()`). The subscription then asks for leases (`withLease: true`), each pushed job carries its `jobLeaseToken`, and `job.complete()` / `job.fail()` / `job.error()` echo it on the Falcon frame, so a superseded activation cannot settle the job. A 429/503 reply re-sends the command over REST with the token. Against a server that does not advertise lease support, a leased worker uses REST in `auto` and fails to start with `falcon`, so the fence is never dropped and an older server is never sent `withLease`. A leased job pushed without a token is not handled; it becomes available again after its job timeout.

Some workers cannot use Falcon and always use REST in `auto`, even when the probe succeeds. With `falcon` they fail to start instead of silently losing these settings:

- workers whose resolved tenant set (`tenantIds`, `CAMUNDA_TENANT_IDS` or `CAMUNDA_DEFAULT_TENANT_ID`) is anything other than `<default>`, or that set `tenantFilter: 'ASSIGNED'` (Falcon serves the default tenant only);
- clients with custom TLS settings (mTLS certificates or a custom CA) when the optional `ws` package is not installed, or in a browser (the client logs why once);
- clients with response validation enabled (`CAMUNDA_SDK_VALIDATION` with `res:` other than `none`), because pushed jobs do not pass through the REST response validation.

With custom TLS settings on Node.js, install `ws` (`npm install ws`): the Falcon socket then uses it with the same CA, client certificate, key and passphrase as the REST requests, instead of the built-in WebSocket, which cannot carry them.

<!-- snippet-source: examples/readme.ts | regions: ReadmeWorkerTransport -->

```ts
const client = createCamundaClient({
  config: { CAMUNDA_WORKER_TRANSPORT: "auto" },
});
const worker = client.createJobWorker({
  jobType: "payment",
  jobHandler: async (job) => job.complete(),
});
// 'pending' until the server has been probed, then 'rest' or 'falcon'
console.log(worker.transport);
```

`worker.transport` reports the transport a worker actually uses (`'pending'`, `'rest'` or `'falcon'`), so a test harness can detect a run that silently fell back to REST. `stopAllWorkers()` closes the client's Falcon connection. Stopping a single worker removes its subscription on the client but leaves the shared socket open: the server can still push up to the worker's outstanding job credits (no new credits are granted after `stop()`), and those jobs are not handled and become available again after their job timeout. Threaded job workers always use REST.

The Falcon connection reuses the client's authentication: the upgrade request carries the same headers as REST calls (in Node.js; browsers cannot set headers on a WebSocket).

**WebSocket runtime.** Falcon uses the global `WebSocket` of browsers, Deno, Bun and Node.js 22+. On runtimes without one, install the optional peer dependency [`ws`](https://www.npmjs.com/package/ws) (`npm install ws`); without it, selecting Falcon fails with a `FalconUnavailableError` (`auto` falls back to REST). The SDK has no hard dependency on `ws`, and the Falcon code is loaded with a lazy `import()` only when a worker selects it, so REST-only applications do not ship or load it.

Falcon errors are exported for `instanceof` checks: `ConnectTimeoutError` (handshake did not finish in time), `MalformedFrameError` (the server sent a frame missing a required field), `SubmissionTimeoutError` (no submission credit granted in time) and `FalconUnavailableError`.

#### Low-level job stream (custom schedulers)

`createJobWorker` runs one self-scheduling worker per job type. A host that schedules one capacity across several job types itself can use the transport underneath: `client.openJobStream()` opens one Falcon socket on which it subscribes to any number of job types and grants credits itself.

<!-- snippet-source: examples/readme.ts | regions: ReadmeJobStream -->

```ts
const stream = await client.openJobStream();
if (stream.transport === "unavailable") {
  // No Falcon on this server: keep your own activateJobs loop.
  console.log(stream.unavailableReason);
} else {
  // One socket, several job types, one capacity the host schedules itself.
  const payment = stream.subscribe({
    type: "payment",
    timeout: 30_000,
    withLease: stream.leaseSupported,
    onJob: async (job) => {
      await job.complete({ paid: true });
      payment.grant(1); // the freed slot goes back to 'payment'
    },
  });
  const shipping = stream.subscribe({ type: "shipping", timeout: 30_000 });
  payment.grant(2); // the server may push at most 2 'payment' jobs
  shipping.grant(1);
  for await (const job of shipping) {
    await job.complete();
    shipping.revoke(); // pause 'shipping' without closing the socket
    break;
  }
  stream.close();
}
```

- **Availability.** `openJobStream()` never rejects for a server without Falcon: `stream.transport` is `'falcon'`, or `'unavailable'` with `stream.unavailableReason` (no Falcon endpoint on `GET /v2/topology`, the connection failed, or custom TLS without `ws`). Fall back to your own `activateJobs` loop then. It is independent of `CAMUNDA_WORKER_TRANSPORT`, which governs job workers.
- **Caller-owned credits.** A subscription starts with `credits` (default 0), so nothing is pushed until `sub.grant(n)`. Credits are never replenished automatically: grant one per free slot. `sub.credits` is the number of jobs the server may still push. A push without an outstanding credit (a duplicate, or one the server dispatched before it saw a revoke) is not delivered and becomes available again after its job timeout, so the granted budget is never exceeded.
- **Revoke.** `sub.revoke()` resets the subscription's credits to 0 on the server (the socket stays open); `sub.unsubscribe()` also removes it and ends its async iterator. One subscription per job type per stream.
- **Jobs.** Receive them with `onJob`, or with `for await (const job of sub)`. They are the same objects a job worker's handler gets: `job.complete()` / `job.fail()` / `job.error()` go over the socket with the same rules (429/503 re-sent over REST, any other 5xx, a dropped link or no reply in 30 seconds rejects with `outcomeUnknown: true`), and `job.modifyJobTimeout()` / `job.modifyRetries()` go over REST.
- **Leases.** `withLease: true` needs a server that advertises it (`stream.leaseSupported`; `subscribe` throws otherwise). Every command of a leased job carries its `jobLeaseToken`, and a leased job pushed without a token is never delivered.
- **Reconnects.** A dropped socket reconnects with backoff and re-subscribes every type with exactly its outstanding credits. `stream.close()` or `stopAllWorkers()` closes it.

### Receipt Type (Unique Symbol)

Action methods return a unique symbol (not a string) to avoid accidental misuse and allow internal metrics. If you store the receipt, annotate its type as `JobActionReceipt` to preserve uniqueness:

<!-- snippet-source: examples/readme-imports.txt,examples/readme.ts | regions: ReadmeReceiptImport+ReadmeReceipt -->

```ts
import type { JobActionReceipt } from "@camunda8/orchestration-cluster-api";

const receipt: JobActionReceipt = await job.complete({ processed: true });
```

If you ignore the return value you don’t need to import the symbol.

### When Not To Use The Worker

- Extremely latency‑sensitive tasks where a push mechanism or streaming protocol is required.
- Massive fan‑out requiring custom partitioning strategies (implement a custom activator loop instead).
- Browser environments (long‑lived polling + secret handling often unsuitable).

For custom strategies you can still call `client.activateJobs(...)`, manage concurrency yourself, and use `completeJob` / `failJob` directly.

### Guarantees & Caveats

- Never increases latency for healthy clusters (no cap until first signal).
- Cannot create fairness across multiple _processes_; it is per client instance in a single process. Scale your worker pool with that in mind.
- Not a replacement for server‑side quotas or external rate limiters—it's a cooperative adaptive limiter.

### Opt‑Out

To bypass adaptive concurrency while still collecting severity metrics use:

```bash
CAMUNDA_SDK_BACKPRESSURE_PROFILE=LEGACY
```

This reverts to only per‑request retry for transient errors (no global gating) while keeping observability.

### Inspecting State Programmatically

Call `client.getBackpressureState()` to obtain:

<!-- snippet-source: examples/readme.ts | regions: ReadmeBackpressureState -->

```ts
const state = client.getBackpressureState();
// state.severity: 'healthy' | 'soft' | 'severe'
// state.consecutive: number — consecutive backpressure signals observed
// state.permitsMax: number | null — current concurrency cap (null => unlimited/not engaged)
// state.permitsCurrent: number — currently acquired permits
// state.waiters: number — queued operations waiting for a permit
```

### Threaded Job Workers (Node.js Only)

For CPU-intensive job handlers, `createThreadedJobWorker` offloads handler execution to a pool of Node.js `worker_threads`. Polling and I/O remain on the main event loop, while handler logic runs in parallel threads — dramatically improving throughput when the handler does CPU-bound work (JSON processing, validation, transformation, cryptography).

#### When to use

- Your handler spends significant time on CPU work (not just waiting for HTTP responses)
- You observe that a single-threaded worker saturates one CPU core while throughput plateaus
- You need to process more jobs per second without deploying additional instances

If your handler is mostly I/O-bound (HTTP calls, database queries), the standard `createJobWorker` is sufficient.

#### Handler module

The handler must be a **separate file** (not an inline function) that exports a default async function:

<!-- snippet-exempt: pseudo-code referencing heavyComputation which cannot be type-checked -->

```ts
// my-handler.ts (or my-handler.js)
import type { ThreadedJobHandler } from "@camunda8/orchestration-cluster-api";

const handler: ThreadedJobHandler = async (job, client) => {
  const { orderId } = job.variables;
  // CPU-intensive work here...
  const result = heavyComputation(orderId);
  return job.complete({ result });
};
export default handler;
```

Typing your handler as `ThreadedJobHandler` gives full intellisense for `job` (variables, action methods like `complete()`, `fail()`, `error()`) and `client` (every `CamundaClient` API method).

The handler receives two arguments:

1. **`job`** — a proxy with the same shape as a regular job worker job (`variables`, `customHeaders`, `jobKey`, plus action methods: `complete()`, `fail()`, `error()`, `cancelWorkflow()`, `ignore()`)
2. **`client`** — a proxy to the `CamundaClient` on the main thread. You can call any SDK method (e.g. `client.publishMessage(...)`, `client.createProcessInstance(...)`) and it will be forwarded to the main thread and executed there.

#### Minimal example

<!-- snippet-source: examples/readme-imports.txt,examples/readme.ts | regions: ReadmeThreadedWorkerImport+ReadmeThreadedWorker -->

```ts
import createCamundaClient from "@camunda8/orchestration-cluster-api";
import path from "node:path";
import { fileURLToPath } from "node:url";

const client = createCamundaClient();

const worker = client.createThreadedJobWorker({
  jobType: "cpu-heavy-task",
  handlerModule: path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "my-handler.js"
  ),
  maxParallelJobs: 32,
  jobTimeoutMs: 30_000,
});
```

#### Configuration

`createThreadedJobWorker` accepts all the same options as `createJobWorker` (except `jobHandler`), plus:

| Option           | Type     | Default                     | Description                                                      |
| ---------------- | -------- | --------------------------- | ---------------------------------------------------------------- |
| `handlerModule`  | `string` | (required)                  | Path to handler module (absolute or relative to `process.cwd()`) |
| `threadPoolSize` | `number` | `os.availableParallelism()` | Number of worker threads in the pool                             |

Other familiar options: `jobType`, `maxParallelJobs`, `jobTimeoutMs`, `pollIntervalMs`, `pollTimeoutMs`, `fetchVariables`, `inputSchema`, `outputSchema`, `customHeadersSchema`, `validateSchemas`, `autoStart`, `startupJitterMaxSeconds`, `workerName`.

#### Lifecycle

Threaded workers integrate with the same lifecycle as regular workers:

<!-- snippet-source: examples/readme.ts | regions: ReadmeThreadedLifecycle -->

```ts
// Returned by getWorkers()
const allWorkers = client.getWorkers();

// Stopped by stopAllWorkers()
client.stopAllWorkers();
```

<!-- snippet-source: examples/readme.ts | regions: ReadmeThreadedGraceful -->

```ts
// Graceful shutdown (waits for in-flight jobs to finish)
const { timedOut, remainingJobs } = await worker.stopGracefully({
  waitUpToMs: 10_000,
});
```

#### Pool stats

<!-- snippet-source: examples/readme.ts | regions: ReadmePoolStats -->

```ts
worker.poolSize; // number of threads
worker.busyThreads; // threads currently processing a job
worker.activeJobs; // total jobs dispatched but not yet completed
```

#### How it works

1. The main thread polls `activateJobs` using the same mechanism as `createJobWorker`
2. Activated jobs are serialized and dispatched to an idle thread via `MessageChannel`
3. The thread loads the handler module (lazy, on first job), creates a proxy for `job` action methods and `client` API calls
4. Action methods (`job.complete()`, `job.fail()`, etc.) and client calls are forwarded back to the main thread over the `MessagePort` and executed there
5. The result is relayed back, and the thread is marked idle for the next job

#### Constraints

- **Node.js only**: `worker_threads` is not available in browsers or Deno
- **Handler must be a file module**: Inline functions cannot be transferred to threads
- **Job variables must be JSON-serializable**: Functions and class instances on the job are stripped during transfer
- **Client calls are async round-trips**: Each `client.xyz()` call crosses a thread boundary, adding a small amount of latency per call

---

## Authentication

Set `CAMUNDA_AUTH_STRATEGY` to `NONE` (default), `BASIC`, `OAUTH`, or `BEARER`.

Basic:

```
CAMUNDA_AUTH_STRATEGY=BASIC
CAMUNDA_BASIC_AUTH_USERNAME=alice
CAMUNDA_BASIC_AUTH_PASSWORD=supersecret
```

Static bearer token:

```
CAMUNDA_AUTH_STRATEGY=BEARER        # optional: inferred when only CAMUNDA_BEARER_TOKEN is set
CAMUNDA_BEARER_TOKEN=yourToken
```

Every request (all REST operations, including the `/v2/topology` probe) carries `Authorization: Bearer <token>`. The token is static (never refreshed) and is treated as a secret (redacted in config dumps and error messages). `BEARER` without a token is a configuration error at client construction. Wrapping transports can obtain the header via `await client.getAuthHeaders()`.

Connecting to a remote Nano (>= 0.16.0): Nano binds to loopback only unless the server is started with `NANOBPM_API_TOKEN`, and then requires that token from every non-loopback client:

```
# server (Nano rejects short tokens at startup; generate a long random one)
export NANOBPM_API_TOKEN="$(openssl rand -hex 32)"
nano-server ...
# client (the same token value)
CAMUNDA_REST_ADDRESS=http://nano.example:8080
CAMUNDA_BEARER_TOKEN=<the NANOBPM_API_TOKEN value>
```

Bring your own auth: pass an `authProvider` to plug in any scheme (custom token source, signed headers, etc.). Its `getAuthHeaders()` is called before every request, and each returned header the request does not already set is added. While a provider is set, `CAMUNDA_AUTH_STRATEGY` is not used for request headers (mTLS settings still apply). Caching and refreshing credentials is up to the provider.

Behaviour to be aware of while a provider is set:

- **Redirects are refused.** Every request is sent with `redirect: 'error'`, including same-origin redirects, because fetch strips only `Authorization` on a cross-origin redirect and would forward custom headers such as `X-Access-Token`. A gateway that redirects (for example a trailing-slash or HTTP→HTTPS redirect) makes the request fail, not return a 3xx response: client methods throw a `NetworkSdkError` whose `cause` is the fetch `TypeError`. Point `CAMUNDA_REST_ADDRESS` at the final URL. The Falcon worker transport's topology probe does the same when the provider returns headers other than `Authorization`, so a redirecting gateway means the worker falls back to REST.
- **`configure()` cannot remove a provider.** `configure()` keeps the current provider unless a new one is passed, so an existing client cannot go back to `CAMUNDA_AUTH_STRATEGY`. Create a new client without `authProvider` instead.
- **The configured strategy is reported as `NONE`.** The hydrated config (`getConfig()`, support logs) shows `CAMUNDA_AUTH_STRATEGY` as `NONE`; the provider supplies the auth.
- **Invalid header values reject the request.** If `getAuthHeaders()` returns a header name or value that fetch would reject, client methods throw a `ValidationSdkError` with the message "authProvider returned an invalid header name or value; request refused". Its `cause` is a sanitized `TypeError` that itself has no `cause`, so the value is not leaked.
- **Error bodies are rewritten.** In the body of a non-2xx response, values returned by the provider are redacted, and the body may be reduced to its Problem Details fields.

<!-- snippet-source: examples/readme.ts | regions: ReadmeCustomAuth -->

```ts
const camunda = createCamundaClient({
  authProvider: {
    // Called before every request; cache and refresh tokens here as needed.
    async getAuthHeaders() {
      return { Authorization: `Bearer ${await getMyToken()}` };
    },
  },
});
```

OAuth (client credentials):

```
CAMUNDA_AUTH_STRATEGY=OAUTH
CAMUNDA_CLIENT_ID=yourClientId
CAMUNDA_CLIENT_SECRET=yourSecret
CAMUNDA_OAUTH_URL=https://idp.example/oauth/token   # if required by your deployment
```

Optional audience / retry / timeout vars are also read if present (see generated config reference).

Auth helper features (automatic inside the client):

- Disk + memory token cache
- Early refresh with skew handling
- Exponential backoff & jitter
- Singleflight suppression of concurrent refreshes
- Hook: `client.onAuthHeaders(h => ({ ...h, 'X-Trace': 'abc' }))`
- Force refresh: `await client.forceAuthRefresh()`
- Clear caches: `client.clearAuthCache({ disk: true, memory: true })`

### Token Caching & Persistence

The SDK always keeps the active OAuth access token in memory. Optional disk persistence (Node only) is enabled by setting:

```bash
CAMUNDA_OAUTH_CACHE_DIR=/path/to/cache
```

When present and running under Node, each distinct credential context (combination of `oauthUrl | clientId | audience | scope`) is hashed to a filename:

```
<CAMUNDA_OAUTH_CACHE_DIR>/camunda_oauth_token_cache_<hash>.json
```

Writes are atomic (`.tmp` + rename) and use file mode `0600` (owner read/write). On process start the SDK attempts to load the persisted file to avoid an unnecessary token fetch; if the token is near expiry it will still perform an early refresh (5s skew window plus additional safety buffer based on 5% or 30s minimum).

Clearing / refreshing:

- Programmatic clear: `client.clearAuthCache({ disk: true, memory: true })`
- Memory only: `client.clearAuthCache({ memory: true, disk: false })`
- Force new token (ignores freshness): `await client.forceAuthRefresh()`

Disable disk persistence by simply omitting `CAMUNDA_OAUTH_CACHE_DIR` (memory cache still applies). For short‑lived or serverless functions you may prefer no disk cache to minimize I/O; for long‑running workers disk caching reduces cold‑start latency and load on the identity provider across restarts / rolling deploys.

Security considerations:

- The SDK creates the cache directory with mode `0700`. Before using it (including an existing or symlinked directory, whose target is checked), it verifies the directory is owned by the current user and has no group/other permission bits, removing those bits where it can. If the check fails, the disk cache is disabled with a warning and only the in-memory cache is used.
- Token files are written with mode `0600` to a randomly named temp file opened with `O_CREAT | O_EXCL | O_NOFOLLOW`, then renamed into place, so a symlink planted in the directory is never written through.
- Token files are read with `O_NOFOLLOW` and ignored, with a warning, unless they are regular files owned by the current user. Warnings never include token content.
- Tokens are bearer credentials; treat the directory like a secrets store and avoid including it in container image layers or backups.
- The file name is a SHA-256 of the OAuth URL, client id, audience and scope. The client secret is not part of it, so rotating the secret reuses the same file (the token is refreshed on expiry); changing any of the other values uses a new file, and old files can be pruned safely.
- Windows: POSIX mode bits and `O_NOFOLLOW` do not apply. Protect the directory with a per-user ACL.
- Other processes running as the same user can read the cache; this is out of scope.

Browser usage: There is no disk concept—if executed in a browser the SDK (when strategy OAUTH) attempts to store the token in `sessionStorage` (tab‑scoped). Closing the tab clears the cache; a new tab will fetch a fresh token.

If you need a custom persistence strategy (e.g. Redis / encrypted keychain), wrap the client and periodically call `client.forceAuthRefresh()` while storing and re‑injecting the token via a headers hook; first measure whether the built‑in disk cache already meets your needs.

### Credentials are held as `Secret` (breaking change)

Credentials read back from the resolved configuration (`client.config.oauth.clientSecret`, `client.config.auth.basic.password`, `client.config.mtls.key`, `client.config.mtls.keyPassphrase`, and the secret keys of `__raw` / effective / provided views) are now `Secret` objects, not strings. They render as `[REDACTED]` in logs, `JSON.stringify`, `util.inspect` and string interpolation.

Migration: passing credentials as strings (or any `SecretLike` with a `reveal(): string` method) still works. Code that reads them back as strings must change: call `.reveal()` only where the plain value is truly needed.

## Self-signed TLS / mTLS (Node only)

The SDK supports custom TLS certificates via environment variables. This is useful for:

- **Self-signed server certificates** — trust a CA that signed your server's certificate, without presenting a client identity.
- **Mutual TLS (mTLS)** — present a client certificate and key to prove the client's identity.
- **Both** — trust a custom CA _and_ present client credentials.

### Trusting a self-signed server certificate

Set only the CA certificate to trust the server's self-signed certificate:

```bash
# Path to PEM file:
CAMUNDA_MTLS_CA_PATH=/path/to/ca.pem

# Or inline PEM (must contain real newlines, not literal '\n'):
CAMUNDA_MTLS_CA="$(cat /path/to/ca.pem)"
```

### Mutual TLS (client certificate)

To present a client certificate for mutual TLS, provide both the certificate and private key:

```bash
CAMUNDA_MTLS_CERT_PATH=/path/to/client.crt
CAMUNDA_MTLS_KEY_PATH=/path/to/client.key

# Optional — passphrase if the key is encrypted:
# CAMUNDA_MTLS_KEY_PASSPHRASE=secret
```

### Full mTLS with custom CA

Combine a custom CA with client credentials:

```bash
CAMUNDA_MTLS_CA_PATH=/path/to/ca.pem
CAMUNDA_MTLS_CERT_PATH=/path/to/client.crt
CAMUNDA_MTLS_KEY_PATH=/path/to/client.key
```

Inline PEM values (`CAMUNDA_MTLS_CERT`, `CAMUNDA_MTLS_KEY`, `CAMUNDA_MTLS_CA`) take precedence over their `_PATH` counterparts. An `https.Agent` is attached to all outbound calls (including token fetches).

### Key strength (CNSA 1.0)

For client keys and private CAs, use **ECDSA P-384** or **RSA-3072 or larger** (the CNSA 1.0 recommendations). Google Chrome stops trusting TLS chains with an ECDSA **P-256** CA key from **2027-03-15**, and P-256 should be treated as nearing the end of its safe life.

The SDK does not enforce this. When the configured mTLS material (client key, client certificate or CA certificates) contains an EC P-256 key or an RSA key under 3072 bits, the SDK logs one warning naming the key type and then uses the material unchanged. Connections to servers whose chain uses P-256 keep working.

The SDK also deliberately does not pin TLS versions, groups, curves, ciphers or signature algorithms, so hybrid post-quantum key exchange (X25519MLKEM768) is negotiated whenever the runtime and server support it — see [Post-quantum TLS](#post-quantum-tls).

## Post-quantum TLS

The SDK does not pin TLS versions, key-exchange groups, curves or cipher suites. The TLS handshake uses the defaults of the JavaScript runtime, so post-quantum protection depends on the runtime:

- **Node.js 22.20.0+ or 24.5.0+** (official builds bundle OpenSSL 3.5) offer the hybrid key exchange **X25519MLKEM768** by default. When the server supports it (for example a Camunda or Nano server configured for hybrid ML-KEM), the connection negotiates it automatically.
- **Earlier Node.js releases** (Node 22 before 22.20.0, Node 24 before 24.5.0; OpenSSL 3.0–3.4) cannot negotiate X25519MLKEM768. The SDK still works, but connections use classical key exchange only. Custom or distro Node builds may link a different OpenSSL — check `process.versions.openssl` at runtime.
- **Browsers** negotiate X25519MLKEM768 in current Chromium, Firefox and Safari releases; the SDK has no influence there.

Check your runtime:

```bash
node -p "process.versions.openssl"   # needs 3.5.0 or later
node -e "require('https').get('https://pq.cloudflareresearch.com/cdn-cgi/trace', r => { let d=''; r.on('data', c => d+=c); r.on('end', () => console.log(d.match(/kex=.*/)[0])); })"
# kex=X25519MLKEM768 means the hybrid was negotiated
```

Against your own server, `openssl s_client -connect host:443 -groups X25519MLKEM768` (OpenSSL 3.5+) shows whether the server accepts the hybrid group.

**Custom TLS configuration can disable it.** You can still supply your own `fetch`, `https.Agent`, undici dispatcher or `NODE_OPTIONS` TLS flags. If that configuration sets `ecdhCurve`, `groups`, `ciphers`, `minVersion`/`maxVersion` or similar (or `--tls-cipher-list`, `tls.DEFAULT_ECDH_CURVE`), it can remove X25519MLKEM768 from the handshake and silently fall back to classical key exchange. Leave those options unset unless you need them. The mTLS environment variables above only add certificates and keys; they do not change the key exchange.

A unit test (`tests/tls-pq-readiness.guard.test.ts`) fails if SDK code ever pins these TLS parameters.

## Branded Keys

Import branded key helpers directly:

<!-- snippet-source: examples/readme-imports.txt,examples/readme.ts | regions: ReadmeBrandedKeysImport+ReadmeBrandedKeys -->

```ts
import {
  ProcessDefinitionKey,
  ProcessInstanceKey,
} from "@camunda8/orchestration-cluster-api";

const defKey = ProcessDefinitionKey.assumeExists("2251799813686749");
// @ts-expect-error – cannot assign def key to instance key
const bad: ProcessInstanceKey = defKey;
```

They are zero‑cost runtime strings with compile‑time separation.

## Cancelable Operations

All methods return a `CancelablePromise<T>`:

<!-- snippet-source: examples/readme.ts | regions: ReadmeCancelable -->

```ts
const p = camunda.searchProcessInstances(
  { filter: { processDefinitionKey: defKey } },
  { consistency: { waitUpToMs: 0 } }
);
setTimeout(() => p.cancel(), 100); // best‑effort cancel
try {
  await p; // resolves if not cancelled
} catch (e) {
  if (isSdkError(e) && e.name === "CancelSdkError") {
    console.log("Operation cancelled");
  } else throw e;
}
```

Notes:

- Rejects with `CancelSdkError`.
- Cancellation classification runs first so aborted fetches are never downgraded to generic network errors.
- Abort is immediate and idempotent; underlying fetch is signalled.

## Per-Operation Functions (Tree-Shakeable Subpath)

For bundle-size-sensitive apps (browsers, edge functions), the
`@camunda8/orchestration-cluster-api/fn` subpath exports every operation as a standalone
function that takes a shared core as its first argument. Bundlers keep only the operations
you import, and each operation lazily loads only its own validation schemas.

> **esbuild code-splitting caveat:** this holds for bundlers that tree-shake dead `import()`
> targets (e.g. Rollup, and esbuild without code splitting). esbuild's `splitting: true` mode
> retains the dynamic-import targets of unimported operation functions, so a code-split esbuild
> build may still pull in schema chunks for operations you did not import. The size figures below
> are measured unsplit; prefer an unsplit build (or Rollup) when minimal `./fn` bundles matter.

<!-- snippet-source: examples/readme.ts | regions: ReadmePerOperationFunctionsImport+ReadmePerOperationFunctions -->

```ts
import {
  createCamundaCore,
  createProcessInstance,
  getTopology,
} from "@camunda8/orchestration-cluster-api/fn";

// Same options as createCamundaClient(); a CamundaClient also works as the core.
const core = createCamundaCore();

const topology = await getTopology(core);
console.log(topology.brokers?.length);

const instance = await createProcessInstance(core, {
  processDefinitionKey: defKey,
  variables: { orderId: "A-1" },
});
console.log(instance.processInstanceKey);
```

Notes:

- Each function takes the same arguments as the `CamundaClient` method of the same name and
  behaves identically (retry, backpressure, validation, eventual consistency, cancellation) —
  the client methods delegate to these functions. One intentional exception: for operations
  that take no input (e.g. `getTopology`), the standalone functions honor their `options`
  argument (`getTopology(core, { retry: false })` disables retry), while the class methods
  ignore an options argument passed to them (`client.getTopology({ retry: false })` retries
  as usual) — a legacy quirk preserved for backward compatibility.
- `createCamundaCore()` accepts the same options as `createCamundaClient()`. It does not
  include job workers, the thread pool, or the deployment/search convenience helpers; use the
  client for those. Jobs returned by `activateJobs(core, …)` still have `complete()`,
  `fail()` and the other job actions.
- Measured with esbuild (minified, browser, everything that can load including validation
  schemas): the core is ~135 KB and each operation adds ~4–60 KB, versus ~930 KB for the full
  client.

## Effect Surface (Opt-In Subpath)

The main entry stays Promise-based and pulls in **zero** Effect at runtime. Opt in to a
first-class [Effect](https://effect.website) surface — a client whose every method returns an
`Effect`, tagged domain errors, and Effect-native combinators — by importing the dedicated
`./effect` subpath.

> **Peer dependency:** `effect` is an **optional peer dependency** (Effect **v4**). The `./effect`
> subpath requires it; install it alongside the SDK:
>
> ```sh
> npm install effect
> ```
>
> The main `.` entry never imports `effect`, so Promise-first users are never forced to adopt it.
>
> **Module resolution:** Effect v4 ships as an `exports`-map-only package (no legacy
> `main`/`types`), so consuming the `./effect` types requires a modern TypeScript module
> resolution — set `"moduleResolution": "bundler"` (or `"node16"`/`"nodenext"`) in your
> `tsconfig.json`. The Promise-first `.` entry is unaffected.

<!-- snippet-source: examples/effect.ts,examples/readme-imports.txt | regions: ReadmeEffectClientImport+ReadmeEffectClient -->

```ts
import { Effect } from "effect";
import {
  createCamundaEffectClient,
  eventually,
  EventualConsistencyTimeout,
} from "@camunda8/orchestration-cluster-api/effect";

const camunda = createCamundaEffectClient();

const program = Effect.gen(function* () {
  const deployment = yield* camunda.deployResourcesFromFiles([
    "./bpmn/process.bpmn",
  ]);
  const { processInstanceKey } = yield* camunda.createProcessInstance({
    processDefinitionKey: deployment.processes[0].processDefinitionKey,
  });
  // Poll on the Effect Clock until the instance is searchable, timing out deterministically.
  // waitUpToMs: 0 asks the SDK for the latest available state without its own wall-clock
  // wait, so the Effect `eventually` combinator owns the predicate + timeout horizon —
  // making the eventual-consistency wait deterministic under TestClock.
  const search = yield* eventually(
    camunda.searchProcessInstances(
      { filter: { processInstanceKey } },
      { consistency: { waitUpToMs: 0 } }
    ),
    (s) => s.items.some((i) => i.processInstanceKey === processInstanceKey),
    { waitUpTo: "30 seconds", interval: "750 millis" }
  );
  return { processInstanceKey, search };
}).pipe(
  // Tagged errors → discriminate with catchTag / catchTags instead of a manual switch.
  Effect.catchTag(
    "EventualConsistencyTimeout",
    (e: EventualConsistencyTimeout) =>
      Effect.logError(`Timed out: ${e.message}`).pipe(
        Effect.andThen(Effect.fail(e))
      )
  )
);

const result = await Effect.runPromise(program);
```

Why a subpath?

- Keeps the base bundle lean for the Promise-first 80% use case.
- No dependency on `effect` at runtime unless you opt in; it is an **optional** peer.
- Unlocks the Effect ecosystem (typed errors, `Schedule`, `Layer`/`Context`, `TestClock`).

Exports available from `.../effect`:

- `createCamundaEffectClient(options?)` – a `Proxy` client where every method returns
  `Effect.Effect<Awaited<R>, DomainError, never>`; the throwing client is reachable via `.inner`.
- Tagged errors (`Data.TaggedError`): `CamundaValidationError`, `EventualConsistencyTimeout`,
  `HttpError`, `CamundaGenericError` — together the `DomainError` union. Discriminate with
  `Effect.catchTag` / `Effect.catchTags`.
- Combinators: `retryWithBackoff` (`Effect.retry` + `Schedule.exponential` + jitter), `withTimeout`
  (`Effect.timeoutOrElse` with real interruption), `eventually` (a recursive `Effect.sleep` poll on
  the Effect `Clock`, timing out to `EventualConsistencyTimeout`).
- Dependency injection: `CamundaEffect` (`Context.Service`) + `layer(options?)` (`Layer`) so worker /
  orchestration code composes via `Layer` and swaps a test double trivially.
- Pagination: `.paginate(body, opts?)` on every `search*` method, returning an `EffectPaginator`
  (`pages()` / `items()` → `Stream`, `toArray()` → `Effect`). See below.

**Clock-class win:** `eventually` / `withTimeout` run on the Effect `Clock`, so `TestClock.adjust`
advances eventual/timeout deterministically in tests — no real-clock burn. The Promise surface
has the same property via [`createTestClock`](#deterministic-time-jobclock); the difference is
that Effect gives you `TestClock` and the rest of the ecosystem for free.

### Paginated Search as a `Stream`

Every `search*` operation on the Effect client carries the same `.paginate` helper the
Promise client installs, re-expressed in Effect terms: `pages()` and `items()` are
`Stream`s and `toArray()` is an `Effect`. Pages are fetched lazily as they are pulled,
and interrupting the fiber cancels the in-flight page request.

<!-- snippet-source: examples/effect.ts,examples/readme-imports.txt | regions: ReadmeEffectPaginateImport+ReadmeEffectPaginate -->

```ts
import { Effect, Stream } from "effect";
import { createCamundaEffectClient } from "@camunda8/orchestration-cluster-api/effect";

const camunda = createCamundaEffectClient();

// Walk every ACTIVE process instance, 100 per request, without ever holding more
// than one page in memory. `Stream.take` stops pulling — and so stops fetching.
const activeKeys = await Effect.runPromise(
  camunda.searchProcessInstances
    .paginate({ filter: { state: "ACTIVE" }, page: { limit: 100 } })
    .items()
    .pipe(
      Stream.map((instance) => instance.processInstanceKey),
      Stream.take(500),
      Stream.runCollect
    )
);
```

Options: `maxPages` (safety cap), `mode` (`auto` | `cursor` | `offset`), and `consistency`
(forwarded to the first page only — once paging is under way an empty page is
end-of-results, not a stale read).

### Effect Metrics, Tracing and Logging

The Effect client and worker report into Effect's own observability services, so a single
exporter (e.g. `@effect/opentelemetry`) sees SDK and application telemetry together. The
Promise runtime stays Effect-free: the `/effect` adapters consume the SDK's framework-neutral
instrumentation (telemetry hooks, `getBackpressureState()`, the log transport).

- **Tracing** — every operation runs in `Effect.withSpan('camunda.<operationId>')` (kind
  `client`), a child of the caller's current span. HTTP attempts (`http.start` / `http.end` /
  `http.error`) are recorded as span events, so retries show up as repeated attempts. The span's context is
  sent as a W3C `traceparent` header, so server-side traces join yours. Each worker job runs in
  a `camunda.job <type>` span (kind `consumer`) that parents the handler and its
  acknowledgement call.
- **Metrics** — `CamundaMetrics` holds the `Metric`s the SDK updates:
  `camunda_http_requests_total` (by `method`, `status_class`), `camunda_http_retries_total`
  (by `operation`, `reason`), `camunda_http_request_duration_ms`,
  `camunda_operation_duration_ms` (by `operation`, `outcome`), the backpressure gauges
  `camunda_backpressure_{permits_max,permits_current,waiters,severity,backoff_ms}`, and the
  worker's `camunda_jobs_{activated,completed,failed,terminal,defect}_total` and
  `camunda_job_handler_duration_ms` (by `job_type`). Backpressure gauges are sampled after each
  operation; `sampleBackpressure(client)` samples on demand.
- **Logging** — SDK log events go to the Effect `Logger` (level mapped, `scope` and data as
  log annotations), so the worker's own `Effect.log*` calls and the SDK's logs share one
  pipeline. Passing your own `log.transport` keeps it in charge instead.

Use `layer(options)` (rather than `createCamundaEffectClient`) so events raised outside a
fiber — logs, retry timers — use the services of the program that provides the layer. Switch
parts off with `observability: { metrics, tracing, propagateTraceContext, logs: 'sdk' }`.

<!-- snippet-source: examples/effect.ts,examples/readme-imports.txt | regions: ReadmeEffectObservabilityImport+ReadmeEffectObservability -->

```ts
import { Effect, Metric, Schedule } from "effect";
import {
  CamundaEffect,
  CamundaMetrics,
  layer,
  sampleBackpressure,
} from "@camunda8/orchestration-cluster-api/effect";

const program = Effect.gen(function* () {
  const camunda = yield* CamundaEffect;
  // Runs in a `camunda.getTopology` client span (child of `startup` below); the span's
  // context goes out as a W3C `traceparent` header. SDK logs go to the Effect Logger.
  yield* camunda.getTopology();

  // Keep the backpressure gauges current while the client is otherwise idle.
  yield* Effect.forkChild(
    Effect.repeat(sampleBackpressure(camunda), Schedule.spaced("5 seconds"))
  );

  // Every SDK metric is a plain Effect `Metric`: read it, or export the registry.
  const attempts = yield* Metric.value(
    Metric.withAttributes(CamundaMetrics.httpRequests, {
      method: "GET",
      status_class: "2xx",
    })
  );
  yield* Effect.logInfo(`successful GETs: ${attempts.count}`);
}).pipe(Effect.withSpan("startup"), Effect.provide(layer()));

await Effect.runPromise(program);
```

### Effect Job Workers

The same subpath also exposes an **Effect-native job worker** — the long-running
`activateJobs` → handle → `completeJob`/`failJob` loop, modelled as Effect. A handler is
`(job) => Effect.Effect<CompleteVars, JobError, R>` with a **typed failure channel**: a
`RetryableJobError` becomes `failJob` with `retries - 1` (plus an optional server-side backoff),
and a `TerminalJobError` becomes `throwJobError` (caught by a BPMN error boundary, or an incident if
uncaught). Success completes the job with the returned variables. It composes over the same
activation/backpressure runtime the Promise worker uses — it does not reimplement activation.

<!-- snippet-source: examples/effect.ts,examples/readme-imports.txt | regions: ReadmeEffectWorkerImport+ReadmeEffectWorker -->

```ts
import { Effect, Schedule } from "effect";
import {
  createCamundaEffectWorker,
  layer,
  RetryableJobError,
  TerminalJobError,
} from "@camunda8/orchestration-cluster-api/effect";

const program = Effect.gen(function* () {
  // Forked into the current Scope: interrupted (with a best-effort lease release) when
  // the scope closes. Let both type parameters infer — supplying only the completion-
  // variable type (`createCamundaEffectWorker<{ ok: boolean }>(…)`) makes TypeScript
  // fall back to the *default* for the handler's requirements (`R = never`) rather
  // than inferring it, so a handler with dependencies would stop compiling. See
  // "Injecting Services into a Handler".
  yield* createCamundaEffectWorker({
    type: "payment-processing",
    maxJobsToActivate: 10, // activation batch size
    concurrency: 10, // max jobs handled in parallel (backpressure)
    pollInterval: "1 second", // between empty polls, on the Effect Clock
    // Optional: retry the handler in-process on a RetryableJobError before failing the job.
    handlerRetrySchedule: Schedule.spaced("2 seconds"),
    handler: (job) =>
      Effect.gen(function* () {
        if (!job.variables.amount) {
          // Terminal → raise a BPMN error / incident.
          return yield* Effect.fail(
            new TerminalJobError({
              code: "INVALID_INPUT",
              message: "amount is required",
            })
          );
        }
        if (yield* isServiceDown()) {
          // Retryable → failJob(retries - 1) with a re-activation backoff.
          return yield* Effect.fail(
            new RetryableJobError({
              message: "downstream unavailable",
              retryBackoff: "5 seconds",
            })
          );
        }
        return { ok: true }; // success → completeJob(variables)
      }),
  });

  // ... the worker runs for the lifetime of this scope.
  yield* Effect.never;
}).pipe(
  Effect.scoped,
  Effect.provide(layer()) // provides the `/effect` client the worker depends on
);

void program;
```

Worker exports from `.../effect`:

- `createCamundaEffectWorker(config)` – forks the worker into the current `Scope` and returns a
  handle (`{ type, join, interrupt }`); provide the client `layer()` as its dependency.
- `activateJobsStream(type, options)` – the lower-level `Stream.Stream<Job, DomainError, …>` of
  activated jobs, polling on the Effect `Clock`.
- `workerLayer(config)` – a `Layer` that runs a worker for the layer's lifetime.
- Tagged job failures: `RetryableJobError` (→ `failJob`), `TerminalJobError` (→ `throwJobError`),
  together the `JobError` channel.

**Clock-class win:** the activation poll interval and the handler-retry `Schedule` run on the Effect
`Clock`, so `TestClock.adjust` bounds activation/retry timing in virtual time — the whole loop is
deterministic in tests, with no real-clock burn. The Promise worker is equally drivable by pinning
the client clock (see [Deterministic Time](#deterministic-time-jobclock)); what Effect adds here is
`Schedule` composition over the retry policy.

### Injecting Services into a Handler

A handler is `(job) => Effect.Effect<A, JobError, R>`, and `R` — whatever services the handler
depends on — is threaded out through `createCamundaEffectWorker` / `workerLayer` into the worker's
own requirements. So a handler's dependencies are provided, and swapped for mocks, exactly like
any other `Layer`.

<!-- snippet-source: examples/effect.ts,examples/readme-imports.txt | regions: ReadmeEffectWorkerServicesImport+ReadmeEffectWorkerServices -->

```ts
import { Context, Effect, Layer } from "effect";
import {
  CamundaEffect,
  type CamundaEffectClient,
  layer,
  workerLayer,
} from "@camunda8/orchestration-cluster-api/effect";

// A service the handler depends on. Nothing about it is Camunda-specific — it is an
// ordinary Effect service.
class PaymentGateway extends Context.Service<
  PaymentGateway,
  { readonly charge: (amount: number) => Effect.Effect<string> }
>()("PaymentGateway") {}

// The handler's requirements flow out through the worker's own requirements, so the
// worker layer asks for `PaymentGateway` just like it asks for the Camunda client.
const paymentWorker = workerLayer({
  type: "payment-processing",
  handler: (job) =>
    Effect.gen(function* () {
      const gateway = yield* PaymentGateway;
      return { receipt: yield* gateway.charge(Number(job.variables.amount)) };
    }),
});
// paymentWorker: Layer<never, never, CamundaEffect | PaymentGateway>

// Production: the real gateway and a real client.
const liveWorker = paymentWorker.pipe(
  Layer.provide(
    Layer.succeed(PaymentGateway, {
      charge: (amount) => Effect.succeed(`live-receipt-${amount}`),
    })
  ),
  Layer.provide(layer())
);

// Tests: the same worker with *both* dependencies swapped. `CamundaEffect` is a service
// too, so the broker is mocked exactly like the gateway — the worker runs end-to-end
// with neither a payment provider nor a broker.
const fakeClient = {
  activateJobs: () => Effect.succeed({ jobs: [] }),
  completeJob: () => Effect.void,
  failJob: () => Effect.void,
  throwJobError: () => Effect.void,
} as unknown as CamundaEffectClient;

const mockedWorker = paymentWorker.pipe(
  Layer.provide(
    Layer.succeed(PaymentGateway, {
      charge: () => Effect.succeed("mock-receipt"),
    })
  ),
  Layer.provide(Layer.succeed(CamundaEffect, fakeClient))
);
```

`Layer.succeed(CamundaEffect, fakeClient)` is what the SDK's own worker tests use; see
[tests/effect-worker-di.test.ts](https://github.com/camunda/orchestration-cluster-api-js/blob/main/tests/effect-worker-di.test.ts) for worked examples that mock both
dependencies and drive the loop to a `completeJob` / `failJob` under `TestClock`.

> **Gotcha — let both type parameters infer.** `createCamundaEffectWorker<A, R>` has `R = never`
> as its default, and TypeScript does not infer a type parameter when only _some_ are supplied.
> So `createCamundaEffectWorker<{ ok: boolean }>({ ... })` pins `R` to `never`, and a handler with
> dependencies fails to compile with an error pointing at the handler rather than at the missing
> type argument:
>
> ```
> Type 'PaymentGateway' is not assignable to type 'never'.
> ```
>
> Omit both — `A` is inferred from the handler's success value — or supply both
> (`createCamundaEffectWorker<{ receipt: string }, PaymentGateway>({ ... })`).

## Eventual Consistency Polling

Some endpoints accept consistency management options. Pass a `consistency` block (where supported) with `waitUpToMs` and optional `pollIntervalMs` (default 500). If the condition is not met within timeout an `EventualConsistencyTimeoutError` is thrown.

To consume eventual polling in a non‑throwing fashion set the client error mode before invoking an eventually consistent method:
At present the canonical client operates in throwing mode. Non‑throwing adaptation (Result / Effect) is achieved via the functional wrappers rather than mutating the base client.

### Options

`consistency` object fields (all optional except `waitUpToMs`):

| Field            | Type                                      | Description                                                                                                                                                                                                      |
| ---------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `waitUpToMs`     | `number`                                  | Maximum total time to wait before failing. `0` disables polling and returns the first response immediately.                                                                                                      |
| `pollIntervalMs` | `number`                                  | Base delay between attempts (minimum enforced at 10ms). Defaults to `500` or the value of `CAMUNDA_SDK_EVENTUAL_POLL_DEFAULT_MS` if provided.                                                                    |
| `predicate`      | `(result) => boolean \| Promise<boolean>` | Custom success condition. If omitted, non-GET endpoints default to: first 2xx body whose `items` array (if present) is non-empty.                                                                                |
| `trace`          | `boolean`                                 | When true, logs each 200 response body (truncated ~1KB) before predicate evaluation and emits a success line with elapsed time when the predicate passes. Requires log level `debug` (or `trace`) to see output. |
| `onAttempt`      | `(info) => void`                          | Callback after each attempt: `{ attempt, elapsedMs, remainingMs, status, predicateResult, nextDelayMs }`.                                                                                                        |
| `onComplete`     | `(info) => void`                          | Callback when predicate succeeds: `{ attempts, elapsedMs }`. Not called on timeout.                                                                                                                              |

### Trace Logging

Enable by setting `trace: true` inside `consistency`. Output appears under the `eventual` log scope at level `debug` so you must raise the SDK log level (e.g. `CAMUNDA_SDK_LOG_LEVEL=debug`).

Emitted lines (examples):

```
[camunda-sdk][debug][eventual] op=searchJobs attempt=3 trace body={"items":[]}
[camunda-sdk][debug][eventual] op=searchJobs attempt=5 status=200 predicate=true elapsed=742ms totalAttempts=5
```

Use this to understand convergence speed and data shape evolution during tests or to diagnose slow propagation.

### Example

<!-- snippet-source: examples/readme.ts | regions: ReadmeEventualConsistency -->

```ts
const jobs = await camunda.searchJobs(
  {
    filter: { type: "payment" },
  },
  {
    consistency: {
      waitUpToMs: 5000,
      pollIntervalMs: 200,
      trace: true,
      predicate: (r) =>
        Array.isArray(r.items) && r.items.some((j) => j.state === "CREATED"),
    },
  }
);
```

On timeout an `EventualConsistencyTimeoutError` includes diagnostic fields: `{ attempts, elapsedMs, lastStatus, lastResponse, operationId }`.

## Logging

Per‑client logger; no global singleton. The level defaults from `CAMUNDA_SDK_LOG_LEVEL` (default `error`).

<!-- snippet-source: examples/readme.ts | regions: ReadmeLogging -->

```ts
const client = createCamundaClient({
  log: {
    level: "info",
    transport: (evt) => {
      // evt: { level, scope, ts, args, code?, data? }
      console.log(JSON.stringify(evt));
    },
  },
});

const log = client.logger("worker");
log.debug(() => ["expensive detail only if enabled", { meta: 1 }]);
log.code("info", "WORK_START", "Starting work loop", { pid: process.pid });
```

Lazy args (functions with zero arity) are only invoked if the level is enabled.

Update log level / transport at runtime via `client.configure({ log: { level: 'debug' } })`.

### Default Behaviour

Without any explicit `log` option:

- Level = `error` (unless `CAMUNDA_SDK_LOG_LEVEL` is set)
- Transport = console (`console.error` / `console.warn` / `console.log`)
- Only `error` level internal events are emitted (e.g. strict validation failure summaries, fatal auth issues)
- No info/debug/trace noise by default

To silence everything set level to `silent`:

```bash
CAMUNDA_SDK_LOG_LEVEL=silent
```

To enable debug logs via env:

```bash
CAMUNDA_SDK_LOG_LEVEL=debug
```

### Unsafe Deep Diagnostics (`silly`)

Setting `CAMUNDA_SDK_LOG_LEVEL=silly` enables the deepest diagnostics. In addition to everything at `trace`, the SDK will emit HTTP request and response body previews for all HTTP methods under the `telemetry` scope (log line contains `http.body`). This can leak sensitive information (secrets, PII). A warning (`log.level.silly.enabled`) is emitted on client construction. Use only for short‑lived local debugging; never enable in production or share captured logs externally. Body output is truncated (max ~4KB) and form-data parts identify uploaded files as `[File]`.

### Bring Your Own Logger

Provide a `transport` function to forward structured `LogEvent` objects into any logging library.

#### Pino

<!-- snippet-exempt: uses external pino dependency -->

```ts
import pino from 'pino';
import createCamundaClient from '@camunda8/orchestration-cluster-api';

const p = pino();
const client = createCamundaClient({
  log: {
    level: 'info',
    transport: e => {
      const lvl = e.level === 'trace' ? 'debug' : e.level; // map trace
      p.child({ scope: e.scope, code: e.code }).[lvl]({ ts: e.ts, data: e.data, args: e.args }, e.args.filter(a=>typeof a==='string').join(' '));
    }
  }
});
```

#### Winston

<!-- snippet-exempt: uses external winston dependency -->

```ts
import winston from "winston";
import createCamundaClient from "@camunda8/orchestration-cluster-api";

const w = winston.createLogger({
  transports: [new winston.transports.Console()],
});
const client = createCamundaClient({
  log: {
    level: "debug",
    transport: (e) => {
      const lvl = e.level === "trace" ? "silly" : e.level; // winston has 'silly'
      w.log({
        level: lvl,
        message: e.args.filter((a) => typeof a === "string").join(" "),
        scope: e.scope,
        code: e.code,
        data: e.data,
        ts: e.ts,
      });
    },
  },
});
```

#### loglevel

<!-- snippet-exempt: uses external loglevel dependency -->

```ts
import log from "loglevel";
import createCamundaClient from "@camunda8/orchestration-cluster-api";

log.setLevel("info"); // host app level
const client = createCamundaClient({
  log: {
    level: "info",
    transport: (e) => {
      if (e.level === "silent") return;
      const method = (
        ["error", "warn", "info", "debug"].includes(e.level) ? e.level : "debug"
      ) as "error" | "warn" | "info" | "debug";
      (log as any)[method](
        `[${e.scope}]`,
        e.code ? `${e.code}:` : "",
        ...e.args
      );
    },
  },
});
```

#### Notes

- Map `trace` to the nearest available level if your logger lacks it.
- Use `log.code(level, code, msg, data)` for machine-parsable events.
- Redact secrets before logging if you add token contents to custom messages.
- Reconfigure later: `client.configure({ log: { level: 'warn' } })` updates only that client.
- When the effective level is `debug` (or `trace`), the client emits a lazy `config.hydrated` event on construction and `config.reconfigured` on `configure()`, each containing the redacted effective configuration `{ config: { CAMUNDA_... } }`. Secrets are already masked using the SDK's redaction rules.

## Errors

May throw:

- Network / fetch failures
- Non‑2xx HTTP responses
- Validation errors (strict mode)
- `EventualConsistencyTimeoutError`
- `CancelSdkError` on cancellation

### Typed Error Handling

All SDK-thrown operational errors normalize to a discriminated union (`SdkError`) when they originate from HTTP, network, auth, or validation layers. Use the guard `isSdkError` to narrow inside a catch:

<!-- snippet-source: examples/readme-imports.txt,examples/readme.ts | regions: ReadmeErrorHandlingImport+ReadmeErrorHandling -->

```ts
import {
  createCamundaClient,
  isSdkError,
} from "@camunda8/orchestration-cluster-api";

const client = createCamundaClient();

try {
  await client.getTopology();
} catch (e) {
  if (isSdkError(e)) {
    switch (e.name) {
      case "HttpSdkError":
        console.error("HTTP failure", e.status, e.operationId);
        break;
      case "ValidationSdkError":
        console.error("Validation issue on", e.operationId, e.side, e.issues);
        break;
      case "AuthSdkError":
        console.error("Auth problem", e.message, e.status);
        break;
      case "CancelSdkError":
        console.error("Operation cancelled", e.operationId);
        break;
      case "NetworkSdkError":
        console.error("Network layer error", e.message);
        break;
    }
    return;
  }
  // Non-SDK (programmer) error; rethrow or wrap
  throw e;
}
```

Guarantees:

- HTTP errors expose `status` and optional `operationId`.
- If the server returns RFC 9457 / RFC 7807 Problem Details JSON (`type`, `title`, `status`, `detail`, `instance`) these fields are passed through on the `HttpSdkError` when present.
- Validation errors expose `side` and `operationId`.
- Classification is best-effort; unknown shapes fall back to `NetworkSdkError`.

> Advanced: You can still layer your own domain errors on top (e.g. translate certain status codes) by mapping `SdkError` into custom discriminants.

### Functional / Non‑Throwing Variant - EXPERIMENTAL

_Note that this feature is experimental and subject to change._

If you prefer FP‑style explicit error handling instead of exceptions, use the result client wrapper:

<!-- snippet-source: examples/readme-imports.txt,examples/readme.ts | regions: ReadmeResultClientImport+ReadmeResultClient -->

```ts
import {
  createCamundaResultClient,
  isOk,
} from "@camunda8/orchestration-cluster-api";

const camundaR = createCamundaResultClient();
const res = await camundaR.createDeployment({ resources: [file] });
if (isOk(res)) {
  console.log("Deployment key", res.value.deploymentKey);
} else {
  console.error("Deployment failed", res.error);
}
```

API surface differences:

- All async operation methods return `Promise<Result<T>>` where `Result<T> = { ok: true; value: T } | { ok: false; error: unknown }`.
- No exceptions are thrown for HTTP / validation errors (cancellation and programmer errors like invalid argument sync throws are still converted to `{ ok:false }`).
- The original throwing client is available via `client.inner` if you need to mix styles.

Helpers:

<!-- snippet-exempt: one-liner import example -->

```ts
import { isOk, isErr } from "@camunda8/orchestration-cluster-api";
```

When to use:

- Integrating with algebraic effects / functional pipelines.
- Avoiding try/catch nesting in larger orchestration flows.
- Converting to libraries expecting an Either/Result pattern.

### Effect Adapter

For Effect-based projects, wrap the throwing client in an Effect-flavoured facade whose every method
returns an `Effect` with a typed `DomainError` channel:

<!-- snippet-exempt: requires optional effect peer dependency -->

```ts
import { Effect } from "effect";
import { createCamundaEffectClient } from "@camunda8/orchestration-cluster-api/effect";

const camunda = createCamundaEffectClient();

const deployment = await Effect.runPromise(
  camunda.createDeployment({ resources: [file] })
);
console.log(deployment.deployments.length);
```

See [Effect Surface (Opt-In Subpath)](#effect-surface-opt-in-subpath) above for the full surface —
tagged errors, `retryWithBackoff` / `withTimeout` / `eventually`, and `Layer`/`Context` DI.

Notes:

- `effect` is an **optional peer dependency**; only the `./effect` subpath imports it.
- Each method returns `Effect.Effect<Awaited<R>, DomainError, never>`; the throwing client is reachable via `.inner`.
- Failures are narrowed into tagged errors so you discriminate with `Effect.catchTag` / `catchTags`.

## Pagination

Every `search*` operation exposes a `.paginate(body, options?)` method that returns a lazy,
cancelable async stream over **all** matching results. Cursors (or offsets) are advanced
internally, so you never hand-write next-page bookkeeping.

<!-- snippet-source: examples/pagination.ts | regions: PaginateItems -->

```ts
// Stream every matching process instance across all pages. Cursors are advanced
// internally; the loop stops when the server runs out of pages.
async function everyActiveInstanceExample() {
  const camunda = createCamundaClient();

  const stream = camunda.searchProcessInstances.paginate({
    filter: { state: "ACTIVE" },
    page: { limit: 100 },
  });

  for await (const instance of stream.items()) {
    console.log(instance.processInstanceKey);
  }
}
```

Iterate a page at a time with `.pages()`, or drain a bounded result set into an array with
`.toArray()`. Bound long streams with a `maxPages` cap and/or an `AbortSignal`:

<!-- snippet-source: examples/pagination.ts | regions: PaginateBounded -->

```ts
// Bound the stream with an AbortSignal and a hard page cap. A non-zero
// `consistency` window is applied to the first page only, so freshly-written
// data can be waited for without the terminal empty page timing out.
async function boundedPaginationExample(
  processDefinitionId: ProcessDefinitionId
) {
  const camunda = createCamundaClient();
  const ac = new AbortController();
  setTimeout(() => ac.abort(), 30_000);

  const stream = camunda.searchProcessInstances.paginate(
    { filter: { processDefinitionId }, page: { limit: 100 } },
    { signal: ac.signal, maxPages: 10, consistency: { waitUpToMs: 5000 } }
  );

  for await (const instance of stream.items()) {
    console.log(instance.processInstanceKey);
  }
}
```

For advanced use, the low-level `nextPageRequest()` / `paginate()` primitives are also exported
from the package entry point.

## Configuration Reference

Generated doc enumerating all supported environment variables (types, defaults, conditional requirements, redaction rules) is produced at build time:

```
./docs/CONFIG_REFERENCE.md
```

## Deploying Resources (File-only)

The deployment endpoint requires each resource to have a filename (extension used to infer type: `.bpmn`, `.dmn`, `.form` / `.json`). Extensions influence server classification; incorrect or missing extensions may yield unexpected results. Pass an array of `File` objects (NOT plain `Blob`).

### Browser

<!-- snippet-source: examples/readme.ts | regions: ReadmeDeployBrowser -->

```ts
const bpmnXml = `<definitions id="process" xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL">...</definitions>`;
const file = new File([bpmnXml], "order-process.bpmn", {
  type: "application/xml",
});
const result = await camunda.createDeployment({ resources: [file] });
console.log(result.deployments.length);
```

From an existing Blob:

<!-- snippet-exempt: uses hypothetical getBlob() function -->

```ts
const blob: Blob = getBlob();
const file = new File([blob], "model.bpmn");
await camunda.createDeployment({ resources: [file] });
```

### Node (Recommended Convenience)

Use the built-in helper `deployResourcesFromFiles(...)` to read local files and create `File` objects automatically. It returns the enriched `ExtendedDeploymentResult` (adds typed arrays: `processes`, `decisions`, `decisionRequirements`, `forms`, `resources`).

<!-- snippet-source: examples/readme.ts | regions: ReadmeDeployNode -->

```ts
const result = await camunda.deployResourcesFromFiles([
  "./bpmn/order-process.bpmn",
  "./dmn/discount.dmn",
  "./forms/order.form",
]);

console.log(result.processes.map((p) => p.processDefinitionId));
console.log(result.decisions.length);
```

With explicit tenant (overriding tenant from configuration):

<!-- snippet-exempt: small variant of injected deploy example above -->

```ts
await camunda.deployResourcesFromFiles(["./bpmn/order-process.bpmn"], {
  tenantId: "tenant-a",
});
```

Error handling:

<!-- snippet-exempt: small variant of injected deploy example above -->

```ts
try {
  await camunda.deployResourcesFromFiles([]); // throws (empty array)
} catch (e) {
  console.error("Deployment failed:", e);
}
```

Manual construction alternative (if you need custom logic):

<!-- snippet-exempt: alternative construction pattern using node:buffer -->

```ts
import { File } from "node:buffer";
const bpmnXml =
  '<definitions id="process" xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"></definitions>';
const file = new File([Buffer.from(bpmnXml)], "order-process.bpmn", {
  type: "application/xml",
});
await camunda.createDeployment({ resources: [file] });
```

Helper behavior:

- Dynamically imports `node:fs/promises` & `node:path` (tree-shaken from browser bundles)
- Validates Node environment (throws in browsers)
- Lightweight MIME inference: `.bpmn|.dmn|.xml -> application/xml`, `.json|.form -> application/json`, fallback `application/octet-stream`
- Rejects empty path list

Empty arrays are rejected. Always use correct extensions so the server can classify each resource.

## Testing Patterns

Create isolated clients per test file:

<!-- snippet-source: examples/readme.ts | regions: ReadmeTestingClient -->

```ts
const client = createCamundaClient({
  config: {
    CAMUNDA_REST_ADDRESS: "http://localhost:8080",
    CAMUNDA_AUTH_STRATEGY: "NONE",
  },
});
```

Inject a mock fetch:

<!-- snippet-source: examples/readme.ts | regions: ReadmeTestingMock -->

```ts
const client = createCamundaClient({
  fetch: async (_input, _init) =>
    new Response(JSON.stringify({ ok: true }), { status: 200 }),
});
```

## API Documentation

Generate an HTML API reference site with TypeDoc (public entry points only):

```bash
npm run docs:api
```

Output: static site in `docs/api` (open `docs/api/index.html` in a browser or serve the folder, e.g. `npx http-server docs/api`). Entry points: `src/index.ts`, `src/logger.ts`, `src/effect/index.ts`. Internal generated code, scripts, tests are excluded and private / protected members are filtered. Regenerate after changing public exports.

## Contributing

We welcome issues and pull requests. Please read the [CONTRIBUTING.md](https://github.com/camunda/orchestration-cluster-api-js/blob/main/CONTRIBUTING.md) guide before opening a PR to understand:

- Deterministic builds policy (no committed timestamps) – see CONTRIBUTING
- Commit message conventions (Conventional Commits with enforced subject length)
- Release workflow & how to dry‑run semantic‑release locally
- Testing strategy (unit vs integration)
- Performance and security considerations

## License

Apache 2.0
