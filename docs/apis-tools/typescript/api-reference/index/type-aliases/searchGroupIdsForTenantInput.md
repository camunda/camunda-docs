---
title: "Type Alias: searchGroupIdsForTenantInput"
sidebar_label: "searchGroupIdsForTenantInput"
mdx:
  format: md
---

# Type Alias: searchGroupIdsForTenantInput

```ts
type searchGroupIdsForTenantInput = (
  | searchGroupIdsForTenantBody
  | { [K in keyof searchGroupIdsForTenantBody]?: never }
) &
  object;
```

## Type Declaration

### tenantId

```ts
tenantId: searchGroupIdsForTenantPathParam_tenantId;
```
