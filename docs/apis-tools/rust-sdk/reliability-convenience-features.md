---
id: reliability-convenience-features
title: "Reliability & convenience features"
sidebar_label: "Reliability & convenience features"
sidebar_position: 10
mdx:
  format: md
---

# Reliability & convenience features

:::caution Technical Preview
The Rust SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

The runtime mirrors the JS/Python/C# SDKs:

- **Transient HTTP retry** — initiating operations retry `429`/`502`/`503`/`504` and network
  errors with full-jitter backoff (`CAMUNDA_SDK_HTTP_RETRY_*`). Drain operations are never
  retried blindly.
- **Job-command retry** — `complete_job`, `fail_job` and `throw_job_error` retry by whether
  the command is fenced by a job lease token; see
  [Job-command retry](https://github.com/camunda/orchestration-cluster-api-rust/blob/main/job-workers.md#job-command-retry). No job-command error ever turns into a `failJob`.
- **Eventual-consistency polling** — `client.eventual(opts, op)` / `eventual_until(opts, op,
predicate)` retry `404` reads (the symptom of replication lag) until consistent or the
  window elapses.
- **Mutual TLS** — client cert/key/CA from `CAMUNDA_MTLS_*` (inline PEM or file path). The
  same material secures the Falcon command stream: an `https://` gateway is reached over
  `wss://` (needs the default `rustls` feature; a `native-tls`-only build stays on REST).
  The files are read once, when the client is built. A client passed through
  `with_http_client` also stays on REST against an `https://` gateway, because the SDK
  cannot apply that client's TLS policy to the command stream.
- **OAuth disk token cache** — set `CAMUNDA_OAUTH_CACHE_DIR` to share tokens across processes
  (atomic write, namespaced per client/audience). The cached token is a live credential: on
  unix the SDK creates the cache file mode `0600` and, when it creates the directory itself,
  mode `0700` (a directory you created keeps your permissions). Windows has no mode bit, so
  the file inherits the directory's ACL — point `CAMUNDA_OAUTH_CACHE_DIR` at a per-user
  location there.
- **Default-tenant injection** — `CAMUNDA_DEFAULT_TENANT_ID` is applied automatically wherever
  a tenant is accepted.
- **Configurable logging** — `client.init_logging()` installs a `tracing` subscriber filtered
  to `CAMUNDA_SDK_LOG_LEVEL`.
- **Facade convenience methods** — `cancel_process_instance`, `get_process_instance`,
  `publish_message`, `correlate_message`, `broadcast_signal`, `evaluate_decision`,
  `search_variables` / `search_variables_as::<T>()`.
- **Worker lifecycle** — `client.spawn_worker(..)` registers managed workers;
  `running_workers()` lists them and `stop_all_workers().await` drains and stops them all
  gracefully. Per-worker control via the `JobWorkerHandle` returned from
  `JobWorker::spawn`.
