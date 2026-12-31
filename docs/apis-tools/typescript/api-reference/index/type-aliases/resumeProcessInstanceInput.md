---
title: "Type Alias: resumeProcessInstanceInput"
sidebar_label: "resumeProcessInstanceInput"
mdx:
  format: md
---

# Type Alias: resumeProcessInstanceInput

```ts
type resumeProcessInstanceInput = (
  resumeProcessInstanceBody | { [K in keyof resumeProcessInstanceBody]?: never }
) &
  object;
```

## Type Declaration

### processInstanceKey

```ts
processInstanceKey: resumeProcessInstancePathParam_processInstanceKey;
```
