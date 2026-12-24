---
title: "Type Alias: searchProcessDefinitionVariableNamesInput"
sidebar_label: "searchProcessDefinitionVariableNamesInput"
mdx:
  format: md
---

# Type Alias: searchProcessDefinitionVariableNamesInput

```ts
type searchProcessDefinitionVariableNamesInput = (
  | searchProcessDefinitionVariableNamesBody
  | { [K in keyof searchProcessDefinitionVariableNamesBody]?: never }
) &
  object;
```

## Type Declaration

### processDefinitionKey

```ts
processDefinitionKey: searchProcessDefinitionVariableNamesPathParam_processDefinitionKey;
```
