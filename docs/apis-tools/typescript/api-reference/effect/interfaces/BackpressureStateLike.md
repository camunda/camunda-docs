---
title: "Interface: BackpressureStateLike"
sidebar_label: "BackpressureStateLike"
mdx:
  format: md
---

# Interface: BackpressureStateLike

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

The backpressure snapshot shape of `CamundaClient.getBackpressureState()`.

## Properties

### backoffMs?

```ts
backoffMs?: number;
```

---

### permitsCurrent

```ts
permitsCurrent: number;
```

---

### permitsMax

```ts
permitsMax: number | null;
```

---

### severity

```ts
severity: string;
```

---

### waiters

```ts
waiters: number;
```
