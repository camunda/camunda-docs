---
id: http-transport-pool
title: "HTTP transport pool"
sidebar_label: "HTTP transport pool"
sidebar_position: 9
mdx:
  format: md
---

# HTTP transport pool

:::caution Technical Preview
The Rust SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

Every REST call the SDK makes is admitted through one transport pool per client (shared by
its clones; keep one client per process). At most `CAMUNDA_SDK_HTTP_MAX_IN_FLIGHT` calls
are on the wire at once, so no call waits unseen in the HTTP library's own queue. A call
over the cap waits for room (`block`, up to `CAMUNDA_SDK_HTTP_POOL_MAX_WAIT_MS`) or fails at
once (`fail-fast`), with `CamundaError::Backpressure` either way.

The connection pool is sized from the same cap, never from a library default. Connections
are kept alive and reused: a new one is opened only when every open connection is busy, and
one that replaces a lost connection counts as a reconnect. A call that finds no idle
connection without being granted a new one waits for a connection returning to the pool
(no timer); a granted connect keeps its slot until it finishes. Idle sockets are bounded by
the HTTP library's idle pool (`pool_max_idle_per_host` = the cap): reqwest does not report
when a kept-alive socket closes, so the SDK does not count idle sockets exactly. Each call's `queued_ms`
(admission to the wire) and `server_ms` (wire to response) are logged at `debug`.
`CamundaClient::transport_pool_stats()` returns the cap, calls and connections in use,
reconnects and the last call's timing.

A streaming download (`get_document`, `get_resource_content_binary`) stays admitted until
its body is read to the end or the `reqwest::Response` is dropped, because the body still
occupies its connection. `answer_probe` is admitted through a second, small pool (4 calls
and connections) so an answer always progresses while pending `create_probe` calls fill
the main pool, also at a cap of 1. A `create_process_instance` that awaits completion is
admitted through a third pool, sized like the main one, so it never fills the pool its
workers activate and complete jobs through. The client's total socket limit is the sum of
the three: `2 * CAMUNDA_SDK_HTTP_MAX_IN_FLIGHT + 4` (516 by default).

The same rule is specified for every Camunda SDK (decision `transport.pool-overflow`) and
replayed here from the shared golden trace. With `CamundaOptions::with_http_client` the
calls are still admitted through the pool, but the supplied client manages its own
connections. A `Configuration` from `CamundaClient::configuration()` is not admitted.
