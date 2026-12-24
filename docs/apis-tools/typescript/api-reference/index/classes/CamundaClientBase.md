---
title: "Class: CamundaClientBase"
sidebar_label: "CamundaClientBase"
mdx:
  format: md
---

# Class: CamundaClientBase

The Camunda client's operation methods. Create clients with [createCamundaClient](../functions/createCamundaClient.md)
or [CamundaClient](../variables/CamundaClient.md), which add `.paginate(...)` to every search operation.

## Extends

- `CamundaCore`

## Constructors

### Constructor

```ts
new CamundaClientBase(opts?): CamundaClientBase;
```

#### Parameters

##### opts?

[`CamundaOptions`](../interfaces/CamundaOptions.md) = `{}`

#### Returns

`CamundaClientBase`

#### Overrides

`CamundaCore.constructor`

## Properties

### \_leaseRegistry

```ts
_leaseRegistry: JobLeaseRegistry;
```

**`Internal`**

Cluster-scoped job-lease registry (docs/design/job-lease-tracking.md). Replaced only when
`configure()` changes the normalized REST address (reset rule).

#### Inherited from

`CamundaCore._leaseRegistry`

## Accessors

### clock

#### Get Signature

```ts
get clock(): Clock;
```

Clock backing SDK-internal cadence. The injected one when supplied, else the live clock.

##### Returns

[`Clock`](../interfaces/Clock.md)

#### Inherited from

`CamundaCore.clock`

---

### config

#### Get Signature

```ts
get config(): Readonly<CamundaConfig>;
```

##### Returns

`Readonly`\<[`CamundaConfig`](../interfaces/CamundaConfig.md)\>

#### Inherited from

`CamundaCore.config`

---

### random

#### Get Signature

```ts
get random(): RandomSource;
```

Randomness behind SDK-internal jitter. The injected source when supplied, else the live one.

##### Returns

[`RandomSource`](../interfaces/RandomSource.md)

#### Inherited from

`CamundaCore.random`

## Methods

### \_getSupportLogger()

```ts
_getSupportLogger(): SupportLogger;
```

Internal accessor for support logger (no public API commitment yet).

#### Returns

[`SupportLogger`](../interfaces/SupportLogger.md)

#### Inherited from

`CamundaCore._getSupportLogger`

---

### \_invokeWithRetry()

```ts
_invokeWithRetry<T>(rawOp, opts): Promise<T>;
```

Internal invocation helper to apply global backpressure gating + retry + normalization

#### Type Parameters

##### T

`T`

#### Parameters

##### rawOp

() => `Promise`\<`T`\>

##### opts

###### classify?

(`e`) => `object`

###### exempt?

`boolean`

###### jobCommand?

\{
`body?`: `any`;
`retry?`: `JobCommandRetryOptions`;
`signal?`: `AbortSignal`;
\}

Job commands: request body, caller signal and per-call retry options.

###### jobCommand.body?

`any`

###### jobCommand.retry?

`JobCommandRetryOptions`

###### jobCommand.signal?

`AbortSignal`

###### lease?

\{
`input?`: `any`;
`signal?`: `AbortSignal`;
\}

Lease-tracked operations: the operation input (see jobLeaseRegistry.ts).

###### lease.input?

`any`

###### lease.signal?

`AbortSignal`

###### opId

`string`

###### retryOverride?

\| `false`
\| `Partial`\<[`HttpRetryPolicy`](../interfaces/HttpRetryPolicy.md)\>

#### Returns

`Promise`\<`T`\>

#### Inherited from

`CamundaCore._invokeWithRetry`

---

### activateAdHocSubProcessActivities()

```ts
activateAdHocSubProcessActivities(input, options?): CancelablePromise<void>;
```

Activate activities within an ad-hoc sub-process

Activates selected activities within an ad-hoc sub-process identified by element ID.
The provided element IDs must exist within the ad-hoc sub-process instance identified by the
provided adHocSubProcessInstanceKey.

-

#### Parameters

##### input

[`activateAdHocSubProcessActivitiesInput`](../type-aliases/activateAdHocSubProcessActivitiesInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Activate ad-hoc sub-process activities**

```ts
async function activateAdHocSubProcessActivitiesExample(
  adHocSubProcessInstanceKey: ElementInstanceKey,
  elementId: ElementId
) {
  const camunda = createCamundaClient();

  await camunda.activateAdHocSubProcessActivities({
    adHocSubProcessInstanceKey,
    elements: [{ elementId }],
  });
}
```

#### Operation Id

activateAdHocSubProcessActivities

#### Tags

Ad-hoc sub-process

---

### activateJobs()

#### Call Signature

```ts
activateJobs(input, options?): CancelablePromise<{
  jobs: EnrichedActivatedJobOf<ActivatedJobResultWithJobLeaseToken>[];
}>;
```

Activate jobs

Iterate through all known partitions and activate jobs up to the requested maximum.

-

##### Parameters

###### input

[`JobActivationRequest`](../type-aliases/JobActivationRequest.md) & `object`

###### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

##### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<\{
`jobs`: [`EnrichedActivatedJobOf`](../type-aliases/EnrichedActivatedJobOf.md)\<[`ActivatedJobResultWithJobLeaseToken`](../type-aliases/ActivatedJobResultWithJobLeaseToken.md)\>[];
\}\>

##### Example

**Activate and process jobs**

```ts
async function activateJobsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.activateJobs({
    type: "payment-processing",
    timeout: 30000,
    maxJobsToActivate: 5,
  });

  for (const job of result.jobs) {
    console.log(`Job ${job.jobKey}: ${job.type}`);

    // Each enriched job has helper methods
    await job.complete({ paymentId: "PAY-123" });
  }
}
```

##### Operation Id

activateJobs

##### Tags

Job

#### Call Signature

```ts
activateJobs(input, options?): CancelablePromise<{
  jobs: EnrichedActivatedJobOf<ActivatedJobResultWithoutJobLeaseToken>[];
}>;
```

Activate jobs

Iterate through all known partitions and activate jobs up to the requested maximum.

-

##### Parameters

###### input

[`JobActivationRequest`](../type-aliases/JobActivationRequest.md) & `object`

###### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

##### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<\{
`jobs`: [`EnrichedActivatedJobOf`](../type-aliases/EnrichedActivatedJobOf.md)\<[`ActivatedJobResultWithoutJobLeaseToken`](../type-aliases/ActivatedJobResultWithoutJobLeaseToken.md)\>[];
\}\>

##### Example

**Activate and process jobs**

```ts
async function activateJobsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.activateJobs({
    type: "payment-processing",
    timeout: 30000,
    maxJobsToActivate: 5,
  });

  for (const job of result.jobs) {
    console.log(`Job ${job.jobKey}: ${job.type}`);

    // Each enriched job has helper methods
    await job.complete({ paymentId: "PAY-123" });
  }
}
```

##### Operation Id

activateJobs

##### Tags

Job

#### Call Signature

```ts
activateJobs(input, options?): CancelablePromise<{
  jobs: EnrichedActivatedJob[];
}>;
```

Activate jobs

Iterate through all known partitions and activate jobs up to the requested maximum.

-

##### Parameters

###### input

[`JobActivationRequest`](../type-aliases/JobActivationRequest.md)

###### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

##### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<\{
`jobs`: [`EnrichedActivatedJob`](../interfaces/EnrichedActivatedJob.md)[];
\}\>

##### Example

**Activate and process jobs**

```ts
async function activateJobsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.activateJobs({
    type: "payment-processing",
    timeout: 30000,
    maxJobsToActivate: 5,
  });

  for (const job of result.jobs) {
    console.log(`Job ${job.jobKey}: ${job.type}`);

    // Each enriched job has helper methods
    await job.complete({ paymentId: "PAY-123" });
  }
}
```

##### Operation Id

activateJobs

##### Tags

Job

---

### activateProbes()

```ts
activateProbes(input, options?): CancelablePromise<ProbeActivationResult>;
```

Activate probes (alpha)

Collects probes of the given probe IDs for a worker, up to the requested maximum.

Like job activation, the request goes to every partition. When no probe is waiting, it is
held until a probe of one of these probe IDs is created or until `requestTimeout`. Probe
IDs on which the caller lacks the `ANSWER` permission are skipped. The worker answers each
probe with `POST /v2/probes/{probeKey}/answer` before the probe's `deadline`.

This endpoint is an alpha feature and may be subject to change
in future releases.

-

#### Parameters

##### input

[`ProbeActivationRequest`](../type-aliases/ProbeActivationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProbeActivationResult`](../type-aliases/ProbeActivationResult.md)\>

#### Example

**Activate probes**

```ts
async function activateProbesExample() {
  const camunda = createCamundaClient();

  const result = await camunda.activateProbes({
    probeIds: [
      ProbeId.assumeExists(
        "validate-configuration/io.camunda:aws-credential:1"
      ),
      ProbeId.assumeExists("validate-configuration/io.camunda:slack:1"),
    ],
    worker: "connectors-runtime",
    maxProbesToActivate: 10,
    // A negative timeout turns long polling off: the request returns at once,
    // with an empty list when no probe is waiting.
    requestTimeout: -1,
  });

  for (const probe of result.probes) {
    console.log(
      `Probe ${probe.probeKey} (${probe.probeId}) must be answered by ${probe.deadline}`
    );

    // Answer before the deadline with POST /probes/{probeKey}/answer
    await camunda.answerProbe({
      probeKey: probe.probeKey,
      outcome: "OK",
      data: { valid: true },
    });
  }
}
```

#### Operation Id

activateProbes

#### Tags

Probe

---

### addClock()

```ts
addClock(input, options?): CancelablePromise<ClockResult>;
```

Add time to internal clock

Moves the Zeebe engine's internal clock forward or backward by the given offset.
Unlike pinning, the clock keeps ticking in real time after the offset is added. If the
clock is pinned, it stays pinned and moves to the pinned time plus the offset.

Each request adds to the time of the clock, so adding `PT1H` twice moves the clock two
hours ahead. Use `POST /v2/clock/reset` to remove all added time and return the clock to
the system time.

The response contains the new time of the clock. The change reaches all partitions
shortly after it is accepted, so a request sent right after it may still use the previous
time.

-

#### Parameters

##### input

[`ClockAddRequest`](../type-aliases/ClockAddRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClockResult`](../type-aliases/ClockResult.md)\>

#### Example

**Add time to the cluster clock**

```ts
async function addClockExample() {
  const camunda = createCamundaClient();

  const clock = await camunda.addClock({
    offset: "PT1H",
  });

  console.log(`Clock advanced to: ${clock.timestamp}`);
}
```

#### Operation Id

addClock

#### Tags

Clock

---

### answerProbe()

```ts
answerProbe(input, options?): CancelablePromise<void>;
```

Answer probe (alpha)

Sends a worker's answer to a probe it collected, which ends the probe.

The body is one of three shapes, chosen by `outcome`: `OK` with the result in `data`,
`UNSUPPORTED`, or `ERROR` with a `message`. The client that created the probe gets this
answer with the name of the worker that collected the probe.

This endpoint is an alpha feature and may be subject to change
in future releases.

-

#### Parameters

##### input

