---
title: "Type Alias: ProcessInstanceMigrationBatchOperationRequest"
sidebar_label: "ProcessInstanceMigrationBatchOperationRequest"
mdx:
  format: md
---

# Type Alias: ProcessInstanceMigrationBatchOperationRequest

```ts
type ProcessInstanceMigrationBatchOperationRequest = object;
```

## Properties

### filter

```ts
filter: ProcessInstanceFilter;
```

The process instance filter. At least one property must be set.
A property whose `$in` or `$notIn` list contains `null`, or that has no usable value
at all (for example, `{"$in": []}`), is rejected with a `400 Bad Request` error
rather than being silently ignored.
An empty list next to another operator (for example, `{"$eq": "1", "$in": []}`) is
accepted and the empty list is ignored.
This also applies to the properties of each `$or` branch and to the `value` of each
`variables` entry.

---

### migrationPlan

```ts
migrationPlan: ProcessInstanceMigrationBatchOperationPlan;
```

The migration plan.

---

### operationReference?

```ts
operationReference?: OperationReference;
```
