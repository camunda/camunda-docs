---
title: "Enums"
sidebar_label: "Enums"
mdx:
  format: md
---

# Enums

Enumeration types (124 enums).

## AgentDefinitionSearchQuerySortRequestField

The field to sort by.

| Value                         | Description |
| ----------------------------- | ----------- |
| `AgentDefinitionKey`          |             |
| `AgentType`                   |             |
| `Name`                        |             |
| `ElementId`                   |             |
| `ProcessDefinitionId`         |             |
| `ProcessDefinitionKey`        |             |
| `ProcessDefinitionVersion`    |             |
| `ProcessDefinitionVersionTag` |             |
| `TenantId`                    |             |

## AgentDefinitionTypeEnum

The kind of agent an agent definition describes.

| Value               | Description |
| ------------------- | ----------- |
| `AIAGENTSUBPROCESS` |             |
| `AIAGENTTASK`       |             |
| `EXTERNALAGENT`     |             |

## AgentInstanceHistoryCommitStatusEnum

The commit status of a history item.

COMMITTED: the producing job completed successfully. PENDING: the producing job is still active (in-flight). DISCARDED: the producing job failed; this item was superseded by a later activation.

| Value       | Description |
| ----------- | ----------- |
| `COMMITTED` |             |
| `PENDING`   |             |
| `DISCARDED` |             |

## AgentInstanceHistoryRoleEnum

The role of a history item in the agent conversation.

| Value           | Description |
| --------------- | ----------- |
| `USER`          |             |
| `ASSISTANT`     |             |
| `TOOLRESULT`    |             |
| `CONFIGURATION` |             |

## AgentInstanceHistorySearchQuerySortRequestField

The field to sort by.

| Value            | Description |
| ---------------- | ----------- |
| `ProducedAt`     |             |
| `HistoryItemKey` |             |
| `LoopIteration`  |             |

## AgentInstanceMessageContentTypeEnum

The content type discriminator for a history item content block.

| Value      | Description |
| ---------- | ----------- |
| `TEXT`     |             |
| `DOCUMENT` |             |
| `OBJECT`   |             |

## AgentInstanceSearchQuerySortRequestField

The field to sort by.

| Value                    | Description |
| ------------------------ | ----------- |
| `AgentInstanceKey`       |             |
| `AgentDefinitionKey`     |             |
| `Status`                 |             |
| `ElementId`              |             |
| `ProcessInstanceKey`     |             |
| `RootProcessInstanceKey` |             |
| `ProcessDefinitionKey`   |             |
| `TenantId`               |             |
| `CreationDate`           |             |
| `LastUpdatedDate`        |             |
| `CompletionDate`         |             |

## AgentInstanceStatusEnum

The current status of an agent instance.

| Value           | Description |
| --------------- | ----------- |
| `UNKNOWN`       |             |
| `COMPLETED`     |             |
| `IDLE`          |             |
| `INITIALIZING`  |             |
| `THINKING`      |             |
| `TOOLCALLING`   |             |
| `TOOLDISCOVERY` |             |

## AgentInstanceUpdateStatusEnum

The status values that can be set on an agent instance via an update request.

| Value           | Description |
| --------------- | ----------- |
| `IDLE`          |             |
| `THINKING`      |             |
| `TOOLCALLING`   |             |
| `TOOLDISCOVERY` |             |

## AuditLogActorTypeEnum

The type of actor who performed the operation.

| Value       | Description |
| ----------- | ----------- |
| `ANONYMOUS` |             |
| `CLIENT`    |             |
| `UNKNOWN`   |             |
| `USER`      |             |

## AuditLogCategoryEnum

The category of the audit log operation.

| Value               | Description |
| ------------------- | ----------- |
| `ADMIN`             |             |
| `DEPLOYEDRESOURCES` |             |
| `USERTASKS`         |             |

## AuditLogEntityTypeEnum

The type of entity affected by the operation.

| Value             | Description |
| ----------------- | ----------- |
| `AUTHORIZATION`   |             |
| `BATCH`           |             |
| `DECISION`        |             |
| `GROUP`           |             |
| `INCIDENT`        |             |
| `JOB`             |             |
| `MAPPINGRULE`     |             |
| `PROCESSINSTANCE` |             |
| `RESOURCE`        |             |
| `ROLE`            |             |
| `TENANT`          |             |
| `USER`            |             |
| `USERTASK`        |             |
| `VARIABLE`        |             |
| `CLIENT`          |             |
| `PROBE`           |             |

## AuditLogOperationTypeEnum

The type of operation performed.

| Value      | Description |
| ---------- | ----------- |
| `ASSIGN`   |             |
| `CANCEL`   |             |
| `COMPLETE` |             |
| `CREATE`   |             |
| `DELETE`   |             |
| `EVALUATE` |             |
| `MIGRATE`  |             |
| `MODIFY`   |             |
| `RESOLVE`  |             |
| `RESUME`   |             |
| `SUSPEND`  |             |
| `UNASSIGN` |             |
| `UNKNOWN`  |             |
| `UPDATE`   |             |

## AuditLogResultEnum

The result status of the operation.

| Value     | Description |
| --------- | ----------- |
| `FAIL`    |             |
| `SUCCESS` |             |

## AuditLogSearchQuerySortRequestField

The field to sort by.

| Value                     | Description |
| ------------------------- | ----------- |
| `ActorId`                 |             |
| `ActorType`               |             |
| `AuditLogKey`             |             |
| `BatchOperationKey`       |             |
| `BatchOperationType`      |             |
| `Category`                |             |
| `DecisionDefinitionId`    |             |
| `DecisionDefinitionKey`   |             |
| `DecisionEvaluationKey`   |             |
| `DecisionRequirementsId`  |             |
| `DecisionRequirementsKey` |             |
| `ElementInstanceKey`      |             |
| `EntityKey`               |             |
| `EntityType`              |             |
| `JobKey`                  |             |
| `OperationType`           |             |
| `ProcessDefinitionId`     |             |
| `ProcessDefinitionKey`    |             |
| `ProcessInstanceKey`      |             |
| `InboundChannelType`      |             |
| `InboundChannelToolName`  |             |
| `Result`                  |             |
| `TenantId`                |             |
| `Timestamp`               |             |
| `UserTaskKey`             |             |

## AuthorizationSearchQuerySortRequestField

The field to sort by.

| Value                  | Description |
| ---------------------- | ----------- |
| `OwnerId`              |             |
| `OwnerType`            |             |
| `ResourceId`           |             |
| `ResourcePropertyName` |             |
| `ResourceType`         |             |

## BackupType

The type of the backup.

| Value             | Description |
| ----------------- | ----------- |
| `MANUALBACKUP`    |             |
| `SCHEDULEDBACKUP` |             |

## BatchOperationErrorType

The type of the error that occurred during the batch operation.

| Value                      | Description |
| -------------------------- | ----------- |
| `QUERYFAILED`              |             |
| `RESULTBUFFERSIZEEXCEEDED` |             |

## BatchOperationItemResponseState

