---
title: "Type Alias: getCaseConsistency"
sidebar_label: "getCaseConsistency"
mdx:
  format: md
---

# Type Alias: getCaseConsistency

```ts
type getCaseConsistency = object;
```

Management of eventual consistency *

## Properties

### consistency

```ts
consistency: ConsistencyOptions<_DataOf<typeof Sdk.getCase>>;
```

Management of eventual consistency tolerance. Set waitUpToMs to 0 to ignore eventual consistency. pollInterval is 500ms by default.
