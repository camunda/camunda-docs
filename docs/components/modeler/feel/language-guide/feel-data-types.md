---
id: feel-data-types
title: Data types
description: "This document outlines data types, including null, number, string, boolean, and more."
---

FEEL defines the following types:

### Null

Nothing, null, or nil (i.e. the value is not present).

- Java Type: `null`

```feel
null
```

### Number

A whole or floating point number. The number can be negative. You can use scientific notation, such as `1e3` for `1000`.

- not-a-number (NaN), positive/negative infinity are represented as `null`
- Java Type: `java.math.BigDecimal`

```feel
1

2.3

.4

-5
```

### String

A sequence of characters enclosed in double quotes `"`. The sequence can contain escaped characters starting with
`\` (e.g. `\'`, `\"`, `\\`, `\n`, `\r`, `\t`, Unicode like `\u269D` or `\U101EF`) and can span multiple lines.

- Java Type: `java.lang.String`

```feel
"valid"
```

### Boolean

A boolean value. It is either true or false.

- Java Type: `java.lang.Boolean`

```feel
true

false
```

### Date

A date value without a time component.

- Format: `yyyy-MM-dd`.
- Java Type: `java.time.LocalDate`

```feel
date("2017-03-10")

@"2017-03-10"
```

### Time

A local or zoned time. The time can have an optional timezone offset. The usage of a time zone ID is deprecated because
it can lead to ambiguous results without a date component.

- Format: `HH:mm:ss` / `HH:mm:ss+/-HH:mm`
- Java Type: `java.time.LocalTime` / `java.time.OffsetTime`

```feel
time("11:45:30")
time("13:30")
time("11:45:30+02:00")

@"11:45:30"
@"13:30"
@"11:45:30+02:00"
```

### Date-time

A date with a local or zoned time component. The time can have an offset or time zone ID.

- Formats:
  - `yyyy-MM-dd'T'HH:mm:ss`
  - `yyyy-MM-dd'T'HH:mm:ssZ`
  - `yyyy-MM-dd'T'HH:mm:ss+/-HH:mm`
  - `yyyy-MM-dd'T'HH:mm:ss@ZoneId`
  - `yyyy-MM-dd'T'HH:mm:ss+/-HH:mm[ZoneId]`
- Java Type: `java.time.LocalDateTime` / `java.time.DateTime`

```feel
date and time("2015-09-18T10:31:10")
date and time("2015-09-18T10:31:10Z")
date and time("2015-09-18T10:31:10+01:00")
date and time("2015-09-18T10:31:10@Europe/Paris")
date and time("2015-09-18T10:31:10+02:00[Europe/Paris]")

@"2015-09-18T10:31:10"
@"2015-09-18T10:31:10Z"
@"2015-09-18T10:31:10+01:00"
@"2015-09-18T10:31:10@Europe/Paris"
@"2015-09-18T10:31:10+02:00[Europe/Paris]"
```

### Days-time-duration

A duration based on seconds. It can contain days, hours, minutes, and seconds.

- Format: `PxDTxHxMxS`
- Java Type: `java.time.Duration`

```feel
duration("P4D")
duration("PT2H")
duration("PT30M")
duration("P1DT6H")

@"P4D"
@"PT2H"
@"PT30M"
@"P1DT6H"
```

### Years-months-duration

A duration based on the calendar. It can contain years and months.

- Format: `PxYxM`
- Java Type: `java.time.Period`

```feel
duration("P2Y")
duration("P6M")
duration("P1Y6M")

@"P2Y"
@"P6M"
@"P1Y6M"
```

### List

A list of elements. The elements can be of any type. The list can be empty.

- Java Type: `java.util.List`

```feel
[]
[1,2,3]
["a","b"]

[["list"], "of", [["lists"]]]
```

### Context

A list of entries. Each entry has a key and a value. The key is either a name or a string. The value
can be any type. The context can be empty.

- Java Type: `java.util.Map`

```feel
{}

{a:1}
{b: 2, c: "valid"}
{nested: {d: 3}}

{"a": 1}
{"b": 2, "c": "valid"}
```
