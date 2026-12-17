---
title: "Interface: AuthProvider"
sidebar_label: "AuthProvider"
mdx:
  format: md
---

# Interface: AuthProvider

A user-supplied source of auth headers, called once per request. See [CamundaOptions.authProvider](CamundaOptions.md#authprovider).

## Methods

### getAuthHeaders()

```ts
getAuthHeaders(): Promise<Record<string, string>>;
```

#### Returns

`Promise`\<`Record`\<`string`, `string`\>\>
