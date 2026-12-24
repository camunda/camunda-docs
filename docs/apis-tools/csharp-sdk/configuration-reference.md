---
id: configuration-reference
title: "Configuration Reference"
sidebar_label: "Configuration Reference"
sidebar_position: 5
mdx:
  format: md
---

# Configuration Reference

The SDK uses environment variables for configuration, matching the [JS SDK](https://github.com/camunda/orchestration-cluster-api-js) conventions:

| Variable                                    | Description                                                                                                                                                                        | Default              |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `CAMUNDA_REST_ADDRESS`                      | Cluster REST API address                                                                                                                                                           | —                    |
| `CAMUNDA_REST_ADDRESS_EXACT`                | Use `CAMUNDA_REST_ADDRESS` verbatim, skipping the automatic `/v2` suffix (e.g. behind a gateway)                                                                                   | `false`              |
| `CAMUNDA_AUTH_STRATEGY`                     | `NONE`, `OAUTH`, `BASIC`, or `BEARER`                                                                                                                                              | Auto-detected        |
| `CAMUNDA_CLIENT_ID`                         | OAuth client ID                                                                                                                                                                    | —                    |
| `CAMUNDA_CLIENT_SECRET`                     | OAuth client secret                                                                                                                                                                | —                    |
| `CAMUNDA_OAUTH_URL`                         | OAuth token endpoint                                                                                                                                                               | —                    |
| `CAMUNDA_TOKEN_AUDIENCE`                    | OAuth audience                                                                                                                                                                     | —                    |
| `CAMUNDA_OAUTH_GRANT_TYPE`                  | OAuth grant type                                                                                                                                                                   | `client_credentials` |
| `CAMUNDA_OAUTH_SCOPE`                       | OAuth scope                                                                                                                                                                        | —                    |
| `CAMUNDA_OAUTH_TIMEOUT_MS`                  | OAuth token request timeout (ms)                                                                                                                                                   | `5000`               |
| `CAMUNDA_OAUTH_RETRY_MAX`                   | Max OAuth token fetch retries                                                                                                                                                      | `5`                  |
| `CAMUNDA_OAUTH_RETRY_BASE_DELAY_MS`         | OAuth retry base delay (ms)                                                                                                                                                        | `1000`               |
| `CAMUNDA_BASIC_AUTH_USERNAME`               | Basic auth username                                                                                                                                                                | —                    |
| `CAMUNDA_BASIC_AUTH_PASSWORD`               | Basic auth password                                                                                                                                                                | —                    |
| `CAMUNDA_BEARER_TOKEN`                      | Static bearer token (secret), sent as `Authorization: Bearer <token>`                                                                                                              | —                    |
| `CAMUNDA_DEFAULT_TENANT_ID`                 | Default tenant ID                                                                                                                                                                  | `<default>`          |
| `CAMUNDA_TENANT_IDS`                        | Comma-separated tenant IDs for job activation (overrides `CAMUNDA_DEFAULT_TENANT_ID` for workers)                                                                                  | —                    |
| `CAMUNDA_SDK_LOG_LEVEL`                     | Log level (`error`, `warn`, `info`, `debug`, `trace`, `silent`)                                                                                                                    | `error`              |
| `CAMUNDA_USER_AGENT`                        | Application user agent, appended after the SDK identifier `camunda-orchestration-sdk-csharp/<version>` in every request's `User-Agent` header                                      | —                    |
| `CAMUNDA_SDK_VALIDATION`                    | Validation mode (see below)                                                                                                                                                        | `req:none,res:none`  |
| `CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS`       | Total HTTP retry attempts (initial + retries)                                                                                                                                      | `3`                  |
| `CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS`      | HTTP retry base backoff (ms)                                                                                                                                                       | `100`                |
| `CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS`       | HTTP retry max backoff cap (ms)                                                                                                                                                    | `2000`               |
| `CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME`         | Resend `createProcessInstance` after an unknown outcome (500/502/504, timeout or reset after send); off raises `OutcomeUnknownException`                                           | `false`              |
| `CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE` | Retry initiating calls (`createProcessInstance`, `createDeployment`, `publishMessage`, `broadcastSignal`) answered 429/503; off sends them once and raises `BackpressureException` | `false`              |
| `CAMUNDA_SDK_HTTP_MAX_IN_FLIGHT`            | Transport pool cap: REST requests in flight at once; the HTTP connection pool is sized from it                                                                                     | `256`                |
| `CAMUNDA_SDK_HTTP_OVERFLOW`                 | A request over the cap: `BLOCK` waits for a slot, `FAIL_FAST` raises `TransportPoolExhaustedException` at once                                                                     | `BLOCK`              |
| `CAMUNDA_SDK_HTTP_MAX_WAIT_MS`              | With `BLOCK`, the longest wait for a slot before `TransportPoolExhaustedException` (ms)                                                                                            | `30000`              |
| `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED`        | Retry unfenced failJob/throwError after an unknown outcome: `off` or `within-lease`                                                                                                | `off`                |
| `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS` | Margin before the job deadline at which `within-lease` retries stop (ms)                                                                                                           | `2000`               |
| `CAMUNDA_SDK_EVENTUAL_POLL_DEFAULT_MS`      | Default eventual consistency poll interval (ms)                                                                                                                                    | `500`                |
| `ZEEBE_REST_ADDRESS`                        | Alias for `CAMUNDA_REST_ADDRESS`                                                                                                                                                   | —                    |
| `CAMUNDA_MTLS_CERT`                         | Inline PEM client certificate                                                                                                                                                      | —                    |
| `CAMUNDA_MTLS_KEY`                          | Inline PEM client private key                                                                                                                                                      | —                    |
| `CAMUNDA_MTLS_CA`                           | Inline PEM CA bundle                                                                                                                                                               | —                    |
| `CAMUNDA_MTLS_CERT_PATH`                    | Path to client certificate (PEM)                                                                                                                                                   | —                    |
| `CAMUNDA_MTLS_KEY_PATH`                     | Path to client private key (PEM)                                                                                                                                                   | —                    |
| `CAMUNDA_MTLS_CA_PATH`                      | Path to CA bundle (PEM)                                                                                                                                                            | —                    |
| `CAMUNDA_MTLS_KEY_PASSPHRASE`               | Passphrase for encrypted private key                                                                                                                                               | —                    |
| `CAMUNDA_MTLS_REVOCATION_MODE`              | Revocation checking for server chains validated against the custom CA: `nocheck`, `online` or `offline`                                                                            | `nocheck`            |

For backpressure configuration variables, see [Global Backpressure](resilience.md#global-backpressure-adaptive-concurrency).
