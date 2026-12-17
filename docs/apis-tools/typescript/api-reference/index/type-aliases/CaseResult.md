---
title: "Type Alias: CaseResult"
sidebar_label: "CaseResult"
mdx:
  format: md
---

# Type Alias: CaseResult

```ts
type CaseResult = object;
```

## Properties

### businessId

```ts
businessId: BusinessId | null;
```

The business id of the case, or `null` if none was provided.

---

### caseKey

```ts
caseKey: CaseKey;
```

The unique key of the case.

---

### processDefinitionId

```ts
processDefinitionId: ProcessDefinitionId;
```

The BPMN process id of the process definition the case belongs to.

---

### processInstanceKey

```ts
processInstanceKey: ProcessInstanceKey;
```

The key of the process instance the case runs in.

---

### stages

```ts
stages: CaseStageResult[];
```

The stages of the case with their state and the stage graph.

---

### state

```ts
state: CaseStateEnum;
```

The state of the case.

---

### tenantId

```ts
tenantId: TenantId;
```

The tenant ID of the case.

---

### title

```ts
title: string | null;
```

The title of the case, or `null` if it has none.
