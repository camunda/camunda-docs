---
id: command-reference
title: "Command reference"
sidebar_label: "Command reference"
description: "Complete reference of all Camunda 8 CLI (c8ctl) commands, flags, resources, and aliases, auto-generated from the command registry."
---

<!-- Auto-generated from COMMAND_REGISTRY in the c8ctl repo. Do not edit manually or in camunda-docs.
     This page is the source of truth in c8ctl and is synced to camunda-docs automatically.
     Run: node --experimental-strip-types scripts/sync-readme-commands.ts --docs -->

## Global Flags

These flags are accepted by every command.

| Flag               | Type    | Required | Description                                                                                             |
| ------------------ | ------- | -------- | ------------------------------------------------------------------------------------------------------- |
| `--help` / `-h`    | boolean |          | Show help                                                                                               |
| `--version` / `-v` | string  |          | Show CLI version, or filter by process definition version on supported commands                         |
| `--profile`        | string  |          | Use a specific profile                                                                                  |
| `--dry-run`        | boolean |          | Preview the API request without executing                                                               |
| `--verbose`        | boolean |          | Show verbose output                                                                                     |
| `--quiet` / `-q`   | boolean |          | Hide informational and success messages                                                                 |
| `--fields`         | string  |          | Comma-separated list of fields to display                                                               |
| `--json`           | boolean |          | Force JSON output for this invocation (does not persist; overrides session state and C8CTL_OUTPUT_MODE) |
| `--yes` / `-y`     | boolean |          | Skip confirmation prompts                                                                               |

## Resource Aliases

| Alias  | Resource             |
| ------ | -------------------- |
| `auth` | `authorization`      |
| `ei`   | `element-instance`   |
| `inc`  | `incident`           |
| `mr`   | `mapping-rule`       |
| `msg`  | `message`            |
| `pd`   | `process-definition` |
| `pi`   | `process-instance`   |
| `ut`   | `user-task`          |
| `vars` | `variable`           |
| `var`  | `variable`           |
| `ws`   | `wait-state`         |

## Search Flags

These flags are available on `list` and `search` commands.

| Flag          | Type    | Required | Description                                                                 |
| ------------- | ------- | -------- | --------------------------------------------------------------------------- |
| `--sortBy`    | string  |          | Sort results by field                                                       |
| `--asc`       | boolean |          | Sort ascending                                                              |
| `--desc`      | boolean |          | Sort descending                                                             |
| `--limit`     | string  |          | Maximum number of results                                                   |
| `--between`   | string  |          | Date range filter (e.g. 2024-01-01..2024-12-31, ..2024-12-31, 2024-01-01..) |
| `--dateField` | string  |          | Date field for --between filter                                             |

## Commands

### `list`

List resources

**Resources:** pi (process-instance), pd (process-definition), ut (user-task), inc (incident), jobs, profiles (profile), plugins (plugin), users (user), roles (role), groups (group), tenants (tenant), auth (authorization), mapping-rules (mapping-rule), cluster-variables (cluster-variable), secrets (secret)

**Verb-level flags:**

| Flag    | Type    | Required | Description                         |
| ------- | ------- | -------- | ----------------------------------- |
| `--all` | boolean |          | List all (disable pagination limit) |

**Resource-specific flags:**

<details>
<summary><code>process-definition</code> (<code>pd</code>)</summary>

| Flag                    | Type    | Required | Description                                                      |
| ----------------------- | ------- | -------- | ---------------------------------------------------------------- |
| `--bpmnProcessId`       | string  |          | Filter by BPMN process ID                                        |
| `--id`                  | string  |          | Filter by BPMN process ID (alias)                                |
| `--processDefinitionId` | string  |          | Filter by process definition ID                                  |
| `--name`                | string  |          | Filter by name                                                   |
| `--key`                 | string  |          | Filter by key                                                    |
| `--iid`                 | string  |          | Case-insensitive filter by BPMN process ID                       |
| `--iname`               | string  |          | Case-insensitive filter by name                                  |
| `--newest`              | boolean |          | Newest first (by version, then key), so --limit keeps the newest |

</details>

<details>
<summary><code>process-instance</code> (<code>pi</code>)</summary>

| Flag                         | Type   | Required | Description                                                         |
| ---------------------------- | ------ | -------- | ------------------------------------------------------------------- |
| `--businessId`               | string |          | Filter by Business ID (Camunda 8.9+)                                |
| `--bpmnProcessId`            | string |          | Filter by BPMN process ID                                           |
| `--id`                       | string |          | Filter by BPMN process ID (alias)                                   |
| `--processDefinitionId`      | string |          | Filter by process definition ID                                     |
| `--processDefinitionKey`     | string |          | Filter by process definition key                                    |
| `--state`                    | string |          | Filter by state (ACTIVE, COMPLETED, etc; list: any for every state) |
| `--key`                      | string |          | Filter by key                                                       |
| `--parentProcessInstanceKey` | string |          | Filter by parent process instance key                               |
| `--iid`                      | string |          | Case-insensitive filter by BPMN process ID                          |

</details>

<details>
<summary><code>user-task</code> (<code>ut</code>)</summary>

| Flag                     | Type   | Required | Description                                 |
| ------------------------ | ------ | -------- | ------------------------------------------- |
| `--state`                | string |          | Filter by state (list: any for every state) |
| `--assignee`             | string |          | Filter by assignee                          |
| `--processInstanceKey`   | string |          | Filter by process instance key              |
| `--processDefinitionKey` | string |          | Filter by process definition key            |
| `--elementId`            | string |          | Filter by element ID                        |
| `--iassignee`            | string |          | Case-insensitive filter by assignee         |

</details>

<details>
<summary><code>incident</code> (<code>inc</code>)</summary>

| Flag                     | Type    | Required | Description                                                                                                                               |
| ------------------------ | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `--state`                | string  |          | Filter by state                                                                                                                           |
| `--processInstanceKey`   | string  |          | Filter by process instance key                                                                                                            |
| `--processDefinitionKey` | string  |          | Filter by process definition key                                                                                                          |
| `--bpmnProcessId`        | string  |          | Filter by BPMN process ID                                                                                                                 |
| `--id`                   | string  |          | Filter by BPMN process ID (alias)                                                                                                         |
| `--processDefinitionId`  | string  |          | Filter by process definition ID                                                                                                           |
| `--errorType`            | string  |          | Filter by error type                                                                                                                      |
| `--errorMessage`         | string  |          | Filter by error message                                                                                                                   |
| `--ierrorMessage`        | string  |          | Case-insensitive filter by error message                                                                                                  |
| `--iid`                  | string  |          | Case-insensitive filter by BPMN process ID                                                                                                |
| `--includeCalled`        | boolean |          | Also include incidents of the process and decision instances that --processInstanceKey called (combined with other filters: Camunda 8.9+) |

</details>

<details>
<summary><code>jobs</code></summary>

| Flag                     | Type   | Required | Description                         |
| ------------------------ | ------ | -------- | ----------------------------------- |
| `--state`                | string |          | Filter by state                     |
| `--type`                 | string |          | Filter by job type                  |
| `--processInstanceKey`   | string |          | Filter by process instance key      |
| `--processDefinitionKey` | string |          | Filter by process definition key    |
| `--itype`                | string |          | Case-insensitive filter by job type |

</details>

<details>
<summary><code>user</code></summary>

| Flag         | Type   | Required | Description        |
| ------------ | ------ | -------- | ------------------ |
| `--username` | string |          | Filter by username |
| `--name`     | string |          | Filter by name     |
| `--email`    | string |          | Filter by email    |

</details>

<details>
<summary><code>role</code></summary>

| Flag       | Type   | Required | Description       |
| ---------- | ------ | -------- | ----------------- |
| `--roleId` | string |          | Filter by role ID |
| `--name`   | string |          | Filter by name    |

</details>

<details>
<summary><code>group</code></summary>

| Flag        | Type   | Required | Description        |
| ----------- | ------ | -------- | ------------------ |
| `--groupId` | string |          | Filter by group ID |
| `--name`    | string |          | Filter by name     |

</details>

<details>
<summary><code>tenant</code></summary>

| Flag         | Type   | Required | Description         |
| ------------ | ------ | -------- | ------------------- |
| `--tenantId` | string |          | Filter by tenant ID |
| `--name`     | string |          | Filter by name      |

</details>

<details>
<summary><code>authorization</code> (<code>auth</code>)</summary>

| Flag             | Type   | Required | Description             |
| ---------------- | ------ | -------- | ----------------------- |
| `--ownerId`      | string |          | Filter by owner ID      |
| `--ownerType`    | string |          | Filter by owner type    |
| `--resourceType` | string |          | Filter by resource type |
| `--resourceId`   | string |          | Filter by resource ID   |

</details>

<details>
<summary><code>mapping-rule</code> (<code>mr</code>)</summary>

| Flag              | Type   | Required | Description               |
| ----------------- | ------ | -------- | ------------------------- |
| `--mappingRuleId` | string |          | Filter by mapping rule ID |
| `--name`          | string |          | Filter by name            |
| `--claimName`     | string |          | Filter by claim name      |
| `--claimValue`    | string |          | Filter by claim value     |

</details>

**Examples:**

```bash
c8 list pi                                                  # List process instances
c8 list pd                                                  # List process definitions
c8 list pd --iname='*order*'                                # List process definitions by name, case-insensitive
c8 list ut --assignee=john                                  # List the open user tasks assigned to john
c8 list jobs --type='*service*'                             # List jobs with type containing "service"
c8 list inc --processInstanceKey=2251799813685249 --includeCalled  # List incidents of a process instance and the instances it called
c8 list users                                               # List users
c8 list cluster-variables                                   # List cluster variables
c8 list secrets                                             # List secret references (names only; Camunda 8.10+)
```

---

### `search`

Search variables, element instances, wait states, message subscriptions and other resources with filters, or search several resources at once for one text (business ID, variable value or key)

**Resources:** pi (process-instance), pd (process-definition), ut (user-task), inc (incident), jobs, vars (variable), users (user), roles (role), groups (group), tenants (tenant), auth (authorization), mapping-rules (mapping-rule), ws (wait-state), ei (element-instance), message-subscriptions (message-subscription), cluster-variables (cluster-variable)

**Resource-specific flags:**

<details>
<summary><code>process-definition</code> (<code>pd</code>)</summary>

| Flag                    | Type    | Required | Description                                                      |
| ----------------------- | ------- | -------- | ---------------------------------------------------------------- |
| `--bpmnProcessId`       | string  |          | Filter by BPMN process ID                                        |
| `--id`                  | string  |          | Filter by BPMN process ID (alias)                                |
| `--processDefinitionId` | string  |          | Filter by process definition ID                                  |
| `--name`                | string  |          | Filter by name                                                   |
| `--key`                 | string  |          | Filter by key                                                    |
| `--iid`                 | string  |          | Case-insensitive filter by BPMN process ID                       |
| `--iname`               | string  |          | Case-insensitive filter by name                                  |
| `--newest`              | boolean |          | Newest first (by version, then key), so --limit keeps the newest |

</details>

<details>
<summary><code>process-instance</code> (<code>pi</code>)</summary>

| Flag                         | Type   | Required | Description                                                         |
| ---------------------------- | ------ | -------- | ------------------------------------------------------------------- |
| `--businessId`               | string |          | Filter by Business ID (Camunda 8.9+)                                |
| `--bpmnProcessId`            | string |          | Filter by BPMN process ID                                           |
| `--id`                       | string |          | Filter by BPMN process ID (alias)                                   |
| `--processDefinitionId`      | string |          | Filter by process definition ID                                     |
| `--processDefinitionKey`     | string |          | Filter by process definition key                                    |
| `--state`                    | string |          | Filter by state (ACTIVE, COMPLETED, etc; list: any for every state) |
| `--key`                      | string |          | Filter by key                                                       |
| `--parentProcessInstanceKey` | string |          | Filter by parent process instance key                               |
| `--iid`                      | string |          | Case-insensitive filter by BPMN process ID                          |

</details>

<details>
<summary><code>user-task</code> (<code>ut</code>)</summary>

| Flag                     | Type   | Required | Description                                 |
| ------------------------ | ------ | -------- | ------------------------------------------- |
| `--state`                | string |          | Filter by state (list: any for every state) |
| `--assignee`             | string |          | Filter by assignee                          |
| `--processInstanceKey`   | string |          | Filter by process instance key              |
| `--processDefinitionKey` | string |          | Filter by process definition key            |
| `--elementId`            | string |          | Filter by element ID                        |
| `--iassignee`            | string |          | Case-insensitive filter by assignee         |

</details>

<details>
<summary><code>incident</code> (<code>inc</code>)</summary>

| Flag                     | Type    | Required | Description                                                                                                                               |
| ------------------------ | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `--state`                | string  |          | Filter by state                                                                                                                           |
| `--processInstanceKey`   | string  |          | Filter by process instance key                                                                                                            |
| `--processDefinitionKey` | string  |          | Filter by process definition key                                                                                                          |
| `--bpmnProcessId`        | string  |          | Filter by BPMN process ID                                                                                                                 |
| `--id`                   | string  |          | Filter by BPMN process ID (alias)                                                                                                         |
| `--processDefinitionId`  | string  |          | Filter by process definition ID                                                                                                           |
| `--errorType`            | string  |          | Filter by error type                                                                                                                      |
| `--errorMessage`         | string  |          | Filter by error message                                                                                                                   |
| `--ierrorMessage`        | string  |          | Case-insensitive filter by error message                                                                                                  |
| `--iid`                  | string  |          | Case-insensitive filter by BPMN process ID                                                                                                |
| `--includeCalled`        | boolean |          | Also include incidents of the process and decision instances that --processInstanceKey called (combined with other filters: Camunda 8.9+) |

</details>

<details>
<summary><code>jobs</code></summary>

| Flag                     | Type   | Required | Description                         |
| ------------------------ | ------ | -------- | ----------------------------------- |
| `--state`                | string |          | Filter by state                     |
| `--type`                 | string |          | Filter by job type                  |
| `--processInstanceKey`   | string |          | Filter by process instance key      |
| `--processDefinitionKey` | string |          | Filter by process definition key    |
| `--itype`                | string |          | Case-insensitive filter by job type |

</details>

<details>
<summary><code>variable</code> (<code>var</code>, <code>vars</code>)</summary>

| Flag                   | Type    | Required | Description                                 |
| ---------------------- | ------- | -------- | ------------------------------------------- |
| `--name`               | string  |          | Filter by variable name                     |
| `--value`              | string  |          | Filter by value                             |
| `--processInstanceKey` | string  |          | Filter by process instance key              |
| `--scopeKey`           | string  |          | Filter by scope key                         |
| `--fullValue`          | boolean |          | Return full variable values (not truncated) |
| `--iname`              | string  |          | Case-insensitive filter by name             |
| `--ivalue`             | string  |          | Case-insensitive filter by value            |

</details>

<details>
<summary><code>user</code></summary>

| Flag         | Type   | Required | Description        |
| ------------ | ------ | -------- | ------------------ |
| `--username` | string |          | Filter by username |
| `--name`     | string |          | Filter by name     |
| `--email`    | string |          | Filter by email    |

</details>

<details>
<summary><code>role</code></summary>

| Flag       | Type   | Required | Description       |
| ---------- | ------ | -------- | ----------------- |
| `--roleId` | string |          | Filter by role ID |
| `--name`   | string |          | Filter by name    |

</details>

<details>
<summary><code>group</code></summary>

| Flag        | Type   | Required | Description        |
| ----------- | ------ | -------- | ------------------ |
| `--groupId` | string |          | Filter by group ID |
| `--name`    | string |          | Filter by name     |

</details>

<details>
<summary><code>tenant</code></summary>

| Flag         | Type   | Required | Description         |
| ------------ | ------ | -------- | ------------------- |
| `--tenantId` | string |          | Filter by tenant ID |
| `--name`     | string |          | Filter by name      |

</details>

<details>
<summary><code>authorization</code> (<code>auth</code>)</summary>

| Flag             | Type    | Required | Description                                                                 |
| ---------------- | ------- | -------- | --------------------------------------------------------------------------- |
| `--ownerId`      | string  |          | Filter by owner ID                                                          |
| `--ownerType`    | string  |          | Filter by owner type                                                        |
| `--resourceType` | string  |          | Filter by resource type                                                     |
| `--resourceId`   | string  |          | Filter by resource ID                                                       |
| `--own`          | boolean |          | Only the authorizations of the authenticated user or client (Camunda 8.10+) |

</details>

<details>
<summary><code>mapping-rule</code> (<code>mr</code>)</summary>

| Flag              | Type   | Required | Description               |
| ----------------- | ------ | -------- | ------------------------- |
| `--mappingRuleId` | string |          | Filter by mapping rule ID |
| `--name`          | string |          | Filter by name            |
| `--claimName`     | string |          | Filter by claim name      |
| `--claimValue`    | string |          | Filter by claim value     |

</details>

<details>
<summary><code>wait-state</code> (<code>ws</code>)</summary>

| Flag                              | Type   | Required | Description                                                                   |
| --------------------------------- | ------ | -------- | ----------------------------------------------------------------------------- |
| `--processInstanceKey` / `-k`     | string |          | Filter by process instance key                                                |
| `--rootProcessInstanceKey` / `-r` | string |          | Filter by root process instance key                                           |
| `--elementInstanceKey` / `-e`     | string |          | Filter by element instance key                                                |
| `--elementId`                     | string |          | Filter by element ID (supports wildcards, e.g. `*Task*`)                      |
| `--elementType`                   | string |          | Filter by BPMN element type (e.g. SERVICE_TASK, USER_TASK, CALL_ACTIVITY)     |
| `--waitStateType`                 | string |          | Filter by wait state type (JOB, MESSAGE, TIMER, CONDITION, USER_TASK, SIGNAL) |

