---
title: Orchestration Cluster authorization
description: Learn how to control access to components and APIs in Camunda 8's Orchestration Cluster using the built-in authorization system.
keywords:
  [
    camunda 8,
    orchestration cluster,
    zeebe,
    operate,
    tasklist,
    authorization,
    access control,
    permissions,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

The Orchestration Cluster in Camunda 8 provides a fine-grained authorization system for controlling access to web components and APIs.

## Orchestration Cluster authorization overview

This system only applies to the following Orchestration Cluster components:

- [Zeebe](../../zeebe/zeebe-overview.md)
- [Admin](../../admin/admin-introduction.md)
- [Operate](../../operate/operate-introduction.md)
- [Tasklist](../../tasklist/introduction-to-tasklist.md)
- [Orchestration Cluster APIs](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md)

:::note
These authorizations do not apply to other Camunda services, such as Camunda Hub or Optimize.
:::

## How authorization works

The authorization system is built on the principle of least privilege.

- When enabled, no access is granted by default, and all permissions must be explicitly assigned.
- There are no "deny" rules – if a permission is not explicitly granted, access is denied.

This model is enforced across both web components and API requests.

### Owners, resources, and permissions

At its core, an authorization grants an owner specific permissions on a resource. For example:

- User `john.doe` can be authorized to create new users.
- Group `devOps` can be authorized to delete the group `sales`.
- Role `processOwner` can be authorized to deploy and run all processes.

#### Owners

An **owner** is an entity that receives permissions. An authorization can be assigned to any of the following owner types:

- User
- Group
- Role
- Client
- Mapping rule

#### Resources

A resource is an object that users interact with and that needs to be secured. Each resource has a unique set of permissions that can be granted.

Examples of resources:

- Process Definition
- Decision Definition
- System
- User

#### Permissions

A permission is a specific action that an owner is allowed to perform on a resource. Permissions are unique to each resource type.

For example, a `Process Definition` resource has a `CREATE_PROCESS_INSTANCE` permission, while a `User` resource has a `DELETE` permission.

## Available resources

The following table lists all resources that support authorization in the Orchestration Cluster (Zeebe, Operate, Tasklist, Orchestration Cluster APIs), as well as the available permissions per resource.

<!--- Source: https://github.com/camunda/camunda/blob/main/identity/client/src/pages/authorizations/modals/add-modal/AddModal.tsx#L43 --->

| Resource type                      | Resource key example                                         | Resource key type                                                | Supported permissions                                                                                                                                                                                                                                                                                |
| :--------------------------------- | :----------------------------------------------------------- | :--------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AUDIT_LOG`                        | `*`, `ADMIN`, `DEPLOYED_RESOURCES`, `USER_TASKS`             | All audit logs / Operation category                              | `READ`                                                                                                                                                                                                                                                                                               |
| `AUTHORIZATION`                    | `*`                                                          | All authorizations                                               | `CREATE`, `DELETE`, `READ`, `UPDATE`                                                                                                                                                                                                                                                                 |
| `BATCH`                            | `*`                                                          | All batches                                                      | `CREATE`, `READ`, `UPDATE`, and `CREATE_BATCH_OPERATION_*` ([see batch operation permissions](#batch-operation-permissions))                                                                                                                                                                         |
| `CLUSTER_VARIABLE`                 | `*`, `myVariable`                                            | An exact cluster variable name or `*` for all cluster variables. | `CREATE`, `UPDATE`, `DELETE`, `READ`                                                                                                                                                                                                                                                                 |
| `COMPONENT`                        | `*`, `operate`, `tasklist`, `identity`                       | All components, component name                                   | `ACCESS`                                                                                                                                                                                                                                                                                             |
| `DECISION_DEFINITION`              | `*`, `order_decision`                                        | All decisions / Decision ID                                      | `CREATE_DECISION_INSTANCE`, `DELETE_DECISION_INSTANCE`, `READ_DECISION_DEFINITION`, `READ_DECISION_INSTANCE`                                                                                                                                                                                         |
| `DECISION_REQUIREMENTS_DEFINITION` | `*`, `order_decision`                                        | All DRDs / DRD ID                                                | `READ`                                                                                                                                                                                                                                                                                               |
| `DOCUMENT`                         | `*`                                                          | All Documents                                                    | `CREATE`, `READ`, `DELETE`                                                                                                                                                                                                                                                                           |
| `EXPRESSION`                       | `*`                                                          | All expressions                                                  | `EVALUATE`                                                                                                                                                                                                                                                                                           |
| `GLOBAL_LISTENER`                  | `*`                                                          | Only wildcard permissions are currently supported                | `CREATE_TASK_LISTENER`, `DELETE_TASK_LISTENER`, `READ_TASK_LISTENER`, `UPDATE_TASK_LISTENER`                                                                                                                                                                                                         |
| `GROUP`                            | `*`, `accounting`                                            | All groups / Group ID                                            | `CREATE`, `DELETE`, `READ`, `UPDATE`                                                                                                                                                                                                                                                                 |
| `MAPPING_RULE`                     | `*`, `my_mapping`                                            | All mappings / Mapping ID                                        | `CREATE`, `DELETE`, `READ`, `UPDATE`                                                                                                                                                                                                                                                                 |
| `MESSAGE`                          | `*`, `my_message_name`                                       | All messages / Message Name                                      | `CREATE`, `READ`                                                                                                                                                                                                                                                                                     |
| `PROBE`                            | `*`, `validate-configuration/io.camunda:aws-credential:1`    | All probe IDs / Probe ID                                         | `CREATE`, `ANSWER`                                                                                                                                                                                                                                                                                   |
| `PROCESS_DEFINITION`               | `*`, `order_process`                                         | All processes / BPMN Process ID                                  | `CANCEL_PROCESS_INSTANCE`, `CLAIM_USER_TASK`, `COMPLETE_USER_TASK`, `CREATE_PROCESS_INSTANCE`, `DELETE_PROCESS_INSTANCE`, `MODIFY_PROCESS_INSTANCE`, `READ_PROCESS_DEFINITION`, `READ_PROCESS_INSTANCE`, `READ_USER_TASK`, `SUSPEND_PROCESS_INSTANCE`, `UPDATE_PROCESS_INSTANCE`, `UPDATE_USER_TASK` |
| `RESOURCE`                         | `*`, `my_form`, `order_process`                              | All resources / Form ID / Process ID                             | `CREATE` (\* resource ID only), `READ`, `DELETE_DRD`, `DELETE_FORM`, `DELETE_PROCESS`, `DELETE_RESOURCE`                                                                                                                                                                                             |
| `ROLE`                             | `*`, `myrole`                                                | All roles / Role ID                                              | `CREATE`, `DELETE`, `READ`, `UPDATE`                                                                                                                                                                                                                                                                 |
| `SECRET`                           | `*`, `camunda.secrets.MY_KEY`, `camunda.secrets.db-password` | All secrets / Secret reference                                   | `READ`, `REVEAL`                                                                                                                                                                                                                                                                                     |
| `SYSTEM`                           | `*`                                                          | All system operations                                            | `READ`, `READ_JOB_METRIC`, `READ_USAGE_METRIC`, `UPDATE`                                                                                                                                                                                                                                             |
| `TENANT`                           | `*`, `tenantA`                                               | All tenants / Tenant ID                                          | `CREATE`, `DELETE`, `READ`, `UPDATE`                                                                                                                                                                                                                                                                 |
| `USER_TASK`                        | `assignee` (example)                                         | Task property name used with the `PROPERTY` matcher              | `READ`, `UPDATE`, `CLAIM`, `COMPLETE`                                                                                                                                                                                                                                                                |
| `USER`                             | `*`, `jane.doe`                                              | All users / Username                                             | `CREATE`, `DELETE`, `READ`, `UPDATE`                                                                                                                                                                                                                                                                 |

### Batch operation permissions

The `BATCH` resource has one `CREATE_BATCH_OPERATION_*` permission for each type of batch operation. Grant the permission for an operation to let a user start a batch that runs it.

| Permission                                          | Allows a user to start a batch that will |
| :-------------------------------------------------- | :--------------------------------------- |
| `CREATE_BATCH_OPERATION_CANCEL_PROCESS_INSTANCE`    | Cancel process instances                 |
| `CREATE_BATCH_OPERATION_DELETE_DECISION_DEFINITION` | Delete decision definitions              |
| `CREATE_BATCH_OPERATION_DELETE_DECISION_INSTANCE`   | Delete decision instances                |
| `CREATE_BATCH_OPERATION_DELETE_PROCESS_DEFINITION`  | Delete process definitions               |
| `CREATE_BATCH_OPERATION_DELETE_PROCESS_INSTANCE`    | Delete process instances                 |
| `CREATE_BATCH_OPERATION_MIGRATE_PROCESS_INSTANCE`   | Migrate process instances                |
| `CREATE_BATCH_OPERATION_MODIFY_PROCESS_INSTANCE`    | Modify process instances                 |
| `CREATE_BATCH_OPERATION_RESOLVE_INCIDENT`           | Resolve incidents                        |
| `CREATE_BATCH_OPERATION_SUSPEND_PROCESS_INSTANCE`   | Suspend process instances                |

### Secret authorizations don't cover broker-side resolution

`SECRET:READ` and `SECRET:REVEAL` gate only the `/v2/secrets` API endpoints (`POST /v2/secrets/list` and `POST /v2/secrets/resolve`, respectively). They don't gate the broker resolving `camunda.secrets.<name>` references for job activation. Any process model may reference any configured secret, and any worker that receives a job with a resolved reference sees the value in plaintext, with no `SECRET` grant involved anywhere in that path. See [secret resolution and job activation](../secret-resolution-and-job-activation.md).

The resource key for `SECRET` is the full reference, including the `camunda.secrets.` prefix (for example, `camunda.secrets.MY_KEY`). Only an exact match or `*` is supported, so a prefix such as `camunda.secrets.*` matches nothing.

### User task authorizations

User task access in the Orchestration Cluster is controlled using a combination of process-level and task-level permissions.

- Process-level permissions are granted on the `Process Definition` resource.
- Task-level permissions are granted on the `USER_TASK` resource and typically use property-based access control.

For Tasklist-specific behavior, permission evaluation, and recommended configuration, see [User task authorization in Tasklist](../../tasklist/user-task-authorization.md).

### Access to linked forms

Access to a process definition or a user task includes access to the form linked to it. Reading a linked form through one of the following endpoints requires only the permission on the process definition or user task. No separate `READ` permission on the `Resource` (form) is needed:

- Get process start form (`GET /process-definitions/{processDefinitionKey}/form`) requires `READ_PROCESS_DEFINITION` on the `Process Definition`.
- Get user task form (`GET /user-tasks/{userTaskKey}/form`) requires `READ_USER_TASK` on the `Process Definition` or `READ` on the `User Task`.

Retrieving a form directly with Get form (`GET /forms/{formKey}`) still requires `READ` on the `Resource` (form).

## Configuration

### SaaS configuration

In Camunda 8 SaaS, authorizations can be enabled or disabled per cluster. This setting can be changed by:

- Organization admins
- Organization owners

### Self-Managed configuration

In Self-Managed deployments, you can enable the authorization system using:

<Tabs>
  <TabItem value="yaml" label="application.yaml" default>
```yaml
camunda.security.authorizations.enabled: true
```
  </TabItem>
  <TabItem value="env" label="Environment variables">
```yaml
CAMUNDA_SECURITY_AUTHORIZATIONS_ENABLED=true
```
  </TabItem>
  <TabItem value="helm" label="Helm values">
```yaml
orchestration.security.authorizations.enabled=true
```
  </TabItem>
</Tabs>

### Behavior when authorization is disabled

The shared authorization service skips resource-ID and property-based permission
checks for every resource type. These checks return an authorized result instead
of denying access.

## Security considerations

Certain permissions grant powerful capabilities and should be assigned with caution. It is critical to ensure that only trusted users and clients are granted these permissions to maintain the security and integrity of your system.

### `CREATE` permission for the Resource (deployment)

Granting `CREATE` permission on the **Resource** is equivalent to allowing remote code execution. When a user deploys a BPMN model, it can contain executable code in script tasks, service tasks, or listeners that will be run by the process engine.

Only grant this permission to users and clients who are fully trusted to deploy and execute code in your environment.

### `CREATE`/`UPDATE` permissions for the User

The `CREATE` and `UPDATE` permissions for the **User** resource are highly sensitive. When a user's password is set or changed via Admin, there are no security controls enforced, such as password complexity policies.

This permission should only be assigned to trusted administrators.

### System access permissions

Permissions that control system access are particularly security-sensitive.
This includes CRUD operations to the following resources:

- System
- User
- Group
- Role
- Mapping rule
- Tenant

These permissions should be strictly limited to trusted system administrators who are responsible for managing user access control.

### `REVEAL` permission for the Secret

`READ` and `REVEAL` on the `SECRET` resource are not interchangeable. `READ` lets a caller see that a secret reference exists, for example, in a `POST /v2/secrets/list` response. `REVEAL` lets a caller resolve a reference to its actual value.

`REVEAL` is never implied by `READ`, and it is never granted automatically alongside it. In particular, a blanket "`READ` for all resources" grant, like the built-in `readonly-admin` role uses, does not extend to `SECRET:REVEAL`. Of the built-in roles, only `admin` is granted `SECRET:REVEAL` by default; see [Default roles](#default-roles).

Because `REVEAL` exposes secret values, grant it only to trusted users and clients.

### Authorization disabled and secret resolution

When authorization is disabled (see [Behavior when authorization is disabled](#behavior-when-authorization-is-disabled)), `POST /v2/secrets/resolve` does not enforce `SECRET:REVEAL`, and `POST /v2/secrets/list` does not enforce `SECRET:READ`. Resolve returns values for references the store resolves; list returns the matching references.

### `ANSWER` permission for the Probe

`PROBE:ANSWER` on a probe ID lets a worker collect the [probes](../probes.md) sent to that probe ID, with the secret values their input references already injected. The worker needs no `SECRET` permission for this: the cluster checks `SECRET:READ` on the client that creates the probe instead, on the full reference of each secret the input references, such as `camunda.secrets.awsKey`, or on `*`.

So `ANSWER` on a probe ID means receiving the secrets of every probe with that probe ID, and `ANSWER` on `*` means receiving the secrets of every probe. Grant `ANSWER` only to the workers that serve a probe ID. The built-in `connectors` role has `ANSWER` on `*`, so assign it only to connector runtimes.

### No validation of owner and resource IDs

When you create an authorization, the Orchestration Cluster validates the owner depending on the `ownerType`. For `USER`, `ROLE`, `GROUP`, and `MAPPING_RULE`, the owner must exist in Admin. For `CLIENT`, the owner is not validated.

The Orchestration Cluster does not validate whether the resource exists when creating an authorization.

- This behavior lets you create authorizations for entities outside of the system (for example OIDC users) or for entities that will be created in the future (for example creating process definition authorizations before the process is deployed).

- However, you should keep this in mind when setting up new users, groups, roles, and so on, and verify that the ID of the new entity does not accidentally match an existing authorization.

### Process-level vs. task-level task permissions

When configuring access to user tasks, keep the following in mind:

- Granting `READ_USER_TASK` or `UPDATE_USER_TASK` on `Process Definition` gives broad access to all user tasks for that process definition.
- These process‑level permissions override task‑level checks: if a user has the required process‑level permission, the engine does not evaluate `User Task` authorizations for the same operation.

For most scenarios:

- Assign process‑level task permissions only to trusted roles such as task managers or administrators.
- Use `User Task` property‑based authorizations (and the default Task Worker role) to limit regular task workers to tasks where they are assignee, candidate user, or in a candidate group.

### Definition XML covers the entire deployed resource

A deployed BPMN or DMN file is a single resource. A file can contain multiple processes or decisions, and the endpoints that return definition XML return the entire file, not just the requested definition. These endpoints include:

- `GET /v2/process-definitions/{processDefinitionKey}/xml`
- `GET /v2/decision-definitions/{decisionDefinitionKey}/xml`
- `GET /v2/decision-requirements/{decisionRequirementsKey}/xml`

As a result, a user or client with read access to one process or decision definition in a file can also read the other definitions contained in that file, including their model content. This applies only to the XML. Read access to one definition does not grant any other permissions for the other definitions, such as permission to create or modify their instances.

The authorization model for these endpoints varies by resource:

- For processes, `READ_PROCESS_DEFINITION` on `PROCESS_DEFINITION` is checked against the requested process. No permission exists for the BPMN file as a whole.
- For decisions, `DECISION_REQUIREMENTS_DEFINITION:READ` controls access to a DMN file as a whole. The `GET /v2/decision-requirements/{decisionRequirementsKey}/xml` endpoint requires this permission. The `GET /v2/decision-definitions/{decisionDefinitionKey}/xml` endpoint requires `READ_DECISION_DEFINITION` for the requested decision and returns the XML of the DMN file containing it.

If you need to keep the model content of definitions separate, deploy the definitions in separate files (resources) rather than combining them in a single file.

## Default roles

Camunda provides predefined roles to simplify access management:

| Role ID              | Purpose                                                               | Typical authorizations                                                                                                                                                                                                                                                                                                                                           |
| :------------------- | :-------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **admin**            | Full control over all Orchestration Cluster resources and components. | All permissions for all resources: `READ`, `CREATE`, `UPDATE`, `DELETE`, including `ACCESS` to all web components and `REVEAL` on `SECRET`.                                                                                                                                                                                                                      |
| **app-integrations** | Technical role for executing app integration calls.                   | `READ_PROCESS_DEFINITION` on Process Definition (`*`), `CREATE_PROCESS_INSTANCE`, `READ_PROCESS_INSTANCE`, `UPDATE_PROCESS_INSTANCE` on Process Definition (`*`), `READ_USER_TASK`, `UPDATE_USER_TASK`, `CLAIM_USER_TASK`, `COMPLETE_USER_TASK` on Process Definition (`*`), `CREATE` on Document                                                                |
| **connectors**       | Technical role for executing connector calls.                         | `READ_PROCESS_DEFINITION`, `READ_PROCESS_INSTANCE`, `CREATE_PROCESS_INSTANCE`, `UPDATE_PROCESS_INSTANCE` on Process Definition (`*`), `CREATE` on Message (`*`), `CREATE`, `READ`, and `DELETE` on Document (`*`), `READ` on Cluster Variable (`*`), `EVALUATE` on Expression (`*`), `REVEAL` on Secret (`*`), `READ` on Resource (`*`), `ANSWER` on Probe (`*`) |
| **readonly-admin**   | Audit-focused users who need read-only access across the cluster.     | `READ` for all resources, including `READ_PROCESS_DEFINITION`, `READ_PROCESS_INSTANCE`, `READ_USER_TASK`, etc. Does not include `REVEAL` on `SECRET`.                                                                                                                                                                                                            |
| **rpa**              | Role for RPA workers.                                                 | `READ` on Resource (`*`), `UPDATE_PROCESS_INSTANCE` on Process Definition (`*`)                                                                                                                                                                                                                                                                                  |
| **task-worker**      | Default role for task workers to handle their own user tasks.         | Property-based `User Task` authorizations on properties `assignee`, `candidateUsers`, `candidateGroups` with permissions `READ`, `CLAIM`, `COMPLETE` (one authorization per property).                                                                                                                                                                           |

### Role assignment in SaaS

- **admin**: Automatically assigned to organization owner and admin.
- **connectors**: Automatically assigned to Connector Runtime in cluster deployment.
- **app-integrations**: Automatically assigned to app integration clients in cluster deployment.
- **readonly-admin**: Automatically assigned to Camunda Support agents for support cases.

## Common authorization use cases

### Web component access

Users need specific permissions to access Orchestration Cluster web components:

- UI access: Resource type `Component` and a resource key identifying the component:
  - `operate` for Operate access
  - `tasklist` for Tasklist access
  - `admin` for Admin access
  - `identity` for Admin access (deprecated - please use `admin` instead)
  - `*` for access to all components
- Without these permissions, users cannot access the components.

#### Tasklist authorization model

Tasklist uses the Orchestration Cluster authorization model, including process-level permissions on `Process Definition` and task-level authorizations on `USER_TASK` (with property-based access control). For Tasklist-specific behavior and recommended patterns, see [User task authorization in Tasklist](../../tasklist/user-task-authorization.md).

:::note
Tasklist V1 and its user task access restrictions (based on BPMN assignee, candidate users, and candidate groups) were removed in Camunda 8.10. If you're migrating from an earlier version, configure the appropriate `Process Definition` and `USER_TASK` authorizations to control who can see, claim, and complete tasks.
:::

### Resource-level access

This section describes authorization for domain resources (such as process and decision definitions), not access to UI components or APIs. Users need additional permissions to access specific resources within web components:

- Process-related: Resource type `Process Definition`

  - `READ_PROCESS_DEFINITION` to view process models
  - `CREATE_PROCESS_INSTANCE` to start new processes
  - `UPDATE_PROCESS_INSTANCE` to update running instances
  - `MODIFY_PROCESS_INSTANCE` to modify running instances
  - `CANCEL_PROCESS_INSTANCE` to cancel running instances
  - `DELETE_PROCESS_INSTANCE` to delete completed instances
  - `SUSPEND_PROCESS_INSTANCE` to suspend or resume running instances

- Decision-related: Resource type `Decision Definition`
  - `READ_DECISION_DEFINITION` to view DMN models
  - `CREATE_DECISION_INSTANCE` to execute decisions

### API access

When implementing your own integrations (for example, using a Camunda client), consider the following:

- Job workers: Resource type `Process Definition`
  - `UPDATE_PROCESS_INSTANCE` to activate or complete jobs for the targeted process definitions
