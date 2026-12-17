---
title: "Class: FalconUnavailableError"
sidebar_label: "FalconUnavailableError"
mdx:
  format: md
---

# Class: FalconUnavailableError

Thrown when the Falcon transport is selected but no WebSocket implementation
is available: the runtime has no global `WebSocket` (Node.js < 22) and the
optional peer dependency `ws` is not installed.

## Extends

- `Error`

## Constructors

### Constructor

```ts
new FalconUnavailableError(reason): FalconUnavailableError;
```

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