</details>

<details>
<summary><code>element-instance</code> (<code>ei</code>)</summary>

| Flag                          | Type   | Required | Description                                                               |
| ----------------------------- | ------ | -------- | ------------------------------------------------------------------------- |
| `--processInstanceKey` / `-k` | string |          | Filter by process instance key                                            |
| `--processDefinitionKey`      | string |          | Filter by process definition key                                          |
| `--elementId`                 | string |          | Filter by element ID (supports wildcards on Camunda 8.10+, e.g. `*Task*`) |
| `--elementType`               | string |          | Filter by BPMN element type (e.g. SERVICE_TASK, USER_TASK, CALL_ACTIVITY) |
| `--state`                     | string |          | Filter by state (ACTIVE, COMPLETED, TERMINATED)                           |

</details>

<details>
<summary><code>message-subscription</code></summary>

| Flag                          | Type   | Required | Description                                              |
| ----------------------------- | ------ | -------- | -------------------------------------------------------- |
| `--processInstanceKey` / `-k` | string |          | Filter by process instance key                           |
| `--messageName`               | string |          | Filter by message name (supports wildcards)              |
| `--correlationKey`            | string |          | Filter by correlation key (supports wildcards)           |
| `--state`                     | string |          | Filter by state (CREATED, CORRELATED, DELETED, MIGRATED) |

</details>

<details>
<summary><code>cluster-variable</code></summary>

| Flag          | Type    | Required | Description                                            |
| ------------- | ------- | -------- | ------------------------------------------------------ |
| `--name`      | string  |          | Filter by name (supports wildcards)                    |
| `--value`     | string  |          | Filter by value (supports wildcards)                   |
| `--scope`     | string  |          | Filter by scope (GLOBAL, TENANT)                       |
| `--tenantId`  | string  |          | Filter by tenant ID                                    |
| `--kind`      | string  |          | Filter by kind (JSON, SECRET_REFERENCE; Camunda 8.10+) |
| `--fullValue` | boolean |          | Show full (non-truncated) values                       |

</details>

<details>
<summary><code></code></summary>

| Flag     | Type   | Required | Description                                                                                                              |
| -------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| `--text` | string |          | Search several resources for this text: business ID, variable value, or key (use for a text that equals a resource name) |

</details>

**Examples:**

```bash
c8 search order-4711                                        # Find process instances with this business ID and variables with this value
c8 search 2251799813685249                                  # Find whatever has this key, in every resource
c8 search --text=pi --json                                  # Search for a text that equals a resource name, grouped by resource
c8 search variables --name=myVar                            # Search for variables by name
c8 search variables --value=foo                             # Search for variables by value
c8 search variables --processInstanceKey=123 --fullValue    # Search variables with full values
c8 search ws --waitStateType=JOB                            # Search wait states of type JOB
c8 search ws --elementType=SERVICE_TASK                     # Search wait states on service tasks
c8 search ei --processInstanceKey=2251799813685249          # Search the element instances of a process instance
c8 search message-subscriptions --processInstanceKey=2251799813685249  # Search the message subscriptions of a process instance
c8 search cluster-variables --name='DB_*'                   # Search cluster variables by name
c8 search auth --own --resourceType=CLUSTER_VARIABLE        # Search your own authorizations on cluster variables
```

### Deprecated search forms

`search pi`, `search pd`, `search ut`, `search inc`, `search jobs` and `search users` are deprecated. They still work, with the same results as before, and print a deprecation notice on stderr (never on stdout or in `--json` output). They will be removed in the next major version. Use the `list` command with the same flags:

| Deprecated             | Use instead                |
| ---------------------- | -------------------------- |
| `c8ctl search pi …`    | `c8ctl list pi --all …`    |
| `c8ctl search pd …`    | `c8ctl list pd --newest …` |
| `c8ctl search ut …`    | `c8ctl list ut --all …`    |
| `c8ctl search inc …`   | `c8ctl list inc …`         |
| `c8ctl search jobs …`  | `c8ctl list jobs …`        |
| `c8ctl search users …` | `c8ctl list users …`       |

`--all` keeps every state, as `search` did; with `--state`, `list` filters on that state alone.

---

### `get`

Get a resource by key

**Resources:** pi (process-instance), pd (process-definition), inc (incident), topology, form, user, role, group, tenant, auth (authorization), mapping-rule, cluster-variable

**Positional arguments:**

- **process-definition:** `<key>` (required)
- **process-instance:** `<key>` (required)
- **incident:** `<key>` (required)
- **user:** `<username>` (required)
- **role:** `<roleId>` (required)
- **group:** `<groupId>` (required)
- **tenant:** `<tenantId>` (required)
- **authorization:** `<authorizationKey>` (required)
- **mapping-rule:** `<mappingRuleId>` (required)
- **form:** `<key>` (required)
- **cluster-variable:** `<name>` (required)

**Resource-specific flags:**

<details>
<summary><code>process-definition</code> (<code>pd</code>)</summary>

| Flag    | Type    | Required | Description                        |
| ------- | ------- | -------- | ---------------------------------- |
| `--xml` | boolean |          | Get BPMN XML (process definitions) |

</details>

<details>
<summary><code>form</code></summary>

| Flag                  | Type    | Required | Description                     |
| --------------------- | ------- | -------- | ------------------------------- |
| `--userTask`          | boolean |          | Get form for user task          |
| `--ut`                | boolean |          | Alias for --userTask            |
| `--processDefinition` | boolean |          | Get form for process definition |
| `--pd`                | boolean |          | Alias for --processDefinition   |

</details>

<details>
<summary><code>process-instance</code> (<code>pi</code>)</summary>

| Flag          | Type    | Required | Description                 |
| ------------- | ------- | -------- | --------------------------- |
| `--variables` | boolean |          | Include variables in output |

</details>

<details>
<summary><code>cluster-variable</code></summary>

| Flag         | Type   | Required | Description                                     |
| ------------ | ------ | -------- | ----------------------------------------------- |
| `--tenantId` | string |          | Tenant ID (tenant scope; omit for global scope) |

</details>

**Examples:**

```bash
c8 get pi 123456                                            # Get process instance by key
c8 get pi 123456 --variables                                # Get process instance with variables
c8 get pd 123456                                            # Get process definition by key
c8 get pd 123456 --xml                                      # Get process definition XML
c8 get form 123456                                          # Get form (searches both user task and process definition)
c8 get form 123456 --ut                                     # Get form for user task only
c8 get form 123456 --pd                                     # Get start form for process definition only
c8 get user john                                            # Get user by username
c8 get cluster-variable MY_VAR --tenantId=acme              # Get a tenant-scoped cluster variable
```

---

### `create`

Create a resource (process instance, identity)

**Resources:** pi (process-instance), user, role, group, tenant, auth (authorization), mapping-rule, cluster-variable

**Positional arguments:**

- **cluster-variable:** `<name>` (required)

**Resource-specific flags:**

<details>
<summary><code>process-instance</code> (<code>pi</code>)</summary>

| Flag                    | Type    | Required | Description                                                                |
| ----------------------- | ------- | -------- | -------------------------------------------------------------------------- |
| `--processDefinitionId` | string  |          | Process definition ID (BPMN process ID)                                    |
| `--id`                  | string  |          | Process definition ID (alias for --processDefinitionId)                    |
| `--bpmnProcessId`       | string  |          | BPMN process ID (alias for --processDefinitionId)                          |
| `--businessId`          | string  |          | Business ID for the process instance (Camunda 8.9+)                        |
| `--variables`           | string  |          | JSON variables (or @file.json / @- to read from file/stdin)                |
| `--startElementId`      | string  |          | Start the instance at this element instead of the start event (repeatable) |
| `--awaitCompletion`     | boolean |          | Wait for process to complete                                               |
| `--fetchVariables`      | boolean |          | Fetch result variables on completion                                       |
| `--requestTimeout`      | string  |          | Await timeout in milliseconds                                              |

</details>

<details>
<summary><code>user</code></summary>

| Flag         | Type   | Required | Description   |
| ------------ | ------ | -------- | ------------- |
| `--username` | string |          | Username      |
| `--name`     | string |          | Display name  |
| `--email`    | string |          | Email address |
| `--password` | string |          | Password      |

</details>

<details>
<summary><code>role</code></summary>

| Flag       | Type   | Required | Description  |
| ---------- | ------ | -------- | ------------ |
| `--roleId` | string |          | Role ID      |
| `--name`   | string |          | Display name |

</details>

<details>
<summary><code>group</code></summary>

| Flag        | Type   | Required | Description  |
| ----------- | ------ | -------- | ------------ |
| `--groupId` | string |          | Group ID     |
| `--name`    | string |          | Display name |

</details>

<details>
<summary><code>tenant</code></summary>

| Flag         | Type   | Required | Description  |
| ------------ | ------ | -------- | ------------ |
| `--tenantId` | string |          | Tenant ID    |
| `--name`     | string |          | Display name |

</details>

<details>
<summary><code>mapping-rule</code> (<code>mr</code>)</summary>

| Flag              | Type   | Required | Description     |
| ----------------- | ------ | -------- | --------------- |
| `--mappingRuleId` | string |          | Mapping rule ID |
| `--name`          | string |          | Display name    |
| `--claimName`     | string |          | Claim name      |
| `--claimValue`    | string |          | Claim value     |

</details>

<details>
<summary><code>cluster-variable</code></summary>

| Flag         | Type   | Required | Description                                                               |
| ------------ | ------ | -------- | ------------------------------------------------------------------------- |
| `--value`    | string | Yes      | JSON object value (or @file.json / @- to read from file/stdin)            |
| `--metadata` | string |          | JSON object of string/number metadata (or @file.json / @-; Camunda 8.10+) |
| `--tenantId` | string |          | Tenant ID (tenant scope; omit for global scope)                           |
| `--kind`     | string |          | Variable kind (JSON, SECRET_REFERENCE; default JSON; Camunda 8.10+)       |

</details>

<details>
<summary><code>authorization</code> (<code>auth</code>)</summary>

| Flag             | Type   | Required | Description                 |
| ---------------- | ------ | -------- | --------------------------- |
| `--ownerId`      | string | Yes      | Authorization owner ID      |
| `--ownerType`    | string | Yes      | Authorization owner type    |
| `--resourceType` | string | Yes      | Authorization resource type |
| `--resourceId`   | string | Yes      | Authorization resource ID   |
| `--permissions`  | string | Yes      | Comma-separated permissions |

</details>

**Examples:**

```bash
c8 create pi --id=myProcess --businessId=order-123          # Create a process instance with a Business ID
c8 create pi --id=myProcess --awaitCompletion               # Create and await completion
c8 create pi --id=myProcess --startElementId=Activity_1 --startElementId=Activity_2  # Create a process instance starting at specific elements
c8 create user --username=john --name='John Doe' --email=john@example.com --password=secret  # Create a user
c8 create cluster-variable MY_VAR --value='{"url":"https://example.org"}'  # Create a global cluster variable
```

---

### `delete`

Delete a resource by key. Deleting a process definition stops new instances from starting and drains it: running instances finish first, then the definition is removed. History is kept unless you pass --deleteHistory (Camunda 8.9+), which deletes the history of process and decision requirements definitions and is ignored for other resources (forms, ...).

**Usage:** `c8 delete <resource> <key>`

**Resources:** pd (process-definition), resource, user, role, group, tenant, auth (authorization), mapping-rule, cluster-variable

**Positional arguments:**

- **process-definition:** `<key>` (optional)
- **resource:** `<key>` (required)
- **user:** `<username>` (required)
- **role:** `<roleId>` (required)
- **group:** `<groupId>` (required)
- **tenant:** `<tenantId>` (required)
- **authorization:** `<authorizationKey>` (required)
- **mapping-rule:** `<mappingRuleId>` (required)
- **cluster-variable:** `<name>` (required)

**Resource-specific flags:**

<details>
<summary><code>cluster-variable</code></summary>

| Flag         | Type   | Required | Description                                     |
| ------------ | ------ | -------- | ----------------------------------------------- |
| `--tenantId` | string |          | Tenant ID (tenant scope; omit for global scope) |

</details>

<details>
<summary><code>process-definition</code> (<code>pd</code>)</summary>

| Flag                    | Type    | Required | Description                                                                                         |
| ----------------------- | ------- | -------- | --------------------------------------------------------------------------------------------------- |
| `--processDefinitionId` | string  |          | Delete every version of this BPMN process ID (or one with --version)                                |
| `--tenantId`            | string  |          | Tenant ID (only with --processDefinitionId)                                                         |
| `--deleteHistory`       | boolean |          | Also delete the historic data of the definition, once its running instances finished (Camunda 8.9+) |

</details>

<details>
<summary><code>resource</code></summary>

| Flag              | Type    | Required | Description                                                                                                                        |
| ----------------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `--deleteHistory` | boolean |          | Also delete the historic data (process and decision requirements definitions; ignored for forms and other resources; Camunda 8.9+) |

</details>

**Examples:**

```bash
c8 delete user john                                         # Delete user
c8 delete pd 2251799813685249                               # Delete one process definition version (running instances finish first)
c8 delete pd --processDefinitionId order-process --yes      # Delete every version of a process ID
c8 delete resource 2251799813686001                         # Delete a deployed resource (decision requirements, form, ...) by key
```

---

### `cancel`

Cancel a process instance

**Usage:** `c8 cancel <resource> <key>`

**Resources:** pi (process-instance)

**Positional arguments:**

- **process-instance:** `<key>` (required)

---

### `suspend`

Suspend a process instance (Camunda 8.10+) or process definition versions (Camunda 8.11+)

**Usage:** `c8 suspend <resource> [key]`

**Resources:** pi (process-instance), pd (process-definition)

**Positional arguments:**

- **process-instance:** `<key>` (required)
- **process-definition:** `<key>` (optional)

**Resource-specific flags:**

<details>
<summary><code>process-definition</code> (<code>pd</code>)</summary>

| Flag                        | Type    | Required | Description                                                                       |
| --------------------------- | ------- | -------- | --------------------------------------------------------------------------------- |
| `--processDefinitionId`     | string  |          | Select by BPMN process ID instead of key (all versions unless --version is given) |
| `--tenantId`                | string  |          | Tenant ID (only with --processDefinitionId)                                       |
| `--includeProcessInstances` | boolean |          | Also suspend or resume the running instances through a batch operation            |

</details>

**Examples:**

```bash
c8 suspend pd 2251799813685249                              # Suspend one process definition version by key
c8 suspend pd --processDefinitionId order-process --version 2 --includeProcessInstances  # Suspend a version by process ID and its running instances
```

---

### `resume`

Resume a suspended process instance (Camunda 8.10+) or process definition versions (Camunda 8.11+)

**Usage:** `c8 resume <resource> [key]`

**Resources:** pi (process-instance), pd (process-definition)

**Positional arguments:**

- **process-instance:** `<key>` (required)
- **process-definition:** `<key>` (optional)

**Resource-specific flags:**

<details>
<summary><code>process-definition</code> (<code>pd</code>)</summary>

| Flag                        | Type    | Required | Description                                                                       |
| --------------------------- | ------- | -------- | --------------------------------------------------------------------------------- |
| `--processDefinitionId`     | string  |          | Select by BPMN process ID instead of key (all versions unless --version is given) |
| `--tenantId`                | string  |          | Tenant ID (only with --processDefinitionId)                                       |
| `--includeProcessInstances` | boolean |          | Also suspend or resume the running instances through a batch operation            |

</details>

**Examples:**

```bash
c8 resume pd 2251799813685249                               # Resume one process definition version by key
c8 resume pd --processDefinitionId order-process --version 2 --includeProcessInstances  # Resume a version by process ID and its instances
```

---

### `migrate`

Migrate a process instance, or all active instances of a definition (batch), to another process definition

**Usage:** `c8 migrate <resource> [key]`

**Resources:** pi (process-instance)

**Positional arguments:**

- **process-instance:** `<key>` (optional)

**Flags:**

| Flag                           | Type   | Required | Description                                                                                            |
| ------------------------------ | ------ | -------- | ------------------------------------------------------------------------------------------------------ |
| `--targetProcessDefinitionKey` | string | Yes      | Key of the process definition to migrate to                                                            |
| `--map`                        | string |          | Element mapping as sourceElementId=targetElementId (repeatable)                                        |
| `--processDefinitionKey`       | string |          | Batch mode: migrate all active instances of this source process definition key (omit the instance key) |

**Examples:**

```bash
c8 migrate pi 2251799813685249 --targetProcessDefinitionKey 2251799813686001 --map Task_A=Task_A2  # Migrate a process instance to a new definition
```

---

### `modify`

Modify a running process instance by activating elements, terminating element instances or moving tokens, or move tokens in all active instances of a definition (batch)

**Usage:** `c8 modify <resource> [key]`

**Resources:** pi (process-instance)

**Positional arguments:**

- **process-instance:** `<key>` (optional)

**Flags:**

