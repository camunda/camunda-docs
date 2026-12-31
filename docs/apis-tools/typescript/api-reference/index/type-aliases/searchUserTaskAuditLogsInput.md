---
title: "Type Alias: searchUserTaskAuditLogsInput"
sidebar_label: "searchUserTaskAuditLogsInput"
mdx:
  format: md
---

# Type Alias: searchUserTaskAuditLogsInput

```ts
type searchUserTaskAuditLogsInput = (
  | searchUserTaskAuditLogsBody
  | { [K in keyof searchUserTaskAuditLogsBody]?: never }
) &
  object;
```

## Type Declaration

### userTaskKey

```ts
userTaskKey: searchUserTaskAuditLogsPathParam_userTaskKey;
```
