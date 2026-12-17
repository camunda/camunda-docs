---
title: "Interface: HttpPermit"
sidebar_label: "HttpPermit"
mdx:
  format: md
---

# Interface: HttpPermit

Token returned by BackpressureManager.acquire. Hand it back to
BackpressureManager.release. Only a counted permit from the current
generation decrements occupancy: an Unlimited-era acquire, a refused
acquire, or a token from before a return to Unlimited is a no-op. Release
consumes the token (`counted` is cleared), so releasing the same object
twice is also a no-op.

Matches SPARK `Http_Permit` (camunda/orchestration-cluster-api-ada#7).

## Properties

### counted

```ts
counted: boolean;
```

---

### generation

```ts
generation: number;
```

---

### overflow?

```ts
overflow?: boolean;
```

Set on a permit granted while Unlimited after the kernel's slot range was exhausted.
The manager tracks these itself so their occupancy survives a switch to Capped.
