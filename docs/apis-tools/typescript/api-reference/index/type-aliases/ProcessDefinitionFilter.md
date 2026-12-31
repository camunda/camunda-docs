---
title: "Type Alias: ProcessDefinitionFilter"
sidebar_label: "ProcessDefinitionFilter"
mdx:
  format: md
---

# Type Alias: ProcessDefinitionFilter

```ts
type ProcessDefinitionFilter = ProcessDefinitionFilterFields & object;
```

Process definition search filter.

## Type Declaration

### $or?

```ts
$or?: ProcessDefinitionFilterFields[];
```

Defines a list of alternative filter groups combined using OR logic. Each object in the array is evaluated independently, and the filter matches if any one of them is satisfied.
Each group must contain at least one field.

Top-level fields and the `$or` clause are combined using AND logic, meaning (top-level filters) AND (any of the `$or` filters) must match.

When used together with `isLatestVersion`, the filters are applied first and the latest version is then picked among the matching process definitions.

_Example:_

```json
{
  "isLatestVersion": true,
  "$or": [
    { "processDefinitionId": { "$like": "*invoice*" } },
    { "name": { "$like": "*invoice*" } }
  ]
}
```

This matches process definitions whose `processDefinitionId` or `name` contains _invoice_.

### isLatestVersion?

```ts
isLatestVersion?: boolean;
```

Whether to only return the latest version of each process definition.
When using this filter, pagination functionality is limited, you can only paginate forward using `after` and `limit`.
The response contains no `startCursor` in the `page`, and requests ignore the `from` and `before` in the `page`.
When using this filter, sorting is limited to `processDefinitionId` and `tenantId` fields only.
