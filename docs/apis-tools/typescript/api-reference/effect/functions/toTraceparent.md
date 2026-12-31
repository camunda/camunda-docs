---
title: "Function: toTraceparent()"
sidebar_label: "toTraceparent()"
mdx:
  format: md
---

# Function: toTraceparent()

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

```ts
function toTraceparent(span): string | undefined;
```

Render a span as a W3C `traceparent` header value
(`00---<flags>`), or `undefined` when its ids are not valid
W3C ids (e.g. a custom tracer with another id format, or an all-zero id).

## Parameters

### span

#### sampled

`boolean`

#### spanId

`string`

#### traceId

`string`

## Returns

`string` \| `undefined`
