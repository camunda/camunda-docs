---
title: "Type Alias: CaseSearchQuery"
sidebar_label: "CaseSearchQuery"
mdx:
  format: md
---

# Type Alias: CaseSearchQuery

```ts
type CaseSearchQuery = SearchQueryRequest & object;
```

Case search request.

## Type Declaration

### filter?

```ts
filter?: CaseFilter;
```

The case search filters.

### sort?

```ts
sort?: CaseSearchQuerySortRequest[];
```

Sort field criteria.
