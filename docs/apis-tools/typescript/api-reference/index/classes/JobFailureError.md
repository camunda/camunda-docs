---
title: "Class: JobFailureError"
sidebar_label: "JobFailureError"
mdx:
  format: md
---

# Class: JobFailureError

Throw this from a job handler to fail the job with specific options — `retries`,
`retryBackOff`, `variables` — instead of the default automatic failure (error message
and `retries - 1`). Works with `JobWorker` and `ThreadedJobWorker`.

## Example

```ts
throw new JobFailureError("Service unavailable", {
  retryBackOff: 5_000,
  variables: { lastError: "unavailable" },
});
```

## Extends

- `Error`

## Constructors

### Constructor

```ts
new JobFailureError(message, options?): JobFailureError;
```

#### Parameters

##### message

`string`

##### options?

[`JobFailureOptions`](../type-aliases/JobFailureOptions.md) = `{}`

#### Returns

`JobFailureError`

#### Overrides

`Error.constructor`

## Properties

### options

```ts
readonly options: JobFailureOptions;
```

The failure options sent with the failJob command.
