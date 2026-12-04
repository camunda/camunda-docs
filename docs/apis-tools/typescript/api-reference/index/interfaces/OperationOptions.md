---
title: "Interface: OperationOptions"
sidebar_label: "OperationOptions"
mdx:
  format: md
---

# Interface: OperationOptions

Per-call options for individual SDK method invocations.

## Properties

### jobCommandRetry?

```ts
jobCommandRetry?: JobCommandRetryOptions;
```

Job commands only (`completeJob`, `failJob`, `throwJobError`): override the job-command
retry switch for this call and supply the job's lease `deadline`, which `within-lease`
needs. Job workers and enriched job actions set this for you.

---

### retry?

```ts
retry?: false | Partial<HttpRetryPolicy>;
```

Override retry behaviour for this call.

- Pass `false` to disable retry entirely (single attempt).
- Pass a partial policy to override specific fields (merged with global config).
