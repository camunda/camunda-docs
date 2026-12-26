---
title: "Type Alias: completeJobInput"
sidebar_label: "completeJobInput"
mdx:
  format: md
---

# Type Alias: completeJobInput

```ts
type completeJobInput = (
  completeJobBody | { [K in keyof completeJobBody]?: never }
) &
  object;
```

## Type Declaration

### jobKey

```ts
jobKey: completeJobPathParam_jobKey;
```
