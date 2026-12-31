---
id: job-workers
title: Job Workers
sidebar_label: Job Workers
sidebar_position: 13
mdx:
  format: md
---

# Job Workers

Job workers long-poll for available jobs, execute a callback, and automatically complete or fail the job based on the return value. Workers are available on `CamundaAsyncClient`.

Handlers receive a context object that includes a `client` reference, so your handler can make API calls during job execution. The context type depends on the execution strategy:

- **Async handlers** → `ConnectedJobContext` with `client: CamundaAsyncClient` (use `await`)
- **Thread handlers** → `SyncJobContext` with `client: CamundaClient` (call directly)
- **Process handlers** → plain `JobContext` (no client — cannot be pickled across process boundaries)

<!-- snippet-source: examples/readme.py | regions: ReadmeJobWorker -->

```python
import asyncio

from camunda_orchestration_sdk import CamundaAsyncClient, ConnectedJobContext, WorkerConfig

async def handle_job(job_context: ConnectedJobContext) -> dict[str, object]:
    variables = job_context.variables.to_dict()
    job_context.log.info(f"Processing job {job_context.job_key}: {variables}")
    return {"result": "processed"}

async def main() -> None:
    async with CamundaAsyncClient() as client:
        config = WorkerConfig(
            job_type="my-service-task",
            job_timeout_milliseconds=30_000,
        )
        client.create_job_worker(config=config, callback=handle_job)

        # Keep workers running until cancelled
        await client.run_workers()

asyncio.run(main())
```

## Job Variables Are Untrusted Input

`job.variables` reaches your handler from the server, but its content is set by whoever started or advanced the process instance — an API caller, another worker, or a message payload. Treat it as untrusted input.

`job.custom_headers` has a different origin: it is defined in the BPMN model at modelling time, so it is trustworthy exactly as far as your control over who may deploy a process definition to the cluster. Everything below about what the SDK does and does not check applies to both.

What the SDK does:

- **Deserialisation is JSON-only.** Variables and custom headers are parsed with `json` into plain `dict`, `list`, `str`, `int`, `float`, `bool` and `None` values. No class is ever instantiated from the payload, so nothing a variable contains can decide what code runs. `job.variables.to_dict()` returns those plain values.
- **Each job gets its own context.** Variables are not shared or mutated across concurrently running jobs.

What the SDK does **not** do:

- **No size limit.** The SDK does not bound the size of a variable payload. Name the variables your handler needs with `WorkerConfig.fetch_variables`; that is the supported way to bound what a worker receives.
- **No depth limit.** Nesting is bounded only by CPython's own recursion limit during parsing. A handler that walks a variable recursively should bound its own recursion rather than assume the payload is shallow.
- **No content validation.** A variable's value is whatever was written to it; the SDK does not check it against a schema. Validate it in your handler — `MyModel.model_validate(job.variables.to_dict())` is the shortest route. (`search_variables_as_dto` is a different tool: it derives a query from a model's fields to bound what a _search_ fetches, and returns a `VariableMap` whose values are unvalidated until you call `.validate()`.)

A separate question, what crosses the process pool's pickle boundary, is covered under [Execution Strategies](#execution-strategies).

## Using the Client in a Job Handler

Because `ConnectedJobContext` and `SyncJobContext` include a `client` reference, your handler can make API calls during job execution — for example, publishing a message to trigger another part of the process.

**Async handlers** (`execution_strategy="async"`) — `await` the client method directly:

<!-- snippet-source: examples/readme.py | regions: ReadmeAsyncHandler -->

```python
from camunda_orchestration_sdk import ConnectedJobContext, MessagePublicationRequest, MessagePublicationRequestVariables

async def handle_order(job: ConnectedJobContext) -> dict[str, object]:
    variables = job.variables.to_dict()
    order_id = variables["orderId"]

    await job.client.publish_message(
        data=MessagePublicationRequest(
            name="order-processed",
            correlation_key=order_id,
            time_to_live=60000,
            variables=MessagePublicationRequestVariables.from_dict({"orderId": order_id, "status": "completed"}),
        )
    )

    job.log.info(f"Published order-processed message for order {order_id}")
    return {"status": "done"}
```