State of the item.

| Value       | Description |
| ----------- | ----------- |
| `ACTIVE`    |             |
| `COMPLETED` |             |
| `SKIPPED`   |             |
| `CANCELED`  |             |
| `FAILED`    |             |

## BatchOperationItemSearchQuerySortRequestField

The field to sort by.

| Value                | Description |
| -------------------- | ----------- |
| `BatchOperationKey`  |             |
| `ItemKey`            |             |
| `ProcessInstanceKey` |             |
| `ProcessedDate`      |             |
| `State`              |             |

## BatchOperationItemStateEnum

The batch operation item state.

| Value       | Description |
| ----------- | ----------- |
| `ACTIVE`    |             |
| `COMPLETED` |             |
| `CANCELED`  |             |
| `FAILED`    |             |

## BatchOperationSearchQuerySortRequestField

The field to sort by.

| Value               | Description |
| ------------------- | ----------- |
| `BatchOperationKey` |             |
| `OperationType`     |             |
| `State`             |             |
| `StartDate`         |             |
| `EndDate`           |             |
| `ActorType`         |             |
| `ActorId`           |             |

## BatchOperationStateEnum

The batch operation state.

| Value                | Description |
| -------------------- | ----------- |
| `ACTIVE`             |             |
| `CANCELED`           |             |
| `COMPLETED`          |             |
| `CREATED`            |             |
| `FAILED`             |             |
| `PARTIALLYCOMPLETED` |             |
| `SUSPENDED`          |             |

## BatchOperationTypeEnum

The type of the batch operation.

| Value                      | Description |
| -------------------------- | ----------- |
| `ADDVARIABLE`              |             |
| `CANCELPROCESSINSTANCE`    |             |
| `DELETEDECISIONDEFINITION` |             |
| `DELETEDECISIONINSTANCE`   |             |
| `DELETEPROCESSDEFINITION`  |             |
| `DELETEPROCESSINSTANCE`    |             |
| `MIGRATEPROCESSINSTANCE`   |             |
| `MODIFYPROCESSINSTANCE`    |             |
| `RESOLVEINCIDENT`          |             |
| `RESUMEPROCESSINSTANCE`    |             |
| `SUSPENDPROCESSINSTANCE`   |             |
| `UPDATEJOB`                |             |
| `UPDATEVARIABLE`           |             |

## CamundaAuthErrorCode

Auth error codes matching the JS SDK.

| Value                     | Description |
| ------------------------- | ----------- |
| `TokenFetchFailed`        |             |
| `TokenParseFailed`        |             |
| `TokenExpired`            |             |
| `OAuthConfigMissing`      |             |
| `BasicCredentialsMissing` |             |

## CaseSearchQuerySortRequestField

The field to sort by.

| Value                 | Description |
| --------------------- | ----------- |
| `CaseKey`             |             |
| `ProcessInstanceKey`  |             |
| `ProcessDefinitionId` |             |
| `TenantId`            |             |
| `BusinessId`          |             |
| `Title`               |             |
| `State`               |             |

## CaseStageStateEnum

The state of a case stage.

| Value        | Description |
| ------------ | ----------- |
| `NOTSTARTED` |             |
| `ACTIVE`     |             |
| `COMPLETED`  |             |
| `TERMINATED` |             |

## CaseStateEnum

The state of a case.

| Value        | Description |
| ------------ | ----------- |
| `ACTIVE`     |             |
| `SUSPENDED`  |             |
| `COMPLETED`  |             |
| `TERMINATED` |             |

## CheckpointType

The type of the checkpoint.

| Value             | Description |
| ----------------- | ----------- |
| `MARKER`          |             |
| `SCHEDULEDBACKUP` |             |
| `MANUALBACKUP`    |             |

## CloudStage

The cloud deployment stage.

| Value  | Description |
| ------ | ----------- |
| `Dev`  |             |
| `Int`  |             |
| `Prod` |             |

## ClusterBalanceResponseState

The cluster's aggregate balance state as of the time of the request.

| Value        | Description |
| ------------ | ----------- |
| `BALANCED`   |             |
| `BALANCING`  |             |
| `UNBALANCED` |             |

## ClusterCompletedRebalanceResult

How the rebalance ended.

| Value       | Description |
| ----------- | ----------- |
| `COMPLETED` |             |
| `CANCELLED` |             |
| `FAILED`    |             |

## ClusterHistoryBackupTenantState

What a physical tenant reports for a history backup id: the per-tenant `HistoryBackupStateCode` extended with `NOT_FOUND` for a tenant that was read and does not hold the backup. `NOT_FOUND` is a successful observation, not a failure — a backup that only some physical tenants hold is a supported outcome. There is no state for a tenant that could not be read at all, because such a tenant fails the whole request.

| Value          | Description |
| -------------- | ----------- |
| `INPROGRESS`   |             |
| `COMPLETED`    |             |
| `FAILED`       |             |
| `INCOMPLETE`   |             |
| `INCOMPATIBLE` |             |
| `NOTFOUND`     |             |

## ClusterRebalanceOperationPartitionProgress

Where this rebalance has reached for the partition.

| Value          | Description |
| -------------- | ----------- |
| `PENDING`      |             |
| `TRANSFERRING` |             |
| `COMPLETED`    |             |

## ClusterRebalanceOperationPartitionResult

The terminal outcome, present only when progress is COMPLETED.

| Value                           | Description |
| ------------------------------- | ----------- |
| `TRANSFERRED`                   |             |
| `ALREADYLEADER`                 |             |
| `NOTMEMBER`                     |             |
| `NOTREPLICATING`                |             |
| `UNREACHABLE`                   |             |
| `NOTCOORDINATOR`                |             |
| `STALECONFIGURATION`            |             |
| `TRANSFERINPROGRESS`            |             |
| `LAGTOOHIGH`                    |             |
| `LEADERINITIALIZING`            |             |
| `CONFIGURATIONCHANGEINPROGRESS` |             |
| `PAUSEFAILED`                   |             |
| `REPLICATIONTIMEDOUT`           |             |
| `TIMEOUTNOWEXHAUSTED`           |             |
| `LEADERCHANGED`                 |             |
| `NOLEADER`                      |             |
| `NORESPONSE`                    |             |
| `CANCELLED`                     |             |
| `PHYSICALTENANTDISABLED`        |             |
| `PHYSICALTENANTRECOVERING`      |             |

## ClusterRebalancePartitionState

Whether this partition is being actively transferred, unbalanced, or balanced.

| Value          | Description |
| -------------- | ----------- |
| `TRANSFERRING` |             |
| `UNBALANCED`   |             |
| `BALANCED`     |             |

## ClusterRuntimeBackupTakeOutcome

What a physical tenant did with the trigger. `TRIGGERED` says the backup is running, not that it completed — poll `GET /cluster/v2/backups/runtime/{backupId}` for that. A `FAILED` tenant is running no backup for this request and needs no cleanup. `UNKNOWN` means the broker may or may not have accepted the request — the connection was cut mid-flight, or the gateway timed out waiting — so that tenant's backups have to be checked before retrying; it is reported separately from `FAILED` precisely because calling it failed would claim nothing is running there. Tenants that were triggered are never rolled back.

