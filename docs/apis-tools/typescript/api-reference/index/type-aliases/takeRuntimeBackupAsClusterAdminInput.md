---
title: "Type Alias: takeRuntimeBackupAsClusterAdminInput"
sidebar_label: "takeRuntimeBackupAsClusterAdminInput"
mdx:
  format: md
---

# Type Alias: takeRuntimeBackupAsClusterAdminInput

```ts
type takeRuntimeBackupAsClusterAdminInput = (
  | takeRuntimeBackupAsClusterAdminBody
  | { [K in keyof takeRuntimeBackupAsClusterAdminBody]?: never }
) &
  object;
```

## Type Declaration

### physicalTenantId?

```ts
physicalTenantId?: takeRuntimeBackupAsClusterAdminQueryParam_physicalTenantId;
```
