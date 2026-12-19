---
title: "Type Alias: ClusterRestoreBrokerOperation"
sidebar_label: "ClusterRestoreBrokerOperation"
mdx:
  format: md
---

# Type Alias: ClusterRestoreBrokerOperation

```ts
type ClusterRestoreBrokerOperation = object;
```

A restore operation that applies to a broker as a whole: updating its incarnation number, initializing its schema, or updating its routing state.

## Properties

### brokerId

```ts
brokerId: string;
```

The ID of the broker that applies the operation, including its zone if it belongs to one.

---

### operation

```ts
operation: string;
```

The type of the operation.