| Value       | Description |
| ----------- | ----------- |
| `TRIGGERED` |             |
| `FAILED`    |             |
| `UNKNOWN`   |             |

## ClusterStatusResponseStatus

`HEALTHY` when every physical tenant is healthy, `DOWN` when no physical tenant can process work, `DEGRADED` in every other case.

| Value      | Description |
| ---------- | ----------- |
| `HEALTHY`  |             |
| `DEGRADED` |             |
| `DOWN`     |             |

## ClusterUpgradeStatusResponseStatus

`MIGRATED` once every known upgrade-readiness condition is met for every known physical tenant; `MIGRATION_IN_PROGRESS` when at least one is confirmed not yet migrated; `UNKNOWN` otherwise.

| Value                 | Description |
| --------------------- | ----------- |
| `MIGRATED`            |             |
| `MIGRATIONINPROGRESS` |             |
| `UNKNOWN`             |             |

## ClusterVariableKindEnum

The kind of a cluster variable. JSON is the default. SECRET_REFERENCE allows the value to contain camunda.secrets.X references that are resolved at job activation time.

| Value             | Description |
| ----------------- | ----------- |
| `JSON`            |             |
| `SECRETREFERENCE` |             |

## ClusterVariableScopeEnum

The scope of a cluster variable.

| Value    | Description |
| -------- | ----------- |
| `GLOBAL` |             |
| `TENANT` |             |

## ClusterVariableSearchQuerySortRequestField

The field to sort by.

| Value      | Description |
| ---------- | ----------- |
| `Name`     |             |
| `Value`    |             |
| `TenantId` |             |
| `Scope`    |             |

## CorrelatedMessageSubscriptionSearchQuerySortRequestField

The field to sort by.

| Value                  | Description |
| ---------------------- | ----------- |
| `BusinessId`           |             |
| `CorrelationKey`       |             |
| `CorrelationTime`      |             |
| `ElementId`            |             |
| `ElementInstanceKey`   |             |
| `MessageKey`           |             |
| `MessageName`          |             |
| `PartitionId`          |             |
| `ProcessDefinitionId`  |             |
| `ProcessDefinitionKey` |             |
| `ProcessInstanceKey`   |             |
| `SubscriptionKey`      |             |
| `TenantId`             |             |

## DecisionDefinitionSearchQuerySortRequestField

The field to sort by.

| Value                         | Description |
| ----------------------------- | ----------- |
| `DecisionDefinitionKey`       |             |
| `DecisionDefinitionId`        |             |
| `Name`                        |             |
| `Version`                     |             |
| `DecisionRequirementsId`      |             |
| `DecisionRequirementsKey`     |             |
| `DecisionRequirementsName`    |             |
| `DecisionRequirementsVersion` |             |
| `TenantId`                    |             |

## DecisionDefinitionTypeEnum

The type of the decision. UNSPECIFIED is deprecated and should not be used anymore, for removal in 8.10

| Value               | Description |
| ------------------- | ----------- |
| `DECISIONTABLE`     |             |
| `LITERALEXPRESSION` |             |
| `UNSPECIFIED`       |             |
| `UNKNOWN`           |             |

## DecisionInstanceSearchQuerySortRequestField

The field to sort by.

| Value                           | Description |
| ------------------------------- | ----------- |
| `BusinessId`                    |             |
| `DecisionDefinitionId`          |             |
| `DecisionDefinitionKey`         |             |
| `DecisionDefinitionName`        |             |
| `DecisionDefinitionType`        |             |
| `DecisionDefinitionVersion`     |             |
| `DecisionEvaluationInstanceKey` |             |
| `DecisionEvaluationKey`         |             |
| `ElementInstanceKey`            |             |
| `EvaluationDate`                |             |
| `EvaluationFailure`             |             |
| `ProcessDefinitionKey`          |             |
| `ProcessInstanceKey`            |             |
| `RootDecisionDefinitionKey`     |             |
| `State`                         |             |
| `TenantId`                      |             |

## DecisionInstanceStateEnum

The state of the decision instance. UNSPECIFIED and UNKNOWN are deprecated and should not be used anymore, for removal in 8.10

| Value         | Description |
| ------------- | ----------- |
| `EVALUATED`   |             |
| `FAILED`      |             |
| `UNSPECIFIED` |             |
| `UNKNOWN`     |             |

## DecisionRequirementsSearchQuerySortRequestField

The field to sort by.

| Value                      | Description |
| -------------------------- | ----------- |
| `DecisionRequirementsKey`  |             |
| `DecisionRequirementsName` |             |
| `Version`                  |             |
| `DecisionRequirementsId`   |             |
| `TenantId`                 |             |

## DocumentReferenceCamundaDocumentType

Document discriminator. Always set to "camunda".

| Value     | Description |
| --------- | ----------- |
| `Camunda` |             |

## ElementInstanceFilterFieldsType

Type of element as defined set of values. `SEQUENCE_FLOW` is deprecated and is never returned, because sequence flows are not element instances. Use `GET /v2/process-instances/{processInstanceKey}/sequence-flows` to get sequence flows.

| Value                          | Description |
| ------------------------------ | ----------- |
| `UNSPECIFIED`                  |             |
| `PROCESS`                      |             |
| `SUBPROCESS`                   |             |
| `EVENTSUBPROCESS`              |             |
| `ADHOCSUBPROCESS`              |             |
| `ADHOCSUBPROCESSINNERINSTANCE` |             |
| `STARTEVENT`                   |             |
| `INTERMEDIATECATCHEVENT`       |             |
| `INTERMEDIATETHROWEVENT`       |             |
| `BOUNDARYEVENT`                |             |
| `ENDEVENT`                     |             |
| `SERVICETASK`                  |             |
| `RECEIVETASK`                  |             |
| `USERTASK`                     |             |
| `MANUALTASK`                   |             |
| `TASK`                         |             |
| `EXCLUSIVEGATEWAY`             |             |
| `INCLUSIVEGATEWAY`             |             |
| `PARALLELGATEWAY`              |             |
| `EVENTBASEDGATEWAY`            |             |
| `SEQUENCEFLOW`                 |             |
| `MULTIINSTANCEBODY`            |             |
| `CALLACTIVITY`                 |             |
| `BUSINESSRULETASK`             |             |
| `SCRIPTTASK`                   |             |
| `SENDTASK`                     |             |
| `UNKNOWN`                      |             |

## ElementInstanceFilterType

Type of element as defined set of values. `SEQUENCE_FLOW` is deprecated and is never returned, because sequence flows are not element instances. Use `GET /v2/process-instances/{processInstanceKey}/sequence-flows` to get sequence flows.

