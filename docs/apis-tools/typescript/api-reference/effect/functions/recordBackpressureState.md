---
title: "Function: recordBackpressureState()"
sidebar_label: "recordBackpressureState()"
mdx:
  format: md
---

# Function: recordBackpressureState()

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

```ts
function recordBackpressureState(state): Effect<void>;
```

Set the backpressure gauges from one state snapshot.

## Parameters

### state

[`BackpressureStateLike`](../interfaces/BackpressureStateLike.md)

## Returns

`Effect`\<`void`\>
