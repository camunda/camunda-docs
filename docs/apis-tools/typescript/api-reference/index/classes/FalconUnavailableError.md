---
title: "Class: FalconUnavailableError"
sidebar_label: "FalconUnavailableError"
mdx:
  format: md
---

# Class: FalconUnavailableError

**`Experimental`**

Thrown when the Falcon transport is selected but no WebSocket implementation
is available: the runtime has no global `WebSocket` (Node.js < 22) and the
optional peer dependency `ws` is not installed.

Falcon (Nano) is experimental and for internal testing only. It may change or be removed in any release, without notice.

## Extends

- `Error`

## Constructors

### Constructor

```ts
new FalconUnavailableError(reason): FalconUnavailableError;
```

**`Experimental`**

#### Parameters

##### reason

`string`

#### Returns

`FalconUnavailableError`

#### Overrides

`Error.constructor`

## Properties

### reason

```ts
readonly reason: string;
```

**`Experimental`**