| Value                          | Description |
| ------------------------------ | ----------- |
| `UNSPECIFIED`                  |             |
| `PROCESS`                      |             |
| `SUBPROCESS`                   |             |
| `EVENTSUBPROCESS`              |             |
| `ADHOCSUBPROCESS`              |             |
| `ADHOCSUBPROCESSINNERINSTANCE` |             |
| `STARTEVENT`                   |             |
| `INTERMEDIATECATCHEVENT`       |             |
| `INTERMEDIATETHROWEVENT`       |             |
| `BOUNDARYEVENT`                |             |
| `ENDEVENT`                     |             |
| `SERVICETASK`                  |             |
| `RECEIVETASK`                  |             |
| `USERTASK`                     |             |
| `MANUALTASK`                   |             |
| `TASK`                         |             |
| `EXCLUSIVEGATEWAY`             |             |
| `INCLUSIVEGATEWAY`             |             |
| `PARALLELGATEWAY`              |             |
| `EVENTBASEDGATEWAY`            |             |
| `SEQUENCEFLOW`                 |             |
| `MULTIINSTANCEBODY`            |             |
| `CALLACTIVITY`                 |             |
| `BUSINESSRULETASK`             |             |
| `SCRIPTTASK`                   |             |
| `SENDTASK`                     |             |
| `UNKNOWN`                      |             |

## ElementInstanceResultType

Type of element as defined set of values. `SEQUENCE_FLOW` is deprecated and is never returned, because sequence flows are not element instances. Use `GET /v2/process-instances/{processInstanceKey}/sequence-flows` to get sequence flows.

| Value                          | Description |
| ------------------------------ | ----------- |
| `UNSPECIFIED`                  |             |
| `PROCESS`                      |             |
| `SUBPROCESS`                   |             |
| `EVENTSUBPROCESS`              |             |
| `ADHOCSUBPROCESS`              |             |
| `ADHOCSUBPROCESSINNERINSTANCE` |             |
| `STARTEVENT`                   |             |
| `INTERMEDIATECATCHEVENT`       |             |
| `INTERMEDIATETHROWEVENT`       |             |
| `BOUNDARYEVENT`                |             |
| `ENDEVENT`                     |             |
| `SERVICETASK`                  |             |
| `RECEIVETASK`                  |             |
| `USERTASK`                     |             |
| `MANUALTASK`                   |             |
| `TASK`                         |             |
| `EXCLUSIVEGATEWAY`             |             |
| `INCLUSIVEGATEWAY`             |             |
| `PARALLELGATEWAY`              |             |
| `EVENTBASEDGATEWAY`            |             |
| `SEQUENCEFLOW`                 |             |
| `MULTIINSTANCEBODY`            |             |
| `CALLACTIVITY`                 |             |
| `BUSINESSRULETASK`             |             |
| `SCRIPTTASK`                   |             |
| `SENDTASK`                     |             |
| `UNKNOWN`                      |             |

## ElementInstanceSearchQuerySortRequestField

The field to sort by.

| Value                  | Description |
| ---------------------- | ----------- |
| `ElementInstanceKey`   |             |
| `ProcessInstanceKey`   |             |
| `ProcessDefinitionKey` |             |
| `ProcessDefinitionId`  |             |
| `StartDate`            |             |
| `EndDate`              |             |
| `ElementId`            |             |
| `ElementName`          |             |
| `Type`                 |             |
| `State`                |             |
| `IncidentKey`          |             |
| `TenantId`             |             |

## ElementInstanceStateEnum

Element states

| Value        | Description |
| ------------ | ----------- |
| `ACTIVE`     |             |
| `COMPLETED`  |             |
| `TERMINATED` |             |

## ElementInstanceWaitStateQuerySortRequestField

The field to sort by.

| Value                    | Description |
| ------------------------ | ----------- |
| `ElementInstanceKey`     |             |
| `ProcessInstanceKey`     |             |
| `RootProcessInstanceKey` |             |
| `ElementId`              |             |
| `StartDate`              |             |

## ExportingStatusCode

The exporting status of a physical tenant, aggregated over every replica of every one of its partitions:

- `EXPORTING`: all replicas are exporting and committing their position.
- `PAUSED`: all replicas are paused, nothing is being exported.
- `SOFT_PAUSED`: all replicas keep exporting but do not commit their position.
- `MIXED`: replicas report different phases, so the tenant is in no single phase.

| Value        | Description |
| ------------ | ----------- |
| `EXPORTING`  |             |
| `PAUSED`     |             |
| `SOFTPAUSED` |             |
| `MIXED`      |             |

## GlobalListenerSourceEnum

How the global listener was defined.

| Value           | Description |
| --------------- | ----------- |
| `CONFIGURATION` |             |
| `API`           |             |

## GlobalTaskListenerEventTypeEnum

The event type that triggers the user task listener.

| Value        | Description |
| ------------ | ----------- |
| `All`        |             |
| `Creating`   |             |
| `Assigning`  |             |
| `Updating`   |             |
| `Completing` |             |
| `Canceling`  |             |

## GlobalTaskListenerSearchQuerySortRequestField

The field to sort by.

| Value            | Description |
| ---------------- | ----------- |
| `Id`             |             |
| `Type`           |             |
| `AfterNonGlobal` |             |
| `Priority`       |             |
| `Source`         |             |

## GroupClientSearchQuerySortRequestField

The field to sort by.

| Value      | Description |
| ---------- | ----------- |
| `ClientId` |             |

## GroupSearchQuerySortRequestField

The field to sort by.

| Value     | Description |
| --------- | ----------- |
| `Name`    |             |
| `GroupId` |             |

## GroupUserSearchQuerySortRequestField

The field to sort by.

| Value      | Description |
| ---------- | ----------- |
| `Username` |             |

## HistoryBackupStateCode

The aggregated state of a history backup, computed from the state of each of its snapshots.

| Value          | Description |
| -------------- | ----------- |
| `INPROGRESS`   |             |
| `COMPLETED`    |             |
| `FAILED`       |             |
| `INCOMPLETE`   |             |
| `INCOMPATIBLE` |             |

## IncidentErrorTypeEnum

Incident error type with a defined set of values.

| Value                        | Description |
| ---------------------------- | ----------- |
| `ADHOCSUBPROCESSNORETRIES`   |             |
| `CALLEDDECISIONERROR`        |             |
| `CALLEDELEMENTERROR`         |             |
| `CONDITIONERROR`             |             |
| `DECISIONEVALUATIONERROR`    |             |
| `EXECUTIONLISTENERNORETRIES` |             |
| `EXTRACTVALUEERROR`          |             |
| `FORMNOTFOUND`               |             |
| `IOMAPPINGERROR`             |             |
| `JOBNORETRIES`               |             |
| `MESSAGESIZEEXCEEDED`        |             |
| `RESOURCENOTFOUND`           |             |
| `SECRETRESOLUTIONERROR`      |             |
| `TASKLISTENERNORETRIES`      |             |
| `UNHANDLEDERROREVENT`        |             |
| `UNKNOWN`                    |             |
| `UNSPECIFIED`                |             |

## IncidentProcessInstanceStatisticsByDefinitionQuerySortRequestField

