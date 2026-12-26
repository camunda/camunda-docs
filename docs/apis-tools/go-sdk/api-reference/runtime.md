---
title: "Runtime"
sidebar_label: "Runtime"
mdx:
  format: md
---

# Runtime

:::caution Technical Preview
The Go SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

Error types returned by every SDK call, the helpers that classify them, and the polling helper that absorbs eventual consistency.

## APIError

APIError is returned when the server responds with a non-success HTTP status.
It carries the status code and the (often RFC 7807 problem-detail) response body.

### Fields

| Field    | Type     | Description                            |
| -------- | -------- | -------------------------------------- |
| `Status` | `int`    | Status is the HTTP status code.        |
| `Body`   | `string` | Body is the raw response body, if any. |

### Methods

#### Error

```go
func (e *APIError) Error() string
```

## BackpressureError

BackpressureError is returned by an initiating call (CreateProcessInstance,
CreateDeployment, PublishMessage, BroadcastSignal) that the server answered
429 (too many requests) or 503 (unavailable). The server did not apply it.

By default the SDK sends an initiating call once and does not retry it on
backpressure, so no hidden queue builds up on the producer path: slow down
or retry in the application. Opt in to SDK retries with
Config.RetryInitiationBackpressure (CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE,
WithRetryInitiationBackpressure) or per call with
ContextWithRetryInitiationBackpressure; a spent retry budget still returns
a *BackpressureError.

It is distinct from *OutcomeUnknownError and from a terminal *APIError, but
unwraps to the *APIError, so errors.As and StatusCode keep working. Its
Kind is "backpressure".

### Fields

| Field    | Type    | Description                                                                                        |
| -------- | ------- | -------------------------------------------------------------------------------------------------- |
| `Status` | `int`   | Status is the HTTP status received (429 or 503).                                                   |
| `Err`    | `error` | Err is the underlying *APIError, or a *ResponseBodyError when the response body could not be read. |

### Methods

#### Error

```go
func (e *BackpressureError) Error() string
```

#### Kind

```go
func (e *BackpressureError) Kind() string
```

Kind returns "backpressure".

#### Unwrap

```go
func (e *BackpressureError) Unwrap() []error
```

Unwrap returns the underlying error and ErrBackpressure.

## BpmnError

BpmnError is an error that, when returned by a JobHandler, makes the worker throw
a BPMN error (raising a catch event) instead of failing the job.

### Fields

| Field       | Type             | Description |
| ----------- | ---------------- | ----------- |
| `Code`      | `string`         |             |
| `Message`   | `string`         |             |
| `Variables` | `map[string]any` |             |

### Methods

#### Error

```go
func (e *BpmnError) Error() string
```

## CallTiming

CallTiming is one REST attempt's time split (contract Call_Timing): Queued
from admission by the transport pool until the request is on the wire,
Server from then until the response headers arrived.

### Fields

| Field    | Type            | Description |
| -------- | --------------- | ----------- |
| `Queued` | `time.Duration` |             |
| `Server` | `time.Duration` |             |

## Clock

Clock is time and waiting, as an injectable dependency.

It exists so that runtime cadence can be resolved through a clock a test controls
rather than by calling the time package directly. Inject one with `WithClock`; the
default is `LiveClock`.

