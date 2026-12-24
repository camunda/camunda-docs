---
title: "Type Alias: triggerClusterRebalanceInput"
sidebar_label: "triggerClusterRebalanceInput"
mdx:
  format: md
---

# Type Alias: triggerClusterRebalanceInput

```ts
type triggerClusterRebalanceInput = (
  | triggerClusterRebalanceBody
  | { [K in keyof triggerClusterRebalanceBody]?: never }
) &
  object;
```

## Type Declaration

### dryRun?

```ts
dryRun?: triggerClusterRebalanceQueryParam_dryRun;
```