[`answerProbeInput`](../type-aliases/answerProbeInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Answer a probe**

```ts
async function answerProbeExample(probeKey: ProbeKey) {
  const camunda = createCamundaClient();

  // Answer with `UNSUPPORTED`, or with `ERROR` and a `message`, when the worker
  // cannot produce a result.
  await camunda.answerProbe({
    probeKey,
    outcome: "OK",
    data: {
      valid: true,
      region: "eu-west-1",
    },
  });
}
```

#### Operation Id

answerProbe

#### Tags

Probe

---

### assignClientToGroup()

```ts
assignClientToGroup(input, options?): CancelablePromise<void>;
```

Assign a client to a group

Assigns a client to a group, making it a member of the group.
Members of the group inherit the group authorizations, roles, and tenant assignments.

-

#### Parameters

##### input

[`assignClientToGroupInput`](../type-aliases/assignClientToGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a client to a group**

```ts
async function assignClientToGroupExample(
  groupId: GroupId,
  clientId: ClientId
) {
  const camunda = createCamundaClient();

  await camunda.assignClientToGroup({
    groupId,
    clientId,
  });
}
```

#### Operation Id

assignClientToGroup

#### Tags

Group

---

### assignClientToTenant()

```ts
assignClientToTenant(input, options?): CancelablePromise<void>;
```

Assign a client to a tenant

Assign the client to the specified tenant.
The client can then access tenant data and perform authorized actions.

-

#### Parameters

##### input

[`assignClientToTenantInput`](../type-aliases/assignClientToTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a client to a tenant**

```ts
async function assignClientToTenantExample(
  tenantId: TenantId,
  clientId: ClientId
) {
  const camunda = createCamundaClient();

  await camunda.assignClientToTenant({
    tenantId,
    clientId,
  });
}
```

#### Operation Id

assignClientToTenant

#### Tags

Tenant

---

### assignGroupToTenant()

```ts
assignGroupToTenant(input, options?): CancelablePromise<void>;
```

Assign a group to a tenant

Assigns a group to a specified tenant.
Group members (users, clients) can then access tenant data and perform authorized actions.

-

#### Parameters

##### input

[`assignGroupToTenantInput`](../type-aliases/assignGroupToTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a group to a tenant**

```ts
async function assignGroupToTenantExample(
  tenantId: TenantId,
  groupId: GroupId
) {
  const camunda = createCamundaClient();

  await camunda.assignGroupToTenant({
    tenantId,
    groupId,
  });
}
```

#### Operation Id

assignGroupToTenant

#### Tags

Tenant

---

### assignMappingRuleToGroup()

```ts
assignMappingRuleToGroup(input, options?): CancelablePromise<void>;
```

Assign a mapping rule to a group

Assigns a mapping rule to a group. *

#### Parameters

##### input

[`assignMappingRuleToGroupInput`](../type-aliases/assignMappingRuleToGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a mapping rule to a group**

```ts
async function assignMappingRuleToGroupExample(
  groupId: GroupId,
  mappingRuleId: MappingRuleId
) {
  const camunda = createCamundaClient();

  await camunda.assignMappingRuleToGroup({
    groupId,
    mappingRuleId,
  });
}
```

#### Operation Id

assignMappingRuleToGroup

#### Tags

Group

---

### assignMappingRuleToTenant()

```ts
assignMappingRuleToTenant(input, options?): CancelablePromise<void>;
```

Assign a mapping rule to a tenant

Assign a single mapping rule to a specified tenant. *

#### Parameters

##### input

[`assignMappingRuleToTenantInput`](../type-aliases/assignMappingRuleToTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a mapping rule to a tenant**

```ts
async function assignMappingRuleToTenantExample(
  tenantId: TenantId,
  mappingRuleId: MappingRuleId
) {
  const camunda = createCamundaClient();

  await camunda.assignMappingRuleToTenant({
    tenantId,
    mappingRuleId,
  });
}
```

#### Operation Id

assignMappingRuleToTenant

#### Tags

Tenant

---

### assignProcessInstanceBusinessId()

```ts
assignProcessInstanceBusinessId(input, options?): CancelablePromise<void>;
```

Assign business id to process instance

Assigns a business id to an already-running process instance that currently has none.

The assignment is single and irreversible: only artifacts created after the assignment
(for example future jobs, user tasks, decision instances, and message subscriptions) carry
the business id, while existing artifacts are not retroactively enriched. Re-sending the
same business id succeeds as a no-op. This endpoint is only useful while business id
uniqueness enforcement is disabled; when it is enabled, the request is rejected with a 409
response.

-

#### Parameters

##### input

[`assignProcessInstanceBusinessIdInput`](../type-aliases/assignProcessInstanceBusinessIdInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a business ID to a process instance**

```ts
async function assignProcessInstanceBusinessIdExample(
  processInstanceKey: ProcessInstanceKey,
  businessId: BusinessId
) {
  const camunda = createCamundaClient();

  await camunda.assignProcessInstanceBusinessId({
    processInstanceKey,
    businessId,
  });
}
```

#### Operation Id

assignProcessInstanceBusinessId

#### Tags

Process instance

---

### assignRoleToClient()

```ts
assignRoleToClient(input, options?): CancelablePromise<void>;
```

Assign a role to a client

Assigns the specified role to the client. The client will inherit the authorizations associated with this role. *

#### Parameters

##### input

[`assignRoleToClientInput`](../type-aliases/assignRoleToClientInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a role to a client**

```ts
async function assignRoleToClientExample(roleId: RoleId, clientId: ClientId) {
  const camunda = createCamundaClient();

  await camunda.assignRoleToClient({
    roleId,
    clientId,
  });
}
```

#### Operation Id

assignRoleToClient

#### Tags

Role

---

### assignRoleToGroup()

```ts
assignRoleToGroup(input, options?): CancelablePromise<void>;
```

Assign a role to a group

Assigns the specified role to the group. Every member of the group (user or client) will inherit the authorizations associated with this role. *

#### Parameters

##### input

[`assignRoleToGroupInput`](../type-aliases/assignRoleToGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a role to a group**

```ts
async function assignRoleToGroupExample(roleId: RoleId, groupId: GroupId) {
  const camunda = createCamundaClient();

  await camunda.assignRoleToGroup({
    roleId,
    groupId,
  });
}
```

#### Operation Id

assignRoleToGroup

#### Tags

Role

---

### assignRoleToMappingRule()

```ts
assignRoleToMappingRule(input, options?): CancelablePromise<void>;
```

Assign a role to a mapping rule

Assigns a role to a mapping rule. *

#### Parameters

##### input

[`assignRoleToMappingRuleInput`](../type-aliases/assignRoleToMappingRuleInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a role to a mapping rule**

```ts
async function assignRoleToMappingRuleExample(
  roleId: RoleId,
  mappingRuleId: MappingRuleId
) {
  const camunda = createCamundaClient();

  await camunda.assignRoleToMappingRule({
    roleId,
    mappingRuleId,
  });
}
```

#### Operation Id

assignRoleToMappingRule

#### Tags

Role

---

### assignRoleToTenant()

```ts
assignRoleToTenant(input, options?): CancelablePromise<void>;
```

Assign a role to a tenant

Assigns a role to a specified tenant.
Users, Clients or Groups, that have the role assigned, will get access to the tenant's data and can perform actions according to their authorizations.

-

#### Parameters

##### input

[`assignRoleToTenantInput`](../type-aliases/assignRoleToTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a role to a tenant**

```ts
async function assignRoleToTenantExample(tenantId: TenantId, roleId: RoleId) {
  const camunda = createCamundaClient();

  await camunda.assignRoleToTenant({
    tenantId,
    roleId,
  });
}
```

#### Operation Id

assignRoleToTenant

#### Tags

Tenant

---

### assignRoleToUser()

```ts
assignRoleToUser(input, options?): CancelablePromise<void>;
```

Assign a role to a user

Assigns the specified role to the user. The user will inherit the authorizations associated with this role. *

#### Parameters

##### input

[`assignRoleToUserInput`](../type-aliases/assignRoleToUserInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a role to a user**

```ts
async function assignRoleToUserExample(roleId: RoleId, username: Username) {
  const camunda = createCamundaClient();

  await camunda.assignRoleToUser({
    roleId,
    username,
  });
}
```

#### Operation Id

assignRoleToUser

#### Tags

Role

---

### assignUserTask()

```ts
assignUserTask(input, options?): CancelablePromise<void>;
```

Assign user task

Assigns a user task with the given key to the given assignee. Assignment waits for blocking task listeners on this lifecycle transition. If listener processing is delayed beyond the request timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

-

#### Parameters

##### input

[`assignUserTaskInput`](../type-aliases/assignUserTaskInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a user task**

```ts
async function assignUserTaskExample(userTaskKey: UserTaskKey) {
  const camunda = createCamundaClient();

  await camunda.assignUserTask({
    userTaskKey,
    assignee: "alice",
    allowOverride: true,
  });
}
```

#### Operation Id

assignUserTask

#### Tags

User task

---

### assignUserToGroup()

```ts
assignUserToGroup(input, options?): CancelablePromise<void>;
```

Assign a user to a group

Assigns a user to a group, making the user a member of the group.
Group members inherit the group authorizations, roles, and tenant assignments.

-

#### Parameters

##### input

[`assignUserToGroupInput`](../type-aliases/assignUserToGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a user to a group**

```ts
async function assignUserToGroupExample(groupId: GroupId, username: Username) {
  const camunda = createCamundaClient();

  await camunda.assignUserToGroup({
    groupId,
    username,
  });
}
```

#### Operation Id

assignUserToGroup

#### Tags

Group

---

### assignUserToTenant()

```ts
assignUserToTenant(input, options?): CancelablePromise<void>;
```

Assign a user to a tenant

Assign a single user to a specified tenant. The user can then access tenant data and perform authorized actions. *

#### Parameters

##### input

[`assignUserToTenantInput`](../type-aliases/assignUserToTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Assign a user to a tenant**

```ts
async function assignUserToTenantExample(
  tenantId: TenantId,
  username: Username
) {
  const camunda = createCamundaClient();

  await camunda.assignUserToTenant({
    tenantId,
    username,
  });
}
```

#### Operation Id

assignUserToTenant

#### Tags

Tenant

---

### broadcastSignal()

```ts
broadcastSignal(input, options?): CancelablePromise<SignalBroadcastResult>;
```

Broadcast signal

Broadcasts a signal. *

#### Parameters

##### input

[`SignalBroadcastRequest`](../type-aliases/SignalBroadcastRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`SignalBroadcastResult`](../type-aliases/SignalBroadcastResult.md)\>

#### Example

**Broadcast a signal**

```ts
async function broadcastSignalExample() {
  const camunda = createCamundaClient();

  const result = await camunda.broadcastSignal({
    signalName: "system-shutdown",
    variables: {
      reason: "Scheduled maintenance",
    },
  });

  console.log(`Signal broadcast key: ${result.signalKey}`);
}
```

#### Operation Id

broadcastSignal

#### Tags

Signal

---

### cancelBatchOperation()

```ts
cancelBatchOperation(input, options?): CancelablePromise<void>;
```

Cancel Batch operation

Cancels a running batch operation.
This is done asynchronously, the progress can be tracked using the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

###### batchOperationKey

[`BatchOperationKey`](../type-aliases/BatchOperationKey.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Cancel a batch operation**

```ts
async function cancelBatchOperationExample(
  batchOperationKey: BatchOperationKey
) {
  const camunda = createCamundaClient();

  await camunda.cancelBatchOperation({ batchOperationKey });
}
```

#### Operation Id

cancelBatchOperation

#### Tags

Batch operation

---

### cancelClusterRebalance()

```ts
cancelClusterRebalance(options?): CancelablePromise<RebalanceCancellationResponse>;
```

Stop the running rebalance

Asks the running rebalance to stop once the transfer in flight has finished. Partitions already transferred keep their new leaders, and those the rebalance had not yet reached keep their current ones.

Cancellation requests are idempotent and always accepted. The `wasRunning` response field can be used to distinguish a cancellation that found a running rebalance from one that did not.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RebalanceCancellationResponse`](../type-aliases/RebalanceCancellationResponse.md)\>

#### Example

**Cancel the running cluster rebalance**

```ts
async function cancelClusterRebalanceExample() {
  const camunda = createCamundaClient();

  const result = await camunda.cancelClusterRebalance();

  console.log(
    `Cancel requested; was a rebalance running? ${result.wasRunning}`
  );
}
```

#### Operation Id

cancelClusterRebalance

#### Tags

Cluster

---

### cancelProcessInstance()

```ts
cancelProcessInstance(input, options?): CancelablePromise<void>;
```

Cancel process instance

Cancels a running process instance. As a cancellation includes more than just the removal of the process instance resource, the cancellation resource must be posted. Cancellation can wait on listener-related processing; when that processing does not complete in time, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

-

#### Parameters

##### input

[`cancelProcessInstanceInput`](../type-aliases/cancelProcessInstanceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Cancel a process instance**

```ts
async function cancelProcessInstanceExample(
  processDefinitionId: ProcessDefinitionId
) {
  const camunda = createCamundaClient();

  // Create a process instance and get its key from the response
  const created = await camunda.createProcessInstance({
    processDefinitionId,
  });

  // Cancel the process instance using the key from the creation response
  await camunda.cancelProcessInstance({
    processInstanceKey: created.processInstanceKey,
  });
}
```

#### Operation Id

cancelProcessInstance

#### Tags

Process instance

---

### cancelProcessInstancesBatchOperation()

```ts
cancelProcessInstancesBatchOperation(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Cancel process instances (batch)

Cancels multiple active or suspended process instances.
Only ACTIVE and SUSPENDED root instances are cancelled; child instances are cancelled
together with their root instance. The given filter only narrows the batch, so a filter on
parentProcessInstanceKey matches no instances. Other `state` operators (`$neq`, `$notIn`,
`$exists`, `$like`) are applied as given and are not validated.
This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

[`ProcessInstanceCancellationBatchOperationRequest`](../type-aliases/ProcessInstanceCancellationBatchOperationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Cancel process instances in batch**

```ts
async function cancelProcessInstancesBatchOperationExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.cancelProcessInstancesBatchOperation({
    filter: {
      processDefinitionKey,
    },
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

cancelProcessInstancesBatchOperation

#### Tags

Process instance

---

### changeClusterMode()

```ts
changeClusterMode(input, options?): CancelablePromise<ClusterModeChangeResponse>;
```

Change cluster mode

Transitions the cluster between processing and recovery mode. This is a non-blocking operation: the request is acknowledged once the change has been accepted, before the transition itself has completed. Entering recovery mode deactivates all partitions so that only a restricted set of read-only operations remains available; exiting recovery mode returns the cluster to normal processing. Returns the planned cluster change so its progress can be monitored via the topology. *

#### Parameters

##### input

[`changeClusterModeInput`](../type-aliases/changeClusterModeInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterModeChangeResponse`](../type-aliases/ClusterModeChangeResponse.md)\>

#### Example

**Change cluster mode**

```ts
async function changeClusterModeExample() {
  const camunda = createCamundaClient();

  // Transition the cluster into recovery mode. Pass `dryRun: true` to validate
  // the request and inspect the resulting plan without applying it. Omit it (or
  // set it to false) to actually trigger the transition.
  const change = await camunda.changeClusterMode({
    mode: "RECOVERING",
    dryRun: true,
  });

  // Operations are grouped by physical tenant; a null tenant means the operation
  // is not scoped to one, such as a broker lifecycle operation.
  console.log(`Cluster change ${change.changeId}:`);
  for (const group of change.plannedChanges) {
    console.log(`  ${group.physicalTenantId ?? "cluster-wide"}:`);
    for (const op of group.operations) {
      console.log(`    ${op.operation}${op.mode ? ` -> ${op.mode}` : ""}`);
    }
  }
}
```

#### Operation Id

changeClusterMode

#### Tags

Recovery

---

### changeClusterModeAsClusterAdmin()

```ts
changeClusterModeAsClusterAdmin(input, options?): CancelablePromise<ClusterModeChangeResponse>;
```

Change the cluster mode of one or every physical tenant

Transitions physical tenants between processing and recovery mode.

If the `physicalTenantId` parameter is not provided, all available physical tenants are transitioned individually.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. *

#### Parameters

##### input

[`changeClusterModeAsClusterAdminInput`](../type-aliases/changeClusterModeAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterModeChangeResponse`](../type-aliases/ClusterModeChangeResponse.md)\>

#### Example

**Change cluster mode as cluster admin**

```ts
async function changeClusterModeAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // The cluster-admin variant can target a single physical tenant. Omit
  // `physicalTenantId` to apply the change to every physical tenant.
  const change = await camunda.changeClusterModeAsClusterAdmin({
    mode: "RECOVERING",
    physicalTenantId: "default",
    dryRun: true,
  });

  console.log(`Cluster change ${change.changeId}:`);
  for (const group of change.plannedChanges) {
    console.log(`  ${group.physicalTenantId ?? "cluster-wide"}:`);
    for (const op of group.operations) {
      console.log(`    ${op.operation}${op.mode ? ` -> ${op.mode}` : ""}`);
    }
  }
}
```

#### Operation Id

changeClusterModeAsClusterAdmin

#### Tags

Recovery

---

### clearAuthCache()

```ts
clearAuthCache(opts?): void;
```

#### Parameters

##### opts?

###### disk?

`boolean`

###### memory?

`boolean`

#### Returns

`void`

#### Inherited from

`CamundaCore.clearAuthCache`

---

### completeJob()

```ts
completeJob(input, options?): CancelablePromise<void>;
```

Complete job

Complete a job with the given payload, which allows completing the associated service task.

-

#### Parameters

##### input

[`completeJobInput`](../type-aliases/completeJobInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Complete a job**

```ts
async function completeJobExample(jobKey: JobKey) {
  const camunda = createCamundaClient();

  await camunda.completeJob({
    jobKey,
    variables: {
      paymentId: "PAY-123",
      status: "completed",
    },
  });
}
```

#### Operation Id

completeJob

#### Tags

Job

---

### completeUserTask()

```ts
completeUserTask(input, options?): CancelablePromise<void>;
```

Complete user task

Completes a user task with the given key. Completion waits for blocking task listeners on this lifecycle transition. If listener processing is delayed beyond the request timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

-

#### Parameters

##### input

[`completeUserTaskInput`](../type-aliases/completeUserTaskInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Complete a user task**

```ts
async function completeUserTaskExample(userTaskKey: UserTaskKey) {
  const camunda = createCamundaClient();

  await camunda.completeUserTask({
    userTaskKey,
    variables: {
      approved: true,
      comment: "Looks good",
    },
  });
}
```

#### Operation Id

completeUserTask

#### Tags

User task

---

### configure()

```ts
configure(next): void;
```

Merge new overrides and re-hydrate, then let registered job workers re-check a
transport selection that the new configuration may invalidate (e.g. Falcon → REST).

#### Parameters

##### next

[`CamundaOptions`](../interfaces/CamundaOptions.md)

#### Returns

`void`

#### Overrides

`CamundaCore.configure`

---

### correlateMessage()

```ts
correlateMessage(input, options?): CancelablePromise<MessageCorrelationResult>;
```

Correlate message

Publishes a message and correlates it to a subscription.
If correlation is successful it will return the first process instance key the message correlated with.
The message is not buffered.
Use the publish message endpoint to send messages that can be buffered.

-

#### Parameters

##### input

[`MessageCorrelationRequest`](../type-aliases/MessageCorrelationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`MessageCorrelationResult`](../type-aliases/MessageCorrelationResult.md)\>

#### Example

**Correlate a message**

```ts
async function correlateMessageExample() {
  const camunda = createCamundaClient();

  const result = await camunda.correlateMessage({
    name: "order-payment-received",
    correlationKey: "ORD-12345",
    variables: {
      paymentId: "PAY-123",
      amount: 99.95,
    },
  });

  console.log(`Message correlated to: ${result.processInstanceKey}`);
}
```

#### Operation Id

correlateMessage

#### Tags

Message

---

### createAdminUser()

```ts
createAdminUser(input, options?): CancelablePromise<UserCreateResult>;
```

Create admin user

Creates a new user and assigns the admin role to it. This endpoint is only usable when users are managed in the Orchestration Cluster and while no user is assigned to the admin role. *

#### Parameters

##### input

[`UserRequest`](../type-aliases/UserRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`UserCreateResult`](../type-aliases/UserCreateResult.md)\>

#### Example

**Create an admin user**

```ts
async function createAdminUserExample(username: Username) {
  const camunda = createCamundaClient();

  const result = await camunda.createAdminUser({
    username,
    name: "Admin User",
    email: "admin@example.com",
    password: "admin-password-123",
  });

  console.log(`Created admin user: ${result.username}`);
}
```

#### Operation Id

createAdminUser

#### Tags

Setup

---

### createAgentInstance()

```ts
createAgentInstance(input, options?): CancelablePromise<AgentInstanceCreationResult>;
```

Create agent instance

Creates a new agent instance. The returned key identifies the instance and must
be used in subsequent update and query calls.

-

#### Parameters

##### input

[`AgentInstanceCreationRequest`](../type-aliases/AgentInstanceCreationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AgentInstanceCreationResult`](../type-aliases/AgentInstanceCreationResult.md)\>

#### Example

**Create an agent instance**

```ts
async function createAgentInstanceExample(
  elementInstanceKey: ElementInstanceKey,
  jobKey: JobKey,
  jobLeaseToken: JobLeaseToken
) {
  const camunda = createCamundaClient();

  // The batch must open with a CONFIGURATION item; it establishes the model,
  // provider and system prompt for the instance.
  const result = await camunda.createAgentInstance({
    elementInstanceKey,
    jobKey,
    jobLeaseToken,
    history: [
      {
        historyItemId: HistoryItemId.assumeExists("configuration-1"),
        loopIteration: 1,
        role: "CONFIGURATION",
        content: [],
        producedAt: new Date().toISOString(),
        model: "gpt-4o",
        provider: "openai",
        systemPrompt: [
          { contentType: "TEXT", text: "You are a helpful assistant." },
        ],
      },
    ],
  });

  console.log(`Created agent instance: ${result.agentInstanceKey}`);
}
```

#### Operation Id

createAgentInstance

#### Tags

Agent instance

---

### createAuthorization()

```ts
createAuthorization(input, options?): CancelablePromise<AuthorizationCreateResult>;
```

Create authorization

Create the authorization. *

#### Parameters

##### input

\| [`AuthorizationIdBasedRequest`](../type-aliases/AuthorizationIdBasedRequest.md)
\| [`AuthorizationPropertyBasedRequest`](../type-aliases/AuthorizationPropertyBasedRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AuthorizationCreateResult`](../type-aliases/AuthorizationCreateResult.md)\>

#### Example

**Create an authorization**

```ts
async function createAuthorizationExample() {
  const camunda = createCamundaClient();

  const result = await camunda.createAuthorization({
    ownerId: "user-123",
    ownerType: "USER",
    resourceId: "order-process",
    resourceType: "PROCESS_DEFINITION",
    permissionTypes: ["CREATE_PROCESS_INSTANCE", "READ_PROCESS_INSTANCE"],
  });

  console.log(`Authorization key: ${result.authorizationKey}`);
}
```

#### Operation Id

createAuthorization

#### Tags

Authorization

---

### createDeployment()

```ts
createDeployment(input, options?): CancelablePromise<ExtendedDeploymentResult>;
```

Deploy resources

Deploys one or more resources, including BPMN processes, DMN decision models, forms, RPA resources, and generic files.
A deployment can contain any file type. Files that are not interpreted as BPMN, DMN, form, or RPA resources are stored as deployable generic resources in the engine.
This is an atomic call, i.e. either all resources are deployed or none of them are.

-

#### Parameters

##### input

[`createDeploymentInput`](../type-aliases/createDeploymentInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ExtendedDeploymentResult`](../interfaces/ExtendedDeploymentResult.md)\>

Enriched deployment result with typed arrays (processes, decisions, decisionRequirements, forms, resources).

#### Example

**Deploy resources from files**

```ts
async function deployResourcesFromFilesExample() {
  const camunda = createCamundaClient();

  // Node.js only: deploy directly from file paths
  const result = await camunda.deployResourcesFromFiles([
    "./process.bpmn",
    "./decision.dmn",
  ]);

  console.log(`Deployment key: ${result.deploymentKey}`);
}
```

#### Operation Id

createDeployment

#### Tags

Resource

---

### createDocument()

```ts
createDocument(input, options?): CancelablePromise<DocumentReference>;
```

Upload document

Upload a document to the Camunda 8 cluster.

Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-production), local (non-production)

-

#### Parameters

##### input

[`createDocumentInput`](../type-aliases/createDocumentInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DocumentReference`](../type-aliases/DocumentReference.md)\>

#### Example

**Upload a document**

```ts
async function createDocumentExample() {
  const camunda = createCamundaClient();

  const file = new Blob(["Hello, world!"], { type: "text/plain" });

  const result = await camunda.createDocument({
    file,
    metadata: { fileName: "hello.txt" },
  });

  console.log(`Document ID: ${result.documentId}`);
}
```

#### Operation Id

createDocument

#### Tags

Document

---

### createDocumentLink()

```ts
createDocumentLink(input, options?): CancelablePromise<DocumentLink>;
```

Create document link

Create a link to a document in the Camunda 8 cluster.

Note that this is currently supported for document stores of type: AWS, Azure, GCP

-

#### Parameters

##### input

[`createDocumentLinkInput`](../type-aliases/createDocumentLinkInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DocumentLink`](../type-aliases/DocumentLink.md)\>

#### Example

**Create a document link**

```ts
async function createDocumentLinkExample(documentId: DocumentId) {
  const camunda = createCamundaClient();

  const link = await camunda.createDocumentLink({
    documentId,
    timeToLive: 3600000,
  });

  console.log(`Document link: ${link.url}`);
}
```

#### Operation Id

createDocumentLink

#### Tags

Document

---

### createDocuments()

```ts
createDocuments(input, options?): CancelablePromise<DocumentCreationBatchResponse>;
```

Upload multiple documents

Upload multiple documents to the Camunda 8 cluster.

The caller must provide a file name for each document, which will be used in case of a multi-status response
to identify which documents failed to upload. The file name can be provided in the `Content-Disposition` header
of the file part or in the `fileName` field of the metadata. You can add a parallel array of metadata objects. These
are matched with the files based on index, and must have the same length as the files array.
To pass homogenous metadata for all files, spread the metadata over the metadata array.
A filename value provided explicitly via the metadata array in the request overrides the `Content-Disposition` header
of the file part.

In case of a multi-status response, the response body will contain a list of `DocumentBatchProblemDetail` objects,
each of which contains the file name of the document that failed to upload and the reason for the failure.
The client can choose to retry the whole batch or individual documents based on the response.

Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-production), local (non-production)

-

#### Parameters

##### input

[`createDocumentsInput`](../type-aliases/createDocumentsInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DocumentCreationBatchResponse`](../type-aliases/DocumentCreationBatchResponse.md)\>

#### Example

**Upload multiple documents**

```ts
async function createDocumentsExample() {
  const camunda = createCamundaClient();

  const file1 = new Blob(["File one"], { type: "text/plain" });
  const file2 = new Blob(["File two"], { type: "text/plain" });

  const result = await camunda.createDocuments({
    files: [file1, file2],
    metadataList: [{ fileName: "one.txt" }, { fileName: "two.txt" }],
  });

  for (const doc of result.createdDocuments ?? []) {
    console.log(`Created: ${doc.documentId}`);
  }
}
```

#### Operation Id

createDocuments

#### Tags

Document

---

### createElementInstanceVariables()

```ts
createElementInstanceVariables(input, options?): CancelablePromise<void>;
```

Update element instance variables

Updates all the variables of a particular scope (for example, process instance, element instance) with the given variable data.
Specify the element instance in the `elementInstanceKey` parameter.
Variable updates can be delayed by listener-related processing; if processing exceeds the
request timeout, this endpoint can return 504. Other gateway timeout causes are also
possible. Retry with backoff and inspect listener worker availability and logs when this
repeats.

-

#### Parameters

##### input

[`createElementInstanceVariablesInput`](../type-aliases/createElementInstanceVariablesInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Create element instance variables**

```ts
async function createElementInstanceVariablesExample(
  elementInstanceKey: ElementInstanceKey
) {
  const camunda = createCamundaClient();

  await camunda.createElementInstanceVariables({
    elementInstanceKey,
    variables: { orderId: "ORD-12345", status: "processing" },
  });
}
```

#### Operation Id

createElementInstanceVariables

#### Tags

Element instance

---

### createGlobalClusterVariable()

```ts
createGlobalClusterVariable(input, options?): CancelablePromise<ClusterVariableResult>;
```

Create a global-scoped cluster variable

Create a global-scoped cluster variable. *

#### Parameters

##### input

[`CreateClusterVariableRequest`](../type-aliases/CreateClusterVariableRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterVariableResult`](../type-aliases/ClusterVariableResult.md)\>

#### Example

**Create a global cluster variable**

```ts
async function createGlobalClusterVariableExample(name: ClusterVariableName) {
  const camunda = createCamundaClient();

  const result = await camunda.createGlobalClusterVariable({
    name,
    value: { darkMode: true },
  });

  console.log(`Created: ${result.name}`);
}
```

#### Operation Id

createGlobalClusterVariable

#### Tags

Cluster Variable

---

### createGlobalTaskListener()

```ts
createGlobalTaskListener(input, options?): CancelablePromise<GlobalTaskListenerResult>;
```

Create global user task listener

Create a new global user task listener. *

#### Parameters

##### input

[`CreateGlobalTaskListenerRequest`](../type-aliases/CreateGlobalTaskListenerRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GlobalTaskListenerResult`](../type-aliases/GlobalTaskListenerResult.md)\>

#### Example

**Create a global task listener**

```ts
async function createGlobalTaskListenerExample(id: GlobalListenerId) {
  const camunda = createCamundaClient();

  const result = await camunda.createGlobalTaskListener({
    id,
    eventTypes: ["completing"],
    type: "audit-log-listener",
  });

  console.log(`Created listener: ${result.id}`);
}
```

#### Operation Id

createGlobalTaskListener

#### Tags

Global listener

---

### createGroup()

```ts
createGroup(input?, options?): CancelablePromise<GroupCreateResult>;
```

Create group

Create a new group.

The supplied `groupId` is validated against `^[a-zA-Z0-9_~@.+-]+$`
(max 256 characters) by `IdentifierValidator.validateId` in the
runtime. This strict validation applies wherever the Groups API
is available: in OIDC deployments that set
`camunda.security.authentication.oidc.groupsClaim` the Groups
API (including this endpoint) is disabled entirely, so group
CRUD never sees externally-minted IdP IDs. The BYOG relaxation
only loosens validation when a group is referenced _as a member_
of a role or tenant (`assignRoleToGroup`,
`assignGroupToTenant`); group CRUD itself always uses the strict
default-id regex. The constraint is not advertised on the
`GroupId` schema so that the same schema can be reused at
member-reference sites without falsely rejecting
externally-minted IdP group IDs there.

-

#### Parameters

##### input?

[`GroupCreateRequest`](../type-aliases/GroupCreateRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GroupCreateResult`](../type-aliases/GroupCreateResult.md)\>

#### Example

**Create a group**

```ts
async function createGroupExample(groupId: GroupId) {
  const camunda = createCamundaClient();

  const result = await camunda.createGroup({
    groupId,
    name: "Engineering Team",
  });

  console.log(`Created group: ${result.groupId}`);
}
```

#### Operation Id

createGroup

#### Tags

Group

---

### createJobWorker()

```ts
createJobWorker<In, Out, Headers>(cfg): JobWorker;
```

Create a job worker that activates and processes jobs of the given type.

Worker configuration fields inherit global defaults resolved via the
unified configuration (environment variables or equivalent `CAMUNDA_WORKER_*`
keys provided via `CamundaOptions.config`) when not explicitly set on the
config object.

#### Type Parameters

##### In

`In` _extends_ `ZodTypeAny`\<`unknown`, `unknown`, `$ZodTypeInternals`\<`unknown`, `unknown`\>\> = `any`

##### Out

`Out` _extends_ `ZodTypeAny`\<`unknown`, `unknown`, `$ZodTypeInternals`\<`unknown`, `unknown`\>\> = `any`

##### Headers

`Headers` _extends_ `ZodTypeAny`\<`unknown`, `unknown`, `$ZodTypeInternals`\<`unknown`, `unknown`\>\> = `any`

#### Parameters

##### cfg

[`JobWorkerConfig`](../interfaces/JobWorkerConfig.md)\<`In`, `Out`, `Headers`\>

Worker configuration

#### Returns

[`JobWorker`](../interfaces/JobWorker.md)

#### Examples

**Create a job worker**

```ts
async function createJobWorkerExample() {
  const camunda = createCamundaClient();

  const _worker = camunda.createJobWorker({
    jobType: "payment-processing",
    jobTimeoutMs: 30000,
    maxParallelJobs: 5,
    jobHandler: async (job): Promise<JobActionReceipt> => {
      console.log(`Processing job ${job.jobKey}`);
      return job.complete({ processed: true });
    },
  });

  // Workers run continuously until closed
  // worker.close();
}
```

**Job worker with error handling**

```ts
async function jobWorkerWithErrorHandlingExample() {
  const camunda = createCamundaClient();

  const worker = camunda.createJobWorker({
    jobType: "email-sending",
    jobTimeoutMs: 60000,
    maxParallelJobs: 10,
    pollIntervalMs: 300,
    jobHandler: async (job): Promise<JobActionReceipt> => {
      try {
        console.log(`Sending email for job ${job.jobKey}`);
        return job.complete({ sent: true });
      } catch (err) {
        return job.fail({
          errorMessage: String(err),
          retries: (job.retries ?? 1) - 1,
        });
      }
    },
  });

  void worker;
}
```

---

### createMappingRule()

```ts
createMappingRule(input?, options?): CancelablePromise<MappingRuleCreateUpdateResult>;
```

Create mapping rule

Create a new mapping rule

-

#### Parameters

##### input?

[`MappingRuleCreateRequest`](../type-aliases/MappingRuleCreateRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`MappingRuleCreateUpdateResult`](../type-aliases/MappingRuleCreateUpdateResult.md)\>

#### Example

**Create a mapping rule**

```ts
async function createMappingRuleExample(mappingRuleId: MappingRuleId) {
  const camunda = createCamundaClient();

  const result = await camunda.createMappingRule({
    mappingRuleId,
    name: "LDAP Group Mapping",
    claimName: "groups",
    claimValue: "engineering",
  });

  console.log(`Created mapping rule: ${result.mappingRuleId}`);
}
```

#### Operation Id

createMappingRule

#### Tags

Mapping rule

---

### createProbe()

```ts
createProbe(input, options?): CancelablePromise<ProbeResult>;
```

Create probe (alpha)

Asks a worker a short question and waits for its answer in the same request.

The probe is routed on `probeId`: a worker that polls for this probe ID with
`POST /v2/probes/activation` collects it and answers with
`POST /v2/probes/{probeKey}/answer`. The engine evaluates `input` when the probe is
created and injects the values of the secrets it references before a worker collects it.

The probe ends at its deadline, `requestTimeout` after the gateway received the request.
Wait at least `requestTimeout` plus one second for the HTTP response, so that you get the
reason the probe ended instead of a client-side timeout. With `requestTimeout` absent or
`0`, the deadline uses the cluster's request timeout, capped at 30 seconds.

This endpoint is an alpha feature and may be subject to change
in future releases.

-

#### Parameters

##### input

[`ProbeCreationRequest`](../type-aliases/ProbeCreationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProbeResult`](../type-aliases/ProbeResult.md)\>

#### Example

**Create a probe**

```ts
async function createProbeExample() {
  const camunda = createCamundaClient();

  try {
    // Ask the worker registered for this probe ID a question and wait for its answer.
    // `input` is a FEEL expression; secrets are injected by the engine, never by the client.
    const result = await camunda.createProbe({
      probeId: ProbeId.assumeExists(
        "validate-configuration/io.camunda:aws-credential:1"
      ),
      input: '={region: "eu-west-1", accessKey: camunda.secrets.awsKey}',
      requestTimeout: 10000,
    });

    switch (result.outcome) {
      case "OK":
        console.log(`Worker ${result.worker} answered:`, result.data);
        break;
      case "UNSUPPORTED":
        console.log(`Worker ${result.worker} does not support this probe`);
        break;
      case "ERROR":
        console.log(`Worker ${result.worker} failed: ${result.message}`);
        break;
    }
  } catch (e) {
    // A 404 means no worker collected the probe before its deadline.
    if (isSdkError(e) && e.name === "HttpSdkError" && e.status === 404) {
      console.log("No worker is polling this probe ID");
    } else {
      throw e;
    }
  }
}
```

#### Operation Id

createProbe

#### Tags

Probe

---

### createProcessInstance()

```ts
createProcessInstance(input, options?): CancelablePromise<CreateProcessInstanceResult>;
```

Create process instance

Creates and starts an instance of the specified process.
The process definition to use to create the instance can be specified either using its unique key
(as returned by Deploy resources), or using the BPMN process id and either a version or a version tag.
If only the process definition id is given, the latest ACTIVE version is used.
If no ACTIVE version exists, the request is rejected as not found.

Waits for the completion of the process instance before returning a result
when awaitCompletion is enabled.

-

#### Parameters

##### input

\| [`ProcessInstanceCreationInstructionByKey`](../type-aliases/ProcessInstanceCreationInstructionByKey.md)
\| [`ProcessInstanceCreationInstructionById`](../type-aliases/ProcessInstanceCreationInstructionById.md)
\| [`ProcessInstanceCreationInstructionByVersionTag`](../type-aliases/ProcessInstanceCreationInstructionByVersionTag.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`CreateProcessInstanceResult`](../type-aliases/CreateProcessInstanceResult.md)\>

#### Examples

**By ID**

```ts
async function createProcessInstanceByIdExample(
  processDefinitionId: ProcessDefinitionId
) {
  const camunda = createCamundaClient();

  const result = await camunda.createProcessInstance({
    processDefinitionId,
    variables: {
      orderId: "ORD-12345",
      amount: 99.95,
    },
  });

  console.log(`Started process instance: ${result.processInstanceKey}`);
}
```

**By key**

```ts
async function createProcessInstanceByKeyExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  // Key from a previous API response (e.g. deployment)
  const result = await camunda.createProcessInstance({
    processDefinitionKey,
    variables: {
      orderId: "ORD-12345",
      amount: 99.95,
    },
  });

  console.log(`Started process instance: ${result.processInstanceKey}`);
}
```

#### Operation Id

createProcessInstance

#### Tags

Process instance

---

### createRole()

```ts
createRole(input?, options?): CancelablePromise<RoleCreateResult>;
```

Create role

Create a new role. *

#### Parameters

##### input?

[`RoleCreateRequest`](../type-aliases/RoleCreateRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RoleCreateResult`](../type-aliases/RoleCreateResult.md)\>

#### Example

**Create a role**

```ts
async function createRoleExample(roleId: RoleId) {
  const camunda = createCamundaClient();

  const result = await camunda.createRole({
    roleId,
    name: "Process Admin",
  });

  console.log(`Created role: ${result.roleId}`);
}
```

#### Operation Id

createRole

#### Tags

Role

---

### createTenant()

```ts
createTenant(input, options?): CancelablePromise<TenantCreateResult>;
```

Create tenant

Creates a new tenant. *

#### Parameters

##### input

[`TenantCreateRequest`](../type-aliases/TenantCreateRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TenantCreateResult`](../type-aliases/TenantCreateResult.md)\>

#### Example

**Create a tenant**

```ts
async function createTenantExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  const result = await camunda.createTenant({
    tenantId,
    name: "Customer Service",
  });

  console.log(`Created tenant: ${result.tenantId}`);
}
```

#### Operation Id

createTenant

#### Tags

Tenant

---

### createTenantClusterVariable()

```ts
createTenantClusterVariable(input, options?): CancelablePromise<ClusterVariableResult>;
```

Create a tenant-scoped cluster variable

Create a new cluster variable for the given tenant. *

#### Parameters

##### input

[`createTenantClusterVariableInput`](../type-aliases/createTenantClusterVariableInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterVariableResult`](../type-aliases/ClusterVariableResult.md)\>

#### Example

**Create a tenant cluster variable**

```ts
async function createTenantClusterVariableExample(
  tenantId: TenantId,
  name: ClusterVariableName
) {
  const camunda = createCamundaClient();

  const result = await camunda.createTenantClusterVariable({
    tenantId,
    name,
    value: { region: "us-east-1" },
  });

  console.log(`Created: ${result.name}`);
}
```

#### Operation Id

createTenantClusterVariable

#### Tags

Cluster Variable

---

### createThreadedJobWorker()

```ts
createThreadedJobWorker<In, Out, Headers>(cfg): ThreadedJobWorker;
```

Create a threaded job worker that runs handler logic in a pool of worker threads.
The handler must be a separate module file that exports a default function with
signature `(job, client) => Promise<JobActionReceipt>`.

This keeps the main event loop free for polling and I/O, dramatically improving
throughput for CPU-bound job handlers.

Worker configuration fields inherit global defaults resolved via the
unified configuration (environment variables or equivalent `CAMUNDA_WORKER_*`
keys provided via `CamundaOptions.config`) when not explicitly set on the
config object.

#### Type Parameters

##### In

`In` _extends_ `ZodTypeAny`\<`unknown`, `unknown`, `$ZodTypeInternals`\<`unknown`, `unknown`\>\> = `any`

##### Out

`Out` _extends_ `ZodTypeAny`\<`unknown`, `unknown`, `$ZodTypeInternals`\<`unknown`, `unknown`\>\> = `any`

##### Headers

`Headers` _extends_ `ZodTypeAny`\<`unknown`, `unknown`, `$ZodTypeInternals`\<`unknown`, `unknown`\>\> = `any`

#### Parameters

##### cfg

[`ThreadedJobWorkerConfig`](../interfaces/ThreadedJobWorkerConfig.md)\<`In`, `Out`, `Headers`\>

Threaded worker configuration

#### Returns

[`ThreadedJobWorker`](../interfaces/ThreadedJobWorker.md)

#### Example

**Create a threaded job worker**

```ts
const worker = client.createThreadedJobWorker({
  jobType: "cpu-heavy-task",
  handlerModule: "./my-handler.js",
  maxParallelJobs: 32,
  jobTimeoutMs: 30000,
});
```

---

### createUser()

```ts
createUser(input, options?): CancelablePromise<UserCreateResult>;
```

Create user

Create a new user. *

#### Parameters

##### input

[`UserRequest`](../type-aliases/UserRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`UserCreateResult`](../type-aliases/UserCreateResult.md)\>

#### Example

**Create a user**

```ts
async function createUserExample(username: Username) {
  const camunda = createCamundaClient();

  const result = await camunda.createUser({
    username,
    name: "Alice Smith",
    email: "alice@example.com",
    password: "secure-password-123",
  });

  console.log(`Created user: ${result.username}`);
}
```

#### Operation Id

createUser

#### Tags

User

---

### deleteAuthorization()

```ts
deleteAuthorization(input, options?): CancelablePromise<void>;
```

Delete authorization

Deletes the authorization with the given key. *

#### Parameters

##### input

[`deleteAuthorizationInput`](../type-aliases/deleteAuthorizationInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete an authorization**

```ts
async function deleteAuthorizationExample(authorizationKey: AuthorizationKey) {
  const camunda = createCamundaClient();

  await camunda.deleteAuthorization({ authorizationKey });
}
```

#### Operation Id

deleteAuthorization

#### Tags

Authorization

---

### deleteDecisionInstance()

```ts
deleteDecisionInstance(input, options?): CancelablePromise<void>;
```

Delete decision instance

Delete all associated decision evaluations based on provided key. *

#### Parameters

##### input

[`deleteDecisionInstanceInput`](../type-aliases/deleteDecisionInstanceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a decision instance**

```ts
async function deleteDecisionInstanceExample(
  decisionEvaluationKey: DecisionEvaluationKey
) {
  const camunda = createCamundaClient();

  await camunda.deleteDecisionInstance({ decisionEvaluationKey });
}
```

#### Operation Id

deleteDecisionInstance

#### Tags

Decision instance

---

### deleteDecisionInstancesBatchOperation()

```ts
deleteDecisionInstancesBatchOperation(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Delete decision instances (batch)

Delete multiple decision instances. This will delete the historic data from secondary storage.
This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

[`DecisionInstanceDeletionBatchOperationRequest`](../type-aliases/DecisionInstanceDeletionBatchOperationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Delete decision instances in batch**

```ts
async function deleteDecisionInstancesBatchOperationExample() {
  const camunda = createCamundaClient();

  const result = await camunda.deleteDecisionInstancesBatchOperation({
    filter: {},
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

deleteDecisionInstancesBatchOperation

#### Tags

Decision instance

---

### deleteDocument()

```ts
deleteDocument(input, options?): CancelablePromise<void>;
```

Delete document

Delete a document from the Camunda 8 cluster.

Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-production), local (non-production)

-

#### Parameters

##### input

[`deleteDocumentInput`](../type-aliases/deleteDocumentInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a document**

```ts
async function deleteDocumentExample(documentId: DocumentId) {
  const camunda = createCamundaClient();

  await camunda.deleteDocument({ documentId });
}
```

#### Operation Id

deleteDocument

#### Tags

Document

---

### deleteGlobalClusterVariable()

```ts
deleteGlobalClusterVariable(input, options?): CancelablePromise<void>;
```

Delete a global-scoped cluster variable

Delete a global-scoped cluster variable. *

#### Parameters

##### input

[`deleteGlobalClusterVariableInput`](../type-aliases/deleteGlobalClusterVariableInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a global cluster variable**

```ts
async function deleteGlobalClusterVariableExample(name: ClusterVariableName) {
  const camunda = createCamundaClient();

  await camunda.deleteGlobalClusterVariable({ name });
}
```

#### Operation Id

deleteGlobalClusterVariable

#### Tags

Cluster Variable

---

### deleteGlobalTaskListener()

```ts
deleteGlobalTaskListener(input, options?): CancelablePromise<void>;
```

Delete global user task listener

Deletes a global user task listener. *

#### Parameters

##### input

[`deleteGlobalTaskListenerInput`](../type-aliases/deleteGlobalTaskListenerInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a global task listener**

```ts
async function deleteGlobalTaskListenerExample(id: GlobalListenerId) {
  const camunda = createCamundaClient();

  await camunda.deleteGlobalTaskListener({
    id,
  });
}
```

#### Operation Id

deleteGlobalTaskListener

#### Tags

Global listener

---

### deleteGroup()

```ts
deleteGroup(input, options?): CancelablePromise<void>;
```

Delete group

Deletes the group with the given ID. *

#### Parameters

##### input

[`deleteGroupInput`](../type-aliases/deleteGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a group**

```ts
async function deleteGroupExample(groupId: GroupId) {
  const camunda = createCamundaClient();

  await camunda.deleteGroup({ groupId });
}
```

#### Operation Id

deleteGroup

#### Tags

Group

---

### deleteHistoryBackup()

```ts
deleteHistoryBackup(input, options?): CancelablePromise<void>;
```

Delete history backup

Deletes the history backup with the given id, by deleting every snapshot that makes it
up.

Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

-

#### Parameters

##### input

[`deleteHistoryBackupInput`](../type-aliases/deleteHistoryBackupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a history backup**

```ts
async function deleteHistoryBackupExample() {
  const camunda = createCamundaClient();

  await camunda.deleteHistoryBackup({ backupId: 100 });
}
```

#### Operation Id

deleteHistoryBackup

#### Tags

Backup

---

### deleteHistoryBackupAsClusterAdmin()

```ts
deleteHistoryBackupAsClusterAdmin(input, options?): CancelablePromise<void>;
```

Delete a history backup across physical tenants

Deletes the history backup with the given id from every physical tenant of the cluster, or from the one named by `physicalTenantId`. A tenant that does not hold the backup has already reached the requested end state, so it counts as deleted rather than as a failure.

The request is all-or-nothing: a physical tenant the backup cannot be deleted from fails the whole request, and the deletions that already succeeded on other tenants are not undone. Narrow the request with `physicalTenantId` to delete from the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Only available on clusters whose secondary storage is Elasticsearch or OpenSearch. Use `DELETE /v2/backups/history/{backupId}` to act as a single physical tenant. *

#### Parameters

##### input

[`deleteHistoryBackupAsClusterAdminInput`](../type-aliases/deleteHistoryBackupAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a history backup (cluster admin)**

```ts
async function deleteHistoryBackupAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // Deletion fans out to every physical tenant (or a single one when
  // `physicalTenantId` is given) and is not undone if a later tenant fails.
  await camunda.deleteHistoryBackupAsClusterAdmin({ backupId: 100 });
}
```

#### Operation Id

deleteHistoryBackupAsClusterAdmin

#### Tags

Backup

---

### deleteMappingRule()

```ts
deleteMappingRule(input, options?): CancelablePromise<void>;
```

Delete a mapping rule

Deletes the mapping rule with the given ID.

-

#### Parameters

##### input

[`deleteMappingRuleInput`](../type-aliases/deleteMappingRuleInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a mapping rule**

```ts
async function deleteMappingRuleExample(mappingRuleId: MappingRuleId) {
  const camunda = createCamundaClient();

  await camunda.deleteMappingRule({ mappingRuleId });
}
```

#### Operation Id

deleteMappingRule

#### Tags

Mapping rule

---

### deleteProcessInstance()

```ts
deleteProcessInstance(input, options?): CancelablePromise<void>;
```

Delete process instance

Deletes a process instance. Only instances that are completed or terminated can be deleted. *

#### Parameters

##### input

[`deleteProcessInstanceInput`](../type-aliases/deleteProcessInstanceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a process instance**

```ts
async function deleteProcessInstanceExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  await camunda.deleteProcessInstance({ processInstanceKey });
}
```

#### Operation Id

deleteProcessInstance

#### Tags

Process instance

---

### deleteProcessInstancesBatchOperation()

```ts
deleteProcessInstancesBatchOperation(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Delete process instances (batch)

Delete multiple process instances. This will delete the historic data from secondary storage.
Only process instances in a final state (COMPLETED or TERMINATED) can be deleted.
This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

[`ProcessInstanceDeletionBatchOperationRequest`](../type-aliases/ProcessInstanceDeletionBatchOperationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Delete process instances in batch**

```ts
async function deleteProcessInstancesBatchOperationExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.deleteProcessInstancesBatchOperation({
    filter: {
      processDefinitionKey,
    },
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

deleteProcessInstancesBatchOperation

#### Tags

Process instance

---

### deleteResource()

```ts
deleteResource(input, options?): CancelablePromise<DeleteResourceResponse>;
```

Delete resource

Deletes a deployed resource. This can be a process definition, decision requirements
definition, or form definition deployed using the deploy resources endpoint. Specify the
resource you want to delete in the `resourceKey` parameter.

Once a resource has been deleted it cannot be recovered. If the resource needs to be
available again, a new deployment of the resource is required.

By default, only the resource itself is deleted from the runtime state. To also delete the
historic data associated with a resource, set the `deleteHistory` flag in the request body
to `true`. History deletion is supported for process definitions and decision requirements
definitions; for other resource types (forms, generic resources) the flag is ignored and no
history is deleted.

Deleting a process definition that is already draining is accepted again and changes
nothing: the definition stays `DRAINING` until its running instances finish. The one repeated
deletion that is rejected is one with `deleteHistory` set to `true`, because the history
cannot be deleted before the drain finishes.

The two supported types differ in how the history is removed. For a decision requirements
definition the history is deleted asynchronously via a batch operation whose details are
returned in the `batchOperation` field of the response. For a process definition that still
exists in the runtime state, the definition first drains its running instances and its
history is deleted asynchronously once the definition is fully removed cluster-wide; no batch
operation is returned in the response. If the process definition has already been removed
from the runtime state and the deletion is later re-triggered with `deleteHistory` set to
`true`, a batch operation is created immediately and returned in the `batchOperation` field. *

#### Parameters

##### input

[`deleteResourceInput`](../type-aliases/deleteResourceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DeleteResourceResponse`](../type-aliases/DeleteResourceResponse.md)\>

#### Example

**Delete a resource**

```ts
async function deleteResourceExample(resourceKey: ProcessDefinitionKey) {
  const camunda = createCamundaClient();

  // Use a process definition key as a resource key for deletion
  await camunda.deleteResource({
    resourceKey,
  });
}
```

#### Operation Id

deleteResource

#### Tags

Resource

---

### deleteRole()

```ts
deleteRole(input, options?): CancelablePromise<void>;
```

Delete role

Deletes the role with the given ID. *

#### Parameters

##### input

[`deleteRoleInput`](../type-aliases/deleteRoleInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a role**

```ts
async function deleteRoleExample(roleId: RoleId) {
  const camunda = createCamundaClient();

  await camunda.deleteRole({ roleId });
}
```

#### Operation Id

deleteRole

#### Tags

Role

---

### deleteRuntimeBackup()

```ts
deleteRuntimeBackup(input, options?): CancelablePromise<void>;
```

Delete runtime backup

Deletes the runtime backup with the given id. *

#### Parameters

##### input

[`deleteRuntimeBackupInput`](../type-aliases/deleteRuntimeBackupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a runtime backup**

```ts
async function deleteRuntimeBackupExample() {
  const camunda = createCamundaClient();

  await camunda.deleteRuntimeBackup({ backupId: 100 });
}
```

#### Operation Id

deleteRuntimeBackup

#### Tags

Backup

---

### deleteRuntimeBackupAsClusterAdmin()

```ts
deleteRuntimeBackupAsClusterAdmin(input, options?): CancelablePromise<void>;
```

Delete a runtime backup across physical tenants

Deletes the runtime backup with the given id from every physical tenant of the cluster, or from the one named by `physicalTenantId`. A tenant that does not hold the backup has already reached the requested end state, so it counts as deleted rather than as a failure — the same as deleting an unknown backup id through the per-physical-tenant endpoint.

The request is all-or-nothing: a physical tenant the backup cannot be deleted from fails the whole request, and the deletions that already succeeded on other tenants are not undone. Narrow the request with `physicalTenantId` to delete from the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `DELETE /v2/backups/runtime/{backupId}` to act as a single physical tenant. *

#### Parameters

##### input

[`deleteRuntimeBackupAsClusterAdminInput`](../type-aliases/deleteRuntimeBackupAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a runtime backup (cluster admin)**

```ts
async function deleteRuntimeBackupAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // Deletion fans out to every physical tenant (or a single one when
  // `physicalTenantId` is given) and is not undone if a later tenant fails.
  await camunda.deleteRuntimeBackupAsClusterAdmin({ backupId: 100 });
}
```

#### Operation Id

deleteRuntimeBackupAsClusterAdmin

#### Tags

Backup

---

### deleteRuntimeBackupState()

```ts
deleteRuntimeBackupState(options?): CancelablePromise<void>;
```

Delete runtime backup state

Resets the runtime backup state of every partition of the physical tenant, clearing
all checkpoint info, backup info, checkpoint metadata, and backup ranges. Used when
switching backup stores.

-

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete the runtime backup state**

```ts
async function deleteRuntimeBackupStateExample() {
  const camunda = createCamundaClient();

  // Clears all checkpoint info, backup info, checkpoint metadata, and backup
  // ranges on every partition. Used when switching backup stores.
  await camunda.deleteRuntimeBackupState();
}
```

#### Operation Id

deleteRuntimeBackupState

#### Tags

Backup

---

### deleteRuntimeBackupStateAsClusterAdmin()

```ts
deleteRuntimeBackupStateAsClusterAdmin(input, options?): CancelablePromise<void>;
```

Delete runtime backup state across physical tenants

Resets the runtime backup state of every partition of every physical tenant of the cluster, or of the one named by `physicalTenantId`, clearing all checkpoint info, backup info, checkpoint metadata, and backup ranges. Used when switching backup stores.

The request is all-or-nothing: a physical tenant whose state cannot be reset fails the whole request, and the resets that already succeeded on other tenants are not undone. Narrow the request with `physicalTenantId` to reset the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `DELETE /v2/backups/runtime/state` to act as a single physical tenant. *

#### Parameters

##### input

[`deleteRuntimeBackupStateAsClusterAdminInput`](../type-aliases/deleteRuntimeBackupStateAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete the runtime backup state (cluster admin)**

```ts
async function deleteRuntimeBackupStateAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // Clears all checkpoint info, backup info, checkpoint metadata, and backup
  // ranges on every partition of every targeted physical tenant (or a single one
  // when `physicalTenantId` is given). Used when switching backup stores.
  await camunda.deleteRuntimeBackupStateAsClusterAdmin({});
}
```

#### Operation Id

deleteRuntimeBackupStateAsClusterAdmin

#### Tags

Backup

---

### deleteTenant()

```ts
deleteTenant(input, options?): CancelablePromise<void>;
```

Delete tenant

Deletes an existing tenant. *

#### Parameters

##### input

[`deleteTenantInput`](../type-aliases/deleteTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a tenant**

```ts
async function deleteTenantExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  await camunda.deleteTenant({ tenantId });
}
```

#### Operation Id

deleteTenant

#### Tags

Tenant

---

### deleteTenantClusterVariable()

```ts
deleteTenantClusterVariable(input, options?): CancelablePromise<void>;
```

Delete a tenant-scoped cluster variable

Delete a tenant-scoped cluster variable. *

#### Parameters

##### input

[`deleteTenantClusterVariableInput`](../type-aliases/deleteTenantClusterVariableInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a tenant cluster variable**

```ts
async function deleteTenantClusterVariableExample(
  tenantId: TenantId,
  name: ClusterVariableName
) {
  const camunda = createCamundaClient();

  await camunda.deleteTenantClusterVariable({
    tenantId,
    name,
  });
}
```

#### Operation Id

deleteTenantClusterVariable

#### Tags

Cluster Variable

---

### deleteUser()

```ts
deleteUser(input, options?): CancelablePromise<void>;
```

Delete user

Deletes a user. *

#### Parameters

##### input

[`deleteUserInput`](../type-aliases/deleteUserInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Delete a user**

```ts
async function deleteUserExample(username: Username) {
  const camunda = createCamundaClient();

  await camunda.deleteUser({ username });
}
```

#### Operation Id

deleteUser

#### Tags

User

---

### deployResourcesFromFiles()

```ts
deployResourcesFromFiles(resourceFilenames, options?): CancelablePromise<ExtendedDeploymentResult>;
```

Node-only convenience: deploy resources from local filesystem paths.

#### Parameters

##### resourceFilenames

`string`[]

Absolute or relative file paths to BPMN/DMN/form/resource files.

##### options?

Optional: tenantId.

###### tenantId?

`string`

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ExtendedDeploymentResult`](../interfaces/ExtendedDeploymentResult.md)\>

ExtendedDeploymentResult

---

### emitSupportLogPreamble()

```ts
emitSupportLogPreamble(): void;
```

Emit the standard support log preamble & redacted configuration to the current support logger.
Safe to call multiple times; subsequent calls are ignored (idempotent).
Useful when a custom supportLogger was injected and you still want the canonical header & config dump.

#### Returns

`void`

#### Inherited from

`CamundaCore.emitSupportLogPreamble`

---

### evaluateConditionals()

```ts
evaluateConditionals(input, options?): CancelablePromise<EvaluateConditionalResult>;
```

Evaluate root level conditional start events

Evaluates root-level conditional start events for process definitions.
If the evaluation is successful, it will return the keys of all created process instances, along with their associated process definition key.
Multiple root-level conditional start events of the same process definition can trigger if their conditions evaluate to true.

-

#### Parameters

##### input

[`ConditionalEvaluationInstruction`](../type-aliases/ConditionalEvaluationInstruction.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`EvaluateConditionalResult`](../type-aliases/EvaluateConditionalResult.md)\>

#### Example

**Evaluate conditionals**

```ts
async function evaluateConditionalsExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  const result = await camunda.evaluateConditionals({
    variables: { orderReady: true },
    tenantId,
  });

  console.log(`Evaluated conditionals: ${JSON.stringify(result)}`);
}
```

#### Operation Id

evaluateConditionals

#### Tags

Conditional

---

### evaluateDecision()

```ts
evaluateDecision(input, options?): CancelablePromise<EvaluateDecisionResult>;
```

Evaluate decision

Evaluates a decision.
You specify the decision to evaluate either by using its unique key (as returned by
DeployResource), or using the decision ID. When using the decision ID, the latest deployed
version of the decision is used.

-

#### Parameters

##### input

\| [`DecisionEvaluationById`](../type-aliases/DecisionEvaluationById.md)
\| [`DecisionEvaluationByKey`](../type-aliases/DecisionEvaluationByKey.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`EvaluateDecisionResult`](../type-aliases/EvaluateDecisionResult.md)\>

#### Examples

**By ID**

```ts
async function evaluateDecisionByIdExample(
  decisionDefinitionId: DecisionDefinitionId
) {
  const camunda = createCamundaClient();

  const result = await camunda.evaluateDecision({
    decisionDefinitionId,
    variables: {
      amount: 1000,
      invoiceCategory: "Misc",
    },
  });

  console.log(`Decision: ${result.decisionDefinitionId}`);
  console.log(`Output: ${result.output}`);
}
```

**By key**

```ts
async function evaluateDecisionByKeyExample(
  decisionDefinitionKey: DecisionDefinitionKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.evaluateDecision({
    decisionDefinitionKey,
    variables: {
      amount: 1000,
      invoiceCategory: "Misc",
    },
  });

  console.log(`Decision output: ${result.output}`);
}
```

#### Operation Id

evaluateDecision

#### Tags

Decision definition

---

### evaluateExpression()

```ts
evaluateExpression(input, options?): CancelablePromise<ExpressionEvaluationResult>;
```

Evaluate an expression

Evaluates a FEEL expression and returns the result. Supports references to tenant scoped
cluster variables when a tenant ID is provided. Optionally, provide a `scopeKey` to make the
variables of a specific process instance or element instance visible while evaluating the
expression.

-

#### Parameters

##### input

[`ExpressionEvaluationRequest`](../type-aliases/ExpressionEvaluationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ExpressionEvaluationResult`](../type-aliases/ExpressionEvaluationResult.md)\>

#### Example

**Evaluate an expression**

```ts
async function evaluateExpressionExample() {
  const camunda = createCamundaClient();

  const result = await camunda.evaluateExpression({
    expression: "= x + y",
    variables: { x: 10, y: 20 },
  });

  console.log(`Result: ${result.result}`);
}
```

#### Operation Id

evaluateExpression

#### Tags

Expression

---

### failJob()

```ts
failJob(input, options?): CancelablePromise<void>;
```

Fail job

Mark the job as failed.

-

#### Parameters

##### input

[`failJobInput`](../type-aliases/failJobInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Fail a job with retry**

```ts
async function failJobExample(jobKey: JobKey) {
  const camunda = createCamundaClient();

  await camunda.failJob({
    jobKey,
    retries: 2,
    errorMessage: "Payment gateway timeout",
    retryBackOff: 5000,
  });
}
```

#### Operation Id

failJob

#### Tags

Job

---

### forceAuthRefresh()

```ts
forceAuthRefresh(): Promise<string | undefined>;
```

#### Returns

`Promise`\<`string` \| `undefined`\>

#### Inherited from

`CamundaCore.forceAuthRefresh`

---

### getAgentDefinition()

```ts
getAgentDefinition(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AgentDefinitionResult>;
```

Get agent definition

Returns an agent definition by key. *

#### Parameters

##### input

[`getAgentDefinitionInput`](../type-aliases/getAgentDefinitionInput.md)

##### consistencyManagement

[`getAgentDefinitionConsistency`](../type-aliases/getAgentDefinitionConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AgentDefinitionResult`](../type-aliases/AgentDefinitionResult.md)\>

#### Example

**Get an agent definition**

```ts
async function getAgentDefinitionExample(
  agentDefinitionKey: AgentDefinitionKey
) {
  const camunda = createCamundaClient();

  const definition = await camunda.getAgentDefinition(
    { agentDefinitionKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Name: ${definition.name}`);
  console.log(`Type: ${definition.agentType}`);
  console.log(`Element: ${definition.elementId}`);
}
```

#### Operation Id

getAgentDefinition

#### Tags

Agent definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getAgentInstance()

```ts
getAgentInstance(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AgentInstanceResult>;
```

Get agent instance

Returns agent instance as JSON. *

#### Parameters

##### input

[`getAgentInstanceInput`](../type-aliases/getAgentInstanceInput.md)

##### consistencyManagement

[`getAgentInstanceConsistency`](../type-aliases/getAgentInstanceConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AgentInstanceResult`](../type-aliases/AgentInstanceResult.md)\>

#### Example

**Get an agent instance**

```ts
async function getAgentInstanceExample(agentInstanceKey: AgentInstanceKey) {
  const camunda = createCamundaClient();

  const instance = await camunda.getAgentInstance(
    { agentInstanceKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Status: ${instance.status}`);
  console.log(`Element: ${instance.elementId}`);
}
```

#### Operation Id

getAgentInstance

#### Tags

Agent instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getAuditLog()

```ts
getAuditLog(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AuditLogResult>;
```

Get audit log

Get an audit log entry by auditLogKey. *

#### Parameters

##### input

[`getAuditLogInput`](../type-aliases/getAuditLogInput.md)

##### consistencyManagement

[`getAuditLogConsistency`](../type-aliases/getAuditLogConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AuditLogResult`](../type-aliases/AuditLogResult.md)\>

#### Example

**Get an audit log entry**

```ts
async function getAuditLogExample(auditLogKey: AuditLogKey) {
  const camunda = createCamundaClient();

  const log = await camunda.getAuditLog(
    { auditLogKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Audit log: ${log.operationType}`);
}
```

#### Operation Id

getAuditLog

#### Tags

Audit Log

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getAuthentication()

```ts
getAuthentication(options?): CancelablePromise<CamundaUserResult>;
```

Get current user

Retrieves the current authenticated user. On an unprotected API (`camunda.security.authentication.unprotected-api=true`) a caller without an identity gets a result with `isAnonymous` set to `true` instead of a `401`, because no credentials can authenticate it there. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`CamundaUserResult`](../type-aliases/CamundaUserResult.md)\>

#### Example

**Get authentication info**

```ts
async function getAuthenticationExample() {
  const camunda = createCamundaClient();

  const user = await camunda.getAuthentication();

  console.log(`Authenticated as: ${user.username}`);
}
```

#### Operation Id

getAuthentication

#### Tags

Authentication

---

### getAuthHeaders()

```ts
getAuthHeaders(): Promise<Record<string, string>>;
```

#### Returns

`Promise`\<`Record`\<`string`, `string`\>\>

#### Inherited from

`CamundaCore.getAuthHeaders`

---

### getAuthorization()

```ts
getAuthorization(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AuthorizationResult>;
```

Get authorization

Get authorization by the given key. *

#### Parameters

##### input

[`getAuthorizationInput`](../type-aliases/getAuthorizationInput.md)

##### consistencyManagement

[`getAuthorizationConsistency`](../type-aliases/getAuthorizationConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AuthorizationResult`](../type-aliases/AuthorizationResult.md)\>

#### Example

**Get an authorization**

```ts
async function getAuthorizationExample(authorizationKey: AuthorizationKey) {
  const camunda = createCamundaClient();

  const authorization = await camunda.getAuthorization(
    { authorizationKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Owner: ${authorization.ownerId} (${authorization.ownerType})`);
}
```

#### Operation Id

getAuthorization

#### Tags

Authorization

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getBackpressureState()

```ts
getBackpressureState():
  | {
  backoffMs: number;
  consecutive: number;
  permitsCurrent: number;
  permitsMax: number | null;
  severity: BackpressureSeverity;
  waiters: number;
}
  | {
  consecutive: number;
  permitsCurrent: number;
  permitsMax: null;
  severity: string;
  waiters: number;
};
```

Public accessor for current backpressure adaptive limiter state (stable)

#### Returns

\| \{
`backoffMs`: `number`;
`consecutive`: `number`;
`permitsCurrent`: `number`;
`permitsMax`: `number` \| `null`;
`severity`: [`BackpressureSeverity`](../type-aliases/BackpressureSeverity.md);
`waiters`: `number`;
\}
\| \{
`consecutive`: `number`;
`permitsCurrent`: `number`;
`permitsMax`: `null`;
`severity`: `string`;
`waiters`: `number`;
\}

#### Inherited from

`CamundaCore.getBackpressureState`

---

### getBatchOperation()

```ts
getBatchOperation(
   input,
   consistencyManagement,
   options?
): CancelablePromise<BatchOperationResponse>;
```

Get batch operation

Get batch operation by key. *

#### Parameters

##### input

[`getBatchOperationInput`](../type-aliases/getBatchOperationInput.md)

##### consistencyManagement

[`getBatchOperationConsistency`](../type-aliases/getBatchOperationConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationResponse`](../type-aliases/BatchOperationResponse.md)\>

#### Example

**Get a batch operation**

```ts
async function getBatchOperationExample(batchOperationKey: BatchOperationKey) {
  const camunda = createCamundaClient();

  const batch = await camunda.getBatchOperation(
    { batchOperationKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Batch: ${batch.batchOperationType} (${batch.state})`);
}
```

#### Operation Id

getBatchOperation

#### Tags

Batch operation

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getCase()

```ts
getCase(
   input,
   consistencyManagement,
   options?
): CancelablePromise<CaseResult>;
```

Get case

Returns the case with its stages and stage graph. *

#### Parameters

##### input

[`getCaseInput`](../type-aliases/getCaseInput.md)

##### consistencyManagement

[`getCaseConsistency`](../type-aliases/getCaseConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`CaseResult`](../type-aliases/CaseResult.md)\>

#### Example

**Get a case**

```ts
async function getCaseExample(caseKey: CaseKey) {
  const camunda = createCamundaClient();

  const caseResult = await camunda.getCase(
    { caseKey },
    { consistency: { waitUpToMs: 0 } }
  );

  console.log(
    `Case ${caseResult.caseKey}: ${caseResult.state} (${caseResult.processDefinitionId})`
  );
  for (const stage of caseResult.stages) {
    console.log(`Stage ${stage.name || stage.elementId}: ${stage.state}`);
  }
}
```

#### Operation Id

getCase

#### Tags

Case

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getClock()

```ts
getClock(options?): CancelablePromise<ClockResult>;
```

Get internal clock

Returns the current time of the Zeebe engine's internal clock.
If the clock is pinned, this is the pinned time. Otherwise, the clock ticks in real time
and this is the engine's current time.

Use this endpoint to check the time that the engine uses, for example after pinning the
clock with `PUT /v2/clock`, adding time with `POST /v2/clock/add`, or resetting it with
`POST /v2/clock/reset`. A pin, add, or reset reaches all partitions shortly after it is
accepted, so a request sent right after it may still return the previous time.

-

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClockResult`](../type-aliases/ClockResult.md)\>

#### Example

**Get the cluster clock**

```ts
async function getClockExample() {
  const camunda = createCamundaClient();

  const clock = await camunda.getClock();

  console.log(`Current cluster time: ${clock.timestamp}`);
}
```

#### Operation Id

getClock

#### Tags

Clock

---

### getClusterExportingStatus()

```ts
getClusterExportingStatus(options?): CancelablePromise<ExportingStatusResponse>;
```

Get exporting status of the whole cluster

Returns the exporting status of the whole cluster, folded over the exporting status of every physical tenant. Only `PAUSED` and `SOFT_PAUSED` confirm that exporting is paused cluster-wide; every other value means at least one physical tenant is not paused, so callers should keep polling. A physical tenant that itself reports `MIXED` makes the whole cluster `MIXED`.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ExportingStatusResponse`](../type-aliases/ExportingStatusResponse.md)\>

#### Example

**Get cluster exporting status**

```ts
async function getClusterExportingStatusExample() {
  const camunda = createCamundaClient();

  // Reports the aggregated exporting status of the whole cluster — useful to
  // confirm exporting has paused everywhere before taking a cluster-wide backup.
  const { status } = await camunda.getClusterExportingStatus();
  console.log(`Cluster exporting status: ${status}`);
}
```

#### Operation Id

getClusterExportingStatus

#### Tags

Exporting

---

### getClusterRebalance()

```ts
getClusterRebalance(options?): CancelablePromise<ClusterBalanceResponse>;
```

Report the cluster's current leadership balance

Reports whether the cluster is currently balanced, the current leadership state of every partition, and what became of the last rebalance to finish. The last completed rebalance is held in memory by the coordinating broker, so none will be reported if the coordinator has moved or restarted since the last rebalance.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterBalanceResponse`](../type-aliases/ClusterBalanceResponse.md)\>

#### Example

**Get cluster rebalance status**

```ts
async function getClusterRebalanceExample() {
  const camunda = createCamundaClient();

  const balance = await camunda.getClusterRebalance();

  console.log(`Cluster balance state: ${balance.state}`);
  for (const partition of balance.partitions) {
    console.log(
      `  Partition ${partition.partitionId}: state=${partition.state}, currentLeader=${partition.currentLeader}, desiredLeader=${partition.desiredLeader}`
    );
  }
  if (balance.runningRebalance) {
    console.log(`Running rebalance id=${balance.runningRebalance.rebalanceId}`);
  }
}
```

#### Operation Id

getClusterRebalance

#### Tags

Cluster

---

### getClusterStatus()

```ts
getClusterStatus(options?): CancelablePromise<ClusterStatusResponse>;
```

Get the status of the whole cluster

Checks the health status of the whole cluster, aggregated over all physical tenants. Returns `HEALTHY` when every physical tenant is healthy, `DOWN` when no physical tenant can process work, and `DEGRADED` in every other case. No per-tenant detail is reported; use `GET /cluster/v2/topology` for that.

This endpoint is public and requires no authentication, unlike `PATCH /cluster/v2/mode` below, which needs cluster-admin credentials. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterStatusResponse`](../type-aliases/ClusterStatusResponse.md)\>

#### Example

**Get cluster status**

```ts
async function getClusterStatusExample() {
  const camunda = createCamundaClient();

  const status = await camunda.getClusterStatus();

  console.log(`Cluster status: ${status.status}`);
}
```

#### Operation Id

getClusterStatus

#### Tags

Cluster

---

### getClusterTopology()

```ts
getClusterTopology(options?): CancelablePromise<ClusterTopologyResponse>;
```

Get the topology of the whole cluster

Obtains the topology of the whole cluster, aggregated over all physical tenants. Cluster-level information is reported once; partition layout, replication and per-partition role, health and state are reported per physical tenant.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `GET /v2/topology` for the topology of a single physical tenant. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterTopologyResponse`](../type-aliases/ClusterTopologyResponse.md)\>

#### Example

**Get cluster topology (v2)**

```ts
async function getClusterTopologyExample() {
  const camunda = createCamundaClient();

  // Returns the full cluster topology: brokers, physical tenants (in a
  // multi-tenant cluster), cluster size, and gateway version.
  const topology = await camunda.getClusterTopology();

  console.log(
    `Cluster ${topology.clusterId} — ${topology.clusterSize} broker(s), gateway ${topology.gatewayVersion}`
  );
  for (const broker of topology.brokers) {
    console.log(
      `  Broker ${broker.brokerId}: ${broker.host}:${broker.port} (${broker.version})`
    );
  }
  for (const tenant of topology.physicalTenants) {
    console.log(
      `  Physical tenant ${tenant.physicalTenantId}: ${tenant.partitionsCount} partition(s), replication ${tenant.replicationFactor}`
    );
  }
}
```

#### Operation Id

getClusterTopology

#### Tags

Cluster

---

### getClusterUpgradeStatus()

```ts
getClusterUpgradeStatus(options?): CancelablePromise<ClusterUpgradeStatusResponse>;
```

Get the upgrade-readiness status of the whole cluster

Reports one overall upgrade-readiness status for the whole cluster, folded over every physical tenant and condition. `MIGRATED` only once every known condition has migrated for every known physical tenant; `MIGRATION_IN_PROGRESS` when at least one is confirmed not yet migrated; `UNKNOWN` otherwise (including before anything has been reported yet). No per-tenant or per-condition detail is reported here; see the `upgradeReadiness` actuator endpoint for that. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterUpgradeStatusResponse`](../type-aliases/ClusterUpgradeStatusResponse.md)\>

#### Example

**Get cluster upgrade-readiness status**

```ts
async function getClusterUpgradeStatusExample() {
  const camunda = createCamundaClient();

  const upgradeStatus = await camunda.getClusterUpgradeStatus();

  console.log(`Cluster upgrade-readiness status: ${upgradeStatus.status}`);
}
```

#### Operation Id

getClusterUpgradeStatus

#### Tags

Cluster

---

### getConfig()

```ts
getConfig(): Readonly<CamundaConfig>;
```

Read-only snapshot of current hydrated configuration (do not mutate directly).
Use configure(...) to apply changes.

#### Returns

`Readonly`\<[`CamundaConfig`](../interfaces/CamundaConfig.md)\>

#### Inherited from

`CamundaCore.getConfig`

---

### getDecisionDefinition()

```ts
getDecisionDefinition(
   input,
   consistencyManagement,
   options?
): CancelablePromise<DecisionDefinitionResult>;
```

Get decision definition

Returns a decision definition by key. *

#### Parameters

##### input

[`getDecisionDefinitionInput`](../type-aliases/getDecisionDefinitionInput.md)

##### consistencyManagement

[`getDecisionDefinitionConsistency`](../type-aliases/getDecisionDefinitionConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DecisionDefinitionResult`](../type-aliases/DecisionDefinitionResult.md)\>

#### Example

**Get a decision definition**

```ts
async function getDecisionDefinitionExample(
  decisionDefinitionKey: DecisionDefinitionKey
) {
  const camunda = createCamundaClient();

  const definition = await camunda.getDecisionDefinition(
    { decisionDefinitionKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Decision: ${definition.decisionDefinitionId}`);
  console.log(`Version: ${definition.version}`);
}
```

#### Operation Id

getDecisionDefinition

#### Tags

Decision definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getDecisionDefinitionXml()

```ts
getDecisionDefinitionXml(
   input,
   consistencyManagement,
   options?
): CancelablePromise<string>;
```

Get decision definition XML

Returns decision definition as XML. *

#### Parameters

##### input

[`getDecisionDefinitionXmlInput`](../type-aliases/getDecisionDefinitionXmlInput.md)

##### consistencyManagement

[`getDecisionDefinitionXmlConsistency`](../type-aliases/getDecisionDefinitionXmlConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`string`\>

#### Example

**Get decision definition XML**

```ts
async function getDecisionDefinitionXmlExample(
  decisionDefinitionKey: DecisionDefinitionKey
) {
  const camunda = createCamundaClient();

  const xml = await camunda.getDecisionDefinitionXml(
    { decisionDefinitionKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`XML length: ${JSON.stringify(xml).length}`);
}
```

#### Operation Id

getDecisionDefinitionXML

#### Tags

Decision definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getDecisionInstance()

```ts
getDecisionInstance(
   input,
   consistencyManagement,
   options?
): CancelablePromise<DecisionInstanceGetQueryResult>;
```

Get decision instance

Returns a decision instance. *

#### Parameters

##### input

[`getDecisionInstanceInput`](../type-aliases/getDecisionInstanceInput.md)

##### consistencyManagement

[`getDecisionInstanceConsistency`](../type-aliases/getDecisionInstanceConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DecisionInstanceGetQueryResult`](../type-aliases/DecisionInstanceGetQueryResult.md)\>

#### Example

**Get a decision instance**

```ts
async function getDecisionInstanceExample(
  decisionEvaluationInstanceKey: DecisionEvaluationInstanceKey
) {
  const camunda = createCamundaClient();

  const instance = await camunda.getDecisionInstance(
    { decisionEvaluationInstanceKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Decision: ${instance.decisionDefinitionId}`);
}
```

#### Operation Id

getDecisionInstance

#### Tags

Decision instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getDecisionRequirements()

```ts
getDecisionRequirements(
   input,
   consistencyManagement,
   options?
): CancelablePromise<DecisionRequirementsResult>;
```

Get decision requirements

Returns Decision Requirements as JSON. *

#### Parameters

##### input

[`getDecisionRequirementsInput`](../type-aliases/getDecisionRequirementsInput.md)

##### consistencyManagement

[`getDecisionRequirementsConsistency`](../type-aliases/getDecisionRequirementsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DecisionRequirementsResult`](../type-aliases/DecisionRequirementsResult.md)\>

#### Example

**Get decision requirements**

```ts
async function getDecisionRequirementsExample(
  decisionRequirementsKey: DecisionRequirementsKey
) {
  const camunda = createCamundaClient();

  const requirements = await camunda.getDecisionRequirements(
    { decisionRequirementsKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Requirements: ${requirements.decisionRequirementsId}`);
}
```

#### Operation Id

getDecisionRequirements

#### Tags

Decision requirements

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getDecisionRequirementsXml()

```ts
getDecisionRequirementsXml(
   input,
   consistencyManagement,
   options?
): CancelablePromise<string>;
```

Get decision requirements XML

Returns decision requirements as XML. *

#### Parameters

##### input

[`getDecisionRequirementsXmlInput`](../type-aliases/getDecisionRequirementsXmlInput.md)

##### consistencyManagement

[`getDecisionRequirementsXmlConsistency`](../type-aliases/getDecisionRequirementsXmlConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`string`\>

#### Example

**Get decision requirements XML**

```ts
async function getDecisionRequirementsXmlExample(
  decisionRequirementsKey: DecisionRequirementsKey
) {
  const camunda = createCamundaClient();

  const xml = await camunda.getDecisionRequirementsXml(
    { decisionRequirementsKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`XML length: ${JSON.stringify(xml).length}`);
}
```

#### Operation Id

getDecisionRequirementsXML

#### Tags

Decision requirements

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getDocument()

```ts
getDocument(input, options?): CancelablePromise<Blob>;
```

Download document

Download a document from the Camunda 8 cluster.

Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-production), local (non-production)

-

#### Parameters

##### input

[`getDocumentInput`](../type-aliases/getDocumentInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`Blob`\>

#### Example

**Download a document**

```ts
async function getDocumentExample(documentId: DocumentId) {
  const camunda = createCamundaClient();

  await camunda.getDocument({ documentId });

  console.log(`Downloaded document: ${documentId}`);
}
```

#### Operation Id

getDocument

#### Tags

Document

---

### getElementInstance()

```ts
getElementInstance(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ElementInstanceResult>;
```

Get element instance

Returns element instance as JSON. *

#### Parameters

##### input

[`getElementInstanceInput`](../type-aliases/getElementInstanceInput.md)

##### consistencyManagement

[`getElementInstanceConsistency`](../type-aliases/getElementInstanceConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ElementInstanceResult`](../type-aliases/ElementInstanceResult.md)\>

#### Example

**Get an element instance**

```ts
async function getElementInstanceExample(
  elementInstanceKey: ElementInstanceKey
) {
  const camunda = createCamundaClient();

  const element = await camunda.getElementInstance(
    { elementInstanceKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Element: ${element.elementId} (${element.type})`);
}
```

#### Operation Id

getElementInstance

#### Tags

Element instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getErrorMode()

```ts
getErrorMode(): "result" | "throw";
```

Internal accessor (read-only) for eventual consistency error mode.

#### Returns

`"result"` \| `"throw"`

#### Inherited from

`CamundaCore.getErrorMode`

---

### getExportingStatus()

```ts
getExportingStatus(options?): CancelablePromise<ExportingStatusResponse>;
```

Get exporting status

Returns the exporting status of the physical tenant, aggregated over every replica of
every one of its partitions.

Because pause and resume are applied to all replicas, the status is only a single phase
if every replica reports that phase; otherwise it is `MIXED`, which means a pause or
resume is still in flight or was only partially applied. Backup tooling should treat
only `PAUSED` and `SOFT_PAUSED` as confirmation that exporting is paused.

-

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ExportingStatusResponse`](../type-aliases/ExportingStatusResponse.md)\>

