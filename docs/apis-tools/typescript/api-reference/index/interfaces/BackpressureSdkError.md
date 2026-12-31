---
title: "Interface: BackpressureSdkError"
sidebar_label: "BackpressureSdkError"
mdx:
  format: md
---

# Interface: BackpressureSdkError

Raised by an initiating call (`createProcessInstance`, `createDeployment` / deploy,
`publishMessage`, `broadcastSignal`) that the cluster answered with **429 or 503**
(backpressure). The request was not applied, so it is safe to retry, but the SDK does
not retry it by default: initiating calls fail fast so no hidden queue builds up on the
producer path (Ada contract `initiate.fail-fast`). Opt in to retries with
`CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE=true` (or the `retryInitiationBackpressure`
client option, Ada `initiate.retry-backpressure`); a spent retry budget still raises
this error.

Distinct from `HttpSdkError` (terminal / other statuses) and from errors marked
`outcomeUnknown` (the request may have been applied).

## Extends

- `Error`

## Properties

### attempts?

```ts
attempts?: number;
```

Number of attempts that were sent (1 unless the opt-in retry is on).

---

### cause?

```ts
cause?: unknown;
```

#### Overrides

`Error.cause`

---

### detail?

```ts
detail?: string;
```

---

### exhausted?

```ts
exhausted?: boolean;
```

`true` when the opt-in retry was on and its budget was spent.

---

### instance?

```ts
instance?: string;
```

---

### name

```ts
name: "BackpressureSdkError";
```

#### Overrides

`Error.name`

---

### operationId?

```ts
operationId?: string;
```

---

### status

```ts
status: number;
```

---

### title?

```ts
title?: string;
```

---

### type?

```ts
type?: string;
```
