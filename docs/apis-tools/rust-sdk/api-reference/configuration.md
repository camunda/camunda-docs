---
title: "Configuration"
sidebar_label: "Configuration"
mdx:
  format: md
---

# Configuration

Configuration is resolved from explicit options first, then environment variables, then built-in defaults.

## AuthStrategy

Authentication strategy.

### Variants

| Variant  | Payload | Description                                                                    |
| -------- | ------- | ------------------------------------------------------------------------------ |
| `OAuth`  | —       | OAuth 2.0 client-credentials grant.                                            |
| `Basic`  | —       | HTTP Basic authentication.                                                     |
| `Bearer` | —       | Static bearer token (`CAMUNDA_BEARER_TOKEN`), sent as `Authorization: Bearer`. |
| `None`   | —       | No authentication.                                                             |

## Authentication

Resolves and applies authentication to outgoing requests.

Cloning an `Authentication` shares the same underlying OAuth token cache.

### Methods

| Method        | Description                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| `apply`       | Apply authentication to a generated-client `Configuration`, refreshing the OAuth token if necessary. |
| `from_config` | Build an `Authentication` from resolved configuration.                                               |
| `strategy`    | The configured strategy.                                                                             |

## CamundaConfig

Resolved SDK configuration.

`Debug` is hand-written rather than derived: this struct holds the OAuth client secret
and the basic-auth password, it is re-exported from the crate root, and every client
hands out a reference to its resolved config — so `{config:?}` is reachable from user
code and from anything that embeds a `CamundaConfig` in its own derived `Debug`.

### Fields

