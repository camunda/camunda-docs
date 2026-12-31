---
title: "Type Alias: searchClientsForTenantInput"
sidebar_label: "searchClientsForTenantInput"
mdx:
  format: md
---

# Type Alias: searchClientsForTenantInput

```ts
type searchClientsForTenantInput = (
  | searchClientsForTenantBody
  | { [K in keyof searchClientsForTenantBody]?: never }
) &
  object;
```

## Type Declaration

### tenantId

```ts
tenantId: searchClientsForTenantPathParam_tenantId;
```
