---
id: feel-numeric-expressions
title: Numeric expressions
description: "This document outlines numeric expressions and examples."
---

### Literal

Creates a new numeric value. Leading zeros are valid.

```feel
1

0.5
.5

-2

01

-0002
```

To use scientific notation, append `e` or `E` and an integer exponent to the number without spaces. The exponent can include a `+` or `-` sign.

```feel
1.23e4
// 12300

1.23E-4
// 0.000123
```

### Addition

Adds a value to another value.

```feel
2 + 3
// 5
```

### Subtraction

Subtracts a value from another value.

```feel
5 - 3
// 2
```

### Multiplication

Multiplies a value by another value.

```feel
5 * 3
// 15
```

### Division

Divides a value by another value.

```feel
6 / 2
// 3
```

### Exponentiation

Raises a value to the power of another value.

```feel
2 ** 3
// 8
```
