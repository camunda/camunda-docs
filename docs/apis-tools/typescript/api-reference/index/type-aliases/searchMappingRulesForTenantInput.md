---
title: "Type Alias: searchMappingRulesForTenantInput"
sidebar_label: "searchMappingRulesForTenantInput"
mdx:
  format: md
---

# Type Alias: searchMappingRulesForTenantInput

```ts
type searchMappingRulesForTenantInput = (
  | searchMappingRulesForTenantBody
  | { [K in keyof searchMappingRulesForTenantBody]?: never }
) &
  object;
```

## Type Declaration

### tenantId

```ts
tenantId: searchMappingRulesForTenantPathParam_tenantId;
```
