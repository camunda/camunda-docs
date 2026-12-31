---
title: Variable history
description: Interpret recorded variable changes, identify who set a value, and understand where the history can be incomplete.
---

Variable history shows the values written to a process instance variable and, when known, who decided each value.

Use the [audit log](../overview.md) to identify an operation and variable history to see its effect on a value. For example, when a user sets a variable directly, the default settings produce an audit entry for the operation and a history item with the new value.

## Read a change in context

Suppose a user sets an invoice amount to `100.00`, a job worker authenticated as a client changes it to `119.00`, and a user corrects it to `120.00`. With the default user-only recording, only the first and last changes appear in history.

```mermaid
flowchart LR
    accTitle: Three invoice changes, two history items
    accDescr: The user changes to 100.00 and 120.00 are recorded. The intervening client change to 119.00 is not. Operate compares the two recorded values.
    A["User: 100.00<br/>Recorded"] --> B["Client: 119.00<br/>Not recorded"] --> C["User: 120.00<br/>Recorded"]
    A -. "Compared in Operate" .-> C
```

:::note Previous means previously recorded
Operate compares `120.00` with `100.00`. The API stores only the new value, so that comparison doesn't prove the amount was `100.00` immediately before the correction.
:::

## Interpret a history item

Each history item represents one creation or update of one variable.

| To find out                     | Use                                                                                                                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What changed?                   | `name`, `variableKey`, and `value` identify the variable and its new value. `operationType` distinguishes creation from update.                                                 |
| Where was the variable defined? | Filter by `scopeKey`: use the process instance key for a process-level variable or the defining element instance key for a local variable.                                      |
| What caused the change?         | `variableOperationType` identifies the operation, such as job completion or an output mapping. `elementId` and `elementInstanceKey` identify the causing element when known.    |
| Who decided the value?          | `actorType` identifies the kind of actor. `actorId` identifies the user or client when known. For an in-process AI agent, `agentElementId` identifies the agent's BPMN element. |
| When did it change?             | `timestamp` gives the time. `variableHistoryItemKey` orders the recorded changes to a single variable.                                                                          |

The variable and its cause can belong to different process instances. For example, when a call activity passes a variable to a child (`CALL_ACTIVITY_INPUT`), the scope is in the child, but the causing element is the parent's call activity. Operate doesn't link to an element in another instance.

### Identify the actor

The actor is whoever decided the value, not necessarily whoever started the process or triggered the next step.

| Actor     | Example                                                                                                                                                                                                                 |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `USER`    | A user sets a variable directly or completes a user task with variables.                                                                                                                                                |
| `CLIENT`  | A worker authenticates as a client and supplies a value when completing a job. If a completing or updating task listener changes a variable, the actor is the listener worker, not the user who triggered the listener. |
| `ENGINE`  | The engine computes or copies a value in an input or output mapping, a multi-instance counter or result list, a call activity, a script, or a decision.                                                                 |
| `UNKNOWN` | Camunda can't identify who decided the value. By default, these changes aren't recorded.                                                                                                                                |

For example, if a worker returns a value and an output mapping transforms it, recording both client and engine changes produces two items: the worker's value (`CLIENT`) and the mapped value (`ENGINE`). Propagating an unchanged value to a parent scope preserves its actor; propagation alone doesn't make the engine the actor.

### Distinguish an AI agent from its tools

