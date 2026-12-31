---
title: "Type Alias: CamundaConfigLayerOptions"
sidebar_label: "CamundaConfigLayerOptions"
mdx:
  format: md
---

# Type Alias: CamundaConfigLayerOptions

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

```ts
type CamundaConfigLayerOptions = Omit<CamundaEffectOptions, "config" | "env">;
```

Options accepted alongside `Config`-sourced configuration.
