---
title: "Variable: camundaConfig"
sidebar_label: "camundaConfig"
mdx:
  format: md
---

# Variable: camundaConfig

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

```ts
const camundaConfig: Effect.Effect<CamundaConfig, Config.ConfigError>;
```

Resolve the full Camunda configuration from the ambient `ConfigProvider`.

Fails with `Config.ConfigError` when a required value is missing or malformed.

Secrets remain `Redacted` in the result; [layerFromConfig](../functions/layerFromConfig.md) unwraps them when
constructing the client (as the SDK's own `Secret`). Keys with a `SCHEMA` default always resolve; keys without
one are omitted when unset, unless a `requiredWhen` controller makes them required —
in which case a missing value is a typed config failure, not a runtime throw.
