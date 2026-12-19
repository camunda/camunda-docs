---
title: "Type Alias: searchUserTaskVariablesInput"
sidebar_label: "searchUserTaskVariablesInput"
mdx:
  format: md
---

# Type Alias: searchUserTaskVariablesInput

```ts
type searchUserTaskVariablesInput = (
  | searchUserTaskVariablesBody
  | { [K in keyof searchUserTaskVariablesBody]?: never }
) &
  object;
```

## Type Declaration

### truncateValues?

```ts
truncateValues?: searchUserTaskVariablesQueryParam_truncateValues;
```

### userTaskKey

```ts
userTaskKey: searchUserTaskVariablesPathParam_userTaskKey;
```
