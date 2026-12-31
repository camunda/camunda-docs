---
title: "Class: SubmissionTimeoutError"
sidebar_label: "SubmissionTimeoutError"
mdx:
  format: md
---

# Class: SubmissionTimeoutError

**`Experimental`**

Thrown when a Falcon create is not granted a submission credit within the
configured timeout. On Falcon, admission backpressure is expressed by the
server withholding submission credits, so treat this as "the server is
backpressured": back off, do not retry in a tight loop. The create was never
sent, so its outcome is not uncertain: retrying cannot create a duplicate.

Falcon (Nano) is experimental and for internal testing only. It may change or be removed in any release, without notice.

## Extends

- `Error`

## Constructors

### Constructor

```ts
new SubmissionTimeoutError(timeoutMs): SubmissionTimeoutError;
```

**`Experimental`**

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

**`Experimental`**
