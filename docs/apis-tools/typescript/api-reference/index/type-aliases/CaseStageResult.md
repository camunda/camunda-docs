---
title: "Type Alias: CaseStageResult"
sidebar_label: "CaseStageResult"
mdx:
  format: md
---

# Type Alias: CaseStageResult

```ts
type CaseStageResult = object;
```

A stage of a case.

## Properties

### alternative

```ts
alternative: boolean;
```

Whether the stage is marked as alternative, that is, off the main path of the case.

---

### elementId

```ts
elementId: ElementId;
```

The BPMN element id of the stage.

---

### name

```ts
name: string;
```

The name of the stage, or an empty string if it has none.

---

### nextStageIds

```ts
nextStageIds: ElementId[];
```

The element ids of the stages the case can enter directly after this stage.

---

### start

```ts
start: boolean;
```

Whether the case can start with this stage.

---

### state

```ts
state: CaseStageStateEnum;
```

The state of the stage.