**Sync (thread) handlers** (`execution_strategy="thread"`) — `job.client` is a sync `CamundaClient`, so call methods directly:

<!-- snippet-source: examples/readme.py | regions: ReadmeSyncHandler -->

```python
from camunda_orchestration_sdk import MessagePublicationRequest, MessagePublicationRequestVariables, SyncJobContext

def handle_order(job: SyncJobContext) -> dict[str, object]:
    variables = job.variables.to_dict()
    order_id = variables["orderId"]

    job.client.publish_message(
        data=MessagePublicationRequest(
            name="order-processed",
            correlation_key=order_id,
            time_to_live=60000,
            variables=MessagePublicationRequestVariables.from_dict({"orderId": order_id, "status": "completed"}),
        )
    )

    job.log.info(f"Published order-processed message for order {order_id}")
    return {"status": "done"}
```

> **Note:** The SDK automatically provides the right client type for each strategy — async handlers get `CamundaAsyncClient` (use `await`), thread handlers get `CamundaClient` (call directly). You don't need to create or manage these clients yourself.

### Completing, failing or throwing an error from the handler

> **Behaviour change:** a handler may finish its own job itself through `job.client` (`complete_job`, `fail_job` or `throw_job_error` for `job.job_key`). The worker records every such terminal command in a per-activation command ledger, as soon as it is sent. Before sending any automatic command, the worker checks that ledger. If the handler has already sent a terminal command for this job, whether it succeeded or its outcome is unknown (still in flight, cancelled, or failed), the worker:
>
> - does **not** send its automatic `complete_job` when the handler returns normally, and
> - does **not** send an automatic `fail_job` when the handler then raises.
>
> The skipped command is logged at debug level. So a handler that calls `fail_job` and then returns sends exactly one command (the fail), and so does a handler that calls `complete_job` itself. Commands for other jobs do not affect the current job.

## Job Logger

Each `JobContext` exposes a `log` property — a scoped logger automatically bound with the job's context (job type, worker name, and job key). Use it inside your handler for structured, per-job log output:

<!-- snippet-source: examples/readme.py | regions: ReadmeJobLogger -->

```python
async def handler(job: ConnectedJobContext) -> dict[str, object]:
    job.log.info(f"Starting work on {job.job_key}")
    # ... do work ...
    job.log.debug("Work completed successfully")
    return {"done": True}
```

The job logger inherits the SDK's logger configuration (loguru by default, or whatever you passed via `logger=`). If you injected a custom logger into the client, job handlers will use a child of that same logger.

> **Note:** When using the `"process"` execution strategy, the job logger silently degrades to a no-op (`NullLogger`) because loggers cannot be pickled across process boundaries. The worker's main-process logger still records all job lifecycle events (activation, completion, failure, errors). If you need per-job logging from a process-isolated handler, configure a logger inside the handler itself.

## Execution Strategies

Job workers support multiple execution strategies to match your workload type. Pass `execution_strategy` as a keyword argument to `create_job_worker`, or let the SDK auto-detect.

| Strategy           | How it runs your handler                                                       | Context type                              | Best for                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------ | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `"auto"` (default) | Auto-detects: `"async"` for `async def` handlers, `"thread"` for sync handlers | `ConnectedJobContext` or `SyncJobContext` | Most use cases — sensible defaults without configuration                                                             |
| `"async"`          | Runs on the main `asyncio` event loop                                          | `ConnectedJobContext` (async client)      | I/O-bound async work (HTTP calls, database queries). Best throughput for handlers that call remote systems over HTTP |
| `"thread"`         | Runs in a `ThreadPoolExecutor`                                                 | `SyncJobContext` (sync client)            | CPU-bound work, blocking I/O (file system, synchronous HTTP libraries)                                               |
| `"process"`        | Runs in a `ProcessPoolExecutor`                                                | `JobContext` (no client)                  | Heavy CPU-bound work that needs to escape the GIL (image processing, ML inference)                                   |

> **Choosing between `"async"` and `"thread"`:** If your job handler makes HTTP calls to remote systems (APIs, databases, microservices), `"async"` delivers the best performance — it can multiplex many concurrent jobs on a single thread without blocking. Use `"thread"` when your handler performs CPU-bound computation or calls synchronous libraries that would block the event loop.

