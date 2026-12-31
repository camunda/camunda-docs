---
title: "Type Alias: resolveIncidentInput"
sidebar_label: "resolveIncidentInput"
mdx:
  format: md
---

# Type Alias: resolveIncidentInput

```ts
type resolveIncidentInput = (
  resolveIncidentBody | { [K in keyof resolveIncidentBody]?: never }
) &
  object;
```

## Type Declaration

### incidentKey

```ts
incidentKey: resolveIncidentPathParam_incidentKey;
```