The aggregated field by which the process instance statistics are sorted.

| Value                           | Description |
| ------------------------------- | ----------- |
| `ActiveInstancesWithErrorCount` |             |
| `ProcessDefinitionKey`          |             |
| `TenantId`                      |             |

## IncidentProcessInstanceStatisticsByErrorQuerySortRequestField

The field to sort the incident error statistics by.

| Value                           | Description |
| ------------------------------- | ----------- |
| `ErrorMessage`                  |             |
| `ActiveInstancesWithErrorCount` |             |

## IncidentSearchQuerySortRequestField

The field to sort by.

| Value                  | Description |
| ---------------------- | ----------- |
| `IncidentKey`          |             |
| `ProcessDefinitionKey` |             |
| `ProcessDefinitionId`  |             |
| `ProcessInstanceKey`   |             |
| `ErrorType`            |             |
| `ElementId`            |             |
| `ElementInstanceKey`   |             |
| `CreationTime`         |             |
| `State`                |             |
| `JobKey`               |             |
| `TenantId`             |             |

## IncidentStateEnum

Incident states with a defined set of values.

| Value      | Description |
| ---------- | ----------- |
| `ACTIVE`   |             |
| `MIGRATED` |             |
| `PENDING`  |             |
| `RESOLVED` |             |
| `UNKNOWN`  |             |

## JobKindEnum

The job kind.

| Value               | Description |
| ------------------- | ----------- |
| `BPMNELEMENT`       |             |
| `EXECUTIONLISTENER` |             |
| `TASKLISTENER`      |             |
| `ADHOCSUBPROCESS`   |             |
| `CALLACTIVITYSTUB`  |             |

## JobListenerEventTypeEnum

The listener event type of the job.

| Value         | Description |
| ------------- | ----------- |
| `ASSIGNING`   |             |
| `BEFOREALL`   |             |
| `CANCEL`      |             |
| `CANCELING`   |             |
| `COMPLETING`  |             |
| `CREATING`    |             |
| `END`         |             |
| `START`       |             |
| `UNSPECIFIED` |             |
| `UPDATING`    |             |

## JobSearchQuerySortRequestField

The field to sort by.

| Value                      | Description |
| -------------------------- | ----------- |
| `CreationTime`             |             |
| `Deadline`                 |             |
| `DeniedReason`             |             |
| `ElementId`                |             |
| `ElementInstanceKey`       |             |
| `EndTime`                  |             |
| `ErrorCode`                |             |
| `ErrorMessage`             |             |
| `HasFailedWithRetriesLeft` |             |
| `IsDenied`                 |             |
| `JobKey`                   |             |
| `Kind`                     |             |
| `ListenerEventType`        |             |
| `Priority`                 |             |
| `ProcessDefinitionId`      |             |
| `ProcessDefinitionKey`     |             |
| `ProcessInstanceKey`       |             |
| `Retries`                  |             |
| `State`                    |             |
| `TenantId`                 |             |
| `Type`                     |             |
| `Worker`                   |             |

## JobStateEnum

The state of the job.

| Value             | Description |
| ----------------- | ----------- |
| `CANCELED`        |             |
| `COMPLETED`       |             |
| `CREATED`         |             |
| `ERRORTHROWN`     |             |
| `FAILED`          |             |
| `MIGRATED`        |             |
| `PRIORITYUPDATED` |             |
| `RETRIESUPDATED`  |             |
| `TIMEOUTUPDATED`  |             |
| `TIMEDOUT`        |             |

## MappingRuleSearchQuerySortRequestField

The field to sort by.

| Value           | Description |
| --------------- | ----------- |
| `MappingRuleId` |             |
| `ClaimName`     |             |
| `ClaimValue`    |             |
| `Name`          |             |

## MessageSubscriptionSearchQuerySortRequestField

The field to sort by.

| Value                      | Description |
| -------------------------- | ----------- |
| `BusinessId`               |             |
| `MessageSubscriptionKey`   |             |
| `ProcessDefinitionId`      |             |
| `ProcessDefinitionName`    |             |
| `ProcessDefinitionVersion` |             |
| `ProcessInstanceKey`       |             |
| `ElementId`                |             |
| `ElementInstanceKey`       |             |
| `MessageSubscriptionState` |             |
| `MessageSubscriptionType`  |             |
| `LastUpdatedDate`          |             |
| `MessageName`              |             |
| `CorrelationKey`           |             |
| `TenantId`                 |             |
| `ToolName`                 |             |
| `InboundConnectorType`     |             |

## MessageSubscriptionStateEnum

The state of message subscription.

**Note for `START_EVENT` subscriptions:** The `CORRELATED` and `MIGRATED` states are not tracked for these subscriptions. To query correlation history for process start events, use the `/correlated-message-subscriptions/search` endpoint.

| Value        | Description |
| ------------ | ----------- |
| `CORRELATED` |             |
| `CREATED`    |             |
| `DELETED`    |             |
| `MIGRATED`   |             |

## MessageSubscriptionTypeEnum

The type of message subscription.

`START_EVENT` is definition-scoped (process start events). Always has a value; only captured from Camunda 8.10 onwards. `PROCESS_EVENT` is instance-scoped (intermediate catch events). Pre-8.10 entries have no value stored; the API returns `PROCESS_EVENT` as a default for those entries.

| Value          | Description |
| -------------- | ----------- |
| `STARTEVENT`   |             |
| `PROCESSEVENT` |             |

## Mode

The operating mode of a cluster's partitions.

| Value        | Description |
| ------------ | ----------- |
| `PROCESSING` |             |
| `RECOVERING` |             |

## OwnerTypeEnum

The type of the owner of permissions.

| Value         | Description |
| ------------- | ----------- |
| `USER`        |             |
| `CLIENT`      |             |
| `ROLE`        |             |
| `GROUP`       |             |
| `MAPPINGRULE` |             |
| `UNSPECIFIED` |             |

## PartitionHealth

Describes the current health of the partition.

| Value       | Description |
| ----------- | ----------- |
| `Healthy`   |             |
| `Unhealthy` |             |
| `Dead`      |             |

## PartitionRole

Describes the Raft role of the broker for a given partition.

| Value      | Description |
| ---------- | ----------- |
| `Leader`   |             |
| `Follower` |             |
| `Inactive` |             |

## PartitionState

Describes the current operational state of the partition within the cluster configuration.

| Value        | Description |
| ------------ | ----------- |
| `Unknown`    |             |
| `Joining`    |             |
| `Active`     |             |
| `Leaving`    |             |
| `Recovering` |             |
| `Learner`    |             |

## PermissionTypeEnum

Specifies the type of permissions.

