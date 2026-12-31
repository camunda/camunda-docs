---
title: "Interface: JobWorker"
sidebar_label: "JobWorker"
mdx:
  format: md
---

# Interface: JobWorker

## Accessors

### activeJobs

#### Get Signature

```ts
get activeJobs(): number;
```

##### Returns

`number`

---

### completedJobs

#### Get Signature

```ts
get completedJobs(): number;
```

Number of jobs whose terminal command (complete, fail, error) this worker sent and the
broker confirmed. A command with an unknown outcome or a rejection is not counted.

##### Returns

`number`

---

### name

#### Get Signature

```ts
get name(): string;
```

##### Returns

`string`

---

### stopped

#### Get Signature

```ts
get stopped(): boolean;
```

##### Returns

`boolean`

---

### transport

#### Get Signature

```ts
get transport(): WorkerTransportKind;
```

**`Experimental`**

The transport this worker uses to receive jobs: `'rest'` (activateJobs long
polling) or `'falcon'` (jobs pushed over Nano's Falcon WebSocket protocol).
`'pending'` while `CAMUNDA_WORKER_TRANSPORT=auto|falcon` selection is in flight.

Falcon (Nano) is experimental and for internal testing only. It may change or be removed in any release, without notice.

##### Returns

[`WorkerTransportKind`](../type-aliases/WorkerTransportKind.md)

## Methods

### \_onClientReconfigured()

```ts
_onClientReconfigured(): void;
```

**`Internal`**

Called by the client after configure(): re-check an active Falcon subscription
at once, so an idle worker never stays on a stale subscription waiting for a pushed job.

#### Returns

`void`

---

### start()

```ts
start(): void;
```

Begin polling for jobs. Safe to call at any point: the request is buffered
until the transport is ready, and redundant calls (including an explicit
call on an `autoStart` worker) are dropped rather than starting a second
poll loop. Once the worker is stopped, `start()` is a no-op.

#### Returns

`void`

---

### stop()

```ts
stop(): void;
```

#### Returns

`void`

---

### stopGracefully()

```ts
stopGracefully(opts?): Promise<GracefulStopResult>;
```

Gracefully stop the worker: prevent new polls, allow any in-flight activation to finish
without cancellation, and wait for currently active jobs to drain (be acknowledged) up to waitUpToMs.
If timeout is reached, falls back to hard stop logic (cancels activation if still pending).

#### Parameters

##### opts?

###### checkIntervalMs?

`number`

###### waitUpToMs?

`number`

#### Returns

`Promise`\<`GracefulStopResult`\>
