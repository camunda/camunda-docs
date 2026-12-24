---
title: "Interface: CamundaEffectObservabilityOptions"
sidebar_label: "CamundaEffectObservabilityOptions"
mdx:
  format: md
---

# Interface: CamundaEffectObservabilityOptions

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

Observability switches for the Effect client. Everything is on by default.

## Properties

### logs?

```ts
readonly logs?: "effect" | "sdk";
```

Where SDK log events go: `'effect'` routes them into Effect's `Logger` (one logging
pipeline with your Effect program); `'sdk'` keeps the SDK's own console/transport
output. Default `'effect'`, unless you pass your own `log.transport`, which then wins.

---

### metrics?

```ts
readonly metrics?: boolean;
```

Record [CamundaMetrics](../variables/CamundaMetrics.md). Default `true`.

---

### propagateTraceContext?

```ts
readonly propagateTraceContext?: boolean;
```

Send the active span's context as a W3C `traceparent` header, so server-side spans
link to the calling fiber. Default `true` (only applies when `tracing` is on).

---

### tracing?

```ts
readonly tracing?: boolean;
```

Wrap every operation in an `Effect.withSpan` span. Default `true`.
