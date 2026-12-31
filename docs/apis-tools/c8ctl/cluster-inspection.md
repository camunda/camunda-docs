---
id: cluster-inspection
title: "Cluster inspection and process management"
sidebar_label: "Cluster inspection"
description: "Use the Camunda 8 CLI (c8ctl) to list, search, and manage process instances, user tasks, incidents, jobs, messages, and forms in a Camunda 8 cluster."
---

<!-- This page is maintained in the c8ctl repository (https://github.com/camunda/c8ctl, in docs/) and
     is synced to camunda-docs automatically. Do not edit it in camunda-docs — changes will be
     overwritten. Edit the source in the c8ctl repo instead. -->

The Camunda 8 CLI (`c8ctl`) follows a `<verb> <resource>` command structure. Most resources have short aliases to reduce typing:

| Resource                | Alias         |
| :---------------------- | :------------ |
| `process-instance(s)`   | `pi`          |
| `process-definition(s)` | `pd`          |
| `user-task(s)`          | `ut`          |
| `incident(s)`           | `inc`         |
| `message`               | `msg`         |
| `variable(s)`           | `vars`, `var` |
| `authorization(s)`      | `auth`        |
| `mapping-rule(s)`       | `mr`          |

Available verbs: `list`, `search`, `get`, `create`, `await`, `delete`, `set`, `cancel`, `complete`, `fail`, `activate`, `update`, `resolve`, `publish`, `correlate`, `assign`, `unassign`.

:::tip
All commands respect the active profile and tenant. Pass `--profile` to override the profile for a single command:

```bash
c8 list pi --profile=prod
c8 list ut --all --assignee=jane --profile=staging
```

:::

## Find something by text

`c8ctl search <text>` looks for one text in several resources at once, when you
have an order number or a key and don't know where it lives:

```bash
c8ctl search order-4711         # process instances by Business ID, variables by value
c8ctl search 2251799813685249   # a key: also user tasks, incidents, jobs,
                                # process definitions and element instances by key
c8ctl search --text=pi          # a text that equals a resource name
c8ctl search order-4711 --json  # one object keyed by resource, plus "errors"
```

- A resource name or alias (`pi`, `vars`, `jobs`, …) always selects that
  resource's search, as before; use `--text` to search for such a word.
- Every filter is an exact match: a variable matches when its value is the text
  as a JSON string (or, for a key, the number).
- Each resource shows at most 10 matches (`--limit` changes it); when there are
  more, c8ctl says so and names the `list`/`search` command to narrow it down.
- When one of the searches fails (for example, no permission to read variables),
  the others are still shown and a warning names the one that failed. Searching
  by Business ID needs Camunda 8.9 or later; on an older cluster it is skipped
  with a warning.
- A text that looks like a mistyped resource name gets a hint
  (`Did you mean 'c8ctl search incident'?`).

## Topology

Retrieve cluster topology information:

```bash
c8 get topology
```

## Process instances

Business IDs require Camunda 8.9 or newer.

### List process instances

```bash
c8 list pi
c8 list process-instances

# Filter by BPMN process ID
c8 list pi --id=order-process

# Filter by state
c8 list pi --state=ACTIVE

# Filter by Business ID
c8 list pi --businessId=order-123
```

### Get a process instance

```bash
c8 get pi 2251799813685249

# Include variables in the output
c8 get pi 2251799813685249 --variables
```

### Create a process instance

```bash
c8 create pi --id=order-process

# With a specific version
c8 create pi --id=order-process --version=2

# With variables
c8 create pi --id=order-process --variables='{"orderId":"12345","amount":100}'

# With variables read from a file (avoids shell quoting issues)
c8 create pi --id=order-process --variables=@vars.json

# With variables read from stdin
cat vars.json | c8 create pi --id=order-process --variables=@-

# With a Business ID for business-level correlation
c8 create pi --id=order-process --businessId=order-123

# Create and wait for completion
c8 create pi --id=order-process --awaitCompletion

# With a custom timeout (30 seconds)
c8 create pi --id=order-process --awaitCompletion --requestTimeout=30000
```

### Await process instance completion

The `await` command is a shorthand for `create` with `--awaitCompletion`. It uses the Orchestration Cluster API's built-in server-side waiting:

```bash
c8 await pi --id=order-process
c8 await pi --id=order-process --variables='{"orderId":"12345"}'
c8 await pi --id=order-process --businessId=claim-456
c8 await pi --id=order-process --requestTimeout=60000
```

The `--requestTimeout` option sets the maximum wait time in milliseconds. When omitted or set to `0`, the cluster's default request timeout applies.

### Cancel a process instance

```bash
c8 cancel pi 2251799813685249
```

### Migrate a process instance

Move a running process instance to another process definition — typically a newer version of the same process — without restarting it. The instance keeps its key, variables, and history.

Pass the key of the target process definition (find it with `c8 list pd`) and map every active element of the instance to its counterpart in the target definition with a repeatable `--map <sourceElementId>=<targetElementId>`:

```bash
c8 migrate pi 2251799813685249 \
  --targetProcessDefinitionKey 2251799813686001 \
  --map Task_Review=Task_ReviewV2 \
  --map Task_Ship=Task_Ship
```

To migrate all active instances of a process definition at once, omit the instance key and pass the source definition key with `--processDefinitionKey`. This creates an asynchronous batch operation and prints its key:

```bash
c8 migrate pi \
  --processDefinitionKey 2251799813685100 \
  --targetProcessDefinitionKey 2251799813686001 \
  --map Task_Review=Task_ReviewV2
```

Add `--dry-run` to preview the request, including the parsed mapping instructions, without migrating anything. The cluster validates the migration itself and rejects unsupported changes with an explanatory error. See [process instance migration](/components/concepts/process-instance-migration.md) for what can be migrated.

### Modify a process instance

Repair a running process instance that is stuck on an element or took an unintended path by changing where its tokens are, without changing its process definition. Each instruction flag is repeatable, and all instructions of one command are applied together or not at all.

- `--activate <elementId>` activates an element.
- `--terminate <elementId|elementInstanceKey>` terminates an element instance. An element ID terminates every active instance of that element, and a key terminates exactly that one.
- `--move <source>=<targetElementId>` terminates the instances at the source (an element ID or element instance key) and activates the target. This is the recommended way to relocate a token.

An instruction flag without a value, for example `--activate "$TARGET"` with `TARGET` unset, fails the command instead of being ignored. This way a command never applies only part of the instructions you intended.

Camunda 8.8 supports only `--activate` and `--terminate <elementInstanceKey>` on a single instance. Moving and terminating by element ID require Camunda 8.9 or later; on 8.8, use `--activate <target>` together with `--terminate <elementInstanceKey>` instead.

To find the element instance keys of the elements an instance is waiting on, use `c8 search ws --processInstanceKey <key>` (see [Search wait states](#search-wait-states)).

```bash
c8 modify pi 2251799813685249 --move Task_Charge=Task_Review

c8 modify pi 2251799813685249 --activate Task_Retry --terminate 2251799813685300
```

For instructions that need more than an element, such as choosing the ancestor scope of an activation or setting variables while activating or moving, pass the full request body as JSON with `--instructions`, inline or read from a file (`@instructions.json`) or stdin (`@-`). Instructions from `--instructions` are combined with the instruction flags:

```bash
c8 modify pi 2251799813685249 --instructions @instructions.json
```

```json
{
  "moveInstructions": [
    {
      "sourceElementInstruction": {
        "sourceType": "byId",
        "sourceElementId": "Task_Charge"
      },
      "targetElementId": "Task_Review",
      "ancestorScopeInstruction": { "ancestorScopeType": "sourceParent" },
      "variableInstructions": [{ "variables": { "approved": false } }]
    }
  ]
}
```

To move tokens in all active instances of a process definition at once, omit the instance key and pass the definition key with `--processDefinitionKey`. Batch modification only supports `--move` by element ID. It creates an asynchronous batch operation and prints its key:

```bash
c8 modify pi --processDefinitionKey 2251799813685100 --move Task_Charge=Task_Review
```

Add `--dry-run` to preview the request without modifying anything. The cluster validates the instructions and rejects unsupported modifications with an explanatory error. See [process instance modification](/components/concepts/process-instance-modification.md) for what can be modified.

## User tasks

### List user tasks

```bash
c8 list ut
c8 list user-tasks

# Filter by state
c8 list ut --state=CREATED

# Filter by assignee
c8 list ut --assignee=john.doe
```

### Complete a user task

```bash
c8 complete ut 2251799813685250

# With variables
c8 complete ut 2251799813685250 --variables='{"approved":true,"notes":"Looks good"}'
```

## Incidents

### List incidents

```bash
c8 list inc
c8 list incidents

# Filter by state
c8 list inc --state=ACTIVE

# Filter by process instance
c8 list inc --processInstanceKey=2251799813685249
```

### Get an incident

```bash
c8 get inc 2251799813685251
```

### Resolve an incident

```bash
c8 resolve inc 2251799813685251
```

## Jobs

### List jobs

```bash
c8 list jobs

# Filter by type
c8 list jobs --type=email-service

# Filter by state
c8 list jobs --state=FAILED
```

### Activate jobs

```bash
c8 activate jobs email-service

# With options
c8 activate jobs email-service --maxJobsToActivate=20 --timeout=120000 --worker=my-worker

# Include custom headers and fetch specific variables in the output
c8 activate jobs email-service --customHeaders --fetchVariable=orderId,amount
```

Use `--customHeaders` to include each job's custom headers in the output, and `--fetchVariable` to fetch a comma-separated list of variable names from the server and include them.

### Complete a job

```bash
c8 complete job 2251799813685252

# With variables
c8 complete job 2251799813685252 --variables='{"emailSent":true}'
```

### Fail a job

```bash
c8 fail job 2251799813685252

# With retries and error message
c8 fail job 2251799813685252 --retries=3 --errorMessage="Email service unavailable"
```

### Update a job

Update a job's retries or timeout. At least one of `--retries` or `--timeout` is required:

```bash
# Reset the retry count (for example, to make a failed job activatable again)
c8 update job 2251799813685252 --retries=3

# Extend the job timeout to 60 seconds
c8 update job 2251799813685252 --timeout=60000
```

## Search and filters

`list` and `search` take wildcard matching, case-insensitive matching, date range filtering and fine-grained query options. For process instances, process definitions, user tasks, incidents, jobs and users, use `list`: `search pi`, `search pd`, `search ut`, `search inc`, `search jobs` and `search users` are deprecated. They still work, print a deprecation notice on stderr, and will be removed in the next major version. `search pi` and `search ut` keep every state, so their equivalents are `list pi --all` and `list ut --all`. Use `search` for variables, element instances, wait states, message subscriptions, cluster variables and the other identity resources.

### Date range filtering

Use `--between` to filter results by a date range. Dates can be short (`YYYY-MM-DD`) or full ISO 8601 datetimes. Short dates are automatically expanded: the `from` value becomes `T00:00:00.000Z` and the `to` value becomes `T23:59:59.999Z`.

```bash
# Process instances started today
c8 list pi --all --between=2025-03-05..2025-03-05

# Process instances within a date range
c8 list pi --all --between=2025-01-01..2025-03-31

# With full ISO 8601 datetimes
c8 list pi --all --between=2025-01-01T00:00:00Z..2025-06-30T23:59:59Z
```

You can also use open-ended ranges by omitting one side of the `..` separator:

```bash
# Everything up to (and including) a date
c8 list pi --all --between=..2025-03-05

# Everything from a date onwards
c8 list pi --all --between=2025-01-01..

# Open-ended ranges work with all resources
c8 list jobs --between=2025-03-01..
c8 list inc --between=..2025-02-28
```

`--between` is supported on process instances, user tasks, incidents, and jobs. Use `--dateField` to specify which date field to filter on. Each resource has a different default:

| Resource          | Default `dateField` | Available date fields                                       |
| :---------------- | :------------------ | :---------------------------------------------------------- |
| Process instances | `startDate`         | `startDate`, `endDate`                                      |
| User tasks        | `creationDate`      | `creationDate`, `completionDate`, `followUpDate`, `dueDate` |
| Incidents         | `creationTime`      | `creationTime`                                              |
| Jobs              | `creationTime`      | `creationTime`, `lastUpdateTime`                            |

```bash
# Process instances that ended in January
c8 list pi --all --between=2025-01-01..2025-01-31 --dateField=endDate

# User tasks due this week
c8 list ut --all --between=2025-03-03..2025-03-07 --dateField=dueDate

# Incidents created today
c8 list inc --between=2025-03-05..2025-03-05

# Jobs created in a date range
c8 list jobs --between=2025-01-01..2025-12-31
```

`--between` also works with the `list` command:

```bash
c8 list pi --between=2025-01-01..2025-03-31
c8 list ut --between=2025-03-01..2025-03-31
c8 list inc --between=2025-03-05..2025-03-05
c8 list jobs --between=2025-01-01..2025-12-31
```

### Wildcard search

String filters support wildcard matching:

- `*` — matches zero or more characters.
- `?` — matches exactly one character.

```bash
c8 list pd --name='*order*'
c8 list pd --id='process-v?'
c8 list jobs --type='*-service'
c8 search variables --name='order*'
```

Wildcard-capable fields per resource:

| Resource            | Fields                   |
| :------------------ | :----------------------- |
| Process definitions | `--name`, `--id`         |
| Process instances   | `--id`                   |
| User tasks          | `--assignee`             |
| Incidents           | `--errorMessage`, `--id` |
| Jobs                | `--type`                 |
| Variables           | `--name`, `--value`      |

### Case-insensitive search

Prefix a flag name with `i` to make the filter case-insensitive. Case-insensitive filtering is performed client-side after fetching results.

```bash
c8 list pd --iname='*ORDER*'
c8 list ut --all --iassignee=John
c8 list jobs --itype='*Service*'
c8 list inc --ierrorMessage='*timeout*'
c8 search variables --iname='OrderId'
```

Case-insensitive flags per resource:

| Resource            | Flags                      |
| :------------------ | :------------------------- |
| Process definitions | `--iname`, `--iid`         |
| Process instances   | `--iid`                    |
| User tasks          | `--iassignee`              |
| Incidents           | `--ierrorMessage`, `--iid` |
| Jobs                | `--itype`                  |
| Variables           | `--iname`, `--ivalue`      |

:::note
Case-insensitive filtering fetches up to 1000 results from the server and filters client-side. For large result sets, combine with case-sensitive filters to narrow results first.
:::

### Filter process definitions

```bash
c8 list pd --id=order-process
c8 list pd --name=Order
c8 list pd --key=2251799813685249
c8 list pd --id=order-process --name=Order

# Using a specific profile for this search
c8 list pd --id=order-process --profile=prod
```

### Filter process instances

```bash
c8 list pi --state=ACTIVE
c8 list pi --all --id=order-process
c8 list pi --all --businessId=order-123
c8 list pi --all --processDefinitionKey=2251799813685249
c8 list pi --all --parentProcessInstanceKey=2251799813685250
c8 list pi --id=order-process --state=ACTIVE

# Filter by date range
c8 list pi --all --between=2025-01-01..2025-03-31
c8 list pi --all --between=2025-01-01..2025-06-30 --dateField=endDate
```

### Filter user tasks

```bash
c8 list ut --state=CREATED
c8 list ut --all --assignee=john.doe
c8 list ut --all --processInstanceKey=2251799813685249
c8 list ut --all --elementId=UserTask_Approve
c8 list ut --state=CREATED --assignee=john.doe

# Filter by date range
c8 list ut --all --between=2025-03-01..2025-03-31
c8 list ut --all --between=2025-03-01..2025-03-31 --dateField=dueDate
```

### Filter incidents

```bash
c8 list inc --state=ACTIVE
c8 list inc --processInstanceKey=2251799813685249
c8 list inc --errorType=JOB_NO_RETRIES
c8 list inc --errorMessage='*timeout*'
c8 list inc --state=ACTIVE --errorType=JOB_NO_RETRIES

# Filter by creation time
c8 list inc --between=2025-03-01..2025-03-05

# Include the incidents of the instances it called (requires --processInstanceKey)
c8 list inc --processInstanceKey=2251799813685249 --includeCalled
```

### Filter jobs

```bash
c8 list jobs --type=email-service
c8 list jobs --state=CREATED
c8 list jobs --processInstanceKey=2251799813685249
c8 list jobs --type=email-service --state=CREATED

# Filter by date range
c8 list jobs --between=2025-01-01..2025-12-31
c8 list jobs --between=2025-01-01..2025-12-31 --dateField=lastUpdateTime
```

### Search variables

```bash
c8 search variables --name=orderId
c8 search variables --value=12345
c8 search variables --processInstanceKey=2251799813685249
c8 search variables --scopeKey=2251799813685260

# Show full (non-truncated) variable values
c8 search variables --name=orderPayload --fullValue
```

By default, long variable values are truncated. Truncated values show a `✓` in the "Truncated" column. Use `--fullValue` to see complete values.

### Search wait states

Wait states are the points where a process instance is waiting — an open job, a message subscription, a timer, a condition, a user task, or a signal. Use `search wait-state` (alias `ws`) to find them:

```bash
# All wait states for a process instance
c8 search ws --processInstanceKey=2251799813685249

# Filter by wait state type (JOB, MESSAGE, TIMER, CONDITION, USER_TASK, SIGNAL)
c8 search ws --waitStateType=JOB

# Filter by BPMN element type, or by element ID (supports wildcards)
c8 search ws --elementType=SERVICE_TASK
c8 search ws --elementId='*Approve*'
```

### Search element instances

Element instances are the elements a process instance has entered — active, completed, or terminated. Use `search element-instance` (alias `ei`):

```bash
# All element instances of a process instance
c8 search ei --processInstanceKey=2251799813685249

# Filter by state (ACTIVE, COMPLETED, TERMINATED)
c8 search ei --processInstanceKey=2251799813685249 --state=ACTIVE

# Filter by BPMN element type, or by element ID (wildcards need Camunda 8.10+)
c8 search ei --elementType=USER_TASK
c8 search ei --elementId='*Approve*'
```

### Search message subscriptions

```bash
# All message subscriptions of a process instance
c8 search message-subscriptions --processInstanceKey=2251799813685249

# Filter by message name or correlation key (supports wildcards)
c8 search message-subscriptions --messageName='order-*'
c8 search message-subscriptions --correlationKey=order-123

# Filter by state (CREATED, CORRELATED, DELETED, MIGRATED)
c8 search message-subscriptions --state=CREATED
```

## Variables

### Set variables

Set variables on a process instance or a specific flow element scope using its element instance key:

```bash
# Set variables on a process instance (propagated to the outermost scope by default)
c8 set variable 2251799813685249 --variables='{"status":"approved","amount":100}'

# Set variables in the local scope only (not propagated to the parent scope)
c8 set variable 2251799813685249 --variables='{"localCounter":1}' --local
```

The `--variables` flag accepts a JSON object. Use `--local` to restrict the update to the specified element instance scope instead of propagating to the outermost scope.

Every command that takes `--variables` also accepts `@file.json` to read the JSON from a file and `@-` to read it from stdin. Prefer these when the payload is large or contains quotes — some shells (notably PowerShell) strip or re-split the quotes of inline JSON before the CLI ever sees it:

```bash
c8 complete job 2251799813685252 --variables=@vars.json
Get-Content vars.json | c8 complete job 2251799813685252 --variables=@-
```

When inline JSON arrives with all of its quotes stripped (`{a:b}` instead of `{"a":"b"}`), the CLI restores them and prints a warning showing the payload it recovered. Restoration is best-effort: it cannot tell `{"a":1}` from `{"a":"1"}`, and it fails outright when a stripped string contained a `:` or `,` of its own. Use `@file.json` or `@-` for anything non-trivial.

The element instance key is the key of the process instance or the specific flow element scope you want to update. You can retrieve these keys from `c8 get pi` or `c8 list pi --all`.

## Identity management

Manage users, roles, groups, tenants, authorizations, and mapping rules.

### Users

```bash
c8 list users
c8 list users --name=John --email='john@example.com'
c8 get user john
c8 create user --username=john --name='John Doe' --email=john@example.com --password=secret
c8 delete user john
```

### Roles

```bash
c8 list roles
c8 search roles --name=admin
c8 get role my-role
c8 create role --name=my-role
c8 delete role my-role
```

### Groups

```bash
c8 list groups
c8 search groups --name=developers
c8 get group developers
c8 create group --groupId=developers --name=Developers
c8 delete group developers
```

### Tenants

```bash
c8 list tenants
c8 search tenants --name=Production
c8 get tenant prod
c8 create tenant --tenantId=prod --name='Production'
c8 delete tenant prod
```

### Authorizations

```bash
c8 list auth
c8 search auth --ownerId=john --resourceType=process-definition
c8 get auth 123456
c8 create auth --ownerId=john --ownerType=USER --resourceType=process-definition --resourceId='*' --permissions=READ,CREATE
c8 delete auth 123456
```

### Mapping rules

```bash
c8 list mapping-rules
c8 search mapping-rules --claimName=department
c8 get mapping-rule my-rule
c8 create mapping-rule --mappingRuleId=my-rule --name=my-rule --claimName=department --claimValue=engineering
c8 delete mapping-rule my-rule
```

### Assign and unassign

Use `assign` and `unassign` to manage membership between identity resources:

```bash
# Assign a role to a user
c8 assign role admin --to-user=john

# Assign a user to a group
c8 assign user john --to-group=developers

# Assign a group to a tenant
c8 assign group developers --to-tenant=prod

# Unassign a role from a user
c8 unassign role admin --from-user=john
```

Supported assignment targets:

| Resource       | `assign` targets                                              | `unassign` sources                                                    |
| :------------- | :------------------------------------------------------------ | :-------------------------------------------------------------------- |
| `role`         | `--to-user`, `--to-group`, `--to-tenant`, `--to-mapping-rule` | `--from-user`, `--from-group`, `--from-tenant`, `--from-mapping-rule` |
| `user`         | `--to-group`, `--to-tenant`                                   | `--from-group`, `--from-tenant`                                       |
| `group`        | `--to-tenant`                                                 | `--from-tenant`                                                       |
| `mapping-rule` | `--to-group`, `--to-tenant`                                   | `--from-group`, `--from-tenant`                                       |

## Messages

### Publish a message

```bash
c8 publish msg order-placed
c8 publish msg order-placed --correlationKey=order-12345
c8 publish msg order-placed --correlationKey=order-12345 --variables='{"orderId":"12345","total":250.00}'
c8 publish msg order-placed --correlationKey=order-12345 --timeToLive=3600000
```

### Correlate a message

Use `correlate` to correlate a message synchronously. It is a separate command from `publish` (`POST /messages/correlation` instead of `POST /messages/publication`) and accepts a `--correlationKey` and optional `--variables`:

- The message is correlated immediately and the command prints the `messageKey` and the `processInstanceKey` of one affected instance (a started instance if a message start event matched, which takes priority over existing subscriptions); the message may have correlated to further instances whose keys are not returned.
- If no subscription matches the message, the command fails instead of buffering it.
- `--timeToLive` is not supported. To buffer a message until a subscription opens, use `c8 publish msg` with a positive `--timeToLive` in milliseconds instead (the default TTL is 0, so without it the message is not buffered).

```bash
c8 correlate msg payment-received --correlationKey=order-12345 --variables='{"amount":250.00}'
```

## Forms

Retrieve the form linked to a user task or process definition:

```bash
# Search both user tasks and process definitions
c8 get form 2251799813685251

# User task form only
c8 get form 2251799813685251 --ut

# Start form for a process definition only
c8 get form 2251799813685252 --pd

# Using a specific profile
c8 get form 2251799813685251 --profile=prod
```

When no flag is specified, the CLI searches both types and reports where the form was found.

## Sorting and limiting results

Use `--sortBy`, `--asc`, and `--desc` to control result ordering, and `--limit` to cap the number of results:

```bash
# Sort process instances ascending by key
c8 list pi --sortBy=key --asc

# Sort user tasks descending by creation time
c8 list ut --state=CREATED --sortBy=creationDate --desc

# Limit results
c8 list pi --limit=10
```

## Output

Search and list results display as tables in text mode:

```text
Key              | Process ID     | State  | Version | Tenant ID
2251799813685260 | order-process  | ACTIVE | 3       | <default>
2251799813685270 | order-process  | ACTIVE | 3       | <default>
Found 2 process instance(s)
```

Switch to JSON for scripting and automation:

```bash
c8 output json
c8 list pi --state=ACTIVE
# [{"processInstanceKey":"2251799813685260", ...}, ...]
```
