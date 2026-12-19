---
title: "Interface: JobSubscription<Job>"
sidebar_label: "JobSubscription<Job>"
mdx:
  format: md
---

# Interface: JobSubscription\<Job\>

One job-type subscription on a [JobStream](JobStream.md).

## Extends

- `AsyncIterable`\<`Job`\>

## Type Parameters

### Job

`Job` = `any`

## Properties

### closed

```ts
readonly closed: boolean;
```

True once unsubscribed (or the stream closed).

---

### credits

```ts
readonly credits: number;
```

Credits granted and not yet consumed by a pushed job: the most jobs the server may still
push on this subscription.

---

### delivered

```ts
readonly delivered: number;
```

Jobs delivered so far.

---

### type

```ts
readonly type: string;
```

The subscribed job type.

## Methods

### grant()

```ts
grant(n): void;
```

Grant `n` more credits: the server may push up to `n` more jobs. The caller owns the budget
(typically 1 per free slot); credits are never replenished automatically.

#### Parameters

##### n

`number`

#### Returns

`void`

---

### revoke()

```ts
revoke(): void;
```

Drop every outstanding credit: the server pushes nothing more until the next grant. The
subscription stays registered and the socket stays open. A job the server had already
dispatched before it saw the revoke is not delivered (it is left to time out and be
re-activated), so the caller's budget is never exceeded.

#### Returns

`void`

---

### unsubscribe()

```ts
unsubscribe(): void;
```

Revoke and remove the subscription; the socket stays open. Ends the async iterator.

#### Returns

`void`
