---
id: databricks
title: Databricks connector
sidebar_label: Databricks
description: Run SQL statements, control warehouses, trigger jobs, invoke Model Serving endpoints, and query Vector Search indexes on Databricks from your BPMN process.
---

import OutboundConnectorBasics from '../../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../../components/react-components/\_connector-error-handling.md'

Call the Databricks REST API from your BPMN process to run SQL statements, control SQL warehouses, trigger jobs, invoke Model Serving endpoints, and query Vector Search indexes.

## About this connector

The **Databricks connector** calls the [Databricks REST API](https://docs.databricks.com/api/workspace/introduction) for SQL Statement Execution, SQL Warehouses, Jobs, Model Serving, and Vector Search. For example, use it to run a SQL query against a warehouse, start a Databricks job and wait for it to finish, or send a prompt to a hosted large language model (LLM).

This connector reuses the base implementation of the [REST connector](../../protocol/rest.md) by providing a compatible element template. There is no additional runtime to deploy.

To see the connector in a complete scenario, see [Trigger a process from Databricks with a webhook](./databricks-ai-fraud-detection.md).

## Prerequisites

To use the **Databricks connector**, you need:

- A Camunda 8.9 or later cluster.
- A Databricks workspace with, depending on the operation, a SQL warehouse, job, Model Serving endpoint, or Vector Search index to target.
- Credentials to authenticate against your workspace. See [authentication](#authentication).

<OutboundConnectorBasics />

## Configuration

Configure the workspace, authentication, and advanced settings once for the task. Then select an API and operation, and fill in the [operation input parameters](#operations).

### API and operation

| Property       | Type     | Required | Description                                                                                                 | Example                 |
| -------------- | -------- | -------- | ----------------------------------------------------------------------------------------------------------- | ----------------------- |
| Databricks API | Dropdown | Yes      | The Databricks API to call: SQL Statement Execution, SQL Warehouses, Jobs, Model Serving, or Vector Search. | SQL Statement Execution |
| Operation      | Dropdown | Yes      | The operation to run. The options depend on the selected **Databricks API**. See [operations](#operations). |                         |

### Workspace

| Property      | Type   | Required | Description                                                                                                                                  | Example |
| ------------- | ------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Workspace URL | String | Yes      | Base URL of the Databricks workspace. Do not include a path, because the operation-specific path is appended. A trailing slash is tolerated. |         |

### Authentication

| Property              | Type     | Required    | Description                                                                                                                                | Example                                |
| --------------------- | -------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| Type                  | Dropdown | Yes         | **OAuth M2M (service principal)** is recommended for production. **Personal access token (testing only)** is intended for testing.         | OAuth M2M (service principal)          |
| Client ID             | String   | Conditional | Application ID of the Databricks service principal. Required for OAuth M2M.                                                                |                                        |
| Client secret         | String   | Conditional | OAuth secret of the service principal. Required for OAuth M2M. Reference it as a connector secret rather than entering the value directly. | `{{secrets.DATABRICKS_CLIENT_SECRET}}` |
| Personal access token | String   | Conditional | Required for **Personal access token (testing only)**. Use it for testing only, and use OAuth M2M in production.                           | `{{secrets.DATABRICKS_TOKEN}}`         |

With OAuth M2M, the connector sends the client credentials as a Basic authentication header to `https://<workspace>/oidc/v1/token` with `scope=all-apis`. Access tokens are valid for one hour. The OAuth token endpoint is derived from the workspace URL, so you don't need to configure it separately.

Use secrets to store credentials so you don't expose sensitive information directly from the process. See [managing secrets](/components/saas/clusters/manage-secrets.md) to learn more.

In Camunda 8.11 and later, you can select a reusable credential in the **Authentication credential** field instead of entering the workspace URL and the authentication details on each element. When you select a credential, the **Workspace URL** field and the authentication fields are hidden, and the credential supplies them. Leave the field empty to configure authentication manually.

A Databricks credential can hold OAuth M2M client credentials or a personal access token.

For more information, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials) and [credentials](/components/hub/organization/credentials/index.md).

### Advanced

| Property                | Type   | Required | Description                                                                                                                                                                                                                  | Example |
| ----------------------- | ------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Additional HTTP headers | Text   | No       | Extra headers to send with the request. The `User-Agent` header required for Databricks partner attribution is set by the template and cannot be overridden. See [partner telemetry](#partner-telemetry).                    |         |
| Read timeout in seconds | Number | Yes      | Maximum time to wait for the response. Must exceed the SQL **Wait timeout**. Model Serving allows up to 597 seconds of model execution per request, so raise this value for slow inference. Use `0` for an infinite timeout. | `60`    |
| Retries                 | String | No       | Number of retries for a failed request. Defaults to `0` because several operations are non-idempotent. See [avoid duplicate writes on retry](#avoid-duplicate-writes-on-retry).                                              | `0`     |
| Retry backoff           | String | No       | ISO 8601 duration to wait between retries.                                                                                                                                                                                   | `PT30S` |
| Job timeout             | String | No       | Time after which Zeebe considers the job timed out. Must exceed **Read timeout in seconds**. See [raise the job timeout for slow calls](#raise-the-job-timeout-for-slow-calls).                                              |         |

#### Avoid duplicate writes on retry

**Execute statement** and **Run job now** are non-idempotent, so the **Retries** field defaults to `0`. A retry would otherwise resend the identical request. The SQL Statement Execution API has no idempotency key, so keep **Retries** at `0` for **Execute statement**.

**Run job now** accepts an idempotency token. Set **Idempotency token** to a value that remains stable for each process instance. Databricks then returns the existing run instead of starting a new one.

You can safely increase **Retries** for read-only operations, such as **Get run**, **Get warehouse**, or **Get statement status and result**.

#### Raise the job timeout for slow calls

Model Serving allows up to 597 seconds of model execution, well beyond SQL's own **Wait timeout**, which is capped at 50 seconds.

If **Job timeout** stays at its default while you increase **Read timeout in seconds** for a slow Model Serving call, Zeebe can time out the job and reactivate it on another worker while the first HTTP request is still in flight. This can result in a duplicate non-idempotent call that **Retries** = `0` does not prevent, because the retry happens outside the connector. Increase both settings together.

## Operations

In the **Databricks API** dropdown, select the API you want to call. In the **Operation** dropdown, select one of the operations supported for that API. The endpoint path, HTTP method, and query parameters are derived from this choice, and the element template shows only the fields the selected operation needs.

| API                     | Operation                         | Request                                                                  |
| ----------------------- | --------------------------------- | ------------------------------------------------------------------------ |
| SQL Statement Execution | Execute statement                 | `POST /api/2.0/sql/statements`                                           |
| SQL Statement Execution | Get statement status and result   | `GET /api/2.0/sql/statements/{statement_id}`                             |
| SQL Statement Execution | Get result chunk                  | `GET /api/2.0/sql/statements/{statement_id}/result/chunks/{chunk_index}` |
| SQL Statement Execution | Cancel statement                  | `POST /api/2.0/sql/statements/{statement_id}/cancel`                     |
| SQL Warehouses          | Get warehouse                     | `GET /api/2.0/sql/warehouses/{id}`                                       |
| SQL Warehouses          | Start warehouse                   | `POST /api/2.0/sql/warehouses/{id}/start`                                |
| SQL Warehouses          | Stop warehouse                    | `POST /api/2.0/sql/warehouses/{id}/stop`                                 |
| Jobs                    | Run job now                       | `POST /api/2.2/jobs/run-now`                                             |
| Jobs                    | Get run                           | `GET /api/2.2/jobs/runs/get`                                             |
| Jobs                    | Get run output                    | `GET /api/2.2/jobs/runs/get-output`                                      |
| Jobs                    | Cancel run                        | `POST /api/2.2/jobs/runs/cancel`                                         |
| Model Serving           | Invoke chat / LLM endpoint        | `POST /serving-endpoints/{name}/invocations`                             |
| Model Serving           | Invoke custom model (raw payload) | `POST /serving-endpoints/{name}/invocations`                             |
| Model Serving           | Get endpoint                      | `GET /api/2.0/serving-endpoints/{name}`                                  |
| Vector Search           | Query index                       | `POST /api/2.0/vector-search/indexes/{index_name}/query`                 |

Model Serving invocations are the only requests without an `/api/<version>` prefix. Every other operation, including **Get endpoint**, is prefixed.

All operations return the HTTP response from Databricks. Use the **Result variable** or **Result expression** to map the response body into process variables, for example `=response.body.status.state`.

### Execute statement

Run a SQL statement on a SQL warehouse.

#### Input parameters

| Property             | Type     | Required | Description                                                                                                                                                                                                           | Example                                                                      |
| -------------------- | -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Warehouse ID         | String   | Yes      | ID of the SQL warehouse that runs the statement.                                                                                                                                                                      |                                                                              |
| SQL statement        | Text     | Yes      | The SQL statement to run. Bind values as parameters, and never concatenate process variables into this text. Maximum statement size is 16 MiB.                                                                        | `SELECT * FROM samples.nyctaxi.trips WHERE fare_amount > :min_fare LIMIT 10` |
| Statement parameters | Text     | No       | List of `name`, `value`, and `type` entries. This is the only injection-safe way to pass values into the statement. The name omits the leading colon, `type` defaults to `STRING`, and omitting `value` binds `NULL`. | `=[{name: "min_fare", value: "10.0", type: "DECIMAL(10,2)"}]`                |
| Catalog              | String   | No       | Catalog to use for the statement.                                                                                                                                                                                     |                                                                              |
| Schema               | String   | No       | Schema to use for the statement.                                                                                                                                                                                      |                                                                              |
| Wait timeout         | String   | Yes      | Either `0s`, or between `5s` and `50s`.                                                                                                                                                                               | `30s`                                                                        |
| On wait timeout      | Dropdown | Yes      | **CONTINUE** keeps the statement running so you can poll for the result. **CANCEL** cancels the statement on timeout.                                                                                                 | CONTINUE                                                                     |
| Disposition          | Dropdown | Yes      | How results are returned. **INLINE** embeds rows in the response and is capped at 25 MiB. Exceeding the cap aborts the statement without a result set. **EXTERNAL_LINKS** returns presigned download URLs.            | INLINE                                                                       |

#### Output

The response body contains `status.state` and, when the statement has finished, `result.data_array`. A statement that fails at the warehouse still returns HTTP 200 with `status.state` set to `FAILED`. See [handle statement and job outcomes](#handle-statement-and-job-outcomes).

| State       | Meaning                                                                                       |
| ----------- | --------------------------------------------------------------------------------------------- |
| `SUCCEEDED` | Execution successful, result available for fetch.                                             |
| `FAILED`    | Execution failed. The reason is in `status.error.message`.                                    |
| `CANCELED`  | Canceled explicitly, or by `on_wait_timeout=CANCEL`.                                          |
| `CLOSED`    | Execution succeeded and the statement is closed. The result is no longer available for fetch. |

`PENDING` and `RUNNING` are not terminal. They mean the statement is still executing, and you must poll the result with **Get statement status and result**.

To run a statement that takes longer than 50 seconds, set **Wait timeout** to `0s`. The operation then returns a `statement_id` while the statement is still running. **On wait timeout** defaults to **CONTINUE**, so a statement that outlasts a non-zero wait timeout also keeps running. Poll **Get statement status and result** with a BPMN timer until `status.state` reaches a terminal state. If the response contains `result.next_chunk_index`, retrieve the remaining results with **Get result chunk**.

When you use **Execute statement** with a stopped warehouse, Databricks waits for the warehouse to start. To control this explicitly, call **Start warehouse** and poll **Get warehouse** until `state` is `RUNNING`.

### Get statement status and result

Get the status and, once available, the result of a SQL statement.

#### Input parameters

| Property     | Type   | Required | Description                                                                                                                                                         | Example |
| ------------ | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Statement ID | String | Yes      | The `statement_id` returned by **Execute statement**. Statements are removed roughly 12 hours after they reach a terminal state, after which calls return HTTP 404. |         |

#### Output

The response body has the same shape as the **Execute statement** response, including `status.state` and `result.data_array`.

### Get result chunk

Get one chunk of a result set that is larger than a single chunk.

#### Input parameters

| Property     | Type   | Required | Description                                                                                                                                                         | Example |
| ------------ | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Statement ID | String | Yes      | The `statement_id` returned by **Execute statement**. Statements are removed roughly 12 hours after they reach a terminal state, after which calls return HTTP 404. |         |
| Chunk index  | Number | Yes      | Zero-based chunk index, taken from `next_chunk_index` in a previous response. Use it to page through a result set larger than one chunk.                            |         |

#### Output

The response body contains the rows of the requested chunk and, if more chunks remain, `next_chunk_index`.

### Cancel statement

Cancel a running SQL statement.

#### Input parameters

| Property     | Type   | Required | Description                                                                                                                                                         | Example |
| ------------ | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Statement ID | String | Yes      | The `statement_id` returned by **Execute statement**. Statements are removed roughly 12 hours after they reach a terminal state, after which calls return HTTP 404. |         |

#### Output

The response is the Databricks API response for the cancel request. Poll **Get statement status and result** to confirm the final state.

### Get warehouse

Get the state and configuration of a SQL warehouse.

#### Input parameters

| Property     | Type   | Required | Description                         | Example |
| ------------ | ------ | -------- | ----------------------------------- | ------- |
| Warehouse ID | String | Yes      | ID of the SQL warehouse to inspect. |         |

#### Output

The response body contains the warehouse `state`, for example `RUNNING` or `STOPPED`.

### Start warehouse

Start a stopped SQL warehouse.

#### Input parameters

| Property     | Type   | Required | Description                                                                                                             | Example |
| ------------ | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- | ------- |
| Warehouse ID | String | Yes      | ID of the SQL warehouse to start. The operation returns immediately. Poll **Get warehouse** until `state` is `RUNNING`. |         |

#### Output

The operation returns immediately and does not wait for the state transition to finish.

### Stop warehouse

Stop a running SQL warehouse.

#### Input parameters

| Property     | Type   | Required | Description                                                                                                            | Example |
| ------------ | ------ | -------- | ---------------------------------------------------------------------------------------------------------------------- | ------- |
| Warehouse ID | String | Yes      | ID of the SQL warehouse to stop. The operation returns immediately. Poll **Get warehouse** until `state` is `STOPPED`. |         |

#### Output

The operation returns immediately and does not wait for the state transition to finish.

### Run job now

Trigger a Databricks job.

#### Input parameters

| Property          | Type   | Required | Description                                                                                                   | Example                  |
| ----------------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Job ID            | Number | Yes      | Numeric ID of the Databricks job to trigger.                                                                  |                          |
| Job parameters    | Text   | No       | Key-value parameters passed to the run. Keys must match parameters declared on the job.                       | `={environment: "prod"}` |
| Idempotency token | String | No       | Without a token, a connector retry can start the job a second time. Databricks accepts at most 64 characters. |                          |

#### Output

The response body contains the `run_id` of the new run. To wait for the run to finish, poll **Get run** until `state.life_cycle_state` reaches one of these terminal values:

- `TERMINATED`
- `SKIPPED`
- `INTERNAL_ERROR`

Do not check only for `TERMINATED`, as this causes the loop to continue indefinitely if a run is skipped or fails internally.

When the run reaches a terminal state, use `state.result_state` to determine the result:

- `SUCCESS`
- `FAILED`
- `TIMEDOUT`
- `CANCELED`

### Get run

Get the state of a job run.

#### Input parameters

| Property | Type   | Required | Description                               | Example |
| -------- | ------ | -------- | ----------------------------------------- | ------- |
| Run ID   | Number | Yes      | The `run_id` returned by **Run job now**. |         |

#### Output

The response body contains `state.life_cycle_state` and, once the run is terminal, `state.result_state`. For a multi-task job, it also contains `tasks[].run_id` for each task. **Get run** reports a failed run in `state.result_state` after `state.life_cycle_state` reaches a terminal state.

### Get run output

Get the output of a job run.

#### Input parameters

| Property | Type   | Required | Description                                                                                                                                                                                                                                   | Example |
| -------- | ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Run ID   | Number | Yes      | The `run_id` returned by **Run job now**. For a multi-task job, Databricks accepts only a single task's `run_id`. Read it from `tasks[].run_id` in the terminal **Get run** response, not the top-level `run_id` returned by **Run job now**. |         |

#### Output

The response body contains the output of the run or task.

### Cancel run

Cancel a job run. Use this operation to handle BPMN-side cancellation or a boundary timer.

#### Input parameters

| Property | Type   | Required | Description                               | Example |
| -------- | ------ | -------- | ----------------------------------------- | ------- |
| Run ID   | Number | Yes      | The `run_id` returned by **Run job now**. |         |

#### Output

The response is the Databricks API response for the cancel request. Poll **Get run** to confirm the final state.

### Invoke chat / LLM endpoint

Send chat messages to a Model Serving chat or LLM endpoint.

#### Input parameters

| Property                   | Type   | Required | Description                                                                                                                                                                                                                 | Example                               |
| -------------------------- | ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Serving endpoint name      | String | Yes      | Name of the Model Serving endpoint.                                                                                                                                                                                         |                                       |
| Messages                   | Text   | Yes      | List of chat messages. Each entry needs a `role` of `system`, `user`, or `assistant`, and a `content` string.                                                                                                               | `=[{role: "user", content: "Hello"}]` |
| Max tokens                 | Number | No       | Leave blank to use the endpoint default. Databricks reserves tokens up front, so an oversized value can be rejected with HTTP 429 before the request is processed.                                                          |                                       |
| Temperature                | Number | No       | Between 0.0 and 2.0.                                                                                                                                                                                                        |                                       |
| Additional chat parameters | Text   | No       | Extra parameters merged into the request body, for anything not exposed as its own field, such as `top_p`, `top_k`, `tools`, `tool_choice`, `response_format`, `logprobs`, or `reasoning_effort`. Streaming stays disabled. |                                       |

#### Output

The response body contains the chat completion returned by the endpoint.

### Invoke custom model (raw payload)

Send a raw request body to a custom model endpoint.

#### Input parameters

| Property              | Type   | Required | Description                                                                                                                                                                             | Example                                                                     |
| --------------------- | ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Serving endpoint name | String | Yes      | Name of the Model Serving endpoint.                                                                                                                                                     |                                                                             |
| Request payload       | Text   | Yes      | Full request body for a custom model endpoint, using exactly one of `dataframe_split`, `dataframe_records`, `inputs`, or `instances`. Prefer `dataframe_split` for stable column order. | `={dataframe_split: {columns: ["feature_a", "feature_b"], data: [[1, 2]]}}` |

#### Output

The response body contains the predictions returned by the model.

### Get endpoint

Get the details of a Model Serving endpoint.

#### Input parameters

| Property              | Type   | Required | Description                         | Example |
| --------------------- | ------ | -------- | ----------------------------------- | ------- |
| Serving endpoint name | String | Yes      | Name of the Model Serving endpoint. |         |

#### Output

The response body contains the endpoint configuration and state.

### Query index

Query a Vector Search index.

#### Input parameters

| Property      | Type   | Required | Description                                                                                                                                                                                                                                                             | Example                                                                   |
| ------------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Index name    | String | Yes      | Three-level Unity Catalog name of the vector search index.                                                                                                                                                                                                              |                                                                           |
| Query payload | Text   | Yes      | Request body for the index query. Always requires `columns`, plus exactly one of `query_text` or `query_vector`, depending on the index type. A payload with only `columns` passes template validation, but the API rejects it with HTTP 400 `INVALID_PARAMETER_VALUE`. | `={columns: ["id", "text"], query_text: "search phrase", num_results: 5}` |

#### Output

The response body contains the matching rows for the query.

## Partner telemetry

Every request carries the `User-Agent` header required for Databricks Technology Partner attribution:

```
User-Agent: Camunda_DatabricksConnector/1.0
```

You can supply additional headers, but this value is merged in last and cannot be overridden.

<ErrorHandling />

### Handle statement and job outcomes

**Symptom:** A SQL statement or job run fails in Databricks, but the process continues as if the task succeeded.

**Cause:** The Databricks SQL Statement Execution API returns HTTP 200 with `status.state = FAILED` when a statement fails at the warehouse, so a plain HTTP success check is not enough. This template ships with no default error expression. An error expression is evaluated against the mapped output, not the raw response. When you set **Result variable** or **Result expression**, an expression that uses `response.body.status.state` sees `response.body` as `null` and never fires. A failed statement would then complete as a success.

**Fix:** Branch on the state with a gateway rather than an error expression. Map the state into a variable with the **Result expression**, then route on it with an exclusive gateway:

```
Result expression:
=response.body.status.state

Gateway conditions:
=result = "FAILED"                        -> error handling path
=result = "CANCELED"                      -> cancellation path
=result = "PENDING" or result = "RUNNING" -> poll loop (Get statement status and result)
(default, that is, SUCCEEDED or CLOSED)   -> continue
```

Routing everything except `FAILED` or `CANCELED` to `(default)` treats a still-running statement as complete. The `PENDING` or `RUNNING` branch is therefore required when **Wait timeout** is `0s` or the statement continues after a timeout.

Use the same gateway pattern for job run outcomes. Map `state.result_state` from **Get run** to a variable and branch on it with the gateway.

### Get run output fails for a multi-task job

**Symptom:** **Get run output** fails for a job with more than one task.

**Cause:** Databricks accepts only an individual task's run ID. The top-level `run_id` returned by **Run job now** is not accepted.

**Fix:** Use the `run_id` from `tasks[].run_id` in the terminal **Get run** response.

### Query index is rejected by the API

**Symptom:** **Query index** returns HTTP 400 `INVALID_PARAMETER_VALUE`.

**Cause:** The **Query payload** contains `columns` but neither `query_text` nor `query_vector`.

**Fix:** Add exactly one of `query_text` or `query_vector` to the payload, depending on the index type.

## Further resources

- [SQL Statement Execution API](https://docs.databricks.com/api/workspace/statementexecution/executestatement)
- [SQL Warehouses API](https://docs.databricks.com/api/workspace/warehouses/get)
- [Jobs API 2.2](https://docs.databricks.com/api/workspace/jobs/runnow)
- [Model Serving: query endpoint](https://docs.databricks.com/api/workspace/servingendpoints/query)
- [Vector Search: query index](https://docs.databricks.com/api/workspace/vectorsearchindexes/queryindex)
- [OAuth M2M for service principals](https://docs.databricks.com/aws/en/dev-tools/auth/oauth-m2m)
