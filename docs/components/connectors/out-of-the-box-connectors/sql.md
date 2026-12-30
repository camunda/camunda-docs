---
id: sql
title: SQL connector
sidebar_label: SQL
description: "Run SQL statements against MariaDB, Microsoft SQL Server, MySQL, Oracle, and PostgreSQL databases from your BPMN process."
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Run SQL statements against MariaDB, Microsoft SQL Server, MySQL, Oracle, and PostgreSQL databases from your BPMN process.

## About this connector

The SQL connector is an outbound connector that executes a single SQL statement through a Java Database Connectivity (JDBC) connection. Use it to read rows with `SELECT`, change data with `INSERT`, `UPDATE`, and `DELETE`, or create tables and databases.

The connector supports the following databases:

- MariaDB
- Microsoft SQL Server
- MySQL
- Oracle (requires an additional JDBC driver, see [Database](#database))
- PostgreSQL

## Prerequisites

To use the SQL connector, you need a running SQL database instance that the connector runtime can reach, and the database credentials.

:::note
Use secrets to avoid exposing your database credentials as plain text. Refer to [manage secrets](/components/saas/clusters/manage-secrets.md) to learn more.
:::

<OutboundConnectorBasics />

## Configuration

### Database

Select the database type in **Select a database**.

| Property          | Type     | Required                                         | Description                                                                                                  | Example      |
| :---------------- | :------- | :----------------------------------------------- | :----------------------------------------------------------------------------------------------------------- | :----------- |
| Select a database | Dropdown | Yes, if no **Connection credential** is selected | The database to connect to: **MariaDB**, **Microsoft SQL Server**, **MySQL**, **PostgreSQL**, or **Oracle**. | `PostgreSQL` |

:::note
Camunda cannot distribute the Oracle JDBC driver because of licensing restrictions. To connect to an Oracle database, download the JDBC driver from [Oracle](https://www.oracle.com/database/technologies/appdev/jdbc-downloads.html) and run the connector in [hybrid mode](/components/connectors/use-connectors-in-hybrid-mode.md). When you build a custom Docker image, copy the driver into the image, for example by adding `COPY ojdbc17.jar /opt/custom/` to your Dockerfile. This puts the driver on the classpath when the connector runtime starts.
:::

### Connection

The connector supports two connection types, which you select in **Connection type**:

- [URI](#uri-connection): Connect with a URI, similar to a connection string.
- [Detailed](#detailed-connection): Connect with the host, port, database name, username, and password.

Instead of entering connection details in the task, you can select a reusable connection credential. In Camunda 8.10 and later, the **Connection credential** property is available in the **Connection** section. When you select a credential, the **Select a database**, **Connection type**, and all other connection properties are hidden, and the credential supplies the database, host, port, database name, username, and password. Leave **Connection credential** empty to configure the connection in the task.

| Property              | Type          | Required | Description                                                                                                                                            |
| :-------------------- | :------------ | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Connection credential | Configuration | No       | A reusable JDBC connection credential. Available from 8.10. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |
| Connection type       | Dropdown      | Yes      | How you provide the connection details: **URI** or **Detailed**. Shown when no **Connection credential** is selected.                                  |

#### URI connection

If you select the **URI** connection type, provide the following properties:

| Property   | Type   | Required | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Example                                                                 |
| :--------- | :----- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| URI        | String | Yes      | The URI connection string for your database. It must start with `jdbc:` or contain a secret reference. The format depends on the selected database. See the official documentation for [MariaDB](https://mariadb.com/kb/en/about-mariadb-connector-j/#connection-strings), [PostgreSQL](https://jdbc.postgresql.org/documentation/use/#connecting-to-the-database), [MySQL](https://dev.mysql.com/doc/connector-j/en/connector-j-reference-jdbc-url-format.html), and [Microsoft SQL Server](https://learn.microsoft.com/en-us/sql/connect/jdbc/building-the-connection-url?view=sql-server-ver16).                                                                                                                                  | `jdbc:mysql://mysqlHost:3306/mydatabase?someOption=someValue`           |
| Properties | String | No       | A [FEEL](/components/modeler/feel/what-is-feel.md) expression that returns a [context](/components/modeler/feel/language-guide/feel-data-types.md#context) of additional connection properties, such as `user` and `password`. The connector appends them to the URI. See the official documentation for [MariaDB](https://mariadb.com/kb/en/about-mariadb-connector-j/#optional-url-parameters), [PostgreSQL](https://jdbc.postgresql.org/documentation/use/#connection-parameters), [MySQL](https://dev.mysql.com/doc/connector-j/en/connector-j-reference-configuration-properties.html), and [Microsoft SQL Server](https://learn.microsoft.com/en-us/sql/connect/jdbc/setting-the-connection-properties?view=sql-server-ver16). | `={useSSL:false, requireSSL:false, user: "john", password:"securePwd"}` |

#### Detailed connection

If you select the **Detailed** connection type, provide the following properties:

| Property      | Type   | Required | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Example                             |
| :------------ | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------- |
| Host          | String | Yes      | The host name or IP address of your database.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `localhost`                         |
| Port          | String | Yes      | The port of your database.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `3306`                              |
| Username      | String | No       | The username to connect to your database.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `myuser`                            |
| Password      | String | No       | The password to connect to your database. Use a secret.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `{{secrets.MY_PASSWORD}}`           |
| Database name | String | No       | The name of your database.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `mydatabase`                        |
| Properties    | String | No       | A [FEEL](/components/modeler/feel/what-is-feel.md) expression that returns a [context](/components/modeler/feel/language-guide/feel-data-types.md#context) of additional connection properties. See the official documentation for [MariaDB](https://mariadb.com/kb/en/about-mariadb-connector-j/#optional-url-parameters), [PostgreSQL](https://jdbc.postgresql.org/documentation/use/#connection-parameters), [MySQL](https://dev.mysql.com/doc/connector-j/en/connector-j-reference-configuration-properties.html), and [Microsoft SQL Server](https://learn.microsoft.com/en-us/sql/connect/jdbc/setting-the-connection-properties?view=sql-server-ver16). | `={useSSL:false, requireSSL:false}` |

## Operations

### Execute a SQL statement

Runs one SQL statement against the configured database. The connector supports `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `CREATE TABLE`, and `CREATE DATABASE` statements.

:::warning
Make sure your query is safe and doesn't expose your database to SQL injection attacks. Use [variables](#variables) instead of concatenating values into the query.
:::

#### Input parameters

| Property             | Type    | Required                 | Description                                                                                                                                                                                                                                                                                                  | Example                                      |
| :------------------- | :------ | :----------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------- |
| Return results       | Boolean | Yes (default is `false`) | Select this checkbox if the statement returns rows, for example a `SELECT` or any statement with a `RETURNING` clause. It changes the [output](#output). Leave it cleared for statements that only modify data.                                                                                              | `true`                                       |
| SQL Query to execute | String  | Yes                      | The SQL statement to run. Use named, positional, or list parameters for values. See [variables](#variables).                                                                                                                                                                                                 | `SELECT * FROM mytable WHERE field = :field` |
| SQL Query variables  | String  | No                       | A [FEEL](/components/modeler/feel/what-is-feel.md) expression that returns a [list](/components/modeler/feel/language-guide/feel-data-types.md#list) or [context](/components/modeler/feel/language-guide/feel-data-types.md#context) with the values for the query parameters. See [variables](#variables). | `={field: "theFieldValue"}`, `=[24]`         |

#### Variables

Provide variables as a list or a context. The connector supports three ways to use variables in your query:

| Type                  | Query example                                                                                                                                   | Variables example                                                                          |
| :-------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| Named parameters      | `SELECT * FROM mytable WHERE field = :field`<br/><br/>`INSERT INTO Employee (id, name, age, department) VALUES (:id, :name, :age, :department)` | `={field: "theFieldValue"}`<br/><br/>`={id: 1, name: "John", age: 34, department: "Dept"}` |
| Positional parameters | `SELECT * FROM mytable WHERE field = ?`<br/><br/>`INSERT INTO Employee (id, name, age, department) VALUES (?, ?, ?, ?)`                         | `=["theFieldValue"]`<br/><br/>`=[1, "John", 34, "Dept"]`                                   |
| List parameters       | `SELECT * FROM mytable WHERE field IN (<listField>)`                                                                                            | `={listField: ["val1", "val2"]}`                                                           |

#### Output

The response depends on **Return results**.

When **Return results** is cleared, the response is an object with a `modifiedRows` property, the number of modified rows. This applies to `INSERT`, `UPDATE`, and `DELETE`. `CREATE TABLE` returns `0`, and `CREATE DATABASE` returns `0` except on MySQL and MariaDB, where it returns `1`.

```json
{
  "modifiedRows": 1
}
```

When **Return results** is selected, the response is an object with a `resultSet` property, a list with one object per row, keyed by column name. For example, `SELECT * FROM mytable`, where `mytable` has the columns `name` and `age`, returns:

```json
{
  "resultSet": [
    {
      "name": "John Doe",
      "age": 29
    },
    {
      "name": "Jane Doe",
      "age": 27
    }
  ]
}
```

To map the name of the first row to a process variable, set the **Result expression** to the following FEEL expression. FEEL lists start at index 1.

```feel
={firstName: response.resultSet[1].name}
```

<ErrorHandling />

## Troubleshooting

### Cannot create the database connection

The task fails with `Cannot create the Database connection: <driver message>`. The JDBC driver couldn't open the connection, for example because of a wrong host, port, or credentials, or because the database is unreachable from the connector runtime. Check the connection properties and the network access, then fix the cause described in the driver message.

### Cannot find the JDBC driver class

The task fails with `Cannot find class: oracle.jdbc.OracleDriver`. You selected **Oracle**, but the Oracle JDBC driver isn't on the classpath of the connector runtime. Add the driver as described in [Database](#database).

### Error while executing the query

The task fails with `Error while executing the query [<query>]: <driver message>`. The database rejected the statement, for example because of a syntax error, a missing table, or a constraint violation. Fix the query or the data according to the driver message.
