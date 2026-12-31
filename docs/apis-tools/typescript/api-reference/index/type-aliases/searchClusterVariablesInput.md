---
title: "Type Alias: searchClusterVariablesInput"
sidebar_label: "searchClusterVariablesInput"
mdx:
  format: md
---

# Type Alias: searchClusterVariablesInput

```ts
type searchClusterVariablesInput = (
  | searchClusterVariablesBody
  | { [K in keyof searchClusterVariablesBody]?: never }
) &
  object;
```

## Type Declaration

### truncateValues?

```ts
truncateValues?: searchClusterVariablesQueryParam_truncateValues;
```