| Field                           | Type                    | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rest_address`                  | `String`                | Base REST address of the Orchestration Cluster, including the `/v2` suffix (unless `CAMUNDA_REST_ADDRESS_EXACT` is truthy, in which case the configured address is used as-is, with only trailing slashes trimmed — no `/v2` appended).                                                                                                                                                                                                                                                   |
| `rest_address_exact`            | `bool`                  | Whether `CAMUNDA_REST_ADDRESS_EXACT` opted the REST address out of the `/v2` suffix. Threaded into Falcon command-stream URL construction so an exact base path is reduced to the bare origin — even when that path itself ends in `/v2`.                                                                                                                                                                                                                                                 |
| `auth_strategy`                 | `AuthStrategy`          | Authentication strategy.                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `client_id`                     | `Option<String>`        | OAuth 2.0 client id (client-credentials grant).                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `client_secret`                 | `Option<String>`        | OAuth 2.0 client secret.                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `oauth_url`                     | `Option<String>`        | OAuth 2.0 token endpoint URL.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `token_audience`                | `Option<String>`        | OAuth token audience (sent as the `audience` form parameter).                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `oauth_scope`                   | `Option<String>`        | OAuth scope (optional).                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `oauth_cache_dir`               | `Option<String>`        | Directory for the on-disk OAuth token cache (`CAMUNDA_OAUTH_CACHE_DIR`). When set, fetched tokens are persisted so they survive process restarts.                                                                                                                                                                                                                                                                                                                                         |
| `basic_auth_username`           | `Option<String>`        | Basic-auth username.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `basic_auth_password`           | `Option<String>`        | Basic-auth password.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `bearer_token`                  | `Option<String>`        | Static bearer token (`CAMUNDA_BEARER_TOKEN`) for the `BEARER` strategy. Sent as `Authorization: Bearer <token>` on every request, including the topology probe and the Falcon WebSocket upgrade. Never refreshed.                                                                                                                                                                                                                                                                         |
| `default_tenant_id`             | `Option<String>`        | Default tenant id applied to operations that accept one.                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `backpressure_profile`          | `BackpressureProfile`   | Adaptive backpressure profile (`CAMUNDA_SDK_BACKPRESSURE_PROFILE`).                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `log_level`                     | `LogLevel`              | SDK log level (`CAMUNDA_SDK_LOG_LEVEL`).                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `eventual_poll_default_ms`      | `u64`                   | Default per-operation timeout, in milliseconds, for eventual-consistency polling helpers (`CAMUNDA_SDK_EVENTUAL_POLL_DEFAULT_MS`).                                                                                                                                                                                                                                                                                                                                                        |
| `retry`                         | `RetryConfig`           | Transient-error HTTP retry policy.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `job_command_retry`             | `JobCommandRetryConfig` | Job-command retry rule for unfenced fail / throw-error after an unknown outcome (`CAMUNDA_JOB_COMMAND_RETRY_*`).                                                                                                                                                                                                                                                                                                                                                                          |
| `retry_unknown_outcome`         | `bool`                  | Whether a non-idempotent call (`createProcessInstance`) is resent after an **unknown outcome** (HTTP 500/502/504, or a timeout or connection reset after the request was sent) (`CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME`, default `false`). Off, such a call fails at once with `CamundaError::OutcomeUnknown`; on, it is resent within the normal attempt budget and may create a duplicate.                                                                                                  |
| `retry_initiation_backpressure` | `bool`                  | Whether an **initiating call** (`createProcessInstance`, `deployResource`, `publishMessage`, `broadcastSignal`) is retried when the server answers 429 / 503 (`CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE`, default `false`). Off, such a call is sent once and fails at once with `CamundaError::ServerBackpressure`, so the SDK keeps no hidden queue on the producer path. On, it is retried with the `retry` backoff and budget; a spent budget still fails with `ServerBackpressure`. |
| `tls`                           | `TlsConfig`             | TLS / mutual-TLS configuration.                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `worker_defaults`               | `WorkerDefaults`        | Default job-worker settings sourced from `CAMUNDA_WORKER_*`.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `falcon`                        | `bool`                  | Whether to upgrade to the nanobpmn command-stream transport when the gateway advertises it (`CAMUNDA_FALCON`, default on). When off, the SDK stays on pure REST even against a nanobpmn gateway.                                                                                                                                                                                                                                                                                          |
| `transport_pool`                | `TransportPoolConfig`   | HTTP transport pool: how many REST calls the client puts on the wire at once, and what a call does when that many are already in flight (`CAMUNDA_SDK_HTTP_*`).                                                                                                                                                                                                                                                                                                                           |

### Methods

| Method                    | Description                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `from_env`                | Resolve configuration from process environment variables.                             |
| `from_env_with_overrides` | Resolve configuration from environment variables, with `overrides` taking precedence. |

## ConsistencyOptions

Options controlling an eventual-consistency poll.

### Fields

| Field             | Type               | Description                                                                                                                            |
| ----------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `timeout`         | `Option<Duration>` | Maximum time to keep polling before giving up. `None` uses the SDK default (`CAMUNDA_SDK_EVENTUAL_POLL_DEFAULT_MS`).                   |
| `interval`        | `Duration`         | Delay between polling attempts.                                                                                                        |
| `retry_not_found` | `bool`             | Treat a `404` (not-found) result as "not yet consistent" and keep polling, rather than failing. Useful right after creating an entity. |

### Methods

| Method            | Description                                                      |
| ----------------- | ---------------------------------------------------------------- |
| `interval`        | Set the delay between polling attempts.                          |
| `retry_not_found` | Whether to treat `404` as "not yet consistent" (default `true`). |
| `timeout`         | Set an explicit overall timeout.                                 |

## FalconLinkConfig

Reconnect / failover policy of a Falcon link, fed to the `falconLink` kernel
(`crate::runtime::contract`'s `FalconLink`). The defaults are the Ada contract's.

### Fields

| Field               | Type  | Description                                                                 |
| ------------------- | ----- | --------------------------------------------------------------------------- |
| `reconnect_base_ms` | `u64` | First reconnect backoff (doubles per failure).                              |
| `reconnect_cap_ms`  | `u64` | Reconnect backoff ceiling.                                                  |
| `max_failures`      | `u32` | Consecutive failed reconnects before giving up on the link.                 |
| `reprobe_ms`        | `u64` | After giving up, wait this long and probe again (0: never).                 |
| `min_up_ms`         | `u64` | A link up this long counts as stable: the failure streak and backoff reset. |

## InitiationLimitConfig

Optional client-side cap on the number of **initiating calls** (`createProcessInstance`,
`deployResource`, `publishMessage`, `broadcastSignal`) in flight at once. Disabled by
default, so initiating calls are not gated.

### Fields

| Field           | Type                 | Description                                                                                                                                                           |
| --------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `max_in_flight` | `u32`                | Maximum initiating calls in flight (`CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT`, default `0` = disabled; a negative or malformed value resolves to `0`). Capped at 10 000. |
| `overflow`      | `InitiationOverflow` | What a call does when the cap is reached (`CAMUNDA_SDK_INITIATION_OVERFLOW`: `FAIL_FAST` (default) or `BLOCK`).                                                       |
| `max_wait_ms`   | `u64`                | How long a `BLOCK` call waits for a slot, in milliseconds (`CAMUNDA_SDK_INITIATION_MAX_WAIT_MS`, default `0`; a malformed value resolves to `0`).                     |

### Methods

| Method                    | Description                                                             |
| ------------------------- | ----------------------------------------------------------------------- |
| `from_env`                | Resolve from environment variables (`CAMUNDA_SDK_INITIATION_*`).        |
| `from_env_with_overrides` | Resolve from environment variables, with `overrides` taking precedence. |

## InitiationOverflow

What an initiating call does when the `InitiationLimitConfig` cap is reached
(`CAMUNDA_SDK_INITIATION_OVERFLOW`).

### Variants

| Variant    | Payload | Description                                                                                                           |
| ---------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| `FailFast` | —       | Fail at once with `CamundaError::Backpressure` (`FAIL_FAST`, the default; any unrecognised value also resolves here). |
| `Block`    | —       | Wait up to `InitiationLimitConfig::max_wait_ms` for a slot, then fail with `CamundaError::Backpressure` (`BLOCK`).    |

## JobCommandRetryConfig

The job-command retry rule's one trade-off switch (`CAMUNDA_JOB_COMMAND_RETRY_*`).

Set it on the client with `CamundaOptions::with_job_command_retry`
or the environment, or per worker on `JobWorkerConfig`.
Precedence: per-worker option, explicit client config, environment, default.

### Fields

| Field                     | Type                   | Description                                                                                                                        |
| ------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `unfenced_fail_and_error` | `UnfencedFailAndError` | `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED` (`off` \| `within-lease`, default `off`).                                                     |
| `lease_margin_ms`         | `u64`                  | `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS` (default 2000): with `within-lease`, retries stop this long before the job's deadline. |

## LogLevel

SDK log level, controlling the verbosity of the SDK's structured logging.

### Variants

| Variant | Payload | Description               |
| ------- | ------- | ------------------------- |
| `Off`   | —       | Suppress all SDK logging. |
| `Error` | —       |                           |
| `Warn`  | —       |                           |
| `Info`  | —       |                           |
| `Debug` | —       |                           |
| `Trace` | —       |                           |

### Methods

| Method       | Description                                                   |
| ------------ | ------------------------------------------------------------- |
| `to_tracing` | The matching `tracing::Level`, or `None` when logging is off. |

## PoolOverflow

What a REST call does when the transport pool's in-flight cap is reached.

### Variants

| Variant    | Payload | Description                                                                                             |
| ---------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `Block`    | —       | Wait for an in-flight call to finish, up to `max_wait_ms`, then fail with `CamundaError::Backpressure`. |
| `FailFast` | —       | Fail at once with `CamundaError::Backpressure`.                                                         |

## RetryConfig

Transient-error HTTP retry policy (`CAMUNDA_SDK_HTTP_RETRY_*`).

Operations that fail with a retryable signal (HTTP 429/502/503/504, or a network
error) are retried with exponential backoff and full jitter. Job commands
(complete / fail / throw error) use the same backoff and attempt limit under the
job-command retry rule (see `JobCommandRetryConfig`).

### Fields

| Field           | Type  | Description                                      |
| --------------- | ----- | ------------------------------------------------ |
| `max_attempts`  | `u32` | Maximum number of attempts (1 disables retries). |
| `base_delay_ms` | `u64` | Base backoff delay, in milliseconds.             |
| `max_delay_ms`  | `u64` | Maximum backoff delay, in milliseconds.          |

## TlsConfig

TLS / mutual-TLS configuration (`CAMUNDA_MTLS_*`).

A client certificate (`cert` + `key`) enables mutual TLS; a `ca` enables trusting a
private certificate authority. Inline PEM values take precedence over the `*_path`
file locations.

`Debug` is hand-written for the same reason as `CamundaConfig`'s: the inline PEM
fields carry private key material.

### Fields

| Field            | Type             | Description                                                             |
| ---------------- | ---------------- | ----------------------------------------------------------------------- |
| `cert`           | `Option<String>` | Inline client-certificate PEM (`CAMUNDA_MTLS_CERT`).                    |
| `key`            | `Option<String>` | Inline client-key PEM (`CAMUNDA_MTLS_KEY`).                             |
| `ca`             | `Option<String>` | Inline CA-certificate PEM (`CAMUNDA_MTLS_CA`).                          |
| `cert_path`      | `Option<String>` | Path to a client-certificate PEM (`CAMUNDA_MTLS_CERT_PATH`).            |
| `key_path`       | `Option<String>` | Path to a client-key PEM (`CAMUNDA_MTLS_KEY_PATH`).                     |
| `ca_path`        | `Option<String>` | Path to a CA-certificate PEM (`CAMUNDA_MTLS_CA_PATH`).                  |
| `key_passphrase` | `Option<String>` | Passphrase for an encrypted client key (`CAMUNDA_MTLS_KEY_PASSPHRASE`). |

### Methods

| Method          | Description                                   |
| --------------- | --------------------------------------------- |
| `is_configured` | Whether any TLS material has been configured. |

## TransportPoolConfig

The HTTP transport pool (decision `transport.pool-overflow`).

Every REST call the SDK sends on its own HTTP client is admitted through one pool per
client: at most `max_in_flight` calls are on the wire at once,
so no call waits unseen in the HTTP library's queue. The connection pool is sized from
that cap (one HTTP/1.1 connection per in-flight call), and a new connection is opened
only when every open one is busy; idle connections are kept alive and reused.

### Fields

| Field           | Type           | Description                                                                                                                                                                  |
| --------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `max_in_flight` | `u32`          | Maximum REST calls in flight at once (`CAMUNDA_SDK_HTTP_MAX_IN_FLIGHT`, default `256`, bounded to `1..=10_000`). Also the maximum number of open connections.                |
| `overflow`      | `PoolOverflow` | What a call does when `max_in_flight` calls are already in flight (`CAMUNDA_SDK_HTTP_POOL_OVERFLOW`: `block` (default) or `fail-fast`).                                      |
| `max_wait_ms`   | `u64`          | How long a `block` call waits for room before it fails, in milliseconds (`CAMUNDA_SDK_HTTP_POOL_MAX_WAIT_MS`, default `30000`, bounded to `0..=600_000`; `0` fails at once). |

## UnfencedFailAndError

Whether a `failJob` / `throwError` **without a lease token** is retried after an
unknown outcome (504, a timeout, or a connection reset after sending).

A command with a lease token is fenced: a retry that lands after the job was
re-activated is rejected, so it is always retried. An unfenced fail or throw-error is
not: once the job's lease has expired, another worker may hold the job, and a late
retry would fail or error-throw _that_ worker's activation.

### Variants

| Variant       | Payload | Description                                                                                                                                     |
| ------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `Off`         | —       | Never retry an unfenced fail / throw-error after an unknown outcome (default).                                                                  |
| `WithinLease` | —       | Retry it, but only while this worker can still hold the job: retries stop at the job's deadline minus `JobCommandRetryConfig::lease_margin_ms`. |

## WorkerDefaults

Default job-worker settings sourced from `CAMUNDA_WORKER_*`. Used to seed
`JobWorkerConfig` defaults.

### Fields

| Field                        | Type     | Description                                                                             |
| ---------------------------- | -------- | --------------------------------------------------------------------------------------- |
| `timeout_ms`                 | `i64`    | Job activation timeout, in milliseconds (`CAMUNDA_WORKER_TIMEOUT`).                     |
| `max_concurrent_jobs`        | `i32`    | Maximum concurrent jobs per worker (`CAMUNDA_WORKER_MAX_CONCURRENT_JOBS`).              |
| `request_timeout_ms`         | `i64`    | Long-poll request timeout, in milliseconds (`CAMUNDA_WORKER_REQUEST_TIMEOUT`).          |
| `name`                       | `String` | Worker name reported to the engine (`CAMUNDA_WORKER_NAME`).                             |
| `startup_jitter_max_seconds` | `u64`    | Maximum random startup delay, in seconds (`CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS`). |
