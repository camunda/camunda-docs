---
id: aws-context
sidebar_label: AWS Context
title: AWS Context connector
description: Search, traverse, and ask an AWS Context agent context, run SQL queries over connected tables, and send corrections back from your BPMN process.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the AWS Context connector to read from an [AWS Context](https://aws.amazon.com/data/context) agent context and send corrections back to it from your BPMN process.

## About this connector

The **AWS Context connector** is an outbound connector that works with an AWS Context agent context. It has two groups of operations:

- **Read**: Search for entities, traverse the graph from a node, ask a question and get an answer with citations, and run a read-only SQL query over connected AWS Glue Data Catalog tables.
- **Write back**: Send a change set with a correction or new definition, and review, accept, or reject the curation proposals that a curation policy holds for review. For example, a curator can decide on a proposal in a user task before the connector accepts or rejects it.

## Prerequisites

To use the **AWS Context connector**, you need the following:

- An AWS account with an access key and secret key, a configured default credentials chain (hybrid/Self-Managed only), or a saved AWS credential.
- An AWS Context agent context. You need its ID or Amazon Resource Name (ARN).
- IAM permissions for the AWS Context actions you want to use.
- To run SQL queries, an AWS Glue Data Catalog connection linked to the agent context.

:::note
Use secrets to store credentials and avoid exposing sensitive information from the process.
See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

| Property       | Type          | Required                                      | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Example |
| :------------- | :------------ | :-------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| AWS credential | Configuration | No                                            | Select a saved AWS credential with an optional default region, or enter the authentication details and a region in the fields below. Learn more about [credentials](/components/hub/organization/credentials/index.md).                                                                                                                                                                                                                                                                                                                                                                                                                                                            |         |
| Authentication | Dropdown      | Yes, if no AWS credential is set              | <p>The AWS authentication strategy:</p><ul><li><p>**Credentials** (SaaS/Self-Managed): Use this option if you have a valid pair of access and secret keys provided by your AWS account administrator.</p></li><li><p>**Default Credentials Chain** (hybrid/Self-Managed only): Use this option if your system is configured for implicit authentication, such as role-based authentication, credentials supplied through environment variables, or files on the target host. This approach uses the [Default Credential Provider Chain](https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/credentials-chain.html) to resolve the required credentials.</p></li></ul> |         |
| Access key     | String        | Yes, if **Authentication** is **Credentials** | The access key of an IAM user with the necessary permissions for this connector.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |         |
| Secret key     | String        | Yes, if **Authentication** is **Credentials** | The secret key of the IAM user with the access key above.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |         |

### Agent context and region

| Property         | Type   | Required                                     | Description                                                                                                      | Example                                                       |
| :--------------- | :----- | :------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------ |
| Agent context ID | String | Yes                                          | The ID or ARN of the agent context to use. You can find it on the agent context page in the AWS Context console. | `arn:aws:context:us-east-1:123456789012:agent-context/abc123` |
| Region           | String | Yes, if no AWS credential is set             | The AWS region of the agent context.                                                                             | `us-east-1`                                                   |
| Region           | String | Yes, if the credential has no default region | Overrides the default region of the selected AWS credential. Shown when an **AWS credential** is selected.       |                                                               |

## Operations

Select the operation in the **Operation** dropdown. **Search** is selected by default. The properties that apply depend on the operation.

| Operation                                             | Description                                                                                |
| :---------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| [Search](#search)                                     | Find entities in the agent context that match a query.                                     |
| [Traverse](#traverse)                                 | Get the entities connected to a node.                                                      |
| [Ask](#ask)                                           | Ask a question and get an answer with citations from the agent context.                    |
| [Run SQL query](#run-sql-query)                       | Run a read-only SQL query over Glue Data Catalog tables connected to the agent context.    |
| [Send change set](#send-change-set)                   | Send a correction or new definition. A curation policy can hold the change set for review. |
| [List curation proposals](#list-curation-proposals)   | List the curation proposals of the agent context, for example those waiting for review.    |
| [Get curation proposal](#get-curation-proposal)       | Get a curation proposal with the changes it holds, so a curator can review them.           |
| [Accept curation proposal](#accept-curation-proposal) | Approve a held curation proposal, so its change set is applied.                            |
| [Reject curation proposal](#reject-curation-proposal) | Reject a held curation proposal, so its change set isn't applied.                          |

### Search

Find entities in the agent context that match a query.

| Property         | Type     | Required | Description                                                                                                                | Example         |
| :--------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------- | :-------------- |
| Query            | String   | Yes      | Words or a natural-language question to search for.                                                                        | `weighted risk` |
| Search type      | Dropdown | Yes      | **Keyword** matches exact terms, **Semantic** matches meaning, and **Auto** lets AWS Context choose. Defaults to **Auto**. |                 |
| Max results      | Number   | No       | The maximum number of entities to return, from 1 to 50.                                                                    | `10`            |
| Pagination token | String   | No       | The `nextToken` value from a previous response, to get the next page.                                                      |                 |

The response contains the following fields:

| Field                   | Description                                                                                                                  |
| :---------------------- | :--------------------------------------------------------------------------------------------------------------------------- |
| `items`                 | The matching entities. Each item has `nodeId`, `edge` (`from` and `to`), `entityType`, `summary`, `score`, and `properties`. |
| `nextToken`             | The token for the next page, or `null` if there are no more results.                                                         |
| `authorizationRequired` | Set when AWS Context returns an authorization notice, with `authorizationUrl` and `message`. Otherwise `null`.               |

### Traverse

Get the entities connected to a node in the agent context.

| Property         | Type     | Required | Description                                                                                          | Example                      |
| :--------------- | :------- | :------- | :--------------------------------------------------------------------------------------------------- | :--------------------------- |
| Start node ID    | String   | Yes      | The ID of the node to start from, for example a `nodeId` from a search result.                       |                              |
| Direction        | Dropdown | Yes      | Which edges to follow from each node: **Both**, **Outgoing**, or **Incoming**. Defaults to **Both**. |                              |
| Max depth        | Number   | No       | How many hops to follow from the start node, from 1 to 3. Defaults to 1.                             | `2`                          |
| Edge types       | FEEL     | No       | A list of edge types to follow. Leave empty to follow all edges.                                     | `["HAS_RULE", "DEFINED_BY"]` |
| Max results      | Number   | No       | The maximum number of connected nodes to return, from 1 to 1,000.                                    | `100`                        |
| Pagination token | String   | No       | The `nextToken` value from a previous response, to get the next page.                                |                              |

The response contains the following fields:

| Field                   | Description                                                                                                                                                   |
| :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `items`                 | The connected nodes. Each node has `nodeId`, `depth`, `properties`, and `pathEdges`. Each entry in `pathEdges` has `edge` (`from` and `to`) and `properties`. |
| `nextToken`             | The token for the next page, or `null` if there are no more results.                                                                                          |
| `authorizationRequired` | Set when AWS Context returns an authorization notice, with `authorizationUrl` and `message`. Otherwise `null`.                                                |

### Ask

Ask a question and get an answer with citations from the agent context. AWS Context retrieves context over several steps before it answers.

| Property       | Type   | Required | Description                                                                                                                                                       | Example                                 |
| :------------- | :----- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------- |
| Question       | String | Yes      | The question to answer from the agent context, up to 35,000 characters.                                                                                           | `How is weighted default risk defined?` |
| Session ID     | String | No       | Groups related questions into one session in AWS Context. Use letters, digits, hyphens, and underscores, starting with a letter or digit. Up to 1,024 characters. | `loan-review-4711`                      |
| Max iterations | Number | No       | The maximum number of retrieval steps AWS Context can take before it answers, from 2 to 50. AWS Context uses 30 if empty.                                         | `10`                                    |

The response contains the following fields:

| Field              | Description                                                                                                                                               |
| :----------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `answer`           | The answer text.                                                                                                                                          |
| `citations`        | The citations in the answer. Each citation has `startIndex` and `endIndex` in the answer, and `references`, each with `nodeId`, `edge`, and `documentId`. |
| `retrievedContext` | The context AWS Context retrieved to answer. Each entry has `nodeId`, `edge`, `documentId`, `entityType`, `summary`, `text`, and `mimeType`.              |

The connector waits up to 150 seconds for an answer. If **Ask** doesn't finish in time, the connector fails with the `AWS_CONTEXT_ERROR` error code.

### Run SQL query

Run a read-only SQL query over AWS Glue Data Catalog tables connected to the agent context.

| Property        | Type   | Required | Description                                                                                                                                                                                                   | Example                                                                                                 |
| :-------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------ |
| Connection ID   | String | Yes      | The ID of the Glue Data Catalog connection linked to the agent context that holds the tables.                                                                                                                 |                                                                                                         |
| SQL statement   | Text   | Yes      | One read-only `SELECT` or `WITH` statement, without a trailing semicolon. Double-quote every identifier, because unquoted names are converted to uppercase, and name each table by its quoted Glue table ARN. | `SELECT "loan_id", "exposure" FROM "arn:aws:glue:us-east-1:123456789012:table/lending/loans" LIMIT 100` |
| Glue table ARNs | FEEL   | Yes      | A list of the fully qualified ARNs of every Glue table the statement reads, up to 10. AWS Context only resolves the tables listed here.                                                                       | `["arn:aws:glue:us-east-1:123456789012:table/lending/loans"]`                                           |

AWS Context returns at most 50,000 rows and refuses results over 5 MiB.

The response contains the following fields:

| Field     | Description                                                                                                                                            |
| :-------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `columns` | The result columns, each with `name` and `type`. If two columns have the same name, the connector adds a suffix to the later ones, for example `id_2`. |
| `rows`    | The result rows. Each row is a map from column name to value.                                                                                          |

### Send change set

Send a correction or new definition to the agent context. If a curation policy holds the change set for review, AWS Context creates a curation proposal that a curator can accept or reject.

| Property          | Type   | Required | Description                                                                                                                                           | Example |
| :---------------- | :----- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Changes           | FEEL   | Yes      | A list of changes. See the rules for each change below.                                                                                               |         |
| Idempotency token | String | No       | AWS Context ignores a repeated request with the same token for eight hours, so a retried job doesn't create a second change set. Up to 64 characters. |         |

Each change has an `action` (`put`, `update`, or `delete`) and `properties`:

- **Put a node**: Set `properties.nodeType` and the node's identity properties. Don't set `nodeId`, because AWS Context builds the node ID from these properties.
- **Update a node**: Set `properties.nodeType` and the node's identity properties, plus a `nodeId` that's only a placeholder, unique within the change set.
- **Delete a node**: Set the node's real `nodeId`.
- **Change an edge**: Set `edge` with the `from` and `to` node IDs, and `properties.edgeType`.

A change can have a `nodeId` or an `edge`, not both.

For example, to add a business term:

```feel
= [
  {
    action: "put",
    properties: {
      nodeType: "BusinessTerm",
      name: "Weighted default risk",
      definition: "Average default risk weighted by loan exposure"
    }
  }
]
```

The response contains the change set `id`, its `status`, and its `accessControl` setting.

### List curation proposals

List the curation proposals of the agent context.

| Property         | Type     | Required | Description                                                                                                                                                                        | Example |
| :--------------- | :------- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Status           | Dropdown | Yes      | Only list proposals with this status: **Pending review**, **Approved**, **Rejected**, **Publishing**, **Failed**, **Superseded**, or **Archived**. Defaults to **Pending review**. |         |
| Max results      | Number   | No       | The maximum number of proposals to return, from 1 to 100.                                                                                                                          | `20`    |
| Pagination token | String   | No       | The `nextToken` value from a previous response, to get the next page.                                                                                                              |         |

The response contains `items`, a list of [curation proposals](#curation-proposal-response), and `nextToken`, the token for the next page.

### Get curation proposal

Get a curation proposal with the changes it holds, so a curator can review them before accepting or rejecting it.

| Property                 | Type   | Required | Description                                                                                       | Example |
| :----------------------- | :----- | :------- | :------------------------------------------------------------------------------------------------ | :------ |
| Curation proposal ID     | String | Yes      | The ID of the proposal, from **List curation proposals**.                                         |         |
| Changes pagination token | String | No       | The `changesNextToken` value from a previous response, to get the next page of up to 100 changes. |         |

The response contains the following fields:

| Field                 | Description                                                                                                                                                                              |
| :-------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `proposal`            | The [curation proposal](#curation-proposal-response).                                                                                                                                    |
| `triggeringPolicyIds` | The IDs of the curation policies that triggered the proposal.                                                                                                                            |
| `changes`             | Up to 100 changes in the proposal. Each change has `action`, `nodeId`, `edge`, and `properties`. For a put of a node, `nodeId` is a placeholder, not the node's ID in the agent context. |
| `changesNextToken`    | The token for the next page of changes, or `null` if there are no more changes.                                                                                                          |

If the change set is access-restricted and your IAM identity isn't allowed to read it, `changes` is `null` and the response contains only the proposal.

### Accept curation proposal

Approve a held curation proposal, so AWS Context applies its change set.

| Property             | Type   | Required | Description                                                                                                          | Example |
| :------------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------- | :------ |
| Curation proposal ID | String | Yes      | The ID of the proposal, from **List curation proposals**.                                                            |         |
| Revision ID          | String | Yes      | The revision ID of the proposal the reviewer saw. AWS Context refuses the request if the proposal has changed since. |         |
| Idempotency token    | String | No       | AWS Context ignores a repeated request with the same token for eight hours. Up to 64 characters.                     |         |

The response is the updated [curation proposal](#curation-proposal-response).

### Reject curation proposal

Reject a held curation proposal, so AWS Context doesn't apply its change set.

| Property             | Type   | Required | Description                                                                                                          | Example |
| :------------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------- | :------ |
| Curation proposal ID | String | Yes      | The ID of the proposal, from **List curation proposals**.                                                            |         |
| Revision ID          | String | Yes      | The revision ID of the proposal the reviewer saw. AWS Context refuses the request if the proposal has changed since. |         |
| Idempotency token    | String | No       | AWS Context ignores a repeated request with the same token for eight hours. Up to 64 characters.                     |         |

The response is the updated [curation proposal](#curation-proposal-response).

### Curation proposal response

The curation proposal operations return proposals with the following fields:

| Field          | Description                                                   |
| :------------- | :------------------------------------------------------------ |
| `id`           | The ID of the proposal.                                       |
| `revisionId`   | The current revision ID. Pass it to **Accept** or **Reject**. |
| `title`        | The title of the proposal.                                    |
| `status`       | The status of the proposal, for example `PENDING_REVIEW`.     |
| `statusReason` | The reason for the status, if AWS Context returns one.        |
| `changeSetId`  | The ID of the change set the proposal holds.                  |
| `generatedBy`  | What generated the proposal.                                  |
| `createdAt`    | When the proposal was created.                                |
| `updatedAt`    | When the proposal was last updated.                           |
| `expiresAt`    | When the proposal expires.                                    |

## Handle the response

Use the **Result variable** to store the response in a process variable, or the **Result expression** to map specific fields into process variables. For example, to keep the answer of an **Ask** operation and the IDs of the nodes it cites:

```feel
= {
  answer: answer,
  citedNodes: distinct values(flatten(for c in citations return c.references.nodeId))
}
```

<ErrorHandling />

### Error codes

If AWS Context returns an error, the connector uses the AWS error code as the error code, for example `AccessDeniedException`. The error message starts with `AWS Context error:` and contains the details from AWS. Use the AWS error code in the **Error expression** to handle specific errors.

For other errors, such as a network error or an **Ask** operation that doesn't finish within 150 seconds, the connector uses the `AWS_CONTEXT_ERROR` error code.