**Auto-detection logic:** If your handler is an `async def`, the strategy defaults to `"async"`. If it's a regular `def`, the strategy defaults to `"thread"`. You can override this explicitly:

<!-- snippet-source: examples/readme.py | regions: ReadmeExecutionStrategies -->

```python
from camunda_orchestration_sdk import SyncJobContext, JobContext

# Force thread pool for a sync handler (receives SyncJobContext)
def io_handler(job: SyncJobContext) -> dict[str, object]:
    return {"done": True}

client.create_job_worker(
    config=WorkerConfig(job_type="io-bound-task", job_timeout_milliseconds=30_000),
    callback=io_handler,
    execution_strategy="thread",
)

# Force process pool for CPU-heavy work (receives plain JobContext)
def cpu_handler(job: JobContext) -> dict[str, object]:
    return {"computed": True}

client.create_job_worker(
    config=WorkerConfig(job_type="image-processing", job_timeout_milliseconds=120_000),
    callback=cpu_handler,
    execution_strategy="process",
)
```

**Process strategy caveats:** The `"process"` strategy serialises (pickles) your handler and its context to send them to a worker process. Because the SDK client cannot be pickled, handlers running under this strategy receive a plain `JobContext` (without a `client` attribute) instead of `ConnectedJobContext`/`SyncJobContext`. This means:

