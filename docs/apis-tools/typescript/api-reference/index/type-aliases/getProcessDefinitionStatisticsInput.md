---
title: "Type Alias: getProcessDefinitionStatisticsInput"
sidebar_label: "getProcessDefinitionStatisticsInput"
mdx:
  format: md
---

# Type Alias: getProcessDefinitionStatisticsInput

```ts
type getProcessDefinitionStatisticsInput = (
  | getProcessDefinitionStatisticsBody
  | { [K in keyof getProcessDefinitionStatisticsBody]?: never }
) &
  object;
```

## Type Declaration

### processDefinitionKey

```ts
processDefinitionKey: getProcessDefinitionStatisticsPathParam_processDefinitionKey;
```
