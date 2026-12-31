---
title: "Function: sampleBackpressure()"
sidebar_label: "sampleBackpressure()"
mdx:
  format: md
---

# Function: sampleBackpressure()

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

```ts
function sampleBackpressure(client): Effect<void>;
```

Record the client's current backpressure state into the
[CamundaMetrics](../variables/CamundaMetrics.md) backpressure gauges. The client already samples after every
operation; repeat this on a `Schedule` (e.g. `Effect.repeat(sampleBackpressure(c),
Schedule.spaced('1 second'))`) to keep the gauges live while the client is idle.

## Parameters

### client

[`CamundaEffectClient`](../type-aliases/CamundaEffectClient.md)

## Returns

`Effect`\<`void`\>