- Your handler function and its closure must be picklable (top-level functions work; lambdas and closures over unpicklable objects do not).
- Your handler must accept `JobContext`, not `ConnectedJobContext` or `SyncJobContext` — the type checker enforces this via overloaded signatures on `create_job_worker`.
- `job.log` degrades to a silent no-op logger in the child process (see [Job Logger](#job-logger)).
- There is additional overhead per job from serialisation and inter-process communication.

**Process strategy trust model:** Pickle is used across the process boundary, and nowhere else in the SDK. Both ends are processes the worker starts itself, connected only by the private queues of the `ProcessPoolExecutor`.

- _Worker to child process:_ your handler and the `JobContext`. The context is built from the server's activated-job JSON, which is parsed with `json`; job variables and custom headers stay plain `dict`/`list`/`str`/`int`/`float`/`bool`/`None` values and are never deserialised into arbitrary classes. The rest of the context is SDK models, enums and semantic-type strings (such as `JobKey`).
- _Child process to worker:_ your handler's result. **Your handler's return value is pickled in the child process and unpickled in the worker's parent process**, so your handler and the libraries it uses are inside the trust boundary. Return a `dict` of JSON-compatible values or a `JobCompletionRequest`, not arbitrary objects.
- Bytes from the server, the OAuth token cache (JSON), configuration files or any other source outside the worker's own process pool are never unpickled.

The SDK's acceptance tests guard these properties (`tests/acceptance/test_process_strategy_trust_model.py` in the SDK repository).

## Worker Configuration

`WorkerConfig` supports:

| Parameter                                   | Default                             | Description                                                                                                                  |
| ------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `job_type`                                  | _(required)_                        | The BPMN service task type to poll for                                                                                       |
| `job_timeout_milliseconds`                  | env / _(required)_                  | How long the worker has to complete the job                                                                                  |
| `request_timeout_milliseconds`              | env / `0`                           | Long-poll request timeout (0 = server default)                                                                               |
| `max_concurrent_jobs`                       | env / `10`                          | Maximum jobs executing concurrently                                                                                          |
| `fetch_variables`                           | `None`                              | List of variable names to fetch (None = all)                                                                                 |
| `worker_name`                               | env / `"camunda-python-sdk-worker"` | Identifier for this worker in Camunda                                                                                        |
| `with_lease`                                | `False`                             | Activate jobs with a lease; the worker then sends each job's lease token on complete, fail and throw-error                   |
| `job_command_retry_unfenced_fail_and_error` | env / `"off"`                       | `"off"` or `"within-lease"`. See [Job Command Retries](#job-command-retries)                                                 |
| `job_command_retry_lease_margin_ms`         | env / `2000`                        | With `within-lease`, unfenced fail / throw-error retries after an unknown outcome stop at the job deadline minus this margin |
| `tenant_ids`                                | `None`                              | Tenants to activate jobs for. See [Worker Tenants](#worker-tenants)                                                          |

The following are keyword-only arguments on `create_job_worker`, not part of `WorkerConfig`:

| Parameter                    | Default   | Description                                                                                                                                                                                                                                               |
| ---------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `execution_strategy`         | `"auto"`  | `"auto"`, `"async"`, `"thread"`, or `"process"`. Controls how the handler is invoked and which context type it receives.                                                                                                                                  |
| `startup_jitter_max_seconds` | env / `0` | Maximum random delay (in seconds) before the worker starts polling. When multiple application instances restart simultaneously, this spreads out initial activation requests to avoid saturating the server. A value of `0` (the default) means no delay. |

### Heritable Worker Defaults

Worker configuration fields marked "env" in the table above can be set globally via environment variables or the client constructor. Individual `WorkerConfig` values take precedence.

| Environment variable                        | Maps to                                     |
| ------------------------------------------- | ------------------------------------------- |
| `CAMUNDA_WORKER_TIMEOUT`                    | `job_timeout_milliseconds`                  |
| `CAMUNDA_WORKER_MAX_CONCURRENT_JOBS`        | `max_concurrent_jobs`                       |
| `CAMUNDA_WORKER_REQUEST_TIMEOUT`            | `request_timeout_milliseconds`              |
| `CAMUNDA_WORKER_NAME`                       | `worker_name`                               |
| `CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS` | `startup_jitter_max_seconds`                |
| `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED`        | `job_command_retry_unfenced_fail_and_error` |
| `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS` | `job_command_retry_lease_margin_ms`         |

**Precedence:** explicit `WorkerConfig` value > environment variable / client constructor > hardcoded default.

Example — set defaults via environment variables:

```bash
export CAMUNDA_WORKER_TIMEOUT=30000
export CAMUNDA_WORKER_MAX_CONCURRENT_JOBS=32
```

<!-- snippet-source: examples/readme.py | regions: ReadmeWorkerDefaultsEnv -->

```python
# No need to set job_timeout_milliseconds on every worker — inherited from env
client.create_job_worker(
    config=WorkerConfig(job_type="payment-service"),
    callback=handle_payment,
)
client.create_job_worker(
    config=WorkerConfig(job_type="notification-service"),
    callback=handle_notification,
)
```

Example — set defaults via client constructor:

<!-- snippet-source: examples/readme.py | regions: ReadmeWorkerDefaultsClient -->

```python
client = CamundaAsyncClient(configuration={
    "CAMUNDA_WORKER_TIMEOUT": "30000",
    "CAMUNDA_WORKER_MAX_CONCURRENT_JOBS": "16",
    "CAMUNDA_WORKER_NAME": "my-app",
})

# Both workers inherit timeout, concurrency, and name
client.create_job_worker(
    config=WorkerConfig(job_type="payment-service"),
    callback=handle_payment,
)
client.create_job_worker(
    config=WorkerConfig(job_type="shipping-service"),
    callback=handle_shipping,
)
```

### Worker Tenants

By default, every worker activates jobs for the client's tenants: `CAMUNDA_TENANT_IDS`, else `CAMUNDA_TENANT_ID`, else `<default>`. Set `tenant_ids` to replace that default for one worker, so that workers on the same client can serve different tenants:

<!-- snippet-source: examples/readme.py | regions: ReadmeWorkerTenants -->

```python
client.create_job_worker(
    config=WorkerConfig(
        job_type="payment-service",
        job_timeout_milliseconds=30_000,
        tenant_ids=["tenant-a"],
    ),
    callback=handle_payment,
)
client.create_job_worker(
    config=WorkerConfig(
        job_type="payment-service",
        job_timeout_milliseconds=30_000,
        tenant_ids=["tenant-b", "tenant-c"],
    ),
    callback=handle_payment,
)
```

An empty list means the same as `None`: the worker uses the client's tenants. It does not mean "no tenants" or "all tenants".

## Job Command Retries

The worker sends a job command (complete, fail or throw error) after your handler returns or raises. If that command fails, the worker classifies the error:

- **not applied** — 429, 503, or a connection refused / DNS failure before the request was sent;
- **unknown outcome** — 500, 502, 504, a timeout, or a connection reset after the request was sent: the command may have been applied;
- **not found** — 404.

Whether it retries depends on whether the command is **fenced by a job lease token** (jobs activated with `with_lease=True` carry one, and the worker sends it on every command):

| Command     | Lease token present           | No lease token                                                            |
| ----------- | ----------------------------- | ------------------------------------------------------------------------- |
| complete    | Retry not-applied and unknown | Retry not-applied and unknown                                             |
| fail        | Retry not-applied and unknown | Retry not-applied only (default); unknown is governed by the switch below |
| throw error | Retry not-applied and unknown | Same as fail                                                              |

Retries use exponential backoff with jitter. A **404 on a retry** means the first attempt landed or the job is gone, and counts as done. A **409 on a retry of a leased command** means the job was re-activated (stale token), and counts as superseded. When **retries are exhausted**, the worker does not send `fail_job` (the engine is unreachable, so it would fail the same way); it logs one warning, and the job times out and is re-activated. An error from the worker's own job command is never turned into `fail_job`; only errors raised by your handler are. The same rule covers commands your handler sends for its own job through `job.client` (`complete_job`, `fail_job`, `throw_job_error`): they are retried the same way, raise a `JobCommandError` (from `camunda_orchestration_sdk.runtime.job_worker`) when they do not succeed, and once one of them has been sent the worker sends no automatic complete or fail for that job, even if the handler then raises.

**The switch** `job_command_retry_unfenced_fail_and_error` (client/env: `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED`) decides what happens to a fail / throw error _without_ a lease token after an unknown outcome. `"off"` (the default) never retries it. `"within-lease"` retries it only while this worker can still hold the job: until the job's deadline minus `job_command_retry_lease_margin_ms` (client/env: `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS`, default 2000). The trade-off: without a token the engine cannot tell this activation from a later one, so a retry that lands after the deadline could fail, or send down the error path, a job another worker has since activated. Before the deadline no other worker can hold _this_ activation, but the deadline does not fully protect a successor: if the first attempt was applied and only its response was lost, the engine drops the deadline, and a fail with retries left and no `retry_back_off` (or an error caught by a boundary event that loops back) makes the job activatable at once. A retry can then fail, or send down the error path, that new activation. Use `with_lease=True` (token fencing) if you need that guarantee; with `"within-lease"`, give unfenced fails a `retry_back_off` longer than the remaining retry window. Precedence: `WorkerConfig` value, then client configuration, then environment, then `"off"`.

**Every** job-command retry, with or without a lease token, also stops at the job deadline minus the margin: once the lease has expired no retry is sent, so it cannot reach a later activation. And if a handler sends its own complete / fail / throw error (through `job.client` or a client it captured) and lets an error from it propagate that leaves the command possibly applied (unknown outcome or 404), the worker sends no `fail_job` for that job; a definitely rejected command is an ordinary handler error.

Jobs activated without `with_lease` are unfenced, so the default leaves their fail behaviour unchanged.

**Handlers must be idempotent.** Delivery is at-least-once: a command whose outcome stays unknown leaves the job to time out, and your handler runs again.

## Failing a Job

To explicitly fail a job with a custom error message, retry count, and backoff, raise `JobFailure` in your handler:

<!-- snippet-source: examples/readme.py | regions: ReadmeFailJob -->

```python
from camunda_orchestration_sdk import ConnectedJobContext, JobFailure

async def handle_job(job: ConnectedJobContext) -> dict[str, object]:
    if not job.variables.to_dict().get("required_field"):
        raise JobFailure(
            message="Missing required field",
            retries=2,
            retry_back_off=5000,  # milliseconds
        )
    return {"result": "ok"}
```

| Parameter        | Default      | Description                                                       |
| ---------------- | ------------ | ----------------------------------------------------------------- |
| `message`        | _(required)_ | Error message attached to the failure                             |
| `retries`        | `None`       | Remaining retries. `None` decrements the current retry count by 1 |
| `retry_back_off` | `0`          | Backoff before the next retry, in milliseconds                    |

If an unhandled exception escapes your handler, the job is automatically failed with the exception message and the retry count decremented by 1.

## Throwing a BPMN Error

To throw a [BPMN error](../../components/modeler/bpmn/error-events/error-events.md) from a job handler — for example, to trigger an error boundary event — raise `JobError`:

<!-- snippet-source: examples/readme.py | regions: ReadmeBpmnError -->

```python
from camunda_orchestration_sdk import ConnectedJobContext, JobError

async def handle_payment(job: ConnectedJobContext) -> dict[str, object]:
    variables = job.variables.to_dict()
    if variables.get("amount", 0) > 10_000:
        raise JobError(error_code="AMOUNT_TOO_HIGH", message="Payment exceeds limit")
    return {"status": "approved"}
```

| Parameter    | Default      | Description                                                    |
| ------------ | ------------ | -------------------------------------------------------------- |
| `error_code` | _(required)_ | The error code that is matched against BPMN error catch events |
| `message`    | `""`         | An optional error message for logging/diagnostics              |
| `variables`  | `None`       | Variables to set at the error event's scope                    |

The `error_code` must match the error code defined on a BPMN error catch event in your process model. If no catch event matches, the job becomes an incident.

## Completing with result or business id

Returning a `dict` completes the job with those **variables only**. To set any other completion field — `result` (corrections, ad-hoc sub-process activation) or `business_id` (assigns a business id to the job's root process instance) — return a `JobCompletionRequest`. The worker sends it as-is and only adds the job lease token when the job was activated with a lease.

<!-- snippet-source: examples/readme.py | regions: ReadmeJobCompletionRequest -->

```python
from camunda_orchestration_sdk import BusinessId, ConnectedJobContext
from camunda_orchestration_sdk.models import (
    JobCompletionRequest,
    JobCompletionRequestVariables,
)

async def create_order(job: ConnectedJobContext) -> JobCompletionRequest:
    order_id = "order-42"
    return JobCompletionRequest(
        variables=JobCompletionRequestVariables.from_dict({"orderId": order_id}),
        business_id=BusinessId(order_id),
    )
```

The server rejects the whole completion (the job stays open) when the business id cannot be assigned: the job belongs to a child process instance started by a call activity, the business id is empty, business id uniqueness enforcement is enabled, or the process instance already has a different business id. Assignment is single and irreversible; re-sending the same business id is a no-op. Only artifacts created after the assignment carry the business id.

## Job Corrections (User Task Listeners)

When a job worker handles a [user task listener](../../components/concepts/user-task-listeners.md), it can correct task properties (assignee, due date, candidate groups, etc.) as part of the completion. Return a `JobCompletionRequest` with a `result` containing `JobResultCorrections`:

<!-- snippet-source: examples/readme.py | regions: ReadmeJobCorrections -->

```python
from camunda_orchestration_sdk import ConnectedJobContext
from camunda_orchestration_sdk.models import (
    JobCompletionRequest,
    JobResultUserTask,
    JobResultCorrections,
)

async def validate_task(job: ConnectedJobContext) -> JobCompletionRequest:
    return JobCompletionRequest(
        result=JobResultUserTask(
            type_="userTask",
            corrections=JobResultCorrections(
                assignee="corrected-user",
                priority=80,
            ),
        ),
    )
```

To deny a task completion (reject the work), set `denied=True`:

<!-- snippet-source: examples/readme.py | regions: ReadmeJobCorrectionsDenied -->

```python
async def review_task(job: ConnectedJobContext) -> JobCompletionRequest:
    return JobCompletionRequest(
        result=JobResultUserTask(
            type_="userTask",
            denied=True,
            denied_reason="Insufficient documentation",
        ),
    )
```

| Correctable attribute | Type          | Clear value       |
| --------------------- | ------------- | ----------------- |
| `assignee`            | `str`         | Empty string `""` |
| `due_date`            | `datetime`    | Empty string `""` |
| `follow_up_date`      | `datetime`    | Empty string `""` |
| `candidate_users`     | `list[str]`   | Empty list `[]`   |
| `candidate_groups`    | `list[str]`   | Empty list `[]`   |
| `priority`            | `int` (0–100) | —                 |

Omitting an attribute or passing `None` preserves the persisted value. This works with all handler types (async, thread, and process).
