---
title: Runtime
sidebar_label: Runtime
sidebar_position: 5
mdx:
  format: md
---

# Runtime

## Authentication

## AsyncAuthProvider

```python
class AsyncAuthProvider(*args, **kwargs)
```

Bases: `Protocol`

Async auth provider variant.

If an auth provider implements this protocol, async clients will prefer it.

### aget_headers()

```python
async def aget_headers()
```

- **Return type:**
  _Mapping_[str, str]

## AsyncOAuthClientCredentialsAuthProvider

```python
class AsyncOAuthClientCredentialsAuthProvider(, oauth_url, client_id, client_secret, audience, cache_dir=None, disk_cache_disable=False, saas_401_cooldown_s=30.0, transport=None, timeout=None, logger=None, clock=None, user_agent=None)
```

Bases: `object`

OAuth 2.0 Client Credentials provider with in-memory caching.

This is designed for async clients.

**Parameters:**

| Parameter             | Type                                 | Description |
| --------------------- | ------------------------------------ | ----------- |
| `oauth_url`           | `str`                                |             |
| `client_id`           | `str`                                |             |
| `client_secret`       | `str`                                |             |
| `audience`            | `str`                                |             |
| `cache_dir`           | `str` \| `None`                      |             |
| `disk_cache_disable`  | `bool`                               |             |
| `saas_401_cooldown_s` | `float`                              |             |
| `transport`           | `httpx.AsyncBaseTransport` \| `None` |             |
| `timeout`             | `float` \| `None`                    |             |
| `logger`              | [SdkLogger](#sdklogger) \| `None`    |             |
| `clock`               | `Clock` \| `None`                    |             |
| `user_agent`          | `str` \| `None`                      |             |

### aclose()

```python
async def aclose()
```

Close the underlying async HTTP client used for token requests.

- **Return type:**
  None

### aget_headers()

```python
async def aget_headers()
```

- **Return type:**
  _Mapping_[str, str]

### get_headers()

```python
def get_headers()
```

Sync fallback satisfying the `AuthProvider` protocol.

Returns cached token headers if a valid token is already held,
otherwise returns empty headers (the next async request hook will
call `aget_headers` to fetch a fresh token).

- **Return type:**
  _Mapping_[str, str]

## AuthProvider

```python
class AuthProvider(*args, **kwargs)
```

Bases: `Protocol`

Provides per-request authentication headers.

Implementations are expected to be lightweight and safe to call for every request.

### get_headers()

```python
def get_headers()
```

- **Return type:**
  _Mapping_[str, str]

## BasicAuthProvider

```python
class BasicAuthProvider(, username, password)
```

Bases: `object`

HTTP Basic auth provider.

**Parameters:**

| Parameter  | Type  | Description |
| ---------- | ----- | ----------- |
| `username` | `str` |             |
| `password` | `str` |             |

### get_headers()

```python
def get_headers()
```

- **Return type:**
  _Mapping_[str, str]

## BearerTokenAuthProvider

```python
class BearerTokenAuthProvider(, token)
```

Bases: `object`

Static bearer token auth provider (`Authorization: Bearer <token>`).

The token is sent unchanged on every request; there is no refresh.

- **Parameters:**
  **token** (_str_)

### get_headers()

```python
def get_headers()
```

- **Return type:**
  _Mapping_[str, str]

## NullAuthProvider

```python
class NullAuthProvider
```

Bases: `object`

Default auth provider that adds no headers.

### get_headers()

```python
def get_headers()
```

- **Return type:**
  dict[str, str]

## OAuthClientCredentialsAuthProvider

```python
class OAuthClientCredentialsAuthProvider(, oauth_url, client_id, client_secret, audience, cache_dir=None, disk_cache_disable=False, saas_401_cooldown_s=30.0, transport=None, timeout=None, logger=None, clock=None, user_agent=None)
```

Bases: `object`

OAuth 2.0 Client Credentials provider with in-memory caching.

This is designed for sync clients.

**Parameters:**

| Parameter             | Type                              | Description |
| --------------------- | --------------------------------- | ----------- |
| `oauth_url`           | `str`                             |             |
| `client_id`           | `str`                             |             |
| `client_secret`       | `str`                             |             |
| `audience`            | `str`                             |             |
| `cache_dir`           | `str` \| `None`                   |             |
| `disk_cache_disable`  | `bool`                            |             |
| `saas_401_cooldown_s` | `float`                           |             |
| `transport`           | `httpx.BaseTransport` \| `None`   |             |
| `timeout`             | `float` \| `None`                 |             |
| `logger`              | [SdkLogger](#sdklogger) \| `None` |             |
| `clock`               | `Clock` \| `None`                 |             |
| `user_agent`          | `str` \| `None`                   |             |

### close()

```python
def close()
```

Close the underlying HTTP client used for token requests.

Call this when the application is shutting down if you created a provider
instance yourself (or if you want deterministic cleanup in tests).

- **Return type:**
  None

### get_headers()

```python
def get_headers()
```

- **Return type:**
  _Mapping_[str, str]

### inject_auth_event_hooks()

```python
def inject_auth_event_hooks(httpx_args, auth_provider, *, async_client=False, log_level=None, logger=None)
```

Return a copy of httpx_args with a request hook that applies auth headers.

This uses httpx event hooks so we don’t have to inject headers in every generated API call.

**Parameters:**

| Parameter       | Type                              | Description |
| --------------- | --------------------------------- | ----------- |
| `httpx_args`    | dict [str , Any ] \| `None`       |             |
| `auth_provider` | `object`                          |             |
| `async_client`  | `bool`                            |             |
| `log_level`     | `str` \| `None`                   |             |
| `logger`        | [SdkLogger](#sdklogger) \| `None` |             |

- **Return type:**
  dict[str, _Any_]

## Logging

Pluggable logger abstraction for the Camunda SDK.

Users can inject any logger that implements [`CamundaLogger`](#camundalogger) (stdlib
`logging.Logger`, `loguru.logger`, or a custom object with
`debug`/`info`/`warning`/`error` methods).

When no logger is provided, loguru is used if installed, otherwise logging is
silently disabled.

## CamundaLogger

```python
class CamundaLogger(*args, **kwargs)
```

Bases: `Protocol`

Protocol for a logger injectable into the SDK.

Compatible with Python’s `logging.Logger`, `loguru.logger`, or any
object that exposes these four methods.

### debug()

```python
def debug(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### error()

```python
def error(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### info()

```python
def info(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### warning()

```python
def warning(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

## NullLogger

```python
class NullLogger
```

Bases: `object`

Logger that silently discards all messages.

### debug()

```python
def debug(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### error()

```python
def error(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### info()

```python
def info(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### trace()

```python
def trace(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### warning()

```python
def warning(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

## SdkLogger

```python
class SdkLogger(logger, prefix='')
```

Bases: `object`

Internal wrapper that normalises logger implementations.

Adds `trace()` support (falls back to `debug()` on loggers that lack
it) and `bind()` support (uses loguru’s native `bind` when available,
otherwise prepends a `[key=value ...]` prefix to messages).

**Parameters:**

| Parameter | Type                            | Description |
| --------- | ------------------------------- | ----------- |
| `logger`  | [CamundaLogger](#camundalogger) |             |
| `prefix`  | `str`                           |             |

### bind()

```python
def bind(**kwargs)
```

Create a child logger with additional context.

If the underlying logger supports `bind()` (e.g. loguru), the native
method is used. Otherwise context is rendered as a `[k=v ...]`
prefix on each message.

- **Parameters:**
  **kwargs** (_str_)
- **Return type:**
  [_SdkLogger_](#sdklogger)

### debug()

```python
def debug(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### error()

```python
def error(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### info()

```python
def info(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### trace()

```python
def trace(msg)
```

- **Parameters:**
  **msg** (_str_)
- **Return type:**
  None

### warning()

```python
def warning(msg, *args, **kwargs)
```

**Parameters:**

| Parameter | Type  | Description |
| --------- | ----- | ----------- |
| `msg`     | `str` |             |
| `args`    | `Any` |             |
| `kwargs`  | `Any` |             |

- **Return type:**
  None

### create_logger()

```python
def create_logger(logger=None)
```

Create an [`SdkLogger`](#sdklogger).

- **Parameters:**
  **logger** ([_CamundaLogger_](#camundalogger) _|_ _None_) – A user-supplied logger. When `None`, loguru is used if installed,
  otherwise a [`NullLogger`](#nulllogger) is used.
- **Return type:**
  [_SdkLogger_](#sdklogger)

## Job Worker

### AsyncJobContext

alias of [`ConnectedJobContext`](#connectedjobcontext)

## ConnectedJobContext

```python
class ConnectedJobContext(type_, process_definition_id, process_definition_version, element_id, custom_headers, worker, retries, deadline, variables, tenant_id, physical_tenant_id, job_key, process_instance_key, process_definition_key, element_instance_key, kind, listener_event_type, user_task, tags, root_process_instance_key, business_id, priority, job_lease_token, log=NOTHING, , client, clock)
```

Bases: [`JobContext`](#jobcontext)

Context for **async** handlers — includes an async client reference.

Extends [`JobContext`](#jobcontext) with a `client` attribute that provides
access to the Camunda API from within an async job handler. Use
`await job.client.method(...)` to call API methods.

This context is provided when the execution strategy is `"async"`.
For `"thread"` handlers, see [`SyncJobContext`](#syncjobcontext).
For `"process"` handlers, see [`JobContext`](#jobcontext).

**Parameters:**

| Parameter                    | Type                                                                                                 | Description |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- | ----------- |
| `type_`                      | `str`                                                                                                |             |
| `process_definition_id`      | [ProcessDefinitionId](types.md#camunda_orchestration_sdk.semantic_types.ProcessDefinitionId)         |             |
| `process_definition_version` | `int`                                                                                                |             |
| `element_id`                 | [ElementId](types.md#camunda_orchestration_sdk.semantic_types.ElementId)                             |             |
| `custom_headers`             | `ActivatedJobResultCustomHeaders`                                                                    |             |
| `worker`                     | `str`                                                                                                |             |
| `retries`                    | `int`                                                                                                |             |
| `deadline`                   | `int`                                                                                                |             |
| `variables`                  | `ActivatedJobResultVariables`                                                                        |             |
| `tenant_id`                  | [TenantId](types.md#camunda_orchestration_sdk.semantic_types.TenantId)                               |             |
| `physical_tenant_id`         | `str`                                                                                                |             |
| `job_key`                    | [JobKey](types.md#camunda_orchestration_sdk.semantic_types.JobKey)                                   |             |
| `process_instance_key`       | [ProcessInstanceKey](types.md#camunda_orchestration_sdk.semantic_types.ProcessInstanceKey)           |             |
| `process_definition_key`     | [ProcessDefinitionKey](types.md#camunda_orchestration_sdk.semantic_types.ProcessDefinitionKey)       |             |
| `element_instance_key`       | [ElementInstanceKey](types.md#camunda_orchestration_sdk.semantic_types.ElementInstanceKey)           |             |
| `kind`                       | `JobKindEnum`                                                                                        |             |
| `listener_event_type`        | `JobListenerEventTypeEnum`                                                                           |             |
| `user_task`                  | `ActivatedJobResultUserTask` \| `None`                                                               |             |
| `tags`                       | list [str ]                                                                                          |             |
| `root_process_instance_key`  | `None` \| [ProcessInstanceKey](types.md#camunda_orchestration_sdk.semantic_types.ProcessInstanceKey) |             |
| `business_id`                | `None` \| [BusinessId](types.md#camunda_orchestration_sdk.semantic_types.BusinessId)                 |             |
| `priority`                   | `int`                                                                                                |             |
| `job_lease_token`            | `None` \| [JobLeaseToken](types.md#camunda_orchestration_sdk.semantic_types.JobLeaseToken)           |             |
| `log`                        | [SdkLogger](#sdklogger)                                                                              |             |
| `client`                     | [CamundaAsyncClient](async-client.md#camunda_orchestration_sdk.CamundaAsyncClient)                   |             |
| `clock`                      | `Clock`                                                                                              |             |

### clock

The worker’s clock. Await `job.clock.sleep(...)` rather than
`asyncio.sleep(...)` so a handler that waits follows engine time when the
engine’s clock is pinned, instead of stalling on the real one.

For short in-handler coordination only – spacing a retry, waiting on a resource
to settle. A long or business wait belongs in the process as a BPMN timer event:
a handler holding a job for minutes occupies a worker slot, risks the job
timeout expiring underneath it, and hides the wait from the process model where
it cannot be seen or changed.

- **Type:**
  Clock

### client

```python
client: [CamundaAsyncClient](async-client.md#camunda_orchestration_sdk.CamundaAsyncClient)
```

### clock

```python
clock: Clock
```

### _classmethod_ create(job, client, clock, logger=None)

**Parameters:**

| Parameter | Type                              | Description |
| --------- | --------------------------------- | ----------- |
| `job`     | `ActivatedJobResult`              |             |
| `client`  | `Any`                             |             |
| `clock`   | `Clock`                           |             |
| `logger`  | [SdkLogger](#sdklogger) \| `None` |             |

- **Return type:**
  [_ConnectedJobContext_](#connectedjobcontext)

### _exception_ JobCommandError(command, job_key, cause, msg)

Bases: `Exception`

An error raised by one of the worker’s own job commands (complete / fail / throw
error), as opposed to an error raised by the handler. The worker never answers one of
these with `fail_job`: the command may have landed, or the engine is unreachable.

**Parameters:**

| Parameter | Type            | Description |
| --------- | --------------- | ----------- |
| `command` | `str`           |             |
| `job_key` | `object`        |             |
| `cause`   | `BaseException` |             |
| `msg`     | `str`           |             |

- **Return type:**
  None

### cause

```python
cause: BaseException
```

### command

```python
command: str
```

### job_key

```python
job_key: object
```

### _exception_ JobCommandJobNotFound(command, job_key, cause)

Bases: [`JobCommandError`](#jobcommanderror)

A job command got 404: the job was already completed, failed or timed out.

**Parameters:**

| Parameter | Type            | Description |
| --------- | --------------- | ----------- |
| `command` | `str`           |             |
| `job_key` | `object`        |             |
| `cause`   | `BaseException` |             |

- **Return type:**
  None

### _exception_ JobCommandOutcomeUnknown(command, job_key, cause)

Bases: [`JobCommandError`](#jobcommanderror)

A job command’s outcome is unknown: it may or may not have been applied.

**Parameters:**

| Parameter | Type            | Description |
| --------- | --------------- | ----------- |
| `command` | `str`           |             |
| `job_key` | `object`        |             |
| `cause`   | `BaseException` |             |

- **Return type:**
  None

### _exception_ JobCommandRejected(command, job_key, cause)

Bases: [`JobCommandError`](#jobcommanderror)

A job command was definitely rejected (e.g. 400, 409 on a first attempt).

**Parameters:**

| Parameter | Type            | Description |
| --------- | --------------- | ----------- |
| `command` | `str`           |             |
| `job_key` | `object`        |             |
| `cause`   | `BaseException` |             |

- **Return type:**
  None

### _exception_ JobCommandRetriesExhausted(command, job_key, cause, attempts)

Bases: [`JobCommandError`](#jobcommanderror)

A job command was retried until its budget ran out without a definite outcome.

**Parameters:**

| Parameter  | Type            | Description |
| ---------- | --------------- | ----------- |
| `command`  | `str`           |             |
| `job_key`  | `object`        |             |
| `cause`    | `BaseException` |             |
| `attempts` | `int`           |             |

- **Return type:**
  None

### attempts

```python
attempts: int
```

## JobContext

```python
class JobContext(type_, process_definition_id, process_definition_version, element_id, custom_headers, worker, retries, deadline, variables, tenant_id, physical_tenant_id, job_key, process_instance_key, process_definition_key, element_instance_key, kind, listener_event_type, user_task, tags, root_process_instance_key, business_id, priority, job_lease_token, log=NOTHING)
```

Bases: `ActivatedJobResult`

Read-only context for a job execution.

Deliberately has no `clock`. This is the context handed to `process` handlers, so it
is pickled across a process boundary, and a clock owns a lock (and, once pinned, a live
connection to an engine) – neither of which survives the trip. Handlers that need the
injected clock run under the `async` or `thread` strategies, whose contexts carry
one; see [`ConnectedJobContext`](#connectedjobcontext) and [`SyncJobContext`](#syncjobcontext).

**Trust model of the** `process` **strategy.** Pickle is used across that boundary, and
nowhere else in the SDK. Both ends are worker processes the SDK itself starts, linked only
by the private queues of the `ProcessPoolExecutor` that connects them:

- _Parent to child:_ the handler and this context. The context is built from the
  server’s activated-job JSON, but that JSON is parsed with `json` and only the parsed
  result is pickled. Job variables and custom headers stay plain `dict` / `list` /
  `str` / `int` / `float` / `bool` / `None` values; they are never deserialised
  into arbitrary classes. Everything else in the context is an SDK model, an enum, a
  semantic-type string (such as `JobKey`) or the logger (which pickles as a silent
  `NullLogger`). Which classes unpickling instantiates is decided by the types of the
  objects the worker built, never by what the job data says.
- _Child to parent:_ the handler’s result, which is whatever the handler returns (or the
  failure or error details it raised). **This is the one place pickle carries data that
  user code controls**: a handler’s return value is pickled in the child and unpickled in
  the worker’s parent process. The handler, and every library it uses, is therefore
  inside the trust boundary. Return a `dict` of JSON-compatible values or a
  `JobCompletionRequest`, not arbitrary objects.
- _Never unpickled:_ bytes from the server, the OAuth token cache (JSON), configuration
  or environment files, or any other source outside the worker’s own process pool.

The SDK’s acceptance tests guard these properties: they fail if the SDK gains a pickle
loader or its own inter-process channel, if a process pool is configured with anything
but a worker count, or if a `JobContext` holds anything but JSON data and SDK types.

**Parameters:**

| Parameter                    | Type                                                                                                 | Description |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- | ----------- |
| `type_`                      | `str`                                                                                                |             |
| `process_definition_id`      | [ProcessDefinitionId](types.md#camunda_orchestration_sdk.semantic_types.ProcessDefinitionId)         |             |
| `process_definition_version` | `int`                                                                                                |             |
| `element_id`                 | [ElementId](types.md#camunda_orchestration_sdk.semantic_types.ElementId)                             |             |
| `custom_headers`             | `ActivatedJobResultCustomHeaders`                                                                    |             |
| `worker`                     | `str`                                                                                                |             |
| `retries`                    | `int`                                                                                                |             |
| `deadline`                   | `int`                                                                                                |             |
| `variables`                  | `ActivatedJobResultVariables`                                                                        |             |
| `tenant_id`                  | [TenantId](types.md#camunda_orchestration_sdk.semantic_types.TenantId)                               |             |
| `physical_tenant_id`         | `str`                                                                                                |             |
| `job_key`                    | [JobKey](types.md#camunda_orchestration_sdk.semantic_types.JobKey)                                   |             |
| `process_instance_key`       | [ProcessInstanceKey](types.md#camunda_orchestration_sdk.semantic_types.ProcessInstanceKey)           |             |
| `process_definition_key`     | [ProcessDefinitionKey](types.md#camunda_orchestration_sdk.semantic_types.ProcessDefinitionKey)       |             |
| `element_instance_key`       | [ElementInstanceKey](types.md#camunda_orchestration_sdk.semantic_types.ElementInstanceKey)           |             |
| `kind`                       | `JobKindEnum`                                                                                        |             |
| `listener_event_type`        | `JobListenerEventTypeEnum`                                                                           |             |
| `user_task`                  | `ActivatedJobResultUserTask` \| `None`                                                               |             |
| `tags`                       | list [str ]                                                                                          |             |
| `root_process_instance_key`  | `None` \| [ProcessInstanceKey](types.md#camunda_orchestration_sdk.semantic_types.ProcessInstanceKey) |             |
| `business_id`                | `None` \| [BusinessId](types.md#camunda_orchestration_sdk.semantic_types.BusinessId)                 |             |
| `priority`                   | `int`                                                                                                |             |
| `job_lease_token`            | `None` \| [JobLeaseToken](types.md#camunda_orchestration_sdk.semantic_types.JobLeaseToken)           |             |
| `log`                        | [SdkLogger](#sdklogger)                                                                              |             |

### log

A scoped logger bound to this job’s context (job type, job key).
Use `job.log.info(...)` etc. inside your handler to emit
structured log messages.

- **Type:**
  [SdkLogger](#sdklogger)

### variables

The variables visible to the task scope. **Untrusted input:** their
content is set by whoever started or advanced the process instance. The SDK
parses them with `json` into plain `dict` / `list` / `str` / `int`
/ `float` / `bool` / `None` values and never instantiates a class from
the payload, and each job gets its own context – but it enforces no size or
depth limit and validates nothing against a schema. Bound what a worker
receives with `WorkerConfig.fetch_variables`, bound your own recursion if
you walk a variable, and validate with
`MyModel.model_validate(job.variables.to_dict())`. See “Job Variables Are
Untrusted Input” in the README.

### custom_headers

The task headers defined in the BPMN model at modelling time.
Not caller-supplied like `variables`, so they are trustworthy as far as
control over who may deploy a process definition goes; the SDK checks them
no more than it checks variables.

### _classmethod_ from_job(job, logger=None)

**Parameters:**

| Parameter | Type                              | Description |
| --------- | --------------------------------- | ----------- |
| `job`     | `ActivatedJobResult`              |             |
| `logger`  | [SdkLogger](#sdklogger) \| `None` |             |

- **Return type:**
  [_JobContext_](#jobcontext)

### log

```python
log: [SdkLogger](#sdklogger)
```

### _exception_ JobError(error_code, message='', variables=None)

Bases: `Exception`

Raise this exception to throw a BPMN error.

**Parameters:**

| Parameter    | Type                        | Description |
| ------------ | --------------------------- | ----------- |
| `error_code` | `str`                       |             |
| `message`    | `str`                       |             |
| `variables`  | dict [str , Any ] \| `None` |             |

### error_code

```python
error_code: str
```

### message

```python
message: str
```

### variables

```python
variables: dict[str, Any] | None
```

### _exception_ JobFailure(message, retries=None, retry_back_off=0, variables=None)

Bases: `Exception`

Raise this exception to explicitly fail a job with custom retries/backoff.

**Parameters:**

| Parameter        | Type                        | Description |
| ---------------- | --------------------------- | ----------- |
| `message`        | `str`                       |             |
| `retries`        | `int` \| `None`             |             |
| `retry_back_off` | `int`                       |             |
| `variables`      | dict [str , Any ] \| `None` |             |

### message

```python
message: str
```

### retries

```python
retries: int | None
```

### retry_back_off

```python
retry_back_off: int
```

### variables

```python
variables: dict[str, Any] | None
```

## JobWorker

```python
class JobWorker(client, callback, config, logger=None, execution_strategy='auto', startup_jitter_max_seconds=0, clock=None, random=None)
```

Bases: `object`

**Parameters:**

| Parameter                    | Type                                                                               | Description |
| ---------------------------- | ---------------------------------------------------------------------------------- | ----------- |
| `client`                     | [CamundaAsyncClient](async-client.md#camunda_orchestration_sdk.CamundaAsyncClient) |             |
| `callback`                   | `JobHandler`                                                                       |             |
| `config`                     | [WorkerConfig](#workerconfig)                                                      |             |
| `logger`                     | [SdkLogger](#sdklogger) \| `None`                                                  |             |
| `execution_strategy`         | `EXECUTION_STRATEGY`                                                               |             |
| `startup_jitter_max_seconds` | `float`                                                                            |             |
| `clock`                      | `Clock` \| `None`                                                                  |             |
| `random`                     | `RandomSource` \| `None`                                                           |             |

### aclose()

```python
async def aclose()
```

Async-aware teardown.

Cancels any in-flight job tasks and awaits their cancellation
(bounded by a timeout) before delegating to the synchronous
`close()`. Prefer this over `stop()`/`close()` from inside
a running event loop — it gives cancelled tasks a chance to
propagate before the pools they depend on are shut down, which
prevents ‘cannot schedule new futures after shutdown’ (and the
post-#150 ‘JobWorker is closed’) errors from surfacing as task
exceptions.

- **Return type:**
  None

### _property_ active_jobs _: int_

activated jobs not yet settled.

- **Type:**
  Activation slots held

### callback

```python
callback: JobHandler
```

### client

```python
client: [CamundaAsyncClient](async-client.md#camunda_orchestration_sdk.CamundaAsyncClient)
```

### close()

```python
def close()
```

Release any resources this worker lazily allocated.

Safe to call multiple times and from multiple threads concurrently.
Use as a context manager (`with JobWorker(...) as worker:`) or in
a pytest fixture teardown to avoid leaking file descriptors across
many short-lived worker instances (see issue #148).

Blocks until pools have finished shutdown so file descriptors and
worker processes are reliably released before the references are
cleared. If invoked from inside a pool worker thread, falls back
to a non-waiting shutdown for that pool to avoid a self-join
deadlock. If invoked from the worker loop thread, skips joining
the worker thread (same self-join hazard).

After `close()` returns, accessing `thread_pool`,
`process_pool`, or `worker_loop` raises `RuntimeError`;
a closed JobWorker cannot be reused.

- **Return type:**
  None

### config

```python
config: \_ResolvedWorkerConfig
```

### lock

```python
lock: threading.Lock
```

### logger

```python
logger: [SdkLogger](#sdklogger)
```

### poll_loop()

```python
async def poll_loop()
```

Background polling loop - always async

### polling_task

```python
polling_task: asyncio.Task[None] | None
```

### _property_ process_pool _: ProcessPoolExecutor_

### running

```python
running: bool
```

### semaphore

```python
semaphore: asyncio.Semaphore
```

### start()

```python
def start()
```

### stop()

```python
def stop()
```

### _property_ thread_pool _: ThreadPoolExecutor_

### _property_ worker_loop _: AbstractEventLoop_

## SyncJobContext

```python
class SyncJobContext(type_, process_definition_id, process_definition_version, element_id, custom_headers, worker, retries, deadline, variables, tenant_id, physical_tenant_id, job_key, process_instance_key, process_definition_key, element_instance_key, kind, listener_event_type, user_task, tags, root_process_instance_key, business_id, priority, job_lease_token, log=NOTHING, , client, clock)
```

Bases: [`JobContext`](#jobcontext)

Context for **thread** handlers — includes a sync client reference.

Extends [`JobContext`](#jobcontext) with a `client` attribute that provides
access to the Camunda API from within a synchronous (thread) handler.
Call `job.client.method(...)` directly — no `await` needed.

This context is provided when the execution strategy is `"thread"`.
For `"async"` handlers, see [`ConnectedJobContext`](#connectedjobcontext).
For `"process"` handlers, see [`JobContext`](#jobcontext).

**Parameters:**

| Parameter                    | Type                                                                                                 | Description |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- | ----------- |
| `type_`                      | `str`                                                                                                |             |
| `process_definition_id`      | [ProcessDefinitionId](types.md#camunda_orchestration_sdk.semantic_types.ProcessDefinitionId)         |             |
| `process_definition_version` | `int`                                                                                                |             |
| `element_id`                 | [ElementId](types.md#camunda_orchestration_sdk.semantic_types.ElementId)                             |             |
| `custom_headers`             | `ActivatedJobResultCustomHeaders`                                                                    |             |
| `worker`                     | `str`                                                                                                |             |
| `retries`                    | `int`                                                                                                |             |
| `deadline`                   | `int`                                                                                                |             |
| `variables`                  | `ActivatedJobResultVariables`                                                                        |             |
| `tenant_id`                  | [TenantId](types.md#camunda_orchestration_sdk.semantic_types.TenantId)                               |             |
| `physical_tenant_id`         | `str`                                                                                                |             |
| `job_key`                    | [JobKey](types.md#camunda_orchestration_sdk.semantic_types.JobKey)                                   |             |
| `process_instance_key`       | [ProcessInstanceKey](types.md#camunda_orchestration_sdk.semantic_types.ProcessInstanceKey)           |             |
| `process_definition_key`     | [ProcessDefinitionKey](types.md#camunda_orchestration_sdk.semantic_types.ProcessDefinitionKey)       |             |
| `element_instance_key`       | [ElementInstanceKey](types.md#camunda_orchestration_sdk.semantic_types.ElementInstanceKey)           |             |
| `kind`                       | `JobKindEnum`                                                                                        |             |
| `listener_event_type`        | `JobListenerEventTypeEnum`                                                                           |             |
| `user_task`                  | `ActivatedJobResultUserTask` \| `None`                                                               |             |
| `tags`                       | list [str ]                                                                                          |             |
| `root_process_instance_key`  | `None` \| [ProcessInstanceKey](types.md#camunda_orchestration_sdk.semantic_types.ProcessInstanceKey) |             |
| `business_id`                | `None` \| [BusinessId](types.md#camunda_orchestration_sdk.semantic_types.BusinessId)                 |             |
| `priority`                   | `int`                                                                                                |             |
| `job_lease_token`            | `None` \| [JobLeaseToken](types.md#camunda_orchestration_sdk.semantic_types.JobLeaseToken)           |             |
| `log`                        | [SdkLogger](#sdklogger)                                                                              |             |
| `client`                     | [CamundaClient](client.md#camunda_orchestration_sdk.CamundaClient)                                   |             |
| `clock`                      | `Clock`                                                                                              |             |

### clock

The worker’s clock. Call `job.clock.sleep_sync(...)` rather than
`time.sleep(...)` so a handler that waits follows engine time when the
engine’s clock is pinned, instead of stalling on the real one.

For short in-handler coordination only – spacing a retry, waiting on a resource
to settle. A long or business wait belongs in the process as a BPMN timer event:
a handler holding a job for minutes occupies a worker slot, risks the job
timeout expiring underneath it, and hides the wait from the process model where
it cannot be seen or changed.

- **Type:**
  Clock

### client

```python
client: [CamundaClient](client.md#camunda_orchestration_sdk.CamundaClient)
```

### clock

```python
clock: Clock
```

### _classmethod_ create(job, client, clock, logger=None)

**Parameters:**

| Parameter | Type                              | Description |
| --------- | --------------------------------- | ----------- |
| `job`     | `ActivatedJobResult`              |             |
| `client`  | `Any`                             |             |
| `clock`   | `Clock`                           |             |
| `logger`  | [SdkLogger](#sdklogger) \| `None` |             |

- **Return type:**
  [_SyncJobContext_](#syncjobcontext)

### UnfencedFailAndErrorRetry

Retry policy for `fail_job` / `throw_job_error` sent WITHOUT a job lease token after
an unknown outcome (issue #501). `"off"` never retries them; `"within-lease"` retries
them only until the job’s deadline minus the lease margin.

alias of `Literal`[‘off’, ‘within-lease’]

## WorkerConfig

```python
class WorkerConfig(job_type, job_timeout_milliseconds=None, request_timeout_milliseconds=None, max_concurrent_jobs=None, fetch_variables=None, worker_name=None, with_lease=False, job_command_retry_unfenced_fail_and_error=None, job_command_retry_lease_margin_ms=None, tenant_ids=None)
```

Bases: `object`

User-facing configuration.

Fields left as `None` inherit the global default from
`CAMUNDA_WORKER_*` environment variables (or the client constructor),
falling back to the hardcoded SDK default when neither is set.

**Parameters:**

| Parameter                                   | Type                                         | Description |
| ------------------------------------------- | -------------------------------------------- | ----------- |
| `job_type`                                  | `str`                                        |             |
| `job_timeout_milliseconds`                  | `int` \| `None`                              |             |
| `request_timeout_milliseconds`              | `int` \| `None`                              |             |
| `max_concurrent_jobs`                       | `int` \| `None`                              |             |
| `fetch_variables`                           | list [str ] \| `None`                        |             |
| `worker_name`                               | `str` \| `None`                              |             |
| `with_lease`                                | `bool`                                       |             |
| `job_command_retry_unfenced_fail_and_error` | Literal [ 'off' , 'within-lease' ] \| `None` |             |
| `job_command_retry_lease_margin_ms`         | `int` \| `None`                              |             |
| `tenant_ids`                                | list [str ] \| `None`                        |             |

### fetch_variables

```python
fetch_variables: list[str] | None* *= None
```

### job_command_retry_lease_margin_ms

```python
job_command_retry_lease_margin_ms: int | None* *= None
```

With `"within-lease"`, retries stop at the job deadline minus this margin. Falls back
to `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS`, then `2000`.

### job_command_retry_unfenced_fail_and_error

```python
job_command_retry_unfenced_fail_and_error: Literal['off', 'within-lease'] | None* *= None
```

Whether `fail_job` / `throw_job_error` sent without a lease token are retried after
an unknown outcome: `"off"` or `"within-lease"`. Falls back to
`CAMUNDA_JOB_COMMAND_RETRY_UNFENCED` (client config, then env), then `"off"`.

### job_timeout_milliseconds

```python
job_timeout_milliseconds: int | None* *= None
```

How long the job is reserved for this worker only. Falls back to
`CAMUNDA_WORKER_TIMEOUT` env var if not set.

### job_type

```python
job_type: str
```

Job type to activate and process.

### max_concurrent_jobs

```python
max_concurrent_jobs: int | None* *= None
```

Max jobs executing at once. Falls back to
`CAMUNDA_WORKER_MAX_CONCURRENT_JOBS` env var, then `10`.

### request_timeout_milliseconds

```python
request_timeout_milliseconds: int | None* *= None
```

Long-poll request timeout in milliseconds. Falls back to
`CAMUNDA_WORKER_REQUEST_TIMEOUT` env var, then `0`.

### tenant_ids

```python
tenant_ids: list[str] | None* *= None
```

Tenants to activate jobs for. When set, replaces the client default for this worker
only. `None` or an empty list uses the client default, as for a direct
`activate_jobs` call: `CAMUNDA_TENANT_IDS`, then `[CAMUNDA_TENANT_ID]`, then
`["<default>"]`.

### with_lease

```python
with_lease: bool* *= False
```

Activate jobs with a lease. Each job then carries a lease token that the worker sends
back on complete, fail, and throw-error, so the engine can fence the command against a
superseded activation. Off by default, matching the engine. Requires a server that
supports job leases: rather than degrade to unfenced commands, a worker that asked for a
lease and is handed a job without a token raises `LeaseNotHonoredError`.

### worker_name

```python
worker_name: str | None* *= None
```

Worker identifier. Falls back to `CAMUNDA_WORKER_NAME` env var,
then `"camunda-python-sdk-worker"`.

### classify_job_command_error()

```python
def classify_job_command_error(exc)
```

Classify a job command failure: `"retry"` (not applied, safe to retry),
`"unknown"` (may have been applied, never retry), `"not_found"` (404) or
`"other"` (a definite rejection or a non-transport error).

- **Parameters:**
  **exc** (_BaseException_)
- **Return type:**
  str

### resolve_worker_config()

```python
def resolve_worker_config(config, configuration)
```

Return a new WorkerConfig with `None` fields filled from _configuration_.

Precedence: explicit field value > `CAMUNDA_WORKER_*` config > hardcoded default.
Raises `ValueError` if `job_timeout_milliseconds` is still unset after merging.

**Parameters:**

| Parameter       | Type                          | Description |
| --------------- | ----------------------------- | ----------- |
| `config`        | [WorkerConfig](#workerconfig) |             |
| `configuration` | `Any`                         |             |

- **Return type:**
  [_WorkerConfig_](#workerconfig)

## Configuration Resolver

## CamundaSdkConfigPartial

```python
class CamundaSdkConfigPartial
```

Bases: `TypedDict`

### CAMUNDA_AUTH_STRATEGY

```python
CAMUNDA_AUTH_STRATEGY: Literal['NONE', 'OAUTH', 'BASIC', 'BEARER']
```

### CAMUNDA_BASIC_AUTH_PASSWORD

```python
CAMUNDA_BASIC_AUTH_PASSWORD: str
```

### CAMUNDA_BASIC_AUTH_USERNAME

```python
CAMUNDA_BASIC_AUTH_USERNAME: str
```

### CAMUNDA_BEARER_TOKEN

```python
CAMUNDA_BEARER_TOKEN: str
```

### CAMUNDA_CLIENT_AUTH_CLIENTID

```python
CAMUNDA_CLIENT_AUTH_CLIENTID: str
```

### CAMUNDA_CLIENT_AUTH_CLIENTSECRET

```python
CAMUNDA_CLIENT_AUTH_CLIENTSECRET: str
```

### CAMUNDA_CLIENT_ID

```python
CAMUNDA_CLIENT_ID: str
```

### CAMUNDA_CLIENT_SECRET

```python
CAMUNDA_CLIENT_SECRET: str
```

### CAMUNDA_HTTP_MAX_CONNECTIONS

```python
CAMUNDA_HTTP_MAX_CONNECTIONS: str
```

### CAMUNDA_HTTP_POOL_OVERFLOW

```python
CAMUNDA_HTTP_POOL_OVERFLOW: str
```

### CAMUNDA_HTTP_POOL_WAIT_TIMEOUT_MS

```python
CAMUNDA_HTTP_POOL_WAIT_TIMEOUT_MS: str
```

### CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS

```python
CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS: str
```

### CAMUNDA_JOB_COMMAND_RETRY_UNFENCED

```python
CAMUNDA_JOB_COMMAND_RETRY_UNFENCED: str
```

### CAMUNDA_LOAD_ENVFILE

```python
CAMUNDA_LOAD_ENVFILE: str
```

### CAMUNDA_MTLS_CA

```python
CAMUNDA_MTLS_CA: str
```

### CAMUNDA_MTLS_CA_PATH

```python
CAMUNDA_MTLS_CA_PATH: str
```

### CAMUNDA_MTLS_CERT

```python
CAMUNDA_MTLS_CERT: str
```

### CAMUNDA_MTLS_CERT_PATH

```python
CAMUNDA_MTLS_CERT_PATH: str
```

### CAMUNDA_MTLS_KEY

```python
CAMUNDA_MTLS_KEY: str
```

### CAMUNDA_MTLS_KEY_PASSPHRASE

```python
CAMUNDA_MTLS_KEY_PASSPHRASE: str
```

### CAMUNDA_MTLS_KEY_PATH

```python
CAMUNDA_MTLS_KEY_PATH: str
```

### CAMUNDA_OAUTH_URL

```python
CAMUNDA_OAUTH_URL: str
```

### CAMUNDA_REST_ADDRESS

```python
CAMUNDA_REST_ADDRESS: str
```

### CAMUNDA_REST_ADDRESS_EXACT

```python
CAMUNDA_REST_ADDRESS_EXACT: str | bool
```

### CAMUNDA_SDK_BACKPRESSURE_PROFILE

```python
CAMUNDA_SDK_BACKPRESSURE_PROFILE: str
```

### CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS

```python
CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS: str
```

### CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT

```python
CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT: str
```

### CAMUNDA_SDK_INITIATION_MAX_WAIT_MS

```python
CAMUNDA_SDK_INITIATION_MAX_WAIT_MS: str
```

### CAMUNDA_SDK_INITIATION_OVERFLOW

```python
CAMUNDA_SDK_INITIATION_OVERFLOW: str
```

### CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE

```python
CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE: str
```

### CAMUNDA_SDK_LOG_LEVEL

```python
CAMUNDA_SDK_LOG_LEVEL: Literal['silent', 'error', 'warn', 'info', 'debug', 'trace', 'silly']
```

### CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME

```python
CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME: str
```

### CAMUNDA_TENANT_ID

```python
CAMUNDA_TENANT_ID: str
```

### CAMUNDA_TENANT_IDS

```python
CAMUNDA_TENANT_IDS: str | list[str]
```

### CAMUNDA_TOKEN_AUDIENCE

```python
CAMUNDA_TOKEN_AUDIENCE: str
```

### CAMUNDA_TOKEN_CACHE_DIR

```python
CAMUNDA_TOKEN_CACHE_DIR: str
```

### CAMUNDA_TOKEN_DISK_CACHE_DISABLE

```python
CAMUNDA_TOKEN_DISK_CACHE_DISABLE: str
```

### CAMUNDA_USER_AGENT

```python
CAMUNDA_USER_AGENT: str
```

### CAMUNDA_WORKER_MAX_CONCURRENT_JOBS

```python
CAMUNDA_WORKER_MAX_CONCURRENT_JOBS: str
```

### CAMUNDA_WORKER_NAME

```python
CAMUNDA_WORKER_NAME: str
```

### CAMUNDA_WORKER_REQUEST_TIMEOUT

```python
CAMUNDA_WORKER_REQUEST_TIMEOUT: str
```

### CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS

```python
CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS: str
```

### CAMUNDA_WORKER_TIMEOUT

```python
CAMUNDA_WORKER_TIMEOUT: str
```

### ZEEBE_REST_ADDRESS

```python
ZEEBE_REST_ADDRESS: str
```

## CamundaSdkConfiguration

```python
class CamundaSdkConfiguration(, ZEEBE_REST_ADDRESS='http://localhost:8080/v2', CAMUNDA_REST_ADDRESS='http://localhost:8080/v2', CAMUNDA_REST_ADDRESS_EXACT=False, CAMUNDA_TOKEN_AUDIENCE='zeebe.camunda.io', CAMUNDA_OAUTH_URL='https://login.cloud.camunda.io/oauth/token', CAMUNDA_CLIENT_ID=None, CAMUNDA_CLIENT_SECRET=None, CAMUNDA_CLIENT_AUTH_CLIENTID=None, CAMUNDA_CLIENT_AUTH_CLIENTSECRET=None, CAMUNDA_AUTH_STRATEGY='NONE', CAMUNDA_BASIC_AUTH_USERNAME=None, CAMUNDA_BASIC_AUTH_PASSWORD=None, CAMUNDA_BEARER_TOKEN=None, CAMUNDA_SDK_LOG_LEVEL='error', CAMUNDA_TOKEN_CACHE_DIR=None, CAMUNDA_TOKEN_DISK_CACHE_DISABLE=False, CAMUNDA_SDK_BACKPRESSURE_PROFILE='BALANCED', CAMUNDA_TENANT_ID=None, CAMUNDA_TENANT_IDS=None, CAMUNDA_WORKER_TIMEOUT=None, CAMUNDA_WORKER_MAX_CONCURRENT_JOBS=None, CAMUNDA_WORKER_REQUEST_TIMEOUT=None, CAMUNDA_WORKER_NAME=None, CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS=None, CAMUNDA_JOB_COMMAND_RETRY_UNFENCED=None, CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS=None, CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS=None, CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE=False, CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT=0, CAMUNDA_SDK_INITIATION_OVERFLOW='FAIL_FAST', CAMUNDA_SDK_INITIATION_MAX_WAIT_MS=0, CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME=False, CAMUNDA_HTTP_MAX_CONNECTIONS=None, CAMUNDA_HTTP_POOL_OVERFLOW=None, CAMUNDA_HTTP_POOL_WAIT_TIMEOUT_MS=None, CAMUNDA_USER_AGENT=None, CAMUNDA_MTLS_CERT_PATH=None, CAMUNDA_MTLS_KEY_PATH=None, CAMUNDA_MTLS_CA_PATH=None, CAMUNDA_MTLS_CERT=None, CAMUNDA_MTLS_KEY=None, CAMUNDA_MTLS_CA=None, CAMUNDA_MTLS_KEY_PASSPHRASE=None)
```

Bases: `BaseModel`

**Parameters:**

| Parameter                                   | Type                                                                           | Description |
| ------------------------------------------- | ------------------------------------------------------------------------------ | ----------- |
| `ZEEBE_REST_ADDRESS`                        | `str`                                                                          |             |
| `CAMUNDA_REST_ADDRESS`                      | `str`                                                                          |             |
| `CAMUNDA_REST_ADDRESS_EXACT`                | `bool`                                                                         |             |
| `CAMUNDA_TOKEN_AUDIENCE`                    | `str`                                                                          |             |
| `CAMUNDA_OAUTH_URL`                         | `str`                                                                          |             |
| `CAMUNDA_CLIENT_ID`                         | `str` \| `None`                                                                |             |
| `CAMUNDA_CLIENT_SECRET`                     | `str` \| `None`                                                                |             |
| `CAMUNDA_CLIENT_AUTH_CLIENTID`              | `str` \| `None`                                                                |             |
| `CAMUNDA_CLIENT_AUTH_CLIENTSECRET`          | `str` \| `None`                                                                |             |
| `CAMUNDA_AUTH_STRATEGY`                     | Literal [ 'NONE' , 'OAUTH' , 'BASIC' , 'BEARER' ]                              |             |
| `CAMUNDA_BASIC_AUTH_USERNAME`               | `str` \| `None`                                                                |             |
| `CAMUNDA_BASIC_AUTH_PASSWORD`               | `str` \| `None`                                                                |             |
| `CAMUNDA_BEARER_TOKEN`                      | `str` \| `None`                                                                |             |
| `CAMUNDA_SDK_LOG_LEVEL`                     | Literal [ 'silent' , 'error' , 'warn' , 'info' , 'debug' , 'trace' , 'silly' ] |             |
| `CAMUNDA_TOKEN_CACHE_DIR`                   | `str` \| `None`                                                                |             |
| `CAMUNDA_TOKEN_DISK_CACHE_DISABLE`          | `bool`                                                                         |             |
| `CAMUNDA_SDK_BACKPRESSURE_PROFILE`          | Literal [ 'BALANCED' , 'LEGACY' ]                                              |             |
| `CAMUNDA_TENANT_ID`                         | `str` \| `None`                                                                |             |
| `CAMUNDA_TENANT_IDS`                        | list [str ] \| `None`                                                          |             |
| `CAMUNDA_WORKER_TIMEOUT`                    | `int` \| `None`                                                                |             |
| `CAMUNDA_WORKER_MAX_CONCURRENT_JOBS`        | `int` \| `None`                                                                |             |
| `CAMUNDA_WORKER_REQUEST_TIMEOUT`            | `int` \| `None`                                                                |             |
| `CAMUNDA_WORKER_NAME`                       | `str` \| `None`                                                                |             |
| `CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS` | `float` \| `None`                                                              |             |
| `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED`        | Literal [ 'off' , 'within-lease' ] \| `None`                                   |             |
| `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS` | `int` \| `None`                                                                |             |
| `CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS`       | `int` \| `None`                                                                |             |
| `CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE` | `bool`                                                                         |             |
| `CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT`      | `int`                                                                          |             |
| `CAMUNDA_SDK_INITIATION_OVERFLOW`           | Literal [ 'FAIL_FAST' , 'BLOCK' ]                                              |             |
| `CAMUNDA_SDK_INITIATION_MAX_WAIT_MS`        | `int`                                                                          |             |
| `CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME`         | `bool`                                                                         |             |
| `CAMUNDA_HTTP_MAX_CONNECTIONS`              | `int` \| `None`                                                                |             |
| `CAMUNDA_HTTP_POOL_OVERFLOW`                | Literal [ 'WAIT' , 'FAIL_FAST' ] \| `None`                                     |             |
| `CAMUNDA_HTTP_POOL_WAIT_TIMEOUT_MS`         | `int` \| `None`                                                                |             |
| `CAMUNDA_USER_AGENT`                        | `str` \| `None`                                                                |             |
| `CAMUNDA_MTLS_CERT_PATH`                    | `str` \| `None`                                                                |             |
| `CAMUNDA_MTLS_KEY_PATH`                     | `str` \| `None`                                                                |             |
| `CAMUNDA_MTLS_CA_PATH`                      | `str` \| `None`                                                                |             |
| `CAMUNDA_MTLS_CERT`                         | `str` \| `None`                                                                |             |
| `CAMUNDA_MTLS_KEY`                          | `str` \| `None`                                                                |             |
| `CAMUNDA_MTLS_CA`                           | `str` \| `None`                                                                |             |
| `CAMUNDA_MTLS_KEY_PASSPHRASE`               | `str` \| `None`                                                                |             |

### CAMUNDA_AUTH_STRATEGY

```python
CAMUNDA_AUTH_STRATEGY: CamundaAuthStrategy
```

### CAMUNDA_BASIC_AUTH_PASSWORD

```python
CAMUNDA_BASIC_AUTH_PASSWORD: str | None
```

### CAMUNDA_BASIC_AUTH_USERNAME

```python
CAMUNDA_BASIC_AUTH_USERNAME: str | None
```

### CAMUNDA_BEARER_TOKEN

```python
CAMUNDA_BEARER_TOKEN: str | None
```

### CAMUNDA_CLIENT_AUTH_CLIENTID

```python
CAMUNDA_CLIENT_AUTH_CLIENTID: str | None
```

### CAMUNDA_CLIENT_AUTH_CLIENTSECRET

```python
CAMUNDA_CLIENT_AUTH_CLIENTSECRET: str | None
```

### CAMUNDA_CLIENT_ID

```python
CAMUNDA_CLIENT_ID: str | None
```

### CAMUNDA_CLIENT_SECRET

```python
CAMUNDA_CLIENT_SECRET: str | None
```

### CAMUNDA_HTTP_MAX_CONNECTIONS

```python
CAMUNDA_HTTP_MAX_CONNECTIONS: int | None
```

### CAMUNDA_HTTP_POOL_OVERFLOW

```python
CAMUNDA_HTTP_POOL_OVERFLOW: Literal['WAIT', 'FAIL_FAST'] | None
```

### CAMUNDA_HTTP_POOL_WAIT_TIMEOUT_MS

```python
CAMUNDA_HTTP_POOL_WAIT_TIMEOUT_MS: int | None
```

### CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS

```python
CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS: int | None
```

### CAMUNDA_JOB_COMMAND_RETRY_UNFENCED

```python
CAMUNDA_JOB_COMMAND_RETRY_UNFENCED: Literal['off', 'within-lease'] | None
```

### CAMUNDA_MTLS_CA

```python
CAMUNDA_MTLS_CA: str | None
```

### CAMUNDA_MTLS_CA_PATH

```python
CAMUNDA_MTLS_CA_PATH: str | None
```

### CAMUNDA_MTLS_CERT

```python
CAMUNDA_MTLS_CERT: str | None
```

### CAMUNDA_MTLS_CERT_PATH

```python
CAMUNDA_MTLS_CERT_PATH: str | None
```

### CAMUNDA_MTLS_KEY

```python
CAMUNDA_MTLS_KEY: str | None
```

### CAMUNDA_MTLS_KEY_PASSPHRASE

```python
CAMUNDA_MTLS_KEY_PASSPHRASE: str | None
```

### CAMUNDA_MTLS_KEY_PATH

```python
CAMUNDA_MTLS_KEY_PATH: str | None
```

### CAMUNDA_OAUTH_URL

```python
CAMUNDA_OAUTH_URL: str
```

### CAMUNDA_REST_ADDRESS

```python
CAMUNDA_REST_ADDRESS: str
```

### CAMUNDA_REST_ADDRESS_EXACT

```python
CAMUNDA_REST_ADDRESS_EXACT: bool
```

### CAMUNDA_SDK_BACKPRESSURE_PROFILE

```python
CAMUNDA_SDK_BACKPRESSURE_PROFILE: CamundaBackpressureProfile
```

### CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS

```python
CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS: int | None
```

### CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT

```python
CAMUNDA_SDK_INITIATION_MAX_IN_FLIGHT: int
```

### CAMUNDA_SDK_INITIATION_MAX_WAIT_MS

```python
CAMUNDA_SDK_INITIATION_MAX_WAIT_MS: int
```

### CAMUNDA_SDK_INITIATION_OVERFLOW

```python
CAMUNDA_SDK_INITIATION_OVERFLOW: Literal['FAIL_FAST', 'BLOCK']
```

### CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE

```python
CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE: bool
```

### CAMUNDA_SDK_LOG_LEVEL

```python
CAMUNDA_SDK_LOG_LEVEL: CamundaSdkLogLevel
```

### CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME

```python
CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME: bool
```

### CAMUNDA_TENANT_ID

```python
CAMUNDA_TENANT_ID: str | None
```

### CAMUNDA_TENANT_IDS

```python
CAMUNDA_TENANT_IDS: list[str] | None
```

### CAMUNDA_TOKEN_AUDIENCE

```python
CAMUNDA_TOKEN_AUDIENCE: str
```

### CAMUNDA_TOKEN_CACHE_DIR

```python
CAMUNDA_TOKEN_CACHE_DIR: str | None
```

### CAMUNDA_TOKEN_DISK_CACHE_DISABLE

```python
CAMUNDA_TOKEN_DISK_CACHE_DISABLE: bool
```

### CAMUNDA_USER_AGENT

```python
CAMUNDA_USER_AGENT: str | None
```

### CAMUNDA_WORKER_MAX_CONCURRENT_JOBS

```python
CAMUNDA_WORKER_MAX_CONCURRENT_JOBS: int | None
```

### CAMUNDA_WORKER_NAME

```python
CAMUNDA_WORKER_NAME: str | None
```

### CAMUNDA_WORKER_REQUEST_TIMEOUT

```python
CAMUNDA_WORKER_REQUEST_TIMEOUT: int | None
```

### CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS

```python
CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS: float | None
```

### CAMUNDA_WORKER_TIMEOUT

```python
CAMUNDA_WORKER_TIMEOUT: int | None
```

### ZEEBE_REST_ADDRESS

```python
ZEEBE_REST_ADDRESS: str
```

### model_config _= {'extra': 'forbid'}_

Configuration for the model, should be a dictionary conforming to [ConfigDict][pydantic.config.ConfigDict].

## ConfigurationResolver

```python
class ConfigurationResolver(environment, explicit_configuration=None)
```

Bases: `object`

Resolves an effective configuration from environment + explicit overrides.

**Parameters:**

| Parameter                | Type                                                                                  | Description |
| ------------------------ | ------------------------------------------------------------------------------------- | ----------- |
| `environment`            | [CamundaSdkConfigPartial](#camundasdkconfigpartial) \| Mapping [str , Any ]           |             |
| `explicit_configuration` | [CamundaSdkConfigPartial](#camundasdkconfigpartial) \| Mapping [str , Any ] \| `None` |             |

### resolve()

```python
def resolve()
```

- **Return type:**
  [_ResolvedCamundaSdkConfiguration_](#resolvedcamundasdkconfiguration)

### DEFAULT_TENANT_ID _= '<default>'_

Tenant identifier used when no default tenant is configured. Matches the
Camunda Java client’s `CommandWithTenantStep.DEFAULT_TENANT_IDENTIFIER`.
Tenant-scoped commands (deploy, create process instance, publish/correlate
message, broadcast signal, evaluate decision/expression/conditionals) send
this value — or the configured `CAMUNDA_TENANT_ID` — when the caller does
not pass a tenant. `activate_jobs` sends `[DEFAULT_TENANT_ID]` likewise.

## ResolvedCamundaSdkConfiguration

```python
class ResolvedCamundaSdkConfiguration(effective: 'CamundaSdkConfiguration', environment: 'CamundaSdkConfigPartial', explicit: 'CamundaSdkConfigPartial | None')
```

Bases: `object`

**Parameters:**

| Parameter     | Type                                                          | Description |
| ------------- | ------------------------------------------------------------- | ----------- |
| `effective`   | [CamundaSdkConfiguration](#camundasdkconfiguration)           |             |
| `environment` | [CamundaSdkConfigPartial](#camundasdkconfigpartial)           |             |
| `explicit`    | [CamundaSdkConfigPartial](#camundasdkconfigpartial) \| `None` |             |

### effective

```python
effective: [CamundaSdkConfiguration](#camundasdkconfiguration)
```

### environment

```python
environment: [CamundaSdkConfigPartial](#camundasdkconfigpartial)
```

### explicit

```python
explicit: [CamundaSdkConfigPartial](#camundasdkconfigpartial) | None
```

### SECRET_CONFIG_KEYS

```python
SECRET_CONFIG_KEYS: frozenset[str]* *= frozenset({'CAMUNDA_BASIC_AUTH_PASSWORD', 'CAMUNDA_BEARER_TOKEN', 'CAMUNDA_CLIENT_AUTH_CLIENTSECRET', 'CAMUNDA_CLIENT_SECRET', 'CAMUNDA_MTLS_KEY', 'CAMUNDA_MTLS_KEY_PASSPHRASE'})
```

Configuration keys whose value is a credential. Configuration errors fire at client
construction, so their messages land in application logs and crash reporters; these
values are replaced with a placeholder before any error text is built from them.

### read_environment()

```python
def read_environment(environ=None)
```

- **Parameters:**
  **environ** (_Mapping_ _[__str_ _,_ _str_ _]_ _|_ _None_)
- **Return type:**
  [_CamundaSdkConfigPartial_](#camundasdkconfigpartial)