| Value                                          | Description |
| ---------------------------------------------- | ----------- |
| `ACCESS`                                       |             |
| `ANSWER`                                       |             |
| `CANCELPROCESSINSTANCE`                        |             |
| `CLAIM`                                        |             |
| `CLAIMUSERTASK`                                |             |
| `COMPLETE`                                     |             |
| `COMPLETEUSERTASK`                             |             |
| `CREATE`                                       |             |
| `CREATEBATCHOPERATIONCANCELPROCESSINSTANCE`    |             |
| `CREATEBATCHOPERATIONDELETEDECISIONDEFINITION` |             |
| `CREATEBATCHOPERATIONDELETEDECISIONINSTANCE`   |             |
| `CREATEBATCHOPERATIONDELETEPROCESSDEFINITION`  |             |
| `CREATEBATCHOPERATIONDELETEPROCESSINSTANCE`    |             |
| `CREATEBATCHOPERATIONMIGRATEPROCESSINSTANCE`   |             |
| `CREATEBATCHOPERATIONMODIFYPROCESSINSTANCE`    |             |
| `CREATEBATCHOPERATIONRESOLVEINCIDENT`          |             |
| `CREATEBATCHOPERATIONSUSPENDPROCESSINSTANCE`   |             |
| `CREATEBATCHOPERATIONUPDATEJOB`                |             |
| `CREATEDECISIONINSTANCE`                       |             |
| `CREATEPROCESSINSTANCE`                        |             |
| `CREATETASKLISTENER`                           |             |
| `DELETE`                                       |             |
| `DELETEDECISIONINSTANCE`                       |             |
| `DELETEDRD`                                    |             |
| `DELETEFORM`                                   |             |
| `DELETEPROCESS`                                |             |
| `DELETEPROCESSINSTANCE`                        |             |
| `DELETERESOURCE`                               |             |
| `DELETETASKLISTENER`                           |             |
| `EVALUATE`                                     |             |
| `MODIFYPROCESSINSTANCE`                        |             |
| `PAUSE`                                        |             |
| `READ`                                         |             |
| `READDECISIONDEFINITION`                       |             |
| `READDECISIONINSTANCE`                         |             |
| `READJOBMETRIC`                                |             |
| `READPROCESSDEFINITION`                        |             |
| `READPROCESSINSTANCE`                          |             |
| `READUSAGEMETRIC`                              |             |
| `READUSERTASK`                                 |             |
| `READTASKLISTENER`                             |             |
| `RESTORE`                                      |             |
| `REVEAL`                                       |             |
| `SUSPENDPROCESSDEFINITION`                     |             |
| `SUSPENDPROCESSINSTANCE`                       |             |
| `UPDATE`                                       |             |
| `UPDATEPROCESSINSTANCE`                        |             |
| `UPDATEUSERTASK`                               |             |
| `UPDATETASKLISTENER`                           |             |

## ProcessDefinitionFilterFieldsState

Filter by the process definition's state.

When not set, process definitions in any state are returned. Set to `ACTIVE` to exclude draining, deleted, and suspended definitions (recommended for most use cases). Set to `DRAINING` to return only definitions that are being deleted but still have active process instances draining. Set to `DELETED` to return only definitions that have been deleted but are still retained in secondary storage. Set to `SUSPENDED` to return only definitions that are suspended: no new process instances can be created from them.

| Value       | Description |
| ----------- | ----------- |
| `ACTIVE`    |             |
| `DRAINING`  |             |
| `DELETED`   |             |
| `SUSPENDED` |             |

## ProcessDefinitionFilterState

Filter by the process definition's state.

When not set, process definitions in any state are returned. Set to `ACTIVE` to exclude draining, deleted, and suspended definitions (recommended for most use cases). Set to `DRAINING` to return only definitions that are being deleted but still have active process instances draining. Set to `DELETED` to return only definitions that have been deleted but are still retained in secondary storage. Set to `SUSPENDED` to return only definitions that are suspended: no new process instances can be created from them.

| Value       | Description |
| ----------- | ----------- |
| `ACTIVE`    |             |
| `DRAINING`  |             |
| `DELETED`   |             |
| `SUSPENDED` |             |

## ProcessDefinitionInstanceStatisticsQuerySortRequestField

The field to sort by.

| Value                                 | Description |
| ------------------------------------- | ----------- |
| `ProcessDefinitionId`                 |             |
| `ActiveInstancesWithIncidentCount`    |             |
| `ActiveInstancesWithoutIncidentCount` |             |

## ProcessDefinitionInstanceVersionStatisticsQuerySortRequestField

The field to sort by.

| Value                                 | Description |
| ------------------------------------- | ----------- |
| `ProcessDefinitionId`                 |             |
| `ProcessDefinitionKey`                |             |
| `ProcessDefinitionName`               |             |
| `ProcessDefinitionVersion`            |             |
| `ActiveInstancesWithIncidentCount`    |             |
| `ActiveInstancesWithoutIncidentCount` |             |

## ProcessDefinitionResultState

The state of this process definition.

`DRAINING` indicates the definition is being deleted but still has active process instances draining before it is removed. `SUSPENDED` indicates no new process instances can be created from this definition; it returns to `ACTIVE` when resumed.

| Value       | Description |
| ----------- | ----------- |
| `ACTIVE`    |             |
| `DRAINING`  |             |
| `DELETED`   |             |
| `SUSPENDED` |             |

## ProcessDefinitionResumptionVersionResultOutcome

`RESUMED` if the version was suspended and is now active again. The resumption applies to all partitions shortly after the response. `ALREADY_RESUMED` if the version was already active, so its state is unchanged. With `includeProcessInstances`, its suspended process instances are still resumed by the batch operation. `DRAINING` if it is being deleted and is left unchanged. With `includeProcessInstances`, its suspended process instances are still resumed by the batch operation. This only occurs when the request selects by ID without a version; selecting a single draining version is rejected with 409.

| Value            | Description |
| ---------------- | ----------- |
| `RESUMED`        |             |
| `ALREADYRESUMED` |             |
| `DRAINING`       |             |

## ProcessDefinitionSearchQuerySortRequestField

The field to sort by.

| Value                  | Description |
| ---------------------- | ----------- |
| `ProcessDefinitionKey` |             |
| `Name`                 |             |
| `ResourceName`         |             |
| `Version`              |             |
| `VersionTag`           |             |
| `ProcessDefinitionId`  |             |
| `TenantId`             |             |

## ProcessDefinitionSuspensionVersionResultOutcome

`SUSPENDED` if the version was active and is now suspended. The suspension applies to all partitions shortly after the response. `ALREADY_SUSPENDED` if the version was already suspended, so its state is unchanged. With `includeProcessInstances`, its process instances are still suspended by the batch operation. `DRAINING` if it is being deleted and is left unchanged. With `includeProcessInstances`, its process instances are still suspended by the batch operation. This only occurs when the request selects by ID without a version; selecting a single draining version is rejected with 409.

| Value              | Description |
| ------------------ | ----------- |
| `SUSPENDED`        |             |
| `ALREADYSUSPENDED` |             |
| `DRAINING`         |             |

## ProcessInstanceSearchQuerySortRequestField

The field to sort by.

