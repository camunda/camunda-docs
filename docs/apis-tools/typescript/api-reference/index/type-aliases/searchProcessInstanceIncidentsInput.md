---
title: "Type Alias: searchProcessInstanceIncidentsInput"
sidebar_label: "searchProcessInstanceIncidentsInput"
mdx:
  format: md
---

# Type Alias: searchProcessInstanceIncidentsInput

```ts
type searchProcessInstanceIncidentsInput = (
  | searchProcessInstanceIncidentsBody
  | { [K in keyof searchProcessInstanceIncidentsBody]?: never }
) &
  object;
```

## Type Declaration

### processInstanceKey

```ts
processInstanceKey: searchProcessInstanceIncidentsPathParam_processInstanceKey;
```
