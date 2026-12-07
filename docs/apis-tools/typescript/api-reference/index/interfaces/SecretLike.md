---
title: "Interface: SecretLike"
sidebar_label: "SecretLike"
mdx:
  format: md
---

# Interface: SecretLike

Structural shape of a secret holder. Accepting this (rather than only this module's
class) lets a `Secret` created by another package — e.g. `@camunda8/sdk` — be handed
over without ever being turned into a plain string in between.

## Methods

### reveal()

```ts
reveal(): string;
```

#### Returns

`string`
