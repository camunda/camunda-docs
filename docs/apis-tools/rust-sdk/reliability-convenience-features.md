---
id: reliability-convenience-features
title: "Reliability & convenience features"
sidebar_label: "Reliability & convenience features"
sidebar_position: 11
mdx:
  format: md
---

# Reliability & convenience features

:::caution Technical Preview
The Rust SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

The runtime mirrors the JS/Python/C# SDKs:

- **Transient HTTP retry** — operations retry `429`/`502`/`503`/`504` and network
  errors with full-jitter backoff (`CAMUNDA_SDK_HTTP_RETRY_*`). Drain operations are never
  retried blindly.
- **Initiating calls fail fast on backpressure** — `create_process_instance`,
  `deploy_resources` / `create_deployment`, `publish_message` and `broadcast_signal` are
  sent **once** when the server answers `429`/`503`: the call fails with
  `CamundaError::ServerBackpressure` (check with `err.is_server_backpressure()`; distinct
  from `OutcomeUnknown` and other API errors), so the SDK keeps no hidden queue on the
  producer path. Back off and try again, or shed the load. Opt in to retrying with the normal
  backoff and budget with `CamundaOptions::with_retry_initiation_backpressure(true)` or
  `CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE=on` (and per create with
  `CreateProcessInstanceOptions::with_retry_initiation_backpressure`); a spent budget still
  fails with `ServerBackpressure`. Other statuses keep their retry rules.
- **No resend after an unknown outcome** — `create_process_instance` is not idempotent. A
  `500`/`502`/`504`, or a timeout or reset after the request was sent, may already have
  created the instance, so it is not resent: the call fails with
  `CamundaError::OutcomeUnknown` (check with `err.is_outcome_unknown()`) and you reconcile,
  e.g. by searching for the instance. Failures before sending are still retried (`429`/`503`
  only with the opt-in above). Opt in to resending (within the normal attempt budget) with
  `CamundaOptions::with_retry_unknown_outcome(true)`, `CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME=true`,
  or per call with `create_process_instance_with_options(.., CreateProcessInstanceOptions::new().with_retry_unknown_outcome(true))`,
  which wins over both.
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
