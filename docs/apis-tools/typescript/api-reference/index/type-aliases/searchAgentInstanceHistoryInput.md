---
title: "Type Alias: searchAgentInstanceHistoryInput"
sidebar_label: "searchAgentInstanceHistoryInput"
mdx:
  format: md
---

# Type Alias: searchAgentInstanceHistoryInput

```ts
type searchAgentInstanceHistoryInput = (
  | searchAgentInstanceHistoryBody
  | { [K in keyof searchAgentInstanceHistoryBody]?: never }
) &
  object;
```

## Type Declaration

### agentInstanceKey

```ts
agentInstanceKey: searchAgentInstanceHistoryPathParam_agentInstanceKey;
```
