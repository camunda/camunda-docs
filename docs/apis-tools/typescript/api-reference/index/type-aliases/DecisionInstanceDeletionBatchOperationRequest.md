---
title: "Type Alias: DecisionInstanceDeletionBatchOperationRequest"
sidebar_label: "DecisionInstanceDeletionBatchOperationRequest"
mdx:
  format: md
---

# Type Alias: DecisionInstanceDeletionBatchOperationRequest

```ts
type DecisionInstanceDeletionBatchOperationRequest = object;
```

The decision instance filter that defines which decision instances should be deleted.

## Properties

### filter

```ts
filter: DecisionInstanceFilter;
```

The decision instance filter. At least one property must be set.
A property whose `$in` or `$notIn` list contains `null`, or that has no usable value
at all (for example, `{"$in": []}`), is rejected with a `400 Bad Request` error
rather than being silently ignored.
An empty list next to another operator (for example, `{"$eq": "1", "$in": []}`) is
accepted and the empty list is ignored.

---

### operationReference?

```ts
operationReference?: OperationReference;
```
