---
title: "Keys"
sidebar_label: "Keys"
mdx:
  format: md
---

# Key Types

Strongly-typed domain key types provide compile-time safety for entity identifiers. Each key wraps a string value and ensures type-safe API calls.

## Overview

| Key Type                        | Description                                                                                                                                                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AgentDefinitionKey`            | System-generated key for an agent definition.                                                                                                                                                                                  |
| `AgentHistoryItemKey`           | System-generated key for an agent history item.                                                                                                                                                                                |
| `AgentInstanceKey`              | System-generated key for an agent instance.                                                                                                                                                                                    |
| `AuditLogEntityKey`             | System-generated entity key for an audit log entry.                                                                                                                                                                            |
| `AuditLogKey`                   | System-generated key for an audit log entry.                                                                                                                                                                                   |
| `AuthorizationKey`              | System-generated key for an authorization.                                                                                                                                                                                     |
| `BatchOperationKey`             | System-generated key for an batch operation.                                                                                                                                                                                   |
| `CaseKey`                       | System-generated key for a case.                                                                                                                                                                                               |
| `ConditionalEvaluationKey`      | System-generated key for a conditional evaluation.                                                                                                                                                                             |
| `DecisionDefinitionKey`         | System-generated key for a decision definition.                                                                                                                                                                                |
| `DecisionEvaluationInstanceKey` | System-generated identifier for a decision evaluation instance. It is composed of the parent decision evaluation key and the 1-based index of the evaluated decision within that evaluation, joined by a hyphen (format: `-`). |
| `DecisionEvaluationKey`         | System-generated key for a decision evaluation.                                                                                                                                                                                |
| `DecisionInstanceKey`           | System-generated key for a deployed decision instance.                                                                                                                                                                         |
| `DecisionRequirementsKey`       | System-generated key for a deployed decision requirements definition.                                                                                                                                                          |
| `DeploymentKey`                 | Key for a deployment.                                                                                                                                                                                                          |
| `ElementInstanceKey`            | System-generated key for a element instance.                                                                                                                                                                                   |
| `FormKey`                       | System-generated key for a deployed form.                                                                                                                                                                                      |
| `IncidentKey`                   | System-generated key for a incident.                                                                                                                                                                                           |
| `JobKey`                        | System-generated key for a job.                                                                                                                                                                                                |
| `LongKey`                       | Zeebe Engine resource key (Java long serialized as string)                                                                                                                                                                     |
| `MessageKey`                    | System-generated key for an message.                                                                                                                                                                                           |
| `MessageSubscriptionKey`        | System-generated key for a message subscription.                                                                                                                                                                               |
| `ProbeKey`                      | System-generated key for a probe.                                                                                                                                                                                              |
| `ProcessDefinitionKey`          | System-generated key for a deployed process definition.                                                                                                                                                                        |
| `ProcessInstanceKey`            | System-generated key for a process instance.                                                                                                                                                                                   |
| `ResourceKey`                   | The system-assigned key for this resource.                                                                                                                                                                                     |
| `ScopeKey`                      | System-generated key for a scope. A scope can hold variables and represents either an element instance in a BPMN process or the process instance itself.                                                                       |
| `SignalKey`                     | System-generated key for an signal.                                                                                                                                                                                            |
| `UserTaskKey`                   | System-generated key for a user task.                                                                                                                                                                                          |
| `VariableHistoryItemKey`        | System-generated key for a variable history item.                                                                                                                                                                              |
| `VariableKey`                   | System-generated key for a variable.                                                                                                                                                                                           |

## Common Methods

All key types share these methods:

| Method                 | Description                                      |
| ---------------------- | ------------------------------------------------ |
| `AssumeExists(string)` | Creates a key from a known-valid string value.   |
| `IsValid(string)`      | Validates whether a string is a valid key value. |
| `Value`                | Gets the underlying string value.                |
| `ToString()`           | Returns the string representation.               |

## Details

### AgentDefinitionKey

System-generated key for an agent definition.

```csharp
public readonly record struct AgentDefinitionKey : ICamundaKey, IEquatable<AgentDefinitionKey>
```

### AgentHistoryItemKey

System-generated key for an agent history item.

```csharp
public readonly record struct AgentHistoryItemKey : ICamundaKey, IEquatable<AgentHistoryItemKey>
```

### AgentInstanceKey

System-generated key for an agent instance.

```csharp
public readonly record struct AgentInstanceKey : ICamundaKey, IEquatable<AgentInstanceKey>
```

### AuditLogEntityKey

System-generated entity key for an audit log entry.

```csharp
public readonly record struct AuditLogEntityKey : ICamundaKey, IEquatable<AuditLogEntityKey>
```

### AuditLogKey

System-generated key for an audit log entry.

```csharp
public readonly record struct AuditLogKey : ICamundaKey, IEquatable<AuditLogKey>
```

### AuthorizationKey

System-generated key for an authorization.

```csharp
public readonly record struct AuthorizationKey : ICamundaKey, IEquatable<AuthorizationKey>
```

### BatchOperationKey

System-generated key for an batch operation.

```csharp
public readonly record struct BatchOperationKey : ICamundaKey, IEquatable<BatchOperationKey>
```

### CaseKey

System-generated key for a case.

```csharp
public readonly record struct CaseKey : ICamundaKey, IEquatable<CaseKey>
```

### ConditionalEvaluationKey

System-generated key for a conditional evaluation.

```csharp
public readonly record struct ConditionalEvaluationKey : ICamundaKey, IEquatable<ConditionalEvaluationKey>
```

### DecisionDefinitionKey

System-generated key for a decision definition.

```csharp
public readonly record struct DecisionDefinitionKey : ICamundaKey, IEquatable<DecisionDefinitionKey>
```

### DecisionEvaluationInstanceKey

System-generated identifier for a decision evaluation instance. It is composed of the parent decision evaluation key and the 1-based index of the evaluated decision within that evaluation, joined by a hyphen (format: `-`).

```csharp
public readonly record struct DecisionEvaluationInstanceKey : ICamundaKey, IEquatable<DecisionEvaluationInstanceKey>
```

### DecisionEvaluationKey

System-generated key for a decision evaluation.

```csharp
public readonly record struct DecisionEvaluationKey : ICamundaKey, IEquatable<DecisionEvaluationKey>
```

### DecisionInstanceKey

System-generated key for a deployed decision instance.

```csharp
public readonly record struct DecisionInstanceKey : ICamundaKey, IEquatable<DecisionInstanceKey>
```

### DecisionRequirementsKey

System-generated key for a deployed decision requirements definition.

```csharp
public readonly record struct DecisionRequirementsKey : ICamundaKey, IEquatable<DecisionRequirementsKey>
```

### DeploymentKey

Key for a deployment.

```csharp
public readonly record struct DeploymentKey : ICamundaKey, IEquatable<DeploymentKey>
```

### ElementInstanceKey

System-generated key for a element instance.

```csharp
public readonly record struct ElementInstanceKey : ICamundaKey, IEquatable<ElementInstanceKey>
```

### FormKey

System-generated key for a deployed form.

```csharp
public readonly record struct FormKey : ICamundaKey, IEquatable<FormKey>
```

### IncidentKey

System-generated key for a incident.

```csharp
public readonly record struct IncidentKey : ICamundaKey, IEquatable<IncidentKey>
```

### JobKey

System-generated key for a job.

```csharp
public readonly record struct JobKey : ICamundaKey, IEquatable<JobKey>
```

### LongKey

Zeebe Engine resource key (Java long serialized as string)

```csharp
public readonly record struct LongKey : ICamundaKey, IEquatable<LongKey>
```

### MessageKey

System-generated key for an message.

```csharp
public readonly record struct MessageKey : ICamundaKey, IEquatable<MessageKey>
```

### MessageSubscriptionKey

System-generated key for a message subscription.

```csharp
public readonly record struct MessageSubscriptionKey : ICamundaKey, IEquatable<MessageSubscriptionKey>
```

### ProbeKey

System-generated key for a probe.

```csharp
public readonly record struct ProbeKey : ICamundaKey, IEquatable<ProbeKey>
```

### ProcessDefinitionKey

System-generated key for a deployed process definition.

```csharp
public readonly record struct ProcessDefinitionKey : ICamundaKey, IEquatable<ProcessDefinitionKey>
```

### ProcessInstanceKey

System-generated key for a process instance.

```csharp
public readonly record struct ProcessInstanceKey : ICamundaKey, IEquatable<ProcessInstanceKey>
```

### ResourceKey

The system-assigned key for this resource.

```csharp
public readonly record struct ResourceKey : ICamundaKey, IEquatable<ResourceKey>
```

### ScopeKey

System-generated key for a scope. A scope can hold variables and represents either an element instance in a BPMN process or the process instance itself.

```csharp
public readonly record struct ScopeKey : ICamundaKey, IEquatable<ScopeKey>
```

### SignalKey

System-generated key for an signal.

```csharp
public readonly record struct SignalKey : ICamundaKey, IEquatable<SignalKey>
```

### UserTaskKey

System-generated key for a user task.

```csharp
public readonly record struct UserTaskKey : ICamundaKey, IEquatable<UserTaskKey>
```

### VariableHistoryItemKey

System-generated key for a variable history item.

```csharp
public readonly record struct VariableHistoryItemKey : ICamundaKey, IEquatable<VariableHistoryItemKey>
```

### VariableKey

System-generated key for a variable.

```csharp
public readonly record struct VariableKey : ICamundaKey, IEquatable<VariableKey>
```
