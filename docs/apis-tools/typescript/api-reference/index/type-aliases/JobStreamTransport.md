---
title: "Type Alias: JobStreamTransport"
sidebar_label: "JobStreamTransport"
mdx:
  format: md
---

# Type Alias: JobStreamTransport

```ts
type JobStreamTransport = "falcon" | "unavailable";
```

**`Experimental`**

What a [JobStream](../interfaces/JobStream.md) runs on: `'falcon'` (one Nano Falcon WebSocket) or `'unavailable'`
(the server offers no Falcon endpoint, or the connection could not be made). On
`'unavailable'` a host keeps its own REST activation loop (`activateJobs`).

Falcon (Nano) is experimental and for internal testing only. It may change or be removed in any release, without notice.
