---
title: "Type Alias: suspendProcessInstanceInput"
sidebar_label: "suspendProcessInstanceInput"
mdx:
  format: md
---

# Type Alias: suspendProcessInstanceInput

```ts
type suspendProcessInstanceInput = (
  | suspendProcessInstanceBody
  | { [K in keyof suspendProcessInstanceBody]?: never }
) &
  object;
```

## Type Declaration

### processInstanceKey

```ts
processInstanceKey: suspendProcessInstancePathParam_processInstanceKey;
```
