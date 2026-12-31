---
title: "Type Alias: deleteDecisionInstanceInput"
sidebar_label: "deleteDecisionInstanceInput"
mdx:
  format: md
---

# Type Alias: deleteDecisionInstanceInput

```ts
type deleteDecisionInstanceInput = (
  | deleteDecisionInstanceBody
  | { [K in keyof deleteDecisionInstanceBody]?: never }
) &
  object;
```

## Type Declaration

### decisionEvaluationKey

```ts
decisionEvaluationKey: deleteDecisionInstancePathParam_decisionEvaluationKey;
```
