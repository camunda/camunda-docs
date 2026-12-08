---
id: backpressure
title: Backpressure
sidebar_label: Backpressure
sidebar_position: 15
mdx:
  format: md
---

# Backpressure

The SDK includes built-in adaptive backpressure management that protects the Camunda cluster from overload. When the cluster returns backpressure signals (HTTP 429, 503, or `RESOURCE_EXHAUSTED`), the SDK automatically reduces outbound concurrency. When conditions improve, it gradually recovers — returning to full throughput with no manual intervention.

This is enabled by default with the `BALANCED` profile and requires no configuration. Operations that drain work from the cluster (completing jobs, failing jobs) are never throttled.

| Profile              | Behavior                                                                                        |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `BALANCED` (default) | Adaptive concurrency gating with AIMD-style permit management and exponential backoff at floor. |
| `LEGACY`             | Observe-only — records severity but never gates or queues requests.                             |

Set the profile via the `CAMUNDA_SDK_BACKPRESSURE_PROFILE` environment variable.

## Job command retries in the job worker

Job commands (complete, fail, throw error) are not idempotent: if one was applied but its response was lost, a retry gets `404 Job not found`. The job worker therefore follows one rule for them:

- **Retried (with exponential backoff)** only when the server says the command was **not applied**: HTTP 429, HTTP 503, HTTP 500 with `RESOURCE_EXHAUSTED` in the body (backpressure), or a connection failure before the request was sent (connection refused, DNS, TLS handshake).
- **Never retried** when the outcome is unknown: HTTP 504, 502, 500 (other than backpressure), a read timeout, or a connection reset after the request was sent. The worker logs a warning ("outcome unknown; the job may have completed, otherwise it will time out and be re-activated"), sends **no** follow-up `fail_job`, and frees the slot. If the command was not applied, the job timeout makes the job available again.
- **HTTP 404** is logged at warning level as "job not found (already completed, failed or timed out)", without a stack trace or follow-up `fail_job`.

Other operations keep their existing retry behavior.
