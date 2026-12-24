---
title: "Type Alias: ProcessInstanceCreationRuntimeInstruction"
sidebar_label: "ProcessInstanceCreationRuntimeInstruction"
mdx:
  format: md
---

# Type Alias: ProcessInstanceCreationRuntimeInstruction

```ts
type ProcessInstanceCreationRuntimeInstruction =
  | (object & ProcessInstanceCreationTerminateInstruction)
  | (object & ProcessInstanceCreationStubCallActivitiesInstruction);
```
