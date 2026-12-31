---
title: "Configuration"
sidebar_label: "Configuration"
mdx:
  format: md
---

# Configuration

Configuration and authentication types for the Camunda C# SDK.

## CamundaOptions

Options for constructing a `CamundaClient`.

Mirrors the JS SDK's CamundaOptions with idiomatic C# conventions.

```csharp
public sealed class CamundaOptions
```

### Properties

| Property             | Type                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Config`             | `Dictionary<String, String>` | Strongly typed env-style overrides (CAMUNDA_* keys).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `Configuration`      | `IConfiguration`             | An `Configuration.IConfiguration` section (typically `configuration.GetSection("Camunda")`) to bind settings from `appsettings.json` or any other configuration provider. Keys use PascalCase property names (e.g. `RestAddress`, `Auth:Strategy`) and are mapped to the canonical `CAMUNDA_*` env-var names internally. Precedence (highest wins): `CamundaOptions.Config` > `CamundaOptions.Configuration` > environment variables > defaults.                                                                                                                                                                                 |
| `HttpClient`         | `HttpClient`                 | Custom HttpClient factory. If not provided, a default HttpClient is created.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `HttpMessageHandler` | `HttpMessageHandler`         | Custom HttpMessageHandler for the internal HttpClient (ignored if HttpClient is set). Useful for tests (e.g., MockHttpMessageHandler).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `Env`                | `Dictionary<String, String>` | Provide a custom env map (mainly for tests). Defaults to Environment.GetEnvironmentVariable.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `LoggerFactory`      | `ILoggerFactory`             | Logger factory for SDK logging.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `TimeProvider`       | `TimeProvider`               | Clock used for all SDK runtime cadence: worker poll loops, eventual consistency polling, retry backoff, backpressure decay, and OAuth refresh. Defaults to `CamundaTimeProvider.Live` — the system clock, clamped so it cannot move backwards. Passing `TimeProvider.System` also gets this live clock. A custom live clock you supply is used as-is, so it should be non-decreasing too (wrap it in `CamundaTimeProvider`). Supply a `FakeTimeProvider` to make the client's own timing virtual in tests. Note that this pins the client clock only; pinning the engine clock is a separate, explicit step via `PinClockAsync`. |
| `RandomSource`       | `IRandomSource`              | Randomness used for all SDK runtime jitter: HTTP retry backoff, OAuth retry backoff, and worker startup staggering. Defaults to `CamundaRandomSource.Live`, so production jitter stays random. Supply a `SeededRandomSource` alongside a fake `CamundaOptions.TimeProvider` to make the client's timing reproducible as well as virtual.                                                                                                                                                                                                                                                                                         |

## CamundaConfig

Hydrated Camunda configuration. Immutable after construction.

```csharp
public sealed class CamundaConfig
```

### Properties

| Property          | Type                    | Description                                                                                                                                                                                                        |
| ----------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `RestAddress`     | `String`                |                                                                                                                                                                                                                    |
| `TokenAudience`   | `String`                |                                                                                                                                                                                                                    |
| `DefaultTenantId` | `String`                |                                                                                                                                                                                                                    |
| `TenantIds`       | `IReadOnlyList<String>` | Tenant ids job workers activate for, from `CAMUNDA_TENANT_IDS` (comma-separated) or the `TenantIds` configuration path. `null` when unset, in which case activation falls back to `CamundaConfig.DefaultTenantId`. |
| `HttpRetry`       | `HttpRetryConfig`       |                                                                                                                                                                                                                    |
| `Transport`       | `TransportConfig`       | The transport pool (`transport.pool-overflow`): every REST request is admitted through it before it is sent.                                                                                                       |
| `Backpressure`    | `BackpressureConfig`    |                                                                                                                                                                                                                    |
| `OAuth`           | `OAuthConfig`           |                                                                                                                                                                                                                    |
| `Auth`            | `AuthConfig`            |                                                                                                                                                                                                                    |
| `Validation`      | `ValidationConfig`      |                                                                                                                                                                                                                    |
| `LogLevel`        | `String`                |                                                                                                                                                                                                                    |
| `UserAgent`       | `String`                | Optional application user agent (`CAMUNDA_USER_AGENT`). Appended after the SDK identifier `camunda-orchestration-sdk-csharp/`, never replacing it.                                                                 |
| `Eventual`        | `EventualConfig`        |                                                                                                                                                                                                                    |
| `WorkerDefaults`  | `WorkerDefaultsConfig`  |                                                                                                                                                                                                                    |
| `JobCommandRetry` | `JobCommandRetryConfig` |                                                                                                                                                                                                                    |
| `Tls`             | `TlsConfig`             |                                                                                                                                                                                                                    |

## ConfigurationHydrator

Hydrates a `CamundaConfig` from environment variables and overrides. Mirrors the JS SDK's hydrateConfig function.

```csharp
public static class ConfigurationHydrator
```

## AuthConfig

```csharp
public sealed class AuthConfig
```

### Properties

| Property   | Type               | Description |
| ---------- | ------------------ | ----------- |
| `Strategy` | `AuthStrategy`     |             |
| `Basic`    | `BasicAuthConfig`  |             |
| `Bearer`   | `BearerAuthConfig` |             |

## AuthStrategy

Supported authentication strategies.

```csharp
public enum AuthStrategy
```

| Value    | Description                                                        |
| -------- | ------------------------------------------------------------------ |
| `None`   |                                                                    |
| `OAuth`  |                                                                    |
| `Basic`  |                                                                    |
| `Bearer` | Static bearer token sent as `Authorization: Bearer ` (no refresh). |

## BasicAuthConfig

```csharp
public sealed class BasicAuthConfig
```

### Properties

| Property   | Type     | Description |
| ---------- | -------- | ----------- |
| `Username` | `String` |             |
| `Password` | `String` |             |

## OAuthConfig

```csharp
public sealed class OAuthConfig
```

### Properties

| Property       | Type               | Description |
| -------------- | ------------------ | ----------- |
| `ClientId`     | `String`           |             |
| `ClientSecret` | `String`           |             |
| `OAuthUrl`     | `String`           |             |
| `GrantType`    | `String`           |             |
| `Scope`        | `String`           |             |
| `TimeoutMs`    | `Int32`            |             |
| `Retry`        | `OAuthRetryConfig` |             |

## OAuthRetryConfig

```csharp
public sealed class OAuthRetryConfig
```

### Properties

| Property      | Type    | Description |
| ------------- | ------- | ----------- |
| `Max`         | `Int32` |             |
| `BaseDelayMs` | `Int32` |             |

## HttpRetryConfig

```csharp
public sealed class HttpRetryConfig
```

### Properties

| Property                      | Type      | Description                                                                                                                                                                                                                                                                                                    |
| ----------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MaxAttempts`                 | `Int32`   |                                                                                                                                                                                                                                                                                                                |
| `BaseDelayMs`                 | `Int32`   |                                                                                                                                                                                                                                                                                                                |
| `MaxDelayMs`                  | `Int32`   |                                                                                                                                                                                                                                                                                                                |
| `RetryUnknownOutcome`         | `Boolean` | Whether a non-idempotent call (createProcessInstance) is resent after an unknown outcome (500/502/504, or a timeout or reset after the request was sent). Off by default: the call then fails with `OutcomeUnknownException` after one attempt.                                                                |
| `RetryInitiationBackpressure` | `Boolean` | Whether an initiating call (createProcessInstance, createDeployment, publishMessage, broadcastSignal) answered 429/503 is retried with this backoff and budget. Off by default: the call is sent once and fails with `BackpressureException`. With it on, a spent budget still raises `BackpressureException`. |

