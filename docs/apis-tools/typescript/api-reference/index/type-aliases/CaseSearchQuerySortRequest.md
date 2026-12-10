---
title: "Type Alias: CaseSearchQuerySortRequest"
sidebar_label: "CaseSearchQuerySortRequest"
mdx:
  format: md
---

# Type Alias: CaseSearchQuerySortRequest

```ts
type CaseSearchQuerySortRequest = object;
```

## Properties

### field

```ts
field:
  | "caseKey"
  | "processInstanceKey"
  | "processDefinitionId"
  | "tenantId"
  | "businessId"
  | "title"
  | "state";
```

The field to sort by.

---

### order?

```ts
order?: SortOrderEnum;
```
