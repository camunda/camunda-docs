---
id: decision-table-input
title: Input
description: Specify the inputs of decision tables.
---

![Input](assets/decision-table/input.png)

A decision table can have one or more inputs, also called input clauses. An input clause defines the id, label,
expression and type of a decision table input.

An input can be edited by double-clicking on the respective colum header in the decision table.

An input clause is represented by an `input` element inside a `decisionTable`
XML element.

```xml

<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/" id="definitions" name="definitions"
             namespace="http://camunda.org/schema/1.0/dmn">
    <decision id="dish" name="Dish">
        <decisionTable id="decisionTable">
            <input id="input1" label="Season">
                <inputExpression id="inputExpression1" typeRef="string">
                    <text>season</text>
                </inputExpression>
            </input>
            <!-- ... -->
        </decisionTable>
    </decision>
</definitions>
```

## Input ID

The input ID is a unique identifier of the decision table input. It is used by Camunda to reference the
input clause. Therefore, it is required. It is set as the `id` attribute of the `input` XML element.

```xml

<input id="input1" label="Season">
    <inputExpression id="inputExpression1" typeRef="string">
        <text>season</text>
    </inputExpression>
</input>
```

## Input label

![Input Label](assets/decision-table/input-label.png)

An input label is a short description of the input. It is set on the `input`
XML element in the `label` attribute. Note that the label is not required but recommended, since it helps to understand
the decision.

```xml

<input id="input1" label="Season">
    <inputExpression id="inputExpression1" typeRef="string">
        <text>season</text>
    </inputExpression>
</input>
```

## Input expression

![Input Expression](assets/decision-table/input-expression.png)

An input expression specifies how the value of the input clause is generated. It is usually simple and references a
variable which is available during the evaluation.

The expression language of the input expression
is [FEEL](/components/modeler/feel/language-guide/feel-expressions-introduction.md).

The expression is set inside a `text` element that is a child of the
`inputExpression` XML element.

```xml

<input id="input1" label="Season">
    <inputExpression id="inputExpression1" typeRef="string">
        <text>season</text>
    </inputExpression>
</input>
```

## Input type definition

![Input Type Definition](assets/decision-table/input-type-definition.png)

The type of the input clause can be specified by the `typeRef` attribute on the
`inputExpression` XML element.

After the input expression is evaluated, it checks if the result converts to the specified type. The type should be one
of the supported [data types](dmn-data-types.md).

```xml

<input id="input1" label="Season">
    <inputExpression id="inputExpression1" typeRef="string">
        <text>season</text>
    </inputExpression>
</input>
```

Note that the type is not required but recommended, since it helps to understand the possible input values and provides
a type safety to be aware of unexpected input values.

## Number of inputs and performance

The number of inputs in a decision table can affect evaluation time, but the effect depends on your Camunda version, your rules, and your environment.

:::note
This section is general guidance only. It is based on a small synthetic benchmark, not on your decision tables. The numbers are illustrative, not guarantees or limits, and your results will differ. Profile your own use case, including your decision tables, FEEL expressions, hardware, and load, on your own installation.
:::

For most decision tables, the number of inputs is a readability and maintainability concern rather than a performance concern. Keep the number of inputs modest so the table stays easy to read, regardless of your Camunda version.

### Illustrative benchmark results

The following results come from one run per version with these settings:

- A single broker running in Docker with four vCPUs and H2 as secondary storage.
- Decision evaluation through the REST API with a sequential client.
- Synthetic decision tables with 20 rules, where every input is a FEEL integer comparison.
- Hit policies `FIRST` and `UNIQUE`.
- A payload that matches no rule, so the engine evaluates every rule.

The table shows the median evaluation request time. Each value includes about 3-5 ms of REST round-trip overhead, which dominates for small tables.

| Number of inputs | 8.9.31 (ms) | 8.10.13 (ms) |
| ---------------- | ----------- | ------------ |
| 10               | 3.9         | 4.3          |
| 20               | 6.0         | 4.5          |
| 50               | 12          | 4.2          |
| 100              | 31          | 5.1          |
| 200              | 93          | 4.9          |
| 500              | 670         | 11           |
| 1000             | 3,400       | 15           |

In this benchmark:

- On 8.9.31, evaluation time stayed flat up to about 10-20 inputs, then grew roughly with the square of the number of inputs. The increase was steady, without a sharp threshold.
- On 8.9.31, the cost grew with both the number of rules and the number of inputs. A table with many inputs was much slower than a table with the same number of cells and few inputs. For example, a table with 20,000 cells took about 3.3 seconds with 1000 inputs and 20 rules, and about 92 ms with 20 inputs and 1000 rules.
- On 8.10.13, evaluation time stayed close to the REST overhead (about 4-5 ms) up to about 200 inputs. Beyond that, it grew by roughly 10 microseconds per additional input, reaching about 15 ms at 1000 inputs, and was much less sensitive to the number of rules.

### Recommendations

- Keep the number of inputs modest for readability, even when evaluation time is not a concern.
- If your tables have hundreds of inputs and evaluation time matters, review whether the table can be simplified. Consider splitting it into several smaller decisions that depend on each other in a [decision requirements graph](decision-requirements-graph.md#required-decisions).
- Measure evaluation time with your own decision tables on the Camunda version you run, and repeat the measurement after you upgrade.

Large tables also increase the size of the deployment request. The [REST API](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md) has a default maximum request size of 4MB, which corresponded to roughly 60,000 cells for the synthetic tables in this benchmark.
