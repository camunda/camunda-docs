---
title: "Type Alias: ProcessDefinitionFilterFields"
sidebar_label: "ProcessDefinitionFilterFields"
mdx:
  format: md
---

# Type Alias: ProcessDefinitionFilterFields

```ts
type ProcessDefinitionFilterFields = object;
```

Fields that can be used as top-level filters and inside a `$or` group of the process definition search filter.

## Properties

### hasStartForm?

```ts
hasStartForm?: boolean;
```

Indicates whether the start event of the process has an associated Form Key.

---

### name?

```ts
name?: StringFilterProperty;
```

Name of this process definition.

---

### processDefinitionId?

```ts
processDefinitionId?: StringFilterProperty;
```

Process definition ID of this process definition.

---

### processDefinitionKey?

```ts
processDefinitionKey?: ProcessDefinitionKey;
```

The key for this process definition.

---

### resourceName?

```ts
resourceName?: string;
```

Resource name of this process definition.

---

### state?

```ts
state?: "ACTIVE" | "DRAINING" | "DELETED" | "SUSPENDED";
```

Filter by the process definition's state.
When not set, process definitions in any state are returned.
Set to `ACTIVE` to exclude draining, deleted, and suspended definitions (recommended for most use cases).
Set to `DRAINING` to return only definitions that are being deleted but still have
active process instances draining.
Set to `DELETED` to return only definitions that have been deleted but are still
retained in secondary storage.
Set to `SUSPENDED` to return only definitions that are suspended: no new process instances can be created from them.

---

### tenantId?

```ts
tenantId?: TenantId;
```

Tenant ID of this process definition.

---

### version?

```ts
version?: number;
```

Version of this process definition.

---

### versionTag?

```ts
versionTag?: string;
```

Version tag of this process definition.