Runtime call sites are being migrated onto it (see camunda/orchestration-cluster-api-go#40);
until that lands, an injected clock is stored and reachable via CamundaClient.Clock
but does not yet drive retry, backpressure, worker or consistency cadence.

Implementations must be safe for concurrent use.

## ClockController

ClockController is the engine-side clock an `EngineClock` drives.

Implemented by `CamundaClient` in terms of PUT /clock and POST /clock/reset. It is
an interface so the pin semantics can be tested without a running engine.

## EngineClock

EngineClock is a clock bound to the engine's own clock.

A wait does not pass time locally: it moves the _engine_ forward and reports the new
instant. Process instances, timers and the SDK therefore agree on what time it is,
which a purely local test clock cannot achieve.

A wait resolves against an instant read before the engine is contacted, so waits
that overlap -- those that read the clock before any of them lands -- settle at a
single instant instead of summing. A wait that begins after an earlier one has
landed reads the new time and composes from it, which is the intended behaviour: it
really did start later.

Clock pinning is an alpha engine endpoint intended for tests, not production
clusters. Pass the client the pin requests should travel on; it keeps real time, so
the requests themselves are unaffected by the pinning.

### Functions

#### NewEngineClock

```go
func NewEngineClock(engine ClockController) *EngineClock
```

NewEngineClock binds to an engine. The clock starts unpinned, following real time
until the first wait or `EngineClock.PinTo`.

engine must not be a client using this clock: a client captures its clock when it is
built, so the one passed here always predates this clock.

### Methods

#### After

```go
func (c *EngineClock) After(d time.Duration) <-chan time.Time
```

After returns immediately with a channel that receives once the engine clock has
been advanced by d. The advance runs in the background, so After stays usable in a
select rather than blocking the caller for an engine round-trip.

A failed pin panics in that goroutine. Because the panic is not on the caller's
goroutine it cannot be recovered, and terminates the program: After has no way to
report an error, and reporting a time the engine never moved to would be worse. The
panic value is an error wrapping the cause so the crash names it.

Use `EngineClock.Sleep` wherever failure needs handling; it returns the error.

#### IsPinned

```go
func (c *EngineClock) IsPinned() bool
```

IsPinned reports whether this clock currently holds the engine clock pinned.

#### Now

```go
func (c *EngineClock) Now() time.Time
```

Now reports the pinned instant, or live time when unpinned.

#### PinTo

```go
func (c *EngineClock) PinTo(ctx context.Context, t time.Time) error
```

PinTo moves the engine clock to an absolute instant, and reports that instant from
`EngineClock.Now` once the engine accepts it -- including when t is in the past,
since the SDK's reading has to match the engine's.

A no-op when the clock already sits at or past t, which is what makes overlapping
waits settle at a single instant. The local reading is published only after the
engine accepts the pin, so a failed request leaves the clock untouched.

Waits never move the clock backwards: `EngineClock.Sleep` derives its instant by
adding to the current reading.

#### Reset

```go
func (c *EngineClock) Reset(ctx context.Context) error
```

Reset returns the engine to real time. Readings follow live time again afterwards,
rather than freezing at the last pinned instant.

#### Sleep

```go
func (c *EngineClock) Sleep(ctx context.Context, d time.Duration) error
```

Sleep advances the engine clock by d rather than waiting for it to pass.

## JobFailure

JobFailure is an error that, when returned by a JobHandler, fails the job with
the given retries, retry back-off and variables, mirroring JobFailRequest. Any
other non-BPMN error fails the job with its message and the job's retries
decremented by one.

The SDK injects only what it owns (the job's lease token).

### Fields

| Field          | Type             | Description                                                                                                                                                                       |
| -------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Message`      | `string`         | Message is the failure message. Empty uses Cause's message, if any.                                                                                                               |
| `Retries`      | `*int32`         | Retries is the number of retries the job has left. Nil decrements the job's current retries by one (never below 0), as for any other error. A negative value is sent as 0.        |
| `RetryBackOff` | `time.Duration`  | RetryBackOff delays the next retry; zero retries immediately. It is sent in whole milliseconds.                                                                                   |
| `Variables`    | `map[string]any` | Variables are set in the local scope of the job's task. The FALCON command stream cannot carry them, so a JobWorker on a FALCON gateway sends a failure with Variables over REST. |
| `Cause`        | `error`          | Cause is the underlying error, returned by Unwrap.                                                                                                                                |

### Methods

#### Error

```go
func (e *JobFailure) Error() string
```

#### Unwrap

```go
func (e *JobFailure) Unwrap() error
```

Unwrap returns the underlying cause.

## LiveClock

LiveClock is real time, backed by the time package. It is the clock used when none
is injected.

### Methods

#### After

```go
func (LiveClock) After(d time.Duration) <-chan time.Time
```

After returns a channel that receives once d has elapsed.

#### Now

```go
func (LiveClock) Now() time.Time
```

Now reports the current system time.

#### Sleep

```go
func (LiveClock) Sleep(ctx context.Context, d time.Duration) error
```

Sleep waits for d or until ctx is canceled.

## LiveRandom

LiveRandom draws from the process-wide generator. It is the default when no
`Random` is injected.

### Methods

#### Float64

```go
func (LiveRandom) Float64() float64
```

Float64 implements `Random`.

## OutcomeUnknownError

OutcomeUnknownError is returned by a non-idempotent call (CreateProcessInstance)
whose outcome is unknown: the server answered 500, 502, 504 (the gateway's
DEADLINE_EXCEEDED) or another 5xx except 503, or the request timed out or
the connection was reset after it was sent. The operation may have been
applied (the process instance may exist), so the SDK does not resend it
unless retryUnknownOutcome is on. Reconcile, e.g. by searching for the
instance, before trying again.

It is distinct from *APIError, but still unwraps to the *APIError for Status
(when a response arrived) and to the transport error, so errors.As and
StatusCode keep working. Its Kind is "outcome-unknown".

### Fields

| Field    | Type    | Description                                                                        |
| -------- | ------- | ---------------------------------------------------------------------------------- |
| `Status` | `int`   | Status is the HTTP status received, 0 when no response arrived.                    |
| `Err`    | `error` | Err is the underlying error (an *APIError, *ResponseBodyError or transport error). |

### Methods

#### Error

```go
func (e *OutcomeUnknownError) Error() string
```

#### Kind

```go
func (e *OutcomeUnknownError) Kind() string
```

Kind returns "outcome-unknown".

#### Unwrap

```go
func (e *OutcomeUnknownError) Unwrap() []error
```

Unwrap returns the underlying error and ErrOutcomeUnknown.

## PollOption

```go
type PollOption func(*pollConfig)
```

PollOption customizes Poll.

### Functions

#### WithPollClock

```go
func WithPollClock(clock Clock) PollOption
```

WithPollClock resolves the poll interval and timeout through clock. Poll is a
package-level function with no client to inherit one from, so pass the client's
clock (CamundaClient.Clock) to keep a test on a single timeline.

#### WithPollRetryInterval

```go
func WithPollRetryInterval(d time.Duration) PollOption
```

WithPollRetryInterval sets the delay between polling attempts.

#### WithPollTimeout

```go
func WithPollTimeout(d time.Duration) PollOption
```

WithPollTimeout sets the overall polling deadline.

#### WithRetryOn

```go
func WithRetryOn(pred func(error) bool) PollOption
```

WithRetryOn overrides the predicate that decides whether an error is
retryable (the entity is not yet consistent). The default retries on 404.

## Random

Random is the source of randomness the SDK draws jitter from: retry backoff,
worker startup delay and FALCON endpoint selection. Inject one with
`WithRandom`; the default is `LiveRandom`.

Implementations must be safe for concurrent use, since retries and workers
draw from one source on many goroutines.

## ResponseBodyError

ResponseBodyError is returned when the server answered with an error status
but its response body could not be read (for example a truncated or reset
connection). It matches *APIError for that status through errors.As, and
wraps the read error.

For a job command (complete, fail, throw error) the outcome is unknown: the
job worker attributes the error to the command, never to the handler, so it
does not send failJob or use up the job's retries because of it.

### Fields

| Field    | Type    | Description                        |
| -------- | ------- | ---------------------------------- |
| `Status` | `int`   | Status is the HTTP status code.    |
| `Err`    | `error` | Err is the error reading the body. |

### Methods

#### Error

```go
func (e *ResponseBodyError) Error() string
```

#### Unwrap

```go
func (e *ResponseBodyError) Unwrap() []error
```

Unwrap returns an *APIError for Status (without a body) and the read error.

## SeededRandom

SeededRandom is a deterministic `Random`. Two sources with the same seed
produce the same sequence, so a test can assert the exact delays the SDK
schedules and replay a failure. It is safe for concurrent use, though
concurrent callers then share one sequence in nondeterministic order.

The generator is SplitMix64, taking the top 53 bits of each output. It is
specified across the Camunda SDKs, so one seed yields the same sequence in
every language.

### Functions

#### NewSeededRandom

```go
func NewSeededRandom(seed uint64) *SeededRandom
```

NewSeededRandom returns a source that replays the sequence for seed.

#### SeededRandomFromEnv

```go
func SeededRandomFromEnv() (*SeededRandom, error)
```

SeededRandomFromEnv seeds from CAMUNDA_TEST_SEED when it is set, otherwise
from a fresh random seed. Either way the source reports its seed through
`SeededRandom.Seed` and `SeededRandom.String`, so a failing test can be
replayed.

Only an unset variable means absent. Any other value that is not a decimal
integer in the uint64 range, including an empty string, returns an error
wrapping `ErrConfig` rather than silently running with a different seed.

### Methods

#### Float64

```go
func (r *SeededRandom) Float64() float64
```

Float64 implements `Random`.

#### Seed

```go
func (r *SeededRandom) Seed() uint64
```

Seed returns the seed this source was created with.

#### String

```go
func (r *SeededRandom) String() string
```

String names the seed and how to replay it, so a test that prints the source
on failure says how to reproduce the run.

## Package functions

### ContextWithCallTimingObserver

```go
func ContextWithCallTimingObserver(ctx context.Context, fn func(CallTiming)) context.Context
```

ContextWithCallTimingObserver returns a context whose REST calls report each
attempt's `CallTiming` to fn once its response (or error) arrived. fn runs
on the calling goroutine and must not block.

### ContextWithRetryInitiationBackpressure

```go
func ContextWithRetryInitiationBackpressure(ctx context.Context, on bool) context.Context
```

ContextWithRetryInitiationBackpressure returns a context that overrides the
client's retryInitiationBackpressure setting (and
CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE) for calls made with it.

### ContextWithRetryUnknownOutcome

```go
func ContextWithRetryUnknownOutcome(ctx context.Context, on bool) context.Context
```

ContextWithRetryUnknownOutcome returns a context that overrides the client's
retryUnknownOutcome setting (and CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME) for calls
made with it.

### IsEventuallyConsistent

```go
func IsEventuallyConsistent(operationID string) bool
```

IsEventuallyConsistent reports whether the REST operation with the given
operationId is eventually consistent: a read issued immediately after a
related write may not observe the write yet. Wrap such reads in Poll to
tolerate propagation delay.

The operationId is the OpenAPI operation id (camelCase), e.g.
"getProcessInstance". The set is generated from the spec metadata.

### IsNotFound

```go
func IsNotFound(err error) bool
```

IsNotFound reports whether err is (or wraps) an *APIError with HTTP 404.

### OperationServerOrigin

```go
func OperationServerOrigin(restAddress string, exact bool) (string, error)
```

OperationServerOrigin derives the origin (scheme://host[:port]) that
operation-level servers — the cluster-admin /cluster/v2/* operations, whose
spec template is "{schema}://{host}:{port}" with no path — resolve against.
It is the configured REST address with any base path stripped: the spec paths
for these operations already carry their own prefix, so appending the REST
base path (/v2, or a gateway-fronted path under ExactRestAddress) would
double it. The origin is serialized through url.URL, not concatenated, so an
IPv6 literal keeps its brackets and a scoped literal keeps its
percent-escaped zone identifier (url.Parse decodes %25 in u.Host; a plain
scheme+"://"+host join would emit an invalid URL containing a raw "%eth0").
A REST address that is not a valid http(s) URL is an error, never a
best-guess origin.

### Poll

```go
func Poll[T any](ctx context.Context, fn func(context.Context) (T, error), opts ...PollOption) (T, error)
```

Poll repeatedly calls fn until it succeeds, the retry predicate returns false,
the timeout elapses, or ctx is canceled. It is intended for
eventually-consistent reads: newly created or modified entities may not be
immediately visible in the cluster's secondary storage, surfacing as a 404.

By default Poll retries while fn returns a 404 and gives up after the timeout
with ErrEventualConsistencyTimeout (wrapping the last error). A non-retryable
error is returned immediately.

Example:

```go
pi, err := camunda.Poll(ctx, func(ctx context.Context) (*camunda.ProcessInstanceResult, error) {
    return client.GetProcessInstance(ctx, key)
})
```

### StatusCode

```go
func StatusCode(err error) (status int, ok bool)
```

StatusCode returns the HTTP status code carried by err if it is (or wraps) an
*APIError, and ok reports whether it was found.

## SeedEnvVar

```go
const SeedEnvVar = "CAMUNDA_TEST_SEED"
```

SeedEnvVar names the environment variable `SeededRandomFromEnv` reads. A test
that fails under a seeded source can be replayed by setting it to the seed the
failure reported.

## ErrConfig, ErrAuth, ErrBackpressureQueueFull, ErrEventualConsistencyTimeout, ErrHandlerPanic, ErrTransportPoolFull, ErrLeaseNotHonored, ErrTerminalCommandRefused

Sentinel errors. Use errors.Is to test for them.

## ErrBackpressure

```go
var ErrBackpressure = errors.New("camunda: backpressure")
```

ErrBackpressure matches (errors.Is) every *BackpressureError.

## ErrOutcomeUnknown

```go
var ErrOutcomeUnknown = errors.New("camunda: outcome unknown")
```

ErrOutcomeUnknown matches (errors.Is) every *OutcomeUnknownError.
