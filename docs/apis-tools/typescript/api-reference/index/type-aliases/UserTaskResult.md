---
title: "Type Alias: UserTaskResult"
sidebar_label: "UserTaskResult"
mdx:
  format: md
---

# Type Alias: UserTaskResult

```ts
type UserTaskResult = object;
```

## Properties

### assignee

```ts
assignee: string | null;
```

The assignee of the user task.

---

### businessId

```ts
businessId: BusinessId | null;
```

The business ID of the owning process instance, inherited when the user task was
created. This is `null` for user tasks created before version 8.10, and for user tasks
whose owning process instance has no business ID.

---

### candidateGroups

```ts
candidateGroups: string[];
```

The candidate groups for this user task.

---

### candidateUsers

```ts
candidateUsers: string[];
```

The candidate users for this user task.

---

### completionDate

```ts
completionDate: string | null;
```

The completion date of a user task.

---

### creationDate

```ts
creationDate: string;
```

The creation date of a user task.

---

### customHeaders

```ts
customHeaders: object;
```

Custom headers for the user task.

#### Index Signature

```ts
[key: string]: string
```

---

### displayName

```ts
displayName: string | null;
```

The display name of the user task, evaluated from the model when the user task was
created. This is `null` when the model defines no display name, when its evaluation
fails, and for user tasks created before version 8.11. An empty or failed evaluation
leaves the field empty.

---

### dueDate

```ts
dueDate: string | null;
```

The due date of a user task.

---

### elementId

```ts
elementId: ElementId;
```

The element ID of the user task.

---

### elementInstanceKey

```ts
elementInstanceKey: ElementInstanceKey;
```

The key of the element instance.

---

### externalFormReference

```ts
externalFormReference: string | null;
```

The external form reference.

---

### followUpDate

```ts
followUpDate: string | null;
```

The follow date of a user task.

---

### formKey

```ts
formKey: FormKey | null;
```

The key of the form.

---

### isSuspended

```ts
isSuspended: boolean;
```

Whether the user task is suspended because its owning process instance is suspended.

---

### name

```ts
name: string | null;
```

The name for this user task.

---

### priority

```ts
priority: number;
```

The priority of a user task. The higher the value the higher the priority.

---

### processDefinitionId

```ts
processDefinitionId: ProcessDefinitionId;
```

The ID of the process definition.

---

### processDefinitionKey

```ts
processDefinitionKey: ProcessDefinitionKey;
```

The key of the process definition.

---

### processDefinitionVersion

```ts
processDefinitionVersion: number;
```

The version of the process definition.

---

### processInstanceKey

```ts
processInstanceKey: ProcessInstanceKey;
```

The key of the process instance.

---

### processName

```ts
processName: string | null;
```

The name of the process definition.
This is `null` if the process has no name defined.

---

### rootProcessInstanceKey

```ts
rootProcessInstanceKey: ProcessInstanceKey | null;
```

The key of the root process instance. The root process instance is the top-level
ancestor in the process instance hierarchy. This field is only present for data
belonging to process instance hierarchies created in version 8.9 or later.

---

### state

```ts
state: UserTaskStateEnum;
```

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

---

### userTaskKey

```ts
userTaskKey: UserTaskKey;
```

The key of the user task.

---

### variables

```ts
variables: VariableSearchResult[];
```

The variables of this user task named in `includeVariables`, one entry per name
the user task has, with the value visible to the user task (the innermost scope wins).
An empty array when `includeVariables` is not set or is empty, or when the user task
has none of the named variables. Only Search user tasks reads `includeVariables`:
Get user task always returns an empty array.

Each `value` is the stored preview of the variable, at most 8,191 characters (4,000 on
Oracle), and `isTruncated` is `true` when the full value is longer. There is no
`truncateValues` parameter. A truncated object or array is not valid JSON, so do not
parse it; to get the full value, call Search user task effective variables
(`POST /v2/user-tasks/{userTaskKey}/effective-variables/search`) with
`truncateValues=false`, filtered on the `name` of the entry. That endpoint resolves the
innermost scope the same way.