| Flag                     | Type   | Required | Description                                                                                                                           |
| ------------------------ | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `--activate`             | string |          | Element ID to activate (repeatable)                                                                                                   |
| `--terminate`            | string |          | Element instance key, or element ID for all its active instances (Camunda 8.9+), to terminate (repeatable)                            |
| `--move`                 | string |          | Move as sourceElementId=targetElementId, or sourceElementInstanceKey=targetElementId (repeatable; Camunda 8.9+ for a single instance) |
| `--instructions`         | string |          | Full modification instructions as JSON (or @file.json / @- to read from file/stdin), for ancestor scopes and variables                |
| `--processDefinitionKey` | string |          | Batch mode: move tokens in all active instances of this process definition key (omit the instance key; --move by element ID only)     |
| `--operationReference`   | string |          | Optional operation reference (positive integer)                                                                                       |

**Examples:**

```bash
c8 modify pi 2251799813685249 --move Task_Charge=Task_Review  # Move a process instance's token to another element
```

---

### `await`

Create and await process instance completion (server-side waiting)

**Usage:** `c8 await <resource>`

**Resources:** pi (process-instance)

**Flags:**

| Flag                    | Type    | Required | Description                                                                |
| ----------------------- | ------- | -------- | -------------------------------------------------------------------------- |
| `--processDefinitionId` | string  |          | Process definition ID (BPMN process ID)                                    |
| `--id`                  | string  |          | Process definition ID (alias for --processDefinitionId)                    |
| `--bpmnProcessId`       | string  |          | BPMN process ID (alias for --processDefinitionId)                          |
| `--businessId`          | string  |          | Business ID for the process instance (Camunda 8.9+)                        |
| `--variables`           | string  |          | JSON variables (or @file.json / @- to read from file/stdin)                |
| `--startElementId`      | string  |          | Start the instance at this element instead of the start event (repeatable) |
| `--fetchVariables`      | boolean |          | Fetch result variables on completion                                       |
| `--requestTimeout`      | string  |          | Await timeout in milliseconds                                              |

**Examples:**

```bash
c8 await pi --id=myProcess --businessId=claim-456           # Create with a Business ID and wait for completion
```

---

### `complete`

Complete a user task or job

**Usage:** `c8 complete <resource> <key>`

**Resources:** ut (user-task), job

**Positional arguments:**

- **user-task:** `<key>` (required)
- **job:** `<key>` (required)

**Flags:**

| Flag          | Type   | Required | Description                                                                         |
| ------------- | ------ | -------- | ----------------------------------------------------------------------------------- |
| `--variables` | string |          | JSON variables (or @file.json / @- to read from file/stdin)                         |
| `--line`      | string |          | Without a resource: list what can come next at the end of this partial command line |
| `--tokens`    | string |          | Without a resource: like --line, as comma-separated completed words                 |

---

### `fail`

Mark a job as failed with optional error message and retry count

**Resources:** job

**Positional arguments:**

- **job:** `<key>` (required)

**Flags:**

| Flag             | Type   | Required | Description       |
| ---------------- | ------ | -------- | ----------------- |
| `--retries`      | string |          | Remaining retries |
| `--errorMessage` | string |          | Error message     |

---

### `update`

Update a job (retries, timeout) or a cluster variable (value, metadata). For a job, at least one of --retries or --timeout must be provided.

**Resources:** job, cluster-variable

**Positional arguments:**

- **job:** `<key>` (required)
- **cluster-variable:** `<name>` (required)

**Resource-specific flags:**

<details>
<summary><code>job</code></summary>

| Flag                   | Type   | Required | Description                                 |
| ---------------------- | ------ | -------- | ------------------------------------------- |
| `--retries`            | string |          | New number of retries for the job           |
| `--timeout`            | string |          | New job timeout in milliseconds             |
| `--operationReference` | string |          | Optional operation reference (long integer) |

</details>

<details>
<summary><code>cluster-variable</code></summary>

| Flag         | Type   | Required | Description                                                               |
| ------------ | ------ | -------- | ------------------------------------------------------------------------- |
| `--value`    | string | Yes      | JSON object value (or @file.json / @- to read from file/stdin)            |
| `--metadata` | string |          | JSON object of string/number metadata (or @file.json / @-; Camunda 8.10+) |
| `--tenantId` | string |          | Tenant ID (tenant scope; omit for global scope)                           |

</details>

**Examples:**

```bash
c8 update job 12345 --retries 3                             # Set the retry count for a job
c8 update job 12345 --timeout 60000                         # Set the job timeout to 60 seconds
c8 update cluster-variable MY_VAR --value='{"url":"https://example.com"}'  # Replace the value of a global cluster variable
```

---

### `activate`

Activate jobs of a specific type for processing

**Resources:** jobs

**Positional arguments:**

- **jobs:** `<type>` (required)

**Flags:**

| Flag                  | Type    | Required | Description                                                                   |
| --------------------- | ------- | -------- | ----------------------------------------------------------------------------- |
| `--maxJobsToActivate` | string  |          | Maximum number of jobs to activate                                            |
| `--timeout`           | string  |          | Job timeout in milliseconds                                                   |
| `--worker`            | string  |          | Worker name                                                                   |
| `--customHeaders`     | boolean |          | Include custom headers in output                                              |
| `--fetchVariable`     | string  |          | Comma-separated variable names to fetch from the server and include in output |

---

### `resolve`

Resolve an incident (marks resolved, allows process to continue)

**Resources:** inc (incident)

**Positional arguments:**

- **incident:** `<key>` (required)

---

### `publish`

Publish a message for message correlation

**Resources:** msg (message)

**Positional arguments:**

- **message:** `<name>` (required)

**Flags:**

| Flag               | Type   | Required | Description                                                 |
| ------------------ | ------ | -------- | ----------------------------------------------------------- |
| `--correlationKey` | string |          | Correlation key                                             |
| `--variables`      | string |          | JSON variables (or @file.json / @- to read from file/stdin) |
| `--timeToLive`     | string |          | Time to live in milliseconds                                |

---

### `correlate`

Correlate a message synchronously (fails if no subscription matches; use publish to buffer). A matching message start event takes priority and starts a new instance; the returned processInstanceKey identifies one affected instance — the message may have correlated to further instances whose keys are not returned.

**Resources:** msg (message)

**Positional arguments:**

- **message:** `<name>` (required)

**Flags:**

| Flag               | Type   | Required | Description                                                 |
| ------------------ | ------ | -------- | ----------------------------------------------------------- |
| `--correlationKey` | string | Yes      | Correlation key                                             |
| `--variables`      | string |          | JSON variables (or @file.json / @- to read from file/stdin) |

---

### `set`

Set variables on an element instance (process instance or flow element scope). Variables are propagated to the outermost scope by default; use --local to restrict to the specified scope.

**Usage:** `c8 set variable <key>`

**Resources:** variable

**Positional arguments:**

- **variable:** `<key>` (required)

**Flags:**

| Flag          | Type    | Required | Description                                                                            |
| ------------- | ------- | -------- | -------------------------------------------------------------------------------------- |
| `--variables` | string  | Yes      | JSON object of variables to set, or @file.json / @- to read from file/stdin (required) |
| `--local`     | boolean |          | Set variables in local scope only (default: propagate to outermost scope)              |

**Examples:**

```bash
c8 set variable 2251799813685249 --variables='{"status":"approved"}'  # Set variables on a process instance
c8 set variable 2251799813685249 --variables='{"x":1}' --local  # Set variables in local scope only
```

---

### `deploy`

Deploy files to Camunda (auto-discovers deployable files in directories). When deploying a directory that is inside a Camunda project (a parent directory contains a camunda.json or .process-application marker), the entire project root is deployed. Explicit file paths are not expanded.

**Usage:** `c8 deploy [path...]`

**Flags:**

