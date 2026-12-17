---
title: "Type Alias: CaseFilter"
sidebar_label: "CaseFilter"
mdx:
  format: md
---

# Type Alias: CaseFilter

```ts
type CaseFilter = object;
```

Case search filter.

## Properties

### businessId?

```ts
businessId?: StringFilterProperty;
```

The business id of the case.

---

### caseKey?

```ts
caseKey?: CaseKeyFilterProperty;
```

The unique key of the case.

---

### processDefinitionId?

```ts
processDefinitionId?: ProcessDefinitionIdFilterProperty;
```

The BPMN process id of the process definition the case belongs to.

---

### processInstanceKey?

```ts
processInstanceKey?: ProcessInstanceKeyFilterProperty;
```

The key of the process instance the case runs in.

---

### stages?

```ts
stages?: CaseStageFilter[];
```

Filters cases by their stages. A case matches an entry when at least one of its
stages matches all properties of that entry. The case must match all entries.
At most 10 entries are allowed; a request with more is rejected with a 400
`INVALID_ARGUMENT`.

---

### state?

```ts
state?: CaseStateFilterProperty;
```

The state of the case.

---

### tenantId?

```ts
tenantId?: StringFilterProperty;
```

The tenant ID of the case.

---

### title?

```ts
title?: StringFilterProperty;
```

The title of the case.
