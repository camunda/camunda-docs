---
title: "Interface: OpenJobStreamOptions"
sidebar_label: "OpenJobStreamOptions"
mdx:
  format: md
---

# Interface: OpenJobStreamOptions

**`Experimental`**

Options for `client.openJobStream()`.

Falcon (Nano) is experimental and for internal testing only. It may change or be removed in any release, without notice.

## Properties

### connectTimeoutMs?

```ts
connectTimeoutMs?: number;
```

**`Experimental`**

Bound (ms) on the connect + handshake (default: `CAMUNDA_FALCON_CONNECT_TIMEOUT_MS`).
