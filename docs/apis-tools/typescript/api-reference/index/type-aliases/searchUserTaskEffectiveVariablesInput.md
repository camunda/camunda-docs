---
title: "Type Alias: searchUserTaskEffectiveVariablesInput"
sidebar_label: "searchUserTaskEffectiveVariablesInput"
mdx:
  format: md
---

# Type Alias: searchUserTaskEffectiveVariablesInput

```ts
type searchUserTaskEffectiveVariablesInput = (
  | searchUserTaskEffectiveVariablesBody
  | { [K in keyof searchUserTaskEffectiveVariablesBody]?: never }
) &
  object;
```

## Type Declaration

### truncateValues?

```ts
truncateValues?: searchUserTaskEffectiveVariablesQueryParam_truncateValues;
```

### userTaskKey

```ts
userTaskKey: searchUserTaskEffectiveVariablesPathParam_userTaskKey;
```
