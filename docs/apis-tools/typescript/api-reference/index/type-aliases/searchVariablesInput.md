---
title: "Type Alias: searchVariablesInput"
sidebar_label: "searchVariablesInput"
mdx:
  format: md
---

# Type Alias: searchVariablesInput

```ts
type searchVariablesInput = (
  searchVariablesBody | { [K in keyof searchVariablesBody]?: never }
) &
  object;
```

## Type Declaration

### truncateValues?

```ts
truncateValues?: searchVariablesQueryParam_truncateValues;
```
