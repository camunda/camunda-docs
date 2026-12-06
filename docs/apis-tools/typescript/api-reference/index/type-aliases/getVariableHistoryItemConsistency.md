---
title: "Type Alias: getVariableHistoryItemConsistency"
sidebar_label: "getVariableHistoryItemConsistency"
mdx:
  format: md
---

# Type Alias: getVariableHistoryItemConsistency

```ts
type getVariableHistoryItemConsistency = object;
```

Management of eventual consistency *

## Properties

### consistency

```ts
consistency: ConsistencyOptions<_DataOf<typeof Sdk.getVariableHistoryItem>>;
```

Management of eventual consistency tolerance. Set waitUpToMs to 0 to ignore eventual consistency. pollInterval is 500ms by default.
