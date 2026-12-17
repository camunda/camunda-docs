---
title: "Interface: JobStream<Job>"
sidebar_label: "JobStream<Job>"
mdx:
  format: md
---

# Interface: JobStream\<Job\>

One Falcon connection carrying several caller-scheduled job subscriptions. Create it with
`client.openJobStream()`. Job commands (complete / fail / error) go over the same socket where
the frame can carry them, with the same 429/503 → REST and outcome-unknown rules as
`createJobWorker`.

## Type Parameters

### Job

`Job` = `any`

## Properties

### isOpen

```ts
readonly isOpen: boolean;
```

True while the socket is open (it reconnects by itself after a drop, replaying subscriptions with their outstanding credits).

---

### leaseSupported

```ts
readonly leaseSupported: boolean;
```

Whether the server advertises leased activation over Falcon (`withLease`).

---

### transport

```ts
readonly transport: JobStreamTransport;
```

`'falcon'` when connected; `'unavailable'` when the host should use its own REST loop.

---

### unavailableReason?

```ts
readonly unavailableReason?: string;
```

Why the stream is unavailable (only set when [transport](#transport) is `'unavailable'`).

## Methods

### close()

```ts
close(): void;
```

Close the socket and end every subscription. Idempotent.

#### Returns

`void`

---

### subscribe()

```ts
subscribe(options): JobSubscription<Job>;
```

Subscribe to a job type. Throws `FalconUnavailableError` on an unavailable stream.

#### Parameters

##### options

[`JobStreamSubscribeOptions`](JobStreamSubscribeOptions.md)\<`Job`\>

#### Returns

[`JobSubscription`](JobSubscription.md)\<`Job`\>