An in-process [AI agent](/reference/glossary.md#ai-agent) doesn't introduce a fifth actor type. When the Connectors runtime authenticates as a client and writes a value on the agent's behalf, the history item identifies the runtime (`CLIENT`) and the agent's BPMN element (`agentElementId`). Operate shows `AI agent · {client}`. The element ID identifies the modeled agent, not a particular [agent instance](/components/agentic-orchestration/agent-definitions-and-instances.md).

For example, an agent selects a tool to look up an invoice. If a separate job worker completes the tool task and writes the invoice amount, that change identifies the worker, not the agent that selected the tool.

An operation on the agent's sub-process isn't necessarily a value the agent decided. For example, the engine updates the sub-process output collection.

<details>
<summary>API operation types for ad-hoc sub-processes</summary>

| Change                       | `variableOperationType`                |
| ---------------------------- | -------------------------------------- |
| Activate an activity         | `AD_HOC_SUB_PROCESS_ACTIVATION`        |
| Update metadata              | `AD_HOC_SUB_PROCESS_METADATA`          |
| Write an output element      | `AD_HOC_SUB_PROCESS_OUTPUT_ELEMENT`    |
| Update the output collection | `AD_HOC_SUB_PROCESS_OUTPUT_COLLECTION` |

</details>

### Read a growing output collection

For multi-instance and ad-hoc sub-process output collections, Camunda stores the initial list, then each added item and its index. It rebuilds the list for readers and stores the full final list when copying it to the parent scope.

Search results can truncate a rebuilt list even with `truncateValues=false`. Get the item by key for its full value. Custom exporters still receive the full value in the variable event.

### Order changes to one variable

Search sorts by `variableHistoryItemKey` in ascending order by default. Several changes in one engine batch can have the same timestamp, but the key orders the changes to one variable from oldest to newest. Across partitions, keys don't establish chronological order. For example, a search by process definition can return one partition's changes followed by another's.

## Access variable history

In Operate and the API, reading variable history requires `READ_PROCESS_INSTANCE` on the variable's process definition, the same permission as reading the variable itself. An audit log `READ` permission alone doesn't grant access to variable values.

| API operation                                                                                                                                                                     | What your permission lets you see                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [Search variable history](/apis-tools/orchestration-cluster-api-rest/specifications/search-variable-history.api.mdx) (`POST /v2/variables/history/search`)                        | Results omit items for process definitions you can't read. An empty result doesn't prove no changes were recorded.    |
| [Get a variable history item](/apis-tools/orchestration-cluster-api-rest/specifications/get-variable-history-item.api.mdx) (`GET /v2/variables/history/{variableHistoryItemKey}`) | Returns the item if authorized, `403` if the item exists but you lack permission, and `404` if the key doesn't exist. |

In Operate, history belongs to the process instance's **Variables** panel. To investigate the operations alongside those changes, see [Audit process instance operations](/components/operate/userguide/audit-operations.md#audit-process-instance-operations).

## Limits when using history as evidence

By default, Camunda records changes made by users, not clients, the engine, or unknown actors. In Self-Managed, you can [choose which actors to record](/self-managed/concepts/audit-log/configure.md#configure-variable-history). Recording more actors stores more values and increases storage usage. Even with all actors enabled, the following limits affect what you can conclude from a history item.

### A worker or Connector appears as a user

A `USER` item can contain a value written by a worker. Check how the worker authenticated before treating the item as a human action.

| Authentication                                  | Why the worker appears as `USER`                                                                                                                                                                                          |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Basic authentication with a protected API       | Workers and Connectors sign in as users. You can't exclude them separately from people. This affects default Helm and manual installations, not SaaS or the default unprotected APIs in Camunda 8 Run and Docker Compose. |
| OpenID Connect (OIDC) without `client-id-claim` | History and the audit log both use the token's `username-claim`. It defaults to `sub`, so the item can show an internal ID instead of the client ID.                                                                      |

To distinguish workers from people, use OIDC client credentials and [configure the token claims](/self-managed/deployment/helm/configure/authentication-and-authorization/jwt-token-claims.md#tell-a-user-token-from-a-client-token). The application has no default client ID claim; the Helm chart sets the client ID and username claims to `client_id` and `preferred_username`, respectively.

### An error names the listener worker

When a worker throws an error with variables, the engine can wait for a listener before writing them. This happens when an error is caught outside a called process with cancel execution listeners, or ends a user task with canceling task listeners. The actor can then be the listener worker rather than the worker that threw the error. Use `JOB_ERROR` and the causing element to identify the operation; both remain correct.

### A change after resume has no actor

If suspension occurs between job completion and the command that writes the variables, the engine can buffer the command without its identity. After resume, these changes are absent by default, or appear as `UNKNOWN` if you record unknown actors. The operation type and causing element remain correct for recorded changes.

This can affect:

- Variables returned by a job worker.
- Variables returned by an execution listener job.
- Variables of activities activated by an agent's job result in an ad-hoc sub-process. These also lose the agent element ID.

### A conditional start names the listener worker

If a conditional evaluation request starts a process with variables and the process has start execution listeners, the history can name the worker that completed the last listener instead of the requester. The `CONDITIONAL_EVALUATION` operation and the start event still identify how and where the change occurred.

### A signal or message doesn't establish who sent it

In current 8.11 development builds, `MESSAGE_CORRELATION` changes use `UNKNOWN`, even if the command that correlates a buffered message has an identity. These changes are absent from user-only history. For `SIGNAL_BROADCAST`, Camunda uses the identity available when it processes the change. That identity isn't proof of who originally threw the signal. In both cases, use the operation type to identify how the value arrived, not to establish the sender's identity across partitions.

### Values are visible to authorized readers

A history item contains the value as recorded, subject to masking and read permission. Consider who can read the process instance before recording sensitive values. A shortened value in a search response is a display or response limit, not an access restriction.

### History isn't a long-term archive

History follows the retention policy of the root process instance. It stays in the [Physical Tenant's secondary storage](/self-managed/concepts/audit-log/index.md); query the Physical Tenant where the change occurred. Operate doesn't provide a history download, and the history doesn't include Camunda 7 data.

Recording settings don't select individual process definitions or variables. Recorded items identify the actor and operation when known, but don't distinguish whether the caller used REST, gRPC, or MCP.