| Value                         | Description |
| ----------------------------- | ----------- |
| `ProcessInstanceKey`          |             |
| `ProcessDefinitionId`         |             |
| `ProcessDefinitionName`       |             |
| `ProcessDefinitionVersion`    |             |
| `ProcessDefinitionVersionTag` |             |
| `ProcessDefinitionKey`        |             |
| `ParentProcessInstanceKey`    |             |
| `ParentElementInstanceKey`    |             |
| `StartDate`                   |             |
| `EndDate`                     |             |
| `SuspendedDate`               |             |
| `State`                       |             |
| `HasIncident`                 |             |
| `TenantId`                    |             |
| `BusinessId`                  |             |

## ProcessInstanceStateEnum

Process instance states

| Value        | Description |
| ------------ | ----------- |
| `ACTIVE`     |             |
| `COMPLETED`  |             |
| `SUSPENDED`  |             |
| `TERMINATED` |             |

## ResourceSearchQuerySortRequestField

The field to sort by.

| Value           | Description |
| --------------- | ----------- |
| `ResourceKey`   |             |
| `ResourceName`  |             |
| `ResourceId`    |             |
| `Version`       |             |
| `VersionTag`    |             |
| `DeploymentKey` |             |
| `TenantId`      |             |

## ResourceTypeEnum

The type of resource to add/remove permissions to/from.

| Value                            | Description |
| -------------------------------- | ----------- |
| `AUDITLOG`                       |             |
| `AUTHORIZATION`                  |             |
| `BACKUP`                         |             |
| `BATCH`                          |             |
| `CLUSTERVARIABLE`                |             |
| `COMPONENT`                      |             |
| `DECISIONDEFINITION`             |             |
| `DECISIONREQUIREMENTSDEFINITION` |             |
| `DOCUMENT`                       |             |
| `EXPORTER`                       |             |
| `EXPRESSION`                     |             |
| `GLOBALLISTENER`                 |             |
| `GROUP`                          |             |
| `MAPPINGRULE`                    |             |
| `MESSAGE`                        |             |
| `PROBE`                          |             |
| `PROCESSDEFINITION`              |             |
| `RESOURCE`                       |             |
| `ROLE`                           |             |
| `SECRET`                         |             |
| `SYSTEM`                         |             |
| `TENANT`                         |             |
| `USER`                           |             |
| `USERTASK`                       |             |

## RestorePartitionStatusState

The restore state of the partition.

| Value       | Description |
| ----------- | ----------- |
| `PENDING`   |             |
| `RESTORING` |             |
| `RESTORED`  |             |

## RestoreStatusResponseStatus

The overall status of the restore.

| Value        | Description |
| ------------ | ----------- |
| `INPROGRESS` |             |
| `COMPLETED`  |             |
| `FAILED`     |             |
| `CANCELLED`  |             |

## RoleClientSearchQuerySortRequestField

The field to sort by.

| Value      | Description |
| ---------- | ----------- |
| `ClientId` |             |

## RoleGroupSearchQuerySortRequestField

The field to sort by.

| Value     | Description |
| --------- | ----------- |
| `GroupId` |             |

## RoleSearchQuerySortRequestField

The field to sort by.

| Value    | Description |
| -------- | ----------- |
| `Name`   |             |
| `RoleId` |             |

## RoleUserSearchQuerySortRequestField

The field to sort by.

| Value      | Description |
| ---------- | ----------- |
| `Username` |             |

## SecretErrorCode

The typed reason a reference could not be resolved.

- `NOT_FOUND`: no secret exists for the reference.
- `ACCESS_DENIED`: the caller lacks `SECRET:REVEAL` on the reference.
- `INVALID_REFERENCE`: the reference is malformed, or the configured store rejected it as

an invalid secret identifier.

- `UNREADABLE`: the configured store could not return a value for the reference, for

example because it rejected the cluster's own store credentials or the stored value could not be read. Whether the secret exists is not implied.

| Value              | Description |
| ------------------ | ----------- |
| `NOTFOUND`         |             |
| `ACCESSDENIED`     |             |
| `INVALIDREFERENCE` |             |
| `UNREADABLE`       |             |

## SecretStatusEnum

The state a secret store reports for a secret.

- `ACTIVE`: the store does not report the secret as disabled, expired or not yet active.

This does not guarantee that its value resolves.

- `DISABLED`: the secret was disabled in its store.
- `EXPIRED`: the secret's expiry date has passed.
- `NOT_YET_ACTIVE`: the secret's activation date is in the future.

A secret has exactly one status. When several apply, `DISABLED` wins over `EXPIRED`, and `EXPIRED` over `NOT_YET_ACTIVE`: a secret that is both disabled and expired is listed only as `DISABLED`, so an `EXPIRED` filter skips it.

A store that cannot report states reports every secret as `ACTIVE`. A store that keeps every secret as a field of one container secret may list no fields at all while that container secret is disabled, so a `DISABLED` filter returns nothing for it.

| Value          | Description |
| -------------- | ----------- |
| `ACTIVE`       |             |
| `DISABLED`     |             |
| `EXPIRED`      |             |
| `NOTYETACTIVE` |             |

## SortOrderEnum

The order in which to sort the related field.

| Value  | Description |
| ------ | ----------- |
| `ASC`  |             |
| `DESC` |             |

## StateCode

The aggregated state of the backup, computed from the state of each partition.

| Value          | Description |
| -------------- | ----------- |
| `DOESNOTEXIST` |             |
| `INPROGRESS`   |             |
| `COMPLETED`    |             |
| `FAILED`       |             |
| `INCOMPLETE`   |             |
| `DELETED`      |             |

## TenantClientSearchQuerySortRequestField

The field to sort by.

| Value      | Description |
| ---------- | ----------- |
| `ClientId` |             |

## TenantFilterEnum

The tenant filtering strategy for job activation. Determines whether to use tenant IDs provided in the request or tenant IDs assigned to the authenticated principal.

| Value      | Description |
| ---------- | ----------- |
| `PROVIDED` |             |
| `ASSIGNED` |             |

## TenantGroupSearchQuerySortRequestField

The field to sort by.

| Value     | Description |
| --------- | ----------- |
| `GroupId` |             |

## TenantSearchQuerySortRequestField

The field to sort by. `key` is deprecated and should not be used anymore.

| Value      | Description |
| ---------- | ----------- |
| `Key`      |             |
| `Name`     |             |
| `TenantId` |             |

## TenantUserSearchQuerySortRequestField

The field to sort by.

| Value      | Description |
| ---------- | ----------- |
| `Username` |             |

## TransportOverflow

What a REST request over the transport pool cap does.

| Value      | Description                                              |
| ---------- | -------------------------------------------------------- |
| `Block`    | Wait for a free slot, up to `TransportConfig.MaxWaitMs`. |
| `FailFast` | Raise `TransportPoolExhaustedException` at once.         |

## UnfencedJobCommandRetry

Whether job commands that are not fenced by a job lease token (`failJob` and `throwError`) are retried after an unknown outcome (HTTP 504 or another 5xx except 503, a client timeout, or a connection lost after the request was sent).

