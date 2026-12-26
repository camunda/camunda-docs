---
title: "Type Alias: CamundaConfig"
sidebar_label: "CamundaConfig"
mdx:
  format: md
---

# Type Alias: CamundaConfig

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

```ts
type CamundaConfig = Partial<{
  [K in EnvVarKey]: K extends SecretKey
    ? Redacted.Redacted<string>
    : EnvVarValue<K>;
}>;
```

The configuration [camundaConfig](../variables/camundaConfig.md) resolves: every SCHEMA key mapped to its declared
value type, EXCEPT `secret: true` keys, which remain `Redacted<string>` (never a bare
string) so they cannot be logged or serialised by accident on the way to the client.
