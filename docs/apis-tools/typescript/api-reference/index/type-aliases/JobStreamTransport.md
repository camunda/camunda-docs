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

What a [JobStream](../interfaces/JobStream.md) runs on: `'falcon'` (one Nano Falcon WebSocket) or `'unavailable'`
(the server offers no Falcon endpoint, or the connection could not be made). On
`'unavailable'` a host keeps its own REST activation loop (`activateJobs`).