| Value         | Description                                                                                                                                                                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `False`       | Do not retry an unfenced `failJob`/`throwError` after an unknown outcome (default). Retry only when the command was certainly not applied (429, 503, or a connection failure before sending).                                                   |
| `WithinLease` | Retry them, but only while this worker can still hold the job's lease: retries stop at `deadline - leaseMargin`. After that, another worker may have re-activated the job, and a late retry would fail or error-throw that worker's activation. |

## UserSearchQuerySortRequestField

The field to sort by.

| Value      | Description |
| ---------- | ----------- |
| `Username` |             |
| `Name`     |             |
| `Email`    |             |

## UserTaskLookupStateEnum

The lifecycle state of an active user task. A state ending in `-ING` means a change to the task is in progress, for example waiting for task listeners; the task fields still hold the values from before the change. A claim in progress is reported as `ASSIGNING`, as in the user task search.

| Value        | Description |
| ------------ | ----------- |
| `CREATING`   |             |
| `CREATED`    |             |
| `ASSIGNING`  |             |
| `UPDATING`   |             |
| `COMPLETING` |             |
| `CANCELING`  |             |

## UserTaskSearchQuerySortRequestField

The field to sort by.

| Value            | Description |
| ---------------- | ----------- |
| `CreationDate`   |             |
| `CompletionDate` |             |
| `FollowUpDate`   |             |
| `DueDate`        |             |
| `Priority`       |             |
| `Name`           |             |
| `BusinessId`     |             |
| `DisplayName`    |             |

## UserTaskStateEnum

The state of the user task.

Note: FAILED state is only for legacy job-worker-based tasks.

| Value        | Description |
| ------------ | ----------- |
| `CREATING`   |             |
| `CREATED`    |             |
| `ASSIGNING`  |             |
| `UPDATING`   |             |
| `COMPLETING` |             |
| `COMPLETED`  |             |
| `CANCELING`  |             |
| `CANCELED`   |             |
| `FAILED`     |             |

## UserTaskVariableSearchQuerySortRequestField

The field to sort by.

| Value                | Description |
| -------------------- | ----------- |
| `Value`              |             |
| `Name`               |             |
| `TenantId`           |             |
| `VariableKey`        |             |
| `ScopeKey`           |             |
| `ProcessInstanceKey` |             |

## VariableHistoryItemActorTypeEnum

The type of the actor who performed the operation. Camunda can add values in later versions; clients must handle unknown values gracefully.

| Value     | Description |
| --------- | ----------- |
| `USER`    |             |
| `CLIENT`  |             |
| `ENGINE`  |             |
| `UNKNOWN` |             |

## VariableHistoryItemOperationTypeEnum

The type of operation that produced this variable change. Camunda can add values in later versions; clients must handle unknown values gracefully.

| Value    | Description |
| -------- | ----------- |
| `CREATE` |             |
| `UPDATE` |             |

## VariableHistoryItemSearchQuerySortRequestField

The field to sort by.

| Value                    | Description |
| ------------------------ | ----------- |
| `VariableHistoryItemKey` |             |

## VariableHistoryItemVariableOperationTypeEnum

What wrote this variable value, for example a job completion, a script result, or a multi-instance output collection. Camunda can add values in later versions; clients must handle unknown values gracefully.

| Value                             | Description |
| --------------------------------- | ----------- |
| `API`                             |             |
| `USERTASKCOMPLETION`              |             |
| `PROCESSINSTANCECREATION`         |             |
| `PROCESSINSTANCEMODIFICATION`     |             |
| `JOBCOMPLETION`                   |             |
| `JOBFAILURE`                      |             |
| `JOBERROR`                        |             |
| `EXECUTIONLISTENERCOMPLETION`     |             |
| `TASKLISTENERCOMPLETION`          |             |
| `MESSAGECORRELATION`              |             |
| `SIGNALBROADCAST`                 |             |
| `CONDITIONALEVALUATION`           |             |
| `ADHOCSUBPROCESSACTIVATION`       |             |
| `INPUTMAPPING`                    |             |
| `OUTPUTMAPPING`                   |             |
| `SCRIPTRESULT`                    |             |
| `DECISIONRESULT`                  |             |
| `CALLACTIVITYINPUT`               |             |
| `CALLACTIVITYOUTPUT`              |             |
| `MULTIINSTANCEINPUTELEMENT`       |             |
| `MULTIINSTANCELOOPCOUNTER`        |             |
| `MULTIINSTANCEOUTPUTELEMENT`      |             |
| `MULTIINSTANCEOUTPUTCOLLECTION`   |             |
| `ADHOCSUBPROCESSMETADATA`         |             |
| `ADHOCSUBPROCESSOUTPUTELEMENT`    |             |
| `ADHOCSUBPROCESSOUTPUTCOLLECTION` |             |
| `UNKNOWN`                         |             |

## VariableSearchQuerySortRequestField

The field to sort by.

| Value                | Description |
| -------------------- | ----------- |
| `Value`              |             |
| `Name`               |             |
| `TenantId`           |             |
| `VariableKey`        |             |
| `ScopeKey`           |             |
| `ProcessInstanceKey` |             |

## WaitStateElementTypeEnum

The BPMN element type of a waiting element instance.

| Value                          | Description |
| ------------------------------ | ----------- |
| `ADHOCSUBPROCESS`              |             |
| `ADHOCSUBPROCESSINNERINSTANCE` |             |
| `BOUNDARYEVENT`                |             |
| `BUSINESSRULETASK`             |             |
| `CALLACTIVITY`                 |             |
| `ENDEVENT`                     |             |
| `EVENTBASEDGATEWAY`            |             |
| `EVENTSUBPROCESS`              |             |
| `EXCLUSIVEGATEWAY`             |             |
| `INCLUSIVEGATEWAY`             |             |
| `INTERMEDIATECATCHEVENT`       |             |
| `INTERMEDIATETHROWEVENT`       |             |
| `MANUALTASK`                   |             |
| `MULTIINSTANCEBODY`            |             |
| `PARALLELGATEWAY`              |             |
| `PROCESS`                      |             |
| `RECEIVETASK`                  |             |
| `SCRIPTTASK`                   |             |
| `SENDTASK`                     |             |
| `SEQUENCEFLOW`                 |             |
| `SERVICETASK`                  |             |
| `STARTEVENT`                   |             |
| `SUBPROCESS`                   |             |
| `TASK`                         |             |
| `UNKNOWN`                      |             |
| `UNSPECIFIED`                  |             |
| `USERTASK`                     |             |

## WaitStateTypeEnum

The type of waiting state an element instance is in.

| Value       | Description |
| ----------- | ----------- |
| `JOB`       |             |
| `MESSAGE`   |             |
| `USERTASK`  |             |
| `TIMER`     |             |
| `SIGNAL`    |             |
| `CONDITION` |             |

## WebappComponent

A Camunda webapp component name.

| Value      | Description |
| ---------- | ----------- |
| `Operate`  |             |
| `Tasklist` |             |
| `Admin`    |             |
