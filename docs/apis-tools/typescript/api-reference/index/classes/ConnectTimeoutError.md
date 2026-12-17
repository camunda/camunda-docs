---
title: "Class: ConnectTimeoutError"
sidebar_label: "ConnectTimeoutError"
mdx:
  format: md
---

# Class: ConnectTimeoutError

Thrown when a WebSocket opens but the gateway does not complete the Falcon
handshake (no `welcome` frame) within `CAMUNDA_FALCON_CONNECT_TIMEOUT_MS`, e.g.
because a proxy blackholes the upgrade or the gateway is busy. With
`CAMUNDA_WORKER_TRANSPORT=falcon` the connect is retried with backoff; with `auto`
the worker falls back to REST while Falcon is re-probed in the background.

## Extends

- `Error`

## Constructors

### Constructor

```ts
new ConnectTimeoutError(timeoutMs): ConnectTimeoutError;
```

#### Parameters

##### timeoutMs

`number`

#### Returns

`ConnectTimeoutError`

#### Overrides

`Error.constructor`

## Properties

### timeoutMs

```ts
readonly timeoutMs: number;
```
