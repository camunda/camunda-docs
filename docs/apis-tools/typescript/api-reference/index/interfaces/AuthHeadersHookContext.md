---
title: "Interface: AuthHeadersHookContext"
sidebar_label: "AuthHeadersHookContext"
mdx:
  format: md
---

# Interface: AuthHeadersHookContext

Context passed to an `onAuthHeaders` hook.

## Properties

### reason

```ts
reason: "unauthorized";
```

Why the hook is being called again. `'unauthorized'`: the server rejected the headers
of the previous attempt with a `401`; return refreshed credentials (e.g. force a token
refresh). The request is retried once with the result.
