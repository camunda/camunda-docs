---
title: "Type Alias: searchCasesConsistency"
sidebar_label: "searchCasesConsistency"
mdx:
  format: md
---

# Type Alias: searchCasesConsistency

```ts
type searchCasesConsistency = object;
```

Management of eventual consistency *

## Properties

### consistency

```ts
consistency: ConsistencyOptions<_DataOf<typeof Sdk.searchCases>>;
```

Management of eventual consistency tolerance. Set waitUpToMs to 0 to ignore eventual consistency. pollInterval is 500ms by default.
