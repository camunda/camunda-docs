---
title: "Type Alias: ProcessInstanceCreationStubCallActivitiesInstruction"
sidebar_label: "ProcessInstanceCreationStubCallActivitiesInstruction"
mdx:
  format: md
---

# Type Alias: ProcessInstanceCreationStubCallActivitiesInstruction

```ts
type ProcessInstanceCreationStubCallActivitiesInstruction = object;
```

Stub call activities instruction

Stubs every call activity in the process instance tree that calls one of the listed
processes. Instead of starting the called process, the engine creates a job of kind
`CALL_ACTIVITY_STUB` for the call activity, which waits until a job worker completes it.
The job type is `io.camunda.zeebe:callActivityStub:<called process id>`, for example
`io.camunda.zeebe:callActivityStub:child-a`.

This instruction is an alpha feature and may be subject to change
in future releases.

Requests that combine this instruction with `awaitCompletion` set to `true` are rejected.

## Properties

### processDefinitionIds

```ts
processDefinitionIds: ProcessDefinitionId[];
```

The ids of the called processes (BPMN process ids). Every call activity that calls one
of them is stubbed.

---

### type

```ts
type: string;
```

The type of the runtime instruction, `STUB_CALL_ACTIVITIES`.
