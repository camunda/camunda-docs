---
title: "Interface: JobStreamSubscribeOptions<Job>"
sidebar_label: "JobStreamSubscribeOptions<Job>"
mdx:
  format: md
---

# Interface: JobStreamSubscribeOptions\<Job\>

**`Experimental`**

Options for [JobStream.subscribe](JobStream.md#subscribe).

Falcon (Nano) is experimental and for internal testing only. It may change or be removed in any release, without notice.

## Type Parameters

### Job

`Job` = `any`

## Properties

### credits?

```ts
credits?: number;
```

**`Experimental`**

Credits to grant at subscribe time (default 0: nothing is pushed until [JobSubscription.grant](JobSubscription.md#grant)).

---

### fetchVariable?

```ts
fetchVariable?: string[];
```

**`Experimental`**

Variables to fetch with each job (default: all).

---

### onJob?

```ts
onJob?: (job) => void;
```

**`Experimental`**

Receive pushed jobs through a callback. Without it, consume the subscription as an async
iterable (`for await (const job of sub)`).

#### Parameters

##### job

`Job`

#### Returns

`void`

---

### tenantFilter?

```ts
tenantFilter?: TenantFilterEnum;
```

**`Experimental`**

Tenant filtering strategy (`PROVIDED` | `ASSIGNED`). With `ASSIGNED` the server uses the
tenants assigned to the authenticated principal, and no `tenantIds` are sent.

---

### tenantIds?

```ts
tenantIds?: string[];
```

**`Experimental`**

Tenants whose jobs this subscription receives (REST `activateJobs` `tenantIds`). Empty or
omitted falls back to the client configuration (`CAMUNDA_TENANT_IDS`, then
`CAMUNDA_DEFAULT_TENANT_ID`), as for a job worker.

---

### timeout?

```ts
timeout?: number;
```

**`Experimental`**

Job lock timeout in ms (default: the server's default).

---

### type

```ts
type: string;
```

**`Experimental`**

The job type to receive. One subscription per job type per stream.

---

### withLease?

```ts
withLease?: boolean;
```

**`Experimental`**

Activate pushed jobs under a lease: each job carries a `jobLeaseToken` that its
complete / fail / error / updateJob echo automatically. Requires a server that advertises
it ([JobStream.leaseSupported](JobStream.md#leasesupported)); subscribe throws otherwise.

---

### worker?

```ts
worker?: string;
```

**`Experimental`**

Worker name recorded on activated jobs (default: the server's per-connection name).
