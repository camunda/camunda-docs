---
title: "Interface: OutcomeUnknownSdkError"
sidebar_label: "OutcomeUnknownSdkError"
mdx:
  format: md
---

# Interface: OutcomeUnknownSdkError

Raised by a non-idempotent create (`createProcessInstance`, `createDeployment` / deploy,
`publishMessage`, `broadcastSignal`) whose outcome is **unknown**: the cluster answered
502/504 (or another 5xx other than 503), or the connection failed after the request was
sent. The broker may have applied it, so the SDK does not retry it by default: a resend
could, for example, start a second process instance (Ada contract
https://github.com/camunda/orchestration-cluster-api-ada/issues/87). Reconcile instead,
for example by searching for the instance by business key. Opt in to retries (accepting
duplicates) with `CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME=true` or the `retryUnknownOutcome`
client option.

## Extends

- `Error`

## Properties

### attempts?

```ts
attempts?: number;
```

Number of attempts that were sent.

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

### instance?

```ts
instance?: string;
```

---

### name

```ts
name: "OutcomeUnknownSdkError";
```

#### Overrides

`Error.name`

---

### operationId?

```ts
operationId?: string;
```

---

### outcomeUnknown

```ts
outcomeUnknown: true;
```

Always `true`.

---

### status?

```ts
status?: number;
```

HTTP status of the last attempt; absent for a transport error.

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
