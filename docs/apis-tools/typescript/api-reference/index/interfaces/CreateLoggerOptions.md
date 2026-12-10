---
title: "Interface: CreateLoggerOptions"
sidebar_label: "CreateLoggerOptions"
mdx:
  format: md
---

# Interface: CreateLoggerOptions

## Properties

### level?

```ts
level?: LogLevel;
```

---

### redactor?

```ts
redactor?: () => ((text) => string) | undefined;
```

Redactor applied to every log argument (deeply, including error cause chains) before it
reaches the transport or the console. Read per event so credential changes apply.

#### Returns

((`text`) => `string`) \| `undefined`

---

### scope?

```ts
scope?: string;
```

---

### transport?

```ts
transport?: LogTransport;
```
