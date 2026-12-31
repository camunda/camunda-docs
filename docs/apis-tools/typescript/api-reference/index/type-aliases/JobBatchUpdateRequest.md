---
title: "Type Alias: JobBatchUpdateRequest"
sidebar_label: "JobBatchUpdateRequest"
mdx:
  format: md
---

# Type Alias: JobBatchUpdateRequest

```ts
type JobBatchUpdateRequest = object;
```

The filter and changeset for a batch job update operation. The filter defines which jobs are updated; the changeset defines what to update. At least one changeset field must be non-null.

## Properties

### changeset

```ts
changeset: JobChangeset;
```

The fields to update. At least one field must be non-null.

---

### filter

```ts
filter: JobFilter;
```

The job filter. At least one dimension must be set.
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