| Flag               | Type    | Required | Description                                                                                                                                                   |
| ------------------ | ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--force`          | boolean |          | Deploy any file type, ignoring the default extension allow-list                                                                                               |
| `--extensions`     | string  |          | Comma-separated list of additional file extensions to include when scanning directories (e.g. .md,.txt). Explicit file paths bypass the extension allow-list. |
| `--all-extensions` | boolean |          | Include all server-supported file extensions during directory discovery                                                                                       |

**Examples:**

```bash
c8 deploy ./my-process.bpmn                                 # Deploy a BPMN file
c8 deploy                                                   # Deploy from current directory (detects Camunda project root)
```

---

### `run`

Deploy and start a process instance from a BPMN file

**Usage:** `c8 run <path>`

**Flags:**

| Flag           | Type    | Required | Description                                                     |
| -------------- | ------- | -------- | --------------------------------------------------------------- |
| `--businessId` | string  |          | Business ID for the process instance (Camunda 8.9+)             |
| `--variables`  | string  |          | JSON variables (or @file.json / @- to read from file/stdin)     |
| `--force`      | boolean |          | Deploy any file type, ignoring the default extension allow-list |

**Examples:**

```bash
c8 run ./my-process.bpmn --businessId=order-123             # Deploy and start a process with a Business ID
```

---

### `assign`

Assign a resource to a target (--to-user, --to-group, etc.)

**Usage:** `c8 assign <resource> <id>`

**Resources:** role, user, group, mapping-rule

**Positional arguments:**

- **role:** `<roleId>` (required)
- **user:** `<username>` (required)
- **group:** `<groupId>` (required)
- **mapping-rule:** `<mappingRuleId>` (required)

**Flags:**

| Flag                | Type   | Required | Description            |
| ------------------- | ------ | -------- | ---------------------- |
| `--to-user`         | string |          | Target user ID         |
| `--to-group`        | string |          | Target group ID        |
| `--to-tenant`       | string |          | Target tenant ID       |
| `--to-mapping-rule` | string |          | Target mapping rule ID |

**Examples:**

```bash
c8 assign role admin --to-user=john                         # Assign role to user
```

---

### `unassign`

Unassign a resource from a target (--from-user, --from-group, etc.)

**Usage:** `c8 unassign <resource> <id>`

**Resources:** role, user, group, mapping-rule

**Positional arguments:**

- **role:** `<roleId>` (required)
- **user:** `<username>` (required)
- **group:** `<groupId>` (required)
- **mapping-rule:** `<mappingRuleId>` (required)

**Flags:**

| Flag                  | Type   | Required | Description            |
| --------------------- | ------ | -------- | ---------------------- |
| `--from-user`         | string |          | Source user ID         |
| `--from-group`        | string |          | Source group ID        |
| `--from-tenant`       | string |          | Source tenant ID       |
| `--from-mapping-rule` | string |          | Source mapping rule ID |

**Examples:**

```bash
c8 unassign role admin --from-user=john                     # Unassign role from user
```

---

### `watch`

Watch files for changes and auto-deploy

**Usage:** `c8 watch [path...]`

**Aliases:** `w`

**Flags:**

| Flag                    | Type    | Required | Description                                                                                        |
| ----------------------- | ------- | -------- | -------------------------------------------------------------------------------------------------- |
| `--force`               | boolean |          | Continue watching after all deployment errors                                                      |
| `--extensions`          | string  |          | Comma-separated list of additional file extensions to watch (merged with defaults, e.g. .md,.txt)  |
| `--all-extensions`      | boolean |          | Watch all server-supported file extensions                                                         |
| `--project`             | boolean |          | Watch and deploy the entire Camunda project (requires camunda.json or .process-application marker) |
| `--process-application` | boolean |          | Alias for --project (deprecated)                                                                   |
| `--pa`                  | boolean |          | Alias for --project (deprecated)                                                                   |

**Examples:**

```bash
c8 watch ./src                                              # Watch directory for changes
```

---

### `open`

Open Camunda web app in browser

**Usage:** `c8 open <app>`

**Resources:** operate, tasklist, modeler, optimize

**Examples:**

```bash
c8 open operate                                             # Open Camunda Operate in browser
c8 open tasklist                                            # Open Camunda Tasklist in browser
c8 open operate --profile=prod                              # Open Operate using a specific profile
```

---

### `add`

Add a profile

**Resources:** profile

**Positional arguments:**

- **profile:** `<name>` (required)

**Flags:**

| Flag                | Type    | Required | Description                                                                                              |
| ------------------- | ------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `--baseUrl`         | string  |          | Cluster base URL                                                                                         |
| `--clientId`        | string  |          | OAuth client ID                                                                                          |
| `--clientSecret`    | string  |          | OAuth client secret                                                                                      |
| `--audience`        | string  |          | OAuth audience                                                                                           |
| `--oAuthUrl`        | string  |          | OAuth token URL                                                                                          |
| `--scope`           | string  |          | OAuth scope (space-separated)                                                                            |
| `--defaultTenantId` | string  |          | Default tenant ID                                                                                        |
| `--username`        | string  |          | Basic authentication username                                                                            |
| `--password`        | string  |          | Basic authentication password                                                                            |
| `--from-file`       | string  |          | Import from .env file                                                                                    |
| `--from-env`        | boolean |          | Import from environment variables                                                                        |
| `--header`          | string  |          | Custom HTTP header attached to every request made under this profile (format: "Name: value", repeatable) |
| `--exactBaseUrl`    | boolean |          | Use --baseUrl exactly as given for every request, without appending /v2                                  |

---

### `remove`

Remove a profile (alias: rm)

**Usage:** `c8 remove profile <name>`

**Aliases:** `rm`

**Resources:** profile

**Positional arguments:**

- **profile:** `<name>` (optional)

**Flags:**

| Flag     | Type    | Required | Description          |
| -------- | ------- | -------- | -------------------- |
| `--none` | boolean |          | Clear active profile |

---

### `load`

Load a c8ctl plugin (npm registry or URL)

**Usage:** `c8 load plugin [name|--from url]`

**Resources:** plugin

**Positional arguments:**

- **plugin:** `<package>` (optional)

**Flags:**

| Flag      | Type    | Required | Description                                                      |
| --------- | ------- | -------- | ---------------------------------------------------------------- |
| `--from`  | string  |          | Load plugin from URL                                             |
| `--force` | boolean |          | Modify the plugin store even while it holds unregistered plugins |

**Examples:**

```bash
c8 load plugin my-plugin                                    # Load plugin from npm registry
c8 load plugin --from https://github.com/org/plugin         # Load plugin from URL
```

---

### `unload`

Unload a c8ctl plugin (npm uninstall wrapper)

**Usage:** `c8 unload plugin <name>`

**Aliases:** `rm`

**Resources:** plugin

**Positional arguments:**

- **plugin:** `<package>` (required)

**Flags:**

| Flag      | Type    | Required | Description                                                                         |
| --------- | ------- | -------- | ----------------------------------------------------------------------------------- |
| `--force` | boolean |          | Remove an unregistered plugin, or unload while the store holds unregistered plugins |

---

### `upgrade`

Upgrade a plugin (respects source type)

**Usage:** `c8 upgrade plugin <name> [version]`

**Resources:** plugin

**Positional arguments:**

- **plugin:** `<package>` (required), `<version>` (optional)

**Flags:**

| Flag      | Type    | Required | Description                                                      |
| --------- | ------- | -------- | ---------------------------------------------------------------- |
| `--force` | boolean |          | Modify the plugin store even while it holds unregistered plugins |

**Examples:**

```bash
c8 upgrade plugin my-plugin                                 # Upgrade plugin to latest version
c8 upgrade plugin my-plugin 1.2.3                           # Upgrade plugin to a specific version (source-aware)
```

---

### `downgrade`

Downgrade a plugin to a specific version

**Usage:** `c8 downgrade plugin <name> <version>`

**Resources:** plugin

**Positional arguments:**

- **plugin:** `<package>` (required), `<version>` (required)

**Flags:**

| Flag      | Type    | Required | Description                                                      |
| --------- | ------- | -------- | ---------------------------------------------------------------- |
| `--force` | boolean |          | Modify the plugin store even while it holds unregistered plugins |

---

### `sync`

Synchronize plugins from registry (rebuild/reinstall)

**Resources:** plugin

**Flags:**

| Flag      | Type    | Required | Description                                                      |
| --------- | ------- | -------- | ---------------------------------------------------------------- |
| `--force` | boolean |          | Modify the plugin store even while it holds unregistered plugins |

**Examples:**

```bash
c8 sync plugin                                              # Synchronize plugins
```

---

### `init`

Create a new plugin from the TypeScript or JavaScript template

**Resources:** plugin

**Positional arguments:**

- **plugin:** `<name>` (optional)

**Flags:**

| Flag   | Type    | Required | Description                                                                      |
| ------ | ------- | -------- | -------------------------------------------------------------------------------- |
| `--js` | boolean |          | Scaffold a JavaScript plugin (// @ts-check, no build step) instead of TypeScript |

**Examples:**

```bash
c8 init plugin my-plugin                                    # Create new plugin from template (c8ctl-plugin-my-plugin)
c8 init plugin my-plugin --js                               # Create a JavaScript plugin type-checked with // @ts-check
```

---

### `doctor`

Surface plugin-loading collisions detected at startup (#363). Reports loaded plugins with their command names, and any first-registration-wins drops (plugin-name or command-name).

**Resources:** plugin

**Examples:**

```bash
c8 doctor plugin                                            # List loaded plugins and any load-time collisions
c8 doctor plugin --json                                     # Machine-readable doctor output
```

---

### `use`

Set active profile or tenant

**Usage:** `c8 use profile|tenant`

**Resources:** profile, tenant

**Positional arguments:**

- **profile:** `<name>` (optional)
- **tenant:** `<tenantId>` (optional)

**Flags:**

| Flag     | Type    | Required | Description                 |
| -------- | ------- | -------- | --------------------------- |
| `--none` | boolean |          | Clear active profile/tenant |

**Examples:**

```bash
c8 use profile prod                                         # Set active profile
c8 use tenant --none                                        # Clear active tenant
```

---

### `output`

Show or set output format

**Usage:** `c8 output [json|text]`

**Resources:** json, text

**Examples:**

```bash
c8 output json                                              # Switch to JSON output
```

---

### `completion`

Generate shell completion script

**Usage:** `c8 completion bash|zsh|fish|install`

**Resources:** bash, zsh, fish, install

**Resource-specific flags:**

<details>
<summary><code>install</code></summary>

| Flag      | Type   | Required | Description                                        |
| --------- | ------ | -------- | -------------------------------------------------- |
| `--shell` | string |          | Shell to install completions for (bash, zsh, fish) |

</details>

**Examples:**

```bash
c8 completion bash                                          # Generate bash completion script
c8 completion install                                       # Auto-detect shell and install completions (auto-refreshes on upgrade)
c8 completion install --shell zsh                           # Install completions for a specific shell
```

---

### `extension`

Manage runtime extensions: point c8ctl at an OpenAPI spec (URL, file, or a path on the profile's host) to get a command namespace for its API

**Usage:** `c8 extension add|list|update|remove|set-endpoint|unset-endpoint`

**Resources:** add, list, update, remove, set-endpoint, unset-endpoint

**Positional arguments:**

- **set-endpoint:** `<name>` (required)
- **unset-endpoint:** `<name>` (required)
- **add:** `<name>` (required)
- **update:** `<name>` (optional)
- **remove:** `<name>` (required)

**Resource-specific flags:**

<details>
<summary><code>add</code></summary>

| Flag         | Type    | Required | Description                                                                                             |
| ------------ | ------- | -------- | ------------------------------------------------------------------------------------------------------- |
| `--spec`     | string  | Yes      | OpenAPI spec (JSON or YAML): an http(s) URL, a file, or a root-relative path (/…) on the profile's host |
| `--base-url` | string  |          | Where the API is (default: the spec's servers[0].url); a root-relative path for a profile-relative spec |
| `--operator` | boolean |          | Deprecated, no effect: operator operations are always cached; pass --operator when you run one          |
| `--force`    | boolean |          | Replace an installed extension of the same name                                                         |

</details>

<details>
<summary><code>list</code></summary>

| Flag             | Type    | Required | Description                                      |
| ---------------- | ------- | -------- | ------------------------------------------------ |
| `--check`        | boolean |          | Check each spec for upstream changes             |
| `--all-profiles` | boolean |          | Show every profile's endpoint for each extension |

</details>

<details>
<summary><code>update</code></summary>

| Flag    | Type    | Required | Description                      |
| ------- | ------- | -------- | -------------------------------- |
| `--all` | boolean |          | Update every installed extension |

</details>

<details>
<summary><code>set-endpoint</code></summary>

| Flag             | Type    | Required | Description                                                                                            |
| ---------------- | ------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `--base-url`     | string  |          | The extension API for this profile: an http(s) URL, or a root-relative path (/…) on the profile's host |
| `--clientId`     | string  |          | OAuth client ID                                                                                        |
| `--clientSecret` | string  |          | OAuth client secret                                                                                    |
| `--audience`     | string  |          | OAuth audience                                                                                         |
| `--oAuthUrl`     | string  |          | OAuth token URL                                                                                        |
| `--scope`        | string  |          | OAuth scope (space-separated)                                                                          |
| `--username`     | string  |          | Basic authentication username                                                                          |
| `--password`     | string  |          | Basic authentication password                                                                          |
| `--header`       | string  |          | Custom HTTP header for this endpoint (format: "Name: value", repeatable)                               |
| `--no-auth`      | boolean |          | Send no credentials to this endpoint                                                                   |

</details>

**Examples:**

```bash
c8 extension add billing --spec https://billing.example.com/openapi.json  # Add an extension from an OpenAPI spec URL
c8 billing invoices list                                    # Run a command of an extension
c8 extension set-endpoint billing --profile prod --base-url https://billing.example.com/api  # Point one profile at its own endpoint for an extension
```

---

### `cluster-api`

Call any Orchestration Cluster API operation; run 'c8ctl cluster-api --help' for the list

**Usage:** `c8 cluster-api <command> [args]`

**Flags:**

| Flag                            | Type    | Required | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------- | ------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--body`                        | string  |          | Request body as JSON, or @\<file> to read it from a file (operations with a body)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `--file`                        | string  |          | File to upload, repeatable (multipart operations: deployment create, document create, documents create)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--elements`                    | string  |          | Request body field of activateAdHocSubProcessActivities (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `--cancelRemainingInstances`    | string  |          | Request body field of activateAdHocSubProcessActivities (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `--password`                    | string  |          | Request body field of createAdminUser, createUser, updateUser (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--username`                    | string  |          | Request body field of createAdminUser, createUser (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--name`                        | string  |          | Request body field of createAdminUser, createGlobalClusterVariable, createGroup, updateGroup, createMappingRule, updateMappingRule, correlateMessage, publishMessage, createRole, updateRole, createTenant, updateTenant, createTenantClusterVariable, createUser, updateUser (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--email`                       | string  |          | Request body field of createAdminUser, createUser, updateUser (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--sort`                        | string  |          | Request body field of searchAgentDefinitions, searchAgentInstanceHistory, searchAgentInstances, searchAuditLogs, searchAuthorizations, searchBatchOperationItems, searchBatchOperations, searchCases, searchClientsForGroup, searchClientsForRole, searchClientsForTenant, searchClusterVariables, searchCorrelatedMessageSubscriptions, searchDecisionDefinitions, searchDecisionInstances, searchDecisionRequirements, searchElementInstanceIncidents, searchElementInstanceWaitStates, searchElementInstances, searchGlobalTaskListeners, searchGroupIdsForTenant, searchGroups, searchGroupsForRole, searchIncidents, searchJobs, searchMappingRule, searchMappingRulesForGroup, searchMappingRulesForRole, searchMappingRulesForTenant, searchMessageSubscriptions, searchOwnAuthorizations, getProcessDefinitionInstanceStatistics, getProcessDefinitionInstanceVersionStatistics, searchProcessDefinitions, searchProcessInstanceIncidents, getProcessInstanceStatisticsByDefinition, getProcessInstanceStatisticsByError, searchProcessInstances, searchResources, searchRoles, searchRolesForGroup, searchRolesForTenant, searchTenants, searchUserTaskAuditLogs, searchUserTaskEffectiveVariables, searchUserTaskVariables, searchUserTasks, searchUsers, searchUsersForGroup, searchUsersForRole, searchUsersForTenant, searchVariableHistory, searchVariables (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                    |
| `--filter`                      | string  |          | Request body field of searchAgentDefinitions, searchAgentInstanceHistory, searchAgentInstances, searchAuditLogs, searchAuthorizations, searchBatchOperationItems, searchBatchOperations, searchCases, searchClusterVariables, searchCorrelatedMessageSubscriptions, searchDecisionDefinitions, searchDecisionInstances, deleteDecisionInstancesBatchOperation, searchDecisionRequirements, searchElementInstanceIncidents, searchElementInstanceWaitStates, searchElementInstances, searchGlobalTaskListeners, searchGroups, searchIncidents, resolveIncidentsBatchOperation, getJobErrorStatistics, getJobTimeSeriesStatistics, getJobTypeStatistics, getJobWorkerStatistics, searchJobs, updateJobsBatchOperation, searchMappingRule, searchMappingRulesForGroup, searchMappingRulesForRole, searchMappingRulesForTenant, searchMessageSubscriptions, searchOwnAuthorizations, getProcessDefinitionInstanceVersionStatistics, getProcessDefinitionMessageSubscriptionStatistics, getProcessDefinitionStatistics, searchProcessDefinitionVariableNames, searchProcessDefinitions, searchProcessInstanceIncidents, getProcessInstanceStatisticsByDefinition, searchProcessInstances, cancelProcessInstancesBatchOperation, deleteProcessInstancesBatchOperation, migrateProcessInstancesBatchOperation, modifyProcessInstancesBatchOperation, resumeProcessInstancesBatchOperation, suspendProcessInstancesBatchOperation, searchResources, searchRoles, searchRolesForGroup, searchRolesForTenant, listSecrets, searchTenants, searchUserTaskAuditLogs, searchUserTaskEffectiveVariables, searchUserTaskVariables, searchUserTasks, searchUsers, searchUsersForRole, searchVariableHistory, searchVariables (--body wins on conflict) |
| `--page`                        | string  |          | Request body field of searchAgentDefinitions, searchAgentInstanceHistory, searchAgentInstances, searchAuditLogs, searchAuthorizations, searchBatchOperationItems, searchBatchOperations, searchCases, searchClientsForGroup, searchClientsForRole, searchClientsForTenant, searchClusterVariables, searchCorrelatedMessageSubscriptions, searchDecisionDefinitions, searchDecisionInstances, searchDecisionRequirements, searchElementInstanceIncidents, searchElementInstanceWaitStates, searchElementInstances, searchGlobalTaskListeners, searchGroupIdsForTenant, searchGroups, searchGroupsForRole, searchIncidents, getJobErrorStatistics, getJobTimeSeriesStatistics, getJobTypeStatistics, getJobWorkerStatistics, searchJobs, searchMappingRule, searchMappingRulesForGroup, searchMappingRulesForRole, searchMappingRulesForTenant, searchMessageSubscriptions, searchOwnAuthorizations, getProcessDefinitionInstanceStatistics, getProcessDefinitionInstanceVersionStatistics, getProcessDefinitionMessageSubscriptionStatistics, searchProcessDefinitionVariableNames, searchProcessDefinitions, searchProcessInstanceIncidents, getProcessInstanceStatisticsByDefinition, getProcessInstanceStatisticsByError, searchProcessInstances, searchResources, searchRoles, searchRolesForGroup, searchRolesForTenant, searchTenants, searchUserTaskAuditLogs, searchUserTaskEffectiveVariables, searchUserTaskVariables, searchUserTasks, searchUsers, searchUsersForGroup, searchUsersForRole, searchUsersForTenant, searchVariableHistory, searchVariables (--body wins on conflict)                                                                                                                                          |
| `--elementInstanceKey`          | string  |          | Request body field of createAgentInstance, updateAgentInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--jobKey`                      | string  |          | Request body field of createAgentInstance, updateAgentInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--jobLeaseToken`               | string  |          | Request body field of createAgentInstance, updateAgentInstance, completeJob, failJob, updateJob, throwJobError (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--history`                     | string  |          | Request body field of createAgentInstance, updateAgentInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--status`                      | string  |          | Request body field of updateAgentInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `--overrides`                   | string  |          | Request body field of restoreAsClusterAdmin (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--from`                        | string  |          | Query parameter of getGlobalJobStatistics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `--to`                          | string  |          | Query parameter of getGlobalJobStatistics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `--backupIds`                   | string  |          | Request body field of restoreAsClusterAdmin, restore (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--ownerId`                     | string  |          | Request body field of createAuthorization, updateAuthorization (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--ownerType`                   | string  |          | Request body field of createAuthorization, updateAuthorization (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--resourceId`                  | string  |          | Request body field of createAuthorization, updateAuthorization (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--resourceType`                | string  |          | Request body field of createAuthorization, updateAuthorization (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--permissionTypes`             | string  |          | Request body field of createAuthorization, updateAuthorization (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--resourcePropertyName`        | string  |          | Request body field of createAuthorization, updateAuthorization (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--offset`                      | string  |          | Request body field of addClock (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--timestamp`                   | string  |          | Request body field of pinClock (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--replicationLagThreshold`     | string  |          | Request body field of triggerClusterRebalance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--replicationTimeout`          | string  |          | Request body field of triggerClusterRebalance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--maxTransferAttempts`         | string  |          | Request body field of triggerClusterRebalance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--leaderWaitTimeout`           | string  |          | Request body field of triggerClusterRebalance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--tenantId`                    | string  |          | Query parameter of getUsageMetrics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--processDefinitionKey`        | string  |          | Request body field of evaluateConditionals, resumeProcessDefinitions, suspendProcessDefinitions, createProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `--variables`                   | string  |          | Request body field of evaluateConditionals, evaluateDecision, createElementInstanceVariables, evaluateExpression, completeJob, failJob, throwJobError, correlateMessage, publishMessage, createProcessInstance, broadcastSignal, completeUserTask (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--decisionDefinitionId`        | string  |          | Request body field of evaluateDecision (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `--decisionDefinitionKey`       | string  |          | Request body field of evaluateDecision (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `--operationReference`          | string  |          | Request body field of deleteDecisionInstance, deleteDecisionInstancesBatchOperation, createElementInstanceVariables, resolveIncident, resolveIncidentsBatchOperation, updateJob, updateJobsBatchOperation, cancelProcessInstance, createProcessInstance, deleteProcessInstance, migrateProcessInstance, modifyProcessInstance, resumeProcessInstance, suspendProcessInstance, cancelProcessInstancesBatchOperation, deleteProcessInstancesBatchOperation, migrateProcessInstancesBatchOperation, modifyProcessInstancesBatchOperation, resumeProcessInstancesBatchOperation, suspendProcessInstancesBatchOperation, deleteResource (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--timeToLive`                  | string  |          | Request body field of createDocumentLink, publishMessage (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--local`                       | string  |          | Request body field of createElementInstanceVariables (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--expression`                  | string  |          | Request body field of evaluateExpression (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--scopeKey`                    | string  |          | Request body field of evaluateExpression (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--value`                       | string  |          | Request body field of createGlobalClusterVariable, updateGlobalClusterVariable, createTenantClusterVariable, updateTenantClusterVariable (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--metadata`                    | string  |          | Request body field of createGlobalClusterVariable, updateGlobalClusterVariable, createTenantClusterVariable, updateTenantClusterVariable (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--kind`                        | string  |          | Request body field of createGlobalClusterVariable, createTenantClusterVariable (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--id`                          | string  |          | Request body field of createGlobalTaskListener (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--eventTypes`                  | string  |          | Request body field of createGlobalTaskListener, updateGlobalTaskListener (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--type`                        | string  |          | Request body field of createGlobalTaskListener, updateGlobalTaskListener, activateJobs (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `--retries`                     | string  |          | Request body field of createGlobalTaskListener, updateGlobalTaskListener, failJob (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--afterNonGlobal`              | string  |          | Request body field of createGlobalTaskListener, updateGlobalTaskListener (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--priority`                    | string  |          | Request body field of createGlobalTaskListener, updateGlobalTaskListener (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--groupId`                     | string  |          | Request body field of createGroup (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--description`                 | string  |          | Request body field of createGroup, updateGroup, createRole, updateRole, createTenant, updateTenant (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--backupId`                    | string  |          | Request body field of takeHistoryBackup, takeHistoryBackupAsClusterAdmin, takeRuntimeBackup, takeRuntimeBackupAsClusterAdmin (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `--result`                      | string  |          | Request body field of completeJob (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--businessId`                  | string  |          | Request body field of completeJob, correlateMessage, publishMessage, createProcessInstance, assignProcessInstanceBusinessId (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--errorMessage`                | string  |          | Request body field of failJob, throwJobError (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `--retryBackOff`                | string  |          | Request body field of failJob (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--changeset`                   | string  |          | Request body field of updateJob, updateJobsBatchOperation, updateUserTask (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `--errorCode`                   | string  |          | Request body field of throwJobError (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `--worker`                      | string  |          | Request body field of activateJobs, activateProbes (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--timeout`                     | string  |          | Request body field of activateJobs (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--maxJobsToActivate`           | string  |          | Request body field of activateJobs (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--fetchVariable`               | string  |          | Request body field of activateJobs (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--requestTimeout`              | string  |          | Request body field of activateJobs, createProbe, activateProbes, createProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `--tenantIds`                   | string  |          | Request body field of activateJobs, activateProbes (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--tenantFilter`                | string  |          | Request body field of activateJobs, activateProbes (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--withLease`                   | string  |          | Request body field of activateJobs (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--mappingRuleId`               | string  |          | Request body field of createMappingRule (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `--claimName`                   | string  |          | Request body field of createMappingRule, updateMappingRule (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `--claimValue`                  | string  |          | Request body field of createMappingRule, updateMappingRule (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `--correlationKey`              | string  |          | Request body field of correlateMessage, publishMessage (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `--messageId`                   | string  |          | Request body field of publishMessage (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--outcome`                     | string  |          | Request body field of answerProbe (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--data`                        | string  |          | Request body field of answerProbe (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--message`                     | string  |          | Request body field of answerProbe (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--probeId`                     | string  |          | Request body field of createProbe (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--input`                       | string  |          | Request body field of createProbe (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--probeIds`                    | string  |          | Request body field of activateProbes (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--maxProbesToActivate`         | string  |          | Request body field of activateProbes (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--includeProcessInstances`     | string  |          | Request body field of resumeProcessDefinitions, suspendProcessDefinitions (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `--processDefinitionId`         | string  |          | Request body field of resumeProcessDefinitions, suspendProcessDefinitions, createProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `--processDefinitionVersion`    | string  |          | Request body field of resumeProcessDefinitions, suspendProcessDefinitions, createProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `--startInstructions`           | string  |          | Request body field of createProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--runtimeInstructions`         | string  |          | Request body field of createProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--awaitCompletion`             | string  |          | Request body field of createProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--fetchVariables`              | string  |          | Request body field of createProcessInstance, lookupUserTask (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--tags`                        | string  |          | Request body field of createProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--processDefinitionVersionTag` | string  |          | Request body field of createProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--targetProcessDefinitionKey`  | string  |          | Request body field of migrateProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `--mappingInstructions`         | string  |          | Request body field of migrateProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `--activateInstructions`        | string  |          | Request body field of modifyProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--moveInstructions`            | string  |          | Request body field of modifyProcessInstance, modifyProcessInstancesBatchOperation (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--terminateInstructions`       | string  |          | Request body field of modifyProcessInstance (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--migrationPlan`               | string  |          | Request body field of migrateProcessInstancesBatchOperation (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--deleteHistory`               | string  |          | Request body field of deleteResource (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--roleId`                      | string  |          | Request body field of createRole (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `--references`                  | string  |          | Request body field of resolveSecrets (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--signalName`                  | string  |          | Request body field of broadcastSignal (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `--assignee`                    | string  |          | Request body field of assignUserTask (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--allowOverride`               | string  |          | Request body field of assignUserTask (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--action`                      | string  |          | Request body field of assignUserTask, completeUserTask, updateUserTask (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `--includeVariables`            | string  |          | Request body field of searchUserTasks (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `--physicalTenantId`            | string  |          | Query parameter of restoreAsClusterAdmin, changeClusterModeAsClusterAdmin, deleteHistoryBackupAsClusterAdmin, getHistoryBackupAsClusterAdmin, takeHistoryBackupAsClusterAdmin, listHistoryBackupsAsClusterAdmin, deleteRuntimeBackupAsClusterAdmin, getRuntimeBackupAsClusterAdmin, takeRuntimeBackupAsClusterAdmin, deleteRuntimeBackupStateAsClusterAdmin, getRuntimeBackupStateAsClusterAdmin, syncRuntimeBackupStateAsClusterAdmin, listRuntimeBackupsAsClusterAdmin                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--dryRun`                      | string  |          | Query parameter of restoreAsClusterAdmin, changeClusterMode, changeClusterModeAsClusterAdmin, triggerClusterRebalance, restore                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `--soft`                        | string  |          | Query parameter of pauseClusterExporting, pauseExporting                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--mode`                        | string  |          | Query parameter of changeClusterMode, changeClusterModeAsClusterAdmin                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--truncateValues`              | string  |          | Query parameter of searchClusterVariables, searchUserTaskEffectiveVariables, searchUserTaskVariables, searchVariableHistory, searchVariables                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--storeId`                     | string  |          | Query parameter of createDocument, deleteDocument, getDocument, createDocumentLink, createDocuments                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `--documentId`                  | string  |          | Query parameter of createDocument                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `--contentHash`                 | string  |          | Query parameter of getDocument, createDocumentLink                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--jobType`                     | string  |          | Query parameter of getGlobalJobStatistics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `--prefix`                      | string  |          | Query parameter of listHistoryBackups, listHistoryBackupsAsClusterAdmin, listRuntimeBackups, listRuntimeBackupsAsClusterAdmin                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `--query-verbose`               | string  |          | Query parameter of listHistoryBackups, listHistoryBackupsAsClusterAdmin                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `--startTime`                   | string  |          | Query parameter of getUsageMetrics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--endTime`                     | string  |          | Query parameter of getUsageMetrics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--withTenants`                 | string  |          | Query parameter of getUsageMetrics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--spec`                        | string  |          | refresh: build the catalog from this OpenAPI spec (file path or http(s) URL)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `--reset`                       | boolean |          | refresh: drop the refreshed catalog and use the SDK's again                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--ref`                         | string  |          | refresh: git ref of the spec repository (branch, tag or SHA; default main)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `--repo`                        | string  |          | refresh: spec repository (default https://github.com/camunda/camunda.git)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `--from-cluster`                | boolean |          | refresh: use the Orchestration Cluster API spec the connected cluster serves (/v3/api-docs/Orchestration Cluster API)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

**Examples:**

```bash
c8 cluster-api process-instance get 2251799813685249        # Call an API operation directly (JSON output)
c8 cluster-api refresh --ref stable/8.9                     # Pick up operations of a newer Camunda release without upgrading c8ctl
```

Each command is generated from the SDK's spec metadata: path parameters are positionals, query parameters are flags, `--body` takes the request body as JSON (or `@file`), `--file` uploads a file to a multipart operation (repeatable). JSON responses print as JSON; XML or text responses (such as `process-definition-xml get`) print raw, and binary responses (such as `document get`) are written as bytes to stdout, so redirect them to a file. The client's default tenant is filled in where the API takes one. `--dry-run` previews the request.

**Generated commands:**

| Command                                                                                 | Operation                                           | Summary                                                     |
| --------------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| `c8ctl cluster-api ad-hoc-sub-process-activities activate <adHocSubProcessInstanceKey>` | `activateAdHocSubProcessActivities`                 | Activate activities within an ad-hoc sub-process            |
| `c8ctl cluster-api admin-user create`                                                   | `createAdminUser`                                   | Create admin user                                           |
| `c8ctl cluster-api agent-definition get <agentDefinitionKey>`                           | `getAgentDefinition`                                | Get agent definition                                        |
| `c8ctl cluster-api agent-definitions search`                                            | `searchAgentDefinitions`                            | Search agent definitions                                    |
| `c8ctl cluster-api agent-instance create`                                               | `createAgentInstance`                               | Create agent instance                                       |
| `c8ctl cluster-api agent-instance get <agentInstanceKey>`                               | `getAgentInstance`                                  | Get agent instance                                          |
| `c8ctl cluster-api agent-instance update <agentInstanceKey>`                            | `updateAgentInstance`                               | Update agent instance                                       |
| `c8ctl cluster-api agent-instance-history search <agentInstanceKey>`                    | `searchAgentInstanceHistory`                        | Search agent instance history                               |
| `c8ctl cluster-api agent-instances search`                                              | `searchAgentInstances`                              | Search agent instances                                      |
| `c8ctl cluster-api as-cluster-admin restore`                                            | `restoreAsClusterAdmin`                             | Restore one or every physical tenant from a backup          |
| `c8ctl cluster-api audit-log get <auditLogKey>`                                         | `getAuditLog`                                       | Get audit log                                               |
| `c8ctl cluster-api audit-logs search`                                                   | `searchAuditLogs`                                   | Search audit logs                                           |
| `c8ctl cluster-api authentication get`                                                  | `getAuthentication`                                 | Get current user                                            |
| `c8ctl cluster-api authorization create`                                                | `createAuthorization`                               | Create authorization                                        |
| `c8ctl cluster-api authorization delete <authorizationKey>`                             | `deleteAuthorization`                               | Delete authorization                                        |
| `c8ctl cluster-api authorization get <authorizationKey>`                                | `getAuthorization`                                  | Get authorization                                           |
| `c8ctl cluster-api authorization update <authorizationKey>`                             | `updateAuthorization`                               | Update authorization                                        |
| `c8ctl cluster-api authorizations search`                                               | `searchAuthorizations`                              | Search authorizations                                       |
| `c8ctl cluster-api batch-operation cancel <batchOperationKey>`                          | `cancelBatchOperation`                              | Cancel Batch operation                                      |
| `c8ctl cluster-api batch-operation get <batchOperationKey>`                             | `getBatchOperation`                                 | Get batch operation                                         |
| `c8ctl cluster-api batch-operation resume <batchOperationKey>`                          | `resumeBatchOperation`                              | Resume Batch operation                                      |
| `c8ctl cluster-api batch-operation suspend <batchOperationKey>`                         | `suspendBatchOperation`                             | Suspend Batch operation                                     |
| `c8ctl cluster-api batch-operation-items search`                                        | `searchBatchOperationItems`                         | Search batch operation items                                |
| `c8ctl cluster-api batch-operations search`                                             | `searchBatchOperations`                             | Search batch operations                                     |
| `c8ctl cluster-api case get <caseKey>`                                                  | `getCase`                                           | Get case                                                    |
| `c8ctl cluster-api cases search`                                                        | `searchCases`                                       | Search cases                                                |
| `c8ctl cluster-api client-from-group unassign <groupId> <clientId>`                     | `unassignClientFromGroup`                           | Unassign a client from a group                              |
| `c8ctl cluster-api client-from-tenant unassign <tenantId> <clientId>`                   | `unassignClientFromTenant`                          | Unassign a client from a tenant                             |
| `c8ctl cluster-api client-to-group assign <groupId> <clientId>`                         | `assignClientToGroup`                               | Assign a client to a group                                  |
| `c8ctl cluster-api client-to-tenant assign <tenantId> <clientId>`                       | `assignClientToTenant`                              | Assign a client to a tenant                                 |
| `c8ctl cluster-api clients-for-group search <groupId>`                                  | `searchClientsForGroup`                             | Search group clients                                        |
| `c8ctl cluster-api clients-for-role search <roleId>`                                    | `searchClientsForRole`                              | Search role clients                                         |
| `c8ctl cluster-api clients-for-tenant search <tenantId>`                                | `searchClientsForTenant`                            | Search clients for tenant                                   |
| `c8ctl cluster-api clock add`                                                           | `addClock`                                          | Add time to internal clock                                  |
| `c8ctl cluster-api clock get`                                                           | `getClock`                                          | Get internal clock                                          |
| `c8ctl cluster-api clock pin`                                                           | `pinClock`                                          | Pin internal clock (alpha)                                  |
| `c8ctl cluster-api clock reset`                                                         | `resetClock`                                        | Reset internal clock (alpha)                                |
| `c8ctl cluster-api cluster-exporting pause`                                             | `pauseClusterExporting`                             | Pause exporting across the whole cluster                    |
| `c8ctl cluster-api cluster-exporting resume`                                            | `resumeClusterExporting`                            | Resume exporting across the whole cluster                   |
| `c8ctl cluster-api cluster-exporting-status get`                                        | `getClusterExportingStatus`                         | Get exporting status of the whole cluster                   |
| `c8ctl cluster-api cluster-mode change`                                                 | `changeClusterMode`                                 | Change cluster mode                                         |
| `c8ctl cluster-api cluster-mode-as-cluster-admin change`                                | `changeClusterModeAsClusterAdmin`                   | Change the cluster mode of one or every physical tenant     |
| `c8ctl cluster-api cluster-rebalance cancel`                                            | `cancelClusterRebalance`                            | Stop the running rebalance                                  |
| `c8ctl cluster-api cluster-rebalance get`                                               | `getClusterRebalance`                               | Report the cluster's current leadership balance             |
| `c8ctl cluster-api cluster-rebalance trigger`                                           | `triggerClusterRebalance`                           | Trigger a cluster-wide leadership rebalance                 |
| `c8ctl cluster-api cluster-status get`                                                  | `getClusterStatus`                                  | Get the status of the whole cluster                         |
| `c8ctl cluster-api cluster-topology get`                                                | `getClusterTopology`                                | Get the topology of the whole cluster                       |
| `c8ctl cluster-api cluster-upgrade-status get`                                          | `getClusterUpgradeStatus`                           | Get the upgrade-readiness status of the whole cluster       |
| `c8ctl cluster-api cluster-variables search`                                            | `searchClusterVariables`                            |                                                             |
| `c8ctl cluster-api conditionals evaluate`                                               | `evaluateConditionals`                              | Evaluate root level conditional start events                |
| `c8ctl cluster-api correlated-message-subscriptions search`                             | `searchCorrelatedMessageSubscriptions`              | Search correlated message subscriptions                     |
| `c8ctl cluster-api decision evaluate`                                                   | `evaluateDecision`                                  | Evaluate decision                                           |
| `c8ctl cluster-api decision-definition get <decisionDefinitionKey>`                     | `getDecisionDefinition`                             | Get decision definition                                     |
| `c8ctl cluster-api decision-definition-xml get <decisionDefinitionKey>`                 | `getDecisionDefinitionXML`                          | Get decision definition XML                                 |
| `c8ctl cluster-api decision-definitions search`                                         | `searchDecisionDefinitions`                         | Search decision definitions                                 |
| `c8ctl cluster-api decision-instance delete <decisionEvaluationKey>`                    | `deleteDecisionInstance`                            | Delete decision instance                                    |
| `c8ctl cluster-api decision-instance get <decisionEvaluationInstanceKey>`               | `getDecisionInstance`                               | Get decision instance                                       |
| `c8ctl cluster-api decision-instances search`                                           | `searchDecisionInstances`                           | Search decision instances                                   |
| `c8ctl cluster-api decision-instances-batch-operation delete`                           | `deleteDecisionInstancesBatchOperation`             | Delete decision instances (batch)                           |
| `c8ctl cluster-api decision-requirements get <decisionRequirementsKey>`                 | `getDecisionRequirements`                           | Get decision requirements                                   |
| `c8ctl cluster-api decision-requirements search`                                        | `searchDecisionRequirements`                        | Search decision requirements                                |
| `c8ctl cluster-api decision-requirements-xml get <decisionRequirementsKey>`             | `getDecisionRequirementsXML`                        | Get decision requirements XML                               |
| `c8ctl cluster-api deployment create`                                                   | `createDeployment`                                  | Deploy resources                                            |
| `c8ctl cluster-api document create`                                                     | `createDocument`                                    | Upload document                                             |
| `c8ctl cluster-api document delete <documentId>`                                        | `deleteDocument`                                    | Delete document                                             |
| `c8ctl cluster-api document get <documentId>`                                           | `getDocument`                                       | Download document                                           |
| `c8ctl cluster-api document-link create <documentId>`                                   | `createDocumentLink`                                | Create document link                                        |
| `c8ctl cluster-api documents create`                                                    | `createDocuments`                                   | Upload multiple documents                                   |
| `c8ctl cluster-api element-instance get <elementInstanceKey>`                           | `getElementInstance`                                | Get element instance                                        |
| `c8ctl cluster-api element-instance-incidents search <elementInstanceKey>`              | `searchElementInstanceIncidents`                    | Search for incidents of a specific element instance         |
| `c8ctl cluster-api element-instance-variables create <elementInstanceKey>`              | `createElementInstanceVariables`                    | Update element instance variables                           |
| `c8ctl cluster-api element-instance-wait-states search`                                 | `searchElementInstanceWaitStates`                   | Search element instance wait states                         |
| `c8ctl cluster-api element-instances search`                                            | `searchElementInstances`                            | Search element instances                                    |
| `c8ctl cluster-api exporting pause`                                                     | `pauseExporting`                                    | Pause exporting                                             |
| `c8ctl cluster-api exporting resume`                                                    | `resumeExporting`                                   | Resume exporting                                            |
| `c8ctl cluster-api exporting-status get`                                                | `getExportingStatus`                                | Get exporting status                                        |
| `c8ctl cluster-api expression evaluate`                                                 | `evaluateExpression`                                | Evaluate an expression                                      |
| `c8ctl cluster-api form-by-key get <formKey>`                                           | `getFormByKey`                                      | Get form by key                                             |
| `c8ctl cluster-api global-cluster-variable create`                                      | `createGlobalClusterVariable`                       | Create a global-scoped cluster variable                     |
| `c8ctl cluster-api global-cluster-variable delete <name>`                               | `deleteGlobalClusterVariable`                       | Delete a global-scoped cluster variable                     |
| `c8ctl cluster-api global-cluster-variable get <name>`                                  | `getGlobalClusterVariable`                          | Get a global-scoped cluster variable                        |
| `c8ctl cluster-api global-cluster-variable update <name>`                               | `updateGlobalClusterVariable`                       | Update a global-scoped cluster variable                     |
| `c8ctl cluster-api global-job-statistics get`                                           | `getGlobalJobStatistics`                            | Global job statistics                                       |
| `c8ctl cluster-api global-task-listener create`                                         | `createGlobalTaskListener`                          | Create global user task listener                            |
| `c8ctl cluster-api global-task-listener delete <id>`                                    | `deleteGlobalTaskListener`                          | Delete global user task listener                            |
| `c8ctl cluster-api global-task-listener get <id>`                                       | `getGlobalTaskListener`                             | Get global user task listener                               |
| `c8ctl cluster-api global-task-listener update <id>`                                    | `updateGlobalTaskListener`                          | Update global user task listener                            |
| `c8ctl cluster-api global-task-listeners search`                                        | `searchGlobalTaskListeners`                         | Search global user task listeners                           |
| `c8ctl cluster-api group create`                                                        | `createGroup`                                       | Create group                                                |
| `c8ctl cluster-api group delete <groupId>`                                              | `deleteGroup`                                       | Delete group                                                |
| `c8ctl cluster-api group get <groupId>`                                                 | `getGroup`                                          | Get group                                                   |
| `c8ctl cluster-api group update <groupId>`                                              | `updateGroup`                                       | Update group                                                |
| `c8ctl cluster-api group-from-tenant unassign <tenantId> <groupId>`                     | `unassignGroupFromTenant`                           | Unassign a group from a tenant                              |
| `c8ctl cluster-api group-ids-for-tenant search <tenantId>`                              | `searchGroupIdsForTenant`                           | Search groups for tenant                                    |
| `c8ctl cluster-api group-to-tenant assign <tenantId> <groupId>`                         | `assignGroupToTenant`                               | Assign a group to a tenant                                  |
| `c8ctl cluster-api groups search`                                                       | `searchGroups`                                      | Search groups                                               |
| `c8ctl cluster-api groups-for-role search <roleId>`                                     | `searchGroupsForRole`                               | Search role groups                                          |
| `c8ctl cluster-api history-backup delete <backupId>`                                    | `deleteHistoryBackup`                               | Delete history backup                                       |
| `c8ctl cluster-api history-backup get <backupId>`                                       | `getHistoryBackup`                                  | Get history backup                                          |
| `c8ctl cluster-api history-backup take`                                                 | `takeHistoryBackup`                                 | Take a history backup                                       |
| `c8ctl cluster-api history-backup-as-cluster-admin delete <backupId>`                   | `deleteHistoryBackupAsClusterAdmin`                 | Delete a history backup across physical tenants             |
| `c8ctl cluster-api history-backup-as-cluster-admin get <backupId>`                      | `getHistoryBackupAsClusterAdmin`                    | Get a history backup across physical tenants                |
| `c8ctl cluster-api history-backup-as-cluster-admin take`                                | `takeHistoryBackupAsClusterAdmin`                   | Take a history backup on one or every physical tenant       |
| `c8ctl cluster-api history-backups list`                                                | `listHistoryBackups`                                | List history backups                                        |
| `c8ctl cluster-api history-backups-as-cluster-admin list`                               | `listHistoryBackupsAsClusterAdmin`                  | List history backups across physical tenants                |
| `c8ctl cluster-api incident get <incidentKey>`                                          | `getIncident`                                       | Get incident                                                |
| `c8ctl cluster-api incident resolve <incidentKey>`                                      | `resolveIncident`                                   | Resolve incident                                            |
| `c8ctl cluster-api incidents search`                                                    | `searchIncidents`                                   | Search incidents                                            |
| `c8ctl cluster-api incidents-batch-operation resolve`                                   | `resolveIncidentsBatchOperation`                    | Resolve related incidents (batch)                           |
| `c8ctl cluster-api job complete <jobKey>`                                               | `completeJob`                                       | Complete job                                                |
| `c8ctl cluster-api job fail <jobKey>`                                                   | `failJob`                                           | Fail job                                                    |
| `c8ctl cluster-api job update <jobKey>`                                                 | `updateJob`                                         | Update job                                                  |
| `c8ctl cluster-api job-error throw <jobKey>`                                            | `throwJobError`                                     | Throw error for job                                         |
| `c8ctl cluster-api job-error-statistics get`                                            | `getJobErrorStatistics`                             | Get error metrics for a job type                            |
| `c8ctl cluster-api job-time-series-statistics get`                                      | `getJobTimeSeriesStatistics`                        | Get time-series metrics for a job type                      |
| `c8ctl cluster-api job-type-statistics get`                                             | `getJobTypeStatistics`                              | Get job statistics by type                                  |
| `c8ctl cluster-api job-worker-statistics get`                                           | `getJobWorkerStatistics`                            | Get job statistics by worker                                |
| `c8ctl cluster-api jobs activate`                                                       | `activateJobs`                                      | Activate jobs                                               |
| `c8ctl cluster-api jobs search`                                                         | `searchJobs`                                        | Search jobs                                                 |
| `c8ctl cluster-api jobs-batch-operation update`                                         | `updateJobsBatchOperation`                          | Update jobs (batch)                                         |
| `c8ctl cluster-api license get`                                                         | `getLicense`                                        | Get license status                                          |
| `c8ctl cluster-api mapping-rule create`                                                 | `createMappingRule`                                 | Create mapping rule                                         |
| `c8ctl cluster-api mapping-rule delete <mappingRuleId>`                                 | `deleteMappingRule`                                 | Delete a mapping rule                                       |
| `c8ctl cluster-api mapping-rule get <mappingRuleId>`                                    | `getMappingRule`                                    | Get a mapping rule                                          |
| `c8ctl cluster-api mapping-rule search`                                                 | `searchMappingRule`                                 | Search mapping rules                                        |
| `c8ctl cluster-api mapping-rule update <mappingRuleId>`                                 | `updateMappingRule`                                 | Update mapping rule                                         |
| `c8ctl cluster-api mapping-rule-from-group unassign <groupId> <mappingRuleId>`          | `unassignMappingRuleFromGroup`                      | Unassign a mapping rule from a group                        |
| `c8ctl cluster-api mapping-rule-from-tenant unassign <tenantId> <mappingRuleId>`        | `unassignMappingRuleFromTenant`                     | Unassign a mapping rule from a tenant                       |
| `c8ctl cluster-api mapping-rule-to-group assign <groupId> <mappingRuleId>`              | `assignMappingRuleToGroup`                          | Assign a mapping rule to a group                            |
| `c8ctl cluster-api mapping-rule-to-tenant assign <tenantId> <mappingRuleId>`            | `assignMappingRuleToTenant`                         | Assign a mapping rule to a tenant                           |
| `c8ctl cluster-api mapping-rules-for-group search <groupId>`                            | `searchMappingRulesForGroup`                        | Search group mapping rules                                  |
| `c8ctl cluster-api mapping-rules-for-role search <roleId>`                              | `searchMappingRulesForRole`                         | Search role mapping rules                                   |
| `c8ctl cluster-api mapping-rules-for-tenant search <tenantId>`                          | `searchMappingRulesForTenant`                       | Search mapping rules for tenant                             |
| `c8ctl cluster-api message correlate`                                                   | `correlateMessage`                                  | Correlate message                                           |
| `c8ctl cluster-api message publish`                                                     | `publishMessage`                                    | Publish message                                             |
| `c8ctl cluster-api message-subscriptions search`                                        | `searchMessageSubscriptions`                        | Search message subscriptions                                |
| `c8ctl cluster-api own-authorizations search`                                           | `searchOwnAuthorizations`                           | Search own authorizations                                   |
| `c8ctl cluster-api probe answer <probeKey>`                                             | `answerProbe`                                       | Answer probe (alpha)                                        |
| `c8ctl cluster-api probe create`                                                        | `createProbe`                                       | Create probe (alpha)                                        |
| `c8ctl cluster-api probes activate`                                                     | `activateProbes`                                    | Activate probes (alpha)                                     |
| `c8ctl cluster-api process-definition get <processDefinitionKey>`                       | `getProcessDefinition`                              | Get process definition                                      |
| `c8ctl cluster-api process-definition-instance-statistics get`                          | `getProcessDefinitionInstanceStatistics`            | Get process instance statistics                             |
| `c8ctl cluster-api process-definition-instance-version-statistics get`                  | `getProcessDefinitionInstanceVersionStatistics`     | Get process instance statistics by version                  |
| `c8ctl cluster-api process-definition-message-subscription-statistics get`              | `getProcessDefinitionMessageSubscriptionStatistics` | Get message subscription statistics                         |
| `c8ctl cluster-api process-definition-statistics get <processDefinitionKey>`            | `getProcessDefinitionStatistics`                    | Get process definition statistics                           |
| `c8ctl cluster-api process-definition-variable-names search <processDefinitionKey>`     | `searchProcessDefinitionVariableNames`              | Search process definition variable names                    |
| `c8ctl cluster-api process-definition-xml get <processDefinitionKey>`                   | `getProcessDefinitionXML`                           | Get process definition XML                                  |
| `c8ctl cluster-api process-definitions resume`                                          | `resumeProcessDefinitions`                          | Resume process definitions                                  |
| `c8ctl cluster-api process-definitions search`                                          | `searchProcessDefinitions`                          | Search process definitions                                  |
| `c8ctl cluster-api process-definitions suspend`                                         | `suspendProcessDefinitions`                         | Suspend process definitions                                 |
| `c8ctl cluster-api process-instance cancel <processInstanceKey>`                        | `cancelProcessInstance`                             | Cancel process instance                                     |
| `c8ctl cluster-api process-instance create`                                             | `createProcessInstance`                             | Create process instance                                     |
| `c8ctl cluster-api process-instance delete <processInstanceKey>`                        | `deleteProcessInstance`                             | Delete process instance                                     |
| `c8ctl cluster-api process-instance get <processInstanceKey>`                           | `getProcessInstance`                                | Get process instance                                        |
| `c8ctl cluster-api process-instance migrate <processInstanceKey>`                       | `migrateProcessInstance`                            | Migrate process instance                                    |
| `c8ctl cluster-api process-instance modify <processInstanceKey>`                        | `modifyProcessInstance`                             | Modify process instance                                     |
| `c8ctl cluster-api process-instance resume <processInstanceKey>`                        | `resumeProcessInstance`                             | Resume process instance                                     |
| `c8ctl cluster-api process-instance suspend <processInstanceKey>`                       | `suspendProcessInstance`                            | Suspend process instance                                    |
| `c8ctl cluster-api process-instance-business-id assign <processInstanceKey>`            | `assignProcessInstanceBusinessId`                   | Assign business id to process instance                      |
| `c8ctl cluster-api process-instance-call-hierarchy get <processInstanceKey>`            | `getProcessInstanceCallHierarchy`                   | Get call hierarchy                                          |
| `c8ctl cluster-api process-instance-incidents resolve <processInstanceKey>`             | `resolveProcessInstanceIncidents`                   | Resolve related incidents                                   |
| `c8ctl cluster-api process-instance-incidents search <processInstanceKey>`              | `searchProcessInstanceIncidents`                    | Search related incidents                                    |
| `c8ctl cluster-api process-instance-sequence-flows get <processInstanceKey>`            | `getProcessInstanceSequenceFlows`                   | Get sequence flows                                          |
| `c8ctl cluster-api process-instance-statistics get <processInstanceKey>`                | `getProcessInstanceStatistics`                      | Get element instance statistics                             |
| `c8ctl cluster-api process-instance-statistics-by-definition get`                       | `getProcessInstanceStatisticsByDefinition`          | Get process instance statistics by definition               |
| `c8ctl cluster-api process-instance-statistics-by-error get`                            | `getProcessInstanceStatisticsByError`               | Get process instance statistics by error                    |
| `c8ctl cluster-api process-instance-wait-state-statistics get <processInstanceKey>`     | `getProcessInstanceWaitStateStatistics`             | Get wait state statistics                                   |
| `c8ctl cluster-api process-instances search`                                            | `searchProcessInstances`                            | Search process instances                                    |
| `c8ctl cluster-api process-instances-batch-operation cancel`                            | `cancelProcessInstancesBatchOperation`              | Cancel process instances (batch)                            |
| `c8ctl cluster-api process-instances-batch-operation delete`                            | `deleteProcessInstancesBatchOperation`              | Delete process instances (batch)                            |
| `c8ctl cluster-api process-instances-batch-operation migrate`                           | `migrateProcessInstancesBatchOperation`             | Migrate process instances (batch)                           |
| `c8ctl cluster-api process-instances-batch-operation modify`                            | `modifyProcessInstancesBatchOperation`              | Modify process instances (batch)                            |
| `c8ctl cluster-api process-instances-batch-operation resume`                            | `resumeProcessInstancesBatchOperation`              | Resume process instances (batch)                            |
| `c8ctl cluster-api process-instances-batch-operation suspend`                           | `suspendProcessInstancesBatchOperation`             | Suspend process instances (batch)                           |
| `c8ctl cluster-api resource delete <resourceKey>`                                       | `deleteResource`                                    | Delete resource                                             |
| `c8ctl cluster-api resource get <resourceKey>`                                          | `getResource`                                       | Get resource                                                |
| `c8ctl cluster-api resource-content get <resourceKey>`                                  | `getResourceContent`                                | Get RPA resource content (deprecated)                       |
| `c8ctl cluster-api resource-content-binary get <resourceKey>`                           | `getResourceContentBinary`                          | Get resource content as binary                              |
| `c8ctl cluster-api resources search`                                                    | `searchResources`                                   | Search resources                                            |
| `c8ctl cluster-api restore restore`                                                     | `restore`                                           | Restore from a backup                                       |
| `c8ctl cluster-api restore-status get`                                                  | `getRestoreStatus`                                  | Get the status of the restore that is currently in progress |
| `c8ctl cluster-api role create`                                                         | `createRole`                                        | Create role                                                 |
| `c8ctl cluster-api role delete <roleId>`                                                | `deleteRole`                                        | Delete role                                                 |
| `c8ctl cluster-api role get <roleId>`                                                   | `getRole`                                           | Get role                                                    |
| `c8ctl cluster-api role update <roleId>`                                                | `updateRole`                                        | Update role                                                 |
| `c8ctl cluster-api role-from-client unassign <roleId> <clientId>`                       | `unassignRoleFromClient`                            | Unassign a role from a client                               |
| `c8ctl cluster-api role-from-group unassign <roleId> <groupId>`                         | `unassignRoleFromGroup`                             | Unassign a role from a group                                |
| `c8ctl cluster-api role-from-mapping-rule unassign <roleId> <mappingRuleId>`            | `unassignRoleFromMappingRule`                       | Unassign a role from a mapping rule                         |
| `c8ctl cluster-api role-from-tenant unassign <tenantId> <roleId>`                       | `unassignRoleFromTenant`                            | Unassign a role from a tenant                               |
| `c8ctl cluster-api role-from-user unassign <roleId> <username>`                         | `unassignRoleFromUser`                              | Unassign a role from a user                                 |
| `c8ctl cluster-api role-to-client assign <roleId> <clientId>`                           | `assignRoleToClient`                                | Assign a role to a client                                   |
| `c8ctl cluster-api role-to-group assign <roleId> <groupId>`                             | `assignRoleToGroup`                                 | Assign a role to a group                                    |
| `c8ctl cluster-api role-to-mapping-rule assign <roleId> <mappingRuleId>`                | `assignRoleToMappingRule`                           | Assign a role to a mapping rule                             |
| `c8ctl cluster-api role-to-tenant assign <tenantId> <roleId>`                           | `assignRoleToTenant`                                | Assign a role to a tenant                                   |
| `c8ctl cluster-api role-to-user assign <roleId> <username>`                             | `assignRoleToUser`                                  | Assign a role to a user                                     |
| `c8ctl cluster-api roles search`                                                        | `searchRoles`                                       | Search roles                                                |
| `c8ctl cluster-api roles-for-group search <groupId>`                                    | `searchRolesForGroup`                               | Search group roles                                          |
| `c8ctl cluster-api roles-for-tenant search <tenantId>`                                  | `searchRolesForTenant`                              | Search roles for tenant                                     |
| `c8ctl cluster-api runtime-backup delete <backupId>`                                    | `deleteRuntimeBackup`                               | Delete runtime backup                                       |
| `c8ctl cluster-api runtime-backup get <backupId>`                                       | `getRuntimeBackup`                                  | Get runtime backup                                          |
| `c8ctl cluster-api runtime-backup take`                                                 | `takeRuntimeBackup`                                 | Take a runtime backup                                       |
| `c8ctl cluster-api runtime-backup-as-cluster-admin delete <backupId>`                   | `deleteRuntimeBackupAsClusterAdmin`                 | Delete a runtime backup across physical tenants             |
| `c8ctl cluster-api runtime-backup-as-cluster-admin get <backupId>`                      | `getRuntimeBackupAsClusterAdmin`                    | Get a runtime backup across physical tenants                |
| `c8ctl cluster-api runtime-backup-as-cluster-admin take`                                | `takeRuntimeBackupAsClusterAdmin`                   | Take a runtime backup on one or every physical tenant       |
| `c8ctl cluster-api runtime-backup-state delete`                                         | `deleteRuntimeBackupState`                          | Delete runtime backup state                                 |
| `c8ctl cluster-api runtime-backup-state get`                                            | `getRuntimeBackupState`                             | Get runtime backup state                                    |
| `c8ctl cluster-api runtime-backup-state sync`                                           | `syncRuntimeBackupState`                            | Force-write runtime backup state                            |
| `c8ctl cluster-api runtime-backup-state-as-cluster-admin delete`                        | `deleteRuntimeBackupStateAsClusterAdmin`            | Delete runtime backup state across physical tenants         |
| `c8ctl cluster-api runtime-backup-state-as-cluster-admin get`                           | `getRuntimeBackupStateAsClusterAdmin`               | Get runtime backup state across physical tenants            |
| `c8ctl cluster-api runtime-backup-state-as-cluster-admin sync`                          | `syncRuntimeBackupStateAsClusterAdmin`              | Force-write runtime backup state across physical tenants    |
| `c8ctl cluster-api runtime-backups list`                                                | `listRuntimeBackups`                                | List runtime backups                                        |
| `c8ctl cluster-api runtime-backups-as-cluster-admin list`                               | `listRuntimeBackupsAsClusterAdmin`                  | List runtime backups across physical tenants                |
| `c8ctl cluster-api secrets list`                                                        | `listSecrets`                                       | List secrets                                                |
| `c8ctl cluster-api secrets resolve`                                                     | `resolveSecrets`                                    | Resolve secrets                                             |
| `c8ctl cluster-api signal broadcast`                                                    | `broadcastSignal`                                   | Broadcast signal                                            |
| `c8ctl cluster-api start-process-form get <processDefinitionKey>`                       | `getStartProcessForm`                               | Get process start form                                      |
| `c8ctl cluster-api status get`                                                          | `getStatus`                                         | Get physical tenant status                                  |
| `c8ctl cluster-api system-configuration get`                                            | `getSystemConfiguration`                            | System configuration (alpha)                                |
| `c8ctl cluster-api tenant create`                                                       | `createTenant`                                      | Create tenant                                               |
| `c8ctl cluster-api tenant delete <tenantId>`                                            | `deleteTenant`                                      | Delete tenant                                               |
| `c8ctl cluster-api tenant get <tenantId>`                                               | `getTenant`                                         | Get tenant                                                  |
| `c8ctl cluster-api tenant update <tenantId>`                                            | `updateTenant`                                      | Update tenant                                               |
| `c8ctl cluster-api tenant-cluster-variable create <tenantId>`                           | `createTenantClusterVariable`                       | Create a tenant-scoped cluster variable                     |
| `c8ctl cluster-api tenant-cluster-variable delete <tenantId> <name>`                    | `deleteTenantClusterVariable`                       | Delete a tenant-scoped cluster variable                     |
| `c8ctl cluster-api tenant-cluster-variable get <tenantId> <name>`                       | `getTenantClusterVariable`                          | Get a tenant-scoped cluster variable                        |
| `c8ctl cluster-api tenant-cluster-variable update <tenantId> <name>`                    | `updateTenantClusterVariable`                       | Update a tenant-scoped cluster variable                     |
| `c8ctl cluster-api tenants search`                                                      | `searchTenants`                                     | Search tenants                                              |
| `c8ctl cluster-api topology get`                                                        | `getTopology`                                       | Get cluster topology                                        |
| `c8ctl cluster-api usage-metrics get`                                                   | `getUsageMetrics`                                   | Get usage metrics                                           |
| `c8ctl cluster-api user create`                                                         | `createUser`                                        | Create user                                                 |
| `c8ctl cluster-api user delete <username>`                                              | `deleteUser`                                        | Delete user                                                 |
| `c8ctl cluster-api user get <username>`                                                 | `getUser`                                           | Get user                                                    |
| `c8ctl cluster-api user update <username>`                                              | `updateUser`                                        | Update user                                                 |
| `c8ctl cluster-api user-from-group unassign <groupId> <username>`                       | `unassignUserFromGroup`                             | Unassign a user from a group                                |
| `c8ctl cluster-api user-from-tenant unassign <tenantId> <username>`                     | `unassignUserFromTenant`                            | Unassign a user from a tenant                               |
| `c8ctl cluster-api user-task assign <userTaskKey>`                                      | `assignUserTask`                                    | Assign user task                                            |
| `c8ctl cluster-api user-task complete <userTaskKey>`                                    | `completeUserTask`                                  | Complete user task                                          |
| `c8ctl cluster-api user-task get <userTaskKey>`                                         | `getUserTask`                                       | Get user task                                               |
| `c8ctl cluster-api user-task lookup <userTaskKey>`                                      | `lookupUserTask`                                    | Look up an active user task                                 |
| `c8ctl cluster-api user-task unassign <userTaskKey>`                                    | `unassignUserTask`                                  | Unassign user task                                          |
| `c8ctl cluster-api user-task update <userTaskKey>`                                      | `updateUserTask`                                    | Update user task                                            |
| `c8ctl cluster-api user-task-audit-logs search <userTaskKey>`                           | `searchUserTaskAuditLogs`                           | Search user task audit logs                                 |
| `c8ctl cluster-api user-task-effective-variables search <userTaskKey>`                  | `searchUserTaskEffectiveVariables`                  | Search user task effective variables                        |
| `c8ctl cluster-api user-task-form get <userTaskKey>`                                    | `getUserTaskForm`                                   | Get user task form                                          |
| `c8ctl cluster-api user-task-variables search <userTaskKey>`                            | `searchUserTaskVariables`                           | Search user task variables                                  |
| `c8ctl cluster-api user-tasks search`                                                   | `searchUserTasks`                                   | Search user tasks                                           |
| `c8ctl cluster-api user-to-group assign <groupId> <username>`                           | `assignUserToGroup`                                 | Assign a user to a group                                    |
| `c8ctl cluster-api user-to-tenant assign <tenantId> <username>`                         | `assignUserToTenant`                                | Assign a user to a tenant                                   |
| `c8ctl cluster-api users search`                                                        | `searchUsers`                                       | Search users                                                |
| `c8ctl cluster-api users-for-group search <groupId>`                                    | `searchUsersForGroup`                               | Search group users                                          |
| `c8ctl cluster-api users-for-role search <roleId>`                                      | `searchUsersForRole`                                | Search role users                                           |
| `c8ctl cluster-api users-for-tenant search <tenantId>`                                  | `searchUsersForTenant`                              | Search users for tenant                                     |
| `c8ctl cluster-api variable get <variableKey>`                                          | `getVariable`                                       | Get variable                                                |
| `c8ctl cluster-api variable-history search`                                             | `searchVariableHistory`                             | Search variable history                                     |
| `c8ctl cluster-api variable-history-item get <variableHistoryItemKey>`                  | `getVariableHistoryItem`                            | Get variable history item                                   |
| `c8ctl cluster-api variables search`                                                    | `searchVariables`                                   | Search variables                                            |

---

### `hub`

Call any Camunda Hub Public API operation; run 'c8ctl hub --help' for the list

**Usage:** `c8 hub <command> [args]`

**Resources:** catalog-asset, catalog-asset-file-usages, catalog-asset-project-usages, catalog-assets, cluster-registration, cluster-registrations, cluster-usage-metrics, environments, file, files, folder, info, member, members, project, project-catalog-asset-usages, project-environments, project-snapshot, project-snapshot-external-resources, project-snapshot-review, project-snapshots, projects, recently-deleted-files, recently-deleted-folders, recently-deleted-projects, recently-deleted-workspaces, version, versions, workspace, workspace-environments, workspaces

**Flags:**

| Flag                   | Type    | Required | Description                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------- | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--body`               | string  |          | Request body as JSON, or @\<file> to read it from a file (operations with a body)                                                                                                                                                                                                                                                                                                                   |
| `--readme`             | string  |          | File to upload, repeatable (multipart operations: ingestCatalogAssets)                                                                                                                                                                                                                                                                                                                              |
| `--template`           | string  |          | File to upload, repeatable (multipart operations: ingestCatalogAssets)                                                                                                                                                                                                                                                                                                                              |
| `--page`               | string  |          | Request body field of searchCatalogAssetFileUsages, searchCatalogAssetProjectUsages, searchCatalogAssets, searchFiles, searchMembers, searchProjectCatalogAssetUsages, searchProjectSnapshots, searchProjects, searchRecentlyDeletedFiles, searchRecentlyDeletedFolders, searchRecentlyDeletedProjects, searchRecentlyDeletedWorkspaces, searchVersions, searchWorkspaces (--body wins on conflict) |
| `--sort`               | string  |          | Request body field of searchCatalogAssetFileUsages, searchCatalogAssetProjectUsages, searchCatalogAssets, searchFiles, searchMembers, searchProjectCatalogAssetUsages, searchProjectSnapshots, searchProjects, searchRecentlyDeletedFiles, searchRecentlyDeletedFolders, searchRecentlyDeletedProjects, searchRecentlyDeletedWorkspaces, searchVersions, searchWorkspaces (--body wins on conflict) |
| `--filter`             | string  |          | Request body field of searchCatalogAssetFileUsages, searchCatalogAssetProjectUsages, searchCatalogAssets, searchFiles, searchMembers, searchProjectCatalogAssetUsages, searchProjectSnapshots, searchProjects, searchRecentlyDeletedFiles, searchRecentlyDeletedFolders, searchRecentlyDeletedProjects, searchRecentlyDeletedWorkspaces, searchVersions, searchWorkspaces (--body wins on conflict) |
| `--clusterId`          | string  |          | Request body field of createClusterRegistration (--body wins on conflict)                                                                                                                                                                                                                                                                                                                           |
| `--clusterName`        | string  |          | Request body field of createClusterRegistration (--body wins on conflict)                                                                                                                                                                                                                                                                                                                           |
| `--body-version`       | string  |          | Request body field of createClusterRegistration, restoreVersion (--body wins on conflict)                                                                                                                                                                                                                                                                                                           |
| `--license`            | string  |          | Request body field of createClusterRegistration (--body wins on conflict)                                                                                                                                                                                                                                                                                                                           |
| `--profiles`           | string  |          | Request body field of createClusterRegistration (--body wins on conflict)                                                                                                                                                                                                                                                                                                                           |
| `--properties`         | string  |          | Request body field of createClusterRegistration (--body wins on conflict)                                                                                                                                                                                                                                                                                                                           |
| `--name`               | string  |          | Request body field of createFile, updateFile, createFolder, updateFolder, createProject, updateProject, createProjectSnapshot, updateProjectSnapshot, createVersion, updateVersion, createWorkspace, updateWorkspace (--body wins on conflict)                                                                                                                                                      |
| `--projectKey`         | string  |          | Request body field of createFile, updateFile, createFolder, updateFolder, createProjectSnapshot (--body wins on conflict)                                                                                                                                                                                                                                                                           |
| `--folderKey`          | string  |          | Request body field of createFile, updateFile (--body wins on conflict)                                                                                                                                                                                                                                                                                                                              |
| `--type`               | string  |          | Request body field of createFile (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                          |
| `--content`            | string  |          | Request body field of createFile, updateFile (--body wins on conflict)                                                                                                                                                                                                                                                                                                                              |
| `--revision`           | string  |          | Request body field of updateFile (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                          |
| `--parentFolderKey`    | string  |          | Request body field of createFolder, updateFolder (--body wins on conflict)                                                                                                                                                                                                                                                                                                                          |
| `--email`              | string  |          | Request body field of addMember (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                           |
| `--role`               | string  |          | Request body field of addMember (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                           |
| `--workspaceKey`       | string  |          | Request body field of createProject, updateProject (--body wins on conflict)                                                                                                                                                                                                                                                                                                                        |
| `--description`        | string  |          | Request body field of createProjectSnapshot, updateProjectSnapshot, createVersion, updateVersion, createWorkspace, updateWorkspace (--body wins on conflict)                                                                                                                                                                                                                                        |
| `--targetWorkspaceKey` | string  |          | Request body field of duplicateProjectSnapshot (--body wins on conflict)                                                                                                                                                                                                                                                                                                                            |
| `--status`             | string  |          | Request body field of submitProjectSnapshotReview (--body wins on conflict)                                                                                                                                                                                                                                                                                                                         |
| `--comment`            | string  |          | Request body field of submitProjectSnapshotReview (--body wins on conflict)                                                                                                                                                                                                                                                                                                                         |
| `--fileKey`            | string  |          | Request body field of createVersion (--body wins on conflict)                                                                                                                                                                                                                                                                                                                                       |
| `--organizationPublic` | string  |          | Request body field of createVersion, updateVersion (--body wins on conflict)                                                                                                                                                                                                                                                                                                                        |
| `--environmentIds`     | string  |          | Request body field of replaceWorkspaceEnvironments (--body wins on conflict)                                                                                                                                                                                                                                                                                                                        |
| `--id`                 | string  |          | Query parameter of getClusterUsageMetrics                                                                                                                                                                                                                                                                                                                                                           |
| `--start`              | string  |          | Query parameter of getClusterUsageMetrics                                                                                                                                                                                                                                                                                                                                                           |
| `--end`                | string  |          | Query parameter of getClusterUsageMetrics                                                                                                                                                                                                                                                                                                                                                           |
| `--spec`               | string  |          | refresh: build the catalog from this OpenAPI spec (file path or http(s) URL)                                                                                                                                                                                                                                                                                                                        |
| `--reset`              | boolean |          | refresh: drop the refreshed catalog and use the SDK's again                                                                                                                                                                                                                                                                                                                                         |

**Examples:**

```bash
c8 hub workspaces search --body '{}'                        # Call a Camunda Hub API operation (JSON output)
CAMUNDA_HUB_ADDRESS=https://hub.camunda.io CAMUNDA_CONSOLE_CLIENT_ID=<id> CAMUNDA_CONSOLE_CLIENT_SECRET=<secret> CAMUNDA_OAUTH_URL=https://login.cloud.camunda.io/oauth/token CAMUNDA_CONSOLE_OAUTH_AUDIENCE=api.cloud.camunda.io c8ctl hub info get  # Call SaaS Hub with the organization API client block from Console
```

Each command is generated from the `@camunda8/hub-api` SDK's spec metadata: path parameters are positionals, query parameters are flags, and `--body` takes the request body as JSON (or `@file`). A multipart operation takes its files from flags named after its parts: `catalog-assets ingest` takes repeatable `--readme` and `--template` (one file each, paired by the README frontmatter). Responses print as JSON. `--dry-run` previews the request.

Hub is configured by the Hub SDK's environment variables: `CAMUNDA_HUB_ADDRESS` (the Hub address; `/api/v2` is appended unless `CAMUNDA_HUB_ADDRESS_EXACT=true`), and an organization API client. Export the block Console emits (Organization management > API), or prefix the command with it: `CAMUNDA_CONSOLE_CLIENT_ID`, `CAMUNDA_CONSOLE_CLIENT_SECRET`, `CAMUNDA_OAUTH_URL` and `CAMUNDA_CONSOLE_OAUTH_AUDIENCE`. The Hub SDK uses that Console set in preference to `CAMUNDA_CLIENT_ID` / `CAMUNDA_CLIENT_SECRET` (with `CAMUNDA_HUB_TOKEN_AUDIENCE`), which it falls back to when no Console set is configured (Self-Managed, existing setups). Cluster commands read only `CAMUNDA_CLIENT_*`, so one shell holds both clients. Setting only one of the Console pair is a configuration error. `CAMUNDA_CONSOLE_BASE_URL` is the Console API, not Hub: SaaS Hub is `https://hub.camunda.io`. `--verbose` names the credential set used. A 401 means Hub did not accept the credentials (on SaaS, a cluster API client does not work for Hub); a 403 means the API client lacks access.

**Generated commands:**

| Command                                                                  | Operation                             | Summary                                                        |
| ------------------------------------------------------------------------ | ------------------------------------- | -------------------------------------------------------------- |
| `c8ctl hub catalog-asset delete <assetKey>`                              | `deleteCatalogAsset`                  | Delete a catalog asset                                         |
| `c8ctl hub catalog-asset-file-usages search <assetKey>`                  | `searchCatalogAssetFileUsages`        | Search the files using a catalog asset                         |
| `c8ctl hub catalog-asset-project-usages search <assetKey>`               | `searchCatalogAssetProjectUsages`     | Search the projects using a catalog asset                      |
| `c8ctl hub catalog-assets ingest`                                        | `ingestCatalogAssets`                 | Ingest catalog assets                                          |
| `c8ctl hub catalog-assets search`                                        | `searchCatalogAssets`                 | Search catalog assets                                          |
| `c8ctl hub cluster-registration create`                                  | `createClusterRegistration`           | Create or update a cluster registration                        |
| `c8ctl hub cluster-registration remove <clusterId>`                      | `removeClusterRegistration`           | Remove a cluster registration                                  |
| `c8ctl hub cluster-registrations list`                                   | `getClusterRegistrations`             | Get all cluster registrations                                  |
| `c8ctl hub cluster-usage-metrics get`                                    | `getClusterUsageMetrics`              | Get cluster usage metrics                                      |
| `c8ctl hub environments list`                                            | `getEnvironments`                     | Get all environments                                           |
| `c8ctl hub file create`                                                  | `createFile`                          | Create a file                                                  |
| `c8ctl hub file delete <fileKey>`                                        | `deleteFile`                          | Delete a file                                                  |
| `c8ctl hub file delete-permanently <fileKey>`                            | `permanentlyDeleteFile`               | Permanently delete a file                                      |
| `c8ctl hub file get <fileKey>`                                           | `getFile`                             | Get a file                                                     |
| `c8ctl hub file purge <fileKey>`                                         | `purgeFile`                           | Purge a file from all version history                          |
| `c8ctl hub file restore <fileKey>`                                       | `restoreFile`                         | Restore a recently deleted file                                |
| `c8ctl hub file update <fileKey>`                                        | `updateFile`                          | Update a file                                                  |
| `c8ctl hub files search`                                                 | `searchFiles`                         | Search files                                                   |
| `c8ctl hub folder create`                                                | `createFolder`                        | Create a folder                                                |
| `c8ctl hub folder delete <folderKey>`                                    | `deleteFolder`                        | Delete a folder                                                |
| `c8ctl hub folder delete-permanently <folderKey>`                        | `permanentlyDeleteFolder`             | Permanently delete a folder                                    |
| `c8ctl hub folder get <folderKey>`                                       | `getFolder`                           | Get a folder                                                   |
| `c8ctl hub folder restore <folderKey>`                                   | `restoreFolder`                       | Restore a recently deleted folder                              |
| `c8ctl hub folder update <folderKey>`                                    | `updateFolder`                        | Update a folder                                                |
| `c8ctl hub info get`                                                     | `getInfo`                             | Get API info                                                   |
| `c8ctl hub member add <workspaceKey>`                                    | `addMember`                           | Add or update a member                                         |
| `c8ctl hub member remove <workspaceKey> <email>`                         | `removeMember`                        | Remove a member                                                |
| `c8ctl hub members search`                                               | `searchMembers`                       | Search members                                                 |
| `c8ctl hub project create`                                               | `createProject`                       | Create a project                                               |
| `c8ctl hub project delete <projectKey>`                                  | `deleteProject`                       | Delete a project                                               |
| `c8ctl hub project delete-permanently <projectKey>`                      | `permanentlyDeleteProject`            | Permanently delete a project                                   |
| `c8ctl hub project get <projectKey>`                                     | `getProject`                          | Get a project                                                  |
| `c8ctl hub project restore <projectKey>`                                 | `restoreProject`                      | Restore a recently deleted project                             |
| `c8ctl hub project update <projectKey>`                                  | `updateProject`                       | Update a project                                               |
| `c8ctl hub project-catalog-asset-usages search <projectKey>`             | `searchProjectCatalogAssetUsages`     | Search the catalog assets used within a project                |
| `c8ctl hub project-environments list <projectKey>`                       | `getProjectEnvironments`              | Get a project's available environments                         |
| `c8ctl hub project-snapshot create`                                      | `createProjectSnapshot`               | Create a project snapshot                                      |
| `c8ctl hub project-snapshot delete <projectSnapshotKey>`                 | `deleteProjectSnapshot`               | Delete a project snapshot                                      |
| `c8ctl hub project-snapshot duplicate <projectSnapshotKey>`              | `duplicateProjectSnapshot`            | Duplicate a project snapshot                                   |
| `c8ctl hub project-snapshot get <projectSnapshotKey>`                    | `getProjectSnapshot`                  | Get a project snapshot                                         |
| `c8ctl hub project-snapshot restore <projectSnapshotKey>`                | `restoreProjectSnapshot`              | Restore a project snapshot                                     |
| `c8ctl hub project-snapshot update <projectSnapshotKey>`                 | `updateProjectSnapshot`               | Update a project snapshot                                      |
| `c8ctl hub project-snapshot-external-resources get <projectSnapshotKey>` | `getProjectSnapshotExternalResources` | Check whether a project snapshot references external resources |
| `c8ctl hub project-snapshot-review request <projectSnapshotKey>`         | `requestProjectSnapshotReview`        | Request a review of a project snapshot                         |
| `c8ctl hub project-snapshot-review submit <projectSnapshotKey>`          | `submitProjectSnapshotReview`         | Submit a review decision for a project snapshot                |
| `c8ctl hub project-snapshots search`                                     | `searchProjectSnapshots`              | Search project snapshots                                       |
| `c8ctl hub projects search`                                              | `searchProjects`                      | Search projects                                                |
| `c8ctl hub recently-deleted-files search`                                | `searchRecentlyDeletedFiles`          | Search recently deleted files                                  |
| `c8ctl hub recently-deleted-folders search`                              | `searchRecentlyDeletedFolders`        | Search recently deleted folders                                |
| `c8ctl hub recently-deleted-projects search`                             | `searchRecentlyDeletedProjects`       | Search recently deleted projects                               |
| `c8ctl hub recently-deleted-workspaces search`                           | `searchRecentlyDeletedWorkspaces`     | Search recently deleted workspaces                             |
| `c8ctl hub version create`                                               | `createVersion`                       | Create a version                                               |
| `c8ctl hub version delete <versionKey>`                                  | `deleteVersion`                       | Delete a version                                               |
| `c8ctl hub version get <versionKey>`                                     | `getVersion`                          | Get a version                                                  |
| `c8ctl hub version restore <versionKey>`                                 | `restoreVersion`                      | Restore a version                                              |
| `c8ctl hub version update <versionKey>`                                  | `updateVersion`                       | Update a version                                               |
| `c8ctl hub versions search`                                              | `searchVersions`                      | Search versions                                                |
| `c8ctl hub workspace create`                                             | `createWorkspace`                     | Create a workspace                                             |
| `c8ctl hub workspace delete <workspaceKey>`                              | `deleteWorkspace`                     | Delete a workspace                                             |
| `c8ctl hub workspace delete-permanently <workspaceKey>`                  | `permanentlyDeleteWorkspace`          | Permanently delete a workspace                                 |
| `c8ctl hub workspace get <workspaceKey>`                                 | `getWorkspace`                        | Get a workspace                                                |
| `c8ctl hub workspace restore <workspaceKey>`                             | `restoreWorkspace`                    | Restore a recently deleted workspace                           |
| `c8ctl hub workspace update <workspaceKey>`                              | `updateWorkspace`                     | Update a workspace                                             |
| `c8ctl hub workspace-environments list <workspaceKey>`                   | `getWorkspaceEnvironments`            | Get a workspace's assigned environments                        |
| `c8ctl hub workspace-environments replace <workspaceKey>`                | `replaceWorkspaceEnvironments`        | Replace a workspace's assigned environments                    |
| `c8ctl hub workspaces search`                                            | `searchWorkspaces`                    | Search workspaces                                              |

---

### `console`

Call any Camunda Console API operation; run 'c8ctl console --help' for the list

**Usage:** `c8 console <command> [args]`

**Resources:** activity-events, activity-events-csv, backup, backup-schedule, backups, client, clients, cluster, cluster-encryption, clusters, external-idp, external-idp-credential, external-idps, failover, from-backup, ip-allowlist, ip-ranges, ip-whitelist, member, members, monitoring, monitoring-client, monitoring-client-password, monitoring-clients, parameters, restore-status, secret, secrets (secret), secure-connectivity, secure-connectivity-status

**Flags:**

| Flag                             | Type   | Required | Description                                                                                                                                                                                     |
| -------------------------------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--body`                         | string |          | Request body as JSON, or @\<file> to read it from a file (operations with a body)                                                                                                               |
| `--schedule`                     | string |          | Request body field of UpdateSchedule (--body wins on conflict)                                                                                                                                  |
| `--clientName`                   | string |          | Request body field of CreateClient, PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                  |
| `--permissions`                  | string |          | Request body field of CreateClient (--body wins on conflict)                                                                                                                                    |
| `--autoUpdate`                   | string |          | Request body field of CreateCluster (--body wins on conflict)                                                                                                                                   |
| `--backupRegionId`               | string |          | Request body field of CreateCluster (--body wins on conflict)                                                                                                                                   |
| `--channelId`                    | string |          | Request body field of CreateCluster (--body wins on conflict)                                                                                                                                   |
| `--description`                  | string |          | Request body field of CreateCluster, UpdateCluster (--body wins on conflict)                                                                                                                    |
| `--encryption`                   | string |          | Request body field of CreateCluster (--body wins on conflict)                                                                                                                                   |
| `--generationId`                 | string |          | Request body field of CreateCluster (--body wins on conflict)                                                                                                                                   |
| `--hardwarePackages`             | string |          | Request body field of CreateCluster (--body wins on conflict)                                                                                                                                   |
| `--identityBackendChecksEnabled` | string |          | Request body field of CreateCluster (--body wins on conflict)                                                                                                                                   |
| `--name`                         | string |          | Request body field of CreateCluster, UpdateCluster (--body wins on conflict)                                                                                                                    |
| `--planTypeId`                   | string |          | Request body field of CreateCluster (--body wins on conflict)                                                                                                                                   |
| `--regionId`                     | string |          | Request body field of CreateCluster (--body wins on conflict)                                                                                                                                   |
| `--stageLabel`                   | string |          | Request body field of CreateCluster, UpdateCluster (--body wins on conflict)                                                                                                                    |
| `--numberOfAllocatedHwPackages`  | string |          | Request body field of UpdateCluster (--body wins on conflict)                                                                                                                                   |
| `--primaryEncryptionKeyId`       | string |          | Request body field of UpdateClusterEncryption (--body wins on conflict)                                                                                                                         |
| `--secondaryEncryptionKeyId`     | string |          | Request body field of UpdateClusterEncryption (--body wins on conflict)                                                                                                                         |
| `--additionalJwkSetUris`         | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--audiences`                    | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--clientId`                     | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--clientIdClaim`                | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--credential`                   | string |          | Request body field of PutExternalIdp (--body wins on conflict)                                                                                                                                  |
| `--enabled`                      | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--issuerUri`                    | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--preferUsernameClaim`          | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--protocol`                     | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--scopes`                       | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--usernameClaim`                | string |          | Request body field of PutExternalIdp, PatchExternalIdp (--body wins on conflict)                                                                                                                |
| `--clientSecret`                 | string |          | Request body field of PutExternalIdpCredential (--body wins on conflict)                                                                                                                        |
| `--type`                         | string |          | Request body field of PutExternalIdpCredential (--body wins on conflict)                                                                                                                        |
| `--backupIds`                    | string |          | Request body field of TriggerFailover (--body wins on conflict)                                                                                                                                 |
| `--restoreBackupId`              | string |          | Request body field of TriggerFailover (--body wins on conflict)                                                                                                                                 |
| `--ipallowlist`                  | string |          | Request body field of UpdateIpAllowlist (--body wins on conflict)                                                                                                                               |
| `--ipwhitelist`                  | string |          | Request body field of UpdateIpWhitelist (--body wins on conflict)                                                                                                                               |
| `--orgRoles`                     | string |          | Request body field of UpdateMembers (--body wins on conflict)                                                                                                                                   |
| `--username`                     | string |          | Request body field of CreateMonitoringClient (--body wins on conflict)                                                                                                                          |
| `--secretName`                   | string |          | Request body field of CreateSecret (--body wins on conflict)                                                                                                                                    |
| `--secretValue`                  | string |          | Request body field of CreateSecret, UpdateSecret (--body wins on conflict)                                                                                                                      |
| `--allowedPrincipals`            | string |          | Request body field of ActivateSecureConnectivity (--body wins on conflict)                                                                                                                      |
| `--allowedRegions`               | string |          | Request body field of ActivateSecureConnectivity (--body wins on conflict)                                                                                                                      |
| `--secret-file`                  | string |          | New file (mode 0600) that receives the one-time secret of console client create, console monitoring-client create, console monitoring-client-password rotate; required there, never overwritten |

**Examples:**

```bash
c8 console clusters get                                     # List the clusters of the organization (JSON output)
CAMUNDA_CONSOLE_CLIENT_ID=<id> CAMUNDA_CONSOLE_CLIENT_SECRET=<secret> c8ctl console cluster get <clusterUuid>  # Call Console with a Console API client
```

Each command is generated from the `@camunda8/console-api` SDK's operation catalogue and spec metadata: path parameters are positionals, query parameters are flags, and `--body` takes the request body as JSON (or `@file`). Responses print as JSON. `--dry-run` previews the request (it needs no credentials). The preview does not validate the input: the live call checks the request body against the Console API schema first and may reject a request the preview showed.

Operations whose response carries a one-time secret (console client create, console monitoring-client create, console monitoring-client-password rotate) require `--secret-file <path>`: c8ctl creates the file before it sends the request (it refuses an existing file or a symlink, and sends nothing then), writes the secret to it with mode 0600, and prints the response with the secret redacted and the file named in `secretFile`. The secret is never printed. If the request fails the file is removed; if the secret cannot be written, c8ctl says so and exits non-zero: rotate the secret again, or for a create, delete the created client and create a replacement. Ctrl+C, SIGTERM and SIGHUP wait for the request to finish; SIGKILL and power loss cannot be handled and can lose the secret. On Windows the mode does not apply and the file's permissions come from its directory. `--dry-run` needs no `--secret-file`.

Console is configured by environment variables only; there is no profile section for it. Set `CAMUNDA_CONSOLE_CLIENT_ID` and `CAMUNDA_CONSOLE_CLIENT_SECRET` to a Console API client (Console > Organization > Administration API). The token audience is `api.cloud.camunda.io` (`CAMUNDA_CONSOLE_OAUTH_AUDIENCE` overrides it) and the token endpoint is `https://login.cloud.camunda.io/oauth/token` (`CAMUNDA_CONSOLE_OAUTH_URL` or `CAMUNDA_OAUTH_URL`). `CAMUNDA_CONSOLE_BASE_URL` overrides the Console API address (default `https://api.cloud.camunda.io`). A 401 means Console did not accept the credentials; a 403 means the API client lacks the scope.

**Generated commands:**

| Command                                                                      | Operation                        | Summary |
| ---------------------------------------------------------------------------- | -------------------------------- | ------- |
| `c8ctl console activity-events get`                                          | `GetJson`                        |         |
| `c8ctl console activity-events-csv get`                                      | `GetCsv`                         |         |
| `c8ctl console backup create <clusterUuid>`                                  | `CreateBackup`                   |         |
| `c8ctl console backup delete <clusterUuid> <backupId>`                       | `DeleteBackup`                   |         |
| `c8ctl console backup-schedule delete <clusterUuid>`                         | `DeleteSchedule`                 |         |
| `c8ctl console backup-schedule get <clusterUuid>`                            | `GetSchedule`                    |         |
| `c8ctl console backup-schedule update <clusterUuid>`                         | `UpdateSchedule`                 |         |
| `c8ctl console backups get <clusterUuid>`                                    | `GetBackups`                     |         |
| `c8ctl console client create <clusterUuid>`                                  | `CreateClient`                   |         |
| `c8ctl console client delete <clusterUuid> <clientId>`                       | `DeleteClient`                   |         |
| `c8ctl console client get <clusterUuid> <clientId>`                          | `GetClient`                      |         |
| `c8ctl console clients get <clusterUuid>`                                    | `GetClients`                     |         |
| `c8ctl console cluster create`                                               | `CreateCluster`                  |         |
| `c8ctl console cluster delete <clusterUuid>`                                 | `DeleteCluster`                  |         |
| `c8ctl console cluster get <clusterUuid>`                                    | `GetCluster`                     |         |
| `c8ctl console cluster update <clusterUuid>`                                 | `UpdateCluster`                  |         |
| `c8ctl console cluster upgrade <clusterUuid>`                                | `UpgradeCluster`                 |         |
| `c8ctl console cluster wake <clusterUuid>`                                   | `Wake`                           |         |
| `c8ctl console cluster-encryption update <clusterUuid>`                      | `UpdateClusterEncryption`        |         |
| `c8ctl console clusters get`                                                 | `GetClusters`                    |         |
| `c8ctl console external-idp delete <clusterUuid> <name>`                     | `DeleteExternalIdp`              |         |
| `c8ctl console external-idp get <clusterUuid> <name>`                        | `GetExternalIdp`                 |         |
| `c8ctl console external-idp put <clusterUuid> <name>`                        | `PutExternalIdp`                 |         |
| `c8ctl console external-idp update <clusterUuid> <name>`                     | `PatchExternalIdp`               |         |
| `c8ctl console external-idp-credential put <clusterUuid> <name>`             | `PutExternalIdpCredential`       |         |
| `c8ctl console external-idps get <clusterUuid>`                              | `ListExternalIdps`               |         |
| `c8ctl console failover trigger <clusterUuid>`                               | `TriggerFailover`                |         |
| `c8ctl console from-backup restore <clusterUuid> <backupId>`                 | `RestoreFromBackup`              |         |
| `c8ctl console ip-allowlist update <clusterUuid>`                            | `UpdateIpAllowlist`              |         |
| `c8ctl console ip-ranges get`                                                | `GetMeta`                        |         |
| `c8ctl console ip-whitelist update <clusterUuid>`                            | `UpdateIpWhitelist`              |         |
| `c8ctl console member create <email>`                                        | `UpdateMembers`                  |         |
| `c8ctl console member delete <email>`                                        | `DeleteMember`                   |         |
| `c8ctl console members get`                                                  | `GetMembers`                     |         |
| `c8ctl console monitoring activate <clusterUuid>`                            | `ActivateMonitoring`             |         |
| `c8ctl console monitoring deactivate <clusterUuid>`                          | `DeactivateMonitoring`           |         |
| `c8ctl console monitoring-client create <clusterUuid>`                       | `CreateMonitoringClient`         |         |
| `c8ctl console monitoring-client delete <clusterUuid> <clientUuid>`          | `DeleteMonitoringClient`         |         |
| `c8ctl console monitoring-client-password rotate <clusterUuid> <clientUuid>` | `RotateMonitoringClientPassword` |         |
| `c8ctl console monitoring-clients get <clusterUuid>`                         | `GetMonitoringClients`           |         |
| `c8ctl console parameters get`                                               | `GetParameters`                  |         |
| `c8ctl console restore-status get <clusterUuid> <backupId>`                  | `GetRestore`                     |         |
| `c8ctl console secret create <clusterUuid>`                                  | `CreateSecret`                   |         |
| `c8ctl console secret delete <clusterUuid> <secretName>`                     | `DeleteSecret`                   |         |
| `c8ctl console secret update <clusterUuid> <secretName>`                     | `UpdateSecret`                   |         |
| `c8ctl console secrets get <clusterUuid>`                                    | `GetSecrets`                     |         |
| `c8ctl console secure-connectivity activate <clusterUuid>`                   | `ActivateSecureConnectivity`     |         |
| `c8ctl console secure-connectivity deactivate <clusterUuid>`                 | `DeactivateSecureConnectivity`   |         |
| `c8ctl console secure-connectivity-status get <clusterUuid>`                 | `GetSecureConnectivityStatus`    |         |

---

### `mcp-proxy`

Start a STDIO MCP proxy (bridges local MCP clients to remote Camunda 8)

**Usage:** `c8 mcp-proxy [mcp-path]`

**Flags:**

| Flag              | Type   | Required | Description                                                                                                  |
| ----------------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `--poll-interval` | string |          | Seconds between polls of the remote tool list; on change, MCP clients are notified (default: 15, 0 disables) |

---

### `feedback`

Open the feedback page to report issues or request features

---

### `catalog`

Show every command (built-ins, plugins, cluster-api, hub, extensions) as one catalog; use --json

**Flags:**

| Flag          | Type    | Required | Description                                                                    |
| ------------- | ------- | -------- | ------------------------------------------------------------------------------ |
| `--namespace` | string  |          | Only this namespace: built-in, plugins, cluster-api, hub, or an extension name |
| `--resource`  | string  |          | Only commands on this resource (any alias)                                     |
| `--operator`  | boolean |          | Include extension operations marked operator-audience (hidden by default)      |

**Examples:**

```bash
c8 catalog --json                                           # Every command as JSON
c8 catalog --json --namespace built-in --resource pi        # Built-in commands on process instances
```

---

### `help`

Show help (run 'c8ctl help \<command>' for details)

**Usage:** `c8 help [command]`

**Aliases:** `menu`

**Flags:**

| Flag       | Type   | Required | Description                                                                                          |
| ---------- | ------ | -------- | ---------------------------------------------------------------------------------------------------- |
| `--output` | string |          | Output format for this help invocation: "json" or "text" (does not persist; --json takes precedence) |

---

### `which`

Show active profile or output mode

**Resources:** profile, output

**Examples:**

```bash
c8 which profile                                            # Show currently active profile
c8 which output                                             # Show current output mode
```
