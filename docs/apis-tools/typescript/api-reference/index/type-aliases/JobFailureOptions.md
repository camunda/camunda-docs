---
title: "Type Alias: JobFailureOptions"
sidebar_label: "JobFailureOptions"
mdx:
  format: md
---

# Type Alias: JobFailureOptions

```ts
type JobFailureOptions = Omit<JobFailRequest, "errorMessage" | "jobLeaseToken">;
```

Options for failing a job, derived from the spec's `JobFailRequest`: every field except
`jobLeaseToken`, which the worker injects. A field added to the spec is accepted here
without a change to the SDK.
