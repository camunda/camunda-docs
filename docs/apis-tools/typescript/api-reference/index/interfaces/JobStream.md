---
title: "Interface: JobStream<Job>"
sidebar_label: "JobStream<Job>"
mdx:
  format: md
---

# Interface: JobStream\<Job\>

**`Experimental`**

One Falcon connection carrying several caller-scheduled job subscriptions. Create it with
`client.openJobStream()`. Job commands (complete / fail / error) go over the same socket where
the frame can carry them, with the same 429/503 → REST and outcome-unknown rules as
`createJobWorker`.

Falcon (Nano) is experimental and for internal testing only. It may change or be removed in any release, without notice.

## Type Parameters

### Job

`Job` = `any`

## Properties

### isOpen

```ts
readonly isOpen: boolean;
```

**`Experimental`**

True while the socket is open (it reconnects by itself after a drop, replaying subscriptions with their outstanding credits).

---

### leaseSupported

```ts
readonly leaseSupported: boolean;
```

**`Experimental`**

Whether the server advertises leased activation over Falcon (`withLease`).

---

### transport

```ts
readonly transport: JobStreamTransport;
```

**`Experimental`**

`'falcon'` when connected; `'unavailable'` when the host should use its own REST loop.

---

### unavailableReason?

```ts
readonly unavailableReason?: string;
```

**`Experimental`**

Why the stream is unavailable (only set when [transport](#transport) is `'unavailable'`).

## Methods

### close()

```ts
close(): void;
```

**`Experimental`**

Close the socket and end every subscription. Idempotent.

#### Returns

`void`

---

### subscribe()

```ts
subscribe(options): JobSubscription<Job>;
```

**`Experimental`**

Subscribe to a job type. Throws `FalconUnavailableError` on an unavailable stream.

#### Parameters

##### options

[`JobStreamSubscribeOptions`](JobStreamSubscribeOptions.md)\<`Job`\>

#### Returns

[`JobSubscription`](JobSubscription.md)\<`Job`\>