## BackpressureConfig

```csharp
public sealed class BackpressureConfig
```

### Properties

| Property             | Type      | Description |
| -------------------- | --------- | ----------- |
| `Enabled`            | `Boolean` |             |
| `Profile`            | `String`  |             |
| `ObserveOnly`        | `Boolean` |             |
| `InitialMax`         | `Int32`   |             |
| `SoftFactor`         | `Double`  |             |
| `SevereFactor`       | `Double`  |             |
| `RecoveryIntervalMs` | `Int32`   |             |
| `RecoveryStep`       | `Int32`   |             |
| `DecayQuietMs`       | `Int32`   |             |
| `Floor`              | `Int32`   |             |
| `SevereThreshold`    | `Int32`   |             |

## EventualConfig

```csharp
public sealed class EventualConfig
```

### Properties

| Property        | Type    | Description |
| --------------- | ------- | ----------- |
| `PollDefaultMs` | `Int32` |             |

## ValidationConfig

```csharp
public sealed class ValidationConfig
```

### Properties

| Property   | Type             | Description |
| ---------- | ---------------- | ----------- |
| `Request`  | `ValidationMode` |             |
| `Response` | `ValidationMode` |             |
| `Raw`      | `String`         |             |

## ValidationMode

Validation modes for request/response validation.

```csharp
public enum ValidationMode
```

| Value       | Description |
| ----------- | ----------- |
| `None`      |             |
| `Warn`      |             |
| `Strict`    |             |
| `Fanatical` |             |

## JobWorkerConfig

Configuration for a `JobWorker`.

```csharp
public sealed class JobWorkerConfig
```

### Properties

