---
id: connection-pool-tuning
title: Connection Pool Tuning
sidebar_label: Connection Pool Tuning
sidebar_position: 17
mdx:
  format: md
---

# Connection Pool Tuning

`CamundaAsyncClient` uses an `httpx.AsyncClient` with httpx's default pool limits (`max_connections=100`, `max_keepalive_connections=20`). httpcore's connection pool does work proportional to the number of pooled connections on every request, so with the async client **more requests in flight does not mean more throughput** — beyond a point it only costs more CPU per request. In benchmarks on a 2-vCPU host, create-heavy workloads peaked at around 10–25 concurrent connections.

When `CAMUNDA_WORKER_MAX_CONCURRENT_JOBS` is set and neither `CAMUNDA_HTTP_MAX_CONNECTIONS` nor an explicit `limits` entry is configured, `CamundaAsyncClient` sizes its pool from that concurrency: `max_connections` (and the in-flight admission bound) equals `CAMUNDA_WORKER_MAX_CONCURRENT_JOBS + 1`. The extra slot is for the job worker's activation long poll, which holds a connection for the whole poll, so it cannot starve job completions or other requests on the client. If several workers share one client, set `CAMUNDA_HTTP_MAX_CONNECTIONS` to cover every worker's long poll plus its concurrency. Keep-alive stays at httpx's default of 20. Without either setting, httpx's default of 100 connections applies. The sync `CamundaClient` is not affected by this default.

If your application runs many concurrent requests (for example, bulk-creating process instances with `asyncio.gather`), cap the pool with the `CAMUNDA_HTTP_MAX_CONNECTIONS` configuration key (environment variable or explicit configuration entry). When set, the SDK builds its httpx clients — sync and async — with `httpx.Limits(max_connections=N, max_keepalive_connections=N)`:

<!-- snippet-exempt: configuration fragment -->

```python
import os
from camunda_orchestration_sdk import CamundaAsyncClient

os.environ["CAMUNDA_HTTP_MAX_CONNECTIONS"] = "20"

async with CamundaAsyncClient() as client:
    ...
```

For finer control (for example, a different keepalive bound), pass an explicit `limits` entry via `httpx_args` — it takes precedence over `CAMUNDA_HTTP_MAX_CONNECTIONS`:

<!-- snippet-exempt: configuration fragment -->

```python
import httpx
from camunda_orchestration_sdk import CamundaAsyncClient

async with CamundaAsyncClient(
    httpx_args={
        "limits": httpx.Limits(max_connections=20, max_keepalive_connections=20),
    },
) as client:
    ...
```

`CamundaAsyncClient` admits at most as many requests as the pool can carry (`max_connections`, also with `http2=True`) and keeps any further calls waiting in its own queue, so no caller ever waits inside httpx's pool (whose bookkeeping grows quadratically with the number of waiting callers). What happens to a call when the pool is full is set by `CAMUNDA_HTTP_POOL_OVERFLOW`:

- `WAIT` (default): the call waits for a free slot, up to `CAMUNDA_HTTP_POOL_WAIT_TIMEOUT_MS` (default: the client's `timeout` argument, 5 seconds when omitted), then raises `PoolOverflowError`.
- `FAIL_FAST`: the call raises `PoolOverflowError` at once.

With `http2=True`, admission also follows the server's HTTP/2 stream limit: httpx carries all requests to one server over a single HTTP/2 connection, so the SDK admits one request until the first response shows what was negotiated, then admits up to the smaller of `max_connections` and the server's `SETTINGS_MAX_CONCURRENT_STREAMS` (or the full capacity if the server answered with HTTP/1.1). When that connection closes or expires, admission drops back to one request until its replacement has negotiated, and with several mounted transports each one follows only the limit it negotiated itself (all of them together still share `max_connections`), so an HTTP/2 mount with a low stream limit does not hold back requests on an HTTP/1.1 mount. Calls beyond the stream limit therefore wait in the SDK's queue, so `FAIL_FAST` and the `WAIT` deadline apply to them and the wait is counted in `queued_ms`.

`PoolOverflowError` (from `camunda_orchestration_sdk.runtime.pool_admission`) subclasses `httpx.PoolTimeout`, so existing handlers for httpx pool timeouts still catch it.

Your own requests are never retried after `PoolOverflowError`. A job worker's complete, fail or throw-error command is different: the handler's work is done, and the rejected command was never sent, so the worker retries it with its job-command backoff while the retry would still be sent before the job's deadline. If no retry fits, it logs a warning and the job times out and is re-activated.

Each response the async client receives carries a `CallTiming` in `response.extensions["camunda_timing"]`: `queued_ms` is the time spent waiting for a pool slot and `server_ms` the time from sending the request to receiving the response headers. Read it from an httpx response event hook:

<!-- snippet-exempt: configuration fragment -->

```python
import httpx
from camunda_orchestration_sdk import CamundaAsyncClient

async def log_timing(response: httpx.Response) -> None:
    timing = response.extensions["camunda_timing"]
    print(response.request.url.path, timing.queued_ms, timing.server_ms)

async with CamundaAsyncClient(
    httpx_args={"event_hooks": {"response": [log_timing]}},
) as client:
    ...
```

Job workers are bounded by `max_concurrent_jobs`; keep that in the same range on small hosts. Long-polling job activation holds a pool slot for the whole poll, so size the pool above the number of job workers sharing a client.
