---
title: "Type Alias: CreateProcessInstanceResult"
sidebar_label: "CreateProcessInstanceResult"
mdx:
  format: md
---

# Type Alias: CreateProcessInstanceResult

```ts
type CreateProcessInstanceResult = object;
```

## Properties

### businessId

```ts
businessId: BusinessId | null;
```

Business id as provided on creation.

---

### processDefinitionId

```ts
processDefinitionId: ProcessDefinitionId;
```

The BPMN process id of the process definition which was used to create the process.
instance

---

### processDefinitionKey

```ts
processDefinitionKey: ProcessDefinitionKey;
```

The key of the process definition which was used to create the process instance.

---

### processDefinitionVersion

```ts
processDefinitionVersion: number;
```

The version of the process definition which was used to create the process instance.

---

### processInstanceKey

```ts
processInstanceKey: ProcessInstanceKey;
```

The unique identifier of the created process instance; to be used wherever a request
needs a process instance key (e.g. CancelProcessInstanceRequest).

---

### processName

```ts
processName: string;
```

The name of the process which this instance was created for, as defined in the BPMN.
Returns an empty string if no name was defined in the BPMN.

---

### tags

```ts
tags: TagSet;
```

---

### tenantId

```ts
tenantId: TenantId;
```

The tenant id of the created process instance.

---

### variables

```ts
variables: object;
```

The result variables of the process instance. Only filled when the request sets
`awaitCompletion` to `true`; otherwise this is an empty object. Use `fetchVariables`
to limit which variables are returned.

#### Index Signature

```ts
[key: string]: unknown
```