#### Example

**Get exporting status**

```ts
async function getExportingStatusExample() {
  const camunda = createCamundaClient();

  // Reports the aggregated exporting status of the physical tenant — useful to
  // confirm exporting has actually paused before taking a backup, and that it
  // has resumed afterwards.
  const { status } = await camunda.getExportingStatus();
  console.log(`Exporting status: ${status}`);
}
```

#### Operation Id

getExportingStatus

#### Tags

Exporting

---

### getFormByKey()

```ts
getFormByKey(
   input,
   consistencyManagement,
   options?
): CancelablePromise<FormResult>;
```

Get form by key

Get a form by its unique form key.

-

#### Parameters

##### input

[`getFormByKeyInput`](../type-aliases/getFormByKeyInput.md)

##### consistencyManagement

[`getFormByKeyConsistency`](../type-aliases/getFormByKeyConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`FormResult`](../type-aliases/FormResult.md)\>

#### Example

**Get a form by key**

```ts
async function getFormByKeyExample(formKey: FormKey) {
  const camunda = createCamundaClient();

  const form = await camunda.getFormByKey(
    {
      formKey,
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Form: ${form.formId}, version: ${form.version}`);
}
```

#### Operation Id

getFormByKey

#### Tags

Form

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getGlobalClusterVariable()

```ts
getGlobalClusterVariable(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ClusterVariableResult>;
```

Get a global-scoped cluster variable

Get a global-scoped cluster variable. *

#### Parameters

##### input

[`getGlobalClusterVariableInput`](../type-aliases/getGlobalClusterVariableInput.md)

##### consistencyManagement

[`getGlobalClusterVariableConsistency`](../type-aliases/getGlobalClusterVariableConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterVariableResult`](../type-aliases/ClusterVariableResult.md)\>

#### Example

**Get a global cluster variable**

```ts
async function getGlobalClusterVariableExample(name: ClusterVariableName) {
  const camunda = createCamundaClient();

  const variable = await camunda.getGlobalClusterVariable(
    { name },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`${variable.name} = ${variable.value}`);
}
```

#### Operation Id

getGlobalClusterVariable

#### Tags

