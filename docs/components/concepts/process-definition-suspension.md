---
id: process-definition-suspension
title: "Process definition suspension"
description: "Block new instances of a process definition version, and resume it later."
---

Process definition suspension lets you block the creation of new process instances from a process definition without deleting it. You can suspend a single version or all versions of a process definition, and optionally suspend the running instances at the same time.

Common use cases include:

- Stopping a faulty version from receiving new instances while you deploy a fix.
- Pausing the start of a process during a planned maintenance window of a downstream system.
- Retiring a version gradually while its running instances finish.

Suspension is not a substitute for [resource deletion](./resource-deletion.md). A suspended definition stays deployed and keeps its running instances, unless you choose to suspend them as well.

## Suspend and resume a process definition

Use the REST API to suspend or resume process definitions:

- [Suspend process definitions](/apis-tools/orchestration-cluster-api-rest/specifications/suspend-process-definitions.api.mdx)
- [Resume process definitions](/apis-tools/orchestration-cluster-api-rest/specifications/resume-process-definitions.api.mdx)

Select the definition in one of two ways:

- By `processDefinitionKey`, which identifies exactly one version.
- By `processDefinitionId`, with an optional `processDefinitionVersion` and `tenantId`. Without a version, the request applies to all versions of the process definition ID.

Set `includeProcessInstances` to also suspend or resume the instances of the affected versions. A [batch operation](./batch-operations.md) changes these instances, and the response returns its `batchOperationKey`. For details, see [Include running instances](#include-running-instances).

## Behavior of a suspended definition

A suspended version accepts no new process instances. Running instances of the version continue to run, unless you also suspend them with `includeProcessInstances`.

You can't [migrate](./process-instance-migration.md) a process instance to a suspended version. The migration is rejected. Migrating an instance from a suspended version is still possible.

If the latest version is suspended, creating an instance by process ID without a version uses the latest active version instead. If all versions are suspended, the creation request is rejected.

A version that is being deleted (`DRAINING`) can't be suspended or resumed, and its suspension state doesn't change.

- Selecting it by `processDefinitionKey`, or by `processDefinitionId` and `processDefinitionVersion`, returns `409` while the deployment partition still holds one of its instances, and `404` once the deployment partition has finished its part of the deletion.
- Selecting by `processDefinitionId` alone lists the version with the outcome `DRAINING` until then, and leaves it out afterward.

A version stays in `DRAINING` until its running instances finish. Suspended instances don't finish, so they block the deletion until you resume them.

With `includeProcessInstances` and a selection by `processDefinitionId` alone, the batch operation also suspends or resumes the instances of draining versions, although the version itself keeps its state.

:::warning
The response lists only the versions the deployment partition could resolve. A version the deployment partition has already finished deleting isn't listed, but the batch operation still includes its instances on the partitions that haven't finished deleting it.

If no version can be resolved at all, the request is rejected with `404` and no batch operation is created. To suspend or resume the remaining instances, [suspend or resume the process instances](./process-instance-suspension.md) directly, filtered by `processDefinitionKey`.
:::

### Timer start events

When you suspend or resume a version, its timer start events behave as if they were deleted and re-created. When you suspend the latest version, its timer start event is re-created on the previous active version and starts a fresh cycle. The schedule can therefore shift by up to one interval. Missed occurrences aren't caught up.

### Message start events

A message published while the definition is suspended doesn't start an instance after you resume it, even if its time-to-live (TTL) hasn't expired. This matches deployment: a message published before the start event subscription exists isn't correlated once the subscription opens.

If the message must start an instance, publish it again after you resume the definition.

### Response and consistency

A successful suspend or resume response means that the deployment partition has applied the change. It doesn't mean that every partition has applied it. The command is distributed to the remaining partitions afterward. This matches deployment and [resource deletion](./resource-deletion.md), which also respond before distribution completes.

Until the distributed command is applied on a partition, that partition behaves as if the version is still active:

- It still accepts instance creations for the suspended version. These instances run to completion. Camunda doesn't cancel them when the suspension arrives.
- It can still migrate a process instance to the suspended version. Where the suspension is already applied, the migration is rejected. On a partition that hasn't applied it yet, the migration can succeed. This leaves a running instance on a suspended definition, and resuming the definition doesn't move the instance.

## Include running instances

With `includeProcessInstances`, Camunda starts a batch operation that suspends or resumes the running instances of the affected versions. The behavior of each instance is the same as for [process instance suspension](./process-instance-suspension.md). When you resume, this includes instances that were suspended individually, not only those suspended through the definition.

The batch operation has the following limitations:

- Batch operations select instances from secondary storage. Instances that haven't been exported yet are missed, for example instances created shortly before the request or during the [consistency window](#response-and-consistency).
- If a partition fails while the batch operation is in progress, the definition is suspended but some of its instances aren't. Check the [batch operation status](./batch-operations.md) to find out which instances were not changed.

## Impact on inbound connectors

- **Start event connectors** move to the latest active version once the runtime polls the new state. Until then, webhook calls for the suspended version are rejected with HTTP `412`.
- **Intermediate and boundary connectors** stay active while their instances keep their message subscriptions. With running instances included, the behavior is the same as for process instance suspension. See [Impact on connectors](./process-instance-suspension.md#impact-on-connectors).

## Authorizations

You need the following permissions:

| Action                                       | Resource type        | Permission                                                    |
| :------------------------------------------- | :------------------- | :------------------------------------------------------------ |
| Suspend or resume a process definition       | `PROCESS_DEFINITION` | `SUSPEND_PROCESS_DEFINITION`                                  |
| Also suspend or resume the instances         | `PROCESS_DEFINITION` | `SUSPEND_PROCESS_INSTANCE`                                    |
| Also suspend or resume the instances (batch) | `BATCH`              | `CREATE` or `CREATE_BATCH_OPERATION_SUSPEND_PROCESS_INSTANCE` |

For more information, see [authorizations](./access-control/authorizations.md).

## Limits

Suspending or resuming definitions can fail or affect performance in the following cases:

- **All versions:** Suspending or resuming a large number of versions in one request can hinder other processing, such as deployments, until the operation completes. At >5,000 versions, the request may be rejected with `INVALID_ARGUMENT` because the resulting records exceed the [maximum message size](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#camundaclusternetwork). Nothing changes in this case.
- **Start-event handover:** If suspension or resumption hands start events between two large versions that weren't paired during deployment, the request can fail with >1,000 start events of one type, even though deployment of those versions succeeded. Resuming versions one at a time doesn't avoid this limit.
- **Many suspended versions:** When the newest versions are suspended, Camunda must skip them one at a time when creating an instance by process ID without specifying a version, executing a call activity, ending an instance of a process with a message start event, or rejecting a creation request when all versions are suspended. This can noticeably slow processing once the suspended versions no longer fit in the [process cache](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#camundaprocessing), which is shared across all definitions. Delete versions you no longer need instead of keeping them suspended.
