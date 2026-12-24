---
title: "Class: MalformedFrameError"
sidebar_label: "MalformedFrameError"
mdx:
  format: md
---

# Class: MalformedFrameError

**`Experimental`**

Thrown when the gateway sends a Falcon frame that omits a field the protocol
requires (a `commandResult` with no `status`, an `instanceCompleted` with no
`processInstanceKey`). Such a frame signals an engine or protocol fault, so it
is surfaced instead of being defaulted to a benign-looking value.

Falcon (Nano) is experimental and for internal testing only. It may change or be removed in any release, without notice.

## Extends

- `Error`

## Constructors

### Constructor

```ts
new MalformedFrameError(
   frameType,
   detail,
   frame
): MalformedFrameError;
```

**`Experimental`**

#### Parameters

##### frameType

`string`

##### detail

`string`

##### frame

`unknown`

#### Returns

`MalformedFrameError`

#### Overrides

`Error.constructor`

## Properties

### detail

```ts
readonly detail: string;
```

**`Experimental`**

---

### frame

```ts
readonly frame: unknown;
```

**`Experimental`**

---

### frameType

```ts
readonly frameType: string;
```

**`Experimental`**
