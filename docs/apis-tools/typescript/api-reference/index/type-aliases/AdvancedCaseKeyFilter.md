---
title: "Type Alias: AdvancedCaseKeyFilter"
sidebar_label: "AdvancedCaseKeyFilter"
mdx:
  format: md
---

# Type Alias: AdvancedCaseKeyFilter

```ts
type AdvancedCaseKeyFilter = object;
```

Advanced filter

Advanced CaseKey filter.

## Properties

### $eq?

```ts
$eq?: CaseKey;
```

Checks for equality with the provided value.

---

### $exists?

```ts
$exists?: boolean;
```

Checks if the current property exists.

---

### $in?

```ts
$in?: CaseKey[];
```

Checks if the property matches any of the provided values.

---

### $neq?

```ts
$neq?: CaseKey;
```

Checks for inequality with the provided value.

---

### $notIn?

```ts
$notIn?: CaseKey[];
```

Checks if the property matches none of the provided values.
