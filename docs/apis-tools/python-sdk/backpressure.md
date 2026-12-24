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

## Initiating calls fail fast on backpressure

Initiating calls — `create_process_instance`, `create_deployment` (and `deploy_resources_from_files`), `publish_message` and `broadcast_signal` — are **not retried** on HTTP 429 or 503 by default. The call is sent once and raises `BackpressureError`, so the SDK never builds a hidden queue on your producer path. The request was not applied, so it is safe to send again; decide in your application whether to retry, shed load or slow down.

<!-- snippet-source: examples/readme.py | regions: ReadmeInitiationBackpressure -->

```python
from camunda_orchestration_sdk import (
    BackpressureError,
    CamundaClient,
    ProcessCreationById,
)
from camunda_orchestration_sdk.semantic_types import ProcessDefinitionId

with CamundaClient() as client:
    try:
        client.create_process_instance(
            data=ProcessCreationById(
                process_definition_id=ProcessDefinitionId("order-process")
            )
        )
    except BackpressureError as exc:
        # Not applied: safe to send again later, or shed the load.
        print(f"Backpressure (HTTP {exc.status_code}) after {exc.attempts} attempt(s)")
```

`BackpressureError` is distinct from other failures. A 500 with `RESOURCE_EXHAUSTED` in the body and a connection failure before the request was sent (`httpx.ConnectError`, `httpx.ConnectTimeout`, `httpx.PoolTimeout`) were not applied and are still retried as before. A 500 (other than `RESOURCE_EXHAUSTED`), 502 or 504 is outcome-unknown: it raises the usual SDK API error and is not retried. A read or write timeout after send is also outcome-unknown: it propagates as the `httpx` exception (for example `httpx.ReadTimeout`) and is not retried. A 4xx is terminal. `e.__cause__` holds the server's original error.

To let the SDK retry these calls instead, set `CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE=true` (or pass it in the client `configuration`). A 429 / 503 is then retried with the usual backoff within `CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS` (default 3); when the budget is spent the call raises `BackpressureError`. Deployment uploads — `create_deployment` and `deploy_resources_from_files` — stay single-attempt even with this opt-in: the upload is always sent once and a 429 / 503 raises `BackpressureError`, because its file stream cannot be replayed. The other multipart uploads, `create_document` and `create_documents`, are also sent only once, but they are not initiating operations: their 429 / 503 propagates as the usual SDK API error, not as `BackpressureError`. Other operations keep retrying 429 / 503 as before.

To cap how many initiating calls one client sends at once, set `CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT` (default `0`, no limit). When that many are in flight, `CAMUNDA_SDK_INITIATION_OVERFLOW` decides what the next one does: `FAIL_FAST` (default) raises `InitiationLimitError` at once, without sending the request; `BLOCK` waits up to `CAMUNDA_SDK_INITIATION_MAX_WAIT_MS` (default `0`) for a slot and then raises `InitiationLimitError`. A slot is held for the whole call, retries included.

## Job command retries in the job worker

Job commands (complete, fail, throw error) are not idempotent: if one was applied but its response was lost, a retry gets `404 Job not found`. The job worker therefore follows one rule for them:

- **Retried (with exponential backoff)** only when the server says the command was **not applied**: HTTP 429, HTTP 503, HTTP 500 with `RESOURCE_EXHAUSTED` in the body (backpressure), or a connection failure before the request was sent (connection refused, DNS, TLS handshake).
- **Never retried** when the outcome is unknown: HTTP 504, 502, 500 (other than backpressure), a read timeout, or a connection reset after the request was sent. The worker logs a warning ("outcome unknown; the job may have completed, otherwise it will time out and be re-activated"), sends **no** follow-up `fail_job`, and frees the slot. If the command was not applied, the job timeout makes the job available again.
- **HTTP 404** is logged at warning level as "job not found (already completed, failed or timed out)", without a stack trace or follow-up `fail_job`.

Other operations keep their existing retry behavior.
