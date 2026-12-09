---
id: csv
sidebar_label: CSV
title: CSV connector
description: Reads CSV files and converts JSON data into CSV format for further usage
---

import ConnectorTask from '../../../components/react-components/connector-task.md'

Read CSV files into JSON records, or write JSON data to CSV, from your BPMN process.

## About this connector

The CSV connector is an outbound connector that converts between CSV and JSON data. Use it to read a CSV file into an array of records for further processing in your process, or to write an array of records to a CSV, either as text or as a stored document.

This connector has no authentication settings and needs no external account.

## Create a CSV connector task

<ConnectorTask/>

## Configuration

The **Operation** dropdown selects what the connector does. The other inputs depend on the operation.

| Property  | Type     | Required | Description                                                             | Example      |
| :-------- | :------- | :------- | :---------------------------------------------------------------------- | :----------- |
| Operation | Dropdown | Yes      | The operation to run: [Read CSV](#read-csv) or [Write CSV](#write-csv). | **Read CSV** |

## Operations

### Read CSV

Reads a CSV from a text or a document and converts it into an array of JSON records.

#### Input parameters

| Property           | Type                                                    | Required | Description                                                                                                                                                                                                                                                              | Example                                        |
| :----------------- | :------------------------------------------------------ | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------- |
| Data               | Document or String                                      | Yes      | The CSV data as a document or text.                                                                                                                                                                                                                                      | [Example CSV](#example-csv-input)              |
| Delimiter          | String                                                  | No       | The delimiter used to separate each column. The default is `,`.                                                                                                                                                                                                          | `;`                                            |
| Skip Header Record | Boolean                                                 | No       | Whether to skip the first row (header) in the records. The default is `true`.                                                                                                                                                                                            | `true`                                         |
| Headers            | Array of strings                                        | No       | Used when no header is present or to override column names.                                                                                                                                                                                                              | `["name","cost","count"]`                      |
| Row Type           | Dropdown                                                | No       | Determines the structure of the result records: `Object` or `Array`. The default is `Object`.                                                                                                                                                                            | `Object`                                       |
| Record mapping     | [FEEL](/components/modeler/feel/what-is-feel.md) script | No       | The FEEL script is evaluated against every record. All data returned by this mapping script is part of the results. This can be useful for parsing string-based CSV data into different types like numbers. Returning `null` excludes the record from the final results. | [Example script](#example-with-record-mapping) |

#### Example CSV `Data` input {#example-csv-input}

```csv
product,quantity,price
Wireless Mouse,25,29.99
Office Chair,8,149.50
USB Cable,100,12.99
Monitor Stand,15,45.00
Desk Lamp,32,24.95
```

:::info
To pass the CSV `Data` as a FEEL string, end lines with `\r\n`. This is the default line separator when reading CSV files. For example:

```
="product,quantity,price\r\nWireless Mouse,25,29.99\r\nOffice Chair,8,149.50\r\nUSB Cable,100,12.99\r\nMonitor Stand,15,45.00\r\nDesk Lamp,32,24.95"
```

:::

#### Output

The connector returns the parsed records in a `records` array. The shape of each record depends on **Row Type**.

#### Example output for row type `Object`

```json
{
  "records": [
    { "product": "Wireless Mouse", "quantity": "25", "price": "29.99" },
    { "product": "Office Chair", "quantity": "8", "price": "149.50" },
    { "product": "USB Cable", "quantity": "100", "price": "12.99" },
    { "product": "Monitor Stand", "quantity": "15", "price": "45.00" },
    { "product": "Desk Lamp", "quantity": "32", "price": "24.95" }
  ]
}
```

Based on the `Object` [example](#example-output-for-row-type-object) above, you can access the CSV data in your result expression for further processing:

```
= {
  sum: sum(for r in records return number(r.quantity))
}
```

#### Example output for row type `Array`

```json
{
  "records": [
    ["Wireless Mouse", "25", "29.99"],
    ["Office Chair", "8", "149.50"],
    ["USB Cable", "100", "12.99"],
    ["Monitor Stand", "15", "45.00"],
    ["Desk Lamp", "32", "24.95"]
  ]
}
```

Based on the `Array` [example](#example-output-for-row-type-array) above, you can access the CSV data in your result expression for further processing:

```
= {
  sum: sum(for r in records return number(r[2]))
}
```

#### Example with record mapping

Based on the data of the `Object` [example](#example-output-for-row-type-object) above, you can use the following [FEEL](/components/modeler/feel/what-is-feel.md) script to extract only the `product` and the `price` converted to a number per record:

```
= {
  product: record.product,
  price: number(record.price)
}
```

Leading to the following output:

```
[
  {"product":"Wireless Mouse","price":29.99},
  {"product":"Office Chair","price":149.5},
  {"product":"USB Cable","price":12.99},
  {"product":"Monitor Stand","price":45},
  {"product":"Desk Lamp","price":24.95}
]
```

You can also use the record mapping as a filter to only include certain records in the final results:

```
= if number(record.price) >= 30 then {product: record.product, price: number(record.price)} else null
```

This will exclude all products with a price lower than 30 from the final results:

```
[
  {"product":"Office Chair","price":149.5},
  {"product":"Monitor Stand","price":45}
]
```

### Write CSV

Takes an array of JSON objects or arrays and creates a CSV from it. The result can either be stored as a document for further processing (for example, uploading) or returned as a string.

#### Input parameters

| Property           | Type             | Required | Description                                                                                                                                                                        | Example                   |
| :----------------- | :--------------- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------ |
| Data               | Array            | Yes      | The CSV data as an array of objects or arrays. See the [object-based](#example-for-an-object-based-data-input) and [array-based](#example-for-an-array-based-data-input) examples. | `=records`                |
| Create document    | Boolean          | No       | If `true`, the connector stores the CSV document in Camunda and returns a reference. If `false`, the CSV is returned as a string. The default is `false`.                          | `true`                    |
| Delimiter          | String           | No       | The delimiter used to separate each column. The default is `,`.                                                                                                                    | `;`                       |
| Skip Header Record | Boolean          | No       | Whether to skip writing the first row as a header. The default is `true`.                                                                                                          | `true`                    |
| Headers            | Array of strings | No       | Column names to write. Required when **Data** is an array of objects, and must match the property names of the objects.                                                            | `["name","cost","count"]` |

#### Output

The connector returns either a `content` string or a `document` reference, depending on the configuration. See the [string example](#example-output-for-a-csv-returned-as-a-string) and the [document example](#example-output-for-a-csv-stored-in-a-document).

#### Example for an object-based `Data` input

Every record for an object-based `Data` input contains all column names as their property (key) names. The values of the properties
will be written into the CSV.

```json
{
  "records": [
    { "product": "Wireless Mouse", "quantity": "25", "price": "29.99" },
    { "product": "Office Chair", "quantity": "8", "price": "149.50" },
    { "product": "USB Cable", "quantity": "100", "price": "12.99" },
    { "product": "Monitor Stand", "quantity": "15", "price": "45.00" },
    { "product": "Desk Lamp", "quantity": "32", "price": "24.95" }
  ]
}
```

:::info

`Headers` must be specified when using object-based arrays as the `Data` input
when writing a CSV. The `Headers` must match the property names of the objects. For the example above,
one would provide the following value for `Headers`:

```json
=["product", "quantity", "price"]
```

:::

#### Example for an array-based `Data` input

Every record for an array-based `Data` input contains all values in a single array per row.

```json
[
  ["Wireless Mouse", "25", "29.99"],
  ["Office Chair", "8", "149.50"],
  ["USB Cable", "100", "12.99"],
  ["Monitor Stand", "15", "45.00"],
  ["Desk Lamp", "32", "24.95"]
]
```

#### Example output for a CSV returned as a string

```json
{
  "content": "Wireless Mouse,25,29.99\r\nOffice Chair,8,149.50\r\nUSB Cable,100,12.99\r\nMonitor Stand,15,45.00\r\nDesk Lamp,32,24.95\r\n"
}
```

#### Example output for a CSV stored in a document

```json
{
  "document": {
    "storeId": "in-memory",
    "documentId": "8b54b413-b847-4650-b445-de963d5c506d",
    "contentHash": "ed0f7ad835669698a108a32b2a99e89e4f5aea84127fde68df4248b11197b0e5",
    "metadata": {
      "contentType": "text/csv",
      "size": 114,
      "fileName": "8b54b413-b847-4650-b445-de963d5c506d"
    },
    "camunda.document.type": "camunda"
  }
}
```

## Troubleshooting

To learn about general error handling in Camunda, see [BPMN errors and failing jobs](/components/connectors/use-connectors/index.md#bpmn-errors).

### Headers must be defined when reading object rows

When a read fails with `Headers must be defined when 'skipHeaderRecord' is true and row type is Object.`, **Row Type** is `Object`, **Skip Header Record** is `false`, and **Headers** is empty. The connector can't name the object properties without a header source. The message says `true`, but the check runs when **Skip Header Record** is `false`.

To fix it, set **Skip Header Record** to `true` so the first row of the CSV provides the column names, or enter **Headers**. Alternatively, set **Row Type** to `Array`.

### Headers must be defined when writing object records

When a write fails with `Headers must be defined when writing object-based (Map) records to CSV.`, **Data** contains objects and **Headers** is empty. The connector can't derive the column order from the objects.

To fix it, enter **Headers** that match the property names of the objects, for example `=["product", "quantity", "price"]`.
