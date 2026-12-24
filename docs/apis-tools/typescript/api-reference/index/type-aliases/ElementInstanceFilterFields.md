---
title: "Type Alias: ElementInstanceFilterFields"
sidebar_label: "ElementInstanceFilterFields"
mdx:
  format: md
---

# Type Alias: ElementInstanceFilterFields

```ts
type ElementInstanceFilterFields = object;
```

Element instance filter fields.

## Properties

### elementId?

```ts
elementId?: ElementIdFilterProperty;
```

The element ID for this element instance.

---

### elementInstanceKey?

```ts
elementInstanceKey?: ElementInstanceKey;
```

The assigned key, which acts as a unique identifier for this element instance.

---

### elementInstanceScopeKey?

```ts
elementInstanceScopeKey?:
  | ElementInstanceKey
  | ProcessInstanceKey;
```

The scope key of this element instance. If provided with a process instance key it will return element instances that are immediate children of the process instance. If provided with an element instance key it will return element instances that are immediate children of the element instance.

---

### elementName?

```ts
elementName?: StringFilterProperty;
```

The element name. This only works for data created with 8.8 and onwards. Instances from prior versions don't contain this data and cannot be found.

---

### endDate?

```ts
endDate?: DateTimeFilterProperty;
```

The end date of this element instance.

---

### hasIncident?

```ts
hasIncident?: boolean;
```

Shows whether this element instance has an incident related to.

---

### incidentKey?

```ts
incidentKey?: IncidentKey;
```

The key of incident if field incident is true.

---

### processDefinitionId?

```ts
processDefinitionId?: ProcessDefinitionId;
```

The process definition ID associated to this element instance.

---

### processDefinitionKey?

```ts
processDefinitionKey?: ProcessDefinitionKey;
```

The process definition key associated to this element instance.

---

### processInstanceKey?

```ts
processInstanceKey?: ProcessInstanceKey;
```

The process instance key associated to this element instance.

---

### startDate?

```ts
startDate?: DateTimeFilterProperty;
```

The start date of this element instance.

---

### state?

```ts
state?: ElementInstanceStateFilterProperty;
```

State of element instance as defined set of values.

---

### tenantId?

```ts
tenantId?: TenantId;
```

---

### type?

```ts
type?:
  | "UNSPECIFIED"
  | "PROCESS"
  | "SUB_PROCESS"
  | "EVENT_SUB_PROCESS"
  | "AD_HOC_SUB_PROCESS"
  | "AD_HOC_SUB_PROCESS_INNER_INSTANCE"
  | "START_EVENT"
  | "INTERMEDIATE_CATCH_EVENT"
  | "INTERMEDIATE_THROW_EVENT"
  | "BOUNDARY_EVENT"
  | "END_EVENT"
  | "SERVICE_TASK"
  | "RECEIVE_TASK"
  | "USER_TASK"
  | "MANUAL_TASK"
  | "TASK"
  | "EXCLUSIVE_GATEWAY"
  | "INCLUSIVE_GATEWAY"
  | "PARALLEL_GATEWAY"
  | "EVENT_BASED_GATEWAY"
  | "SEQUENCE_FLOW"
  | "MULTI_INSTANCE_BODY"
  | "CALL_ACTIVITY"
  | "BUSINESS_RULE_TASK"
  | "SCRIPT_TASK"
  | "SEND_TASK"
  | "UNKNOWN";
```

Type of element as defined set of values. `SEQUENCE_FLOW` is deprecated and is never returned, because sequence flows are not element instances. Use `GET /v2/process-instances/{processInstanceKey}/sequence-flows` to get sequence flows.