Cluster Variable

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getGlobalJobStatistics()

```ts
getGlobalJobStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<GlobalJobStatisticsQueryResult>;
```

Global job statistics

Returns global aggregated counts for jobs. Filter by the creation time window (required) and optionally by jobType.

-

#### Parameters

##### input

[`getGlobalJobStatisticsInput`](../type-aliases/getGlobalJobStatisticsInput.md)

##### consistencyManagement

[`getGlobalJobStatisticsConsistency`](../type-aliases/getGlobalJobStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GlobalJobStatisticsQueryResult`](../type-aliases/GlobalJobStatisticsQueryResult.md)\>

#### Example

**Get global job statistics**

```ts
async function getGlobalJobStatisticsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.getGlobalJobStatistics(
    {
      from: "2025-01-01T00:00:00Z",
      to: "2025-12-31T23:59:59Z",
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Statistics retrieved: ${JSON.stringify(result)}`);
}
```

#### Operation Id

getGlobalJobStatistics

#### Tags

Job

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getGlobalTaskListener()

```ts
getGlobalTaskListener(
   input,
   consistencyManagement,
   options?
): CancelablePromise<GlobalTaskListenerResult>;
```

Get global user task listener

Get a global user task listener by its id. *

#### Parameters

##### input

[`getGlobalTaskListenerInput`](../type-aliases/getGlobalTaskListenerInput.md)

##### consistencyManagement

[`getGlobalTaskListenerConsistency`](../type-aliases/getGlobalTaskListenerConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GlobalTaskListenerResult`](../type-aliases/GlobalTaskListenerResult.md)\>

#### Example

**Get a global task listener**

```ts
async function getGlobalTaskListenerExample(id: GlobalListenerId) {
  const camunda = createCamundaClient();

  const listener = await camunda.getGlobalTaskListener(
    { id },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Listener: ${listener.type} (${listener.eventTypes})`);
}
```

#### Operation Id

getGlobalTaskListener

#### Tags

Global listener

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getGroup()

```ts
getGroup(
   input,
   consistencyManagement,
   options?
): CancelablePromise<GroupResult>;
```

Get group

Get a group by its ID. *

#### Parameters

##### input

[`getGroupInput`](../type-aliases/getGroupInput.md)

##### consistencyManagement

[`getGroupConsistency`](../type-aliases/getGroupConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GroupResult`](../type-aliases/GroupResult.md)\>

#### Example

**Get a group**

```ts
async function getGroupExample(groupId: GroupId) {
  const camunda = createCamundaClient();

  const group = await camunda.getGroup(
    { groupId },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Group: ${group.name}`);
}
```

#### Operation Id

getGroup

#### Tags

Group

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getHistoryBackup()

```ts
getHistoryBackup(input, options?): CancelablePromise<HistoryBackupInfo>;
```

Get history backup

Returns detailed status of the history backup with the given id.

Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

-

#### Parameters

##### input

[`getHistoryBackupInput`](../type-aliases/getHistoryBackupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`HistoryBackupInfo`](../type-aliases/HistoryBackupInfo.md)\>

#### Example

**Get a history backup**

```ts
async function getHistoryBackupExample() {
  const camunda = createCamundaClient();

  const backup = await camunda.getHistoryBackup({ backupId: 100 });

  // The aggregated state is derived from the state of every expected snapshot.
  console.log(`History backup ${backup.backupId}: ${backup.state}`);
}
```

#### Operation Id

getHistoryBackup

#### Tags

Backup

---

### getHistoryBackupAsClusterAdmin()

```ts
getHistoryBackupAsClusterAdmin(input, options?): CancelablePromise<ClusterHistoryBackupInfo>;
```

Get a history backup across physical tenants

Reports what every physical tenant of the cluster, or the one named by `physicalTenantId`, holds for the given backup id. There is no aggregated cluster-level state: a tenant that was reached and does not hold this backup reports `NOT_FOUND`, which is a successful observation rather than a failure.

The request is all-or-nothing: a physical tenant whose state cannot be read fails the whole request. Narrow the request with `physicalTenantId` to read the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Only available on clusters whose secondary storage is Elasticsearch or OpenSearch. Use `GET /v2/backups/history/{backupId}` to act as a single physical tenant. *

#### Parameters

##### input

[`getHistoryBackupAsClusterAdminInput`](../type-aliases/getHistoryBackupAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterHistoryBackupInfo`](../type-aliases/ClusterHistoryBackupInfo.md)\>

#### Example

**Get a history backup (cluster admin)**

```ts
async function getHistoryBackupAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // Looking a backup id up directly lists every targeted physical tenant,
  // including the ones reporting `NOT_FOUND` — a backup that only some tenants
  // hold is a supported outcome.
  const backup = await camunda.getHistoryBackupAsClusterAdmin({
    backupId: 100,
  });

  console.log(`Cluster history backup ${backup.backupId}:`);
  for (const tenant of backup.physicalTenants) {
    console.log(`  [${tenant.physicalTenantId}] ${tenant.state}`);
  }
}
```

#### Operation Id

getHistoryBackupAsClusterAdmin

#### Tags

Backup

---

### getIncident()

```ts
getIncident(
   input,
   consistencyManagement,
   options?
): CancelablePromise<IncidentResult>;
```

Get incident

Returns incident as JSON.

-

#### Parameters

##### input

[`getIncidentInput`](../type-aliases/getIncidentInput.md)

##### consistencyManagement

[`getIncidentConsistency`](../type-aliases/getIncidentConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`IncidentResult`](../type-aliases/IncidentResult.md)\>

#### Example

**Get an incident**

```ts
async function getIncidentExample(incidentKey: IncidentKey) {
  const camunda = createCamundaClient();

  const incident = await camunda.getIncident(
    { incidentKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Type: ${incident.errorType}`);
  console.log(`State: ${incident.state}`);
  console.log(`Message: ${incident.errorMessage}`);
}
```

#### Operation Id

getIncident

#### Tags

Incident

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getJobErrorStatistics()

```ts
getJobErrorStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<JobErrorStatisticsQueryResult>;
```

Get error metrics for a job type

Returns aggregated metrics per error for the given jobType.

-

#### Parameters

##### input

[`JobErrorStatisticsQuery`](../type-aliases/JobErrorStatisticsQuery.md)

##### consistencyManagement

[`getJobErrorStatisticsConsistency`](../type-aliases/getJobErrorStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`JobErrorStatisticsQueryResult`](../type-aliases/JobErrorStatisticsQueryResult.md)\>

#### Example

**Get job error statistics**

```ts
async function getJobErrorStatisticsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.getJobErrorStatistics(
    {
      filter: {
        from: "2025-01-01T00:00:00Z",
        to: "2025-12-31T23:59:59Z",
        jobType: "payment-processing",
      },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(`Error: ${stat.errorMessage}, workers: ${stat.workers}`);
  }
}
```

#### Operation Id

getJobErrorStatistics

#### Tags

Job

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getJobTimeSeriesStatistics()

```ts
getJobTimeSeriesStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<JobTimeSeriesStatisticsQueryResult>;
```

Get time-series metrics for a job type

Returns a list of time-bucketed metrics ordered ascending by time.
The `from` and `to` fields select the time window of interest.
Each item in the response corresponds to one time bucket of the requested resolution.

-

#### Parameters

##### input

[`JobTimeSeriesStatisticsQuery`](../type-aliases/JobTimeSeriesStatisticsQuery.md)

##### consistencyManagement

[`getJobTimeSeriesStatisticsConsistency`](../type-aliases/getJobTimeSeriesStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`JobTimeSeriesStatisticsQueryResult`](../type-aliases/JobTimeSeriesStatisticsQueryResult.md)\>

#### Example

**Get job time series statistics**

```ts
async function getJobTimeSeriesStatisticsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.getJobTimeSeriesStatistics(
    {
      filter: {
        from: "2025-01-01T00:00:00Z",
        to: "2025-12-31T23:59:59Z",
        jobType: "payment-processing",
      },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const point of result.items ?? []) {
    console.log(`Time: ${point.time}, created: ${point.created.count}`);
  }
}
```

#### Operation Id

getJobTimeSeriesStatistics

#### Tags

Job

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getJobTypeStatistics()

```ts
getJobTypeStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<JobTypeStatisticsQueryResult>;
```

Get job statistics by type

Get statistics about jobs, grouped by job type.

-

#### Parameters

##### input

[`JobTypeStatisticsQuery`](../type-aliases/JobTypeStatisticsQuery.md)

##### consistencyManagement

[`getJobTypeStatisticsConsistency`](../type-aliases/getJobTypeStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`JobTypeStatisticsQueryResult`](../type-aliases/JobTypeStatisticsQueryResult.md)\>

#### Example

**Get job type statistics**

```ts
async function getJobTypeStatisticsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.getJobTypeStatistics(
    {},
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(`Type: ${stat.jobType}, workers: ${stat.workers}`);
  }
}
```

#### Operation Id

getJobTypeStatistics

#### Tags

Job

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getJobWorkerStatistics()

```ts
getJobWorkerStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<JobWorkerStatisticsQueryResult>;
```

Get job statistics by worker

Get statistics about jobs, grouped by worker, for a given job type.

-

#### Parameters

##### input

[`JobWorkerStatisticsQuery`](../type-aliases/JobWorkerStatisticsQuery.md)

##### consistencyManagement

[`getJobWorkerStatisticsConsistency`](../type-aliases/getJobWorkerStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`JobWorkerStatisticsQueryResult`](../type-aliases/JobWorkerStatisticsQueryResult.md)\>

#### Example

**Get job worker statistics**

```ts
async function getJobWorkerStatisticsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.getJobWorkerStatistics(
    {
      filter: {
        from: "2025-01-01T00:00:00Z",
        to: "2025-12-31T23:59:59Z",
        jobType: "payment-processing",
      },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(`Worker: ${stat.worker}, completed: ${stat.completed.count}`);
  }
}
```

#### Operation Id

getJobWorkerStatistics

#### Tags

Job

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getLicense()

```ts
getLicense(options?): CancelablePromise<LicenseResponse>;
```

Get license status

Obtains the status of the current Camunda license. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`LicenseResponse`](../type-aliases/LicenseResponse.md)\>

#### Example

**Get license information**

```ts
async function getLicenseExample() {
  const camunda = createCamundaClient();

  const license = await camunda.getLicense();

  console.log(`License type: ${license.validLicense}`);
}
```

#### Operation Id

getLicense

#### Tags

License

---

### getMappingRule()

```ts
getMappingRule(
   input,
   consistencyManagement,
   options?
): CancelablePromise<MappingRuleResult>;
```

Get a mapping rule

Gets the mapping rule with the given ID.

-

#### Parameters

##### input

[`getMappingRuleInput`](../type-aliases/getMappingRuleInput.md)

##### consistencyManagement

[`getMappingRuleConsistency`](../type-aliases/getMappingRuleConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`MappingRuleResult`](../type-aliases/MappingRuleResult.md)\>

#### Example

**Get a mapping rule**

```ts
async function getMappingRuleExample(mappingRuleId: MappingRuleId) {
  const camunda = createCamundaClient();

  const rule = await camunda.getMappingRule(
    { mappingRuleId },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Rule: ${rule.name} (${rule.claimName}=${rule.claimValue})`);
}
```

#### Operation Id

getMappingRule

#### Tags

Mapping rule

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessDefinition()

```ts
getProcessDefinition(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessDefinitionResult>;
```

Get process definition

Returns process definition as JSON. *

#### Parameters

##### input

[`getProcessDefinitionInput`](../type-aliases/getProcessDefinitionInput.md)

##### consistencyManagement

[`getProcessDefinitionConsistency`](../type-aliases/getProcessDefinitionConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessDefinitionResult`](../type-aliases/ProcessDefinitionResult.md)\>

#### Example

**Get a process definition**

```ts
async function getProcessDefinitionExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const definition = await camunda.getProcessDefinition(
    { processDefinitionKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(
    `Process: ${definition.processDefinitionId} v${definition.version}`
  );
}
```

#### Operation Id

getProcessDefinition

#### Tags

Process definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessDefinitionInstanceStatistics()

```ts
getProcessDefinitionInstanceStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessDefinitionInstanceStatisticsQueryResult>;
```

Get process instance statistics

Get statistics about process instances, grouped by process definition and tenant.

-

#### Parameters

##### input

\| [`ProcessDefinitionInstanceStatisticsQuery`](../type-aliases/ProcessDefinitionInstanceStatisticsQuery.md)
\| `undefined`

##### consistencyManagement

[`getProcessDefinitionInstanceStatisticsConsistency`](../type-aliases/getProcessDefinitionInstanceStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessDefinitionInstanceStatisticsQueryResult`](../type-aliases/ProcessDefinitionInstanceStatisticsQueryResult.md)\>

#### Example

**Get process definition instance statistics**

```ts
async function getProcessDefinitionInstanceStatisticsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.getProcessDefinitionInstanceStatistics(
    {},
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(
      `Definition ${stat.processDefinitionId}: ${stat.activeInstancesWithoutIncidentCount} active`
    );
  }
}
```

#### Operation Id

getProcessDefinitionInstanceStatistics

#### Tags

Process definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessDefinitionInstanceVersionStatistics()

```ts
getProcessDefinitionInstanceVersionStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessDefinitionInstanceVersionStatisticsQueryResult>;
```

Get process instance statistics by version

Get statistics about process instances, grouped by version for a given process definition.
The process definition ID must be provided as a required field in the request body filter.

-

#### Parameters

##### input

[`ProcessDefinitionInstanceVersionStatisticsQuery`](../type-aliases/ProcessDefinitionInstanceVersionStatisticsQuery.md)

##### consistencyManagement

[`getProcessDefinitionInstanceVersionStatisticsConsistency`](../type-aliases/getProcessDefinitionInstanceVersionStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessDefinitionInstanceVersionStatisticsQueryResult`](../type-aliases/ProcessDefinitionInstanceVersionStatisticsQueryResult.md)\>

#### Example

**Get version statistics**

```ts
async function getProcessDefinitionInstanceVersionStatisticsExample(
  processDefinitionId: ProcessDefinitionId
) {
  const camunda = createCamundaClient();

  const result = await camunda.getProcessDefinitionInstanceVersionStatistics(
    {
      filter: {
        processDefinitionId,
      },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(
      `Version ${stat.processDefinitionVersion}: ${stat.activeInstancesWithoutIncidentCount} active`
    );
  }
}
```

#### Operation Id

getProcessDefinitionInstanceVersionStatistics

#### Tags

Process definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessDefinitionMessageSubscriptionStatistics()

```ts
getProcessDefinitionMessageSubscriptionStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessDefinitionMessageSubscriptionStatisticsQueryResult>;
```

Get message subscription statistics

Get message subscription statistics, grouped by process definition.

-

#### Parameters

##### input

\| [`ProcessDefinitionMessageSubscriptionStatisticsQuery`](../type-aliases/ProcessDefinitionMessageSubscriptionStatisticsQuery.md)
\| `undefined`

##### consistencyManagement

[`getProcessDefinitionMessageSubscriptionStatisticsConsistency`](../type-aliases/getProcessDefinitionMessageSubscriptionStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessDefinitionMessageSubscriptionStatisticsQueryResult`](../type-aliases/ProcessDefinitionMessageSubscriptionStatisticsQueryResult.md)\>

#### Example

**Get message subscription statistics**

```ts
async function getProcessDefinitionMessageSubscriptionStatisticsExample() {
  const camunda = createCamundaClient();

  const result =
    await camunda.getProcessDefinitionMessageSubscriptionStatistics(
      {},
      { consistency: { waitUpToMs: 5000 } }
    );

  for (const stat of result.items ?? []) {
    console.log(
      `Definition ${stat.processDefinitionId}: ${stat.activeSubscriptions} subscriptions`
    );
  }
}
```

#### Operation Id

getProcessDefinitionMessageSubscriptionStatistics

#### Tags

Process definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessDefinitionStatistics()

```ts
getProcessDefinitionStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessDefinitionElementStatisticsQueryResult>;
```

Get process definition statistics

Get statistics about elements in currently running process instances by process definition key and search filter. *

#### Parameters

##### input

[`getProcessDefinitionStatisticsInput`](../type-aliases/getProcessDefinitionStatisticsInput.md)

##### consistencyManagement

[`getProcessDefinitionStatisticsConsistency`](../type-aliases/getProcessDefinitionStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessDefinitionElementStatisticsQueryResult`](../type-aliases/ProcessDefinitionElementStatisticsQueryResult.md)\>

#### Example

**Get process definition element statistics**

```ts
async function getProcessDefinitionStatisticsExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.getProcessDefinitionStatistics(
    { processDefinitionKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(`Element ${stat.elementId}: active=${stat.active}`);
  }
}
```

#### Operation Id

getProcessDefinitionStatistics

#### Tags

Process definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessDefinitionXml()

```ts
getProcessDefinitionXml(
   input,
   consistencyManagement,
   options?
): CancelablePromise<string>;
```

Get process definition XML

Returns process definition as XML. *

#### Parameters

##### input

[`getProcessDefinitionXmlInput`](../type-aliases/getProcessDefinitionXmlInput.md)

##### consistencyManagement

[`getProcessDefinitionXmlConsistency`](../type-aliases/getProcessDefinitionXmlConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`string`\>

#### Example

**Get process definition XML**

```ts
async function getProcessDefinitionXmlExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const xml = await camunda.getProcessDefinitionXml(
    { processDefinitionKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`XML length: ${JSON.stringify(xml).length}`);
}
```

#### Operation Id

getProcessDefinitionXML

#### Tags

Process definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessInstance()

```ts
getProcessInstance(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessInstanceResult>;
```

Get process instance

Get the process instance by the process instance key. *

#### Parameters

##### input

[`getProcessInstanceInput`](../type-aliases/getProcessInstanceInput.md)

##### consistencyManagement

[`getProcessInstanceConsistency`](../type-aliases/getProcessInstanceConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessInstanceResult`](../type-aliases/ProcessInstanceResult.md)\>

#### Example

**Get a process instance**

```ts
async function getProcessInstanceExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const instance = await camunda.getProcessInstance(
    { processInstanceKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`State: ${instance.state}`);
  console.log(`Process: ${instance.processDefinitionId}`);
}
```

#### Operation Id

getProcessInstance

#### Tags

Process instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessInstanceCallHierarchy()

```ts
getProcessInstanceCallHierarchy(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessInstanceCallHierarchyEntry[]>;
```

Get call hierarchy

Returns the call hierarchy for a given process instance, showing its ancestry up to the root instance. *

#### Parameters

##### input

[`getProcessInstanceCallHierarchyInput`](../type-aliases/getProcessInstanceCallHierarchyInput.md)

##### consistencyManagement

[`getProcessInstanceCallHierarchyConsistency`](../type-aliases/getProcessInstanceCallHierarchyConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessInstanceCallHierarchyEntry`](../type-aliases/ProcessInstanceCallHierarchyEntry.md)[]\>

#### Example

**Get process instance call hierarchy**

```ts
async function getProcessInstanceCallHierarchyExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.getProcessInstanceCallHierarchy(
    { processInstanceKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Call hierarchy entries: ${result.length}`);
}
```

#### Operation Id

getProcessInstanceCallHierarchy

#### Tags

Process instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessInstanceSequenceFlows()

```ts
getProcessInstanceSequenceFlows(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessInstanceSequenceFlowsQueryResult>;
```

Get sequence flows

Get sequence flows taken by the process instance. *

#### Parameters

##### input

[`getProcessInstanceSequenceFlowsInput`](../type-aliases/getProcessInstanceSequenceFlowsInput.md)

##### consistencyManagement

[`getProcessInstanceSequenceFlowsConsistency`](../type-aliases/getProcessInstanceSequenceFlowsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessInstanceSequenceFlowsQueryResult`](../type-aliases/ProcessInstanceSequenceFlowsQueryResult.md)\>

#### Example

**Get process instance sequence flows**

```ts
async function getProcessInstanceSequenceFlowsExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.getProcessInstanceSequenceFlows(
    { processInstanceKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const flow of result.items ?? []) {
    console.log(`Sequence flow: ${flow.sequenceFlowId}`);
  }
}
```

#### Operation Id

getProcessInstanceSequenceFlows

#### Tags

Process instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessInstanceStatistics()

```ts
getProcessInstanceStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessInstanceElementStatisticsQueryResult>;
```

Get element instance statistics

Get statistics about elements by the process instance key. *

#### Parameters

##### input

[`getProcessInstanceStatisticsInput`](../type-aliases/getProcessInstanceStatisticsInput.md)

##### consistencyManagement

[`getProcessInstanceStatisticsConsistency`](../type-aliases/getProcessInstanceStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessInstanceElementStatisticsQueryResult`](../type-aliases/ProcessInstanceElementStatisticsQueryResult.md)\>

#### Example

**Get process instance statistics**

```ts
async function getProcessInstanceStatisticsExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.getProcessInstanceStatistics(
    { processInstanceKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(`Element ${stat.elementId}: active=${stat.active}`);
  }
}
```

#### Operation Id

getProcessInstanceStatistics

#### Tags

Process instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessInstanceStatisticsByDefinition()

```ts
getProcessInstanceStatisticsByDefinition(
   input,
   consistencyManagement,
   options?
): CancelablePromise<IncidentProcessInstanceStatisticsByDefinitionQueryResult>;
```

Get process instance statistics by definition

Returns statistics for active process instances with incidents, grouped by process
definition. The result set is scoped to a specific incident error hash code, which must be
provided as a filter in the request body.

-

#### Parameters

##### input

[`IncidentProcessInstanceStatisticsByDefinitionQuery`](../type-aliases/IncidentProcessInstanceStatisticsByDefinitionQuery.md)

##### consistencyManagement

[`getProcessInstanceStatisticsByDefinitionConsistency`](../type-aliases/getProcessInstanceStatisticsByDefinitionConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`IncidentProcessInstanceStatisticsByDefinitionQueryResult`](../type-aliases/IncidentProcessInstanceStatisticsByDefinitionQueryResult.md)\>

#### Example

**Get instance statistics by definition**

```ts
async function getProcessInstanceStatisticsByDefinitionExample() {
  const camunda = createCamundaClient();

  const result = await camunda.getProcessInstanceStatisticsByDefinition(
    {
      filter: {
        errorHashCode: 12345,
      },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(
      `Definition ${stat.processDefinitionId}: ${stat.activeInstancesWithErrorCount} incidents`
    );
  }
}
```

#### Operation Id

getProcessInstanceStatisticsByDefinition

#### Tags

Incident

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessInstanceStatisticsByError()

```ts
getProcessInstanceStatisticsByError(
   input,
   consistencyManagement,
   options?
): CancelablePromise<IncidentProcessInstanceStatisticsByErrorQueryResult>;
```

Get process instance statistics by error

Returns statistics for active process instances that currently have active incidents,
grouped by incident error hash code.

-

#### Parameters

##### input

\| [`IncidentProcessInstanceStatisticsByErrorQuery`](../type-aliases/IncidentProcessInstanceStatisticsByErrorQuery.md)
\| `undefined`

##### consistencyManagement

[`getProcessInstanceStatisticsByErrorConsistency`](../type-aliases/getProcessInstanceStatisticsByErrorConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`IncidentProcessInstanceStatisticsByErrorQueryResult`](../type-aliases/IncidentProcessInstanceStatisticsByErrorQueryResult.md)\>

#### Example

**Get instance statistics by error**

```ts
async function getProcessInstanceStatisticsByErrorExample() {
  const camunda = createCamundaClient();

  const result = await camunda.getProcessInstanceStatisticsByError(
    {},
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(
      `Error: ${stat.errorMessage}, count: ${stat.activeInstancesWithErrorCount}`
    );
  }
}
```

#### Operation Id

getProcessInstanceStatisticsByError

#### Tags

Incident

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getProcessInstanceWaitStateStatistics()

```ts
getProcessInstanceWaitStateStatistics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessInstanceWaitStateStatisticsQueryResult>;
```

Get wait state statistics

Get statistics about waiting element instances by the process instance key, grouped by element id. *

#### Parameters

##### input

[`getProcessInstanceWaitStateStatisticsInput`](../type-aliases/getProcessInstanceWaitStateStatisticsInput.md)

##### consistencyManagement

[`getProcessInstanceWaitStateStatisticsConsistency`](../type-aliases/getProcessInstanceWaitStateStatisticsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessInstanceWaitStateStatisticsQueryResult`](../type-aliases/ProcessInstanceWaitStateStatisticsQueryResult.md)\>

#### Example

**Get process instance wait state statistics**

```ts
async function getProcessInstanceWaitStateStatisticsExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.getProcessInstanceWaitStateStatistics(
    { processInstanceKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const stat of result.items ?? []) {
    console.log(`Element ${stat.elementId}: waiting=${stat.waitingCount}`);
  }
}
```

#### Operation Id

getProcessInstanceWaitStateStatistics

#### Tags

Process instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getResource()

```ts
getResource(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ResourceResult>;
```

Get resource

Returns a deployed resource.
:::info
This endpoint does not return BPMN process definitions, DMN decision definitions, or form
resources. To query BPMN process definitions or DMN decision definitions, use their
respective APIs.
:::

-

#### Parameters

##### input

[`getResourceInput`](../type-aliases/getResourceInput.md)

##### consistencyManagement

[`getResourceConsistency`](../type-aliases/getResourceConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ResourceResult`](../type-aliases/ResourceResult.md)\>

#### Example

**Get a resource**

```ts
async function getResourceExample(resourceKey: ProcessDefinitionKey) {
  const camunda = createCamundaClient();

  const resource = await camunda.getResource(
    {
      resourceKey,
    },
    { consistency: { waitUpToMs: 0 } }
  );

  console.log(`Resource: ${resource.resourceName} (${resource.resourceId})`);
}
```

#### Operation Id

getResource

#### Tags

Resource

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### ~~getResourceContent()~~

```ts
getResourceContent(
   input,
   consistencyManagement,
   options?
): CancelablePromise<{
[key: string]: unknown;
}>;
```

Get RPA resource content (deprecated)

**Deprecated** — use `/resources/{resourceKey}/content/binary` instead, which supports all
resource types and returns content as binary (octet-stream).

Returns the content of a deployed RPA resource as JSON.
:::info
This endpoint only supports RPA resources. For generic resource content in binary format,
use the `/resources/{resourceKey}/content/binary` endpoint.
:::

#### Parameters

##### input

[`getResourceContentInput`](../type-aliases/getResourceContentInput.md)

##### consistencyManagement

[`getResourceContentConsistency`](../type-aliases/getResourceContentConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<\{
\[`key`: `string`\]: `unknown`;
\}\>

#### Deprecated

-

#### Example

**Get resource content**

```ts
async function getResourceContentExample(resourceKey: ProcessDefinitionKey) {
  const camunda = createCamundaClient();

  const content = await camunda.getResourceContent(
    {
      resourceKey,
    },
    { consistency: { waitUpToMs: 0 } }
  );

  console.log(`Content retrieved (type: ${typeof content})`);
}
```

#### Operation Id

getResourceContent

#### Tags

Resource

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getResourceContentBinary()

```ts
getResourceContentBinary(
   input,
   consistencyManagement,
   options?
): CancelablePromise<Blob>;
```

Get resource content as binary

Returns the content of a deployed resource in binary format (octet-stream).
:::info
This endpoint does not return BPMN process definitions, DMN decision definitions, or form
resources. To query BPMN process definitions or DMN decision definitions, use their
respective APIs.
:::

-

#### Parameters

##### input

[`getResourceContentBinaryInput`](../type-aliases/getResourceContentBinaryInput.md)

##### consistencyManagement

[`getResourceContentBinaryConsistency`](../type-aliases/getResourceContentBinaryConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`Blob`\>

#### Example

**Get resource content as binary**

```ts
async function getResourceContentBinaryExample(
  resourceKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const content = await camunda.getResourceContentBinary(
    {
      resourceKey,
    },
    { consistency: { waitUpToMs: 0 } }
  );

  console.log(`Binary content retrieved (type: ${typeof content})`);
}
```

#### Operation Id

getResourceContentBinary

#### Tags

Resource

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getRestoreStatus()

```ts
getRestoreStatus(options?): CancelablePromise<RestoreStatusResponse>;
```

Get the status of the restore that is currently in progress

Returns the status of the restore that is currently in progress, reported per broker and per partition. There is at most one restore in flight at any time. Once the restore has finished this endpoint returns 404; the per-partition detail is not retained after completion. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RestoreStatusResponse`](../type-aliases/RestoreStatusResponse.md)\>

#### Example

**Get restore status**

```ts
async function getRestoreStatusExample() {
  const camunda = createCamundaClient();

  const status = await camunda.getRestoreStatus();

  console.log(`Restore status: ${status.status} (change ${status.changeId})`);
  for (const broker of status.brokers) {
    console.log(
      `  Broker ${broker.brokerId}: ${broker.partitionsRestored}/${broker.partitionsToRestore} partitions restored`
    );
  }
}
```

#### Operation Id

getRestoreStatus

#### Tags

Recovery

---

### getRole()

```ts
getRole(
   input,
   consistencyManagement,
   options?
): CancelablePromise<RoleResult>;
```

Get role

Get a role by its ID. *

#### Parameters

##### input

[`getRoleInput`](../type-aliases/getRoleInput.md)

##### consistencyManagement

[`getRoleConsistency`](../type-aliases/getRoleConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RoleResult`](../type-aliases/RoleResult.md)\>

#### Example

**Get a role**

```ts
async function getRoleExample(roleId: RoleId) {
  const camunda = createCamundaClient();

  const role = await camunda.getRole(
    { roleId },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Role: ${role.name}`);
}
```

#### Operation Id

getRole

#### Tags

Role

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getRuntimeBackup()

```ts
getRuntimeBackup(input, options?): CancelablePromise<BackupInfo>;
```

Get runtime backup

Returns detailed status of the runtime backup with the given id. *

#### Parameters

##### input

[`getRuntimeBackupInput`](../type-aliases/getRuntimeBackupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BackupInfo`](../type-aliases/BackupInfo.md)\>

#### Example

**Get a runtime backup**

```ts
async function getRuntimeBackupExample() {
  const camunda = createCamundaClient();

  const backup = await camunda.getRuntimeBackup({ backupId: 100 });

  console.log(`Backup ${backup.backupId}: ${backup.state}`);
  for (const partition of backup.details) {
    console.log(`  Partition ${partition.partitionId}: ${partition.state}`);
  }
}
```

#### Operation Id

getRuntimeBackup

#### Tags

Backup

---

### getRuntimeBackupAsClusterAdmin()

```ts
getRuntimeBackupAsClusterAdmin(input, options?): CancelablePromise<ClusterRuntimeBackupInfo>;
```

Get a runtime backup across physical tenants

Reports what every physical tenant of the cluster, or the one named by `physicalTenantId`, holds for the given backup id, plus the state aggregated over all of them. A tenant that was reached and does not hold this backup reports `DOES_NOT_EXIST`, which is a successful observation rather than a failure — so a backup only some tenants hold aggregates to `INCOMPLETE`, the same way a backup only some partitions hold does within one tenant.

The request is all-or-nothing: a physical tenant whose state cannot be read fails the whole request. Narrow the request with `physicalTenantId` to read the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `GET /v2/backups/runtime/{backupId}` to act as a single physical tenant. *

#### Parameters

##### input

[`getRuntimeBackupAsClusterAdminInput`](../type-aliases/getRuntimeBackupAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterRuntimeBackupInfo`](../type-aliases/ClusterRuntimeBackupInfo.md)\>

#### Example

**Get a runtime backup (cluster admin)**

```ts
async function getRuntimeBackupAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // Looking a backup id up directly lists every targeted physical tenant,
  // including the ones reporting `DOES_NOT_EXIST` — a backup that only some
  // tenants hold is a supported outcome.
  const backup = await camunda.getRuntimeBackupAsClusterAdmin({
    backupId: 100,
  });

  console.log(`Cluster runtime backup ${backup.backupId}: ${backup.state}`);
  for (const tenant of backup.physicalTenants) {
    console.log(`  [${tenant.physicalTenantId}] ${tenant.state}`);
  }
}
```

#### Operation Id

getRuntimeBackupAsClusterAdmin

#### Tags

Backup

---

### getRuntimeBackupState()

```ts
getRuntimeBackupState(options?): CancelablePromise<RuntimeBackupState>;
```

Get runtime backup state

Returns the current checkpoint and backup state of every partition of the physical
tenant. Unlike the `backupRuntime` actuator, this fails the whole request if the
checkpoint state or the backup ranges cannot be retrieved from any partition, instead
of silently returning an empty section.

-

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RuntimeBackupState`](../type-aliases/RuntimeBackupState.md)\>

#### Example

**Get the runtime backup state**

```ts
async function getRuntimeBackupStateExample() {
  const camunda = createCamundaClient();

  const state = await camunda.getRuntimeBackupState();

  for (const checkpoint of state.checkpointStates) {
    console.log(
      `Partition ${checkpoint.partitionId} checkpoint ${checkpoint.checkpointId} (${checkpoint.checkpointType})`
    );
  }
  for (const range of state.ranges) {
    console.log(
      `Partition ${range.partitionId} range: ${range.start?.checkpointId} -> ${range.end?.checkpointId}`
    );
  }
}
```

#### Operation Id

getRuntimeBackupState

#### Tags

Backup

---

### getRuntimeBackupStateAsClusterAdmin()

```ts
getRuntimeBackupStateAsClusterAdmin(input, options?): CancelablePromise<ClusterRuntimeBackupState>;
```

Get runtime backup state across physical tenants

Reports the checkpoint and backup state of every partition of every physical tenant of the cluster, or of the one named by `physicalTenantId`, grouped by physical tenant. Checkpoint ids and log positions only mean anything within one physical tenant's partitions, so nothing is aggregated across tenants.

The request is all-or-nothing: a physical tenant whose state cannot be read fails the whole request rather than contributing an empty section, which an operator making a delete or restore decision could not tell apart from "nothing to report yet". Narrow the request with `physicalTenantId` to read the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `GET /v2/backups/runtime/state` to act as a single physical tenant. *

#### Parameters

##### input

[`getRuntimeBackupStateAsClusterAdminInput`](../type-aliases/getRuntimeBackupStateAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterRuntimeBackupState`](../type-aliases/ClusterRuntimeBackupState.md)\>

#### Example

**Get the runtime backup state (cluster admin)**

```ts
async function getRuntimeBackupStateAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // Returns the checkpoint and backup state of every targeted physical tenant.
  // Nothing is aggregated across tenants — checkpoint ids and log positions only
  // mean anything within one tenant's partitions.
  const clusterState = await camunda.getRuntimeBackupStateAsClusterAdmin({});

  for (const tenant of clusterState.physicalTenants) {
    console.log(
      `[${tenant.physicalTenantId}] ${tenant.state.checkpointStates.length} checkpoints`
    );
  }
}
```

#### Operation Id

getRuntimeBackupStateAsClusterAdmin

#### Tags

Backup

---

### getStartProcessForm()

```ts
getStartProcessForm(
   input,
   consistencyManagement,
   options?
): CancelablePromise<void | FormResult>;
```

Get process start form

Get the start form of a process.
Note that this endpoint will only return linked forms. This endpoint does not support embedded forms.

-

#### Parameters

##### input

[`getStartProcessFormInput`](../type-aliases/getStartProcessFormInput.md)

##### consistencyManagement

[`getStartProcessFormConsistency`](../type-aliases/getStartProcessFormConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void` \| [`FormResult`](../type-aliases/FormResult.md)\>

#### Example

**Get start process form**

```ts
async function getStartProcessFormExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const form = await camunda.getStartProcessForm(
    { processDefinitionKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  if (form) {
    console.log(`Form key: ${form.formKey}`);
  }
}
```

#### Operation Id

getStartProcessForm

#### Tags

Process definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getStatus()

```ts
getStatus(options?): CancelablePromise<void>;
```

Get physical tenant status

Checks the health status of the default physical tenant by verifying if there's at least one partition of its group with a healthy leader. This endpoint is scoped to the default physical tenant only: it is available unprefixed and at `/physical-tenants/default/v2/status`, but not for any other physical tenant id (`/physical-tenants/{id}/v2/status` returns 404 for every other id, whether or not a physical tenant with that id exists). On a cluster with only the default physical tenant this endpoint answers the same question as `/cluster/v2/status`, though not with the same response: `/cluster/v2/status` reports its status in a body and so also distinguishes a degraded tenant from a healthy one. Use `/cluster/v2/status` for the aggregated status of the whole cluster, or `/physical-tenants/{id}/v2/topology` for the health of a specific physical tenant's partitions. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Check cluster status**

```ts
async function getStatusExample() {
  const camunda = createCamundaClient();

  await camunda.getStatus();

  console.log("Cluster is healthy");
}
```

#### Operation Id

getStatus

#### Tags

Cluster

---

### getSystemConfiguration()

```ts
getSystemConfiguration(options?): CancelablePromise<SystemConfigurationResponse>;
```

System configuration (alpha)

Returns the current system configuration. The response is an envelope
that groups settings by feature area.

This endpoint is an alpha feature and may be subject to change
in future releases.

-

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`SystemConfigurationResponse`](../type-aliases/SystemConfigurationResponse.md)\>

#### Example

**Get system configuration**

```ts
async function getSystemConfigurationExample() {
  const camunda = createCamundaClient();

  const config = await camunda.getSystemConfiguration();

  console.log(`Configuration loaded: ${JSON.stringify(config)}`);
}
```

#### Operation Id

getSystemConfiguration

#### Tags

System

---

### getTenant()

```ts
getTenant(
   input,
   consistencyManagement,
   options?
): CancelablePromise<TenantResult>;
```

Get tenant

Retrieves a single tenant by tenant ID. *

#### Parameters

##### input

[`getTenantInput`](../type-aliases/getTenantInput.md)

##### consistencyManagement

[`getTenantConsistency`](../type-aliases/getTenantConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TenantResult`](../type-aliases/TenantResult.md)\>

#### Example

**Get a tenant**

```ts
async function getTenantExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  const tenant = await camunda.getTenant(
    { tenantId },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Tenant: ${tenant.name}`);
}
```

#### Operation Id

getTenant

#### Tags

Tenant

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getTenantClusterVariable()

```ts
getTenantClusterVariable(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ClusterVariableResult>;
```

Get a tenant-scoped cluster variable

Get a tenant-scoped cluster variable. *

#### Parameters

##### input

[`getTenantClusterVariableInput`](../type-aliases/getTenantClusterVariableInput.md)

##### consistencyManagement

[`getTenantClusterVariableConsistency`](../type-aliases/getTenantClusterVariableConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterVariableResult`](../type-aliases/ClusterVariableResult.md)\>

#### Example

**Get a tenant cluster variable**

```ts
async function getTenantClusterVariableExample(
  tenantId: TenantId,
  name: ClusterVariableName
) {
  const camunda = createCamundaClient();

  const variable = await camunda.getTenantClusterVariable(
    {
      tenantId,
      name,
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`${variable.name} = ${variable.value}`);
}
```

#### Operation Id

getTenantClusterVariable

#### Tags

Cluster Variable

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getTopology()

```ts
getTopology(options?): CancelablePromise<TopologyResponse>;
```

Get cluster topology

Obtains the current topology of the cluster the gateway is part of. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TopologyResponse`](../type-aliases/TopologyResponse.md)\>

#### Example

**Get cluster topology**

```ts
async function getTopologyExample() {
  const camunda = createCamundaClient();

  const topology = await camunda.getTopology();

  console.log(`Cluster size: ${topology.clusterSize}`);
  console.log(`Partitions: ${topology.partitionsCount}`);
  for (const broker of topology.brokers ?? []) {
    console.log(`  Broker ${broker.nodeId}: ${broker.host}:${broker.port}`);
  }
}
```

#### Operation Id

getTopology

#### Tags

Cluster

---

### getUsageMetrics()

```ts
getUsageMetrics(
   input,
   consistencyManagement,
   options?
): CancelablePromise<UsageMetricsResponse>;
```

Get usage metrics

Retrieve the usage metrics based on given criteria. *

#### Parameters

##### input

[`getUsageMetricsInput`](../type-aliases/getUsageMetricsInput.md)

##### consistencyManagement

[`getUsageMetricsConsistency`](../type-aliases/getUsageMetricsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`UsageMetricsResponse`](../type-aliases/UsageMetricsResponse.md)\>

#### Example

**Get usage metrics**

```ts
async function getUsageMetricsExample() {
  const camunda = createCamundaClient();

  const metrics = await camunda.getUsageMetrics(
    {
      startTime: "2025-01-01T00:00:00Z",
      endTime: "2025-12-31T23:59:59Z",
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Usage metrics retrieved: ${JSON.stringify(metrics)}`);
}
```

#### Operation Id

getUsageMetrics

#### Tags

System

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getUser()

```ts
getUser(
   input,
   consistencyManagement,
   options?
): CancelablePromise<UserResult>;
```

Get user

Get a user by its username. *

#### Parameters

##### input

[`getUserInput`](../type-aliases/getUserInput.md)

##### consistencyManagement

[`getUserConsistency`](../type-aliases/getUserConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`UserResult`](../type-aliases/UserResult.md)\>

#### Example

**Get a user**

```ts
async function getUserExample(username: Username) {
  const camunda = createCamundaClient();

  const user = await camunda.getUser(
    { username },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`User: ${user.name} (${user.email})`);
}
```

#### Operation Id

getUser

#### Tags

User

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getUserTask()

```ts
getUserTask(
   input,
   consistencyManagement,
   options?
): CancelablePromise<UserTaskResult>;
```

Get user task

Get the user task by the user task key. *

#### Parameters

##### input

[`getUserTaskInput`](../type-aliases/getUserTaskInput.md)

##### consistencyManagement

[`getUserTaskConsistency`](../type-aliases/getUserTaskConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`UserTaskResult`](../type-aliases/UserTaskResult.md)\>

#### Example

**Get a user task**

```ts
async function getUserTaskExample(userTaskKey: UserTaskKey) {
  const camunda = createCamundaClient();

  const task = await camunda.getUserTask(
    { userTaskKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`Task: ${task.name} (${task.state})`);
}
```

#### Operation Id

getUserTask

#### Tags

User task

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getUserTaskForm()

```ts
getUserTaskForm(
   input,
   consistencyManagement,
   options?
): CancelablePromise<void | FormResult>;
```

Get user task form

Get the form of a user task.
Note that this endpoint will only return linked forms. This endpoint does not support embedded forms.

-

#### Parameters

##### input

[`getUserTaskFormInput`](../type-aliases/getUserTaskFormInput.md)

##### consistencyManagement

[`getUserTaskFormConsistency`](../type-aliases/getUserTaskFormConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void` \| [`FormResult`](../type-aliases/FormResult.md)\>

#### Example

**Get a user task form**

```ts
async function getUserTaskFormExample(userTaskKey: UserTaskKey) {
  const camunda = createCamundaClient();

  const form = await camunda.getUserTaskForm(
    { userTaskKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  if (form) {
    console.log(`Form key: ${form.formKey}`);
  }
}
```

#### Operation Id

getUserTaskForm

#### Tags

User task

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getVariable()

```ts
getVariable(
   input,
   consistencyManagement,
   options?
): CancelablePromise<VariableResult>;
```

Get variable

Get a variable by its key.

This endpoint returns both process-level and local (element-scoped) variables.
The variable's scopeKey indicates whether it's a process-level variable or scoped to a
specific element instance. *

#### Parameters

##### input

[`getVariableInput`](../type-aliases/getVariableInput.md)

##### consistencyManagement

[`getVariableConsistency`](../type-aliases/getVariableConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`VariableResult`](../type-aliases/VariableResult.md)\>

#### Example

**Get a variable**

```ts
async function getVariableExample(variableKey: VariableKey) {
  const camunda = createCamundaClient();

  const variable = await camunda.getVariable(
    { variableKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`${variable.name} = ${variable.value}`);
}
```

#### Operation Id

getVariable

#### Tags

Variable

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getVariableHistoryItem()

```ts
getVariableHistoryItem(
   input,
   consistencyManagement,
   options?
): CancelablePromise<VariableHistoryItemResult>;
```

Get variable history item

Get a variable history item by its key.

A variable history item records one change of a variable. Unlike the variable history
search, this endpoint returns the full value of the variable after the change and doesn't
truncate it. *

#### Parameters

##### input

[`getVariableHistoryItemInput`](../type-aliases/getVariableHistoryItemInput.md)

##### consistencyManagement

[`getVariableHistoryItemConsistency`](../type-aliases/getVariableHistoryItemConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`VariableHistoryItemResult`](../type-aliases/VariableHistoryItemResult.md)\>

#### Example

**Get a variable history item**

```ts
async function getVariableHistoryItemExample(
  variableHistoryItemKey: VariableHistoryItemKey
) {
  const camunda = createCamundaClient();

  const item = await camunda.getVariableHistoryItem(
    { variableHistoryItemKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  console.log(`${item.name} = ${item.value}`);
}
```

#### Operation Id

getVariableHistoryItem

#### Tags

Variable

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### getWorkers()

```ts
getWorkers(): any[];
```

Return a read-only snapshot of currently registered job workers.

#### Returns

`any`[]

---

### listHistoryBackups()

```ts
listHistoryBackups(input, options?): CancelablePromise<HistoryBackupInfo[]>;
```

List history backups

Returns a list of all available history backups of the physical tenant, with their state
and additional info, most recent first by snapshot start time.

Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

-

#### Parameters

##### input

[`listHistoryBackupsInput`](../type-aliases/listHistoryBackupsInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`HistoryBackupInfo`](../type-aliases/HistoryBackupInfo.md)[]\>

#### Example

**List history backups**

```ts
async function listHistoryBackupsExample() {
  const camunda = createCamundaClient();

  // `prefix` must end in a single '*'. Omit it to list every history backup.
  const backups = await camunda.listHistoryBackups({ prefix: "10*" });

  for (const backup of backups) {
    console.log(`History backup ${backup.backupId}: ${backup.state}`);
  }
}
```

#### Operation Id

listHistoryBackups

#### Tags

Backup

---

### listHistoryBackupsAsClusterAdmin()

```ts
listHistoryBackupsAsClusterAdmin(input, options?): CancelablePromise<ClusterHistoryBackupInfo[]>;
```

List history backups across physical tenants

Lists the history backups of every physical tenant of the cluster, or of the one named by `physicalTenantId`, grouped by backup id. A backup id that only some physical tenants hold is a supported outcome rather than a degraded one, so only the tenants that hold it are listed under it.

The request is all-or-nothing: a physical tenant whose backups cannot be read fails the whole request rather than silently dropping out of the listing. Narrow the request with `physicalTenantId` to list the backups of the tenants that can still be read.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Only available on clusters whose secondary storage is Elasticsearch or OpenSearch. Use `GET /v2/backups/history` to act as a single physical tenant. *

#### Parameters

##### input

[`listHistoryBackupsAsClusterAdminInput`](../type-aliases/listHistoryBackupsAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterHistoryBackupInfo`](../type-aliases/ClusterHistoryBackupInfo.md)[]\>

#### Example

**List history backups (cluster admin)**

```ts
async function listHistoryBackupsAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // `prefix` must end in a single '*'. Omit `physicalTenantId` to span every
  // physical tenant of the cluster — results are grouped by backup id, and each
  // group lists only the tenants that hold that id.
  const backups = await camunda.listHistoryBackupsAsClusterAdmin({
    prefix: "10*",
  });

  for (const backup of backups) {
    console.log(`Cluster history backup ${backup.backupId}:`);
    for (const tenant of backup.physicalTenants) {
      console.log(`  [${tenant.physicalTenantId}] ${tenant.state}`);
    }
  }
}
```

#### Operation Id

listHistoryBackupsAsClusterAdmin

#### Tags

Backup

---

### listRuntimeBackups()

```ts
listRuntimeBackups(input, options?): CancelablePromise<BackupInfo[]>;
```

List runtime backups

Returns a list of all available runtime backups of the physical tenant, with their
state and additional info, sorted in descending order of backupId.

-

#### Parameters

##### input

[`listRuntimeBackupsInput`](../type-aliases/listRuntimeBackupsInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BackupInfo`](../type-aliases/BackupInfo.md)[]\>

#### Example

**List runtime backups**

```ts
async function listRuntimeBackupsExample() {
  const camunda = createCamundaClient();

  // `prefix` must end in a single '*'. Omit it to list every backup.
  const backups = await camunda.listRuntimeBackups({ prefix: "10*" });

  for (const backup of backups) {
    console.log(`Backup ${backup.backupId}: ${backup.state}`);
  }
}
```

#### Operation Id

listRuntimeBackups

#### Tags

Backup

---

### listRuntimeBackupsAsClusterAdmin()

```ts
listRuntimeBackupsAsClusterAdmin(input, options?): CancelablePromise<ClusterRuntimeBackupInfo[]>;
```

List runtime backups across physical tenants

Lists the runtime backups of every physical tenant of the cluster, or of the one named by `physicalTenantId`, grouped by backup id. Every group reports every targeted tenant, including the ones holding nothing for that id, so a backup only some tenants hold aggregates to `INCOMPLETE` here exactly as it does when looked up directly — the state of a listed group can be trusted to say whether the cluster can be restored from it. A backup id that only some physical tenants hold is a supported outcome rather than a degraded one; tenants that generate their own backup ids never share one, so in that mode each backup forms its own group and the other tenants report `DOES_NOT_EXIST` under it.

The request is all-or-nothing: a physical tenant whose backups cannot be read fails the whole request rather than silently dropping out of the listing. Narrow the request with `physicalTenantId` to list the backups of the tenants that can still be read.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `GET /v2/backups/runtime` to act as a single physical tenant. *

#### Parameters

##### input

[`listRuntimeBackupsAsClusterAdminInput`](../type-aliases/listRuntimeBackupsAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterRuntimeBackupInfo`](../type-aliases/ClusterRuntimeBackupInfo.md)[]\>

#### Example

**List runtime backups (cluster admin)**

```ts
async function listRuntimeBackupsAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // `prefix` must end in a single '*'. Omit `physicalTenantId` to span every
  // physical tenant — results are grouped by backup id, and each group reports
  // every targeted tenant, including ones holding nothing for that id (reported
  // as `DOES_NOT_EXIST`).
  const backups = await camunda.listRuntimeBackupsAsClusterAdmin({
    prefix: "10*",
  });

  for (const backup of backups) {
    console.log(`Cluster runtime backup ${backup.backupId}: ${backup.state}`);
    for (const tenant of backup.physicalTenants) {
      console.log(`  [${tenant.physicalTenantId}] ${tenant.state}`);
    }
  }
}
```

#### Operation Id

listRuntimeBackupsAsClusterAdmin

#### Tags

Backup

---

### listSecrets()

```ts
listSecrets(input?, options?): CancelablePromise<SecretListResult>;
```

List secrets

List the `camunda.secrets.*` references known for the caller's physical tenant.

Only references the caller holds `SECRET:READ` on are returned. This endpoint never
returns secret values, only the reference names.

The references are read from the secret stores configured for the caller's physical tenant.
A store may hold names outside the reference name charset (for example one containing a
dot); those are omitted, since `/secrets/resolve` would reject them and no permission can
be granted on them.

A returned reference is usable verbatim with `/secrets/resolve`, although a secret that its
store does not report as `ACTIVE` may fail to resolve there. In a FEEL expression,
however, a name that is not a bare identifier has to be backtick-escaped, since FEEL reads
a bare dash as the minus operator: a listed `camunda.secrets.db-password` is written
`` =camunda.secrets.`db-password` `` in a BPMN input mapping.

Pass `filter.status` to list only the secrets in the matching states, either as a single
status or with the advanced operators (`$in`, `$neq`, ...). A store that does not report
states reports every secret as `ACTIVE`, so a filter that excludes `ACTIVE` returns
nothing from it. The status filter does not widen access: a reference the caller may not read is
never returned, with or without a filter.

-

#### Parameters

##### input?

[`SecretListRequest`](../type-aliases/SecretListRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`SecretListResult`](../type-aliases/SecretListResult.md)\>

#### Example

**List secret references**

```ts
async function listSecretsExample() {
  const camunda = createCamundaClient();

  // The request body is reserved for future filtering options and currently
  // takes no properties.
  const result = await camunda.listSecrets({});

  // Only the references are returned — never the secret values. Use
  // `resolveSecrets` to fetch a value when one is actually needed.
  for (const reference of result.references) {
    console.log(`Secret available: ${reference}`);
  }
}
```

#### Operation Id

listSecrets

#### Tags

Secret

---

### logger()

```ts
logger(scope?): Logger;
```

Access a scoped logger (internal & future user emission).

#### Parameters

##### scope?

`string`

#### Returns

[`Logger`](../../logger/interfaces/Logger.md)

#### Inherited from

`CamundaCore.logger`

---

### lookupUserTask()

```ts
lookupUserTask(input, options?): CancelablePromise<UserTaskLookupResult>;
```

Look up an active user task

Returns an active user task together with the variables visible to it, read from the
engine's state instead of secondary storage. The task and its variables are read at the
same point in processing, so they are consistent with each other and with any command the
engine has already processed, for example the completion of a previous task.

The response includes the task's lifecycle `state`. Use it to interpret the returned
values: while a change to the task is in progress, the task fields and variables are the
ones from before the change, and `state` names the pending change. For example, with
`ASSIGNING` the returned `assignee` is still the previous one, because task listeners can
deny the new assignment; with `COMPLETING` the variables don't include the ones sent with
the completion yet.

Only active tasks can be looked up. The lookup returns 404 when the task doesn't exist,
when it was already completed or canceled (use the user task search for those), or when it
belongs to a tenant the caller isn't assigned to. It returns 409 when the task's process
instance is banned: an instance that hit an unrecoverable error and can only be canceled.

Each lookup is processed by the engine. Use it when a task is opened, not for polling.

-

#### Parameters

##### input

[`lookupUserTaskInput`](../type-aliases/lookupUserTaskInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`UserTaskLookupResult`](../type-aliases/UserTaskLookupResult.md)\>

#### Example

**Look up an active user task**

```ts
async function lookupUserTaskExample(userTaskKey: UserTaskKey) {
  const camunda = createCamundaClient();

  const task = await camunda.lookupUserTask({
    userTaskKey,
    fetchVariables: ["recommendation", "applicant"],
  });

  console.log(
    `Task ${task.userTaskKey} is ${task.state}, assignee: ${task.assignee}`
  );
}
```

#### Operation Id

lookupUserTask

#### Tags

User task

---

### migrateProcessInstance()

```ts
migrateProcessInstance(input, options?): CancelablePromise<void>;
```

Migrate process instance

Migrates a process instance to a new process definition.
This request can contain multiple mapping instructions to define mapping between the active
process instance's elements and target process definition elements.

Use this to upgrade a process instance to a new version of a process or to
a different process definition, e.g. to keep your running instances up-to-date with the
latest process improvements.

-

#### Parameters

##### input

[`migrateProcessInstanceInput`](../type-aliases/migrateProcessInstanceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Migrate a process instance**

```ts
async function migrateProcessInstanceExample(
  processInstanceKey: ProcessInstanceKey,
  targetProcessDefinitionKey: ProcessDefinitionKey,
  sourceElementId: ElementId,
  targetElementId: ElementId
) {
  const camunda = createCamundaClient();

  await camunda.migrateProcessInstance({
    processInstanceKey,
    targetProcessDefinitionKey,
    mappingInstructions: [
      {
        sourceElementId,
        targetElementId,
      },
    ],
  });
}
```

#### Operation Id

migrateProcessInstance

#### Tags

Process instance

---

### migrateProcessInstancesBatchOperation()

```ts
migrateProcessInstancesBatchOperation(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Migrate process instances (batch)

Migrate multiple process instances.
Only ACTIVE process instances are migrated. The given filter only narrows the batch.
This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

[`ProcessInstanceMigrationBatchOperationRequest`](../type-aliases/ProcessInstanceMigrationBatchOperationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Migrate process instances in batch**

```ts
async function migrateProcessInstancesBatchOperationExample(
  processDefinitionKey: ProcessDefinitionKey,
  targetProcessDefinitionKey: ProcessDefinitionKey,
  sourceElementId: ElementId,
  targetElementId: ElementId
) {
  const camunda = createCamundaClient();

  const result = await camunda.migrateProcessInstancesBatchOperation({
    filter: {
      processDefinitionKey,
    },
    migrationPlan: {
      targetProcessDefinitionKey,
      mappingInstructions: [
        {
          sourceElementId,
          targetElementId,
        },
      ],
    },
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

migrateProcessInstancesBatchOperation

#### Tags

Process instance

---

### modifyProcessInstance()

```ts
modifyProcessInstance(input, options?): CancelablePromise<void>;
```

Modify process instance

Modifies a running process instance.
This request can contain multiple instructions to activate an element of the process or
to terminate an active instance of an element.

Use this to repair a process instance that is stuck on an element or took an unintended path.
For example, because an external system is not available or doesn't respond as expected.

-

#### Parameters

##### input

[`modifyProcessInstanceInput`](../type-aliases/modifyProcessInstanceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Modify a process instance**

```ts
async function modifyProcessInstanceExample(
  processInstanceKey: ProcessInstanceKey,
  elementId: ElementId,
  elementInstanceKey: ElementInstanceKey
) {
  const camunda = createCamundaClient();

  await camunda.modifyProcessInstance({
    processInstanceKey,
    activateInstructions: [{ elementId }],
    terminateInstructions: [{ elementInstanceKey }],
  });
}
```

#### Operation Id

modifyProcessInstance

#### Tags

Process instance

---

### modifyProcessInstancesBatchOperation()

```ts
modifyProcessInstancesBatchOperation(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Modify process instances (batch)

Modify multiple process instances.
Only ACTIVE process instances are modified. The given filter only narrows the batch.
In contrast to single modification operation, it is not possible to add variable instructions or modify by element key.
It is only possible to use the element id of the source and target.
This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

[`ProcessInstanceModificationBatchOperationRequest`](../type-aliases/ProcessInstanceModificationBatchOperationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Modify process instances in batch**

```ts
async function modifyProcessInstancesBatchOperationExample(
  processDefinitionKey: ProcessDefinitionKey,
  sourceElementId: ElementId,
  targetElementId: ElementId
) {
  const camunda = createCamundaClient();

  const result = await camunda.modifyProcessInstancesBatchOperation({
    filter: {
      processDefinitionKey,
    },
    moveInstructions: [
      {
        sourceElementId,
        targetElementId,
      },
    ],
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

modifyProcessInstancesBatchOperation

#### Tags

Process instance

---

### onAuthHeaders()

```ts
onAuthHeaders(h): void;
```

Register a hook that can modify the auth headers before each request.

When a request carrying these headers is rejected with a `401`, the hooks are called
again with `{ reason: 'unauthorized' }` so the host can force a token refresh, and the
request is retried once with the new headers. A second `401` is returned to the caller.

#### Parameters

##### h

(`headers`, `context?`) =>
\| `Record`\<`string`, `string`\>
\| `Promise`\<`Record`\<`string`, `string`\>\>

#### Returns

`void`

#### Inherited from

`CamundaCore.onAuthHeaders`

---

### openJobStream()

```ts
openJobStream(options?): Promise<JobStream<EnrichedActivatedJob>>;
```

**`Experimental`**

Open a low-level Falcon job stream (Nano): one WebSocket carrying several job-type
subscriptions whose credits the caller grants and revokes itself. For hosts that schedule
one capacity across many job types; most applications want [createJobWorker](#createjobworker).

Independent of `CAMUNDA_WORKER_TRANSPORT` (which governs job workers). Never rejects for a
server without Falcon: check `stream.transport` and fall back to your own `activateJobs`
loop when it is `'unavailable'`. Closed by [stopAllWorkers](#stopallworkers) or `stream.close()`.

Falcon (Nano) is experimental and for internal testing only. It may change or be removed in any release, without notice.

#### Parameters

##### options?

[`OpenJobStreamOptions`](../interfaces/OpenJobStreamOptions.md)

#### Returns

`Promise`\<[`JobStream`](../interfaces/JobStream.md)\<[`EnrichedActivatedJob`](../interfaces/EnrichedActivatedJob.md)\>\>

---

### pauseClusterExporting()

```ts
pauseClusterExporting(input, options?): CancelablePromise<void>;
```

Pause exporting across the whole cluster

Pauses exporting on every physical tenant of the cluster in one call. With `soft=true`, every physical tenant is soft-paused instead.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. *

#### Parameters

##### input

[`pauseClusterExportingInput`](../type-aliases/pauseClusterExportingInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Pause cluster exporting**

```ts
async function pauseClusterExportingExample() {
  const camunda = createCamundaClient();

  // Cluster-admin variant: pauses exporting on every physical tenant of the
  // cluster. With `soft: true` exporting keeps running but its position is not
  // committed, so the log is still not compacted.
  await camunda.pauseClusterExporting({ soft: true });
}
```

#### Operation Id

pauseClusterExporting

#### Tags

Exporting

---

### pauseExporting()

```ts
pauseExporting(input, options?): CancelablePromise<void>;
```

Pause exporting

Pauses exporting on all partitions of the physical tenant. While paused, exported records
are not committed, so the log is not compacted for the affected partitions.

With `soft=true`, exporting continues to run but its position is not committed, so the
state after resuming is identical to a hard pause; use this variant when exporting must
keep progressing (e.g. to avoid falling behind) while still preventing log compaction,
such as during a backup.

-

#### Parameters

##### input

[`pauseExportingInput`](../type-aliases/pauseExportingInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Pause exporting**

```ts
async function pauseExportingExample() {
  const camunda = createCamundaClient();

  // With `soft: true` exporting keeps running but its position is not committed,
  // so the log is still not compacted — use it when exporting must keep
  // progressing, for example while a backup is taken.
  await camunda.pauseExporting({ soft: true });
}
```

#### Operation Id

pauseExporting

#### Tags

Exporting

---

### pinClock()

```ts
pinClock(input, options?): CancelablePromise<void>;
```

Pin internal clock (alpha)

Set a precise, static time for the Zeebe engine's internal clock.
When the clock is pinned, it remains at the specified time and does not advance.
To change the time, the clock must be pinned again with a new timestamp.
To move the clock without stopping it, use `POST /v2/clock/add` instead.
Use `GET /v2/clock` to read the current time of the clock.

This endpoint is an alpha feature and may be subject to change
in future releases.

-

#### Parameters

##### input

[`ClockPinRequest`](../type-aliases/ClockPinRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Pin the cluster clock**

```ts
async function pinClockExample() {
  const camunda = createCamundaClient();

  await camunda.pinClock({
    timestamp: 1735689599000,
  });

  console.log("Clock pinned");
}
```

#### Operation Id

pinClock

#### Tags

Clock

---

### publishMessage()

```ts
publishMessage(input, options?): CancelablePromise<MessagePublicationResult>;
```

Publish message

Publishes a single message.
Messages are published to specific partitions computed from their correlation keys.
Messages can be buffered.
The endpoint does not wait for a correlation result.
Use the message correlation endpoint for such use cases.

-

#### Parameters

##### input

[`MessagePublicationRequest`](../type-aliases/MessagePublicationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`MessagePublicationResult`](../type-aliases/MessagePublicationResult.md)\>

#### Example

**Publish a message**

```ts
async function publishMessageExample() {
  const camunda = createCamundaClient();

  await camunda.publishMessage({
    name: "order-payment-received",
    correlationKey: "ORD-12345",
    timeToLive: 60000,
    variables: {
      paymentId: "PAY-123",
    },
  });
}
```

#### Operation Id

publishMessage

#### Tags

Message

---

### resetClock()

```ts
resetClock(options?): CancelablePromise<void>;
```

Reset internal clock (alpha)

Resets the Zeebe engine's internal clock to the current system time, enabling it to tick in real-time.
This operation is useful for returning the clock to
normal behavior after it has been pinned to a specific time or moved with
`POST /v2/clock/add`.
Use `GET /v2/clock` to read the current time of the clock.

This endpoint is an alpha feature and may be subject to change
in future releases.

-

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Reset the cluster clock**

```ts
async function resetClockExample() {
  const camunda = createCamundaClient();

  await camunda.resetClock();

  console.log("Clock reset");
}
```

#### Operation Id

resetClock

#### Tags

Clock

---

### resolveIncident()

```ts
resolveIncident(input, options?): CancelablePromise<void>;
```

Resolve incident

Marks the incident as resolved; most likely a call to Update job will be necessary
to reset the job's retries, followed by this call.

-

#### Parameters

##### input

[`resolveIncidentInput`](../type-aliases/resolveIncidentInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Resolve an incident**

```ts
async function resolveIncidentExample(incidentKey: IncidentKey) {
  const camunda = createCamundaClient();

  await camunda.resolveIncident({ incidentKey });
}
```

#### Operation Id

resolveIncident

#### Tags

Incident

---

### resolveIncidentsBatchOperation()

```ts
resolveIncidentsBatchOperation(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Resolve related incidents (batch)

Resolves multiple instances of process instances.
Only incidents of ACTIVE process instances are resolved. The given filter only narrows the batch.
This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

[`ProcessInstanceIncidentResolutionBatchOperationRequest`](../type-aliases/ProcessInstanceIncidentResolutionBatchOperationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Resolve incidents in batch**

```ts
async function resolveIncidentsBatchOperationExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.resolveIncidentsBatchOperation({
    filter: {
      processDefinitionKey,
    },
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

resolveIncidentsBatchOperation

#### Tags

Process instance

---

### resolveProcessInstanceIncidents()

```ts
resolveProcessInstanceIncidents(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Resolve related incidents

Creates a batch operation to resolve multiple incidents of a process instance. *

#### Parameters

##### input

[`resolveProcessInstanceIncidentsInput`](../type-aliases/resolveProcessInstanceIncidentsInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Resolve process instance incidents**

```ts
async function resolveProcessInstanceIncidentsExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.resolveProcessInstanceIncidents({
    processInstanceKey,
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

resolveProcessInstanceIncidents

#### Tags

Process instance

---

### resolveSecrets()

```ts
resolveSecrets(input, options?): CancelablePromise<SecretResolveResult>;
```

Resolve secrets

Resolve a deduplicated batch of `camunda.secrets.*` references for the caller's
physical tenant in a single round-trip.

Each reference is authorized and resolved independently. For valid requests, the endpoint
always responds with HTTP 200: successfully resolved references are returned in `resolved`,
while references that could not be resolved (for example not found, malformed or over-long,
or the caller lacks `SECRET:REVEAL` on that reference) are returned in `errors`. A failure of
one reference never fails the others. Only structurally invalid requests are rejected with
HTTP 400: a missing or non-array `references` field, more than 20 references, or a null entry.

References are resolved against the secret stores configured for the caller's physical
tenant, served from the gateway's secret cache when the value is already cached and read
from the store otherwise.

-

#### Parameters

##### input

[`SecretResolveRequest`](../type-aliases/SecretResolveRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`SecretResolveResult`](../type-aliases/SecretResolveResult.md)\>

#### Example

**Resolve secrets**

```ts
async function resolveSecretsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.resolveSecrets({
    references: ["camunda.secrets.myApiToken", "camunda.secrets.dbPassword"],
  });

  // Successfully resolved references are returned in `resolved`; references that
  // could not be resolved are returned in `errors`, each with a typed error code.
  // Never log a resolved value — it holds secret material. Pass it straight to the
  // consumer that needs it (HTTP client, DB driver, ...) instead.
  for (const resolved of result.resolved) {
    console.log(`Resolved ${resolved.reference} (value redacted)`);
    useSecret(resolved.value);
  }

  for (const error of result.errors) {
    console.log(
      `Failed to resolve ${error.reference}: ${error.code} - ${error.message}`
    );
  }
}

// Hands the resolved secret to whatever needs it, without logging it.
function useSecret(_value: string) {}
```

#### Operation Id

resolveSecrets

#### Tags

Secret

---

### restore()

```ts
restore(input, options?): CancelablePromise<ClusterRestoreResponse>;
```

Restore from a backup

Restores the cluster from a backup. The restore is described either by a single backup ID or by a time range (`from`/`to`) that selects the backups to restore. This endpoint is only accessible while the cluster is in recovery mode; requests are rejected otherwise. The request is validated and acknowledged, but the restore itself is performed asynchronously. *

#### Parameters

##### input

[`restoreInput`](../type-aliases/restoreInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterRestoreResponse`](../type-aliases/ClusterRestoreResponse.md)\>

#### Example

**Restore from a backup**

```ts
async function restoreExample() {
  const camunda = createCamundaClient();

  // The cluster must be in recovery mode before a restore is accepted. Provide
  // either a list of backup IDs (one per partition) or a time range (`from`/`to`)
  // that selects the backups to restore, but not both.
  const change = await camunda.restore({
    backupIds: [100, 101],
  });

  console.log(`Cluster change ${change.changeId}:`);
  for (const group of change.plannedChanges) {
    console.log(`  ${group.physicalTenantId ?? "cluster-wide"}:`);
    for (const op of group.operations) {
      const mode = "mode" in op ? op.mode : undefined;
      console.log(`    ${op.operation}${mode ? ` -> ${mode}` : ""}`);
    }
  }
}
```

#### Operation Id

restore

#### Tags

Recovery

---

### restoreAsClusterAdmin()

```ts
restoreAsClusterAdmin(input, options?): CancelablePromise<ClusterRestoreResponse>;
```

Restore one or every physical tenant from a backup

Restores physical tenants from backups. The restore is described either by a list of backup IDs or by a time range (`from`/`to`) that selects the backups to restore. Restores are only accepted while the targeted physical tenants are in recovery mode; requests are rejected otherwise. The request is validated and acknowledged, but the restore itself is performed asynchronously.

If the `physicalTenantId` parameter is provided, only that physical tenant is restored and `overrides` must be omitted.

If it is not provided, every physical tenant of the cluster is restored: those named in `overrides` with their own backup selection, all others with the selection at the top level of the request body.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. *

#### Parameters

##### input

[`restoreAsClusterAdminInput`](../type-aliases/restoreAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterRestoreResponse`](../type-aliases/ClusterRestoreResponse.md)\>

#### Example

**Restore from a backup as cluster admin**

```ts
async function restoreAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // The cluster-admin variant can target a specific physical tenant and supports
  // per-tenant overrides. Omit `physicalTenantId` to restore every physical
  // tenant. Provide either backup IDs (one per partition) or a time range
  // (`from`/`to`), but not both.
  const change = await camunda.restoreAsClusterAdmin({
    backupIds: [200, 201],
    physicalTenantId: "default",
    dryRun: true,
  });

  console.log(`Cluster change ${change.changeId}:`);
  for (const group of change.plannedChanges) {
    console.log(`  ${group.physicalTenantId ?? "cluster-wide"}:`);
    for (const op of group.operations) {
      const mode = "mode" in op ? op.mode : undefined;
      console.log(`    ${op.operation}${mode ? ` -> ${mode}` : ""}`);
    }
  }
}
```

#### Operation Id

restoreAsClusterAdmin

#### Tags

Recovery

---

### resumeBatchOperation()

```ts
resumeBatchOperation(input, options?): CancelablePromise<void>;
```

Resume Batch operation

Resumes a suspended batch operation.
This is done asynchronously, the progress can be tracked using the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

###### batchOperationKey

[`BatchOperationKey`](../type-aliases/BatchOperationKey.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Resume a batch operation**

```ts
async function resumeBatchOperationExample(
  batchOperationKey: BatchOperationKey
) {
  const camunda = createCamundaClient();

  await camunda.resumeBatchOperation({ batchOperationKey });
}
```

#### Operation Id

resumeBatchOperation

#### Tags

Batch operation

---

### resumeClusterExporting()

```ts
resumeClusterExporting(options?): CancelablePromise<void>;
```

Resume exporting across the whole cluster

Resumes exporting on every physical tenant of the cluster in one call, after a pause or soft pause.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. *

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Resume cluster exporting**

```ts
async function resumeClusterExportingExample() {
  const camunda = createCamundaClient();

  await camunda.resumeClusterExporting();
}
```

#### Operation Id

resumeClusterExporting

#### Tags

Exporting

---

### resumeExporting()

```ts
resumeExporting(options?): CancelablePromise<void>;
```

Resume exporting

Resumes exporting on all partitions of the physical tenant after a pause or soft pause.

-

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Resume exporting**

```ts
async function resumeExportingExample() {
  const camunda = createCamundaClient();

  await camunda.resumeExporting();
}
```

#### Operation Id

resumeExporting

#### Tags

Exporting

---

### resumeProcessDefinitions()

```ts
resumeProcessDefinitions(input, options?): CancelablePromise<ProcessDefinitionResumptionResult>;
```

Resume process definitions

Resumes suspended process definitions so that process instances can be created from them again.
The definition is selected either by `processDefinitionKey`, which identifies exactly one
version, or by `processDefinitionId` with an optional `processDefinitionVersion` and
`tenantId`. Without a version, all versions of the process definition ID are resumed.
Set `includeProcessInstances` to also resume the suspended process instances of the affected
versions; the instances are changed by a batch operation, returned as `batchOperationKey`.

-

#### Parameters

##### input

\| [`ProcessDefinitionResumptionInstructionByKey`](../type-aliases/ProcessDefinitionResumptionInstructionByKey.md)
\| [`ProcessDefinitionResumptionInstructionById`](../type-aliases/ProcessDefinitionResumptionInstructionById.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessDefinitionResumptionResult`](../type-aliases/ProcessDefinitionResumptionResult.md)\>

#### Example

**Resume process definitions**

```ts
async function resumeProcessDefinitionsExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  await camunda.resumeProcessDefinitions({ processDefinitionKey });
}
```

#### Operation Id

resumeProcessDefinitions

#### Tags

Process definition

---

### resumeProcessInstance()

```ts
resumeProcessInstance(input, options?): CancelablePromise<void>;
```

Resume process instance

Resumes a suspended process instance, returning it to the ACTIVE state and continuing processing.
Only process instances in the SUSPENDED state can be resumed.
A child process instance can be resumed independently of its parent or root process
instance; resumption does not cascade to or from related instances.

-

#### Parameters

##### input

[`resumeProcessInstanceInput`](../type-aliases/resumeProcessInstanceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Resume a process instance**

```ts
async function resumeProcessInstanceExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  await camunda.resumeProcessInstance({ processInstanceKey });
}
```

#### Operation Id

resumeProcessInstance

#### Tags

Process instance

---

### resumeProcessInstancesBatchOperation()

```ts
resumeProcessInstancesBatchOperation(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Resume process instances (batch)

Resumes multiple suspended process instances.
Only SUSPENDED process instances are resumed. The given filter only narrows the batch.
Other `state` operators (`$neq`, `$notIn`, `$exists`, `$like`) are applied as given and are
not validated. Resumption does not cascade, so child instances are resumed independently of their parent
or root instance.
This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

[`ProcessInstanceResumptionBatchOperationRequest`](../type-aliases/ProcessInstanceResumptionBatchOperationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Resume process instances in batch**

```ts
async function resumeProcessInstancesBatchOperationExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.resumeProcessInstancesBatchOperation({
    filter: {
      processDefinitionKey,
    },
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

resumeProcessInstancesBatchOperation

#### Tags

Process instance

---

### searchAgentDefinitions()

```ts
searchAgentDefinitions(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AgentDefinitionSearchQueryResult>;
```

Search agent definitions

Search for agent definitions based on given criteria. *

#### Parameters

##### input

\| [`AgentDefinitionSearchQuery`](../type-aliases/AgentDefinitionSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchAgentDefinitionsConsistency`](../type-aliases/searchAgentDefinitionsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AgentDefinitionSearchQueryResult`](../type-aliases/AgentDefinitionSearchQueryResult.md)\>

#### Example

**Search agent definitions**

```ts
async function searchAgentDefinitionsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchAgentDefinitions(
    {
      filter: { agentType: { $eq: "AI_AGENT_TASK" } },
      sort: [{ field: "name", order: "ASC" }],
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const definition of result.items ?? []) {
    console.log(
      `${definition.agentDefinitionKey}: ${definition.name} (${definition.agentType})`
    );
  }
  console.log(`Total: ${result.page.totalItems}`);
}
```

#### Operation Id

searchAgentDefinitions

#### Tags

Agent definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchAgentInstanceHistory()

```ts
searchAgentInstanceHistory(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AgentInstanceHistorySearchQueryResult>;
```

Search agent instance history

Searches the conversation history of an agent instance. Committed items
are returned by default.

-

#### Parameters

##### input

[`searchAgentInstanceHistoryInput`](../type-aliases/searchAgentInstanceHistoryInput.md)

##### consistencyManagement

[`searchAgentInstanceHistoryConsistency`](../type-aliases/searchAgentInstanceHistoryConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AgentInstanceHistorySearchQueryResult`](../type-aliases/AgentInstanceHistorySearchQueryResult.md)\>

#### Example

**Search agent instance history**

```ts
async function searchAgentInstanceHistoryExample(
  agentInstanceKey: AgentInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchAgentInstanceHistory(
    {
      agentInstanceKey,
      filter: { role: { $eq: "ASSISTANT" } },
      sort: [{ field: "producedAt", order: "ASC" }],
      page: { limit: 20 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const item of result.items ?? []) {
    console.log(`${item.historyItemKey} (${item.role})`);
  }
  console.log(`Total: ${result.page.totalItems}`);
}
```

#### Operation Id

searchAgentInstanceHistory

#### Tags

Agent instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchAgentInstances()

```ts
searchAgentInstances(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AgentInstanceSearchQueryResult>;
```

Search agent instances

Search for agent instances based on given criteria. *

#### Parameters

##### input

\| [`AgentInstanceSearchQuery`](../type-aliases/AgentInstanceSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchAgentInstancesConsistency`](../type-aliases/searchAgentInstancesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AgentInstanceSearchQueryResult`](../type-aliases/AgentInstanceSearchQueryResult.md)\>

#### Example

**Search agent instances**

```ts
async function searchAgentInstancesExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchAgentInstances(
    {
      filter: { status: { $eq: "IDLE" } },
      sort: [{ field: "creationDate", order: "DESC" }],
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const instance of result.items ?? []) {
    console.log(`${instance.agentInstanceKey}: ${instance.status}`);
  }
  console.log(`Total: ${result.page.totalItems}`);
}
```

#### Operation Id

searchAgentInstances

#### Tags

Agent instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchAuditLogs()

```ts
searchAuditLogs(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AuditLogSearchQueryResult>;
```

Search audit logs

Search for audit logs based on given criteria. *

#### Parameters

##### input

\| [`AuditLogSearchQueryRequest`](../type-aliases/AuditLogSearchQueryRequest.md)
\| `undefined`

##### consistencyManagement

[`searchAuditLogsConsistency`](../type-aliases/searchAuditLogsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AuditLogSearchQueryResult`](../type-aliases/AuditLogSearchQueryResult.md)\>

#### Example

**Search audit logs**

```ts
async function searchAuditLogsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchAuditLogs(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const log of result.items ?? []) {
    console.log(`${log.auditLogKey}: ${log.operationType}`);
  }
}
```

#### Operation Id

searchAuditLogs

#### Tags

Audit Log

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchAuthorizations()

```ts
searchAuthorizations(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AuthorizationSearchResult>;
```

Search authorizations

Search for authorizations based on given criteria. *

#### Parameters

##### input

\| [`AuthorizationSearchQuery`](../type-aliases/AuthorizationSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchAuthorizationsConsistency`](../type-aliases/searchAuthorizationsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AuthorizationSearchResult`](../type-aliases/AuthorizationSearchResult.md)\>

#### Example

**Search authorizations**

```ts
async function searchAuthorizationsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchAuthorizations(
    {
      filter: { ownerType: "USER" },
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const auth of result.items ?? []) {
    console.log(
      `${auth.authorizationKey}: ${auth.ownerId} - ${auth.resourceType}`
    );
  }
}
```

#### Operation Id

searchAuthorizations

#### Tags

Authorization

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchBatchOperationItems()

```ts
searchBatchOperationItems(
   input,
   consistencyManagement,
   options?
): CancelablePromise<BatchOperationItemSearchQueryResult>;
```

Search batch operation items

Search for batch operation items based on given criteria. *

#### Parameters

##### input

\| [`BatchOperationItemSearchQuery`](../type-aliases/BatchOperationItemSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchBatchOperationItemsConsistency`](../type-aliases/searchBatchOperationItemsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationItemSearchQueryResult`](../type-aliases/BatchOperationItemSearchQueryResult.md)\>

#### Example

**Search batch operation items**

```ts
async function searchBatchOperationItemsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchBatchOperationItems(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const item of result.items ?? []) {
    console.log(`Item: ${item.itemKey} (${item.state})`);
  }
}
```

#### Operation Id

searchBatchOperationItems

#### Tags

Batch operation

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchBatchOperations()

```ts
searchBatchOperations(
   input,
   consistencyManagement,
   options?
): CancelablePromise<BatchOperationSearchQueryResult>;
```

Search batch operations

Search for batch operations based on given criteria. *

#### Parameters

##### input

\| [`BatchOperationSearchQuery`](../type-aliases/BatchOperationSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchBatchOperationsConsistency`](../type-aliases/searchBatchOperationsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationSearchQueryResult`](../type-aliases/BatchOperationSearchQueryResult.md)\>

#### Example

**Search batch operations**

```ts
async function searchBatchOperationsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchBatchOperations(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const batch of result.items ?? []) {
    console.log(
      `${batch.batchOperationKey}: ${batch.batchOperationType} (${batch.state})`
    );
  }
}
```

#### Operation Id

searchBatchOperations

#### Tags

Batch operation

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchCases()

```ts
searchCases(
   input,
   consistencyManagement,
   options?
): CancelablePromise<CaseSearchQueryResult>;
```

Search cases

Search for cases based on given criteria. Each case is returned with its stages.

-

#### Parameters

##### input

[`CaseSearchQuery`](../type-aliases/CaseSearchQuery.md) \| `undefined`

##### consistencyManagement

[`searchCasesConsistency`](../type-aliases/searchCasesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`CaseSearchQueryResult`](../type-aliases/CaseSearchQueryResult.md)\>

#### Example

**Search cases**

```ts
async function searchCasesExample(processDefinitionId: ProcessDefinitionId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchCases(
    {
      filter: { processDefinitionId },
      sort: [{ field: "state", order: "ASC" }],
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 0 } }
  );

  for (const caseResult of result.items ?? []) {
    console.log(
      `${caseResult.caseKey}: ${caseResult.state} (${caseResult.processDefinitionId})`
    );
  }
}
```

#### Operation Id

searchCases

#### Tags

Case

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchClientsForGroup()

```ts
searchClientsForGroup(
   input,
   consistencyManagement,
   options?
): CancelablePromise<GroupClientSearchResult>;
```

Search group clients

Search clients assigned to a group. *

#### Parameters

##### input

[`searchClientsForGroupInput`](../type-aliases/searchClientsForGroupInput.md)

##### consistencyManagement

[`searchClientsForGroupConsistency`](../type-aliases/searchClientsForGroupConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GroupClientSearchResult`](../type-aliases/GroupClientSearchResult.md)\>

#### Example

**Search clients in a group**

```ts
async function searchClientsForGroupExample(groupId: GroupId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchClientsForGroup(
    { groupId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const client of result.items ?? []) {
    console.log(`Client: ${client.clientId}`);
  }
}
```

#### Operation Id

searchClientsForGroup

#### Tags

Group

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchClientsForRole()

```ts
searchClientsForRole(
   input,
   consistencyManagement,
   options?
): CancelablePromise<RoleClientSearchResult>;
```

Search role clients

Search clients with assigned role. *

#### Parameters

##### input

[`searchClientsForRoleInput`](../type-aliases/searchClientsForRoleInput.md)

##### consistencyManagement

[`searchClientsForRoleConsistency`](../type-aliases/searchClientsForRoleConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RoleClientSearchResult`](../type-aliases/RoleClientSearchResult.md)\>

#### Example

**Search clients for a role**

```ts
async function searchClientsForRoleExample(roleId: RoleId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchClientsForRole(
    { roleId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const client of result.items ?? []) {
    console.log(`Client: ${client.clientId}`);
  }
}
```

#### Operation Id

searchClientsForRole

#### Tags

Role

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchClientsForTenant()

```ts
searchClientsForTenant(
   input,
   consistencyManagement,
   options?
): CancelablePromise<TenantClientSearchResult>;
```

Search clients for tenant

Retrieves a filtered and sorted list of clients for a specified tenant. *

#### Parameters

##### input

[`searchClientsForTenantInput`](../type-aliases/searchClientsForTenantInput.md)

##### consistencyManagement

[`searchClientsForTenantConsistency`](../type-aliases/searchClientsForTenantConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TenantClientSearchResult`](../type-aliases/TenantClientSearchResult.md)\>

#### Example

**Search clients for a tenant**

```ts
async function searchClientsForTenantExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchClientsForTenant(
    { tenantId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const client of result.items ?? []) {
    console.log(`Client: ${client.clientId}`);
  }
}
```

#### Operation Id

searchClientsForTenant

#### Tags

Tenant

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchClusterVariables()

```ts
searchClusterVariables(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ClusterVariableSearchQueryResult>;
```

Search for cluster variables based on given criteria. By default, long variable values in the response are truncated. *

#### Parameters

##### input

\| [`searchClusterVariablesInput`](../type-aliases/searchClusterVariablesInput.md)
\| `undefined`

##### consistencyManagement

[`searchClusterVariablesConsistency`](../type-aliases/searchClusterVariablesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterVariableSearchQueryResult`](../type-aliases/ClusterVariableSearchQueryResult.md)\>

#### Example

**Search cluster variables**

```ts
async function searchClusterVariablesExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchClusterVariables(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const variable of result.items ?? []) {
    console.log(`${variable.name} = ${variable.value}`);
  }
}
```

#### Operation Id

searchClusterVariables

#### Tags

Cluster Variable

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchCorrelatedMessageSubscriptions()

```ts
searchCorrelatedMessageSubscriptions(
   input,
   consistencyManagement,
   options?
): CancelablePromise<CorrelatedMessageSubscriptionSearchQueryResult>;
```

Search correlated message subscriptions

Search correlated message subscriptions based on given criteria. *

#### Parameters

##### input

\| [`CorrelatedMessageSubscriptionSearchQuery`](../type-aliases/CorrelatedMessageSubscriptionSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchCorrelatedMessageSubscriptionsConsistency`](../type-aliases/searchCorrelatedMessageSubscriptionsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`CorrelatedMessageSubscriptionSearchQueryResult`](../type-aliases/CorrelatedMessageSubscriptionSearchQueryResult.md)\>

#### Example

**Search correlated message subscriptions**

```ts
async function searchCorrelatedMessageSubscriptionsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchCorrelatedMessageSubscriptions(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const sub of result.items ?? []) {
    console.log(`Correlated subscription: ${sub.messageName}`);
  }
}
```

#### Operation Id

searchCorrelatedMessageSubscriptions

#### Tags

Message subscription

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchDecisionDefinitions()

```ts
searchDecisionDefinitions(
   input,
   consistencyManagement,
   options?
): CancelablePromise<DecisionDefinitionSearchQueryResult>;
```

Search decision definitions

Search for decision definitions based on given criteria. *

#### Parameters

##### input

\| [`DecisionDefinitionSearchQuery`](../type-aliases/DecisionDefinitionSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchDecisionDefinitionsConsistency`](../type-aliases/searchDecisionDefinitionsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DecisionDefinitionSearchQueryResult`](../type-aliases/DecisionDefinitionSearchQueryResult.md)\>

#### Example

**Search decision definitions**

```ts
async function searchDecisionDefinitionsExample(
  decisionDefinitionId: DecisionDefinitionId
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchDecisionDefinitions(
    {
      filter: { decisionDefinitionId },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const definition of result.items ?? []) {
    console.log(`${definition.decisionDefinitionId} v${definition.version}`);
  }
}
```

#### Operation Id

searchDecisionDefinitions

#### Tags

Decision definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchDecisionInstances()

```ts
searchDecisionInstances(
   input,
   consistencyManagement,
   options?
): CancelablePromise<DecisionInstanceSearchQueryResult>;
```

Search decision instances

Search for decision instances based on given criteria. *

#### Parameters

##### input

\| [`DecisionInstanceSearchQuery`](../type-aliases/DecisionInstanceSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchDecisionInstancesConsistency`](../type-aliases/searchDecisionInstancesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DecisionInstanceSearchQueryResult`](../type-aliases/DecisionInstanceSearchQueryResult.md)\>

#### Example

**Search decision instances**

```ts
async function searchDecisionInstancesExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchDecisionInstances(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const instance of result.items ?? []) {
    console.log(
      `${instance.decisionEvaluationKey}: ${instance.decisionDefinitionId}`
    );
  }
}
```

#### Operation Id

searchDecisionInstances

#### Tags

Decision instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchDecisionRequirements()

```ts
searchDecisionRequirements(
   input,
   consistencyManagement,
   options?
): CancelablePromise<DecisionRequirementsSearchQueryResult>;
```

Search decision requirements

Search for decision requirements based on given criteria. *

#### Parameters

##### input

\| [`DecisionRequirementsSearchQuery`](../type-aliases/DecisionRequirementsSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchDecisionRequirementsConsistency`](../type-aliases/searchDecisionRequirementsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`DecisionRequirementsSearchQueryResult`](../type-aliases/DecisionRequirementsSearchQueryResult.md)\>

#### Example

**Search decision requirements**

```ts
async function searchDecisionRequirementsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchDecisionRequirements(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const req of result.items ?? []) {
    console.log(
      `${req.decisionRequirementsKey}: ${req.decisionRequirementsId}`
    );
  }
}
```

#### Operation Id

searchDecisionRequirements

#### Tags

Decision requirements

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchElementInstanceIncidents()

```ts
searchElementInstanceIncidents(
   input,
   consistencyManagement,
   options?
): CancelablePromise<IncidentSearchQueryResult>;
```

Search for incidents of a specific element instance

Search for incidents caused by the specified element instance, including incidents of any child instances created from this element instance.

Although the `elementInstanceKey` is provided as a path parameter to indicate the root element instance,
you may also include an `elementInstanceKey` within the filter object to narrow results to specific
child element instances. This is useful, for example, if you want to isolate incidents associated with
nested or subordinate elements within the given element instance while excluding incidents directly tied
to the root element itself.

-

#### Parameters

##### input

[`searchElementInstanceIncidentsInput`](../type-aliases/searchElementInstanceIncidentsInput.md)

##### consistencyManagement

[`searchElementInstanceIncidentsConsistency`](../type-aliases/searchElementInstanceIncidentsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`IncidentSearchQueryResult`](../type-aliases/IncidentSearchQueryResult.md)\>

#### Example

**Search element instance incidents**

```ts
async function searchElementInstanceIncidentsExample(
  elementInstanceKey: ElementInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchElementInstanceIncidents(
    { elementInstanceKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const incident of result.items ?? []) {
    console.log(`Incident: ${incident.errorType}`);
  }
}
```

#### Operation Id

searchElementInstanceIncidents

#### Tags

Element instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchElementInstances()

```ts
searchElementInstances(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ElementInstanceSearchQueryResult>;
```

Search element instances

Search for element instances based on given criteria. *

#### Parameters

##### input

\| [`ElementInstanceSearchQuery`](../type-aliases/ElementInstanceSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchElementInstancesConsistency`](../type-aliases/searchElementInstancesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ElementInstanceSearchQueryResult`](../type-aliases/ElementInstanceSearchQueryResult.md)\>

#### Example

**Search element instances**

```ts
async function searchElementInstancesExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchElementInstances(
    {
      filter: {
        processInstanceKey,
      },
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const element of result.items ?? []) {
    console.log(`${element.elementId}: ${element.type} (${element.state})`);
  }
}
```

#### Operation Id

searchElementInstances

#### Tags

Element instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchElementInstanceWaitStates()

```ts
searchElementInstanceWaitStates(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ElementInstanceWaitStateQueryResult>;
```

Search element instance wait states

Returns the wait states for element instances matching the given filter.

-

#### Parameters

##### input

\| [`ElementInstanceWaitStateQuery`](../type-aliases/ElementInstanceWaitStateQuery.md)
\| `undefined`

##### consistencyManagement

[`searchElementInstanceWaitStatesConsistency`](../type-aliases/searchElementInstanceWaitStatesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ElementInstanceWaitStateQueryResult`](../type-aliases/ElementInstanceWaitStateQueryResult.md)\>

#### Example

**Search element instance wait states**

```ts
async function searchElementInstanceWaitStatesExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchElementInstanceWaitStates(
    {
      filter: {
        processInstanceKey,
      },
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const waitState of result.items ?? []) {
    const { details } = waitState;
    let description: string;
    if (details.waitStateType === "JOB") {
      description = `waiting on job '${details.jobType}'`;
    } else if (details.waitStateType === "MESSAGE") {
      description = `waiting for message '${details.messageName}'`;
    } else {
      description = `waiting (${details.waitStateType})`;
    }
    console.log(`${waitState.elementId}: ${description}`);
  }
}
```

#### Operation Id

searchElementInstanceWaitStates

#### Tags

Element instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchGlobalTaskListeners()

```ts
searchGlobalTaskListeners(
   input,
   consistencyManagement,
   options?
): CancelablePromise<GlobalTaskListenerSearchQueryResult>;
```

Search global user task listeners

Search for global user task listeners based on given criteria. *

#### Parameters

##### input

\| [`GlobalTaskListenerSearchQueryRequest`](../type-aliases/GlobalTaskListenerSearchQueryRequest.md)
\| `undefined`

##### consistencyManagement

[`searchGlobalTaskListenersConsistency`](../type-aliases/searchGlobalTaskListenersConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GlobalTaskListenerSearchQueryResult`](../type-aliases/GlobalTaskListenerSearchQueryResult.md)\>

#### Example

**Search global task listeners**

```ts
async function searchGlobalTaskListenersExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchGlobalTaskListeners(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const listener of result.items ?? []) {
    console.log(`${listener.id}: ${listener.type} (${listener.eventTypes})`);
  }
}
```

#### Operation Id

searchGlobalTaskListeners

#### Tags

Global listener

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchGroupIdsForTenant()

```ts
searchGroupIdsForTenant(
   input,
   consistencyManagement,
   options?
): CancelablePromise<TenantGroupSearchResult>;
```

Search groups for tenant

Retrieves a filtered and sorted list of groups for a specified tenant. *

#### Parameters

##### input

[`searchGroupIdsForTenantInput`](../type-aliases/searchGroupIdsForTenantInput.md)

##### consistencyManagement

[`searchGroupIdsForTenantConsistency`](../type-aliases/searchGroupIdsForTenantConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TenantGroupSearchResult`](../type-aliases/TenantGroupSearchResult.md)\>

#### Example

**Search groups for a tenant**

```ts
async function searchGroupIdsForTenantExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchGroupIdsForTenant(
    { tenantId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const group of result.items ?? []) {
    console.log(`Group: ${group.groupId}`);
  }
}
```

#### Operation Id

searchGroupIdsForTenant

#### Tags

Tenant

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchGroups()

```ts
searchGroups(
   input,
   consistencyManagement,
   options?
): CancelablePromise<GroupSearchQueryResult>;
```

Search groups

Search for groups based on given criteria. *

#### Parameters

##### input

\| [`GroupSearchQueryRequest`](../type-aliases/GroupSearchQueryRequest.md)
\| `undefined`

##### consistencyManagement

[`searchGroupsConsistency`](../type-aliases/searchGroupsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GroupSearchQueryResult`](../type-aliases/GroupSearchQueryResult.md)\>

#### Example

**Search groups**

```ts
async function searchGroupsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchGroups(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const group of result.items ?? []) {
    console.log(`${group.groupId}: ${group.name}`);
  }
}
```

#### Operation Id

searchGroups

#### Tags

Group

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchGroupsForRole()

```ts
searchGroupsForRole(
   input,
   consistencyManagement,
   options?
): CancelablePromise<RoleGroupSearchResult>;
```

Search role groups

Search groups with assigned role. *

#### Parameters

##### input

[`searchGroupsForRoleInput`](../type-aliases/searchGroupsForRoleInput.md)

##### consistencyManagement

[`searchGroupsForRoleConsistency`](../type-aliases/searchGroupsForRoleConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RoleGroupSearchResult`](../type-aliases/RoleGroupSearchResult.md)\>

#### Example

**Search groups for a role**

```ts
async function searchGroupsForRoleExample(roleId: RoleId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchGroupsForRole(
    { roleId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const group of result.items ?? []) {
    console.log(`Group: ${group.groupId}`);
  }
}
```

#### Operation Id

searchGroupsForRole

#### Tags

Role

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchIncidents()

```ts
searchIncidents(
   input,
   consistencyManagement,
   options?
): CancelablePromise<IncidentSearchQueryResult>;
```

Search incidents

Search for incidents based on given criteria.

-

#### Parameters

##### input

\| [`IncidentSearchQuery`](../type-aliases/IncidentSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchIncidentsConsistency`](../type-aliases/searchIncidentsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`IncidentSearchQueryResult`](../type-aliases/IncidentSearchQueryResult.md)\>

#### Example

**Search incidents**

```ts
async function searchIncidentsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchIncidents(
    {
      filter: { state: "ACTIVE" },
      sort: [{ field: "creationTime", order: "DESC" }],
      page: { limit: 20 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const incident of result.items ?? []) {
    console.log(
      `${incident.incidentKey}: ${incident.errorType} — ${incident.errorMessage}`
    );
  }
  console.log(`Total active incidents: ${result.page.totalItems}`);
}
```

#### Operation Id

searchIncidents

#### Tags

Incident

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchJobs()

```ts
searchJobs(
   input,
   consistencyManagement,
   options?
): CancelablePromise<JobSearchQueryResult>;
```

Search jobs

Search for jobs based on given criteria. *

#### Parameters

##### input

[`JobSearchQuery`](../type-aliases/JobSearchQuery.md) \| `undefined`

##### consistencyManagement

[`searchJobsConsistency`](../type-aliases/searchJobsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`JobSearchQueryResult`](../type-aliases/JobSearchQueryResult.md)\>

#### Example

**Search jobs**

```ts
async function searchJobsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchJobs(
    {
      filter: { type: "payment-processing", state: "CREATED" },
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const job of result.items ?? []) {
    console.log(`Job ${job.jobKey}: ${job.type} (${job.state})`);
  }
}
```

#### Operation Id

searchJobs

#### Tags

Job

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchMappingRule()

```ts
searchMappingRule(
   input,
   consistencyManagement,
   options?
): CancelablePromise<MappingRuleSearchQueryResult>;
```

Search mapping rules

Search for mapping rules based on given criteria.

-

#### Parameters

##### input

\| [`MappingRuleSearchQueryRequest`](../type-aliases/MappingRuleSearchQueryRequest.md)
\| `undefined`

##### consistencyManagement

[`searchMappingRuleConsistency`](../type-aliases/searchMappingRuleConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`MappingRuleSearchQueryResult`](../type-aliases/MappingRuleSearchQueryResult.md)\>

#### Example

**Search mapping rules**

```ts
async function searchMappingRulesExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchMappingRule(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const rule of result.items ?? []) {
    console.log(`${rule.mappingRuleId}: ${rule.name}`);
  }
}
```

#### Operation Id

searchMappingRule

#### Tags

Mapping rule

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchMappingRulesForGroup()

```ts
searchMappingRulesForGroup(
   input,
   consistencyManagement,
   options?
): CancelablePromise<GroupMappingRuleSearchResult>;
```

Search group mapping rules

Search mapping rules assigned to a group. *

#### Parameters

##### input

[`searchMappingRulesForGroupInput`](../type-aliases/searchMappingRulesForGroupInput.md)

##### consistencyManagement

[`searchMappingRulesForGroupConsistency`](../type-aliases/searchMappingRulesForGroupConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GroupMappingRuleSearchResult`](../type-aliases/GroupMappingRuleSearchResult.md)\>

#### Example

**Search mapping rules for a group**

```ts
async function searchMappingRulesForGroupExample(groupId: GroupId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchMappingRulesForGroup(
    { groupId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const rule of result.items ?? []) {
    console.log(`Mapping rule: ${rule.name}`);
  }
}
```

#### Operation Id

searchMappingRulesForGroup

#### Tags

Group

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchMappingRulesForRole()

```ts
searchMappingRulesForRole(
   input,
   consistencyManagement,
   options?
): CancelablePromise<RoleMappingRuleSearchResult>;
```

Search role mapping rules

Search mapping rules with assigned role. *

#### Parameters

##### input

[`searchMappingRulesForRoleInput`](../type-aliases/searchMappingRulesForRoleInput.md)

##### consistencyManagement

[`searchMappingRulesForRoleConsistency`](../type-aliases/searchMappingRulesForRoleConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RoleMappingRuleSearchResult`](../type-aliases/RoleMappingRuleSearchResult.md)\>

#### Example

**Search mapping rules for a role**

```ts
async function searchMappingRulesForRoleExample(roleId: RoleId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchMappingRulesForRole(
    { roleId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const rule of result.items ?? []) {
    console.log(`Mapping rule: ${rule.name}`);
  }
}
```

#### Operation Id

searchMappingRulesForRole

#### Tags

Role

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchMappingRulesForTenant()

```ts
searchMappingRulesForTenant(
   input,
   consistencyManagement,
   options?
): CancelablePromise<TenantMappingRuleSearchResult>;
```

Search mapping rules for tenant

Retrieves a filtered and sorted list of MappingRules for a specified tenant. *

#### Parameters

##### input

[`searchMappingRulesForTenantInput`](../type-aliases/searchMappingRulesForTenantInput.md)

##### consistencyManagement

[`searchMappingRulesForTenantConsistency`](../type-aliases/searchMappingRulesForTenantConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TenantMappingRuleSearchResult`](../type-aliases/TenantMappingRuleSearchResult.md)\>

#### Example

**Search mapping rules for a tenant**

```ts
async function searchMappingRulesForTenantExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchMappingRulesForTenant(
    { tenantId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const rule of result.items ?? []) {
    console.log(`Mapping rule: ${rule.name}`);
  }
}
```

#### Operation Id

searchMappingRulesForTenant

#### Tags

Tenant

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchMessageSubscriptions()

```ts
searchMessageSubscriptions(
   input,
   consistencyManagement,
   options?
): CancelablePromise<MessageSubscriptionSearchQueryResult>;
```

Search message subscriptions

Search for message subscriptions based on given criteria.

By default, both start and intermediate event subscriptions are returned. Use the
`messageSubscriptionType` filter to restrict results to a single type.

**Version notes:**

- Start event subscriptions are only captured for deployments made with 8.10 or later.
- The `messageSubscriptionType` field is only populated for data created
  with Camunda 8.10 or later. For pre-8.10 data, intermediate event entries have no
  `messageSubscriptionType` value stored. For convenience, the API returns `PROCESS_EVENT`
  as a default for such search results, though.
- Searching for intermediate event subscriptions **including legacy data** can be achieved
  by filtering for `messageSubscriptionType` not matching `START_EVENT`.

*

#### Parameters

##### input

\| [`MessageSubscriptionSearchQuery`](../type-aliases/MessageSubscriptionSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchMessageSubscriptionsConsistency`](../type-aliases/searchMessageSubscriptionsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`MessageSubscriptionSearchQueryResult`](../type-aliases/MessageSubscriptionSearchQueryResult.md)\>

#### Example

**Search message subscriptions**

```ts
async function searchMessageSubscriptionsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchMessageSubscriptions(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const sub of result.items ?? []) {
    console.log(`Subscription: ${sub.messageName}`);
  }
}
```

#### Operation Id

searchMessageSubscriptions

#### Tags

Message subscription

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchOwnAuthorizations()

```ts
searchOwnAuthorizations(
   input,
   consistencyManagement,
   options?
): CancelablePromise<OwnAuthorizationSearchResult>;
```

Search own authorizations

Search for the current authenticated principal's own authorization records — including authorizations granted directly to the user or client, as well as those granted via a group, role, or mapping rule the principal belongs to. *

#### Parameters

##### input

\| [`AuthorizationSearchQuery`](../type-aliases/AuthorizationSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchOwnAuthorizationsConsistency`](../type-aliases/searchOwnAuthorizationsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`OwnAuthorizationSearchResult`](../type-aliases/OwnAuthorizationSearchResult.md)\>

#### Example

**Search own authorizations**

```ts
async function searchOwnAuthorizationsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchOwnAuthorizations(
    {
      filter: { resourceType: "PROCESS_DEFINITION" },
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const auth of result.items ?? []) {
    console.log(`${auth.resourceId}: ${auth.permissionTypes?.join(", ")}`);
  }
}
```

#### Operation Id

searchOwnAuthorizations

#### Tags

Authentication

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchProcessDefinitions()

```ts
searchProcessDefinitions(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessDefinitionSearchQueryResult>;
```

Search process definitions

Search for process definitions based on given criteria. *

#### Parameters

##### input

\| [`ProcessDefinitionSearchQuery`](../type-aliases/ProcessDefinitionSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchProcessDefinitionsConsistency`](../type-aliases/searchProcessDefinitionsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessDefinitionSearchQueryResult`](../type-aliases/ProcessDefinitionSearchQueryResult.md)\>

#### Example

**Search process definitions**

```ts
async function searchProcessDefinitionsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchProcessDefinitions(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const def of result.items ?? []) {
    console.log(
      `${def.processDefinitionKey}: ${def.processDefinitionId} v${def.version}`
    );
  }
}
```

#### Operation Id

searchProcessDefinitions

#### Tags

Process definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchProcessDefinitionVariableNames()

```ts
searchProcessDefinitionVariableNames(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessDefinitionVariableNameSearchQueryResult>;
```

Search process definition variable names

Search for distinct variable names defined on a process definition, optionally narrowed by the name filter. *

#### Parameters

##### input

[`searchProcessDefinitionVariableNamesInput`](../type-aliases/searchProcessDefinitionVariableNamesInput.md)

##### consistencyManagement

[`searchProcessDefinitionVariableNamesConsistency`](../type-aliases/searchProcessDefinitionVariableNamesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessDefinitionVariableNameSearchQueryResult`](../type-aliases/ProcessDefinitionVariableNameSearchQueryResult.md)\>

#### Example

**Search process definition variable names**

```ts
async function searchProcessDefinitionVariableNamesExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchProcessDefinitionVariableNames(
    { processDefinitionKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const variable of result.items ?? []) {
    console.log(`Variable name: ${variable.name}`);
  }
}
```

#### Operation Id

searchProcessDefinitionVariableNames

#### Tags

Process definition

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchProcessInstanceIncidents()

```ts
searchProcessInstanceIncidents(
   input,
   consistencyManagement,
   options?
): CancelablePromise<IncidentSearchQueryResult>;
```

Search related incidents

Search for incidents caused by the process instance or any of its called process or decision instances.

Although the `processInstanceKey` is provided as a path parameter to indicate the root process instance,
you may also include a `processInstanceKey` within the filter object to narrow results to specific
child process instances. This is useful, for example, if you want to isolate incidents associated with
subprocesses or called processes under the root instance while excluding incidents directly tied to the root.

-

#### Parameters

##### input

[`searchProcessInstanceIncidentsInput`](../type-aliases/searchProcessInstanceIncidentsInput.md)

##### consistencyManagement

[`searchProcessInstanceIncidentsConsistency`](../type-aliases/searchProcessInstanceIncidentsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`IncidentSearchQueryResult`](../type-aliases/IncidentSearchQueryResult.md)\>

#### Example

**Search process instance incidents**

```ts
async function searchProcessInstanceIncidentsExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchProcessInstanceIncidents(
    {
      processInstanceKey,
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const incident of result.items ?? []) {
    console.log(`Incident: ${incident.errorType} - ${incident.errorMessage}`);
  }
}
```

#### Operation Id

searchProcessInstanceIncidents

#### Tags

Process instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchProcessInstances()

```ts
searchProcessInstances(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ProcessInstanceSearchQueryResult>;
```

Search process instances

Search for process instances based on given criteria. *

#### Parameters

##### input

\| [`ProcessInstanceSearchQuery`](../type-aliases/ProcessInstanceSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchProcessInstancesConsistency`](../type-aliases/searchProcessInstancesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessInstanceSearchQueryResult`](../type-aliases/ProcessInstanceSearchQueryResult.md)\>

#### Example

**Search process instances**

```ts
async function searchProcessInstancesExample(
  processDefinitionId: ProcessDefinitionId
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchProcessInstances(
    {
      filter: { processDefinitionId },
      sort: [{ field: "startDate", order: "DESC" }],
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const instance of result.items ?? []) {
    console.log(`${instance.processInstanceKey}: ${instance.state}`);
  }
  console.log(`Total: ${result.page.totalItems}`);
}
```

#### Operation Id

searchProcessInstances

#### Tags

Process instance

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchResources()

```ts
searchResources(
   input,
   consistencyManagement,
   options?
): CancelablePromise<ResourceSearchQueryResult>;
```

Search resources

Search for deployed resources based on given criteria.
:::info
This endpoint does not return BPMN process definitions, DMN decision definitions, or form
resources. To query BPMN process definitions or DMN decision definitions, use their
respective search APIs.
:::

-

#### Parameters

##### input

\| [`ResourceSearchQuery`](../type-aliases/ResourceSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchResourcesConsistency`](../type-aliases/searchResourcesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ResourceSearchQueryResult`](../type-aliases/ResourceSearchQueryResult.md)\>

#### Example

**Search resources**

```ts
async function searchResourcesExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchResources(
    { page: { limit: 10 } },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const resource of result.items ?? []) {
    console.log(`Resource: ${resource.resourceName}`);
  }
}
```

#### Operation Id

searchResources

#### Tags

Resource

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchRoles()

```ts
searchRoles(
   input,
   consistencyManagement,
   options?
): CancelablePromise<RoleSearchQueryResult>;
```

Search roles

Search for roles based on given criteria. *

#### Parameters

##### input

\| [`RoleSearchQueryRequest`](../type-aliases/RoleSearchQueryRequest.md)
\| `undefined`

##### consistencyManagement

[`searchRolesConsistency`](../type-aliases/searchRolesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RoleSearchQueryResult`](../type-aliases/RoleSearchQueryResult.md)\>

#### Example

**Search roles**

```ts
async function searchRolesExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchRoles(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const role of result.items ?? []) {
    console.log(`${role.roleId}: ${role.name}`);
  }
}
```

#### Operation Id

searchRoles

#### Tags

Role

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchRolesForGroup()

```ts
searchRolesForGroup(
   input,
   consistencyManagement,
   options?
): CancelablePromise<GroupRoleSearchResult>;
```

Search group roles

Search roles assigned to a group. *

#### Parameters

##### input

[`searchRolesForGroupInput`](../type-aliases/searchRolesForGroupInput.md)

##### consistencyManagement

[`searchRolesForGroupConsistency`](../type-aliases/searchRolesForGroupConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GroupRoleSearchResult`](../type-aliases/GroupRoleSearchResult.md)\>

#### Example

**Search roles for a group**

```ts
async function searchRolesForGroupExample(groupId: GroupId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchRolesForGroup(
    { groupId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const role of result.items ?? []) {
    console.log(`Role: ${role.name}`);
  }
}
```

#### Operation Id

searchRolesForGroup

#### Tags

Group

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchRolesForTenant()

```ts
searchRolesForTenant(
   input,
   consistencyManagement,
   options?
): CancelablePromise<TenantRoleSearchResult>;
```

Search roles for tenant

Retrieves a filtered and sorted list of roles for a specified tenant. *

#### Parameters

##### input

[`searchRolesForTenantInput`](../type-aliases/searchRolesForTenantInput.md)

##### consistencyManagement

[`searchRolesForTenantConsistency`](../type-aliases/searchRolesForTenantConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TenantRoleSearchResult`](../type-aliases/TenantRoleSearchResult.md)\>

#### Example

**Search roles for a tenant**

```ts
async function searchRolesForTenantExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchRolesForTenant(
    { tenantId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const role of result.items ?? []) {
    console.log(`Role: ${role.name}`);
  }
}
```

#### Operation Id

searchRolesForTenant

#### Tags

Tenant

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchTenants()

```ts
searchTenants(
   input,
   consistencyManagement,
   options?
): CancelablePromise<TenantSearchQueryResult>;
```

Search tenants

Retrieves a filtered and sorted list of tenants. *

#### Parameters

##### input

\| [`TenantSearchQueryRequest`](../type-aliases/TenantSearchQueryRequest.md)
\| `undefined`

##### consistencyManagement

[`searchTenantsConsistency`](../type-aliases/searchTenantsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TenantSearchQueryResult`](../type-aliases/TenantSearchQueryResult.md)\>

#### Example

**Search tenants**

```ts
async function searchTenantsExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchTenants(
    {
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const tenant of result.items ?? []) {
    console.log(`${tenant.tenantId}: ${tenant.name}`);
  }
}
```

#### Operation Id

searchTenants

#### Tags

Tenant

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchUsers()

```ts
searchUsers(
   input,
   consistencyManagement,
   options?
): CancelablePromise<UserSearchResult>;
```

Search users

Search for users based on given criteria. *

#### Parameters

##### input

\| [`UserSearchQueryRequest`](../type-aliases/UserSearchQueryRequest.md)
\| `undefined`

##### consistencyManagement

[`searchUsersConsistency`](../type-aliases/searchUsersConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`UserSearchResult`](../type-aliases/UserSearchResult.md)\>

#### Example

**Search users**

```ts
async function searchUsersExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchUsers(
    {
      filter: {},
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const user of result.items ?? []) {
    console.log(`${user.username}: ${user.name}`);
  }
}
```

#### Operation Id

searchUsers

#### Tags

User

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchUsersForGroup()

```ts
searchUsersForGroup(
   input,
   consistencyManagement,
   options?
): CancelablePromise<GroupUserSearchResult>;
```

Search group users

Search users assigned to a group. *

#### Parameters

##### input

[`searchUsersForGroupInput`](../type-aliases/searchUsersForGroupInput.md)

##### consistencyManagement

[`searchUsersForGroupConsistency`](../type-aliases/searchUsersForGroupConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GroupUserSearchResult`](../type-aliases/GroupUserSearchResult.md)\>

#### Example

**Search users in a group**

```ts
async function searchUsersForGroupExample(groupId: GroupId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchUsersForGroup(
    { groupId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const user of result.items ?? []) {
    console.log(`Member: ${user.username}`);
  }
}
```

#### Operation Id

searchUsersForGroup

#### Tags

Group

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchUsersForRole()

```ts
searchUsersForRole(
   input,
   consistencyManagement,
   options?
): CancelablePromise<RoleUserSearchResult>;
```

Search role users

Search users with assigned role. *

#### Parameters

##### input

[`searchUsersForRoleInput`](../type-aliases/searchUsersForRoleInput.md)

##### consistencyManagement

[`searchUsersForRoleConsistency`](../type-aliases/searchUsersForRoleConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RoleUserSearchResult`](../type-aliases/RoleUserSearchResult.md)\>

#### Example

**Search users for a role**

```ts
async function searchUsersForRoleExample(roleId: RoleId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchUsersForRole(
    { roleId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const user of result.items ?? []) {
    console.log(`User: ${user.username}`);
  }
}
```

#### Operation Id

searchUsersForRole

#### Tags

Role

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchUsersForTenant()

```ts
searchUsersForTenant(
   input,
   consistencyManagement,
   options?
): CancelablePromise<TenantUserSearchResult>;
```

Search users for tenant

Retrieves a filtered and sorted list of users for a specified tenant. *

#### Parameters

##### input

[`searchUsersForTenantInput`](../type-aliases/searchUsersForTenantInput.md)

##### consistencyManagement

[`searchUsersForTenantConsistency`](../type-aliases/searchUsersForTenantConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TenantUserSearchResult`](../type-aliases/TenantUserSearchResult.md)\>

#### Example

**Search users for a tenant**

```ts
async function searchUsersForTenantExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  const result = await camunda.searchUsersForTenant(
    { tenantId },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const user of result.items ?? []) {
    console.log(`Tenant member: ${user.username}`);
  }
}
```

#### Operation Id

searchUsersForTenant

#### Tags

Tenant

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchUserTaskAuditLogs()

```ts
searchUserTaskAuditLogs(
   input,
   consistencyManagement,
   options?
): CancelablePromise<AuditLogSearchQueryResult>;
```

Search user task audit logs

Search for user task audit logs based on given criteria. *

#### Parameters

##### input

[`searchUserTaskAuditLogsInput`](../type-aliases/searchUserTaskAuditLogsInput.md)

##### consistencyManagement

[`searchUserTaskAuditLogsConsistency`](../type-aliases/searchUserTaskAuditLogsConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AuditLogSearchQueryResult`](../type-aliases/AuditLogSearchQueryResult.md)\>

#### Example

**Search user task audit logs**

```ts
async function searchUserTaskAuditLogsExample(userTaskKey: UserTaskKey) {
  const camunda = createCamundaClient();

  const result = await camunda.searchUserTaskAuditLogs(
    { userTaskKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const log of result.items ?? []) {
    console.log(`Audit: ${log.operationType} at ${log.timestamp}`);
  }
}
```

#### Operation Id

searchUserTaskAuditLogs

#### Tags

User task

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchUserTaskEffectiveVariables()

```ts
searchUserTaskEffectiveVariables(
   input,
   consistencyManagement,
   options?
): CancelablePromise<VariableSearchQueryResult>;
```

Search user task effective variables

Search for the effective variables of a user task. This endpoint returns deduplicated
variables where each variable name appears at most once. When the same variable name exists
at multiple scope levels in the scope hierarchy, the value from the innermost scope (closest
to the user task) takes precedence. This is useful for retrieving the actual runtime state
of variables as seen by the user task. By default, long variable values in the response are
truncated.

-

#### Parameters

##### input

[`searchUserTaskEffectiveVariablesInput`](../type-aliases/searchUserTaskEffectiveVariablesInput.md)

##### consistencyManagement

[`searchUserTaskEffectiveVariablesConsistency`](../type-aliases/searchUserTaskEffectiveVariablesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`VariableSearchQueryResult`](../type-aliases/VariableSearchQueryResult.md)\>

#### Example

**Search user task effective variables**

```ts
async function searchUserTaskEffectiveVariablesExample(
  userTaskKey: UserTaskKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchUserTaskEffectiveVariables(
    { userTaskKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const variable of result.items ?? []) {
    console.log(`${variable.name} = ${variable.value}`);
  }
}
```

#### Operation Id

searchUserTaskEffectiveVariables

#### Tags

User task

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchUserTasks()

```ts
searchUserTasks(
   input,
   consistencyManagement,
   options?
): CancelablePromise<UserTaskSearchQueryResult>;
```

Search user tasks

Search for user tasks based on given criteria. *

#### Parameters

##### input

\| [`UserTaskSearchQuery`](../type-aliases/UserTaskSearchQuery.md)
\| `undefined`

##### consistencyManagement

[`searchUserTasksConsistency`](../type-aliases/searchUserTasksConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`UserTaskSearchQueryResult`](../type-aliases/UserTaskSearchQueryResult.md)\>

#### Example

**Search user tasks**

```ts
async function searchUserTasksExample() {
  const camunda = createCamundaClient();

  const result = await camunda.searchUserTasks(
    {
      filter: { assignee: "alice", state: "CREATED" },
      sort: [{ field: "creationDate", order: "DESC" }],
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const task of result.items ?? []) {
    console.log(`${task.userTaskKey}: ${task.name} (${task.state})`);
  }
}
```

#### Operation Id

searchUserTasks

#### Tags

User task

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchUserTaskVariables()

```ts
searchUserTaskVariables(
   input,
   consistencyManagement,
   options?
): CancelablePromise<VariableSearchQueryResult>;
```

Search user task variables

Search for user task variables based on given criteria. This endpoint returns all variable
documents visible from the user task's scope, including variables from parent scopes in the
scope hierarchy. If the same variable name exists at multiple scope levels, each scope's
variable is returned as a separate result. Use the
`/user-tasks/{userTaskKey}/effective-variables/search` endpoint to get deduplicated variables
where the innermost scope takes precedence. By default, long variable values in the response
are truncated.

-

#### Parameters

##### input

[`searchUserTaskVariablesInput`](../type-aliases/searchUserTaskVariablesInput.md)

##### consistencyManagement

[`searchUserTaskVariablesConsistency`](../type-aliases/searchUserTaskVariablesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`VariableSearchQueryResult`](../type-aliases/VariableSearchQueryResult.md)\>

#### Example

**Search user task variables**

```ts
async function searchUserTaskVariablesExample(userTaskKey: UserTaskKey) {
  const camunda = createCamundaClient();

  const result = await camunda.searchUserTaskVariables(
    { userTaskKey },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const variable of result.items ?? []) {
    console.log(`${variable.name} = ${variable.value}`);
  }
}
```

#### Operation Id

searchUserTaskVariables

#### Tags

User task

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchVariableHistory()

```ts
searchVariableHistory(
   input,
   consistencyManagement,
   options?
): CancelablePromise<VariableHistoryItemSearchQueryResult>;
```

Search variable history

Search for variable history items, which record the changes made to a variable's
value over time. The audit log configuration decides which changes are recorded;
by default, only changes made by users are.

Results are sorted by `variableHistoryItemKey` ascending by default, which lists the
changes of one variable from oldest to newest. Across partitions, the key says nothing
about time: a search that spans partitions, for example by process definition, lists the
changes of one partition after the other.

By default, the endpoint truncates long variable values in the response. For the output
collection of a multi-instance element or an ad-hoc sub-process, the endpoint cuts the
value at the size limit regardless of the `truncateValues` parameter. The truncation
size limit is configurable. *

#### Parameters

##### input

\| [`searchVariableHistoryInput`](../type-aliases/searchVariableHistoryInput.md)
\| `undefined`

##### consistencyManagement

[`searchVariableHistoryConsistency`](../type-aliases/searchVariableHistoryConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`VariableHistoryItemSearchQueryResult`](../type-aliases/VariableHistoryItemSearchQueryResult.md)\>

#### Example

**Search variable history**

```ts
async function searchVariableHistoryExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.searchVariableHistory(
    {
      filter: {
        processInstanceKey,
      },
      page: { limit: 10 },
      truncateValues: true,
    },
    { consistency: { waitUpToMs: 0 } }
  );

  for (const item of result.items ?? []) {
    console.log(`${item.name} changed at ${item.timestamp}: ${item.value}`);
  }
}
```

#### Operation Id

searchVariableHistory

#### Tags

Variable

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchVariables()

```ts
searchVariables(
   input,
   consistencyManagement,
   options?
): CancelablePromise<VariableSearchQueryResult>;
```

Search variables

Search for variables based on given criteria.

This endpoint returns variables that exist directly at the specified scopes - it does not
include variables from parent scopes that would be visible through the scope hierarchy.

Variables can be process-level (scoped to the process instance) or local (scoped to specific
BPMN elements like tasks, subprocesses, etc.).

By default, long variable values in the response are truncated. *

#### Parameters

##### input

\| [`searchVariablesInput`](../type-aliases/searchVariablesInput.md)
\| `undefined`

##### consistencyManagement

[`searchVariablesConsistency`](../type-aliases/searchVariablesConsistency.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`VariableSearchQueryResult`](../type-aliases/VariableSearchQueryResult.md)\>

#### Example

**Search variables**

```ts
async function searchVariablesExample(processInstanceKey: ProcessInstanceKey) {
  const camunda = createCamundaClient();

  const result = await camunda.searchVariables(
    {
      filter: {
        processInstanceKey,
      },
      page: { limit: 10 },
    },
    { consistency: { waitUpToMs: 5000 } }
  );

  for (const variable of result.items ?? []) {
    console.log(`${variable.name} = ${variable.value}`);
  }
}
```

#### Operation Id

searchVariables

#### Tags

Variable

#### Consistency

eventual - this endpoint is backed by data that is eventually consistent with the system state.

---

### searchVariablesAsDto()

```ts
searchVariablesAsDto<TSchema>(schema, options): CancelablePromise<VariableMap<TSchema>>;
```

Search for process variables and bind them to a Zod schema (the DTO).

The schema's keys are the exact variable names to fetch; its shape drives validation. Only
those declared variables are queried (via a `name $in [...]` filter), so memory stays bound
by the DTO shape rather than the total number of variables on the instance. Results are
paged internally until every declared variable is found or the result set is exhausted.

Returns a [VariableMap](VariableMap.md) offering lenient access (`has` / `get`) and a strict
`validate()` that parses the collected values against the schema — returning a fully-typed
object or throwing a `ZodError` when a required variable is missing or malformed.

#### Type Parameters

##### TSchema

`TSchema` _extends_ [`AnyVariableSchema`](../type-aliases/AnyVariableSchema.md)

#### Parameters

##### schema

`TSchema`

A Zod object schema declaring the variables to fetch.

##### options

Query scope. `processInstanceKey` is required; `scopeKey` narrows to a single
element-instance scope, `tenantId` filters by tenant, and `pageSize` tunes the page limit.
`consistency` controls eventual-consistency tolerance for the underlying `searchVariables`
calls: it defaults to `{ waitUpToMs: 0 }` (no waiting), but a non-zero `waitUpToMs` makes the
paging calls poll until the data is consistent, avoiding intermittent missing variables /
`ZodError` on a freshly-updated instance.

###### consistency?

\{
`pollIntervalMs?`: `number`;
`waitUpToMs`: `number`;
\}

###### consistency.pollIntervalMs?

`number`

###### consistency.waitUpToMs

`number`

###### pageSize?

`number`

###### processInstanceKey

[`ProcessInstanceKey`](../type-aliases/ProcessInstanceKey.md)

###### scopeKey?

[`ScopeKey`](../type-aliases/ScopeKey.md)

###### tenantId?

[`TenantId`](../type-aliases/TenantId.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`VariableMap`](VariableMap.md)\<`TSchema`\>\>

#### Throws

when a declared variable is found at more than one
scope and no `scopeKey` was provided to disambiguate.

#### Throws

when a variable's value is not valid JSON.

#### Example

```ts
import { z } from "zod";
const OrderVariables = z.object({
  orderId: z.string(),
  amount: z.number().optional(),
});
const map = await client.searchVariablesAsDto(OrderVariables, {
  processInstanceKey,
});
if (map.has("amount")) console.log(map.get("amount"));
const order = map.validate(); // { orderId: string; amount?: number }
```

---

### stopAllWorkers()

```ts
stopAllWorkers(): void;
```

Stop all registered job workers (best-effort), terminate the shared thread pool and close any Falcon connection.

#### Returns

`void`

---

### suspendBatchOperation()

```ts
suspendBatchOperation(input, options?): CancelablePromise<void>;
```

Suspend Batch operation

Suspends a running batch operation.
This is done asynchronously, the progress can be tracked using the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

###### batchOperationKey

[`BatchOperationKey`](../type-aliases/BatchOperationKey.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Suspend a batch operation**

```ts
async function suspendBatchOperationExample(
  batchOperationKey: BatchOperationKey
) {
  const camunda = createCamundaClient();

  await camunda.suspendBatchOperation({ batchOperationKey });
}
```

#### Operation Id

suspendBatchOperation

#### Tags

Batch operation

---

### suspendProcessDefinitions()

```ts
suspendProcessDefinitions(input, options?): CancelablePromise<ProcessDefinitionSuspensionResult>;
```

Suspend process definitions

Suspends process definitions so that no new process instances can be created from them.
The definition is selected either by `processDefinitionKey`, which identifies exactly one
version, or by `processDefinitionId` with an optional `processDefinitionVersion` and
`tenantId`. Without a version, all versions of the process definition ID are suspended.
Set `includeProcessInstances` to also suspend the running process instances of the affected
versions; the instances are changed by a batch operation, returned as `batchOperationKey`.

-

#### Parameters

##### input

\| [`ProcessDefinitionSuspensionInstructionByKey`](../type-aliases/ProcessDefinitionSuspensionInstructionByKey.md)
\| [`ProcessDefinitionSuspensionInstructionById`](../type-aliases/ProcessDefinitionSuspensionInstructionById.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ProcessDefinitionSuspensionResult`](../type-aliases/ProcessDefinitionSuspensionResult.md)\>

#### Example

**Suspend process definitions**

```ts
async function suspendProcessDefinitionsExample(
  processDefinitionId: ProcessDefinitionId
) {
  const camunda = createCamundaClient();

  const result = await camunda.suspendProcessDefinitions({
    processDefinitionId,
    includeProcessInstances: true,
  });

  if (result.batchOperationKey) {
    console.log(`Batch operation key: ${result.batchOperationKey}`);
  }
}
```

#### Operation Id

suspendProcessDefinitions

#### Tags

Process definition

---

### suspendProcessInstance()

```ts
suspendProcessInstance(input, options?): CancelablePromise<void>;
```

Suspend process instance

Suspends a running process instance, pausing further processing until it is resumed.
Only process instances in the ACTIVE state can be suspended.
A child process instance can be suspended independently of its parent or root process
instance; suspension does not cascade to or from related instances.

-

#### Parameters

##### input

[`suspendProcessInstanceInput`](../type-aliases/suspendProcessInstanceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Suspend a process instance**

```ts
async function suspendProcessInstanceExample(
  processInstanceKey: ProcessInstanceKey
) {
  const camunda = createCamundaClient();

  await camunda.suspendProcessInstance({ processInstanceKey });
}
```

#### Operation Id

suspendProcessInstance

#### Tags

Process instance

---

### suspendProcessInstancesBatchOperation()

```ts
suspendProcessInstancesBatchOperation(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Suspend process instances (batch)

Suspends multiple running process instances.
Only ACTIVE process instances are suspended. The given filter only narrows the batch.
Other `state` operators (`$neq`, `$notIn`, `$exists`, `$like`) are applied as given and are
not validated. Suspension does not cascade, so child instances are suspended independently of their parent
or root instance.
This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

[`ProcessInstanceSuspensionBatchOperationRequest`](../type-aliases/ProcessInstanceSuspensionBatchOperationRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Suspend process instances in batch**

```ts
async function suspendProcessInstancesBatchOperationExample(
  processDefinitionKey: ProcessDefinitionKey
) {
  const camunda = createCamundaClient();

  const result = await camunda.suspendProcessInstancesBatchOperation({
    filter: {
      processDefinitionKey,
    },
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

suspendProcessInstancesBatchOperation

#### Tags

Process instance

---

### syncRuntimeBackupState()

```ts
syncRuntimeBackupState(options?): CancelablePromise<RuntimeBackupState>;
```

Force-write runtime backup state

Force-writes the checkpoint and backup metadata of every partition of the physical
tenant to the backup store, independent of any backup being taken or confirmed, and
returns the updated state.

-

#### Parameters

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RuntimeBackupState`](../type-aliases/RuntimeBackupState.md)\>

#### Example

**Force-write the runtime backup state**

```ts
async function syncRuntimeBackupStateExample() {
  const camunda = createCamundaClient();

  // Force-writes checkpoint and backup metadata of every partition to the backup
  // store, independent of any backup being taken, and returns the updated state.
  const state = await camunda.syncRuntimeBackupState();

  console.log(`Synced ${state.backupStates.length} partition backup states`);
}
```

#### Operation Id

syncRuntimeBackupState

#### Tags

Backup

---

### syncRuntimeBackupStateAsClusterAdmin()

```ts
syncRuntimeBackupStateAsClusterAdmin(input, options?): CancelablePromise<ClusterRuntimeBackupState>;
```

Force-write runtime backup state across physical tenants

Force-writes the checkpoint and backup metadata of every partition of every physical tenant of the cluster, or of the one named by `physicalTenantId`, to that tenant's backup store, independent of any backup being taken or confirmed, and returns the updated state per physical tenant.

The request is all-or-nothing: a physical tenant whose metadata cannot be written fails the whole request, and the writes that already succeeded on other tenants are not undone. The operation is idempotent, so retrying the same call is the correct remedy. Narrow the request with `physicalTenantId` to write the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `POST /v2/backups/runtime/state/sync` to act as a single physical tenant. *

#### Parameters

##### input

[`syncRuntimeBackupStateAsClusterAdminInput`](../type-aliases/syncRuntimeBackupStateAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterRuntimeBackupState`](../type-aliases/ClusterRuntimeBackupState.md)\>

#### Example

**Force-write the runtime backup state (cluster admin)**

```ts
async function syncRuntimeBackupStateAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // Force-writes checkpoint and backup metadata of every partition to the backup
  // store on every targeted physical tenant, independent of any backup being
  // taken, and returns the updated per-tenant state.
  const clusterState = await camunda.syncRuntimeBackupStateAsClusterAdmin({});

  console.log(`Synced ${clusterState.physicalTenants.length} physical tenants`);
}
```

#### Operation Id

syncRuntimeBackupStateAsClusterAdmin

#### Tags

Backup

---

### takeHistoryBackup()

```ts
takeHistoryBackup(input, options?): CancelablePromise<TakeHistoryBackupResponse>;
```

Take a history backup

Triggers a backup of the physical tenant's history, by scheduling a snapshot of every
secondary storage index it owns.

Unlike runtime backups, history backups have no generated-id mode: `backupId` is always
required.

Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

-

#### Parameters

##### input

[`TakeHistoryBackupRequest`](../type-aliases/TakeHistoryBackupRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TakeHistoryBackupResponse`](../type-aliases/TakeHistoryBackupResponse.md)\>

#### Example

**Take a history backup**

```ts
async function takeHistoryBackupExample() {
  const camunda = createCamundaClient();

  // Backups are logically ordered by id, so each successive backup must use a
  // higher id than the previous one.
  const backup = await camunda.takeHistoryBackup({ backupId: 100 });

  console.log(`Scheduled history backup ${backup.backupId}`);
  for (const snapshot of backup.scheduledSnapshots) {
    console.log(`  ${snapshot}`);
  }
}
```

#### Operation Id

takeHistoryBackup

#### Tags

Backup

---

### takeHistoryBackupAsClusterAdmin()

```ts
takeHistoryBackupAsClusterAdmin(input, options?): CancelablePromise<ClusterTakeHistoryBackupResponse>;
```

Take a history backup on one or every physical tenant

Triggers a history backup on every physical tenant of the cluster, or on the one named by `physicalTenantId`. Every targeted tenant uses the same caller-supplied `backupId`, but the backups are independent: they are neither coordinated nor rolled back together.

The request is all-or-nothing: the `backupId` is checked on every targeted tenant before any snapshot is scheduled, so a tenant that already holds this id, or that cannot be reached, fails the whole request and no backup is started anywhere. There is no aggregated cluster-level state in the response.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Only available on clusters whose secondary storage is Elasticsearch or OpenSearch. Use `POST /v2/backups/history` to act as a single physical tenant. *

#### Parameters

##### input

[`takeHistoryBackupAsClusterAdminInput`](../type-aliases/takeHistoryBackupAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterTakeHistoryBackupResponse`](../type-aliases/ClusterTakeHistoryBackupResponse.md)\>

#### Example

**Take a history backup (cluster admin)**

```ts
async function takeHistoryBackupAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // Cluster-admin variant: fans the backup out to every physical tenant of the
  // cluster (or a single one when `physicalTenantId` is given). Requires a
  // separate cluster-admin security chain — Orchestration Cluster user
  // credentials are NOT accepted. Each backup must use a higher id than the last.
  const backup = await camunda.takeHistoryBackupAsClusterAdmin({
    backupId: 100,
  });

  console.log(`Scheduled cluster history backup ${backup.backupId}`);
  for (const tenant of backup.physicalTenants) {
    console.log(
      `  [${tenant.physicalTenantId}] scheduled ${tenant.scheduledSnapshots.length} snapshots`
    );
  }
}
```

#### Operation Id

takeHistoryBackupAsClusterAdmin

#### Tags

Backup

---

### takeRuntimeBackup()

```ts
takeRuntimeBackup(input?, options?): CancelablePromise<TakeRuntimeBackupResponse>;
```

Take a runtime backup

Triggers a backup of runtime data on all partitions of the physical tenant.

The `backupId` must be omitted if continuous backups and/or a backup or checkpoint
schedule is enabled for the physical tenant, as the id is generated automatically.
Otherwise, `backupId` is required. Physical tenants with an Elasticsearch or OpenSearch
secondary storage always require a `backupId`, even with continuous backups enabled.

-

#### Parameters

##### input?

[`TakeRuntimeBackupRequest`](../type-aliases/TakeRuntimeBackupRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TakeRuntimeBackupResponse`](../type-aliases/TakeRuntimeBackupResponse.md)\>

#### Example

**Take a runtime backup**

```ts
async function takeRuntimeBackupExample() {
  const camunda = createCamundaClient();

  // Omit `backupId` when continuous backups or a backup/checkpoint schedule is
  // enabled for the physical tenant — the id is then generated by the cluster.
  // Otherwise `backupId` is required and must be higher than any existing one.
  const backup = await camunda.takeRuntimeBackup({ backupId: 100 });

  console.log(`Scheduled backup ${backup.backupId}`);
}
```

#### Operation Id

takeRuntimeBackup

#### Tags

Backup

---

### takeRuntimeBackupAsClusterAdmin()

```ts
takeRuntimeBackupAsClusterAdmin(input?, options?): CancelablePromise<ClusterTakeRuntimeBackupResponse>;
```

Take a runtime backup on one or every physical tenant

Triggers a runtime backup on every physical tenant of the cluster, or on the one named by `physicalTenantId`. A cluster-wide backup is a set of independent per-tenant backups, not an atomic snapshot of the cluster: they are neither coordinated nor rolled back together, and each tenant stores its own, so the same `backupId` can be used for all of them.

Every targeted physical tenant must be in the same backup-id mode. `backupId` must be omitted when every targeted tenant generates its own ids (because continuous backups and/or a backup or checkpoint schedule is enabled for it), and is required when none of them does. Tenants with an Elasticsearch or OpenSearch secondary storage never generate their own ids, even with continuous backups enabled. A cluster whose targeted tenants mix the two modes is rejected with 400 and has to be driven one tenant at a time through `POST /v2/backups/runtime`. In generated-id mode each tenant generates its own id, so the response reports an id per physical tenant rather than one for the cluster.

The trigger is all-or-error, and never silent about a partial trigger: if any targeted tenant cannot be triggered the response carries an error status, but its body still lists every targeted tenant — which ones were triggered, under which `backupId` to monitor or delete them, and why the others failed. Nothing is rolled back, so the backups that were triggered keep running and have to be deleted explicitly. A request rejected before any tenant was triggered answers with a problem detail instead, and nothing is running.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `POST /v2/backups/runtime` to act as a single physical tenant. *

#### Parameters

##### input?

[`takeRuntimeBackupAsClusterAdminInput`](../type-aliases/takeRuntimeBackupAsClusterAdminInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterTakeRuntimeBackupResponse`](../type-aliases/ClusterTakeRuntimeBackupResponse.md)\>

#### Example

**Take a runtime backup (cluster admin)**

```ts
async function takeRuntimeBackupAsClusterAdminExample() {
  const camunda = createCamundaClient();

  // Cluster-admin variant: triggers a runtime backup on every physical tenant of
  // the cluster (or a single one when `physicalTenantId` is given). Requires the
  // separate cluster-admin security chain — Orchestration Cluster user
  // credentials are NOT accepted. Passing an explicit `backupId` is manual-id
  // mode: every targeted tenant must share that id (omit it for generated-id
  // mode, where each tenant generates its own). Either way the response lists the
  // outcome per physical tenant rather than cluster-wide.
  const backup = await camunda.takeRuntimeBackupAsClusterAdmin({
    backupId: 100,
  });

  for (const tenant of backup.physicalTenants) {
    console.log(
      `[${tenant.physicalTenantId}] ${tenant.outcome} (backupId ${tenant.backupId})`
    );
  }
}
```

#### Operation Id

takeRuntimeBackupAsClusterAdmin

#### Tags

Backup

---

### throwJobError()

```ts
throwJobError(input, options?): CancelablePromise<void>;
```

Throw error for job

Reports a business error (i.e. non-technical) that occurs while processing a job.

-

#### Parameters

##### input

[`throwJobErrorInput`](../type-aliases/throwJobErrorInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Throw a job error**

```ts
async function throwJobErrorExample(jobKey: JobKey) {
  const camunda = createCamundaClient();

  await camunda.throwJobError({
    jobKey,
    errorCode: "PAYMENT_FAILED",
    errorMessage: "Payment provider returned error",
  });
}
```

#### Operation Id

throwJobError

#### Tags

Job

---

### triggerClusterRebalance()

```ts
triggerClusterRebalance(input?, options?): CancelablePromise<ClusterBalanceResponse>;
```

Trigger a cluster-wide leadership rebalance

Transfers leadership of every partition that is not led by its highest-priority replica towards that replica, one partition at a time. Returns as soon as the rebalance has been accepted (poll `GET /cluster/v2/rebalance` to monitor progress).

Each rebalance can specify overrides for the configured rebalance settings (e.g. maximum replication lag to allow). An absent request body means "use the configured settings".

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. *

#### Parameters

##### input?

[`triggerClusterRebalanceInput`](../type-aliases/triggerClusterRebalanceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterBalanceResponse`](../type-aliases/ClusterBalanceResponse.md)\>

#### Example

**Trigger a cluster-wide leadership rebalance**

```ts
async function triggerClusterRebalanceExample() {
  const camunda = createCamundaClient();

  const balance = await camunda.triggerClusterRebalance({
    replicationLagThreshold: 10_000_000,
    maxTransferAttempts: 3,
  });

  console.log(`Cluster balance state: ${balance.state}`);
  if (balance.runningRebalance) {
    console.log(
      `Rebalance started: id=${balance.runningRebalance.rebalanceId}`
    );
  }
}
```

#### Operation Id

triggerClusterRebalance

#### Tags

Cluster

---

### unassignClientFromGroup()

```ts
unassignClientFromGroup(input, options?): CancelablePromise<void>;
```

Unassign a client from a group

Unassigns a client from a group.
The client is removed as a group member, with associated authorizations, roles, and tenant assignments no longer applied.

-

#### Parameters

##### input

[`unassignClientFromGroupInput`](../type-aliases/unassignClientFromGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a client from a group**

```ts
async function unassignClientFromGroupExample(
  groupId: GroupId,
  clientId: ClientId
) {
  const camunda = createCamundaClient();

  await camunda.unassignClientFromGroup({
    groupId,
    clientId,
  });
}
```

#### Operation Id

unassignClientFromGroup

#### Tags

Group

---

### unassignClientFromTenant()

```ts
unassignClientFromTenant(input, options?): CancelablePromise<void>;
```

Unassign a client from a tenant

Unassigns the client from the specified tenant.
The client can no longer access tenant data.

-

#### Parameters

##### input

[`unassignClientFromTenantInput`](../type-aliases/unassignClientFromTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a client from a tenant**

```ts
async function unassignClientFromTenantExample(
  tenantId: TenantId,
  clientId: ClientId
) {
  const camunda = createCamundaClient();

  await camunda.unassignClientFromTenant({
    tenantId,
    clientId,
  });
}
```

#### Operation Id

unassignClientFromTenant

#### Tags

Tenant

---

### unassignGroupFromTenant()

```ts
unassignGroupFromTenant(input, options?): CancelablePromise<void>;
```

Unassign a group from a tenant

Unassigns a group from a specified tenant.
Members of the group (users, clients) will no longer have access to the tenant's data - except they are assigned directly to the tenant.

-

#### Parameters

##### input

[`unassignGroupFromTenantInput`](../type-aliases/unassignGroupFromTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a group from a tenant**

```ts
async function unassignGroupFromTenantExample(
  tenantId: TenantId,
  groupId: GroupId
) {
  const camunda = createCamundaClient();

  await camunda.unassignGroupFromTenant({
    tenantId,
    groupId,
  });
}
```

#### Operation Id

unassignGroupFromTenant

#### Tags

Tenant

---

### unassignMappingRuleFromGroup()

```ts
unassignMappingRuleFromGroup(input, options?): CancelablePromise<void>;
```

Unassign a mapping rule from a group

Unassigns a mapping rule from a group. *

#### Parameters

##### input

[`unassignMappingRuleFromGroupInput`](../type-aliases/unassignMappingRuleFromGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a mapping rule from a group**

```ts
async function unassignMappingRuleFromGroupExample(
  groupId: GroupId,
  mappingRuleId: MappingRuleId
) {
  const camunda = createCamundaClient();

  await camunda.unassignMappingRuleFromGroup({
    groupId,
    mappingRuleId,
  });
}
```

#### Operation Id

unassignMappingRuleFromGroup

#### Tags

Group

---

### unassignMappingRuleFromTenant()

```ts
unassignMappingRuleFromTenant(input, options?): CancelablePromise<void>;
```

Unassign a mapping rule from a tenant

Unassigns a single mapping rule from a specified tenant without deleting the rule. *

#### Parameters

##### input

[`unassignMappingRuleFromTenantInput`](../type-aliases/unassignMappingRuleFromTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a mapping rule from a tenant**

```ts
async function unassignMappingRuleFromTenantExample(
  tenantId: TenantId,
  mappingRuleId: MappingRuleId
) {
  const camunda = createCamundaClient();

  await camunda.unassignMappingRuleFromTenant({
    tenantId,
    mappingRuleId,
  });
}
```

#### Operation Id

unassignMappingRuleFromTenant

#### Tags

Tenant

---

### unassignRoleFromClient()

```ts
unassignRoleFromClient(input, options?): CancelablePromise<void>;
```

Unassign a role from a client

Unassigns the specified role from the client. The client will no longer inherit the authorizations associated with this role. *

#### Parameters

##### input

[`unassignRoleFromClientInput`](../type-aliases/unassignRoleFromClientInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a role from a client**

```ts
async function unassignRoleFromClientExample(
  roleId: RoleId,
  clientId: ClientId
) {
  const camunda = createCamundaClient();

  await camunda.unassignRoleFromClient({
    roleId,
    clientId,
  });
}
```

#### Operation Id

unassignRoleFromClient

#### Tags

Role

---

### unassignRoleFromGroup()

```ts
unassignRoleFromGroup(input, options?): CancelablePromise<void>;
```

Unassign a role from a group

Unassigns the specified role from the group. All group members (user or client) no longer inherit the authorizations associated with this role. *

#### Parameters

##### input

[`unassignRoleFromGroupInput`](../type-aliases/unassignRoleFromGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a role from a group**

```ts
async function unassignRoleFromGroupExample(roleId: RoleId, groupId: GroupId) {
  const camunda = createCamundaClient();

  await camunda.unassignRoleFromGroup({
    roleId,
    groupId,
  });
}
```

#### Operation Id

unassignRoleFromGroup

#### Tags

Role

---

### unassignRoleFromMappingRule()

```ts
unassignRoleFromMappingRule(input, options?): CancelablePromise<void>;
```

Unassign a role from a mapping rule

Unassigns a role from a mapping rule. *

#### Parameters

##### input

[`unassignRoleFromMappingRuleInput`](../type-aliases/unassignRoleFromMappingRuleInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a role from a mapping rule**

```ts
async function unassignRoleFromMappingRuleExample(
  roleId: RoleId,
  mappingRuleId: MappingRuleId
) {
  const camunda = createCamundaClient();

  await camunda.unassignRoleFromMappingRule({
    roleId,
    mappingRuleId,
  });
}
```

#### Operation Id

unassignRoleFromMappingRule

#### Tags

Role

---

### unassignRoleFromTenant()

```ts
unassignRoleFromTenant(input, options?): CancelablePromise<void>;
```

Unassign a role from a tenant

Unassigns a role from a specified tenant.
Users, Clients or Groups, that have the role assigned, will no longer have access to the
tenant's data - unless they are assigned directly to the tenant.

-

#### Parameters

##### input

[`unassignRoleFromTenantInput`](../type-aliases/unassignRoleFromTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a role from a tenant**

```ts
async function unassignRoleFromTenantExample(
  tenantId: TenantId,
  roleId: RoleId
) {
  const camunda = createCamundaClient();

  await camunda.unassignRoleFromTenant({
    tenantId,
    roleId,
  });
}
```

#### Operation Id

unassignRoleFromTenant

#### Tags

Tenant

---

### unassignRoleFromUser()

```ts
unassignRoleFromUser(input, options?): CancelablePromise<void>;
```

Unassign a role from a user

Unassigns a role from a user. The user will no longer inherit the authorizations associated with this role. *

#### Parameters

##### input

[`unassignRoleFromUserInput`](../type-aliases/unassignRoleFromUserInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a role from a user**

```ts
async function unassignRoleFromUserExample(roleId: RoleId, username: Username) {
  const camunda = createCamundaClient();

  await camunda.unassignRoleFromUser({
    roleId,
    username,
  });
}
```

#### Operation Id

unassignRoleFromUser

#### Tags

Role

---

### unassignUserFromGroup()

```ts
unassignUserFromGroup(input, options?): CancelablePromise<void>;
```

Unassign a user from a group

Unassigns a user from a group.
The user is removed as a group member, with associated authorizations, roles, and tenant assignments no longer applied.

-

#### Parameters

##### input

[`unassignUserFromGroupInput`](../type-aliases/unassignUserFromGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a user from a group**

```ts
async function unassignUserFromGroupExample(
  groupId: GroupId,
  username: Username
) {
  const camunda = createCamundaClient();

  await camunda.unassignUserFromGroup({
    groupId,
    username,
  });
}
```

#### Operation Id

unassignUserFromGroup

#### Tags

Group

---

### unassignUserFromTenant()

```ts
unassignUserFromTenant(input, options?): CancelablePromise<void>;
```

Unassign a user from a tenant

Unassigns the user from the specified tenant.
The user can no longer access tenant data.

-

#### Parameters

##### input

[`unassignUserFromTenantInput`](../type-aliases/unassignUserFromTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a user from a tenant**

```ts
async function unassignUserFromTenantExample(
  tenantId: TenantId,
  username: Username
) {
  const camunda = createCamundaClient();

  await camunda.unassignUserFromTenant({
    tenantId,
    username,
  });
}
```

#### Operation Id

unassignUserFromTenant

#### Tags

Tenant

---

### unassignUserTask()

```ts
unassignUserTask(input, options?): CancelablePromise<void>;
```

Unassign user task

Removes the assignee of a task with the given key. Unassignment waits for blocking task listeners on this lifecycle transition. If listener processing is delayed beyond the request timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

-

#### Parameters

##### input

[`unassignUserTaskInput`](../type-aliases/unassignUserTaskInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Unassign a user task**

```ts
async function unassignUserTaskExample(userTaskKey: UserTaskKey) {
  const camunda = createCamundaClient();

  await camunda.unassignUserTask({ userTaskKey });
}
```

#### Operation Id

unassignUserTask

#### Tags

User task

---

### updateAgentInstance()

```ts
updateAgentInstance(input, options?): CancelablePromise<AgentInstanceUpdateResult>;
```

Update agent instance

Updates the status of an agent instance and appends a batch of history items
to its conversation history. Each history item created for this request is
echoed back in the response.

-

#### Parameters

##### input

[`updateAgentInstanceInput`](../type-aliases/updateAgentInstanceInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`AgentInstanceUpdateResult`](../type-aliases/AgentInstanceUpdateResult.md)\>

#### Example

**Update an agent instance**

```ts
async function updateAgentInstanceExample(
  agentInstanceKey: AgentInstanceKey,
  elementInstanceKey: ElementInstanceKey,
  jobKey: JobKey,
  jobLeaseToken: JobLeaseToken
) {
  const camunda = createCamundaClient();

  await camunda.updateAgentInstance({
    agentInstanceKey,
    elementInstanceKey,
    jobKey,
    jobLeaseToken,
    status: "THINKING",
    history: [
      {
        historyItemId: HistoryItemId.assumeExists("assistant-1"),
        loopIteration: 1,
        role: "ASSISTANT",
        content: [{ contentType: "TEXT", text: "How can I help you?" }],
        producedAt: new Date().toISOString(),
        metrics: { inputTokens: 150, outputTokens: 50, durationMs: 820 },
      },
    ],
  });

  console.log(`Updated agent instance: ${agentInstanceKey}`);
}
```

#### Operation Id

updateAgentInstance

#### Tags

Agent instance

---

### updateAuthorization()

```ts
updateAuthorization(input, options?): CancelablePromise<void>;
```

Update authorization

Update the authorization with the given key. *

#### Parameters

##### input

[`updateAuthorizationInput`](../type-aliases/updateAuthorizationInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Update an authorization**

```ts
async function updateAuthorizationExample(authorizationKey: AuthorizationKey) {
  const camunda = createCamundaClient();

  await camunda.updateAuthorization({
    authorizationKey,
    ownerId: "user-123",
    ownerType: "USER",
    resourceId: "order-process",
    resourceType: "PROCESS_DEFINITION",
    permissionTypes: [
      "CREATE_PROCESS_INSTANCE",
      "READ_PROCESS_INSTANCE",
      "DELETE_PROCESS_INSTANCE",
    ],
  });
}
```

#### Operation Id

updateAuthorization

#### Tags

Authorization

---

### updateGlobalClusterVariable()

```ts
updateGlobalClusterVariable(input, options?): CancelablePromise<ClusterVariableResult>;
```

Update a global-scoped cluster variable

Updates the value of an existing global cluster variable.
The variable must exist, otherwise a 404 error is returned.

-

#### Parameters

##### input

[`updateGlobalClusterVariableInput`](../type-aliases/updateGlobalClusterVariableInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterVariableResult`](../type-aliases/ClusterVariableResult.md)\>

#### Example

**Update a global cluster variable**

```ts
async function updateGlobalClusterVariableExample(name: ClusterVariableName) {
  const camunda = createCamundaClient();

  await camunda.updateGlobalClusterVariable({
    name,
    value: { darkMode: false },
  });
}
```

#### Operation Id

updateGlobalClusterVariable

#### Tags

Cluster Variable

---

### updateGlobalTaskListener()

```ts
updateGlobalTaskListener(input, options?): CancelablePromise<GlobalTaskListenerResult>;
```

Update global user task listener

Updates a global user task listener. *

#### Parameters

##### input

[`updateGlobalTaskListenerInput`](../type-aliases/updateGlobalTaskListenerInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GlobalTaskListenerResult`](../type-aliases/GlobalTaskListenerResult.md)\>

#### Example

**Update a global task listener**

```ts
async function updateGlobalTaskListenerExample(id: GlobalListenerId) {
  const camunda = createCamundaClient();

  await camunda.updateGlobalTaskListener({
    id,
    eventTypes: ["completing"],
    type: "updated-audit-listener",
  });
}
```

#### Operation Id

updateGlobalTaskListener

#### Tags

Global listener

---

### updateGroup()

```ts
updateGroup(input, options?): CancelablePromise<GroupUpdateResult>;
```

Update group

Update a group with the given ID. *

#### Parameters

##### input

[`updateGroupInput`](../type-aliases/updateGroupInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`GroupUpdateResult`](../type-aliases/GroupUpdateResult.md)\>

#### Example

**Update a group**

```ts
async function updateGroupExample(groupId: GroupId) {
  const camunda = createCamundaClient();

  await camunda.updateGroup({
    groupId,
    name: "Engineering Team",
  });
}
```

#### Operation Id

updateGroup

#### Tags

Group

---

### updateJob()

```ts
updateJob(input, options?): CancelablePromise<void>;
```

Update job

Update a job with the given key. *

#### Parameters

##### input

[`updateJobInput`](../type-aliases/updateJobInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Update a job**

```ts
async function updateJobExample(jobKey: JobKey) {
  const camunda = createCamundaClient();

  await camunda.updateJob({
    jobKey,
    changeset: { retries: 5, timeout: 60000 },
  });
}
```

#### Operation Id

updateJob

#### Tags

Job

---

### updateJobsBatchOperation()

```ts
updateJobsBatchOperation(input, options?): CancelablePromise<BatchOperationCreatedResult>;
```

Update jobs (batch)

Creates a batch operation to update jobs matching the given filter. At least one changeset field must be non-null. This is done asynchronously; the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

-

#### Parameters

##### input

[`JobBatchUpdateRequest`](../type-aliases/JobBatchUpdateRequest.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`BatchOperationCreatedResult`](../type-aliases/BatchOperationCreatedResult.md)\>

#### Example

**Update jobs in batch**

```ts
async function updateJobsBatchOperationExample() {
  const camunda = createCamundaClient();

  const result = await camunda.updateJobsBatchOperation({
    filter: {
      type: "payment-processing",
      hasFailedWithRetriesLeft: false,
    },
    changeset: {
      retries: 3,
    },
  });

  console.log(`Batch operation key: ${result.batchOperationKey}`);
}
```

#### Operation Id

updateJobsBatchOperation

#### Tags

Job

---

### updateMappingRule()

```ts
updateMappingRule(input, options?): CancelablePromise<MappingRuleCreateUpdateResult>;
```

Update mapping rule

Update a mapping rule.

-

#### Parameters

##### input

[`updateMappingRuleInput`](../type-aliases/updateMappingRuleInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`MappingRuleCreateUpdateResult`](../type-aliases/MappingRuleCreateUpdateResult.md)\>

#### Example

**Update a mapping rule**

```ts
async function updateMappingRuleExample(mappingRuleId: MappingRuleId) {
  const camunda = createCamundaClient();

  await camunda.updateMappingRule({
    mappingRuleId,
    name: "LDAP Group Mapping",
    claimName: "groups",
    claimValue: "engineering-team",
  });
}
```

#### Operation Id

updateMappingRule

#### Tags

Mapping rule

---

### updateRole()

```ts
updateRole(input, options?): CancelablePromise<RoleUpdateResult>;
```

Update role

Update a role with the given ID. *

#### Parameters

##### input

[`updateRoleInput`](../type-aliases/updateRoleInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`RoleUpdateResult`](../type-aliases/RoleUpdateResult.md)\>

#### Example

**Update a role**

```ts
async function updateRoleExample(roleId: RoleId) {
  const camunda = createCamundaClient();

  await camunda.updateRole({
    roleId,
    name: "Process Administrator",
  });
}
```

#### Operation Id

updateRole

#### Tags

Role

---

### updateTenant()

```ts
updateTenant(input, options?): CancelablePromise<TenantUpdateResult>;
```

Update tenant

Updates an existing tenant. *

#### Parameters

##### input

[`updateTenantInput`](../type-aliases/updateTenantInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`TenantUpdateResult`](../type-aliases/TenantUpdateResult.md)\>

#### Example

**Update a tenant**

```ts
async function updateTenantExample(tenantId: TenantId) {
  const camunda = createCamundaClient();

  await camunda.updateTenant({
    tenantId,
    name: "Customer Service Team",
  });
}
```

#### Operation Id

updateTenant

#### Tags

Tenant

---

### updateTenantClusterVariable()

```ts
updateTenantClusterVariable(input, options?): CancelablePromise<ClusterVariableResult>;
```

Update a tenant-scoped cluster variable

Updates the value of an existing tenant-scoped cluster variable.
The variable must exist, otherwise a 404 error is returned.

-

#### Parameters

##### input

[`updateTenantClusterVariableInput`](../type-aliases/updateTenantClusterVariableInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`ClusterVariableResult`](../type-aliases/ClusterVariableResult.md)\>

#### Example

**Update a tenant cluster variable**

```ts
async function updateTenantClusterVariableExample(
  tenantId: TenantId,
  name: ClusterVariableName
) {
  const camunda = createCamundaClient();

  await camunda.updateTenantClusterVariable({
    tenantId,
    name,
    value: { region: "eu-west-1" },
  });
}
```

#### Operation Id

updateTenantClusterVariable

#### Tags

Cluster Variable

---

### updateUser()

```ts
updateUser(input, options?): CancelablePromise<UserUpdateResult>;
```

Update user

Updates a user. *

#### Parameters

##### input

[`updateUserInput`](../type-aliases/updateUserInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<[`UserUpdateResult`](../type-aliases/UserUpdateResult.md)\>

#### Example

**Update a user**

```ts
async function updateUserExample(username: Username) {
  const camunda = createCamundaClient();

  await camunda.updateUser({
    username,
    name: "Alice Jones",
    email: "alice.jones@example.com",
  });
}
```

#### Operation Id

updateUser

#### Tags

User

---

### updateUserTask()

```ts
updateUserTask(input, options?): CancelablePromise<void>;
```

Update user task

Update a user task with the given key. Updates wait for blocking task listeners on this lifecycle transition. If listener processing is delayed beyond the request timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

-

#### Parameters

##### input

[`updateUserTaskInput`](../type-aliases/updateUserTaskInput.md)

##### options?

[`OperationOptions`](../interfaces/OperationOptions.md)

#### Returns

[`CancelablePromise`](../interfaces/CancelablePromise.md)\<`void`\>

#### Example

**Update a user task**

```ts
async function updateUserTaskExample(userTaskKey: UserTaskKey) {
  const camunda = createCamundaClient();

  await camunda.updateUserTask({
    userTaskKey,
    changeset: {
      candidateUsers: ["alice", "bob"],
      dueDate: "2025-12-31T23:59:59Z",
      priority: 80,
    },
  });
}
```

#### Operation Id

updateUserTask

#### Tags

User task

---

### withCorrelation()

```ts
withCorrelation<T>(id, fn): Promise<T>;
```

#### Type Parameters

##### T

`T`

#### Parameters

##### id

`string`

##### fn

() => `T` \| `Promise`\<`T`\>

#### Returns

`Promise`\<`T`\>

#### Inherited from

`CamundaCore.withCorrelation`
