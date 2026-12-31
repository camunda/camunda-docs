---
title: "Type Alias: JobCompletionOptions"
sidebar_label: "JobCompletionOptions"
mdx:
  format: md
---

# Type Alias: JobCompletionOptions

```ts
type JobCompletionOptions = Omit<
  JobCompletionRequest,
  "variables" | "result" | "jobLeaseToken"
>;
```

Extra fields for `job.complete()`, derived from the spec's `JobCompletionRequest`: every
field except `variables` and `result` (the positional arguments) and `jobLeaseToken`,
which the worker injects. For example `businessId`.
