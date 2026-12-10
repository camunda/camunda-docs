---
title: "Class: SubmissionTimeoutError"
sidebar_label: "SubmissionTimeoutError"
mdx:
  format: md
---

# Class: SubmissionTimeoutError

Thrown when a Falcon create is not granted a submission credit within the
configured timeout. On Falcon, admission backpressure is expressed by the
server withholding submission credits, so treat this as "the server is
backpressured": back off, do not retry in a tight loop. The create was never
sent, so its outcome is not uncertain: retrying cannot create a duplicate.

## Extends

- `Error`

## Constructors

### Constructor

```ts
new SubmissionTimeoutError(timeoutMs): SubmissionTimeoutError;
```

#### Parameters

##### timeoutMs

`number`

#### Returns

`SubmissionTimeoutError`

#### Overrides

`Error.constructor`

## Properties

### timeoutMs

```ts
readonly timeoutMs: number;
```
