---
title: "Function: layerFromConfig()"
sidebar_label: "layerFromConfig()"
mdx:
  format: md
---

# Function: layerFromConfig()

:::info Opt-In Subpath
The Effect API is an **opt-in subpath** (`@camunda8/orchestration-cluster-api/effect`) and requires the optional `effect` peer dependency. The main `.` entry stays Promise-based and pulls in zero Effect at runtime.
:::

```ts
function layerFromConfig(options?): Layer<CamundaEffect, ConfigError>;
```

A `Layer` providing [CamundaEffect](../classes/CamundaEffect.md), configured entirely from the ambient
`ConfigProvider` rather than from `process.env`.

The client is constructed with `env: {}` so hydration does not fall back to the ambient
environment — an unset value fails as a config error instead of being silently picked up
from `process.env` (including the telemetry auto-enable check, which reads the same
injected source).

## Parameters

### options?

[`CamundaConfigLayerOptions`](../type-aliases/CamundaConfigLayerOptions.md)

## Returns

`Layer`\<[`CamundaEffect`](../classes/CamundaEffect.md), `ConfigError`\>

## Example

```ts
// Production: read from the environment (the default provider).
const program = main.pipe(Effect.provide(layerFromConfig()));

// Tests: inject values, no process.env mutation.
const testLayer = layerFromConfig().pipe(
  Layer.provide(
    ConfigProvider.layer(
      ConfigProvider.fromEnv({
        env: {
          CAMUNDA_AUTH_STRATEGY: "BASIC",
          CAMUNDA_BASIC_AUTH_USERNAME: "demo",
          CAMUNDA_BASIC_AUTH_PASSWORD: "demo",
        },
      })
    )
  )
);
```
