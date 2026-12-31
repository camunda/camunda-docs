---
title: "Type Alias: searchVariableHistoryInput"
sidebar_label: "searchVariableHistoryInput"
mdx:
  format: md
---

# Type Alias: searchVariableHistoryInput

```ts
type searchVariableHistoryInput = (
  searchVariableHistoryBody | { [K in keyof searchVariableHistoryBody]?: never }
) &
  object;
```

## Type Declaration

### truncateValues?

```ts
truncateValues?: searchVariableHistoryQueryParam_truncateValues;
```