| Property                  | Type                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JobType`                 | `String`                     | The BPMN job type to subscribe to (e.g. `"payment-service"`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `JobTimeoutMs`            | `Nullable<Int64>`            | How long (in ms) the job is reserved for this worker before the broker makes it available to other workers. Falls back to `CAMUNDA_WORKER_TIMEOUT` environment variable.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `MaxConcurrentJobs`       | `Nullable<Int32>`            | Maximum number of jobs that may be in-flight (activated and being handled) concurrently by this worker. Controls how many jobs are requested per poll and how many handler tasks run in parallel. For I/O-bound handlers (HTTP calls, database queries), higher values (32–128) improve throughput because async handlers release threads during awaits. For CPU-bound handlers, set to `Environment.ProcessorCount` or lower to avoid over-subscribing the thread pool. Set to `1` for sequential (single-job-at-a-time) processing. Falls back to `CAMUNDA_WORKER_MAX_CONCURRENT_JOBS` environment variable, then `10`.                                                                                                                                                                                           |
| `PollIntervalMs`          | `Int32`                      | Delay (in ms) between poll cycles when no jobs are available or when at capacity. Default: 500 ms.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `PollTimeoutMs`           | `Nullable<Int64>`            | Long-poll timeout (in ms) sent to the broker. The broker holds the activation request open until jobs are available or this timeout elapses. `null` or `0` = broker default; negative = long polling disabled.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `FetchVariables`          | `List<String>`               | Variable names to fetch from the process instance scope. `null` = fetch all.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `WorkerName`              | `String`                     | Worker name sent to the broker for logging and diagnostics. Auto-generated if not set.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `AutoStart`               | `Boolean`                    | Whether to start polling immediately on creation. Default: `true`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `StartupJitterMaxSeconds` | `Double`                     | Maximum random delay (in seconds) before the worker starts polling. When multiple application instances restart simultaneously, this spreads out initial activation requests to avoid saturating the server. `0` (the default) means no delay.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `TenantIds`               | `IReadOnlyList<String>`      | Restrict job activation to the given tenant IDs (multi-tenant setups). Cannot be combined with `JobWorkerConfig.TenantId` — setting both is rejected with `ArgumentException`. If neither `JobWorkerConfig.TenantIds` nor `JobWorkerConfig.TenantId` is set (or `JobWorkerConfig.TenantIds` is empty), the activation request falls back to `CamundaConfig.TenantIds` (from the `CAMUNDA_TENANT_IDS` environment variable, comma-separated), then to `[CamundaConfig.DefaultTenantId]` (which itself defaults to `""` and can be overridden via the `CAMUNDA_DEFAULT_TENANT_ID` environment variable).                                                                                                                                                                                                              |
| `TenantId`                | `String`                     | Convenience for the common single-tenant case. Equivalent to setting `JobWorkerConfig.TenantIds` to `[TenantId]`. Cannot be combined with `JobWorkerConfig.TenantIds`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `TenantFilter`            | `Nullable<TenantFilterEnum>` | Tenant filtering strategy for job activation. `TenantFilterEnum.PROVIDED` (the server default when this is `null`) activates jobs for the tenants named in `JobWorkerConfig.TenantIds` / `JobWorkerConfig.TenantId`, falling back to the default tenant. `TenantFilterEnum.ASSIGNED` activates jobs for whichever tenants are currently assigned to the authenticated client, re-evaluated by the server on every activation request — so tenant assignment changes take effect without restarting the worker. No tenant IDs are sent, and `JobWorkerConfig.TenantIds` / `JobWorkerConfig.TenantId` must not be set (the server would silently ignore them). Requires multi-tenancy to be enabled on the cluster; otherwise the server rejects the activation request with HTTP 400. Requires Camunda 8.9 or later. |
| `WithLease`               | `Boolean`                    | Activate jobs with a lease. Each job then carries a lease token that the worker sends back on complete, fail, and throw-error, so the engine can fence the command against a superseded activation (for example after the job timed out and another worker picked it up). Off by default, matching the engine. Requires a server that returns lease tokens: rather than degrade to unfenced commands, a worker that asked for a lease and is handed a job whose token is missing or invalid stops with `LeaseNotHonoredException`, surfaced through `CamundaClient.RunWorkersAsync`.                                                                                                                                                                                                                                |
| `JobCommandRetry`         | `JobCommandRetryOptions`     | Per-worker override of the job-command retry rule for `failJob`/`throwError` sent without a lease token after an unknown outcome. Each property that is set overrides the client value (`CamundaConfig.JobCommandRetry`, from explicit config, then `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED` / `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS`, then the default `UnfencedJobCommandRetry.Off` / 2000 ms).                                                                                                                                                                                                                                                                                                                                                                                                                  |

## ConfigErrorCode

Configuration hydration errors.

```csharp
public enum ConfigErrorCode
```

| Value                     | Description |
| ------------------------- | ----------- |
| `MissingRequired`         |             |
| `InvalidEnum`             |             |
| `InvalidBoolean`          |             |
| `InvalidInteger`          |             |
| `InvalidValidationSyntax` |             |

## ConfigErrorDetail

```csharp
public sealed class ConfigErrorDetail
```

### Properties

| Property  | Type              | Description |
| --------- | ----------------- | ----------- |
| `Key`     | `String`          |             |
| `Code`    | `ConfigErrorCode` |             |
| `Message` | `String`          |             |
