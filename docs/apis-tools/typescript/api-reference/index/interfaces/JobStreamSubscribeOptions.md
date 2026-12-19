---
title: "Interface: JobStreamSubscribeOptions<Job>"
sidebar_label: "JobStreamSubscribeOptions<Job>"
mdx:
  format: md
---

# Interface: JobStreamSubscribeOptions\<Job\>

Options for [JobStream.subscribe](JobStream.md#subscribe).

## Type Parameters

### Job

`Job` = `any`

## Properties

### credits?

```ts
credits?: number;
```

Credits to grant at subscribe time (default 0: nothing is pushed until [JobSubscription.grant](JobSubscription.md#grant)).

---

### fetchVariable?

```ts
fetchVariable?: string[];
```

Variables to fetch with each job (default: all).

---

### onJob?

```ts
onJob?: (job) => void;
```

Receive pushed jobs through a callback. Without it, consume the subscription as an async
iterable (`for await (const job of sub)`).

#### Parameters

##### job

`Job`

#### Returns

`void`

---

### timeout?

```ts
timeout?: number;
```

Job lock timeout in ms (default: the server's default).

---

### type

```ts
type: string;
```

The job type to receive. One subscription per job type per stream.

---

### withLease?

```ts
withLease?: boolean;
```

Activate pushed jobs under a lease: each job carries a `jobLeaseToken` that its
complete / fail / error / updateJob echo automatically. Requires a server that advertises
it ([JobStream.leaseSupported](JobStream.md#leasesupported)); subscribe throws otherwise.

---

### worker?

```ts
worker?: string;
```

Worker name recorded on activated jobs (default: the server's per-connection name).
