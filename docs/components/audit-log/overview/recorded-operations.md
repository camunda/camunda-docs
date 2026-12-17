---
id: recorded-operations
title: Recorded operations
sidebar_label: Recorded operations
description: Learn more about which operations are recorded in the audit log.
---

Learn more about which operations are recorded in the audit log.

## Limitations and constraints

The audit log contains operations performed using:

- [Operate](../../operate/userguide/audit-operations.md), [Admin](../../admin/audit-operations.md), and [Tasklist](../../tasklist/userguide/audit-task-history.md)
- [Orchestration Cluster REST API](../../../apis-tools/orchestration-cluster-api-rest/specifications/search-audit-logs.api.mdx)

However, only operations that are authenticated, authorized, and reach execution with a success or execution‑time failure are recorded. Operations rejected before execution are not recorded in the audit log.

Additionally, only user operations are tracked by default, not [client](../../zeebe/technical-concepts/architecture.md#clients) operations. Unlike the other constraints, you can configure this behavior.

Variable `Create` and `Update` operations are only recorded when variables are set directly, for example when you edit a variable in Operate or use the [update element instance variables API](../../../apis-tools/orchestration-cluster-api-rest/specifications/create-element-instance-variables.api.mdx). From 8.10, variables changed by completing a Camunda user task are also recorded. Variables set as part of another operation, such as process instance creation, process instance modification, or job completion, aren't recorded as separate variable operations. Only the operation itself is recorded.

For example, if you move a token and edit variables in the same [process instance modification](../../operate/userguide/process-instance-modification.md) in Operate, the audit log shows a `Modify` process instance operation but no variable operations. To have the variable changes recorded, edit them outside of modification mode instead. These changes are then applied separately from the modification, and variables of an element the modification activates can only be edited after it's activated.

## Recorded operations

There are three categories of recorded operations:

- `USER_TASKS`
- `ADMIN`
- `DEPLOYED_RESOURCES`

### `USER_TASKS` operations

You can review the full history of user task actions, including assignment changes, completions, and updates. With this, you can resolve disputes, investigate SLA breaches, and validate that required steps were followed during case handling.

These operations belong to the category `USER_TASKS`. The following operations are recorded in the audit log:

| Operation type | Entity    | Tracked rejections |
| :------------- | :-------- | :----------------- |
| Update         | User task | INVALID_STATE      |
| Assign         | User task | INVALID_STATE      |
| Unassign       | User task | INVALID_STATE      |
| Complete       | User task | INVALID_STATE      |

### `ADMIN` operations

You can track all changes to identity resources, like authorizations, users, and tenants. With this, you can detect misconfigurations and investigate potential unauthorized access to sensitive process data.

These operations belong to the category `ADMIN`. The following operations are recorded in the audit log:

| Operation type | Entity        | Tracked rejections |
| :------------- | :------------ | :----------------- |
| Create         | Authorization | –                  |
| Update         | Authorization | –                  |
| Delete         | Authorization | –                  |
| Create         | User          | –                  |
| Update         | User          | –                  |
| Delete         | User          | –                  |
| Create         | Tenant        | –                  |
| Update         | Tenant        | –                  |
| Delete         | Tenant        | –                  |
| Assign         | Tenant        | –                  |
| Unassign       | Tenant        | –                  |
| Create         | Role          | –                  |
| Update         | Role          | –                  |
| Delete         | Role          | –                  |
| Assign         | Role          | –                  |
| Unassign       | Role          | –                  |
| Create         | Group         | –                  |
| Update         | Group         | –                  |
| Delete         | Group         | –                  |
| Assign         | Group         | –                  |
| Unassign       | Group         | –                  |
| Create         | Mapping rule  | –                  |
| Update         | Mapping rule  | –                  |
| Delete         | Mapping rule  | –                  |
| Create         | Probe         | –                  |
| Complete       | Probe         | –                  |
| Cancel         | Probe         | –                  |

[Probes](../../concepts/probes.md) get a `Create` entry when a client creates one, a `Complete` entry when a worker answers it, and a `Cancel` entry when it times out or a secret it references can't be resolved. The entity description is the probe ID. A `Cancel` entry, and a `Complete` entry whose answer has the outcome `ERROR`, have the result `FAIL`. Each entry belongs to the actor of the command that wrote it: the answer belongs to the worker, which is usually a client, and a timeout at the deadline has no actor. With the default configuration, which records only user operations, a probe that a user creates gets only its `Create` entry.

### `DEPLOYED_RESOURCES` operations

You can audit user and client actions that modified or influenced deployed resources and dependent entities, like process instances, batch operations, and variables. With this, you can identify manual corrections and confirm the sequence of actions that led to a process failure or escalation.

These operations belong to the category `DEPLOYED_RESOURCES`. The following operations are recorded in the audit log:

| Operation type | Entity           | Tracked rejections              |
| :------------- | :--------------- | :------------------------------ |
| Create         | Process instance | –                               |
| Cancel         | Process instance | –                               |
| Modify         | Process instance | –                               |
| Migrate        | Process instance | INVALID_STATE, PROCESSING_ERROR |
| Create         | Variable         | –                               |
| Update         | Variable         | –                               |
| Resolve        | Incident         | INVALID_STATE                   |
| Complete       | Job              | –                               |
| Create         | Resource         | –                               |
| Delete         | Resource         | –                               |
| Create         | Batch            | –                               |
| Suspend        | Batch            | INVALID_STATE                   |
| Resume         | Batch            | INVALID_STATE                   |
| Cancel         | Batch            | INVALID_STATE                   |
| Create         | Decision         | –                               |
| Delete         | Decision         | –                               |
| Evaluate       | Decision         | –                               |

For tasks with output mappings, the audit log shows changes made by those mappings. Unchanged variables aren't included. Variable audit entries don't include variable values.

#### Batch operations

While the operations for creating and managing batch operations are recorded in the audit log, the batch operation state changes aren't. For more information, learn how to [monitor batch operations](../../operate/userguide/monitor-batch-operations.md).

## Log scope

`ADMIN` and `BATCH` operations are not scoped to a particular tenant. Instead, they're applied at a global scope because Identity-related operations don't belong to an individual tenant and batch operations may include items from multiple tenants.

Keep this in mind when you filter by tenant ID with the [search audit logs API](/apis-tools/orchestration-cluster-api-rest/specifications/search-audit-logs.api.mdx) or the [Operate user interface](/components/operate/userguide/audit-operations.md). As these operations aren't scoped to a tenant, selecting a particular tenant ID will filter out these operations.
