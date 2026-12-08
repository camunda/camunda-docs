---
title: "Class: Secret"
sidebar_label: "Secret"
mdx:
  format: md
---

# Class: Secret

## Constructors

### Constructor

```ts
new Secret(value): Secret;
```

#### Parameters

##### value

`string`

#### Returns

`Secret`

## Methods

### \[toPrimitive\]()

```ts
[toPrimitive](): string;
```

#### Returns

`string`

---

### reveal()

```ts
reveal(): string;
```

Return the credential. Call this only at the point the credential is sent.

#### Returns

`string`

---

### toJSON()

```ts
toJSON(): string;
```

#### Returns

`string`

---

### toString()

```ts
toString(): string;
```

#### Returns

`string`

---

### isSecret()

```ts
static isSecret(value): value is SecretLike;
```

True for this SDK's `Secret` and for any structurally compatible secret holder.

#### Parameters

##### value

`unknown`

#### Returns

`value is SecretLike`
