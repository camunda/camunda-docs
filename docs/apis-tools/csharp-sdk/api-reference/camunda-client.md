---
title: "CamundaClient"
sidebar_label: "CamundaClient"
mdx:
  format: md
---

# CamundaClient

## Creating a Client

Factory method for creating CamundaClient instances.

```csharp
public static CamundaClient CreateClient(CamundaOptions? options = null)
```

Create a new CamundaClient.

| Parameter | Type             | Description |
| --------- | ---------------- | ----------- |
| `options` | `CamundaOptions` |             |

## Dependency Injection

Extension methods for registering `CamundaClient` in an `DependencyInjection.IServiceCollection`.

### AddCamundaClient(IServiceCollection)

```csharp
public static IServiceCollection AddCamundaClient(this IServiceCollection services)
```

Registers a singleton `CamundaClient` using zero-config (environment variables only).

| Parameter  | Type                 | Description |
| ---------- | -------------------- | ----------- |
| `services` | `IServiceCollection` |             |

### AddCamundaClient(IServiceCollection, IConfiguration)

```csharp
public static IServiceCollection AddCamundaClient(this IServiceCollection services, IConfiguration configurationSection)
```

Registers a singleton `CamundaClient` using an `Configuration.IConfiguration` section.

Typically called as `services.AddCamundaClient(configuration.GetSection("Camunda"))`. PascalCase keys in the section are mapped to canonical `CAMUNDA_*` env-var names internally. Environment variables still apply as a base layer; section values override them.

| Parameter              | Type                 | Description |
| ---------------------- | -------------------- | ----------- |
| `services`             | `IServiceCollection` |             |
| `configurationSection` | `IConfiguration`     |             |

### AddCamundaClient(IServiceCollection, Action\<CamundaOptions\>)

```csharp
public static IServiceCollection AddCamundaClient(this IServiceCollection services, Action<CamundaOptions> configure)
```

Registers a singleton `CamundaClient` with an options callback for full control.

| Parameter   | Type                     | Description |
| ----------- | ------------------------ | ----------- |
| `services`  | `IServiceCollection`     |             |
| `configure` | `Action<CamundaOptions>` |             |

## Overview

Primary Camunda client. Provides typed methods for all Camunda 8 REST API operations.

Auto-generated operation methods are added in the Generated/ partial class files. This class provides the infrastructure: configuration, auth, retry, backpressure.

```csharp
public class CamundaClient : IDisposable, IEngineClockTarget, IAsyncDisposable
```

## Constructor

```csharp
public CamundaClient(CamundaOptions? options = null)
```

Create a new CamundaClient with the given options.

| Parameter | Type             | Description |
| --------- | ---------------- | ----------- |
| `options` | `CamundaOptions` |             |

## Properties

| Property | Type            | Description                                     |
| -------- | --------------- | ----------------------------------------------- |
| `Config` | `CamundaConfig` | The current hydrated configuration (read-only). |

## Methods

### Other

#### Create(CamundaOptions?)

```csharp
public static CamundaClient Create(CamundaOptions? options = null)
```

Create a new CamundaClient.

| Parameter | Type             | Description |
| --------- | ---------------- | ----------- |
| `options` | `CamundaOptions` |             |

**Returns:** `CamundaClient`

#### Dispose()

```csharp
public void Dispose()
```

Performs application-defined tasks associated with freeing, releasing, or resetting unmanaged resources.

#### DisposeAsync()

```csharp
public ValueTask DisposeAsync()
```

Performs application-defined tasks associated with freeing, releasing, or resetting unmanaged resources asynchronously.

**Returns:** `ValueTask` — A task that represents the asynchronous dispose operation.

#### ActivateProbesAsync(ProbeActivationRequest, CancellationToken)

```csharp
public Task<ProbeActivationResult> ActivateProbesAsync(ProbeActivationRequest body, CancellationToken ct = default)
```

Activate probes (alpha)

Collects probes of the given probe IDs for a worker, up to the requested maximum.

Like job activation, the request goes to every partition. When no probe is waiting, it is held until a probe of one of these probe IDs is created or until `requestTimeout`. Probe IDs on which the caller lacks the `ANSWER` permission are skipped. The worker answers each probe with `POST /v2/probes/{probeKey}/answer` before the probe's `deadline`.

This endpoint is an alpha feature and may be subject to change in future releases.

| Parameter | Type                     | Description |
| --------- | ------------------------ | ----------- |
| `body`    | `ProbeActivationRequest` |             |
| `ct`      | `CancellationToken`      |             |

**Returns:** `Task<ProbeActivationResult>`

**Example**

```csharp
public static async Task ActivateProbesExample(ProbeId probeId)
{
    using var client = CamundaClient.Create();

    var result = await client.ActivateProbesAsync(new ProbeActivationRequest
    {
        ProbeIds = new List<ProbeId> { probeId },
        Worker = "health-check-worker",
        MaxProbesToActivate = 10,
        RequestTimeout = 30000,
    });

    foreach (var probe in result.Probes)
    {
        Console.WriteLine(
            $"Probe {probe.ProbeKey} ({probe.ProbeId}) must be answered by {probe.Deadline}");
    }
}
```

#### AnswerProbeAsync(ProbeKey, ProbeAnswerRequest, CancellationToken)

```csharp
public Task AnswerProbeAsync(ProbeKey probeKey, ProbeAnswerRequest body, CancellationToken ct = default)
```

Answer probe (alpha)

Sends a worker's answer to a probe it collected, which ends the probe.

The body is one of three shapes, chosen by `outcome`: `OK` with the result in `data`, `UNSUPPORTED`, or `ERROR` with a `message`. The client that created the probe gets this answer with the name of the worker that collected the probe.

This endpoint is an alpha feature and may be subject to change in future releases.

| Parameter  | Type                 | Description |
| ---------- | -------------------- | ----------- |
| `probeKey` | `ProbeKey`           |             |
| `body`     | `ProbeAnswerRequest` |             |
| `ct`       | `CancellationToken`  |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task AnswerProbeExample(ProbeKey probeKey)
{
    using var client = CamundaClient.Create();

    await client.AnswerProbeAsync(
        probeKey,
        new ProbeOkAnswerRequest
        {
            Data = new
            {
                Status = "healthy",
                CheckedAt = DateTimeOffset.UtcNow,
            },
        });
}
```

#### CancelClusterRebalanceAsync(CancellationToken)

```csharp
public Task<RebalanceCancellationResponse> CancelClusterRebalanceAsync(CancellationToken ct = default)
```

Stop the running rebalance

Asks the running rebalance to stop once the transfer in flight has finished. Partitions already transferred keep their new leaders, and those the rebalance had not yet reached keep their current ones.

Cancellation requests are idempotent and always accepted. The `wasRunning` response field can be used to distinguish a cancellation that found a running rebalance from one that did not.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<RebalanceCancellationResponse>`

**Example**

```csharp
public static async Task CancelClusterRebalanceExample()
{
    using var client = CamundaClient.Create();

    // Asks the running rebalance to stop once the in-flight transfer finishes.
    // Cancellation is idempotent. Requires cluster-admin credentials.
    var result = await client.CancelClusterRebalanceAsync();

    if (result.WasRunning)
    {
        Console.WriteLine("Cancellation requested; rebalance will stop after the in-flight transfer finishes.");
    }
    else
    {
        Console.WriteLine("No rebalance was running.");
    }
}
```

#### ChangeClusterModeAsync(Mode, bool?, CancellationToken)

```csharp
public Task<ClusterModeChangeResponse> ChangeClusterModeAsync(Mode mode, bool? dryRun = null, CancellationToken ct = default)
```

Change cluster mode

Transitions the cluster between processing and recovery mode. This is a non-blocking operation: the request is acknowledged once the change has been accepted, before the transition itself has completed. Entering recovery mode deactivates all partitions so that only a restricted set of read-only operations remains available; exiting recovery mode returns the cluster to normal processing. Returns the planned cluster change so its progress can be monitored via the topology.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `mode`    | `Mode`              |             |
| `dryRun`  | `Nullable<Boolean>` |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ClusterModeChangeResponse>`

#### ChangeClusterModeAsClusterAdminAsync(Mode, string?, bool?, CancellationToken)

```csharp
public Task<ClusterModeChangeResponse> ChangeClusterModeAsClusterAdminAsync(Mode mode, string? physicalTenantId = null, bool? dryRun = null, CancellationToken ct = default)
```

Change the cluster mode of one or every physical tenant

Transitions physical tenants between processing and recovery mode.

If the `physicalTenantId` parameter is not provided, all available physical tenants are transitioned individually.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here.

| Parameter          | Type                | Description |
| ------------------ | ------------------- | ----------- |
| `mode`             | `Mode`              |             |
| `physicalTenantId` | `String`            |             |
| `dryRun`           | `Nullable<Boolean>` |             |
| `ct`               | `CancellationToken` |             |

**Returns:** `Task<ClusterModeChangeResponse>`

**Example**

```csharp
public static async Task ChangeClusterModeAsClusterAdminExample()
{
    using var client = CamundaClient.Create();

    // The cluster-admin variant can target a single physical tenant. Omit
    // physicalTenantId to apply the change to every physical tenant.
    var change = await client.ChangeClusterModeAsClusterAdminAsync(
        Mode.RECOVERING, physicalTenantId: "default", dryRun: true);

    Console.WriteLine($"Cluster change {change.ChangeId}:");
    foreach (var group in change.PlannedChanges)
    {
        var tenant = group.PhysicalTenantId is null ? "cluster-wide" : group.PhysicalTenantId;
        Console.WriteLine($"  {tenant}:");
        foreach (var operation in group.Operations)
        {
            var suffix = operation.Mode is null ? "" : $" -> {operation.Mode}";
            Console.WriteLine($"    {operation.Operation}{suffix}");
        }
    }
}
```

#### CreateAdminUserAsync(UserRequest, CancellationToken)

```csharp
public Task<UserCreateResult> CreateAdminUserAsync(UserRequest body, CancellationToken ct = default)
```

Create admin user

Creates a new user and assigns the admin role to it. This endpoint is only usable when users are managed in the Orchestration Cluster and while no user is assigned to the admin role.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `body`    | `UserRequest`       |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<UserCreateResult>`

**Example**

```csharp
public static async Task CreateAdminUserExample(Username username)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateAdminUserAsync(new UserRequest
    {
        Username = username,
        Name = "Admin User",
        Email = "admin@example.com",
        Password = "admin-password",
    });

    Console.WriteLine($"Admin user key: {result.Username}");
}
```

#### CreateAgentInstanceAsync(AgentInstanceCreationRequest, CancellationToken)

```csharp
public Task<AgentInstanceCreationResult> CreateAgentInstanceAsync(AgentInstanceCreationRequest body, CancellationToken ct = default)
```

Create agent instance

Creates a new agent instance. The returned key identifies the instance and must be used in subsequent update and query calls.

| Parameter | Type                           | Description |
| --------- | ------------------------------ | ----------- |
| `body`    | `AgentInstanceCreationRequest` |             |
| `ct`      | `CancellationToken`            |             |

**Returns:** `Task<AgentInstanceCreationResult>`

**Example**

```csharp
public static async Task CreateAgentInstanceExample(
    ElementInstanceKey elementInstanceKey,
    JobKey jobKey,
    JobLeaseToken jobLease)
{
    using var client = CamundaClient.Create();

    // The agent's model, provider, system prompt and limits are supplied as a
    // CONFIGURATION history item; a create request must open the conversation
    // with at least one such item.
    var result = await client.CreateAgentInstanceAsync(new AgentInstanceCreationRequest
    {
        ElementInstanceKey = elementInstanceKey,
        JobKey = jobKey,
        JobLeaseToken = jobLease,
        History = new List<AgentInstanceHistoryItem>
        {
            new AgentInstanceHistoryItem
            {
                HistoryItemId = HistoryItemId.AssumeExists("configuration-1"),
                LoopIteration = LoopIterationId.AssumeExists(1),
                Role = AgentInstanceHistoryRoleEnum.CONFIGURATION,
                ProducedAt = DateTimeOffset.UtcNow,
                Content = new List<AgentInstanceMessageContent>(),
                Model = "gpt-4o",
                Provider = "openai",
                SystemPrompt = new List<AgentInstanceMessageContent>
                {
                    new AgentInstanceTextContent { Text = "You are a helpful assistant." },
                },
                Limits = new AgentInstanceLimits
                {
                    MaxModelCalls = 20,
                    MaxToolCalls = 20,
                    MaxTokens = 100_000,
                },
            },
        },
    });

    Console.WriteLine($"Created agent instance: {result.AgentInstanceKey}");
}
```

#### CreateGlobalTaskListenerAsync(CreateGlobalTaskListenerRequest, CancellationToken)

```csharp
public Task<GlobalTaskListenerResult> CreateGlobalTaskListenerAsync(CreateGlobalTaskListenerRequest body, CancellationToken ct = default)
```

Create global user task listener

Create a new global user task listener.

| Parameter | Type                              | Description |
| --------- | --------------------------------- | ----------- |
| `body`    | `CreateGlobalTaskListenerRequest` |             |
| `ct`      | `CancellationToken`               |             |

**Returns:** `Task<GlobalTaskListenerResult>`

**Example**

```csharp
public static async Task CreateGlobalTaskListenerExample(GlobalListenerId id)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateGlobalTaskListenerAsync(
        new CreateGlobalTaskListenerRequest
        {
            EventTypes = new List<GlobalTaskListenerEventTypeEnum> { GlobalTaskListenerEventTypeEnum.Completing },
            Id = id,
        });

    Console.WriteLine($"Task listener: {result.Id}");
}
```

#### CreateProbeAsync(ProbeCreationRequest, CancellationToken)

```csharp
public Task<ProbeResult> CreateProbeAsync(ProbeCreationRequest body, CancellationToken ct = default)
```

Create probe (alpha)

Asks a worker a short question and waits for its answer in the same request.

The probe is routed on `probeId`: a worker that polls for this probe ID with `POST /v2/probes/activation` collects it and answers with `POST /v2/probes/{probeKey}/answer`. The engine evaluates `input` when the probe is created and injects the values of the secrets it references before a worker collects it.

The probe ends at its deadline, `requestTimeout` after the gateway received the request. Wait at least `requestTimeout` plus one second for the HTTP response, so that you get the reason the probe ended instead of a client-side timeout. With `requestTimeout` absent or `0`, the deadline uses the cluster's request timeout, capped at 30 seconds.

This endpoint is an alpha feature and may be subject to change in future releases.

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `body`    | `ProbeCreationRequest` |             |
| `ct`      | `CancellationToken`    |             |

**Returns:** `Task<ProbeResult>`

**Example**

```csharp
public static async Task CreateProbeExample(ProbeId probeId)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateProbeAsync(new ProbeCreationRequest
    {
        ProbeId = probeId,
        Input = "={ question: \"health\", includeDetails: true }",
        RequestTimeout = 10000,
    });

    switch (result)
    {
        case ProbeOkResult ok:
            Console.WriteLine($"Probe answered by {ok.Worker}: {ok.Data}");
            break;
        case ProbeUnsupportedResult unsupported:
            Console.WriteLine($"Probe is unsupported by {unsupported.Worker}");
            break;
        case ProbeErrorResult error:
            Console.WriteLine($"Probe failed in {error.Worker}: {error.Message}");
            break;
    }
}
```

#### CreateUserAsync(UserRequest, CancellationToken)

```csharp
public Task<UserCreateResult> CreateUserAsync(UserRequest body, CancellationToken ct = default)
```

Create user

Create a new user.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `body`    | `UserRequest`       |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<UserCreateResult>`

**Example**

```csharp
public static async Task CreateUserExample(Username username)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateUserAsync(new UserRequest
    {
        Username = username,
        Name = "Jane Doe",
        Email = "jdoe@example.com",
        Password = "secure-password",
    });

    Console.WriteLine($"User key: {result.Username}");
}
```

#### DeleteGlobalTaskListenerAsync(GlobalListenerId, CancellationToken)

```csharp
public Task DeleteGlobalTaskListenerAsync(GlobalListenerId id, CancellationToken ct = default)
```

Delete global user task listener

Deletes a global user task listener.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `id`      | `GlobalListenerId`  |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteGlobalTaskListenerExample(GlobalListenerId globalListenerId)
{
    using var client = CamundaClient.Create();

    await client.DeleteGlobalTaskListenerAsync(
        globalListenerId);
}
```

#### DeleteHistoryBackupAsync(BackupId, CancellationToken)

```csharp
public Task DeleteHistoryBackupAsync(BackupId backupId, CancellationToken ct = default)
```

Delete history backup

Deletes the history backup with the given id, by deleting every snapshot that makes it up.

Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `backupId` | `BackupId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteHistoryBackupExample(BackupId backupId)
{
    using var client = CamundaClient.Create();

    await client.DeleteHistoryBackupAsync(backupId);
}
```

#### DeleteHistoryBackupAsClusterAdminAsync(BackupId, string?, CancellationToken)

```csharp
public Task DeleteHistoryBackupAsClusterAdminAsync(BackupId backupId, string? physicalTenantId = null, CancellationToken ct = default)
```

Delete a history backup across physical tenants

Deletes the history backup with the given id from every physical tenant of the cluster, or from the one named by `physicalTenantId`. A tenant that does not hold the backup has already reached the requested end state, so it counts as deleted rather than as a failure.

The request is all-or-nothing: a physical tenant the backup cannot be deleted from fails the whole request, and the deletions that already succeeded on other tenants are not undone. Narrow the request with `physicalTenantId` to delete from the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Only available on clusters whose secondary storage is Elasticsearch or OpenSearch. Use `DELETE /v2/backups/history/{backupId}` to act as a single physical tenant.

| Parameter          | Type                | Description |
| ------------------ | ------------------- | ----------- |
| `backupId`         | `BackupId`          |             |
| `physicalTenantId` | `String`            |             |
| `ct`               | `CancellationToken` |             |

**Returns:** `Task`

#### DeleteRuntimeBackupAsync(BackupId, CancellationToken)

```csharp
public Task DeleteRuntimeBackupAsync(BackupId backupId, CancellationToken ct = default)
```

Delete runtime backup

Deletes the runtime backup with the given id.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `backupId` | `BackupId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteRuntimeBackupExample(BackupId backupId)
{
    using var client = CamundaClient.Create();

    await client.DeleteRuntimeBackupAsync(backupId);
}
```

#### DeleteRuntimeBackupAsClusterAdminAsync(BackupId, string?, CancellationToken)

```csharp
public Task DeleteRuntimeBackupAsClusterAdminAsync(BackupId backupId, string? physicalTenantId = null, CancellationToken ct = default)
```

Delete a runtime backup across physical tenants

Deletes the runtime backup with the given id from every physical tenant of the cluster, or from the one named by `physicalTenantId`. A tenant that does not hold the backup has already reached the requested end state, so it counts as deleted rather than as a failure — the same as deleting an unknown backup id through the per-physical-tenant endpoint.

The request is all-or-nothing: a physical tenant the backup cannot be deleted from fails the whole request, and the deletions that already succeeded on other tenants are not undone. Narrow the request with `physicalTenantId` to delete from the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `DELETE /v2/backups/runtime/{backupId}` to act as a single physical tenant.

| Parameter          | Type                | Description |
| ------------------ | ------------------- | ----------- |
| `backupId`         | `BackupId`          |             |
| `physicalTenantId` | `String`            |             |
| `ct`               | `CancellationToken` |             |

**Returns:** `Task`

#### DeleteRuntimeBackupStateAsync(CancellationToken)

```csharp
public Task DeleteRuntimeBackupStateAsync(CancellationToken ct = default)
```

Delete runtime backup state

Resets the runtime backup state of every partition of the physical tenant, clearing all checkpoint info, backup info, checkpoint metadata, and backup ranges. Used when switching backup stores.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteRuntimeBackupStateExample()
{
    using var client = CamundaClient.Create();

    // Clears all checkpoint info, backup info, checkpoint metadata, and backup
    // ranges on every partition. Used when switching backup stores.
    await client.DeleteRuntimeBackupStateAsync();
}
```

#### DeleteRuntimeBackupStateAsClusterAdminAsync(string?, CancellationToken)

```csharp
public Task DeleteRuntimeBackupStateAsClusterAdminAsync(string? physicalTenantId = null, CancellationToken ct = default)
```

Delete runtime backup state across physical tenants

Resets the runtime backup state of every partition of every physical tenant of the cluster, or of the one named by `physicalTenantId`, clearing all checkpoint info, backup info, checkpoint metadata, and backup ranges. Used when switching backup stores.

The request is all-or-nothing: a physical tenant whose state cannot be reset fails the whole request, and the resets that already succeeded on other tenants are not undone. Narrow the request with `physicalTenantId` to reset the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `DELETE /v2/backups/runtime/state` to act as a single physical tenant.

| Parameter          | Type                | Description |
| ------------------ | ------------------- | ----------- |
| `physicalTenantId` | `String`            |             |
| `ct`               | `CancellationToken` |             |

**Returns:** `Task`

#### DeleteUserAsync(Username, CancellationToken)

```csharp
public Task DeleteUserAsync(Username username, CancellationToken ct = default)
```

Delete user

Deletes a user.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `username` | `Username`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteUserExample(Username username)
{
    using var client = CamundaClient.Create();

    await client.DeleteUserAsync(username);
}
```

#### EvaluateConditionalsAsync(ConditionalEvaluationInstruction, CancellationToken)

```csharp
public Task<EvaluateConditionalResult> EvaluateConditionalsAsync(ConditionalEvaluationInstruction body, CancellationToken ct = default)
```

Evaluate root level conditional start events

Evaluates root-level conditional start events for process definitions. If the evaluation is successful, it will return the keys of all created process instances, along with their associated process definition key. Multiple root-level conditional start events of the same process definition can trigger if their conditions evaluate to true.

| Parameter | Type                               | Description |
| --------- | ---------------------------------- | ----------- |
| `body`    | `ConditionalEvaluationInstruction` |             |
| `ct`      | `CancellationToken`                |             |

**Returns:** `Task<EvaluateConditionalResult>`

**Example**

```csharp
public static async Task EvaluateConditionalsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.EvaluateConditionalsAsync(
        new ConditionalEvaluationInstruction());

    Console.WriteLine($"Result: {result}");
}
```

#### EvaluateExpressionAsync(ExpressionEvaluationRequest, CancellationToken)

```csharp
public Task<ExpressionEvaluationResult> EvaluateExpressionAsync(ExpressionEvaluationRequest body, CancellationToken ct = default)
```

Evaluate an expression

Evaluates a FEEL expression and returns the result. Supports references to tenant scoped cluster variables when a tenant ID is provided. Optionally, provide a `scopeKey` to make the variables of a specific process instance or element instance visible while evaluating the expression.

| Parameter | Type                          | Description |
| --------- | ----------------------------- | ----------- |
| `body`    | `ExpressionEvaluationRequest` |             |
| `ct`      | `CancellationToken`           |             |

**Returns:** `Task<ExpressionEvaluationResult>`

**Example**

```csharp
public static async Task EvaluateExpressionExample()
{
    using var client = CamundaClient.Create();

    var result = await client.EvaluateExpressionAsync(
        new ExpressionEvaluationRequest
        {
            Expression = "= 1 + 2",
        });

    Console.WriteLine($"Result: {result.Result}");
}
```

#### GetAgentDefinitionAsync(AgentDefinitionKey, ConsistencyOptions\<AgentDefinitionResult\>?, CancellationToken)

```csharp
public Task<AgentDefinitionResult> GetAgentDefinitionAsync(AgentDefinitionKey agentDefinitionKey, ConsistencyOptions<AgentDefinitionResult>? consistency = null, CancellationToken ct = default)
```

Get agent definition

Returns an agent definition by key.

| Parameter            | Type                                        | Description |
| -------------------- | ------------------------------------------- | ----------- |
| `agentDefinitionKey` | `AgentDefinitionKey`                        |             |
| `consistency`        | `ConsistencyOptions<AgentDefinitionResult>` |             |
| `ct`                 | `CancellationToken`                         |             |

**Returns:** `Task<AgentDefinitionResult>`

**Example**

```csharp
public static async Task GetAgentDefinitionExample(AgentDefinitionKey agentDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetAgentDefinitionAsync(agentDefinitionKey);
    Console.WriteLine($"Agent definition: {result.AgentDefinitionKey}, name: {result.Name}, type: {result.AgentType}");
}
```

#### GetAgentInstanceAsync(AgentInstanceKey, ConsistencyOptions\<AgentInstanceResult\>?, CancellationToken)

```csharp
public Task<AgentInstanceResult> GetAgentInstanceAsync(AgentInstanceKey agentInstanceKey, ConsistencyOptions<AgentInstanceResult>? consistency = null, CancellationToken ct = default)
```

Get agent instance

Returns agent instance as JSON.

| Parameter          | Type                                      | Description |
| ------------------ | ----------------------------------------- | ----------- |
| `agentInstanceKey` | `AgentInstanceKey`                        |             |
| `consistency`      | `ConsistencyOptions<AgentInstanceResult>` |             |
| `ct`               | `CancellationToken`                       |             |

**Returns:** `Task<AgentInstanceResult>`

**Example**

```csharp
public static async Task GetAgentInstanceExample(AgentInstanceKey agentInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetAgentInstanceAsync(agentInstanceKey);
    Console.WriteLine($"Agent instance: {result.AgentInstanceKey}, status: {result.Status}");
}
```

#### GetCaseAsync(CaseKey, ConsistencyOptions\<CaseResult\>?, CancellationToken)

```csharp
public Task<CaseResult> GetCaseAsync(CaseKey caseKey, ConsistencyOptions<CaseResult>? consistency = null, CancellationToken ct = default)
```

Get case

Returns the case with its stages and stage graph.

| Parameter     | Type                             | Description |
| ------------- | -------------------------------- | ----------- |
| `caseKey`     | `CaseKey`                        |             |
| `consistency` | `ConsistencyOptions<CaseResult>` |             |
| `ct`          | `CancellationToken`              |             |

**Returns:** `Task<CaseResult>`

**Example**

```csharp
public static async Task GetCaseExample(CaseKey caseKey)
{
    using var client = CamundaClient.Create();

    var caseResult = await client.GetCaseAsync(caseKey);

    Console.WriteLine(
        $"Case: {caseResult.CaseKey}, title: {caseResult.Title}, state: {caseResult.State}");
}
```

#### GetClusterExportingStatusAsync(CancellationToken)

```csharp
public Task<ExportingStatusResponse> GetClusterExportingStatusAsync(CancellationToken ct = default)
```

Get exporting status of the whole cluster

Returns the exporting status of the whole cluster, folded over the exporting status of every physical tenant. Only `PAUSED` and `SOFT_PAUSED` confirm that exporting is paused cluster-wide; every other value means at least one physical tenant is not paused, so callers should keep polling. A physical tenant that itself reports `MIXED` makes the whole cluster `MIXED`.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ExportingStatusResponse>`

**Example**

```csharp
public static async Task GetClusterExportingStatusExample()
{
    using var client = CamundaClient.Create();

    // Returns the aggregated exporting status across all physical tenants in the cluster.
    var result = await client.GetClusterExportingStatusAsync();
    Console.WriteLine($"Cluster exporting status: {result.Status}");
}
```

#### GetClusterRebalanceAsync(CancellationToken)

```csharp
public Task<ClusterBalanceResponse> GetClusterRebalanceAsync(CancellationToken ct = default)
```

Report the cluster's current leadership balance

Reports whether the cluster is currently balanced, the current leadership state of every partition, and what became of the last rebalance to finish. The last completed rebalance is held in memory by the coordinating broker, so none will be reported if the coordinator has moved or restarted since the last rebalance.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ClusterBalanceResponse>`

**Example**

```csharp
public static async Task GetClusterRebalanceExample()
{
    using var client = CamundaClient.Create();

    // Reports whether the cluster is currently balanced and the current leadership
    // state of each partition. Requires cluster-admin credentials.
    var result = await client.GetClusterRebalanceAsync();

    Console.WriteLine($"Balance state: {result.State}");
    foreach (var partition in result.Partitions)
    {
        Console.WriteLine($"  Partition {partition.PartitionId}: leader={partition.CurrentLeader}");
    }

    if (result.RunningRebalance is not null)
    {
        Console.WriteLine($"Rebalance in progress: started {result.RunningRebalance.StartedAt}");
    }
}
```

#### GetClusterStatusAsync(CancellationToken)

```csharp
public Task<ClusterStatusResponse> GetClusterStatusAsync(CancellationToken ct = default)
```

Get the status of the whole cluster

Checks the health status of the whole cluster, aggregated over all physical tenants. Returns `HEALTHY` when every physical tenant is healthy, `DOWN` when no physical tenant can process work, and `DEGRADED` in every other case. No per-tenant detail is reported; use `GET /cluster/v2/topology` for that.

This endpoint is public and requires no authentication, unlike `PATCH /cluster/v2/mode` below, which needs cluster-admin credentials.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ClusterStatusResponse>`

**Example**

```csharp
public static async Task GetClusterStatusExample()
{
    using var client = CamundaClient.Create();

    var status = await client.GetClusterStatusAsync();

    Console.WriteLine($"Cluster status: {status.Status}");
}
```

#### GetClusterUpgradeStatusAsync(CancellationToken)

```csharp
public Task<ClusterUpgradeStatusResponse> GetClusterUpgradeStatusAsync(CancellationToken ct = default)
```

Get the upgrade-readiness status of the whole cluster

Reports one overall upgrade-readiness status for the whole cluster, folded over every physical tenant and condition. `MIGRATED` only once every known condition has migrated for every known physical tenant; `MIGRATION_IN_PROGRESS` when at least one is confirmed not yet migrated; `UNKNOWN` otherwise (including before anything has been reported yet). No per-tenant or per-condition detail is reported here; see the `upgradeReadiness` actuator endpoint for that.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ClusterUpgradeStatusResponse>`

**Example**

```csharp
public static async Task GetClusterUpgradeStatusExample()
{
    using var client = CamundaClient.Create();

    // Reports one overall upgrade-readiness status for the whole cluster,
    // folded over every physical tenant and condition. MIGRATED only once
    // everything has migrated; MIGRATION_IN_PROGRESS while at least one
    // condition is confirmed not yet migrated.
    var status = await client.GetClusterUpgradeStatusAsync();

    Console.WriteLine($"Cluster upgrade-readiness: {status.Status}");
}
```

#### GetExportingStatusAsync(CancellationToken)

```csharp
public Task<ExportingStatusResponse> GetExportingStatusAsync(CancellationToken ct = default)
```

Get exporting status

Returns the exporting status of the physical tenant, aggregated over every replica of every one of its partitions.

Because pause and resume are applied to all replicas, the status is only a single phase if every replica reports that phase; otherwise it is `MIXED`, which means a pause or resume is still in flight or was only partially applied. Backup tooling should treat only `PAUSED` and `SOFT_PAUSED` as confirmation that exporting is paused.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ExportingStatusResponse>`

**Example**

```csharp
public static async Task GetExportingStatusExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetExportingStatusAsync();
    Console.WriteLine($"Status: {result.Status}");
}
```

#### GetFormByKeyAsync(FormKey, ConsistencyOptions\<FormResult\>?, CancellationToken)

```csharp
public Task<FormResult> GetFormByKeyAsync(FormKey formKey, ConsistencyOptions<FormResult>? consistency = null, CancellationToken ct = default)
```

Get form by key

Get a form by its unique form key.

| Parameter     | Type                             | Description |
| ------------- | -------------------------------- | ----------- |
| `formKey`     | `FormKey`                        |             |
| `consistency` | `ConsistencyOptions<FormResult>` |             |
| `ct`          | `CancellationToken`              |             |

**Returns:** `Task<FormResult>`

**Example**

```csharp
public static async Task GetFormByKeyExample(FormKey formKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetFormByKeyAsync(formKey);
    Console.WriteLine($"Form: {result.FormId}, version: {result.Version}");
}
```

#### GetGlobalTaskListenerAsync(GlobalListenerId, ConsistencyOptions\<GlobalTaskListenerResult\>?, CancellationToken)

```csharp
public Task<GlobalTaskListenerResult> GetGlobalTaskListenerAsync(GlobalListenerId id, ConsistencyOptions<GlobalTaskListenerResult>? consistency = null, CancellationToken ct = default)
```

Get global user task listener

Get a global user task listener by its id.

| Parameter     | Type                                           | Description |
| ------------- | ---------------------------------------------- | ----------- |
| `id`          | `GlobalListenerId`                             |             |
| `consistency` | `ConsistencyOptions<GlobalTaskListenerResult>` |             |
| `ct`          | `CancellationToken`                            |             |

**Returns:** `Task<GlobalTaskListenerResult>`

**Example**

```csharp
public static async Task GetGlobalTaskListenerExample(GlobalListenerId globalListenerId)
{
    using var client = CamundaClient.Create();

    var result = await client.GetGlobalTaskListenerAsync(
        globalListenerId);

    Console.WriteLine($"Task listener: {result.EventTypes}");
}
```

#### GetHistoryBackupAsync(BackupId, CancellationToken)

```csharp
public Task<HistoryBackupInfo> GetHistoryBackupAsync(BackupId backupId, CancellationToken ct = default)
```

Get history backup

Returns detailed status of the history backup with the given id.

Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `backupId` | `BackupId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task<HistoryBackupInfo>`

**Example**

```csharp
public static async Task GetHistoryBackupExample(BackupId backupId)
{
    using var client = CamundaClient.Create();

    var backup = await client.GetHistoryBackupAsync(backupId);

    // The aggregated state is derived from the state of every expected snapshot.
    Console.WriteLine($"History backup {backup.BackupId}: {backup.State}");
}
```

#### GetHistoryBackupAsClusterAdminAsync(BackupId, string?, CancellationToken)

```csharp
public Task<ClusterHistoryBackupInfo> GetHistoryBackupAsClusterAdminAsync(BackupId backupId, string? physicalTenantId = null, CancellationToken ct = default)
```

Get a history backup across physical tenants

Reports what every physical tenant of the cluster, or the one named by `physicalTenantId`, holds for the given backup id. There is no aggregated cluster-level state: a tenant that was reached and does not hold this backup reports `NOT_FOUND`, which is a successful observation rather than a failure.

The request is all-or-nothing: a physical tenant whose state cannot be read fails the whole request. Narrow the request with `physicalTenantId` to read the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Only available on clusters whose secondary storage is Elasticsearch or OpenSearch. Use `GET /v2/backups/history/{backupId}` to act as a single physical tenant.

| Parameter          | Type                | Description |
| ------------------ | ------------------- | ----------- |
| `backupId`         | `BackupId`          |             |
| `physicalTenantId` | `String`            |             |
| `ct`               | `CancellationToken` |             |

**Returns:** `Task<ClusterHistoryBackupInfo>`

#### GetRestoreStatusAsync(CancellationToken)

```csharp
public Task<RestoreStatusResponse> GetRestoreStatusAsync(CancellationToken ct = default)
```

Get the status of the restore that is currently in progress

Returns the status of the restore that is currently in progress, reported per broker and per partition. There is at most one restore in flight at any time. Once the restore has finished this endpoint returns 404; the per-partition detail is not retained after completion.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<RestoreStatusResponse>`

**Example**

```csharp
public static async Task GetRestoreStatusExample()
{
    using var client = CamundaClient.Create();

    // Poll this endpoint while the cluster is in recovery mode to track progress.
    var status = await client.GetRestoreStatusAsync();

    Console.WriteLine($"Restore {status.ChangeId}: {status.Status}");
}
```

#### GetRuntimeBackupAsync(BackupId, CancellationToken)

```csharp
public Task<BackupInfo> GetRuntimeBackupAsync(BackupId backupId, CancellationToken ct = default)
```

Get runtime backup

Returns detailed status of the runtime backup with the given id.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `backupId` | `BackupId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task<BackupInfo>`

**Example**

```csharp
public static async Task GetRuntimeBackupExample(BackupId backupId)
{
    using var client = CamundaClient.Create();

    var backup = await client.GetRuntimeBackupAsync(backupId);

    Console.WriteLine($"Backup {backup.BackupId}: {backup.State}");
    foreach (var partition in backup.Details)
    {
        Console.WriteLine($"  Partition {partition.PartitionId}: {partition.State}");
    }
}
```

#### GetRuntimeBackupAsClusterAdminAsync(BackupId, string?, CancellationToken)

```csharp
public Task<ClusterRuntimeBackupInfo> GetRuntimeBackupAsClusterAdminAsync(BackupId backupId, string? physicalTenantId = null, CancellationToken ct = default)
```

Get a runtime backup across physical tenants

Reports what every physical tenant of the cluster, or the one named by `physicalTenantId`, holds for the given backup id, plus the state aggregated over all of them. A tenant that was reached and does not hold this backup reports `DOES_NOT_EXIST`, which is a successful observation rather than a failure — so a backup only some tenants hold aggregates to `INCOMPLETE`, the same way a backup only some partitions hold does within one tenant.

The request is all-or-nothing: a physical tenant whose state cannot be read fails the whole request. Narrow the request with `physicalTenantId` to read the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `GET /v2/backups/runtime/{backupId}` to act as a single physical tenant.

| Parameter          | Type                | Description |
| ------------------ | ------------------- | ----------- |
| `backupId`         | `BackupId`          |             |
| `physicalTenantId` | `String`            |             |
| `ct`               | `CancellationToken` |             |

**Returns:** `Task<ClusterRuntimeBackupInfo>`

#### GetRuntimeBackupStateAsync(CancellationToken)

```csharp
public Task<RuntimeBackupState> GetRuntimeBackupStateAsync(CancellationToken ct = default)
```

Get runtime backup state

Returns the current checkpoint and backup state of every partition of the physical tenant. Unlike the `backupRuntime` actuator, this fails the whole request if the checkpoint state or the backup ranges cannot be retrieved from any partition, instead of silently returning an empty section.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<RuntimeBackupState>`

**Example**

```csharp
public static async Task GetRuntimeBackupStateExample()
{
    using var client = CamundaClient.Create();

    var state = await client.GetRuntimeBackupStateAsync();

    foreach (var checkpoint in state.CheckpointStates)
    {
        Console.WriteLine(
            $"Partition {checkpoint.PartitionId} checkpoint {checkpoint.CheckpointId} ({checkpoint.CheckpointType})");
    }
    foreach (var range in state.Ranges)
    {
        Console.WriteLine(
            $"Partition {range.PartitionId} range: {range.Start?.CheckpointId} -> {range.End?.CheckpointId}");
    }
}
```

#### GetRuntimeBackupStateAsClusterAdminAsync(string?, CancellationToken)

```csharp
public Task<ClusterRuntimeBackupState> GetRuntimeBackupStateAsClusterAdminAsync(string? physicalTenantId = null, CancellationToken ct = default)
```

Get runtime backup state across physical tenants

Reports the checkpoint and backup state of every partition of every physical tenant of the cluster, or of the one named by `physicalTenantId`, grouped by physical tenant. Checkpoint ids and log positions only mean anything within one physical tenant's partitions, so nothing is aggregated across tenants.

The request is all-or-nothing: a physical tenant whose state cannot be read fails the whole request rather than contributing an empty section, which an operator making a delete or restore decision could not tell apart from "nothing to report yet". Narrow the request with `physicalTenantId` to read the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `GET /v2/backups/runtime/state` to act as a single physical tenant.

| Parameter          | Type                | Description |
| ------------------ | ------------------- | ----------- |
| `physicalTenantId` | `String`            |             |
| `ct`               | `CancellationToken` |             |

**Returns:** `Task<ClusterRuntimeBackupState>`

#### GetStatusAsync(CancellationToken)

```csharp
public Task GetStatusAsync(CancellationToken ct = default)
```

Get physical tenant status

Checks the health status of the default physical tenant by verifying if there's at least one partition of its group with a healthy leader. This endpoint is scoped to the default physical tenant only: it is available unprefixed and at `/physical-tenants/default/v2/status`, but not for any other physical tenant id (`/physical-tenants/{id}/v2/status` returns 404 for every other id, whether or not a physical tenant with that id exists). On a cluster with only the default physical tenant this endpoint answers the same question as `/cluster/v2/status`, though not with the same response: `/cluster/v2/status` reports its status in a body and so also distinguishes a degraded tenant from a healthy one. Use `/cluster/v2/status` for the aggregated status of the whole cluster, or `/physical-tenants/{id}/v2/topology` for the health of a specific physical tenant's partitions.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task GetStatusExample()
{
    using var client = CamundaClient.Create();

    await client.GetStatusAsync();
    Console.WriteLine("Cluster is healthy");
}
```

#### GetSystemConfigurationAsync(CancellationToken)

```csharp
public Task<SystemConfigurationResponse> GetSystemConfigurationAsync(CancellationToken ct = default)
```

System configuration (alpha)

Returns the current system configuration. The response is an envelope that groups settings by feature area.

This endpoint is an alpha feature and may be subject to change in future releases.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<SystemConfigurationResponse>`

**Example**

```csharp
public static async Task GetSystemConfigurationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetSystemConfigurationAsync();
    Console.WriteLine($"System config: {result}");
}
```

#### GetUserAsync(Username, ConsistencyOptions\<UserResult\>?, CancellationToken)

```csharp
public Task<UserResult> GetUserAsync(Username username, ConsistencyOptions<UserResult>? consistency = null, CancellationToken ct = default)
```

Get user

Get a user by its username.

| Parameter     | Type                             | Description |
| ------------- | -------------------------------- | ----------- |
| `username`    | `Username`                       |             |
| `consistency` | `ConsistencyOptions<UserResult>` |             |
| `ct`          | `CancellationToken`              |             |

**Returns:** `Task<UserResult>`

#### ListHistoryBackupsAsync(BackupIdPrefix?, bool?, CancellationToken)

```csharp
public Task<object> ListHistoryBackupsAsync(BackupIdPrefix? prefix = null, bool? verbose = null, CancellationToken ct = default)
```

List history backups

Returns a list of all available history backups of the physical tenant, with their state and additional info, most recent first by snapshot start time.

Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

| Parameter | Type                       | Description |
| --------- | -------------------------- | ----------- |
| `prefix`  | `Nullable<BackupIdPrefix>` |             |
| `verbose` | `Nullable<Boolean>`        |             |
| `ct`      | `CancellationToken`        |             |

**Returns:** `Task<Object>`

**Example**

```csharp
public static async Task ListHistoryBackupsExample()
{
    using var client = CamundaClient.Create();

    // `prefix` must end in a single '*'. Omit it to list every history backup.
    var backups = await client.ListHistoryBackupsAsync(
        BackupIdPrefix.AssumeExists("10*"));

    Console.WriteLine($"History backups: {backups}");
}
```

#### ListHistoryBackupsAsClusterAdminAsync(string?, BackupIdPrefix?, bool?, CancellationToken)

```csharp
public Task<object> ListHistoryBackupsAsClusterAdminAsync(string? physicalTenantId = null, BackupIdPrefix? prefix = null, bool? verbose = null, CancellationToken ct = default)
```

List history backups across physical tenants

Lists the history backups of every physical tenant of the cluster, or of the one named by `physicalTenantId`, grouped by backup id. A backup id that only some physical tenants hold is a supported outcome rather than a degraded one, so only the tenants that hold it are listed under it.

The request is all-or-nothing: a physical tenant whose backups cannot be read fails the whole request rather than silently dropping out of the listing. Narrow the request with `physicalTenantId` to list the backups of the tenants that can still be read.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Only available on clusters whose secondary storage is Elasticsearch or OpenSearch. Use `GET /v2/backups/history` to act as a single physical tenant.

| Parameter          | Type                       | Description |
| ------------------ | -------------------------- | ----------- |
| `physicalTenantId` | `String`                   |             |
| `prefix`           | `Nullable<BackupIdPrefix>` |             |
| `verbose`          | `Nullable<Boolean>`        |             |
| `ct`               | `CancellationToken`        |             |

**Returns:** `Task<Object>`

#### ListRuntimeBackupsAsync(BackupIdPrefix?, CancellationToken)

```csharp
public Task<object> ListRuntimeBackupsAsync(BackupIdPrefix? prefix = null, CancellationToken ct = default)
```

List runtime backups

Returns a list of all available runtime backups of the physical tenant, with their state and additional info, sorted in descending order of backupId.

| Parameter | Type                       | Description |
| --------- | -------------------------- | ----------- |
| `prefix`  | `Nullable<BackupIdPrefix>` |             |
| `ct`      | `CancellationToken`        |             |

**Returns:** `Task<Object>`

**Example**

```csharp
public static async Task ListRuntimeBackupsExample()
{
    using var client = CamundaClient.Create();

    // `prefix` must end in a single '*'. Omit it to list every backup.
    var backups = await client.ListRuntimeBackupsAsync(
        BackupIdPrefix.AssumeExists("10*"));

    Console.WriteLine($"Runtime backups: {backups}");
}
```

#### ListRuntimeBackupsAsClusterAdminAsync(string?, BackupIdPrefix?, CancellationToken)

```csharp
public Task<object> ListRuntimeBackupsAsClusterAdminAsync(string? physicalTenantId = null, BackupIdPrefix? prefix = null, CancellationToken ct = default)
```

List runtime backups across physical tenants

Lists the runtime backups of every physical tenant of the cluster, or of the one named by `physicalTenantId`, grouped by backup id. Every group reports every targeted tenant, including the ones holding nothing for that id, so a backup only some tenants hold aggregates to `INCOMPLETE` here exactly as it does when looked up directly — the state of a listed group can be trusted to say whether the cluster can be restored from it. A backup id that only some physical tenants hold is a supported outcome rather than a degraded one; tenants that generate their own backup ids never share one, so in that mode each backup forms its own group and the other tenants report `DOES_NOT_EXIST` under it.

The request is all-or-nothing: a physical tenant whose backups cannot be read fails the whole request rather than silently dropping out of the listing. Narrow the request with `physicalTenantId` to list the backups of the tenants that can still be read.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `GET /v2/backups/runtime` to act as a single physical tenant.

| Parameter          | Type                       | Description |
| ------------------ | -------------------------- | ----------- |
| `physicalTenantId` | `String`                   |             |
| `prefix`           | `Nullable<BackupIdPrefix>` |             |
| `ct`               | `CancellationToken`        |             |

**Returns:** `Task<Object>`

#### ListSecretsAsync(SecretListRequest?, CancellationToken)

```csharp
public Task<SecretListResult> ListSecretsAsync(SecretListRequest? body = null, CancellationToken ct = default)
```

List secrets

List the `camunda.secrets.*` references known for the caller's physical tenant.

Only references the caller holds `SECRET:READ` on are returned. This endpoint never returns secret values, only the reference names.

The references are read from the secret stores configured for the caller's physical tenant. A store may hold names outside the reference name charset (for example one containing a dot); those are omitted, since `/secrets/resolve` would reject them and no permission can be granted on them.

A returned reference is usable verbatim with `/secrets/resolve`, although a secret that its store does not report as `ACTIVE` may fail to resolve there. In a FEEL expression, however, a name that is not a bare identifier has to be backtick-escaped, since FEEL reads a bare dash as the minus operator: a listed `camunda.secrets.db-password` is written `` =camunda.secrets.`db-password` `` in a BPMN input mapping.

Pass `filter.status` to list only the secrets in the matching states, either as a single status or with the advanced operators (`$in`, `$neq`, ...). A store that does not report states reports every secret as `ACTIVE`, so a filter that excludes `ACTIVE` returns nothing from it. The status filter does not widen access: a reference the caller may not read is never returned, with or without a filter.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `body`    | `SecretListRequest` |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<SecretListResult>`

**Example**

```csharp
public static async Task ListSecretsExample()
{
    using var client = CamundaClient.Create();

    // The request body is reserved for future filtering options and currently
    // takes no properties.
    var result = await client.ListSecretsAsync(new SecretListRequest());

    // Only the references are returned — never the secret values. Use
    // ResolveSecretsAsync to fetch a value when one is actually needed.
    foreach (var reference in result.References)
    {
        Console.WriteLine($"Secret available: {reference}");
    }
}
```

#### PauseClusterExportingAsync(bool?, CancellationToken)

```csharp
public Task PauseClusterExportingAsync(bool? soft = null, CancellationToken ct = default)
```

Pause exporting across the whole cluster

Pauses exporting on every physical tenant of the cluster in one call. With `soft=true`, every physical tenant is soft-paused instead.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `soft`    | `Nullable<Boolean>` |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task PauseClusterExportingExample()
{
    using var client = CamundaClient.Create();

    // With `soft: true` exporting keeps running but its position is not committed,
    // so the log is still not compacted — use it when exporting must keep
    // progressing across all physical tenants, for example while a cluster backup is taken.
    await client.PauseClusterExportingAsync(soft: true);
}
```

#### PauseExportingAsync(bool?, CancellationToken)

```csharp
public Task PauseExportingAsync(bool? soft = null, CancellationToken ct = default)
```

Pause exporting

Pauses exporting on all partitions of the physical tenant. While paused, exported records are not committed, so the log is not compacted for the affected partitions.

With `soft=true`, exporting continues to run but its position is not committed, so the state after resuming is identical to a hard pause; use this variant when exporting must keep progressing (e.g. to avoid falling behind) while still preventing log compaction, such as during a backup.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `soft`    | `Nullable<Boolean>` |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task PauseExportingExample()
{
    using var client = CamundaClient.Create();

    // With `soft: true` exporting keeps running but its position is not committed,
    // so the log is still not compacted — use it when exporting must keep
    // progressing, for example while a backup is taken.
    await client.PauseExportingAsync(soft: true);
}
```

#### ResolveSecretsAsync(SecretResolveRequest, CancellationToken)

```csharp
public Task<SecretResolveResult> ResolveSecretsAsync(SecretResolveRequest body, CancellationToken ct = default)
```

Resolve secrets

Resolve a deduplicated batch of `camunda.secrets.*` references for the caller's physical tenant in a single round-trip.

Each reference is authorized and resolved independently. For valid requests, the endpoint always responds with HTTP 200: successfully resolved references are returned in `resolved`, while references that could not be resolved (for example not found, malformed or over-long, or the caller lacks `SECRET:REVEAL` on that reference) are returned in `errors`. A failure of one reference never fails the others. Only structurally invalid requests are rejected with HTTP 400: a missing or non-array `references` field, more than 20 references, or a null entry.

References are resolved against the secret stores configured for the caller's physical tenant, served from the gateway's secret cache when the value is already cached and read from the store otherwise.

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `body`    | `SecretResolveRequest` |             |
| `ct`      | `CancellationToken`    |             |

**Returns:** `Task<SecretResolveResult>`

**Example**

```csharp
public static async Task ResolveSecretsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.ResolveSecretsAsync(new SecretResolveRequest
    {
        References = new List<string>
        {
            "camunda.secrets.myApiToken",
            "camunda.secrets.dbPassword",
        },
    });

    // Successfully resolved references are returned in Resolved; references that
    // could not be resolved are returned in Errors, each with a typed error code.
    // Never log resolved.Value — it holds secret material. Pass it directly to the
    // consumer that needs it (HTTP client, DB driver, ...) instead.
    foreach (var resolved in result.Resolved)
    {
        Console.WriteLine($"Resolved {resolved.Reference} (value redacted)");
        UseSecret(resolved.Value);
    }

    foreach (var error in result.Errors)
    {
        Console.WriteLine($"Failed to resolve {error.Reference}: {error.Code} - {error.Message}");
    }
}

// Hands the resolved secret to whatever needs it, without logging it.
private static void UseSecret(string value) { }
```

#### RestoreAsync(RestoreRequest, bool?, CancellationToken)

```csharp
public Task<ClusterRestoreResponse> RestoreAsync(RestoreRequest body, bool? dryRun = null, CancellationToken ct = default)
```

Restore from a backup

Restores the cluster from a backup. The restore is described either by a single backup ID or by a time range (`from`/`to`) that selects the backups to restore. This endpoint is only accessible while the cluster is in recovery mode; requests are rejected otherwise. The request is validated and acknowledged, but the restore itself is performed asynchronously.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `body`    | `RestoreRequest`    |             |
| `dryRun`  | `Nullable<Boolean>` |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ClusterRestoreResponse>`

#### RestoreAsClusterAdminAsync(ClusterRestoreRequest, string?, bool?, CancellationToken)

```csharp
public Task<ClusterRestoreResponse> RestoreAsClusterAdminAsync(ClusterRestoreRequest body, string? physicalTenantId = null, bool? dryRun = null, CancellationToken ct = default)
```

Restore one or every physical tenant from a backup

Restores physical tenants from backups. The restore is described either by a list of backup IDs or by a time range (`from`/`to`) that selects the backups to restore. Restores are only accepted while the targeted physical tenants are in recovery mode; requests are rejected otherwise. The request is validated and acknowledged, but the restore itself is performed asynchronously.

If the `physicalTenantId` parameter is provided, only that physical tenant is restored and `overrides` must be omitted.

If it is not provided, every physical tenant of the cluster is restored: those named in `overrides` with their own backup selection, all others with the selection at the top level of the request body.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here.

| Parameter          | Type                    | Description |
| ------------------ | ----------------------- | ----------- |
| `body`             | `ClusterRestoreRequest` |             |
| `physicalTenantId` | `String`                |             |
| `dryRun`           | `Nullable<Boolean>`     |             |
| `ct`               | `CancellationToken`     |             |

**Returns:** `Task<ClusterRestoreResponse>`

**Example**

```csharp
public static async Task RestoreAsClusterAdminExample()
{
    using var client = CamundaClient.Create();

    // The cluster must be in recovery mode before a restore is accepted.
    // Use physicalTenantId to restore a single physical tenant; omit it to
    // restore every physical tenant. Pass dryRun: true to validate the
    // request and inspect the plan without applying it.
    // Provide either a list of backup IDs (one per partition) or a time
    // range (From/To), but not both.
    var change = await client.RestoreAsClusterAdminAsync(
        new ClusterRestoreRequest
        {
            BackupIds = new List<long> { 100, 101 },
        },
        physicalTenantId: "default",
        dryRun: true);

    Console.WriteLine($"Cluster change {change.ChangeId}:");
    foreach (var group in change.PlannedChanges)
    {
        var tenant = group.PhysicalTenantId is null ? "cluster-wide" : group.PhysicalTenantId;
        Console.WriteLine($"  {tenant}: {group.Operations.Count} operation(s)");
    }
}
```

#### ResumeClusterExportingAsync(CancellationToken)

```csharp
public Task ResumeClusterExportingAsync(CancellationToken ct = default)
```

Resume exporting across the whole cluster

Resumes exporting on every physical tenant of the cluster in one call, after a pause or soft pause.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task ResumeClusterExportingExample()
{
    using var client = CamundaClient.Create();

    await client.ResumeClusterExportingAsync();
}
```

#### ResumeExportingAsync(CancellationToken)

```csharp
public Task ResumeExportingAsync(CancellationToken ct = default)
```

Resume exporting

Resumes exporting on all partitions of the physical tenant after a pause or soft pause.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task ResumeExportingExample()
{
    using var client = CamundaClient.Create();

    await client.ResumeExportingAsync();
}
```

#### SearchAgentDefinitionsAsync(AgentDefinitionSearchQuery?, ConsistencyOptions\<AgentDefinitionSearchQueryResult\>?, CancellationToken)

```csharp
public Task<AgentDefinitionSearchQueryResult> SearchAgentDefinitionsAsync(AgentDefinitionSearchQuery? body = null, ConsistencyOptions<AgentDefinitionSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search agent definitions

Search for agent definitions based on given criteria.

| Parameter     | Type                                                   | Description |
| ------------- | ------------------------------------------------------ | ----------- |
| `body`        | `AgentDefinitionSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<AgentDefinitionSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                    |             |

**Returns:** `Task<AgentDefinitionSearchQueryResult>`

**Example**

```csharp
public static async Task SearchAgentDefinitionsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchAgentDefinitionsAsync(new AgentDefinitionSearchQuery
    {
        Filter = new AgentDefinitionFilter
        {
            AgentType = AgentDefinitionTypeEnum.AIAGENTTASK,
        },
        Page = new LimitPagination
        {
            Limit = 50,
        },
    });

    foreach (var def in result.Items)
    {
        Console.WriteLine($"Agent definition: {def.AgentDefinitionKey}, name: {def.Name}, type: {def.AgentType}");
    }
}
```

#### SearchAgentInstanceHistoryAsync(AgentInstanceKey, AgentInstanceHistorySearchQuery?, ConsistencyOptions\<AgentInstanceHistorySearchQueryResult\>?, CancellationToken)

```csharp
public Task<AgentInstanceHistorySearchQueryResult> SearchAgentInstanceHistoryAsync(AgentInstanceKey agentInstanceKey, AgentInstanceHistorySearchQuery? body = null, ConsistencyOptions<AgentInstanceHistorySearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search agent instance history

Searches the conversation history of an agent instance. Committed items are returned by default.

| Parameter          | Type                                                        | Description |
| ------------------ | ----------------------------------------------------------- | ----------- |
| `agentInstanceKey` | `AgentInstanceKey`                                          |             |
| `body`             | `AgentInstanceHistorySearchQuery`                           |             |
| `consistency`      | `ConsistencyOptions<AgentInstanceHistorySearchQueryResult>` |             |
| `ct`               | `CancellationToken`                                         |             |

**Returns:** `Task<AgentInstanceHistorySearchQueryResult>`

**Example**

```csharp
public static async Task SearchAgentInstanceHistoryExample(AgentInstanceKey agentInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.SearchAgentInstanceHistoryAsync(
        agentInstanceKey,
        new AgentInstanceHistorySearchQuery
        {
            Sort = new List<AgentInstanceHistorySearchQuerySortRequest>
            {
                new AgentInstanceHistorySearchQuerySortRequest
                {
                    Field = AgentInstanceHistorySearchQuerySortRequestField.ProducedAt,
                    Order = SortOrderEnum.ASC,
                },
            },
            Page = new LimitPagination { Limit = 20 },
        });

    foreach (var item in result.Items)
    {
        Console.WriteLine($"{item.HistoryItemKey} ({item.Role})");
    }
}
```

#### SearchAgentInstancesAsync(AgentInstanceSearchQuery?, ConsistencyOptions\<AgentInstanceSearchQueryResult\>?, CancellationToken)

```csharp
public Task<AgentInstanceSearchQueryResult> SearchAgentInstancesAsync(AgentInstanceSearchQuery? body = null, ConsistencyOptions<AgentInstanceSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search agent instances

Search for agent instances based on given criteria.

| Parameter     | Type                                                 | Description |
| ------------- | ---------------------------------------------------- | ----------- |
| `body`        | `AgentInstanceSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<AgentInstanceSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                  |             |

**Returns:** `Task<AgentInstanceSearchQueryResult>`

**Example**

```csharp
public static async Task SearchAgentInstancesExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchAgentInstancesAsync(new AgentInstanceSearchQuery());

    foreach (var instance in result.Items)
    {
        Console.WriteLine($"Agent instance: {instance.AgentInstanceKey}, status: {instance.Status}");
    }
}
```

#### SearchCasesAsync(CaseSearchQuery?, ConsistencyOptions\<CaseSearchQueryResult\>?, CancellationToken)

```csharp
public Task<CaseSearchQueryResult> SearchCasesAsync(CaseSearchQuery? body = null, ConsistencyOptions<CaseSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search cases

Search for cases based on given criteria. Each case is returned with its stages.

| Parameter     | Type                                        | Description |
| ------------- | ------------------------------------------- | ----------- |
| `body`        | `CaseSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<CaseSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                         |             |

**Returns:** `Task<CaseSearchQueryResult>`

**Example**

```csharp
public static async Task SearchCasesExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchCasesAsync(new CaseSearchQuery
    {
        Filter = new CaseFilter
        {
            State = CaseStateEnum.ACTIVE,
        },
        Page = new LimitPagination
        {
            Limit = 50,
        },
    });

    foreach (var caseResult in result.Items)
    {
        Console.WriteLine(
            $"Case: {caseResult.CaseKey}, title: {caseResult.Title}, state: {caseResult.State}");
    }
}
```

#### SearchGlobalTaskListenersAsync(GlobalTaskListenerSearchQueryRequest?, ConsistencyOptions\<GlobalTaskListenerSearchQueryResult\>?, CancellationToken)

```csharp
public Task<GlobalTaskListenerSearchQueryResult> SearchGlobalTaskListenersAsync(GlobalTaskListenerSearchQueryRequest? body = null, ConsistencyOptions<GlobalTaskListenerSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search global user task listeners

Search for global user task listeners based on given criteria.

| Parameter     | Type                                                      | Description |
| ------------- | --------------------------------------------------------- | ----------- |
| `body`        | `GlobalTaskListenerSearchQueryRequest`                    |             |
| `consistency` | `ConsistencyOptions<GlobalTaskListenerSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                       |             |

**Returns:** `Task<GlobalTaskListenerSearchQueryResult>`

**Example**

```csharp
public static async Task SearchGlobalTaskListenersExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchGlobalTaskListenersAsync(
        new GlobalTaskListenerSearchQueryRequest());

    foreach (var listener in result.Items)
    {
        Console.WriteLine($"Listener: {listener.Id}");
    }
}
```

#### SearchUsersAsync(UserSearchQueryRequest?, ConsistencyOptions\<UserSearchResult\>?, CancellationToken)

```csharp
public Task<UserSearchResult> SearchUsersAsync(UserSearchQueryRequest? body = null, ConsistencyOptions<UserSearchResult>? consistency = null, CancellationToken ct = default)
```

Search users

Search for users based on given criteria.

| Parameter     | Type                                   | Description |
| ------------- | -------------------------------------- | ----------- |
| `body`        | `UserSearchQueryRequest`               |             |
| `consistency` | `ConsistencyOptions<UserSearchResult>` |             |
| `ct`          | `CancellationToken`                    |             |

**Returns:** `Task<UserSearchResult>`

#### SyncRuntimeBackupStateAsync(CancellationToken)

```csharp
public Task<RuntimeBackupState> SyncRuntimeBackupStateAsync(CancellationToken ct = default)
```

Force-write runtime backup state

Force-writes the checkpoint and backup metadata of every partition of the physical tenant to the backup store, independent of any backup being taken or confirmed, and returns the updated state.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<RuntimeBackupState>`

**Example**

```csharp
public static async Task SyncRuntimeBackupStateExample()
{
    using var client = CamundaClient.Create();

    // Force-writes checkpoint and backup metadata of every partition to the backup
    // store, independent of any backup being taken, and returns the updated state.
    var state = await client.SyncRuntimeBackupStateAsync();

    Console.WriteLine($"Synced {state.BackupStates.Count} partition backup states");
}
```

#### SyncRuntimeBackupStateAsClusterAdminAsync(string?, CancellationToken)

```csharp
public Task<ClusterRuntimeBackupState> SyncRuntimeBackupStateAsClusterAdminAsync(string? physicalTenantId = null, CancellationToken ct = default)
```

Force-write runtime backup state across physical tenants

Force-writes the checkpoint and backup metadata of every partition of every physical tenant of the cluster, or of the one named by `physicalTenantId`, to that tenant's backup store, independent of any backup being taken or confirmed, and returns the updated state per physical tenant.

The request is all-or-nothing: a physical tenant whose metadata cannot be written fails the whole request, and the writes that already succeeded on other tenants are not undone. The operation is idempotent, so retrying the same call is the correct remedy. Narrow the request with `physicalTenantId` to write the tenants that can still be reached.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `POST /v2/backups/runtime/state/sync` to act as a single physical tenant.

| Parameter          | Type                | Description |
| ------------------ | ------------------- | ----------- |
| `physicalTenantId` | `String`            |             |
| `ct`               | `CancellationToken` |             |

**Returns:** `Task<ClusterRuntimeBackupState>`

#### TakeHistoryBackupAsync(TakeHistoryBackupRequest, CancellationToken)

```csharp
public Task<TakeHistoryBackupResponse> TakeHistoryBackupAsync(TakeHistoryBackupRequest body, CancellationToken ct = default)
```

Take a history backup

Triggers a backup of the physical tenant's history, by scheduling a snapshot of every secondary storage index it owns.

Unlike runtime backups, history backups have no generated-id mode: `backupId` is always required.

Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

| Parameter | Type                       | Description |
| --------- | -------------------------- | ----------- |
| `body`    | `TakeHistoryBackupRequest` |             |
| `ct`      | `CancellationToken`        |             |

**Returns:** `Task<TakeHistoryBackupResponse>`

**Example**

```csharp
public static async Task TakeHistoryBackupExample(BackupId backupId)
{
    using var client = CamundaClient.Create();

    // Backups are logically ordered by id, so each successive backup must use a
    // higher id than the previous one.
    var backup = await client.TakeHistoryBackupAsync(
        new TakeHistoryBackupRequest { BackupId = backupId });

    Console.WriteLine($"Scheduled history backup {backup.BackupId}");
    foreach (var snapshot in backup.ScheduledSnapshots)
    {
        Console.WriteLine($"  {snapshot}");
    }
}
```

#### TakeHistoryBackupAsClusterAdminAsync(TakeHistoryBackupRequest, string?, CancellationToken)

```csharp
public Task<ClusterTakeHistoryBackupResponse> TakeHistoryBackupAsClusterAdminAsync(TakeHistoryBackupRequest body, string? physicalTenantId = null, CancellationToken ct = default)
```

Take a history backup on one or every physical tenant

Triggers a history backup on every physical tenant of the cluster, or on the one named by `physicalTenantId`. Every targeted tenant uses the same caller-supplied `backupId`, but the backups are independent: they are neither coordinated nor rolled back together.

The request is all-or-nothing: the `backupId` is checked on every targeted tenant before any snapshot is scheduled, so a tenant that already holds this id, or that cannot be reached, fails the whole request and no backup is started anywhere. There is no aggregated cluster-level state in the response.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Only available on clusters whose secondary storage is Elasticsearch or OpenSearch. Use `POST /v2/backups/history` to act as a single physical tenant.

| Parameter          | Type                       | Description |
| ------------------ | -------------------------- | ----------- |
| `body`             | `TakeHistoryBackupRequest` |             |
| `physicalTenantId` | `String`                   |             |
| `ct`               | `CancellationToken`        |             |

**Returns:** `Task<ClusterTakeHistoryBackupResponse>`

#### TakeRuntimeBackupAsync(TakeRuntimeBackupRequest?, CancellationToken)

```csharp
public Task<TakeRuntimeBackupResponse> TakeRuntimeBackupAsync(TakeRuntimeBackupRequest? body = null, CancellationToken ct = default)
```

Take a runtime backup

Triggers a backup of runtime data on all partitions of the physical tenant.

The `backupId` must be omitted if continuous backups and/or a backup or checkpoint schedule is enabled for the physical tenant, as the id is generated automatically. Otherwise, `backupId` is required. Physical tenants with an Elasticsearch or OpenSearch secondary storage always require a `backupId`, even with continuous backups enabled.

| Parameter | Type                       | Description |
| --------- | -------------------------- | ----------- |
| `body`    | `TakeRuntimeBackupRequest` |             |
| `ct`      | `CancellationToken`        |             |

**Returns:** `Task<TakeRuntimeBackupResponse>`

**Example**

```csharp
public static async Task TakeRuntimeBackupExample(BackupId backupId)
{
    using var client = CamundaClient.Create();

    // Omit `BackupId` when continuous backups or a backup/checkpoint schedule is
    // enabled for the physical tenant — the id is then generated by the cluster.
    // Otherwise `BackupId` is required and must be higher than any existing one.
    var backup = await client.TakeRuntimeBackupAsync(
        new TakeRuntimeBackupRequest { BackupId = backupId });

    Console.WriteLine($"Scheduled backup {backup.BackupId}");
}
```

#### TakeRuntimeBackupAsClusterAdminAsync(TakeRuntimeBackupRequest?, string?, CancellationToken)

```csharp
public Task<ClusterTakeRuntimeBackupResponse> TakeRuntimeBackupAsClusterAdminAsync(TakeRuntimeBackupRequest? body = null, string? physicalTenantId = null, CancellationToken ct = default)
```

Take a runtime backup on one or every physical tenant

Triggers a runtime backup on every physical tenant of the cluster, or on the one named by `physicalTenantId`. A cluster-wide backup is a set of independent per-tenant backups, not an atomic snapshot of the cluster: they are neither coordinated nor rolled back together, and each tenant stores its own, so the same `backupId` can be used for all of them.

Every targeted physical tenant must be in the same backup-id mode. `backupId` must be omitted when every targeted tenant generates its own ids (because continuous backups and/or a backup or checkpoint schedule is enabled for it), and is required when none of them does. Tenants with an Elasticsearch or OpenSearch secondary storage never generate their own ids, even with continuous backups enabled. A cluster whose targeted tenants mix the two modes is rejected with 400 and has to be driven one tenant at a time through `POST /v2/backups/runtime`. In generated-id mode each tenant generates its own id, so the response reports an id per physical tenant rather than one for the cluster.

The trigger is all-or-error, and never silent about a partial trigger: if any targeted tenant cannot be triggered the response carries an error status, but its body still lists every targeted tenant — which ones were triggered, under which `backupId` to monitor or delete them, and why the others failed. Nothing is rolled back, so the backups that were triggered keep running and have to be deleted explicitly. A request rejected before any tenant was triggered answers with a problem detail instead, and nothing is running.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `POST /v2/backups/runtime` to act as a single physical tenant.

| Parameter          | Type                       | Description |
| ------------------ | -------------------------- | ----------- |
| `body`             | `TakeRuntimeBackupRequest` |             |
| `physicalTenantId` | `String`                   |             |
| `ct`               | `CancellationToken`        |             |

**Returns:** `Task<ClusterTakeRuntimeBackupResponse>`

#### TriggerClusterRebalanceAsync(ClusterRebalanceRequest?, bool?, CancellationToken)

```csharp
public Task<ClusterBalanceResponse> TriggerClusterRebalanceAsync(ClusterRebalanceRequest? body = null, bool? dryRun = null, CancellationToken ct = default)
```

Trigger a cluster-wide leadership rebalance

Transfers leadership of every partition that is not led by its highest-priority replica towards that replica, one partition at a time. Returns as soon as the rebalance has been accepted (poll `GET /cluster/v2/rebalance` to monitor progress).

Each rebalance can specify overrides for the configured rebalance settings (e.g. maximum replication lag to allow). An absent request body means "use the configured settings".

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here.

| Parameter | Type                      | Description |
| --------- | ------------------------- | ----------- |
| `body`    | `ClusterRebalanceRequest` |             |
| `dryRun`  | `Nullable<Boolean>`       |             |
| `ct`      | `CancellationToken`       |             |

**Returns:** `Task<ClusterBalanceResponse>`

**Example**

```csharp
public static async Task TriggerClusterRebalanceExample()
{
    using var client = CamundaClient.Create();

    // Transfers leadership of every partition towards its highest-priority replica,
    // one at a time. Requires cluster-admin credentials, not Orchestration Cluster
    // user credentials. Poll GetClusterRebalanceAsync to monitor progress.
    var result = await client.TriggerClusterRebalanceAsync(
        new ClusterRebalanceRequest
        {
            ReplicationLagThreshold = 1_000_000,
            MaxTransferAttempts = 3,
        });

    Console.WriteLine($"Rebalance state: {result.State}");
    foreach (var partition in result.Partitions)
    {
        Console.WriteLine($"  Partition {partition.PartitionId}: leader={partition.CurrentLeader}");
    }
}
```

#### UpdateAgentInstanceAsync(AgentInstanceKey, AgentInstanceUpdateRequest, CancellationToken)

```csharp
public Task<AgentInstanceUpdateResult> UpdateAgentInstanceAsync(AgentInstanceKey agentInstanceKey, AgentInstanceUpdateRequest body, CancellationToken ct = default)
```

Update agent instance

Updates the status of an agent instance and appends a batch of history items to its conversation history. Each history item created for this request is echoed back in the response.

| Parameter          | Type                         | Description |
| ------------------ | ---------------------------- | ----------- |
| `agentInstanceKey` | `AgentInstanceKey`           |             |
| `body`             | `AgentInstanceUpdateRequest` |             |
| `ct`               | `CancellationToken`          |             |

**Returns:** `Task<AgentInstanceUpdateResult>`

**Example**

```csharp
public static async Task UpdateAgentInstanceExample(
    AgentInstanceKey agentInstanceKey,
    ElementInstanceKey elementInstanceKey,
    JobKey jobKey,
    JobLeaseToken jobLease)
{
    using var client = CamundaClient.Create();

    // Conversation turns are appended through the same history batch used at
    // creation time; per-item metrics describe the model call that produced them.
    await client.UpdateAgentInstanceAsync(
        agentInstanceKey,
        new AgentInstanceUpdateRequest
        {
            ElementInstanceKey = elementInstanceKey,
            JobKey = jobKey,
            JobLeaseToken = jobLease,
            Status = AgentInstanceUpdateStatusEnum.THINKING,
            History = new List<AgentInstanceHistoryItem>
            {
                new AgentInstanceHistoryItem
                {
                    HistoryItemId = HistoryItemId.AssumeExists("assistant-1"),
                    LoopIteration = LoopIterationId.AssumeExists(1),
                    Role = AgentInstanceHistoryRoleEnum.ASSISTANT,
                    ProducedAt = DateTimeOffset.UtcNow,
                    Content = new List<AgentInstanceMessageContent>
                    {
                        new AgentInstanceTextContent { Text = "How can I help you today?" },
                    },
                    Metrics = new AgentInstanceHistoryItemMetricsRequest
                    {
                        InputTokens = 150,
                        OutputTokens = 50,
                        DurationMs = 1_200,
                    },
                },
            },
        });

    Console.WriteLine($"Updated agent instance: {agentInstanceKey}");
}
```

#### UpdateGlobalTaskListenerAsync(GlobalListenerId, UpdateGlobalTaskListenerRequest, CancellationToken)

```csharp
public Task<GlobalTaskListenerResult> UpdateGlobalTaskListenerAsync(GlobalListenerId id, UpdateGlobalTaskListenerRequest body, CancellationToken ct = default)
```

Update global user task listener

Updates a global user task listener.

| Parameter | Type                              | Description |
| --------- | --------------------------------- | ----------- |
| `id`      | `GlobalListenerId`                |             |
| `body`    | `UpdateGlobalTaskListenerRequest` |             |
| `ct`      | `CancellationToken`               |             |

**Returns:** `Task<GlobalTaskListenerResult>`

**Example**

```csharp
public static async Task UpdateGlobalTaskListenerExample(GlobalListenerId globalListenerId)
{
    using var client = CamundaClient.Create();

    var result = await client.UpdateGlobalTaskListenerAsync(
        globalListenerId,
        new UpdateGlobalTaskListenerRequest
        {
            EventTypes = new List<GlobalTaskListenerEventTypeEnum> { GlobalTaskListenerEventTypeEnum.Completing },
            Type = "updated-task-listener",
        });

    Console.WriteLine($"Updated listener: {result.Id}");
}
```

#### UpdateUserAsync(Username, UserUpdateRequest, CancellationToken)

```csharp
public Task<UserUpdateResult> UpdateUserAsync(Username username, UserUpdateRequest body, CancellationToken ct = default)
```

Update user

Updates a user.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `username` | `Username`          |             |
| `body`     | `UserUpdateRequest` |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task<UserUpdateResult>`

**Example**

```csharp
public static async Task UpdateUserExample(Username username)
{
    using var client = CamundaClient.Create();

    await client.UpdateUserAsync(
        username,
        new UserUpdateRequest
        {
            Name = "Jane Smith",
            Email = "jsmith@example.com",
        });
}
```

### Cluster

#### GetBackpressureState()

```csharp
public BackpressureState GetBackpressureState()
```

Current backpressure state snapshot.

**Returns:** `BackpressureState`

**Example**

```csharp
public static void GetBackpressureStateExample()
{
    using var client = CamundaClient.Create();

    var state = client.GetBackpressureState();
    Console.WriteLine($"Severity: {state.Severity}, Permits: {state.PermitsMax}");
}
```

#### OverrideInitiationBackpressureRetry(bool)

```csharp
public static IDisposable OverrideInitiationBackpressureRetry(bool retryBackpressure)
```

Overrides `HttpRetryConfig.RetryInitiationBackpressure` (and

`CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE`) for the initiating calls (createProcessInstance, createDeployment, publishMessage, broadcastSignal) made in the current async flow until the returned handle is disposed. The override takes precedence over configuration in both directions (contract decision `initiate.retry-backpressure`).

```csharp
using (CamundaClient.OverrideInitiationBackpressureRetry(true))
    await client.PublishMessageAsync(msg);
```

| Parameter           | Type      | Description |
| ------------------- | --------- | ----------- |
| `retryBackpressure` | `Boolean` |             |

**Returns:** `IDisposable`

#### AddClockAsync(ClockAddRequest, CancellationToken)

```csharp
public Task<ClockResult> AddClockAsync(ClockAddRequest body, CancellationToken ct = default)
```

Add time to internal clock

Moves the Zeebe engine's internal clock forward or backward by the given offset. Unlike pinning, the clock keeps ticking in real time after the offset is added. If the clock is pinned, it stays pinned and moves to the pinned time plus the offset.

Each request adds to the time of the clock, so adding `PT1H` twice moves the clock two hours ahead. Use `POST /v2/clock/reset` to remove all added time and return the clock to the system time.

The response contains the new time of the clock. The change reaches all partitions shortly after it is accepted, so a request sent right after it may still use the previous time.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `body`    | `ClockAddRequest`   |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ClockResult>`

**Example**

```csharp
public static async Task AddClockExample()
{
    using var client = CamundaClient.Create();

    // Advance the engine's internal clock by one hour (ISO 8601 duration).
    // Use a negative duration such as "-PT1H" to move the clock backward.
    var clock = await client.AddClockAsync(new ClockAddRequest
    {
        Offset = "PT1H",
    });

    Console.WriteLine($"Engine time is now: {clock.Timestamp:O}");
}
```

#### GetAuthenticationAsync(CancellationToken)

```csharp
public Task<CamundaUserResult> GetAuthenticationAsync(CancellationToken ct = default)
```

Get current user

Retrieves the current authenticated user. On an unprotected API (`camunda.security.authentication.unprotected-api=true`) a caller without an identity gets a result with `isAnonymous` set to `true` instead of a `401`, because no credentials can authenticate it there.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<CamundaUserResult>`

**Example**

```csharp
public static async Task GetAuthenticationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetAuthenticationAsync();
    Console.WriteLine($"Authenticated user: {result.Username}");
}
```

#### GetClockAsync(CancellationToken)

```csharp
public Task<ClockResult> GetClockAsync(CancellationToken ct = default)
```

Get internal clock

Returns the current time of the Zeebe engine's internal clock. If the clock is pinned, this is the pinned time. Otherwise, the clock ticks in real time and this is the engine's current time.

Use this endpoint to check the time that the engine uses, for example after pinning the clock with `PUT /v2/clock`, adding time with `POST /v2/clock/add`, or resetting it with `POST /v2/clock/reset`. A pin, add, or reset reaches all partitions shortly after it is accepted, so a request sent right after it may still return the previous time.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ClockResult>`

**Example**

```csharp
public static async Task GetClockExample()
{
    using var client = CamundaClient.Create();

    var clock = await client.GetClockAsync();
    Console.WriteLine($"Engine time: {clock.Timestamp:O}");
}
```

#### GetClusterTopologyAsync(CancellationToken)

```csharp
public Task<ClusterTopologyResponse> GetClusterTopologyAsync(CancellationToken ct = default)
```

Get the topology of the whole cluster

Obtains the topology of the whole cluster, aggregated over all physical tenants. Cluster-level information is reported once; partition layout, replication and per-partition role, health and state are reported per physical tenant.

Requires the cluster-admin security chain. Although this operation lists `bearerAuth` / `basicAuth` like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user's credentials — only the separate cluster-admin credentials are valid here. Use `GET /v2/topology` for the topology of a single physical tenant.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<ClusterTopologyResponse>`

**Example**

```csharp
public static async Task GetClusterTopologyExample()
{
    using var client = CamundaClient.Create();

    // Returns the topology of the whole cluster aggregated over all physical
    // tenants. Requires cluster-admin credentials, not Orchestration Cluster
    // user credentials. Use GetTopologyAsync for single-tenant topology.
    var topology = await client.GetClusterTopologyAsync();

    Console.WriteLine($"Cluster {topology.ClusterId}: {topology.ClusterSize} broker(s), gateway {topology.GatewayVersion}");
    foreach (var tenant in topology.PhysicalTenants)
    {
        Console.WriteLine($"  Tenant {tenant.PhysicalTenantId}: {tenant.PartitionsCount} partition(s), replication {tenant.ReplicationFactor}");
    }
}
```

#### GetLicenseAsync(CancellationToken)

```csharp
public Task<LicenseResponse> GetLicenseAsync(CancellationToken ct = default)
```

Get license status

Obtains the status of the current Camunda license.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<LicenseResponse>`

**Example**

```csharp
public static async Task GetLicenseExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetLicenseAsync();
    Console.WriteLine($"License type: {result.LicenseType}");
}
```

#### GetTopologyAsync(CancellationToken)

```csharp
public Task<TopologyResponse> GetTopologyAsync(CancellationToken ct = default)
```

Get cluster topology

Obtains the current topology of the cluster the gateway is part of.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<TopologyResponse>`

**Example**

```csharp
public static async Task GetTopologyExample()
{
    using var client = CamundaClient.Create();

    var topology = await client.GetTopologyAsync();
    Console.WriteLine($"Cluster size: {topology.ClusterSize}");
}
```

#### PinClockAsync(ClockPinRequest, CancellationToken)

```csharp
public Task PinClockAsync(ClockPinRequest body, CancellationToken ct = default)
```

Pin internal clock (alpha)

Set a precise, static time for the Zeebe engine's internal clock. When the clock is pinned, it remains at the specified time and does not advance. To change the time, the clock must be pinned again with a new timestamp. To move the clock without stopping it, use `POST /v2/clock/add` instead. Use `GET /v2/clock` to read the current time of the clock.

This endpoint is an alpha feature and may be subject to change in future releases.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `body`    | `ClockPinRequest`   |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task PinClockExample()
{
    using var client = CamundaClient.Create();

    await client.PinClockAsync(new ClockPinRequest
    {
        Timestamp = 1700000000000,
    });
}
```

#### ResetClockAsync(CancellationToken)

```csharp
public Task ResetClockAsync(CancellationToken ct = default)
```

Reset internal clock (alpha)

Resets the Zeebe engine's internal clock to the current system time, enabling it to tick in real-time. This operation is useful for returning the clock to normal behavior after it has been pinned to a specific time or moved with `POST /v2/clock/add`. Use `GET /v2/clock` to read the current time of the clock.

This endpoint is an alpha feature and may be subject to change in future releases.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task ResetClockExample()
{
    using var client = CamundaClient.Create();

    await client.ResetClockAsync();
}
```

### Process Instances

#### CreateProcessInstanceWithUnknownOutcomeRetryAsync(ProcessInstanceCreationInstruction, bool, CancellationToken)

```csharp
public Task<CreateProcessInstanceResult> CreateProcessInstanceWithUnknownOutcomeRetryAsync(ProcessInstanceCreationInstruction body, bool retryUnknownOutcome, CancellationToken ct = default)
```

Create a process instance, overriding `HttpRetryConfig.RetryUnknownOutcome` (and `CAMUNDA_SDK_RETRY_UNKNOWN_OUTCOME`) for this call. With retryUnknownOutcome false, a 500/502/504 or a timeout/reset after the request was sent fails at once with `OutcomeUnknownException`; with true, the call is resent within the retry budget (it may then create a duplicate instance).

| Parameter             | Type                                 | Description |
| --------------------- | ------------------------------------ | ----------- |
| `body`                | `ProcessInstanceCreationInstruction` |             |
| `retryUnknownOutcome` | `Boolean`                            |             |
| `ct`                  | `CancellationToken`                  |             |

**Returns:** `Task<CreateProcessInstanceResult>`

**Example**

```csharp
public static async Task CreateProcessInstanceWithUnknownOutcomeRetryExample(ProcessDefinitionId processDefinitionId)
{
    using var client = CamundaClient.Create();

    // Opt in to resending this call if its outcome is unknown (it may create a duplicate).
    var result = await client.CreateProcessInstanceWithUnknownOutcomeRetryAsync(
        new ProcessInstanceCreationInstructionById
        {
            ProcessDefinitionId = processDefinitionId,
        },
        retryUnknownOutcome: true);

    Console.WriteLine($"Process instance key: {result.ProcessInstanceKey}");
}
```

#### SearchVariablesAsDtoAsync\<T\>(ProcessInstanceKey, ScopeKey?, TenantId?, int, CancellationToken)

```csharp
public Task<VariableMap<T>> SearchVariablesAsDtoAsync<T>(ProcessInstanceKey processInstanceKey, ScopeKey? scopeKey = null, TenantId? tenantId = null, int pageSize = 100, CancellationToken ct = default) where T : class
```

Fetch the variables declared by a DTO type for a process instance, mapping them onto a strongly-typed result.

The query is derived from the DTO's members (honouring `[JsonPropertyName]`): only the declared variable names are fetched via a `name $in [...]` filter, so memory is bounded by the DTO shape rather than the total number of variables on the process instance. Results are paged to exhaustion over the filtered set, collapsed by name, and parsed into a `VariableMap`.

Access modes on the returned map:

- Lenient — `VariableMap.Get` / `VariableMap.Get` tolerate absent variables.
- Strict — `VariableMap.Validate` constructs the DTO and throws if a required member is absent.

```csharp
public record OrderVars(string OrderId, decimal? Amount);

var vars = await client.SearchVariablesAsDtoAsync<OrderVars>(processInstanceKey);
var amount = vars.Get<decimal>("amount");   // lenient
var typed = vars.Validate();                    // strict: throws if OrderId missing
```

| Parameter            | Type                 | Description                                                                                                                                                                                      |
| -------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `processInstanceKey` | `ProcessInstanceKey` | The process instance whose variables to search.                                                                                                                                                  |
| `scopeKey`           | `Nullable<ScopeKey>` | Optional scope key to disambiguate variables that exist at multiple scopes. When omitted and a declared variable resolves to more than one scope, a `VariableScopeCollisionException` is thrown. |
| `tenantId`           | `Nullable<TenantId>` | Optional tenant ID filter.                                                                                                                                                                       |
| `pageSize`           | `Int32`              | The page size used while paging the filtered result set.                                                                                                                                         |
| `ct`                 | `CancellationToken`  | Cancellation token.                                                                                                                                                                              |

**Returns:** `Task<VariableMap<T>>` — A `VariableMap` over the declared variables.

**Example**

```csharp
public record OrderVariables(string OrderId, decimal Amount, string? Notes);

public static async Task SearchVariablesAsDtoExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    // Search a process instance for exactly the variables declared on the DTO,
    // pages and all, and collapse them into a single typed object.
    var map = await client.SearchVariablesAsDtoAsync<OrderVariables>(processInstanceKey);

    // Read individual values lazily without materializing the whole DTO.
    if (map.Contains("amount"))
    {
        var amount = map.Get<decimal>("amount");
        Console.WriteLine($"Amount: {amount}");
    }

    // Validate() enforces that every non-nullable member is present,
    // throwing VariableValidationException if a required variable is missing.
    OrderVariables order = map.Validate();
    Console.WriteLine($"Order {order.OrderId}: {order.Amount}");
}
```

#### AssignProcessInstanceBusinessIdAsync(ProcessInstanceKey, ProcessInstanceBusinessIdAssignmentInstruction, CancellationToken)

```csharp
public Task AssignProcessInstanceBusinessIdAsync(ProcessInstanceKey processInstanceKey, ProcessInstanceBusinessIdAssignmentInstruction body, CancellationToken ct = default)
```

Assign business id to process instance

Assigns a business id to an already-running process instance that currently has none.

The assignment is single and irreversible: only artifacts created after the assignment (for example future jobs, user tasks, decision instances, and message subscriptions) carry the business id, while existing artifacts are not retroactively enriched. Re-sending the same business id succeeds as a no-op. This endpoint is only useful while business id uniqueness enforcement is disabled; when it is enabled, the request is rejected with a 409 response.

| Parameter            | Type                                             | Description |
| -------------------- | ------------------------------------------------ | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`                             |             |
| `body`               | `ProcessInstanceBusinessIdAssignmentInstruction` |             |
| `ct`                 | `CancellationToken`                              |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task AssignProcessInstanceBusinessIdExample(ProcessInstanceKey processInstanceKey, BusinessId businessId)
{
    using var client = CamundaClient.Create();

    await client.AssignProcessInstanceBusinessIdAsync(
        processInstanceKey,
        new ProcessInstanceBusinessIdAssignmentInstruction
        {
            BusinessId = businessId,
        });
}
```

#### CancelProcessInstanceAsync(ProcessInstanceKey, CancelProcessInstanceRequest?, CancellationToken)

```csharp
public Task CancelProcessInstanceAsync(ProcessInstanceKey processInstanceKey, CancelProcessInstanceRequest? body = null, CancellationToken ct = default)
```

Cancel process instance

Cancels a running process instance. As a cancellation includes more than just the removal of the process instance resource, the cancellation resource must be posted. Cancellation can wait on listener-related processing; when that processing does not complete in time, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

| Parameter            | Type                           | Description |
| -------------------- | ------------------------------ | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`           |             |
| `body`               | `CancelProcessInstanceRequest` |             |
| `ct`                 | `CancellationToken`            |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task CancelProcessInstanceExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    await client.CancelProcessInstanceAsync(
        processInstanceKey,
        new CancelProcessInstanceRequest());
}
```

#### CancelProcessInstancesBatchOperationAsync(ProcessInstanceCancellationBatchOperationRequest, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> CancelProcessInstancesBatchOperationAsync(ProcessInstanceCancellationBatchOperationRequest body, CancellationToken ct = default)
```

Cancel process instances (batch)

Cancels multiple active or suspended process instances. Only ACTIVE and SUSPENDED root instances are cancelled; child instances are cancelled together with their root instance. The given filter only narrows the batch, so a filter on parentProcessInstanceKey matches no instances. Other `state` operators (`$neq`, `$notIn`, `$exists`, `$like`) are applied as given and are not validated. This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter | Type                                               | Description |
| --------- | -------------------------------------------------- | ----------- |
| `body`    | `ProcessInstanceCancellationBatchOperationRequest` |             |
| `ct`      | `CancellationToken`                                |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task CancelProcessInstancesBatchOperationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.CancelProcessInstancesBatchOperationAsync(
        new ProcessInstanceCancellationBatchOperationRequest());

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

#### CreateProcessInstanceAsync(ProcessInstanceCreationInstruction, CancellationToken)

```csharp
public Task<CreateProcessInstanceResult> CreateProcessInstanceAsync(ProcessInstanceCreationInstruction body, CancellationToken ct = default)
```

Create process instance

Creates and starts an instance of the specified process. The process definition to use to create the instance can be specified either using its unique key (as returned by Deploy resources), or using the BPMN process id and either a version or a version tag. If only the process definition id is given, the latest ACTIVE version is used. If no ACTIVE version exists, the request is rejected as not found.

Waits for the completion of the process instance before returning a result when awaitCompletion is enabled.

| Parameter | Type                                 | Description |
| --------- | ------------------------------------ | ----------- |
| `body`    | `ProcessInstanceCreationInstruction` |             |
| `ct`      | `CancellationToken`                  |             |

**Returns:** `Task<CreateProcessInstanceResult>`

**Example**

```csharp
public static async Task CreateProcessInstanceByIdExample(ProcessDefinitionId processDefinitionId)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateProcessInstanceAsync(new ProcessInstanceCreationInstructionById
    {
        ProcessDefinitionId = processDefinitionId,
    });

    Console.WriteLine($"Process instance key: {result.ProcessInstanceKey}");
}

public static async Task CreateProcessInstanceByKeyExample(ProcessDefinitionKey processDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateProcessInstanceAsync(new ProcessInstanceCreationInstructionByKey
    {
        ProcessDefinitionKey = processDefinitionKey,
    });

    Console.WriteLine($"Process instance key: {result.ProcessInstanceKey}");
}
```

#### DeleteProcessInstanceAsync(ProcessInstanceKey, DeleteProcessInstanceRequest?, CancellationToken)

```csharp
public Task DeleteProcessInstanceAsync(ProcessInstanceKey processInstanceKey, DeleteProcessInstanceRequest? body = null, CancellationToken ct = default)
```

Delete process instance

Deletes a process instance. Only instances that are completed or terminated can be deleted.

| Parameter            | Type                           | Description |
| -------------------- | ------------------------------ | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`           |             |
| `body`               | `DeleteProcessInstanceRequest` |             |
| `ct`                 | `CancellationToken`            |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteProcessInstanceExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    await client.DeleteProcessInstanceAsync(
        processInstanceKey,
        new DeleteProcessInstanceRequest());
}
```

#### DeleteProcessInstancesBatchOperationAsync(ProcessInstanceDeletionBatchOperationRequest, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> DeleteProcessInstancesBatchOperationAsync(ProcessInstanceDeletionBatchOperationRequest body, CancellationToken ct = default)
```

Delete process instances (batch)

Delete multiple process instances. This will delete the historic data from secondary storage. Only process instances in a final state (COMPLETED or TERMINATED) can be deleted. This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter | Type                                           | Description |
| --------- | ---------------------------------------------- | ----------- |
| `body`    | `ProcessInstanceDeletionBatchOperationRequest` |             |
| `ct`      | `CancellationToken`                            |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task DeleteProcessInstancesBatchOperationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.DeleteProcessInstancesBatchOperationAsync(
        new ProcessInstanceDeletionBatchOperationRequest());

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

#### GetProcessInstanceAsync(ProcessInstanceKey, ConsistencyOptions\<ProcessInstanceResult\>?, CancellationToken)

```csharp
public Task<ProcessInstanceResult> GetProcessInstanceAsync(ProcessInstanceKey processInstanceKey, ConsistencyOptions<ProcessInstanceResult>? consistency = null, CancellationToken ct = default)
```

Get process instance

Get the process instance by the process instance key.

| Parameter            | Type                                        | Description |
| -------------------- | ------------------------------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`                        |             |
| `consistency`        | `ConsistencyOptions<ProcessInstanceResult>` |             |
| `ct`                 | `CancellationToken`                         |             |

**Returns:** `Task<ProcessInstanceResult>`

**Example**

```csharp
public static async Task GetProcessInstanceExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessInstanceAsync(processInstanceKey);
    Console.WriteLine($"Process instance: {result.ProcessDefinitionId}");
}
```

#### GetProcessInstanceCallHierarchyAsync(ProcessInstanceKey, ConsistencyOptions\<object\>?, CancellationToken)

```csharp
public Task<object> GetProcessInstanceCallHierarchyAsync(ProcessInstanceKey processInstanceKey, ConsistencyOptions<object>? consistency = null, CancellationToken ct = default)
```

Get call hierarchy

Returns the call hierarchy for a given process instance, showing its ancestry up to the root instance.

| Parameter            | Type                         | Description |
| -------------------- | ---------------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`         |             |
| `consistency`        | `ConsistencyOptions<Object>` |             |
| `ct`                 | `CancellationToken`          |             |

**Returns:** `Task<Object>`

**Example**

```csharp
public static async Task GetProcessInstanceCallHierarchyExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessInstanceCallHierarchyAsync(
        processInstanceKey);

    Console.WriteLine($"Call hierarchy: {result}");
}
```

#### GetProcessInstanceSequenceFlowsAsync(ProcessInstanceKey, ConsistencyOptions\<ProcessInstanceSequenceFlowsQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessInstanceSequenceFlowsQueryResult> GetProcessInstanceSequenceFlowsAsync(ProcessInstanceKey processInstanceKey, ConsistencyOptions<ProcessInstanceSequenceFlowsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get sequence flows

Get sequence flows taken by the process instance.

| Parameter            | Type                                                          | Description |
| -------------------- | ------------------------------------------------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`                                          |             |
| `consistency`        | `ConsistencyOptions<ProcessInstanceSequenceFlowsQueryResult>` |             |
| `ct`                 | `CancellationToken`                                           |             |

**Returns:** `Task<ProcessInstanceSequenceFlowsQueryResult>`

**Example**

```csharp
public static async Task GetProcessInstanceSequenceFlowsExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessInstanceSequenceFlowsAsync(
        processInstanceKey);

    foreach (var flow in result.Items)
    {
        Console.WriteLine($"Sequence flow: {flow}");
    }
}
```

#### GetProcessInstanceStatisticsAsync(ProcessInstanceKey, ConsistencyOptions\<ProcessInstanceElementStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessInstanceElementStatisticsQueryResult> GetProcessInstanceStatisticsAsync(ProcessInstanceKey processInstanceKey, ConsistencyOptions<ProcessInstanceElementStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get element instance statistics

Get statistics about elements by the process instance key.

| Parameter            | Type                                                              | Description |
| -------------------- | ----------------------------------------------------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`                                              |             |
| `consistency`        | `ConsistencyOptions<ProcessInstanceElementStatisticsQueryResult>` |             |
| `ct`                 | `CancellationToken`                                               |             |

**Returns:** `Task<ProcessInstanceElementStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetProcessInstanceStatisticsExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessInstanceStatisticsAsync(
        processInstanceKey);

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Element: {stat.ElementId}");
    }
}
```

#### GetProcessInstanceStatisticsByDefinitionAsync(IncidentProcessInstanceStatisticsByDefinitionQuery, ConsistencyOptions\<IncidentProcessInstanceStatisticsByDefinitionQueryResult\>?, CancellationToken)

```csharp
public Task<IncidentProcessInstanceStatisticsByDefinitionQueryResult> GetProcessInstanceStatisticsByDefinitionAsync(IncidentProcessInstanceStatisticsByDefinitionQuery body, ConsistencyOptions<IncidentProcessInstanceStatisticsByDefinitionQueryResult>? consistency = null, CancellationToken ct = default)
```

Get process instance statistics by definition

Returns statistics for active process instances with incidents, grouped by process definition. The result set is scoped to a specific incident error hash code, which must be provided as a filter in the request body.

| Parameter     | Type                                                                           | Description |
| ------------- | ------------------------------------------------------------------------------ | ----------- |
| `body`        | `IncidentProcessInstanceStatisticsByDefinitionQuery`                           |             |
| `consistency` | `ConsistencyOptions<IncidentProcessInstanceStatisticsByDefinitionQueryResult>` |             |
| `ct`          | `CancellationToken`                                                            |             |

**Returns:** `Task<IncidentProcessInstanceStatisticsByDefinitionQueryResult>`

**Example**

```csharp
public static async Task GetProcessInstanceStatisticsByDefinitionExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessInstanceStatisticsByDefinitionAsync(
        new IncidentProcessInstanceStatisticsByDefinitionQuery());

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Definition: {stat.ProcessDefinitionKey}");
    }
}
```

#### GetProcessInstanceStatisticsByErrorAsync(IncidentProcessInstanceStatisticsByErrorQuery?, ConsistencyOptions\<IncidentProcessInstanceStatisticsByErrorQueryResult\>?, CancellationToken)

```csharp
public Task<IncidentProcessInstanceStatisticsByErrorQueryResult> GetProcessInstanceStatisticsByErrorAsync(IncidentProcessInstanceStatisticsByErrorQuery? body = null, ConsistencyOptions<IncidentProcessInstanceStatisticsByErrorQueryResult>? consistency = null, CancellationToken ct = default)
```

Get process instance statistics by error

Returns statistics for active process instances that currently have active incidents, grouped by incident error hash code.

| Parameter     | Type                                                                      | Description |
| ------------- | ------------------------------------------------------------------------- | ----------- |
| `body`        | `IncidentProcessInstanceStatisticsByErrorQuery`                           |             |
| `consistency` | `ConsistencyOptions<IncidentProcessInstanceStatisticsByErrorQueryResult>` |             |
| `ct`          | `CancellationToken`                                                       |             |

**Returns:** `Task<IncidentProcessInstanceStatisticsByErrorQueryResult>`

**Example**

```csharp
public static async Task GetProcessInstanceStatisticsByErrorExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessInstanceStatisticsByErrorAsync(
        new IncidentProcessInstanceStatisticsByErrorQuery());

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Error: {stat.ErrorMessage}");
    }
}
```

#### GetProcessInstanceWaitStateStatisticsAsync(ProcessInstanceKey, ConsistencyOptions\<ProcessInstanceWaitStateStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessInstanceWaitStateStatisticsQueryResult> GetProcessInstanceWaitStateStatisticsAsync(ProcessInstanceKey processInstanceKey, ConsistencyOptions<ProcessInstanceWaitStateStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get wait state statistics

Get statistics about waiting element instances by the process instance key, grouped by element id.

| Parameter            | Type                                                                | Description |
| -------------------- | ------------------------------------------------------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`                                                |             |
| `consistency`        | `ConsistencyOptions<ProcessInstanceWaitStateStatisticsQueryResult>` |             |
| `ct`                 | `CancellationToken`                                                 |             |

**Returns:** `Task<ProcessInstanceWaitStateStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetProcessInstanceWaitStateStatisticsExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessInstanceWaitStateStatisticsAsync(
        processInstanceKey);

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Element: {stat.ElementId}, waiting: {stat.WaitingCount}");
    }
}
```

#### MigrateProcessInstanceAsync(ProcessInstanceKey, ProcessInstanceMigrationInstruction, CancellationToken)

```csharp
public Task MigrateProcessInstanceAsync(ProcessInstanceKey processInstanceKey, ProcessInstanceMigrationInstruction body, CancellationToken ct = default)
```

Migrate process instance

Migrates a process instance to a new process definition. This request can contain multiple mapping instructions to define mapping between the active process instance's elements and target process definition elements.

Use this to upgrade a process instance to a new version of a process or to a different process definition, e.g. to keep your running instances up-to-date with the latest process improvements.

| Parameter            | Type                                  | Description |
| -------------------- | ------------------------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`                  |             |
| `body`               | `ProcessInstanceMigrationInstruction` |             |
| `ct`                 | `CancellationToken`                   |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task MigrateProcessInstanceExample(ProcessInstanceKey processInstanceKey, ProcessDefinitionKey targetProcessDefinitionKey)
{
    using var client = CamundaClient.Create();

    await client.MigrateProcessInstanceAsync(
        processInstanceKey,
        new ProcessInstanceMigrationInstruction
        {
            TargetProcessDefinitionKey = targetProcessDefinitionKey,
        });
}
```

#### MigrateProcessInstancesBatchOperationAsync(ProcessInstanceMigrationBatchOperationRequest, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> MigrateProcessInstancesBatchOperationAsync(ProcessInstanceMigrationBatchOperationRequest body, CancellationToken ct = default)
```

Migrate process instances (batch)

Migrate multiple process instances. Only ACTIVE process instances are migrated. The given filter only narrows the batch. This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter | Type                                            | Description |
| --------- | ----------------------------------------------- | ----------- |
| `body`    | `ProcessInstanceMigrationBatchOperationRequest` |             |
| `ct`      | `CancellationToken`                             |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task MigrateProcessInstancesBatchOperationExample(ProcessDefinitionKey targetProcessDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.MigrateProcessInstancesBatchOperationAsync(
        new ProcessInstanceMigrationBatchOperationRequest
        {
            Filter = new ProcessInstanceFilter(),
            MigrationPlan = new ProcessInstanceMigrationBatchOperationPlan
            {
                TargetProcessDefinitionKey = targetProcessDefinitionKey,
            },
        });

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

#### ModifyProcessInstanceAsync(ProcessInstanceKey, ProcessInstanceModificationInstruction, CancellationToken)

```csharp
public Task ModifyProcessInstanceAsync(ProcessInstanceKey processInstanceKey, ProcessInstanceModificationInstruction body, CancellationToken ct = default)
```

Modify process instance

Modifies a running process instance. This request can contain multiple instructions to activate an element of the process or to terminate an active instance of an element.

Use this to repair a process instance that is stuck on an element or took an unintended path. For example, because an external system is not available or doesn't respond as expected.

| Parameter            | Type                                     | Description |
| -------------------- | ---------------------------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`                     |             |
| `body`               | `ProcessInstanceModificationInstruction` |             |
| `ct`                 | `CancellationToken`                      |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task ModifyProcessInstanceExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    await client.ModifyProcessInstanceAsync(
        processInstanceKey,
        new ProcessInstanceModificationInstruction());
}
```

#### ModifyProcessInstancesBatchOperationAsync(ProcessInstanceModificationBatchOperationRequest, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> ModifyProcessInstancesBatchOperationAsync(ProcessInstanceModificationBatchOperationRequest body, CancellationToken ct = default)
```

Modify process instances (batch)

Modify multiple process instances. Only ACTIVE process instances are modified. The given filter only narrows the batch. In contrast to single modification operation, it is not possible to add variable instructions or modify by element key. It is only possible to use the element id of the source and target. This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter | Type                                               | Description |
| --------- | -------------------------------------------------- | ----------- |
| `body`    | `ProcessInstanceModificationBatchOperationRequest` |             |
| `ct`      | `CancellationToken`                                |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task ModifyProcessInstancesBatchOperationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.ModifyProcessInstancesBatchOperationAsync(
        new ProcessInstanceModificationBatchOperationRequest());

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

#### ResolveIncidentsBatchOperationAsync(ProcessInstanceIncidentResolutionBatchOperationRequest, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> ResolveIncidentsBatchOperationAsync(ProcessInstanceIncidentResolutionBatchOperationRequest body, CancellationToken ct = default)
```

Resolve related incidents (batch)

Resolves multiple instances of process instances. Only incidents of ACTIVE process instances are resolved. The given filter only narrows the batch. This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter | Type                                                     | Description |
| --------- | -------------------------------------------------------- | ----------- |
| `body`    | `ProcessInstanceIncidentResolutionBatchOperationRequest` |             |
| `ct`      | `CancellationToken`                                      |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task ResolveIncidentsBatchOperationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.ResolveIncidentsBatchOperationAsync(
        new ProcessInstanceIncidentResolutionBatchOperationRequest());

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

#### ResolveProcessInstanceIncidentsAsync(ProcessInstanceKey, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> ResolveProcessInstanceIncidentsAsync(ProcessInstanceKey processInstanceKey, CancellationToken ct = default)
```

Resolve related incidents

Creates a batch operation to resolve multiple incidents of a process instance.

| Parameter            | Type                 | Description |
| -------------------- | -------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey` |             |
| `ct`                 | `CancellationToken`  |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task ResolveProcessInstanceIncidentsExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.ResolveProcessInstanceIncidentsAsync(
        processInstanceKey);

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

#### ResumeProcessInstanceAsync(ProcessInstanceKey, ResumeProcessInstanceRequest?, CancellationToken)

```csharp
public Task ResumeProcessInstanceAsync(ProcessInstanceKey processInstanceKey, ResumeProcessInstanceRequest? body = null, CancellationToken ct = default)
```

Resume process instance

Resumes a suspended process instance, returning it to the ACTIVE state and continuing processing. Only process instances in the SUSPENDED state can be resumed. A child process instance can be resumed independently of its parent or root process instance; resumption does not cascade to or from related instances.

| Parameter            | Type                           | Description |
| -------------------- | ------------------------------ | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`           |             |
| `body`               | `ResumeProcessInstanceRequest` |             |
| `ct`                 | `CancellationToken`            |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task ResumeProcessInstanceExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    await client.ResumeProcessInstanceAsync(
        processInstanceKey,
        new ResumeProcessInstanceRequest());
}
```

#### ResumeProcessInstancesBatchOperationAsync(ProcessInstanceResumptionBatchOperationRequest, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> ResumeProcessInstancesBatchOperationAsync(ProcessInstanceResumptionBatchOperationRequest body, CancellationToken ct = default)
```

Resume process instances (batch)

Resumes multiple suspended process instances. Only SUSPENDED process instances are resumed. The given filter only narrows the batch. Other `state` operators (`$neq`, `$notIn`, `$exists`, `$like`) are applied as given and are not validated. Resumption does not cascade, so child instances are resumed independently of their parent or root instance. This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter | Type                                             | Description |
| --------- | ------------------------------------------------ | ----------- |
| `body`    | `ProcessInstanceResumptionBatchOperationRequest` |             |
| `ct`      | `CancellationToken`                              |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task ResumeProcessInstancesBatchOperationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.ResumeProcessInstancesBatchOperationAsync(
        new ProcessInstanceResumptionBatchOperationRequest
        {
            Filter = new ProcessInstanceFilter(),
        });

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

#### SearchProcessInstanceIncidentsAsync(ProcessInstanceKey, IncidentSearchQuery?, ConsistencyOptions\<IncidentSearchQueryResult\>?, CancellationToken)

```csharp
public Task<IncidentSearchQueryResult> SearchProcessInstanceIncidentsAsync(ProcessInstanceKey processInstanceKey, IncidentSearchQuery? body = null, ConsistencyOptions<IncidentSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search related incidents

Search for incidents caused by the process instance or any of its called process or decision instances.

Although the `processInstanceKey` is provided as a path parameter to indicate the root process instance, you may also include a `processInstanceKey` within the filter object to narrow results to specific child process instances. This is useful, for example, if you want to isolate incidents associated with subprocesses or called processes under the root instance while excluding incidents directly tied to the root.

| Parameter            | Type                                            | Description |
| -------------------- | ----------------------------------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`                            |             |
| `body`               | `IncidentSearchQuery`                           |             |
| `consistency`        | `ConsistencyOptions<IncidentSearchQueryResult>` |             |
| `ct`                 | `CancellationToken`                             |             |

**Returns:** `Task<IncidentSearchQueryResult>`

**Example**

```csharp
public static async Task SearchProcessInstanceIncidentsExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.SearchProcessInstanceIncidentsAsync(
        processInstanceKey,
        new IncidentSearchQuery());

    foreach (var incident in result.Items)
    {
        Console.WriteLine($"Incident: {incident.IncidentKey}");
    }
}
```

#### SearchProcessInstancesAsync(ProcessInstanceSearchQuery?, ConsistencyOptions\<ProcessInstanceSearchQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessInstanceSearchQueryResult> SearchProcessInstancesAsync(ProcessInstanceSearchQuery? body = null, ConsistencyOptions<ProcessInstanceSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search process instances

Search for process instances based on given criteria.

| Parameter     | Type                                                   | Description |
| ------------- | ------------------------------------------------------ | ----------- |
| `body`        | `ProcessInstanceSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<ProcessInstanceSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                    |             |

**Returns:** `Task<ProcessInstanceSearchQueryResult>`

**Example**

```csharp
public static async Task SearchProcessInstancesExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchProcessInstancesAsync(new ProcessInstanceSearchQuery());

    foreach (var instance in result.Items)
    {
        Console.WriteLine($"Process instance: {instance.ProcessInstanceKey}");
    }
}
```

#### SuspendProcessInstanceAsync(ProcessInstanceKey, SuspendProcessInstanceRequest?, CancellationToken)

```csharp
public Task SuspendProcessInstanceAsync(ProcessInstanceKey processInstanceKey, SuspendProcessInstanceRequest? body = null, CancellationToken ct = default)
```

Suspend process instance

Suspends a running process instance, pausing further processing until it is resumed. Only process instances in the ACTIVE state can be suspended. A child process instance can be suspended independently of its parent or root process instance; suspension does not cascade to or from related instances.

| Parameter            | Type                            | Description |
| -------------------- | ------------------------------- | ----------- |
| `processInstanceKey` | `ProcessInstanceKey`            |             |
| `body`               | `SuspendProcessInstanceRequest` |             |
| `ct`                 | `CancellationToken`             |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task SuspendProcessInstanceExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    await client.SuspendProcessInstanceAsync(
        processInstanceKey,
        new SuspendProcessInstanceRequest());
}
```

#### SuspendProcessInstancesBatchOperationAsync(ProcessInstanceSuspensionBatchOperationRequest, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> SuspendProcessInstancesBatchOperationAsync(ProcessInstanceSuspensionBatchOperationRequest body, CancellationToken ct = default)
```

Suspend process instances (batch)

Suspends multiple running process instances. Only ACTIVE process instances are suspended. The given filter only narrows the batch. Other `state` operators (`$neq`, `$notIn`, `$exists`, `$like`) are applied as given and are not validated. Suspension does not cascade, so child instances are suspended independently of their parent or root instance. This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter | Type                                             | Description |
| --------- | ------------------------------------------------ | ----------- |
| `body`    | `ProcessInstanceSuspensionBatchOperationRequest` |             |
| `ct`      | `CancellationToken`                              |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task SuspendProcessInstancesBatchOperationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SuspendProcessInstancesBatchOperationAsync(
        new ProcessInstanceSuspensionBatchOperationRequest
        {
            Filter = new ProcessInstanceFilter(),
        });

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

### Resources

#### DeployResourcesFromFilesAsync(string[], string?, CancellationToken)

```csharp
public Task<ExtendedDeploymentResponse> DeployResourcesFromFilesAsync(string[] resourceFilePaths, string? tenantId = null, CancellationToken ct = default)
```

Deploy resources from local filesystem paths.

Reads the specified files, infers MIME types from their extensions, and calls `CamundaClient.CreateDeploymentAsync` with the loaded content.

| Parameter           | Type                | Description                                                            |
| ------------------- | ------------------- | ---------------------------------------------------------------------- |
| `resourceFilePaths` | `String[]`          | Absolute or relative file paths to BPMN, DMN, form, or resource files. |
| `tenantId`          | `String`            | Optional tenant ID for multi-tenant deployments.                       |
| `ct`                | `CancellationToken` | Cancellation token.                                                    |

**Returns:** `Task<ExtendedDeploymentResponse>` — An `ExtendedDeploymentResponse` with typed access to deployed artifacts.

**Example**

```csharp
public static async Task DeployResourcesFromFilesExample()
{
    using var client = CamundaClient.Create();

    var result = await client.DeployResourcesFromFilesAsync(
        ["process.bpmn", "decision.dmn"]);
    Console.WriteLine($"Deployment key: {result.DeploymentKey}");
}
```

#### DeleteResourceAsync(ResourceKey, DeleteResourceRequest?, CancellationToken)

```csharp
public Task<DeleteResourceResponse> DeleteResourceAsync(ResourceKey resourceKey, DeleteResourceRequest? body = null, CancellationToken ct = default)
```

Delete resource

Deletes a deployed resource. This can be a process definition, decision requirements definition, or form definition deployed using the deploy resources endpoint. Specify the resource you want to delete in the `resourceKey` parameter.

Once a resource has been deleted it cannot be recovered. If the resource needs to be available again, a new deployment of the resource is required.

By default, only the resource itself is deleted from the runtime state. To also delete the historic data associated with a resource, set the `deleteHistory` flag in the request body to `true`. History deletion is supported for process definitions and decision requirements definitions; for other resource types (forms, generic resources) the flag is ignored and no history is deleted.

Deleting a process definition that is already draining is accepted again and changes nothing: the definition stays `DRAINING` until its running instances finish. The one repeated deletion that is rejected is one with `deleteHistory` set to `true`, because the history cannot be deleted before the drain finishes.

The two supported types differ in how the history is removed. For a decision requirements definition the history is deleted asynchronously via a batch operation whose details are returned in the `batchOperation` field of the response. For a process definition that still exists in the runtime state, the definition first drains its running instances and its history is deleted asynchronously once the definition is fully removed cluster-wide; no batch operation is returned in the response. If the process definition has already been removed from the runtime state and the deletion is later re-triggered with `deleteHistory` set to `true`, a batch operation is created immediately and returned in the `batchOperation` field.

| Parameter     | Type                    | Description |
| ------------- | ----------------------- | ----------- |
| `resourceKey` | `ResourceKey`           |             |
| `body`        | `DeleteResourceRequest` |             |
| `ct`          | `CancellationToken`     |             |

**Returns:** `Task<DeleteResourceResponse>`

**Example**

```csharp
public static async Task DeleteResourceExample(ResourceKey resourceKey)
{
    using var client = CamundaClient.Create();

    await client.DeleteResourceAsync(
        resourceKey,
        new DeleteResourceRequest());
}
```

#### GetResourceAsync(ResourceKey, ConsistencyOptions\<ResourceResult\>?, CancellationToken)

```csharp
public Task<ResourceResult> GetResourceAsync(ResourceKey resourceKey, ConsistencyOptions<ResourceResult>? consistency = null, CancellationToken ct = default)
```

Get resource

Returns a deployed resource.

:::info
This endpoint does not return BPMN process definitions, DMN decision definitions, or form resources. To query BPMN process definitions or DMN decision definitions, use their respective APIs.
:::

| Parameter     | Type                                 | Description |
| ------------- | ------------------------------------ | ----------- |
| `resourceKey` | `ResourceKey`                        |             |
| `consistency` | `ConsistencyOptions<ResourceResult>` |             |
| `ct`          | `CancellationToken`                  |             |

**Returns:** `Task<ResourceResult>`

#### GetResourceContentAsync(ResourceKey, ConsistencyOptions\<object\>?, CancellationToken)

```csharp
public Task<object> GetResourceContentAsync(ResourceKey resourceKey, ConsistencyOptions<object>? consistency = null, CancellationToken ct = default)
```

Get RPA resource content (deprecated)

**Deprecated** — use `/resources/{resourceKey}/content/binary` instead, which supports all resource types and returns content as binary (octet-stream).

Returns the content of a deployed RPA resource as JSON.

:::info
This endpoint only supports RPA resources. For generic resource content in binary format, use the `/resources/{resourceKey}/content/binary` endpoint.
:::

| Parameter     | Type                         | Description |
| ------------- | ---------------------------- | ----------- |
| `resourceKey` | `ResourceKey`                |             |
| `consistency` | `ConsistencyOptions<Object>` |             |
| `ct`          | `CancellationToken`          |             |

**Returns:** `Task<Object>`

#### GetResourceContentBinaryAsync(ResourceKey, ConsistencyOptions\<byte[]\>?, CancellationToken)

```csharp
public Task<byte[]> GetResourceContentBinaryAsync(ResourceKey resourceKey, ConsistencyOptions<byte[]>? consistency = null, CancellationToken ct = default)
```

Get resource content as binary

Returns the content of a deployed resource in binary format (octet-stream).

:::info
This endpoint does not return BPMN process definitions, DMN decision definitions, or form resources. To query BPMN process definitions or DMN decision definitions, use their respective APIs.
:::

| Parameter     | Type                         | Description |
| ------------- | ---------------------------- | ----------- |
| `resourceKey` | `ResourceKey`                |             |
| `consistency` | `ConsistencyOptions<Byte[]>` |             |
| `ct`          | `CancellationToken`          |             |

**Returns:** `Task<Byte[]>`

**Example**

```csharp
public static async Task GetResourceContentBinaryExample(ResourceKey resourceKey)
{
    using var client = CamundaClient.Create();

    byte[] content = await client.GetResourceContentBinaryAsync(resourceKey);
    Console.WriteLine($"Binary content length: {content.Length} bytes");
}
```

#### SearchResourcesAsync(ResourceSearchQuery?, ConsistencyOptions\<ResourceSearchQueryResult\>?, CancellationToken)

```csharp
public Task<ResourceSearchQueryResult> SearchResourcesAsync(ResourceSearchQuery? body = null, ConsistencyOptions<ResourceSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search resources

Search for deployed resources based on given criteria.

:::info
This endpoint does not return BPMN process definitions, DMN decision definitions, or form resources. To query BPMN process definitions or DMN decision definitions, use their respective search APIs.
:::

| Parameter     | Type                                            | Description |
| ------------- | ----------------------------------------------- | ----------- |
| `body`        | `ResourceSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<ResourceSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                             |             |

**Returns:** `Task<ResourceSearchQueryResult>`

**Example**

```csharp
public static async Task SearchResourcesExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchResourcesAsync(new ResourceSearchQuery());
    foreach (var resource in result.Items!)
    {
        Console.WriteLine($"Resource: {resource.ResourceName}");
    }
}
```

### Jobs

#### CreateJobWorker(JobWorkerConfig, JobHandler)

```csharp
public JobWorker CreateJobWorker(JobWorkerConfig config, JobHandler handler)
```

Create a job worker that polls for and processes jobs of the specified type.

The handler receives an `ActivatedJob` and returns variables to auto-complete. Throw `BpmnErrorException` for BPMN errors, `JobFailureException` for explicit failures, or any other exception to auto-fail with `retries - 1`.

| Parameter | Type              | Description                                                                           |
| --------- | ----------------- | ------------------------------------------------------------------------------------- |
| `config`  | `JobWorkerConfig` | Worker configuration (job type, timeout, concurrency).                                |
| `handler` | `JobHandler`      | Async handler that processes each job. Return output variables (or null) to complete. |

**Returns:** `JobWorker` — The running `JobWorker` instance.

**Example**

```csharp
public static void CreateJobWorkerExample()
{
    using var client = CamundaClient.Create();

    var worker = client.CreateJobWorker(
        new JobWorkerConfig { JobType = "payment-service" },
        async (job, ct) =>
        {
            Console.WriteLine($"Processing job {job.JobKey}");
            return new { Success = true };
        });
}
```

#### CompleteJobAsync(ActivatedJob, JobCompletionRequest?, CancellationToken)

```csharp
public Task CompleteJobAsync(ActivatedJob job, JobCompletionRequest? body = null, CancellationToken ct = default)
```

Complete an activated job. When the job was activated with a lease, its `ActivatedJob.JobLeaseToken` is sent with the command (a leased job rejects a command without it), and the job's deadline governs the job-command retry rule.

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `job`     | `ActivatedJob`         |             |
| `body`    | `JobCompletionRequest` |             |
| `ct`      | `CancellationToken`    |             |

**Returns:** `Task`

#### FailJobAsync(ActivatedJob, JobFailRequest?, CancellationToken)

```csharp
public Task FailJobAsync(ActivatedJob job, JobFailRequest? body = null, CancellationToken ct = default)
```

Fail an activated job. When the job was activated with a lease, its `ActivatedJob.JobLeaseToken` is sent with the command, and the job's deadline bounds `UnfencedJobCommandRetry.WithinLease` retries.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `job`     | `ActivatedJob`      |             |
| `body`    | `JobFailRequest`    |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

#### ThrowJobErrorAsync(ActivatedJob, JobErrorRequest, CancellationToken)

```csharp
public Task ThrowJobErrorAsync(ActivatedJob job, JobErrorRequest body, CancellationToken ct = default)
```

Throw a BPMN error for an activated job. When the job was activated with a lease, its `ActivatedJob.JobLeaseToken` is sent with the command, and the job's deadline bounds `UnfencedJobCommandRetry.WithinLease` retries.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `job`     | `ActivatedJob`      |             |
| `body`    | `JobErrorRequest`   |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

#### CreateJobWorker(JobWorkerConfig, Func\<ActivatedJob, CancellationToken, Task\>)

```csharp
public JobWorker CreateJobWorker(JobWorkerConfig config, Func<ActivatedJob, CancellationToken, Task> handler)
```

Create a job worker with a handler that doesn't return output variables. The job is auto-completed with no variables on success.

| Parameter | Type                                          | Description |
| --------- | --------------------------------------------- | ----------- |
| `config`  | `JobWorkerConfig`                             |             |
| `handler` | `Func<ActivatedJob, CancellationToken, Task>` |             |

**Returns:** `JobWorker`

**Example**

```csharp
public static void CreateJobWorkerExample()
{
    using var client = CamundaClient.Create();

    var worker = client.CreateJobWorker(
        new JobWorkerConfig { JobType = "payment-service" },
        async (job, ct) =>
        {
            Console.WriteLine($"Processing job {job.JobKey}");
            return new { Success = true };
        });
}
```

#### ActivateJobsAsync(JobActivationRequest, CancellationToken)

```csharp
public Task<JobActivationResult> ActivateJobsAsync(JobActivationRequest body, CancellationToken ct = default)
```

Activate jobs

Iterate through all known partitions and activate jobs up to the requested maximum.

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `body`    | `JobActivationRequest` |             |
| `ct`      | `CancellationToken`    |             |

**Returns:** `Task<JobActivationResult>`

**Example**

```csharp
public static async Task ActivateJobsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.ActivateJobsAsync(new JobActivationRequest
    {
        Type = "my-job-type",
        MaxJobsToActivate = 10,
        Timeout = 300000,
        Worker = "my-worker",
    });

    foreach (var job in result.Jobs)
    {
        Console.WriteLine($"Job: {job.JobKey}");
    }
}
```

#### CompleteJobAsync(JobKey, JobCompletionRequest?, CancellationToken)

```csharp
public Task CompleteJobAsync(JobKey jobKey, JobCompletionRequest? body = null, CancellationToken ct = default)
```

Complete job

Complete a job with the given payload, which allows completing the associated service task.

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `jobKey`  | `JobKey`               |             |
| `body`    | `JobCompletionRequest` |             |
| `ct`      | `CancellationToken`    |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task CompleteJobExample(JobKey jobKey)
{
    using var client = CamundaClient.Create();

    await client.CompleteJobAsync(
        jobKey,
        new JobCompletionRequest());
}
```

#### FailJobAsync(JobKey, JobFailRequest?, CancellationToken)

```csharp
public Task FailJobAsync(JobKey jobKey, JobFailRequest? body = null, CancellationToken ct = default)
```

Fail job

Mark the job as failed.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `jobKey`  | `JobKey`            |             |
| `body`    | `JobFailRequest`    |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task FailJobExample(JobKey jobKey)
{
    using var client = CamundaClient.Create();

    await client.FailJobAsync(
        jobKey,
        new JobFailRequest
        {
            Retries = 3,
            RetryBackOff = 5000,
            ErrorMessage = "Something went wrong",
        });
}
```

#### GetGlobalJobStatisticsAsync(DateTimeOffset, DateTimeOffset, string?, ConsistencyOptions\<GlobalJobStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<GlobalJobStatisticsQueryResult> GetGlobalJobStatisticsAsync(DateTimeOffset from, DateTimeOffset to, string? jobType = null, ConsistencyOptions<GlobalJobStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Global job statistics

Returns global aggregated counts for jobs. Filter by the creation time window (required) and optionally by jobType.

| Parameter     | Type                                                 | Description |
| ------------- | ---------------------------------------------------- | ----------- |
| `from`        | `DateTimeOffset`                                     |             |
| `to`          | `DateTimeOffset`                                     |             |
| `jobType`     | `String`                                             |             |
| `consistency` | `ConsistencyOptions<GlobalJobStatisticsQueryResult>` |             |
| `ct`          | `CancellationToken`                                  |             |

**Returns:** `Task<GlobalJobStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetGlobalJobStatisticsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetGlobalJobStatisticsAsync(
        from: new DateTimeOffset(2024, 1, 1, 0, 0, 0, TimeSpan.Zero),
        to: new DateTimeOffset(2024, 12, 31, 23, 59, 59, TimeSpan.Zero));

    Console.WriteLine($"Global job stats: {result}");
}
```

#### GetJobErrorStatisticsAsync(JobErrorStatisticsQuery, ConsistencyOptions\<JobErrorStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<JobErrorStatisticsQueryResult> GetJobErrorStatisticsAsync(JobErrorStatisticsQuery body, ConsistencyOptions<JobErrorStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get error metrics for a job type

Returns aggregated metrics per error for the given jobType.

| Parameter     | Type                                                | Description |
| ------------- | --------------------------------------------------- | ----------- |
| `body`        | `JobErrorStatisticsQuery`                           |             |
| `consistency` | `ConsistencyOptions<JobErrorStatisticsQueryResult>` |             |
| `ct`          | `CancellationToken`                                 |             |

**Returns:** `Task<JobErrorStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetJobErrorStatisticsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetJobErrorStatisticsAsync(
        new JobErrorStatisticsQuery());

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Error: {stat.ErrorCode}");
    }
}
```

#### GetJobTimeSeriesStatisticsAsync(JobTimeSeriesStatisticsQuery, ConsistencyOptions\<JobTimeSeriesStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<JobTimeSeriesStatisticsQueryResult> GetJobTimeSeriesStatisticsAsync(JobTimeSeriesStatisticsQuery body, ConsistencyOptions<JobTimeSeriesStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get time-series metrics for a job type

Returns a list of time-bucketed metrics ordered ascending by time. The `from` and `to` fields select the time window of interest. Each item in the response corresponds to one time bucket of the requested resolution.

| Parameter     | Type                                                     | Description |
| ------------- | -------------------------------------------------------- | ----------- |
| `body`        | `JobTimeSeriesStatisticsQuery`                           |             |
| `consistency` | `ConsistencyOptions<JobTimeSeriesStatisticsQueryResult>` |             |
| `ct`          | `CancellationToken`                                      |             |

**Returns:** `Task<JobTimeSeriesStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetJobTimeSeriesStatisticsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetJobTimeSeriesStatisticsAsync(
        new JobTimeSeriesStatisticsQuery());

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Time series: {stat}");
    }
}
```

#### GetJobTypeStatisticsAsync(JobTypeStatisticsQuery, ConsistencyOptions\<JobTypeStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<JobTypeStatisticsQueryResult> GetJobTypeStatisticsAsync(JobTypeStatisticsQuery body, ConsistencyOptions<JobTypeStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get job statistics by type

Get statistics about jobs, grouped by job type.

| Parameter     | Type                                               | Description |
| ------------- | -------------------------------------------------- | ----------- |
| `body`        | `JobTypeStatisticsQuery`                           |             |
| `consistency` | `ConsistencyOptions<JobTypeStatisticsQueryResult>` |             |
| `ct`          | `CancellationToken`                                |             |

**Returns:** `Task<JobTypeStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetJobTypeStatisticsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetJobTypeStatisticsAsync(
        new JobTypeStatisticsQuery());

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Job type: {stat.JobType}");
    }
}
```

#### GetJobWorkerStatisticsAsync(JobWorkerStatisticsQuery, ConsistencyOptions\<JobWorkerStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<JobWorkerStatisticsQueryResult> GetJobWorkerStatisticsAsync(JobWorkerStatisticsQuery body, ConsistencyOptions<JobWorkerStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get job statistics by worker

Get statistics about jobs, grouped by worker, for a given job type.

| Parameter     | Type                                                 | Description |
| ------------- | ---------------------------------------------------- | ----------- |
| `body`        | `JobWorkerStatisticsQuery`                           |             |
| `consistency` | `ConsistencyOptions<JobWorkerStatisticsQueryResult>` |             |
| `ct`          | `CancellationToken`                                  |             |

**Returns:** `Task<JobWorkerStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetJobWorkerStatisticsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetJobWorkerStatisticsAsync(
        new JobWorkerStatisticsQuery());

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Worker: {stat.Worker}");
    }
}
```

#### SearchJobsAsync(JobSearchQuery?, ConsistencyOptions\<JobSearchQueryResult\>?, CancellationToken)

```csharp
public Task<JobSearchQueryResult> SearchJobsAsync(JobSearchQuery? body = null, ConsistencyOptions<JobSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search jobs

Search for jobs based on given criteria.

| Parameter     | Type                                       | Description |
| ------------- | ------------------------------------------ | ----------- |
| `body`        | `JobSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<JobSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                        |             |

**Returns:** `Task<JobSearchQueryResult>`

**Example**

```csharp
public static async Task SearchJobsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchJobsAsync(new JobSearchQuery());

    foreach (var job in result.Items)
    {
        Console.WriteLine($"Job: {job.JobKey}");
    }
}
```

#### ThrowJobErrorAsync(JobKey, JobErrorRequest, CancellationToken)

```csharp
public Task ThrowJobErrorAsync(JobKey jobKey, JobErrorRequest body, CancellationToken ct = default)
```

Throw error for job

Reports a business error (i.e. non-technical) that occurs while processing a job.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `jobKey`  | `JobKey`            |             |
| `body`    | `JobErrorRequest`   |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task ThrowJobErrorExample(JobKey jobKey)
{
    using var client = CamundaClient.Create();

    await client.ThrowJobErrorAsync(
        jobKey,
        new JobErrorRequest
        {
            ErrorCode = "VALIDATION_ERROR",
            ErrorMessage = "Input validation failed",
        });
}
```

#### UpdateJobAsync(JobKey, JobUpdateRequest, CancellationToken)

```csharp
public Task UpdateJobAsync(JobKey jobKey, JobUpdateRequest body, CancellationToken ct = default)
```

Update job

Update a job with the given key.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `jobKey`  | `JobKey`            |             |
| `body`    | `JobUpdateRequest`  |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task UpdateJobExample(JobKey jobKey)
{
    using var client = CamundaClient.Create();

    await client.UpdateJobAsync(
        jobKey,
        new JobUpdateRequest
        {
            Changeset = new JobChangeset { Retries = 3 },
        });
}
```

#### UpdateJobsBatchOperationAsync(JobBatchUpdateRequest, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> UpdateJobsBatchOperationAsync(JobBatchUpdateRequest body, CancellationToken ct = default)
```

Update jobs (batch)

Creates a batch operation to update jobs matching the given filter. At least one changeset field must be non-null. This is done asynchronously; the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter | Type                    | Description |
| --------- | ----------------------- | ----------- |
| `body`    | `JobBatchUpdateRequest` |             |
| `ct`      | `CancellationToken`     |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task UpdateJobsBatchOperationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.UpdateJobsBatchOperationAsync(
        new JobBatchUpdateRequest
        {
            Filter = new JobFilter
            {
                Type = new StringFilterProperty { Eq = "my-job-type" },
            },
            Changeset = new JobChangeset { Retries = 3 },
        });

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

### Job Workers

#### RunWorkersAsync(TimeSpan?, CancellationToken)

```csharp
public Task RunWorkersAsync(TimeSpan? gracePeriod = null, CancellationToken ct = default)
```

Block until cancellation is requested, keeping all registered workers alive. This is the typical entry point for worker-only applications.

When the token is cancelled, all workers are stopped gracefully.

| Parameter     | Type                 | Description                                                                     |
| ------------- | -------------------- | ------------------------------------------------------------------------------- |
| `gracePeriod` | `Nullable<TimeSpan>` | Time to wait for in-flight jobs to finish during shutdown. Default: 10 seconds. |
| `ct`          | `CancellationToken`  | Cancellation token that signals shutdown.                                       |

**Returns:** `Task`

**Example**

```csharp
public static async Task RunWorkersExample(CancellationToken ct)
{
    using var client = CamundaClient.Create();

    client.CreateJobWorker(
        new JobWorkerConfig { JobType = "payment-service" },
        async (job, jobCt) =>
        {
            Console.WriteLine($"Processing job {job.JobKey}");
            return null;
        });

    await client.RunWorkersAsync(gracePeriod: TimeSpan.FromSeconds(10), ct);
}
```

#### StopAllWorkersAsync(TimeSpan?)

```csharp
public Task StopAllWorkersAsync(TimeSpan? gracePeriod = null)
```

Stop all registered workers and wait for in-flight jobs to drain.

| Parameter     | Type                 | Description |
| ------------- | -------------------- | ----------- |
| `gracePeriod` | `Nullable<TimeSpan>` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task StopAllWorkersExample()
{
    using var client = CamundaClient.Create();

    client.CreateJobWorker(
        new JobWorkerConfig { JobType = "payment-service" },
        async (job, ct) =>
        {
            Console.WriteLine($"Processing job {job.JobKey}");
            return null;
        });

    await client.StopAllWorkersAsync(gracePeriod: TimeSpan.FromSeconds(5));
}
```

#### GetWorkers()

```csharp
public IReadOnlyList<JobWorker> GetWorkers()
```

Returns a snapshot of all registered workers.

**Returns:** `IReadOnlyList<JobWorker>`

**Example**

```csharp
public static void GetWorkersExample()
{
    using var client = CamundaClient.Create();

    client.CreateJobWorker(
        new JobWorkerConfig { JobType = "payment-service" },
        async (job, ct) =>
        {
            Console.WriteLine($"Processing job {job.JobKey}");
            return null;
        });

    var workers = client.GetWorkers();
    foreach (var worker in workers)
    {
        Console.WriteLine($"Worker: {worker.Name}, Active: {worker.ActiveJobs}");
    }
}
```

### Elements

#### ActivateAdHocSubProcessActivitiesAsync(ElementInstanceKey, AdHocSubProcessActivateActivitiesInstruction, CancellationToken)

```csharp
public Task ActivateAdHocSubProcessActivitiesAsync(ElementInstanceKey adHocSubProcessInstanceKey, AdHocSubProcessActivateActivitiesInstruction body, CancellationToken ct = default)
```

Activate activities within an ad-hoc sub-process

Activates selected activities within an ad-hoc sub-process identified by element ID. The provided element IDs must exist within the ad-hoc sub-process instance identified by the provided adHocSubProcessInstanceKey.

| Parameter                    | Type                                           | Description |
| ---------------------------- | ---------------------------------------------- | ----------- |
| `adHocSubProcessInstanceKey` | `ElementInstanceKey`                           |             |
| `body`                       | `AdHocSubProcessActivateActivitiesInstruction` |             |
| `ct`                         | `CancellationToken`                            |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task ActivateAdHocSubProcessActivitiesExample(ElementInstanceKey elementInstanceKey)
{
    using var client = CamundaClient.Create();

    await client.ActivateAdHocSubProcessActivitiesAsync(
        elementInstanceKey,
        new AdHocSubProcessActivateActivitiesInstruction());
}
```

#### GetElementInstanceAsync(ElementInstanceKey, ConsistencyOptions\<ElementInstanceResult\>?, CancellationToken)

```csharp
public Task<ElementInstanceResult> GetElementInstanceAsync(ElementInstanceKey elementInstanceKey, ConsistencyOptions<ElementInstanceResult>? consistency = null, CancellationToken ct = default)
```

Get element instance

Returns element instance as JSON.

| Parameter            | Type                                        | Description |
| -------------------- | ------------------------------------------- | ----------- |
| `elementInstanceKey` | `ElementInstanceKey`                        |             |
| `consistency`        | `ConsistencyOptions<ElementInstanceResult>` |             |
| `ct`                 | `CancellationToken`                         |             |

**Returns:** `Task<ElementInstanceResult>`

**Example**

```csharp
public static async Task GetElementInstanceExample(ElementInstanceKey elementInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetElementInstanceAsync(
        elementInstanceKey);

    Console.WriteLine($"Element: {result.ElementId}");
}
```

#### SearchElementInstanceWaitStatesAsync(ElementInstanceWaitStateQuery?, ConsistencyOptions\<ElementInstanceWaitStateQueryResult\>?, CancellationToken)

```csharp
public Task<ElementInstanceWaitStateQueryResult> SearchElementInstanceWaitStatesAsync(ElementInstanceWaitStateQuery? body = null, ConsistencyOptions<ElementInstanceWaitStateQueryResult>? consistency = null, CancellationToken ct = default)
```

Search element instance wait states

Returns the wait states for element instances matching the given filter.

| Parameter     | Type                                                      | Description |
| ------------- | --------------------------------------------------------- | ----------- |
| `body`        | `ElementInstanceWaitStateQuery`                           |             |
| `consistency` | `ConsistencyOptions<ElementInstanceWaitStateQueryResult>` |             |
| `ct`          | `CancellationToken`                                       |             |

**Returns:** `Task<ElementInstanceWaitStateQueryResult>`

**Example**

```csharp
public static async Task SearchElementInstanceWaitStatesExample(ProcessInstanceKey processInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.SearchElementInstanceWaitStatesAsync(
        new ElementInstanceWaitStateQuery
        {
            Filter = new ElementInstanceWaitStateFilter
            {
                ProcessInstanceKey = new ProcessInstanceKeyFilterProperty
                {
                    Eq = processInstanceKey,
                },
            },
        });

    foreach (var waitState in result.Items)
    {
        var details = waitState.Details switch
        {
            JobWaitStateDetails job => $"waiting on job '{job.JobType}'",
            MessageWaitStateDetails message => $"waiting for message '{message.MessageName}'",
            _ => "waiting",
        };
        Console.WriteLine($"{waitState.ElementId}: {details}");
    }
}
```

#### SearchElementInstancesAsync(ElementInstanceSearchQuery?, ConsistencyOptions\<ElementInstanceSearchQueryResult\>?, CancellationToken)

```csharp
public Task<ElementInstanceSearchQueryResult> SearchElementInstancesAsync(ElementInstanceSearchQuery? body = null, ConsistencyOptions<ElementInstanceSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search element instances

Search for element instances based on given criteria.

| Parameter     | Type                                                   | Description |
| ------------- | ------------------------------------------------------ | ----------- |
| `body`        | `ElementInstanceSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<ElementInstanceSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                    |             |

**Returns:** `Task<ElementInstanceSearchQueryResult>`

**Example**

```csharp
public static async Task SearchElementInstancesExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchElementInstancesAsync(
        new ElementInstanceSearchQuery());

    foreach (var ei in result.Items)
    {
        Console.WriteLine($"Element instance: {ei.ElementInstanceKey}");
    }
}
```

### Groups

#### AssignClientToGroupAsync(GroupId, ClientId, CancellationToken)

```csharp
public Task AssignClientToGroupAsync(GroupId groupId, ClientId clientId, CancellationToken ct = default)
```

Assign a client to a group

Assigns a client to a group, making it a member of the group. Members of the group inherit the group authorizations, roles, and tenant assignments.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `groupId`  | `GroupId`           |             |
| `clientId` | `ClientId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### AssignMappingRuleToGroupAsync(GroupId, MappingRuleId, CancellationToken)

```csharp
public Task AssignMappingRuleToGroupAsync(GroupId groupId, MappingRuleId mappingRuleId, CancellationToken ct = default)
```

Assign a mapping rule to a group

Assigns a mapping rule to a group.

| Parameter       | Type                | Description |
| --------------- | ------------------- | ----------- |
| `groupId`       | `GroupId`           |             |
| `mappingRuleId` | `MappingRuleId`     |             |
| `ct`            | `CancellationToken` |             |

**Returns:** `Task`

#### AssignUserToGroupAsync(GroupId, Username, CancellationToken)

```csharp
public Task AssignUserToGroupAsync(GroupId groupId, Username username, CancellationToken ct = default)
```

Assign a user to a group

Assigns a user to a group, making the user a member of the group. Group members inherit the group authorizations, roles, and tenant assignments.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `groupId`  | `GroupId`           |             |
| `username` | `Username`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### CreateGroupAsync(GroupCreateRequest?, CancellationToken)

```csharp
public Task<GroupCreateResult> CreateGroupAsync(GroupCreateRequest? body = null, CancellationToken ct = default)
```

Create group

Create a new group.

The supplied `groupId` is validated against `^[a-zA-Z0-9_~@.+-]+$` (max 256 characters) by `IdentifierValidator.validateId` in the runtime. This strict validation applies wherever the Groups API is available: in OIDC deployments that set `camunda.security.authentication.oidc.groupsClaim` the Groups API (including this endpoint) is disabled entirely, so group CRUD never sees externally-minted IdP IDs. The BYOG relaxation only loosens validation when a group is referenced _as a member_ of a role or tenant (`assignRoleToGroup`, `assignGroupToTenant`); group CRUD itself always uses the strict default-id regex. The constraint is not advertised on the `GroupId` schema so that the same schema can be reused at member-reference sites without falsely rejecting externally-minted IdP group IDs there.

| Parameter | Type                 | Description |
| --------- | -------------------- | ----------- |
| `body`    | `GroupCreateRequest` |             |
| `ct`      | `CancellationToken`  |             |

**Returns:** `Task<GroupCreateResult>`

**Example**

```csharp
public static async Task CreateGroupExample(GroupId groupId)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateGroupAsync(new GroupCreateRequest
    {
        GroupId = groupId,
        Name = "Engineering",
    });

    Console.WriteLine($"Group key: {result.GroupId}");
}
```

#### DeleteGroupAsync(GroupId, CancellationToken)

```csharp
public Task DeleteGroupAsync(GroupId groupId, CancellationToken ct = default)
```

Delete group

Deletes the group with the given ID.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `groupId` | `GroupId`           |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

#### GetGroupAsync(GroupId, ConsistencyOptions\<GroupResult\>?, CancellationToken)

```csharp
public Task<GroupResult> GetGroupAsync(GroupId groupId, ConsistencyOptions<GroupResult>? consistency = null, CancellationToken ct = default)
```

Get group

Get a group by its ID.

| Parameter     | Type                              | Description |
| ------------- | --------------------------------- | ----------- |
| `groupId`     | `GroupId`                         |             |
| `consistency` | `ConsistencyOptions<GroupResult>` |             |
| `ct`          | `CancellationToken`               |             |

**Returns:** `Task<GroupResult>`

#### SearchClientsForGroupAsync(GroupId, GroupClientSearchQueryRequest?, ConsistencyOptions\<GroupClientSearchResult\>?, CancellationToken)

```csharp
public Task<GroupClientSearchResult> SearchClientsForGroupAsync(GroupId groupId, GroupClientSearchQueryRequest? body = null, ConsistencyOptions<GroupClientSearchResult>? consistency = null, CancellationToken ct = default)
```

Search group clients

Search clients assigned to a group.

| Parameter     | Type                                          | Description |
| ------------- | --------------------------------------------- | ----------- |
| `groupId`     | `GroupId`                                     |             |
| `body`        | `GroupClientSearchQueryRequest`               |             |
| `consistency` | `ConsistencyOptions<GroupClientSearchResult>` |             |
| `ct`          | `CancellationToken`                           |             |

**Returns:** `Task<GroupClientSearchResult>`

#### SearchGroupsAsync(GroupSearchQueryRequest?, ConsistencyOptions\<GroupSearchQueryResult\>?, CancellationToken)

```csharp
public Task<GroupSearchQueryResult> SearchGroupsAsync(GroupSearchQueryRequest? body = null, ConsistencyOptions<GroupSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search groups

Search for groups based on given criteria.

| Parameter     | Type                                         | Description |
| ------------- | -------------------------------------------- | ----------- |
| `body`        | `GroupSearchQueryRequest`                    |             |
| `consistency` | `ConsistencyOptions<GroupSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                          |             |

**Returns:** `Task<GroupSearchQueryResult>`

**Example**

```csharp
public static async Task SearchGroupsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchGroupsAsync(new GroupSearchQueryRequest());

    foreach (var group in result.Items)
    {
        Console.WriteLine($"Group: {group.Name}");
    }
}
```

#### SearchMappingRulesForGroupAsync(GroupId, MappingRuleSearchQueryRequest?, ConsistencyOptions\<GroupMappingRuleSearchResult\>?, CancellationToken)

```csharp
public Task<GroupMappingRuleSearchResult> SearchMappingRulesForGroupAsync(GroupId groupId, MappingRuleSearchQueryRequest? body = null, ConsistencyOptions<GroupMappingRuleSearchResult>? consistency = null, CancellationToken ct = default)
```

Search group mapping rules

Search mapping rules assigned to a group.

| Parameter     | Type                                               | Description |
| ------------- | -------------------------------------------------- | ----------- |
| `groupId`     | `GroupId`                                          |             |
| `body`        | `MappingRuleSearchQueryRequest`                    |             |
| `consistency` | `ConsistencyOptions<GroupMappingRuleSearchResult>` |             |
| `ct`          | `CancellationToken`                                |             |

**Returns:** `Task<GroupMappingRuleSearchResult>`

#### SearchUsersForGroupAsync(GroupId, GroupUserSearchQueryRequest?, ConsistencyOptions\<GroupUserSearchResult\>?, CancellationToken)

```csharp
public Task<GroupUserSearchResult> SearchUsersForGroupAsync(GroupId groupId, GroupUserSearchQueryRequest? body = null, ConsistencyOptions<GroupUserSearchResult>? consistency = null, CancellationToken ct = default)
```

Search group users

Search users assigned to a group.

| Parameter     | Type                                        | Description |
| ------------- | ------------------------------------------- | ----------- |
| `groupId`     | `GroupId`                                   |             |
| `body`        | `GroupUserSearchQueryRequest`               |             |
| `consistency` | `ConsistencyOptions<GroupUserSearchResult>` |             |
| `ct`          | `CancellationToken`                         |             |

**Returns:** `Task<GroupUserSearchResult>`

#### UnassignClientFromGroupAsync(GroupId, ClientId, CancellationToken)

```csharp
public Task UnassignClientFromGroupAsync(GroupId groupId, ClientId clientId, CancellationToken ct = default)
```

Unassign a client from a group

Unassigns a client from a group. The client is removed as a group member, with associated authorizations, roles, and tenant assignments no longer applied.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `groupId`  | `GroupId`           |             |
| `clientId` | `ClientId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### UnassignMappingRuleFromGroupAsync(GroupId, MappingRuleId, CancellationToken)

```csharp
public Task UnassignMappingRuleFromGroupAsync(GroupId groupId, MappingRuleId mappingRuleId, CancellationToken ct = default)
```

Unassign a mapping rule from a group

Unassigns a mapping rule from a group.

| Parameter       | Type                | Description |
| --------------- | ------------------- | ----------- |
| `groupId`       | `GroupId`           |             |
| `mappingRuleId` | `MappingRuleId`     |             |
| `ct`            | `CancellationToken` |             |

**Returns:** `Task`

#### UnassignUserFromGroupAsync(GroupId, Username, CancellationToken)

```csharp
public Task UnassignUserFromGroupAsync(GroupId groupId, Username username, CancellationToken ct = default)
```

Unassign a user from a group

Unassigns a user from a group. The user is removed as a group member, with associated authorizations, roles, and tenant assignments no longer applied.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `groupId`  | `GroupId`           |             |
| `username` | `Username`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### UpdateGroupAsync(GroupId, GroupUpdateRequest, CancellationToken)

```csharp
public Task<GroupUpdateResult> UpdateGroupAsync(GroupId groupId, GroupUpdateRequest body, CancellationToken ct = default)
```

Update group

Update a group with the given ID.

| Parameter | Type                 | Description |
| --------- | -------------------- | ----------- |
| `groupId` | `GroupId`            |             |
| `body`    | `GroupUpdateRequest` |             |
| `ct`      | `CancellationToken`  |             |

**Returns:** `Task<GroupUpdateResult>`

### Tenants

#### AssignClientToTenantAsync(TenantId, ClientId, CancellationToken)

```csharp
public Task AssignClientToTenantAsync(TenantId tenantId, ClientId clientId, CancellationToken ct = default)
```

Assign a client to a tenant

Assign the client to the specified tenant. The client can then access tenant data and perform authorized actions.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `tenantId` | `TenantId`          |             |
| `clientId` | `ClientId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### AssignGroupToTenantAsync(TenantId, GroupId, CancellationToken)

```csharp
public Task AssignGroupToTenantAsync(TenantId tenantId, GroupId groupId, CancellationToken ct = default)
```

Assign a group to a tenant

Assigns a group to a specified tenant. Group members (users, clients) can then access tenant data and perform authorized actions.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `tenantId` | `TenantId`          |             |
| `groupId`  | `GroupId`           |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### AssignMappingRuleToTenantAsync(TenantId, MappingRuleId, CancellationToken)

```csharp
public Task AssignMappingRuleToTenantAsync(TenantId tenantId, MappingRuleId mappingRuleId, CancellationToken ct = default)
```

Assign a mapping rule to a tenant

Assign a single mapping rule to a specified tenant.

| Parameter       | Type                | Description |
| --------------- | ------------------- | ----------- |
| `tenantId`      | `TenantId`          |             |
| `mappingRuleId` | `MappingRuleId`     |             |
| `ct`            | `CancellationToken` |             |

**Returns:** `Task`

#### AssignRoleToTenantAsync(TenantId, RoleId, CancellationToken)

```csharp
public Task AssignRoleToTenantAsync(TenantId tenantId, RoleId roleId, CancellationToken ct = default)
```

Assign a role to a tenant

Assigns a role to a specified tenant. Users, Clients or Groups, that have the role assigned, will get access to the tenant's data and can perform actions according to their authorizations.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `tenantId` | `TenantId`          |             |
| `roleId`   | `RoleId`            |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### AssignUserToTenantAsync(TenantId, Username, CancellationToken)

```csharp
public Task AssignUserToTenantAsync(TenantId tenantId, Username username, CancellationToken ct = default)
```

Assign a user to a tenant

Assign a single user to a specified tenant. The user can then access tenant data and perform authorized actions.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `tenantId` | `TenantId`          |             |
| `username` | `Username`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task AssignUserToTenantExample(TenantId tenantId, Username username)
{
    using var client = CamundaClient.Create();

    await client.AssignUserToTenantAsync(
        tenantId,
        username);
}
```

#### CreateTenantAsync(TenantCreateRequest, CancellationToken)

```csharp
public Task<TenantCreateResult> CreateTenantAsync(TenantCreateRequest body, CancellationToken ct = default)
```

Create tenant

Creates a new tenant.

| Parameter | Type                  | Description |
| --------- | --------------------- | ----------- |
| `body`    | `TenantCreateRequest` |             |
| `ct`      | `CancellationToken`   |             |

**Returns:** `Task<TenantCreateResult>`

**Example**

```csharp
public static async Task CreateTenantExample(TenantId tenantId)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateTenantAsync(new TenantCreateRequest
    {
        TenantId = tenantId,
        Name = "Acme Corporation",
    });

    Console.WriteLine($"Tenant key: {result.TenantId}");
}
```

#### DeleteTenantAsync(TenantId, CancellationToken)

```csharp
public Task DeleteTenantAsync(TenantId tenantId, CancellationToken ct = default)
```

Delete tenant

Deletes an existing tenant.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `tenantId` | `TenantId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteTenantExample(TenantId tenantId)
{
    using var client = CamundaClient.Create();

    await client.DeleteTenantAsync(tenantId);
}
```

#### GetTenantAsync(TenantId, ConsistencyOptions\<TenantResult\>?, CancellationToken)

```csharp
public Task<TenantResult> GetTenantAsync(TenantId tenantId, ConsistencyOptions<TenantResult>? consistency = null, CancellationToken ct = default)
```

Get tenant

Retrieves a single tenant by tenant ID.

| Parameter     | Type                               | Description |
| ------------- | ---------------------------------- | ----------- |
| `tenantId`    | `TenantId`                         |             |
| `consistency` | `ConsistencyOptions<TenantResult>` |             |
| `ct`          | `CancellationToken`                |             |

**Returns:** `Task<TenantResult>`

**Example**

```csharp
public static async Task GetTenantExample(TenantId tenantId)
{
    using var client = CamundaClient.Create();

    var result = await client.GetTenantAsync(tenantId);
    Console.WriteLine($"Tenant: {result.Name}");
}
```

#### GetUsageMetricsAsync(DateTimeOffset, DateTimeOffset, TenantId?, bool?, ConsistencyOptions\<UsageMetricsResponse\>?, CancellationToken)

```csharp
public Task<UsageMetricsResponse> GetUsageMetricsAsync(DateTimeOffset startTime, DateTimeOffset endTime, TenantId? tenantId = null, bool? withTenants = null, ConsistencyOptions<UsageMetricsResponse>? consistency = null, CancellationToken ct = default)
```

Get usage metrics

Retrieve the usage metrics based on given criteria.

| Parameter     | Type                                       | Description |
| ------------- | ------------------------------------------ | ----------- |
| `startTime`   | `DateTimeOffset`                           |             |
| `endTime`     | `DateTimeOffset`                           |             |
| `tenantId`    | `Nullable<TenantId>`                       |             |
| `withTenants` | `Nullable<Boolean>`                        |             |
| `consistency` | `ConsistencyOptions<UsageMetricsResponse>` |             |
| `ct`          | `CancellationToken`                        |             |

**Returns:** `Task<UsageMetricsResponse>`

**Example**

```csharp
public static async Task GetUsageMetricsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetUsageMetricsAsync(
        startTime: new DateTimeOffset(2024, 1, 1, 0, 0, 0, TimeSpan.Zero),
        endTime: new DateTimeOffset(2024, 12, 31, 23, 59, 59, TimeSpan.Zero));

    Console.WriteLine($"Metrics: {result}");
}
```

#### SearchClientsForTenantAsync(TenantId, TenantClientSearchQueryRequest?, ConsistencyOptions\<TenantClientSearchResult\>?, CancellationToken)

```csharp
public Task<TenantClientSearchResult> SearchClientsForTenantAsync(TenantId tenantId, TenantClientSearchQueryRequest? body = null, ConsistencyOptions<TenantClientSearchResult>? consistency = null, CancellationToken ct = default)
```

Search clients for tenant

Retrieves a filtered and sorted list of clients for a specified tenant.

| Parameter     | Type                                           | Description |
| ------------- | ---------------------------------------------- | ----------- |
| `tenantId`    | `TenantId`                                     |             |
| `body`        | `TenantClientSearchQueryRequest`               |             |
| `consistency` | `ConsistencyOptions<TenantClientSearchResult>` |             |
| `ct`          | `CancellationToken`                            |             |

**Returns:** `Task<TenantClientSearchResult>`

#### SearchGroupIdsForTenantAsync(TenantId, TenantGroupSearchQueryRequest?, ConsistencyOptions\<TenantGroupSearchResult\>?, CancellationToken)

```csharp
public Task<TenantGroupSearchResult> SearchGroupIdsForTenantAsync(TenantId tenantId, TenantGroupSearchQueryRequest? body = null, ConsistencyOptions<TenantGroupSearchResult>? consistency = null, CancellationToken ct = default)
```

Search groups for tenant

Retrieves a filtered and sorted list of groups for a specified tenant.

| Parameter     | Type                                          | Description |
| ------------- | --------------------------------------------- | ----------- |
| `tenantId`    | `TenantId`                                    |             |
| `body`        | `TenantGroupSearchQueryRequest`               |             |
| `consistency` | `ConsistencyOptions<TenantGroupSearchResult>` |             |
| `ct`          | `CancellationToken`                           |             |

**Returns:** `Task<TenantGroupSearchResult>`

**Example**

```csharp
public static async Task SearchGroupIdsForTenantExample(TenantId tenantId)
{
    using var client = CamundaClient.Create();

    var result = await client.SearchGroupIdsForTenantAsync(
        tenantId,
        new TenantGroupSearchQueryRequest());

    foreach (var group in result.Items)
    {
        Console.WriteLine($"Group: {group.GroupId}");
    }
}
```

#### SearchMappingRulesForTenantAsync(TenantId, MappingRuleSearchQueryRequest?, ConsistencyOptions\<TenantMappingRuleSearchResult\>?, CancellationToken)

```csharp
public Task<TenantMappingRuleSearchResult> SearchMappingRulesForTenantAsync(TenantId tenantId, MappingRuleSearchQueryRequest? body = null, ConsistencyOptions<TenantMappingRuleSearchResult>? consistency = null, CancellationToken ct = default)
```

Search mapping rules for tenant

Retrieves a filtered and sorted list of MappingRules for a specified tenant.

| Parameter     | Type                                                | Description |
| ------------- | --------------------------------------------------- | ----------- |
| `tenantId`    | `TenantId`                                          |             |
| `body`        | `MappingRuleSearchQueryRequest`                     |             |
| `consistency` | `ConsistencyOptions<TenantMappingRuleSearchResult>` |             |
| `ct`          | `CancellationToken`                                 |             |

**Returns:** `Task<TenantMappingRuleSearchResult>`

#### SearchRolesForTenantAsync(TenantId, RoleSearchQueryRequest?, ConsistencyOptions\<TenantRoleSearchResult\>?, CancellationToken)

```csharp
public Task<TenantRoleSearchResult> SearchRolesForTenantAsync(TenantId tenantId, RoleSearchQueryRequest? body = null, ConsistencyOptions<TenantRoleSearchResult>? consistency = null, CancellationToken ct = default)
```

Search roles for tenant

Retrieves a filtered and sorted list of roles for a specified tenant.

| Parameter     | Type                                         | Description |
| ------------- | -------------------------------------------- | ----------- |
| `tenantId`    | `TenantId`                                   |             |
| `body`        | `RoleSearchQueryRequest`                     |             |
| `consistency` | `ConsistencyOptions<TenantRoleSearchResult>` |             |
| `ct`          | `CancellationToken`                          |             |

**Returns:** `Task<TenantRoleSearchResult>`

#### SearchTenantsAsync(TenantSearchQueryRequest?, ConsistencyOptions\<TenantSearchQueryResult\>?, CancellationToken)

```csharp
public Task<TenantSearchQueryResult> SearchTenantsAsync(TenantSearchQueryRequest? body = null, ConsistencyOptions<TenantSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search tenants

Retrieves a filtered and sorted list of tenants.

| Parameter     | Type                                          | Description |
| ------------- | --------------------------------------------- | ----------- |
| `body`        | `TenantSearchQueryRequest`                    |             |
| `consistency` | `ConsistencyOptions<TenantSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                           |             |

**Returns:** `Task<TenantSearchQueryResult>`

**Example**

```csharp
public static async Task SearchTenantsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchTenantsAsync(new TenantSearchQueryRequest());

    foreach (var tenant in result.Items)
    {
        Console.WriteLine($"Tenant: {tenant.Name}");
    }
}
```

#### SearchUsersForTenantAsync(TenantId, TenantUserSearchQueryRequest?, ConsistencyOptions\<TenantUserSearchResult\>?, CancellationToken)

```csharp
public Task<TenantUserSearchResult> SearchUsersForTenantAsync(TenantId tenantId, TenantUserSearchQueryRequest? body = null, ConsistencyOptions<TenantUserSearchResult>? consistency = null, CancellationToken ct = default)
```

Search users for tenant

Retrieves a filtered and sorted list of users for a specified tenant.

| Parameter     | Type                                         | Description |
| ------------- | -------------------------------------------- | ----------- |
| `tenantId`    | `TenantId`                                   |             |
| `body`        | `TenantUserSearchQueryRequest`               |             |
| `consistency` | `ConsistencyOptions<TenantUserSearchResult>` |             |
| `ct`          | `CancellationToken`                          |             |

**Returns:** `Task<TenantUserSearchResult>`

#### UnassignClientFromTenantAsync(TenantId, ClientId, CancellationToken)

```csharp
public Task UnassignClientFromTenantAsync(TenantId tenantId, ClientId clientId, CancellationToken ct = default)
```

Unassign a client from a tenant

Unassigns the client from the specified tenant. The client can no longer access tenant data.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `tenantId` | `TenantId`          |             |
| `clientId` | `ClientId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### UnassignGroupFromTenantAsync(TenantId, GroupId, CancellationToken)

```csharp
public Task UnassignGroupFromTenantAsync(TenantId tenantId, GroupId groupId, CancellationToken ct = default)
```

Unassign a group from a tenant

Unassigns a group from a specified tenant. Members of the group (users, clients) will no longer have access to the tenant's data - except they are assigned directly to the tenant.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `tenantId` | `TenantId`          |             |
| `groupId`  | `GroupId`           |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### UnassignMappingRuleFromTenantAsync(TenantId, MappingRuleId, CancellationToken)

```csharp
public Task UnassignMappingRuleFromTenantAsync(TenantId tenantId, MappingRuleId mappingRuleId, CancellationToken ct = default)
```

Unassign a mapping rule from a tenant

Unassigns a single mapping rule from a specified tenant without deleting the rule.

| Parameter       | Type                | Description |
| --------------- | ------------------- | ----------- |
| `tenantId`      | `TenantId`          |             |
| `mappingRuleId` | `MappingRuleId`     |             |
| `ct`            | `CancellationToken` |             |

**Returns:** `Task`

#### UnassignRoleFromTenantAsync(TenantId, RoleId, CancellationToken)

```csharp
public Task UnassignRoleFromTenantAsync(TenantId tenantId, RoleId roleId, CancellationToken ct = default)
```

Unassign a role from a tenant

Unassigns a role from a specified tenant. Users, Clients or Groups, that have the role assigned, will no longer have access to the tenant's data - unless they are assigned directly to the tenant.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `tenantId` | `TenantId`          |             |
| `roleId`   | `RoleId`            |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### UnassignUserFromTenantAsync(TenantId, Username, CancellationToken)

```csharp
public Task UnassignUserFromTenantAsync(TenantId tenantId, Username username, CancellationToken ct = default)
```

Unassign a user from a tenant

Unassigns the user from the specified tenant. The user can no longer access tenant data.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `tenantId` | `TenantId`          |             |
| `username` | `Username`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task UnassignUserFromTenantExample(TenantId tenantId, Username username)
{
    using var client = CamundaClient.Create();

    await client.UnassignUserFromTenantAsync(
        tenantId,
        username);
}
```

#### UpdateTenantAsync(TenantId, TenantUpdateRequest, CancellationToken)

```csharp
public Task<TenantUpdateResult> UpdateTenantAsync(TenantId tenantId, TenantUpdateRequest body, CancellationToken ct = default)
```

Update tenant

Updates an existing tenant.

| Parameter  | Type                  | Description |
| ---------- | --------------------- | ----------- |
| `tenantId` | `TenantId`            |             |
| `body`     | `TenantUpdateRequest` |             |
| `ct`       | `CancellationToken`   |             |

**Returns:** `Task<TenantUpdateResult>`

**Example**

```csharp
public static async Task UpdateTenantExample(TenantId tenantId)
{
    using var client = CamundaClient.Create();

    await client.UpdateTenantAsync(
        tenantId,
        new TenantUpdateRequest
        {
            Name = "Acme Corp International",
        });
}
```

### Roles

#### AssignRoleToClientAsync(RoleId, ClientId, CancellationToken)

```csharp
public Task AssignRoleToClientAsync(RoleId roleId, ClientId clientId, CancellationToken ct = default)
```

Assign a role to a client

Assigns the specified role to the client. The client will inherit the authorizations associated with this role.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `roleId`   | `RoleId`            |             |
| `clientId` | `ClientId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### AssignRoleToGroupAsync(RoleId, GroupId, CancellationToken)

```csharp
public Task AssignRoleToGroupAsync(RoleId roleId, GroupId groupId, CancellationToken ct = default)
```

Assign a role to a group

Assigns the specified role to the group. Every member of the group (user or client) will inherit the authorizations associated with this role.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `roleId`  | `RoleId`            |             |
| `groupId` | `GroupId`           |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

#### AssignRoleToMappingRuleAsync(RoleId, MappingRuleId, CancellationToken)

```csharp
public Task AssignRoleToMappingRuleAsync(RoleId roleId, MappingRuleId mappingRuleId, CancellationToken ct = default)
```

Assign a role to a mapping rule

Assigns a role to a mapping rule.

| Parameter       | Type                | Description |
| --------------- | ------------------- | ----------- |
| `roleId`        | `RoleId`            |             |
| `mappingRuleId` | `MappingRuleId`     |             |
| `ct`            | `CancellationToken` |             |

**Returns:** `Task`

#### AssignRoleToUserAsync(RoleId, Username, CancellationToken)

```csharp
public Task AssignRoleToUserAsync(RoleId roleId, Username username, CancellationToken ct = default)
```

Assign a role to a user

Assigns the specified role to the user. The user will inherit the authorizations associated with this role.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `roleId`   | `RoleId`            |             |
| `username` | `Username`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### CreateRoleAsync(RoleCreateRequest?, CancellationToken)

```csharp
public Task<RoleCreateResult> CreateRoleAsync(RoleCreateRequest? body = null, CancellationToken ct = default)
```

Create role

Create a new role.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `body`    | `RoleCreateRequest` |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<RoleCreateResult>`

**Example**

```csharp
public static async Task CreateRoleExample()
{
    using var client = CamundaClient.Create();

    var result = await client.CreateRoleAsync(new RoleCreateRequest
    {
        Name = "developer",
    });

    Console.WriteLine($"Role key: {result.RoleId}");
}
```

#### DeleteRoleAsync(RoleId, CancellationToken)

```csharp
public Task DeleteRoleAsync(RoleId roleId, CancellationToken ct = default)
```

Delete role

Deletes the role with the given ID.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `roleId`  | `RoleId`            |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

#### GetRoleAsync(RoleId, ConsistencyOptions\<RoleResult\>?, CancellationToken)

```csharp
public Task<RoleResult> GetRoleAsync(RoleId roleId, ConsistencyOptions<RoleResult>? consistency = null, CancellationToken ct = default)
```

Get role

Get a role by its ID.

| Parameter     | Type                             | Description |
| ------------- | -------------------------------- | ----------- |
| `roleId`      | `RoleId`                         |             |
| `consistency` | `ConsistencyOptions<RoleResult>` |             |
| `ct`          | `CancellationToken`              |             |

**Returns:** `Task<RoleResult>`

#### SearchClientsForRoleAsync(RoleId, RoleClientSearchQueryRequest?, ConsistencyOptions\<RoleClientSearchResult\>?, CancellationToken)

```csharp
public Task<RoleClientSearchResult> SearchClientsForRoleAsync(RoleId roleId, RoleClientSearchQueryRequest? body = null, ConsistencyOptions<RoleClientSearchResult>? consistency = null, CancellationToken ct = default)
```

Search role clients

Search clients with assigned role.

| Parameter     | Type                                         | Description |
| ------------- | -------------------------------------------- | ----------- |
| `roleId`      | `RoleId`                                     |             |
| `body`        | `RoleClientSearchQueryRequest`               |             |
| `consistency` | `ConsistencyOptions<RoleClientSearchResult>` |             |
| `ct`          | `CancellationToken`                          |             |

**Returns:** `Task<RoleClientSearchResult>`

#### SearchGroupsForRoleAsync(RoleId, RoleGroupSearchQueryRequest?, ConsistencyOptions\<RoleGroupSearchResult\>?, CancellationToken)

```csharp
public Task<RoleGroupSearchResult> SearchGroupsForRoleAsync(RoleId roleId, RoleGroupSearchQueryRequest? body = null, ConsistencyOptions<RoleGroupSearchResult>? consistency = null, CancellationToken ct = default)
```

Search role groups

Search groups with assigned role.

| Parameter     | Type                                        | Description |
| ------------- | ------------------------------------------- | ----------- |
| `roleId`      | `RoleId`                                    |             |
| `body`        | `RoleGroupSearchQueryRequest`               |             |
| `consistency` | `ConsistencyOptions<RoleGroupSearchResult>` |             |
| `ct`          | `CancellationToken`                         |             |

**Returns:** `Task<RoleGroupSearchResult>`

#### SearchMappingRulesForRoleAsync(RoleId, MappingRuleSearchQueryRequest?, ConsistencyOptions\<RoleMappingRuleSearchResult\>?, CancellationToken)

```csharp
public Task<RoleMappingRuleSearchResult> SearchMappingRulesForRoleAsync(RoleId roleId, MappingRuleSearchQueryRequest? body = null, ConsistencyOptions<RoleMappingRuleSearchResult>? consistency = null, CancellationToken ct = default)
```

Search role mapping rules

Search mapping rules with assigned role.

| Parameter     | Type                                              | Description |
| ------------- | ------------------------------------------------- | ----------- |
| `roleId`      | `RoleId`                                          |             |
| `body`        | `MappingRuleSearchQueryRequest`                   |             |
| `consistency` | `ConsistencyOptions<RoleMappingRuleSearchResult>` |             |
| `ct`          | `CancellationToken`                               |             |

**Returns:** `Task<RoleMappingRuleSearchResult>`

#### SearchRolesAsync(RoleSearchQueryRequest?, ConsistencyOptions\<RoleSearchQueryResult\>?, CancellationToken)

```csharp
public Task<RoleSearchQueryResult> SearchRolesAsync(RoleSearchQueryRequest? body = null, ConsistencyOptions<RoleSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search roles

Search for roles based on given criteria.

| Parameter     | Type                                        | Description |
| ------------- | ------------------------------------------- | ----------- |
| `body`        | `RoleSearchQueryRequest`                    |             |
| `consistency` | `ConsistencyOptions<RoleSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                         |             |

**Returns:** `Task<RoleSearchQueryResult>`

**Example**

```csharp
public static async Task SearchRolesExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchRolesAsync(new RoleSearchQueryRequest());

    foreach (var role in result.Items)
    {
        Console.WriteLine($"Role: {role.Name}");
    }
}
```

#### SearchRolesForGroupAsync(GroupId, RoleSearchQueryRequest?, ConsistencyOptions\<GroupRoleSearchResult\>?, CancellationToken)

```csharp
public Task<GroupRoleSearchResult> SearchRolesForGroupAsync(GroupId groupId, RoleSearchQueryRequest? body = null, ConsistencyOptions<GroupRoleSearchResult>? consistency = null, CancellationToken ct = default)
```

Search group roles

Search roles assigned to a group.

| Parameter     | Type                                        | Description |
| ------------- | ------------------------------------------- | ----------- |
| `groupId`     | `GroupId`                                   |             |
| `body`        | `RoleSearchQueryRequest`                    |             |
| `consistency` | `ConsistencyOptions<GroupRoleSearchResult>` |             |
| `ct`          | `CancellationToken`                         |             |

**Returns:** `Task<GroupRoleSearchResult>`

#### SearchUsersForRoleAsync(RoleId, RoleUserSearchQueryRequest?, ConsistencyOptions\<RoleUserSearchResult\>?, CancellationToken)

```csharp
public Task<RoleUserSearchResult> SearchUsersForRoleAsync(RoleId roleId, RoleUserSearchQueryRequest? body = null, ConsistencyOptions<RoleUserSearchResult>? consistency = null, CancellationToken ct = default)
```

Search role users

Search users with assigned role.

| Parameter     | Type                                       | Description |
| ------------- | ------------------------------------------ | ----------- |
| `roleId`      | `RoleId`                                   |             |
| `body`        | `RoleUserSearchQueryRequest`               |             |
| `consistency` | `ConsistencyOptions<RoleUserSearchResult>` |             |
| `ct`          | `CancellationToken`                        |             |

**Returns:** `Task<RoleUserSearchResult>`

#### UnassignRoleFromClientAsync(RoleId, ClientId, CancellationToken)

```csharp
public Task UnassignRoleFromClientAsync(RoleId roleId, ClientId clientId, CancellationToken ct = default)
```

Unassign a role from a client

Unassigns the specified role from the client. The client will no longer inherit the authorizations associated with this role.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `roleId`   | `RoleId`            |             |
| `clientId` | `ClientId`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### UnassignRoleFromGroupAsync(RoleId, GroupId, CancellationToken)

```csharp
public Task UnassignRoleFromGroupAsync(RoleId roleId, GroupId groupId, CancellationToken ct = default)
```

Unassign a role from a group

Unassigns the specified role from the group. All group members (user or client) no longer inherit the authorizations associated with this role.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `roleId`  | `RoleId`            |             |
| `groupId` | `GroupId`           |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task`

#### UnassignRoleFromMappingRuleAsync(RoleId, MappingRuleId, CancellationToken)

```csharp
public Task UnassignRoleFromMappingRuleAsync(RoleId roleId, MappingRuleId mappingRuleId, CancellationToken ct = default)
```

Unassign a role from a mapping rule

Unassigns a role from a mapping rule.

| Parameter       | Type                | Description |
| --------------- | ------------------- | ----------- |
| `roleId`        | `RoleId`            |             |
| `mappingRuleId` | `MappingRuleId`     |             |
| `ct`            | `CancellationToken` |             |

**Returns:** `Task`

#### UnassignRoleFromUserAsync(RoleId, Username, CancellationToken)

```csharp
public Task UnassignRoleFromUserAsync(RoleId roleId, Username username, CancellationToken ct = default)
```

Unassign a role from a user

Unassigns a role from a user. The user will no longer inherit the authorizations associated with this role.

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `roleId`   | `RoleId`            |             |
| `username` | `Username`          |             |
| `ct`       | `CancellationToken` |             |

**Returns:** `Task`

#### UpdateRoleAsync(RoleId, RoleUpdateRequest, CancellationToken)

```csharp
public Task<RoleUpdateResult> UpdateRoleAsync(RoleId roleId, RoleUpdateRequest body, CancellationToken ct = default)
```

Update role

Update a role with the given ID.

| Parameter | Type                | Description |
| --------- | ------------------- | ----------- |
| `roleId`  | `RoleId`            |             |
| `body`    | `RoleUpdateRequest` |             |
| `ct`      | `CancellationToken` |             |

**Returns:** `Task<RoleUpdateResult>`

### User Tasks

#### AssignUserTaskAsync(UserTaskKey, UserTaskAssignmentRequest, CancellationToken)

```csharp
public Task AssignUserTaskAsync(UserTaskKey userTaskKey, UserTaskAssignmentRequest body, CancellationToken ct = default)
```

Assign user task

Assigns a user task with the given key to the given assignee. Assignment waits for blocking task listeners on this lifecycle transition. If listener processing is delayed beyond the request timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

| Parameter     | Type                        | Description |
| ------------- | --------------------------- | ----------- |
| `userTaskKey` | `UserTaskKey`               |             |
| `body`        | `UserTaskAssignmentRequest` |             |
| `ct`          | `CancellationToken`         |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task AssignUserTaskExample(UserTaskKey userTaskKey)
{
    using var client = CamundaClient.Create();

    await client.AssignUserTaskAsync(
        userTaskKey,
        new UserTaskAssignmentRequest
        {
            Assignee = "user@example.com",
        });
}
```

#### CompleteUserTaskAsync(UserTaskKey, UserTaskCompletionRequest?, CancellationToken)

```csharp
public Task CompleteUserTaskAsync(UserTaskKey userTaskKey, UserTaskCompletionRequest? body = null, CancellationToken ct = default)
```

Complete user task

Completes a user task with the given key. Completion waits for blocking task listeners on this lifecycle transition. If listener processing is delayed beyond the request timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

| Parameter     | Type                        | Description |
| ------------- | --------------------------- | ----------- |
| `userTaskKey` | `UserTaskKey`               |             |
| `body`        | `UserTaskCompletionRequest` |             |
| `ct`          | `CancellationToken`         |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task CompleteUserTaskExample(UserTaskKey userTaskKey)
{
    using var client = CamundaClient.Create();

    await client.CompleteUserTaskAsync(
        userTaskKey,
        new UserTaskCompletionRequest());
}
```

#### GetUserTaskAsync(UserTaskKey, ConsistencyOptions\<UserTaskResult\>?, CancellationToken)

```csharp
public Task<UserTaskResult> GetUserTaskAsync(UserTaskKey userTaskKey, ConsistencyOptions<UserTaskResult>? consistency = null, CancellationToken ct = default)
```

Get user task

Get the user task by the user task key.

| Parameter     | Type                                 | Description |
| ------------- | ------------------------------------ | ----------- |
| `userTaskKey` | `UserTaskKey`                        |             |
| `consistency` | `ConsistencyOptions<UserTaskResult>` |             |
| `ct`          | `CancellationToken`                  |             |

**Returns:** `Task<UserTaskResult>`

**Example**

```csharp
public static async Task GetUserTaskExample(UserTaskKey userTaskKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetUserTaskAsync(userTaskKey);
    Console.WriteLine($"User task: {result.UserTaskKey}");
}
```

#### GetUserTaskFormAsync(UserTaskKey, ConsistencyOptions\<FormResult\>?, CancellationToken)

```csharp
public Task<FormResult> GetUserTaskFormAsync(UserTaskKey userTaskKey, ConsistencyOptions<FormResult>? consistency = null, CancellationToken ct = default)
```

Get user task form

Get the form of a user task. Note that this endpoint will only return linked forms. This endpoint does not support embedded forms.

| Parameter     | Type                             | Description |
| ------------- | -------------------------------- | ----------- |
| `userTaskKey` | `UserTaskKey`                    |             |
| `consistency` | `ConsistencyOptions<FormResult>` |             |
| `ct`          | `CancellationToken`              |             |

**Returns:** `Task<FormResult>`

**Example**

```csharp
public static async Task GetUserTaskFormExample(UserTaskKey userTaskKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetUserTaskFormAsync(userTaskKey);
    Console.WriteLine($"Form: {result.FormKey}");
}
```

#### LookupUserTaskAsync(UserTaskKey, UserTaskLookupRequest?, CancellationToken)

```csharp
public Task<UserTaskLookupResult> LookupUserTaskAsync(UserTaskKey userTaskKey, UserTaskLookupRequest? body = null, CancellationToken ct = default)
```

Look up an active user task

Returns an active user task together with the variables visible to it, read from the engine's state instead of secondary storage. The task and its variables are read at the same point in processing, so they are consistent with each other and with any command the engine has already processed, for example the completion of a previous task.

The response includes the task's lifecycle `state`. Use it to interpret the returned values: while a change to the task is in progress, the task fields and variables are the ones from before the change, and `state` names the pending change. For example, with `ASSIGNING` the returned `assignee` is still the previous one, because task listeners can deny the new assignment; with `COMPLETING` the variables don't include the ones sent with the completion yet.

Only active tasks can be looked up. The lookup returns 404 when the task doesn't exist, when it was already completed or canceled (use the user task search for those), or when it belongs to a tenant the caller isn't assigned to. It returns 409 when the task's process instance is banned: an instance that hit an unrecoverable error and can only be canceled.

Each lookup is processed by the engine. Use it when a task is opened, not for polling.

| Parameter     | Type                    | Description |
| ------------- | ----------------------- | ----------- |
| `userTaskKey` | `UserTaskKey`           |             |
| `body`        | `UserTaskLookupRequest` |             |
| `ct`          | `CancellationToken`     |             |

**Returns:** `Task<UserTaskLookupResult>`

**Example**

```csharp
public static async Task LookupUserTaskExample(UserTaskKey userTaskKey)
{
    using var client = CamundaClient.Create();

    var result = await client.LookupUserTaskAsync(
        userTaskKey,
        new UserTaskLookupRequest
        {
            FetchVariables = ["recommendation", "applicant"],
        });

    Console.WriteLine($"User task {result.UserTaskKey} is {result.State}, assignee: {result.Assignee}");
}
```

#### SearchUserTaskAuditLogsAsync(UserTaskKey, UserTaskAuditLogSearchQueryRequest?, ConsistencyOptions\<AuditLogSearchQueryResult\>?, CancellationToken)

```csharp
public Task<AuditLogSearchQueryResult> SearchUserTaskAuditLogsAsync(UserTaskKey userTaskKey, UserTaskAuditLogSearchQueryRequest? body = null, ConsistencyOptions<AuditLogSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search user task audit logs

Search for user task audit logs based on given criteria.

| Parameter     | Type                                            | Description |
| ------------- | ----------------------------------------------- | ----------- |
| `userTaskKey` | `UserTaskKey`                                   |             |
| `body`        | `UserTaskAuditLogSearchQueryRequest`            |             |
| `consistency` | `ConsistencyOptions<AuditLogSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                             |             |

**Returns:** `Task<AuditLogSearchQueryResult>`

**Example**

```csharp
public static async Task SearchUserTaskAuditLogsExample(UserTaskKey userTaskKey)
{
    using var client = CamundaClient.Create();

    var result = await client.SearchUserTaskAuditLogsAsync(
        userTaskKey,
        new UserTaskAuditLogSearchQueryRequest());

    foreach (var log in result.Items)
    {
        Console.WriteLine($"Audit log: {log.AuditLogKey}");
    }
}
```

#### SearchUserTaskEffectiveVariablesAsync(UserTaskKey, UserTaskEffectiveVariableSearchQueryRequest?, bool?, ConsistencyOptions\<VariableSearchQueryResult\>?, CancellationToken)

```csharp
public Task<VariableSearchQueryResult> SearchUserTaskEffectiveVariablesAsync(UserTaskKey userTaskKey, UserTaskEffectiveVariableSearchQueryRequest? body = null, bool? truncateValues = null, ConsistencyOptions<VariableSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search user task effective variables

Search for the effective variables of a user task. This endpoint returns deduplicated variables where each variable name appears at most once. When the same variable name exists at multiple scope levels in the scope hierarchy, the value from the innermost scope (closest to the user task) takes precedence. This is useful for retrieving the actual runtime state of variables as seen by the user task. By default, long variable values in the response are truncated.

| Parameter        | Type                                            | Description |
| ---------------- | ----------------------------------------------- | ----------- |
| `userTaskKey`    | `UserTaskKey`                                   |             |
| `body`           | `UserTaskEffectiveVariableSearchQueryRequest`   |             |
| `truncateValues` | `Nullable<Boolean>`                             |             |
| `consistency`    | `ConsistencyOptions<VariableSearchQueryResult>` |             |
| `ct`             | `CancellationToken`                             |             |

**Returns:** `Task<VariableSearchQueryResult>`

#### SearchUserTaskVariablesAsync(UserTaskKey, UserTaskVariableSearchQueryRequest?, bool?, ConsistencyOptions\<VariableSearchQueryResult\>?, CancellationToken)

```csharp
public Task<VariableSearchQueryResult> SearchUserTaskVariablesAsync(UserTaskKey userTaskKey, UserTaskVariableSearchQueryRequest? body = null, bool? truncateValues = null, ConsistencyOptions<VariableSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search user task variables

Search for user task variables based on given criteria. This endpoint returns all variable documents visible from the user task's scope, including variables from parent scopes in the scope hierarchy. If the same variable name exists at multiple scope levels, each scope's variable is returned as a separate result. Use the `/user-tasks/{userTaskKey}/effective-variables/search` endpoint to get deduplicated variables where the innermost scope takes precedence. By default, long variable values in the response are truncated.

| Parameter        | Type                                            | Description |
| ---------------- | ----------------------------------------------- | ----------- |
| `userTaskKey`    | `UserTaskKey`                                   |             |
| `body`           | `UserTaskVariableSearchQueryRequest`            |             |
| `truncateValues` | `Nullable<Boolean>`                             |             |
| `consistency`    | `ConsistencyOptions<VariableSearchQueryResult>` |             |
| `ct`             | `CancellationToken`                             |             |

**Returns:** `Task<VariableSearchQueryResult>`

#### SearchUserTasksAsync(UserTaskSearchQuery?, ConsistencyOptions\<UserTaskSearchQueryResult\>?, CancellationToken)

```csharp
public Task<UserTaskSearchQueryResult> SearchUserTasksAsync(UserTaskSearchQuery? body = null, ConsistencyOptions<UserTaskSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search user tasks

Search for user tasks based on given criteria.

| Parameter     | Type                                            | Description |
| ------------- | ----------------------------------------------- | ----------- |
| `body`        | `UserTaskSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<UserTaskSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                             |             |

**Returns:** `Task<UserTaskSearchQueryResult>`

**Example**

```csharp
public static async Task SearchUserTasksExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchUserTasksAsync(new UserTaskSearchQuery());

    foreach (var task in result.Items)
    {
        Console.WriteLine($"User task: {task.UserTaskKey}");
    }
}
```

#### UnassignUserTaskAsync(UserTaskKey, CancellationToken)

```csharp
public Task UnassignUserTaskAsync(UserTaskKey userTaskKey, CancellationToken ct = default)
```

Unassign user task

Removes the assignee of a task with the given key. Unassignment waits for blocking task listeners on this lifecycle transition. If listener processing is delayed beyond the request timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

| Parameter     | Type                | Description |
| ------------- | ------------------- | ----------- |
| `userTaskKey` | `UserTaskKey`       |             |
| `ct`          | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task UnassignUserTaskExample(UserTaskKey userTaskKey)
{
    using var client = CamundaClient.Create();

    await client.UnassignUserTaskAsync(userTaskKey);
}
```

#### UpdateUserTaskAsync(UserTaskKey, UserTaskUpdateRequest?, CancellationToken)

```csharp
public Task UpdateUserTaskAsync(UserTaskKey userTaskKey, UserTaskUpdateRequest? body = null, CancellationToken ct = default)
```

Update user task

Update a user task with the given key. Updates wait for blocking task listeners on this lifecycle transition. If listener processing is delayed beyond the request timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

| Parameter     | Type                    | Description |
| ------------- | ----------------------- | ----------- |
| `userTaskKey` | `UserTaskKey`           |             |
| `body`        | `UserTaskUpdateRequest` |             |
| `ct`          | `CancellationToken`     |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task UpdateUserTaskExample(UserTaskKey userTaskKey)
{
    using var client = CamundaClient.Create();

    await client.UpdateUserTaskAsync(
        userTaskKey,
        new UserTaskUpdateRequest());
}
```

### Signals

#### BroadcastSignalAsync(SignalBroadcastRequest, CancellationToken)

```csharp
public Task<SignalBroadcastResult> BroadcastSignalAsync(SignalBroadcastRequest body, CancellationToken ct = default)
```

Broadcast signal

Broadcasts a signal.

| Parameter | Type                     | Description |
| --------- | ------------------------ | ----------- |
| `body`    | `SignalBroadcastRequest` |             |
| `ct`      | `CancellationToken`      |             |

**Returns:** `Task<SignalBroadcastResult>`

**Example**

```csharp
public static async Task BroadcastSignalExample()
{
    using var client = CamundaClient.Create();

    var result = await client.BroadcastSignalAsync(new SignalBroadcastRequest
    {
        SignalName = "orderCancelled",
    });

    Console.WriteLine($"Signal key: {result.SignalKey}");
}
```

### Batch Operations

#### CancelBatchOperationAsync(BatchOperationKey, object, CancellationToken)

```csharp
public Task CancelBatchOperationAsync(BatchOperationKey batchOperationKey, object body, CancellationToken ct = default)
```

Cancel Batch operation

Cancels a running batch operation. This is done asynchronously, the progress can be tracked using the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter           | Type                | Description |
| ------------------- | ------------------- | ----------- |
| `batchOperationKey` | `BatchOperationKey` |             |
| `body`              | `Object`            |             |
| `ct`                | `CancellationToken` |             |

**Returns:** `Task`

#### CancelBatchOperationAsync(BatchOperationKey, CancellationToken)

```csharp
public Task CancelBatchOperationAsync(BatchOperationKey batchOperationKey, CancellationToken ct = default)
```

Overload without a request body. Sends no request body.

| Parameter           | Type                | Description |
| ------------------- | ------------------- | ----------- |
| `batchOperationKey` | `BatchOperationKey` |             |
| `ct`                | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task CancelBatchOperationExample(BatchOperationKey batchOperationKey)
{
    using var client = CamundaClient.Create();

    await client.CancelBatchOperationAsync(batchOperationKey);
}
```

#### GetBatchOperationAsync(BatchOperationKey, ConsistencyOptions\<BatchOperationResponse\>?, CancellationToken)

```csharp
public Task<BatchOperationResponse> GetBatchOperationAsync(BatchOperationKey batchOperationKey, ConsistencyOptions<BatchOperationResponse>? consistency = null, CancellationToken ct = default)
```

Get batch operation

Get batch operation by key.

| Parameter           | Type                                         | Description |
| ------------------- | -------------------------------------------- | ----------- |
| `batchOperationKey` | `BatchOperationKey`                          |             |
| `consistency`       | `ConsistencyOptions<BatchOperationResponse>` |             |
| `ct`                | `CancellationToken`                          |             |

**Returns:** `Task<BatchOperationResponse>`

**Example**

```csharp
public static async Task GetBatchOperationExample(BatchOperationKey batchOperationKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetBatchOperationAsync(
        batchOperationKey);

    Console.WriteLine($"Batch operation: {result.BatchOperationKey}");
}
```

#### ResumeBatchOperationAsync(BatchOperationKey, object, CancellationToken)

```csharp
public Task ResumeBatchOperationAsync(BatchOperationKey batchOperationKey, object body, CancellationToken ct = default)
```

Resume Batch operation

Resumes a suspended batch operation. This is done asynchronously, the progress can be tracked using the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter           | Type                | Description |
| ------------------- | ------------------- | ----------- |
| `batchOperationKey` | `BatchOperationKey` |             |
| `body`              | `Object`            |             |
| `ct`                | `CancellationToken` |             |

**Returns:** `Task`

#### ResumeBatchOperationAsync(BatchOperationKey, CancellationToken)

```csharp
public Task ResumeBatchOperationAsync(BatchOperationKey batchOperationKey, CancellationToken ct = default)
```

Overload without a request body. Sends no request body.

| Parameter           | Type                | Description |
| ------------------- | ------------------- | ----------- |
| `batchOperationKey` | `BatchOperationKey` |             |
| `ct`                | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task ResumeBatchOperationExample(BatchOperationKey batchOperationKey)
{
    using var client = CamundaClient.Create();

    await client.ResumeBatchOperationAsync(batchOperationKey);
}
```

#### SearchBatchOperationItemsAsync(BatchOperationItemSearchQuery?, ConsistencyOptions\<BatchOperationItemSearchQueryResult\>?, CancellationToken)

```csharp
public Task<BatchOperationItemSearchQueryResult> SearchBatchOperationItemsAsync(BatchOperationItemSearchQuery? body = null, ConsistencyOptions<BatchOperationItemSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search batch operation items

Search for batch operation items based on given criteria.

| Parameter     | Type                                                      | Description |
| ------------- | --------------------------------------------------------- | ----------- |
| `body`        | `BatchOperationItemSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<BatchOperationItemSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                       |             |

**Returns:** `Task<BatchOperationItemSearchQueryResult>`

**Example**

```csharp
public static async Task SearchBatchOperationItemsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchBatchOperationItemsAsync(
        new BatchOperationItemSearchQuery());

    foreach (var item in result.Items)
    {
        Console.WriteLine($"Item: {item.ItemKey}");
    }
}
```

#### SearchBatchOperationsAsync(BatchOperationSearchQuery?, ConsistencyOptions\<BatchOperationSearchQueryResult\>?, CancellationToken)

```csharp
public Task<BatchOperationSearchQueryResult> SearchBatchOperationsAsync(BatchOperationSearchQuery? body = null, ConsistencyOptions<BatchOperationSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search batch operations

Search for batch operations based on given criteria.

| Parameter     | Type                                                  | Description |
| ------------- | ----------------------------------------------------- | ----------- |
| `body`        | `BatchOperationSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<BatchOperationSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                   |             |

**Returns:** `Task<BatchOperationSearchQueryResult>`

**Example**

```csharp
public static async Task SearchBatchOperationsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchBatchOperationsAsync(
        new BatchOperationSearchQuery());

    foreach (var op in result.Items)
    {
        Console.WriteLine($"Batch operation: {op.BatchOperationKey}");
    }
}
```

#### SuspendBatchOperationAsync(BatchOperationKey, object, CancellationToken)

```csharp
public Task SuspendBatchOperationAsync(BatchOperationKey batchOperationKey, object body, CancellationToken ct = default)
```

Suspend Batch operation

Suspends a running batch operation. This is done asynchronously, the progress can be tracked using the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter           | Type                | Description |
| ------------------- | ------------------- | ----------- |
| `batchOperationKey` | `BatchOperationKey` |             |
| `body`              | `Object`            |             |
| `ct`                | `CancellationToken` |             |

**Returns:** `Task`

#### SuspendBatchOperationAsync(BatchOperationKey, CancellationToken)

```csharp
public Task SuspendBatchOperationAsync(BatchOperationKey batchOperationKey, CancellationToken ct = default)
```

Overload without a request body. Sends no request body.

| Parameter           | Type                | Description |
| ------------------- | ------------------- | ----------- |
| `batchOperationKey` | `BatchOperationKey` |             |
| `ct`                | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task SuspendBatchOperationExample(BatchOperationKey batchOperationKey)
{
    using var client = CamundaClient.Create();

    await client.SuspendBatchOperationAsync(batchOperationKey);
}
```

### Messages

#### CorrelateMessageAsync(MessageCorrelationRequest, CancellationToken)

```csharp
public Task<MessageCorrelationResult> CorrelateMessageAsync(MessageCorrelationRequest body, CancellationToken ct = default)
```

Correlate message

Publishes a message and correlates it to a subscription. If correlation is successful it will return the first process instance key the message correlated with. The message is not buffered. Use the publish message endpoint to send messages that can be buffered.

| Parameter | Type                        | Description |
| --------- | --------------------------- | ----------- |
| `body`    | `MessageCorrelationRequest` |             |
| `ct`      | `CancellationToken`         |             |

**Returns:** `Task<MessageCorrelationResult>`

**Example**

```csharp
public static async Task CorrelateMessageExample()
{
    using var client = CamundaClient.Create();

    var result = await client.CorrelateMessageAsync(new MessageCorrelationRequest
    {
        Name = "paymentReceived",
        CorrelationKey = "order-123",
    });

    Console.WriteLine($"Message key: {result.MessageKey}");
}
```

#### PublishMessageAsync(MessagePublicationRequest, CancellationToken)

```csharp
public Task<MessagePublicationResult> PublishMessageAsync(MessagePublicationRequest body, CancellationToken ct = default)
```

Publish message

Publishes a single message. Messages are published to specific partitions computed from their correlation keys. Messages can be buffered. The endpoint does not wait for a correlation result. Use the message correlation endpoint for such use cases.

| Parameter | Type                        | Description |
| --------- | --------------------------- | ----------- |
| `body`    | `MessagePublicationRequest` |             |
| `ct`      | `CancellationToken`         |             |

**Returns:** `Task<MessagePublicationResult>`

**Example**

```csharp
public static async Task PublishMessageExample()
{
    using var client = CamundaClient.Create();

    var result = await client.PublishMessageAsync(new MessagePublicationRequest
    {
        Name = "paymentReceived",
        CorrelationKey = "order-123",
        TimeToLive = 60000,
    });

    Console.WriteLine($"Message key: {result.MessageKey}");
}
```

#### SearchCorrelatedMessageSubscriptionsAsync(CorrelatedMessageSubscriptionSearchQuery?, ConsistencyOptions\<CorrelatedMessageSubscriptionSearchQueryResult\>?, CancellationToken)

```csharp
public Task<CorrelatedMessageSubscriptionSearchQueryResult> SearchCorrelatedMessageSubscriptionsAsync(CorrelatedMessageSubscriptionSearchQuery? body = null, ConsistencyOptions<CorrelatedMessageSubscriptionSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search correlated message subscriptions

Search correlated message subscriptions based on given criteria.

| Parameter     | Type                                                                 | Description |
| ------------- | -------------------------------------------------------------------- | ----------- |
| `body`        | `CorrelatedMessageSubscriptionSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<CorrelatedMessageSubscriptionSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                                  |             |

**Returns:** `Task<CorrelatedMessageSubscriptionSearchQueryResult>`

**Example**

```csharp
public static async Task SearchCorrelatedMessageSubscriptionsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchCorrelatedMessageSubscriptionsAsync(
        new CorrelatedMessageSubscriptionSearchQuery());

    foreach (var sub in result.Items)
    {
        Console.WriteLine($"Correlated subscription: {sub.MessageName}");
    }
}
```

#### SearchMessageSubscriptionsAsync(MessageSubscriptionSearchQuery?, ConsistencyOptions\<MessageSubscriptionSearchQueryResult\>?, CancellationToken)

```csharp
public Task<MessageSubscriptionSearchQueryResult> SearchMessageSubscriptionsAsync(MessageSubscriptionSearchQuery? body = null, ConsistencyOptions<MessageSubscriptionSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search message subscriptions

Search for message subscriptions based on given criteria.

By default, both start and intermediate event subscriptions are returned. Use the `messageSubscriptionType` filter to restrict results to a single type.

**Version notes:**

- Start event subscriptions are only captured for deployments made with 8.10 or later.
- The `messageSubscriptionType` field is only populated for data created

with Camunda 8.10 or later. For pre-8.10 data, intermediate event entries have no `messageSubscriptionType` value stored. For convenience, the API returns `PROCESS_EVENT` as a default for such search results, though.

- Searching for intermediate event subscriptions **including legacy data** can be achieved

by filtering for `messageSubscriptionType` not matching `START_EVENT`.

| Parameter     | Type                                                       | Description |
| ------------- | ---------------------------------------------------------- | ----------- |
| `body`        | `MessageSubscriptionSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<MessageSubscriptionSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                        |             |

**Returns:** `Task<MessageSubscriptionSearchQueryResult>`

**Example**

```csharp
public static async Task SearchMessageSubscriptionsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchMessageSubscriptionsAsync(
        new MessageSubscriptionSearchQuery());

    foreach (var sub in result.Items)
    {
        Console.WriteLine($"Subscription: {sub.MessageName}");
    }
}
```

### Authorizations

#### CreateAuthorizationAsync(AuthorizationRequest, CancellationToken)

```csharp
public Task<AuthorizationCreateResult> CreateAuthorizationAsync(AuthorizationRequest body, CancellationToken ct = default)
```

Create authorization

Create the authorization.

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `body`    | `AuthorizationRequest` |             |
| `ct`      | `CancellationToken`    |             |

**Returns:** `Task<AuthorizationCreateResult>`

**Example**

```csharp
public static async Task CreateAuthorizationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.CreateAuthorizationAsync(new AuthorizationPropertyBasedRequest
    {
        ResourceType = ResourceTypeEnum.PROCESSDEFINITION,
        PermissionTypes = new List<PermissionTypeEnum> { PermissionTypeEnum.READ, PermissionTypeEnum.UPDATE },
        ResourcePropertyName = "my-process",
        OwnerType = OwnerTypeEnum.USER,
        OwnerId = "user@example.com",
    });

    Console.WriteLine($"Authorization key: {result.AuthorizationKey}");
}
```

#### DeleteAuthorizationAsync(AuthorizationKey, CancellationToken)

```csharp
public Task DeleteAuthorizationAsync(AuthorizationKey authorizationKey, CancellationToken ct = default)
```

Delete authorization

Deletes the authorization with the given key.

| Parameter          | Type                | Description |
| ------------------ | ------------------- | ----------- |
| `authorizationKey` | `AuthorizationKey`  |             |
| `ct`               | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteAuthorizationExample(AuthorizationKey authorizationKey)
{
    using var client = CamundaClient.Create();

    await client.DeleteAuthorizationAsync(authorizationKey);
}
```

#### GetAuthorizationAsync(AuthorizationKey, ConsistencyOptions\<AuthorizationResult\>?, CancellationToken)

```csharp
public Task<AuthorizationResult> GetAuthorizationAsync(AuthorizationKey authorizationKey, ConsistencyOptions<AuthorizationResult>? consistency = null, CancellationToken ct = default)
```

Get authorization

Get authorization by the given key.

| Parameter          | Type                                      | Description |
| ------------------ | ----------------------------------------- | ----------- |
| `authorizationKey` | `AuthorizationKey`                        |             |
| `consistency`      | `ConsistencyOptions<AuthorizationResult>` |             |
| `ct`               | `CancellationToken`                       |             |

**Returns:** `Task<AuthorizationResult>`

**Example**

```csharp
public static async Task GetAuthorizationExample(AuthorizationKey authorizationKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetAuthorizationAsync(
        authorizationKey);

    Console.WriteLine($"Resource type: {result.ResourceType}");
}
```

#### SearchAuthorizationsAsync(AuthorizationSearchQuery?, ConsistencyOptions\<AuthorizationSearchResult\>?, CancellationToken)

```csharp
public Task<AuthorizationSearchResult> SearchAuthorizationsAsync(AuthorizationSearchQuery? body = null, ConsistencyOptions<AuthorizationSearchResult>? consistency = null, CancellationToken ct = default)
```

Search authorizations

Search for authorizations based on given criteria.

| Parameter     | Type                                            | Description |
| ------------- | ----------------------------------------------- | ----------- |
| `body`        | `AuthorizationSearchQuery`                      |             |
| `consistency` | `ConsistencyOptions<AuthorizationSearchResult>` |             |
| `ct`          | `CancellationToken`                             |             |

**Returns:** `Task<AuthorizationSearchResult>`

**Example**

```csharp
public static async Task SearchAuthorizationsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchAuthorizationsAsync(
        new AuthorizationSearchQuery());

    foreach (var auth in result.Items)
    {
        Console.WriteLine($"Authorization: {auth.AuthorizationKey}");
    }
}
```

#### SearchOwnAuthorizationsAsync(AuthorizationSearchQuery?, ConsistencyOptions\<OwnAuthorizationSearchResult\>?, CancellationToken)

```csharp
public Task<OwnAuthorizationSearchResult> SearchOwnAuthorizationsAsync(AuthorizationSearchQuery? body = null, ConsistencyOptions<OwnAuthorizationSearchResult>? consistency = null, CancellationToken ct = default)
```

Search own authorizations

Search for the current authenticated principal's own authorization records — including authorizations granted directly to the user or client, as well as those granted via a group, role, or mapping rule the principal belongs to.

| Parameter     | Type                                               | Description |
| ------------- | -------------------------------------------------- | ----------- |
| `body`        | `AuthorizationSearchQuery`                         |             |
| `consistency` | `ConsistencyOptions<OwnAuthorizationSearchResult>` |             |
| `ct`          | `CancellationToken`                                |             |

**Returns:** `Task<OwnAuthorizationSearchResult>`

#### UpdateAuthorizationAsync(AuthorizationKey, AuthorizationRequest, CancellationToken)

```csharp
public Task UpdateAuthorizationAsync(AuthorizationKey authorizationKey, AuthorizationRequest body, CancellationToken ct = default)
```

Update authorization

Update the authorization with the given key.

| Parameter          | Type                   | Description |
| ------------------ | ---------------------- | ----------- |
| `authorizationKey` | `AuthorizationKey`     |             |
| `body`             | `AuthorizationRequest` |             |
| `ct`               | `CancellationToken`    |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task UpdateAuthorizationExample(AuthorizationKey authorizationKey)
{
    using var client = CamundaClient.Create();

    await client.UpdateAuthorizationAsync(
        authorizationKey,
        new AuthorizationPropertyBasedRequest
        {
            ResourceType = ResourceTypeEnum.PROCESSDEFINITION,
            PermissionTypes = new List<PermissionTypeEnum> { PermissionTypeEnum.READ, PermissionTypeEnum.UPDATE, PermissionTypeEnum.DELETE },
            ResourcePropertyName = "my-process",
            OwnerType = OwnerTypeEnum.USER,
            OwnerId = "user@example.com",
        });
}
```

### Deployments

#### CreateDeploymentAsync(MultipartFormDataContent, CancellationToken)

```csharp
public Task<DeploymentResult> CreateDeploymentAsync(MultipartFormDataContent content, CancellationToken ct = default)
```

Deploy resources

Deploys one or more resources, including BPMN processes, DMN decision models, forms, RPA resources, and generic files. A deployment can contain any file type. Files that are not interpreted as BPMN, DMN, form, or RPA resources are stored as deployable generic resources in the engine. This is an atomic call, i.e. either all resources are deployed or none of them are.

| Parameter | Type                       | Description |
| --------- | -------------------------- | ----------- |
| `content` | `MultipartFormDataContent` |             |
| `ct`      | `CancellationToken`        |             |

**Returns:** `Task<DeploymentResult>`

**Example**

```csharp
public static async Task CreateDeploymentExample()
{
    using var client = CamundaClient.Create();

    var content = new MultipartFormDataContent();
    var fileContent = new ByteArrayContent(File.ReadAllBytes("process.bpmn"));
    content.Add(fileContent, "resources", "process.bpmn");

    var result = await client.CreateDeploymentAsync(content);
    Console.WriteLine($"Deployment key: {result.DeploymentKey}");
}
```

### Documents

#### CreateDocumentAsync(MultipartFormDataContent, string?, DocumentId?, CancellationToken)

```csharp
public Task<DocumentReference> CreateDocumentAsync(MultipartFormDataContent content, string? storeId = null, DocumentId? documentId = null, CancellationToken ct = default)
```

Upload document

Upload a document to the Camunda 8 cluster.

Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-production), local (non-production)

| Parameter    | Type                       | Description |
| ------------ | -------------------------- | ----------- |
| `content`    | `MultipartFormDataContent` |             |
| `storeId`    | `String`                   |             |
| `documentId` | `Nullable<DocumentId>`     |             |
| `ct`         | `CancellationToken`        |             |

**Returns:** `Task<DocumentReference>`

**Example**

```csharp
public static async Task CreateDocumentExample()
{
    using var client = CamundaClient.Create();

    using var content = new MultipartFormDataContent();
    content.Add(new ByteArrayContent(System.Text.Encoding.UTF8.GetBytes("Hello, world!")), "file", "hello.txt");

    var result = await client.CreateDocumentAsync(content);

    Console.WriteLine($"Document ID: {result.DocumentId}");
}
```

#### CreateDocumentLinkAsync(DocumentId, DocumentLinkRequest, string?, string?, CancellationToken)

```csharp
public Task<DocumentLink> CreateDocumentLinkAsync(DocumentId documentId, DocumentLinkRequest body, string? storeId = null, string? contentHash = null, CancellationToken ct = default)
```

Create document link

Create a link to a document in the Camunda 8 cluster.

Note that this is currently supported for document stores of type: AWS, Azure, GCP

| Parameter     | Type                  | Description |
| ------------- | --------------------- | ----------- |
| `documentId`  | `DocumentId`          |             |
| `body`        | `DocumentLinkRequest` |             |
| `storeId`     | `String`              |             |
| `contentHash` | `String`              |             |
| `ct`          | `CancellationToken`   |             |

**Returns:** `Task<DocumentLink>`

**Example**

```csharp
public static async Task CreateDocumentLinkExample(DocumentId documentId)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateDocumentLinkAsync(
        documentId,
        new DocumentLinkRequest());

    Console.WriteLine($"Document link: {result.Url}");
}
```

#### CreateDocumentsAsync(MultipartFormDataContent, string?, CancellationToken)

```csharp
public Task<DocumentCreationBatchResponse> CreateDocumentsAsync(MultipartFormDataContent content, string? storeId = null, CancellationToken ct = default)
```

Upload multiple documents

Upload multiple documents to the Camunda 8 cluster.

The caller must provide a file name for each document, which will be used in case of a multi-status response to identify which documents failed to upload. The file name can be provided in the `Content-Disposition` header of the file part or in the `fileName` field of the metadata. You can add a parallel array of metadata objects. These are matched with the files based on index, and must have the same length as the files array. To pass homogenous metadata for all files, spread the metadata over the metadata array. A filename value provided explicitly via the metadata array in the request overrides the `Content-Disposition` header of the file part.

In case of a multi-status response, the response body will contain a list of `DocumentBatchProblemDetail` objects, each of which contains the file name of the document that failed to upload and the reason for the failure. The client can choose to retry the whole batch or individual documents based on the response.

Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-production), local (non-production)

| Parameter | Type                       | Description |
| --------- | -------------------------- | ----------- |
| `content` | `MultipartFormDataContent` |             |
| `storeId` | `String`                   |             |
| `ct`      | `CancellationToken`        |             |

**Returns:** `Task<DocumentCreationBatchResponse>`

**Example**

```csharp
public static async Task CreateDocumentsExample()
{
    using var client = CamundaClient.Create();

    using var content = new MultipartFormDataContent();
    content.Add(new ByteArrayContent(System.Text.Encoding.UTF8.GetBytes("File one")), "files", "one.txt");
    content.Add(new ByteArrayContent(System.Text.Encoding.UTF8.GetBytes("File two")), "files", "two.txt");

    var result = await client.CreateDocumentsAsync(content);

    foreach (var doc in result.CreatedDocuments)
    {
        Console.WriteLine($"Created: {doc.DocumentId}");
    }
}
```

#### DeleteDocumentAsync(DocumentId, string?, CancellationToken)

```csharp
public Task DeleteDocumentAsync(DocumentId documentId, string? storeId = null, CancellationToken ct = default)
```

Delete document

Delete a document from the Camunda 8 cluster.

Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-production), local (non-production)

| Parameter    | Type                | Description |
| ------------ | ------------------- | ----------- |
| `documentId` | `DocumentId`        |             |
| `storeId`    | `String`            |             |
| `ct`         | `CancellationToken` |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteDocumentExample(DocumentId documentId)
{
    using var client = CamundaClient.Create();

    await client.DeleteDocumentAsync(documentId);
}
```

#### GetDocumentAsync(DocumentId, string?, string?, CancellationToken)

```csharp
public Task<byte[]> GetDocumentAsync(DocumentId documentId, string? storeId = null, string? contentHash = null, CancellationToken ct = default)
```

Download document

Download a document from the Camunda 8 cluster.

Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-production), local (non-production)

| Parameter     | Type                | Description |
| ------------- | ------------------- | ----------- |
| `documentId`  | `DocumentId`        |             |
| `storeId`     | `String`            |             |
| `contentHash` | `String`            |             |
| `ct`          | `CancellationToken` |             |

**Returns:** `Task<Byte[]>`

**Example**

```csharp
public static async Task GetDocumentExample(DocumentId documentId)
{
    using var client = CamundaClient.Create();

    var content = await client.GetDocumentAsync(documentId);

    Console.WriteLine($"Downloaded document: {documentId}");
}
```

### Variables

#### CreateElementInstanceVariablesAsync(ElementInstanceKey, SetVariableRequest, CancellationToken)

```csharp
public Task CreateElementInstanceVariablesAsync(ElementInstanceKey elementInstanceKey, SetVariableRequest body, CancellationToken ct = default)
```

Update element instance variables

Updates all the variables of a particular scope (for example, process instance, element instance) with the given variable data. Specify the element instance in the `elementInstanceKey` parameter. Variable updates can be delayed by listener-related processing; if processing exceeds the request timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker availability and logs when this repeats.

| Parameter            | Type                 | Description |
| -------------------- | -------------------- | ----------- |
| `elementInstanceKey` | `ElementInstanceKey` |             |
| `body`               | `SetVariableRequest` |             |
| `ct`                 | `CancellationToken`  |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task CreateElementInstanceVariablesExample(ElementInstanceKey elementInstanceKey)
{
    using var client = CamundaClient.Create();

    await client.CreateElementInstanceVariablesAsync(
        elementInstanceKey,
        new SetVariableRequest());
}
```

#### CreateGlobalClusterVariableAsync(CreateClusterVariableRequest, CancellationToken)

```csharp
public Task<ClusterVariableResult> CreateGlobalClusterVariableAsync(CreateClusterVariableRequest body, CancellationToken ct = default)
```

Create a global-scoped cluster variable

Create a global-scoped cluster variable.

| Parameter | Type                           | Description |
| --------- | ------------------------------ | ----------- |
| `body`    | `CreateClusterVariableRequest` |             |
| `ct`      | `CancellationToken`            |             |

**Returns:** `Task<ClusterVariableResult>`

**Example**

```csharp
public static async Task CreateGlobalClusterVariableExample(ClusterVariableName name)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateGlobalClusterVariableAsync(
        new CreateClusterVariableRequest
        {
            Name = name,
            Value = "my-value",
        });

    Console.WriteLine($"Created variable: {result.Name}");
}
```

#### CreateTenantClusterVariableAsync(TenantId, CreateClusterVariableRequest, CancellationToken)

```csharp
public Task<ClusterVariableResult> CreateTenantClusterVariableAsync(TenantId tenantId, CreateClusterVariableRequest body, CancellationToken ct = default)
```

Create a tenant-scoped cluster variable

Create a new cluster variable for the given tenant.

| Parameter  | Type                           | Description |
| ---------- | ------------------------------ | ----------- |
| `tenantId` | `TenantId`                     |             |
| `body`     | `CreateClusterVariableRequest` |             |
| `ct`       | `CancellationToken`            |             |

**Returns:** `Task<ClusterVariableResult>`

**Example**

```csharp
public static async Task CreateTenantClusterVariableExample(TenantId tenantId, ClusterVariableName name)
{
    using var client = CamundaClient.Create();

    var result = await client.CreateTenantClusterVariableAsync(
        tenantId,
        new CreateClusterVariableRequest
        {
            Name = name,
            Value = "tenant-value",
        });

    Console.WriteLine($"Created variable: {result.Name}");
}
```

#### DeleteGlobalClusterVariableAsync(ClusterVariableName, CancellationToken)

```csharp
public Task DeleteGlobalClusterVariableAsync(ClusterVariableName name, CancellationToken ct = default)
```

Delete a global-scoped cluster variable

Delete a global-scoped cluster variable.

| Parameter | Type                  | Description |
| --------- | --------------------- | ----------- |
| `name`    | `ClusterVariableName` |             |
| `ct`      | `CancellationToken`   |             |

**Returns:** `Task`

#### DeleteTenantClusterVariableAsync(TenantId, ClusterVariableName, CancellationToken)

```csharp
public Task DeleteTenantClusterVariableAsync(TenantId tenantId, ClusterVariableName name, CancellationToken ct = default)
```

Delete a tenant-scoped cluster variable

Delete a tenant-scoped cluster variable.

| Parameter  | Type                  | Description |
| ---------- | --------------------- | ----------- |
| `tenantId` | `TenantId`            |             |
| `name`     | `ClusterVariableName` |             |
| `ct`       | `CancellationToken`   |             |

**Returns:** `Task`

#### GetGlobalClusterVariableAsync(ClusterVariableName, ConsistencyOptions\<ClusterVariableResult\>?, CancellationToken)

```csharp
public Task<ClusterVariableResult> GetGlobalClusterVariableAsync(ClusterVariableName name, ConsistencyOptions<ClusterVariableResult>? consistency = null, CancellationToken ct = default)
```

Get a global-scoped cluster variable

Get a global-scoped cluster variable.

| Parameter     | Type                                        | Description |
| ------------- | ------------------------------------------- | ----------- |
| `name`        | `ClusterVariableName`                       |             |
| `consistency` | `ConsistencyOptions<ClusterVariableResult>` |             |
| `ct`          | `CancellationToken`                         |             |

**Returns:** `Task<ClusterVariableResult>`

#### GetTenantClusterVariableAsync(TenantId, ClusterVariableName, ConsistencyOptions\<ClusterVariableResult\>?, CancellationToken)

```csharp
public Task<ClusterVariableResult> GetTenantClusterVariableAsync(TenantId tenantId, ClusterVariableName name, ConsistencyOptions<ClusterVariableResult>? consistency = null, CancellationToken ct = default)
```

Get a tenant-scoped cluster variable

Get a tenant-scoped cluster variable.

| Parameter     | Type                                        | Description |
| ------------- | ------------------------------------------- | ----------- |
| `tenantId`    | `TenantId`                                  |             |
| `name`        | `ClusterVariableName`                       |             |
| `consistency` | `ConsistencyOptions<ClusterVariableResult>` |             |
| `ct`          | `CancellationToken`                         |             |

**Returns:** `Task<ClusterVariableResult>`

#### GetVariableAsync(VariableKey, ConsistencyOptions\<VariableResult\>?, CancellationToken)

```csharp
public Task<VariableResult> GetVariableAsync(VariableKey variableKey, ConsistencyOptions<VariableResult>? consistency = null, CancellationToken ct = default)
```

Get variable

Get a variable by its key.

This endpoint returns both process-level and local (element-scoped) variables. The variable's scopeKey indicates whether it's a process-level variable or scoped to a specific element instance.

| Parameter     | Type                                 | Description |
| ------------- | ------------------------------------ | ----------- |
| `variableKey` | `VariableKey`                        |             |
| `consistency` | `ConsistencyOptions<VariableResult>` |             |
| `ct`          | `CancellationToken`                  |             |

**Returns:** `Task<VariableResult>`

**Example**

```csharp
public static async Task GetVariableExample(VariableKey variableKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetVariableAsync(variableKey);
    Console.WriteLine($"Variable: {result.Name} = {result.Value}");
}
```

#### GetVariableHistoryItemAsync(VariableHistoryItemKey, ConsistencyOptions\<VariableHistoryItemResult\>?, CancellationToken)

```csharp
public Task<VariableHistoryItemResult> GetVariableHistoryItemAsync(VariableHistoryItemKey variableHistoryItemKey, ConsistencyOptions<VariableHistoryItemResult>? consistency = null, CancellationToken ct = default)
```

Get variable history item

Get a variable history item by its key.

A variable history item records one change of a variable. Unlike the variable history search, this endpoint returns the full value of the variable after the change and doesn't truncate it.

| Parameter                | Type                                            | Description |
| ------------------------ | ----------------------------------------------- | ----------- |
| `variableHistoryItemKey` | `VariableHistoryItemKey`                        |             |
| `consistency`            | `ConsistencyOptions<VariableHistoryItemResult>` |             |
| `ct`                     | `CancellationToken`                             |             |

**Returns:** `Task<VariableHistoryItemResult>`

**Example**

```csharp
public static async Task GetVariableHistoryItemExample(
    VariableHistoryItemKey variableHistoryItemKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetVariableHistoryItemAsync(variableHistoryItemKey);
    Console.WriteLine($"{result.Timestamp}: {result.Name} = {result.Value}");
}
```

#### SearchClusterVariablesAsync(ClusterVariableSearchQueryRequest?, bool?, ConsistencyOptions\<ClusterVariableSearchQueryResult\>?, CancellationToken)

```csharp
public Task<ClusterVariableSearchQueryResult> SearchClusterVariablesAsync(ClusterVariableSearchQueryRequest? body = null, bool? truncateValues = null, ConsistencyOptions<ClusterVariableSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search for cluster variables based on given criteria. By default, long variable values in the response are truncated.

| Parameter        | Type                                                   | Description |
| ---------------- | ------------------------------------------------------ | ----------- |
| `body`           | `ClusterVariableSearchQueryRequest`                    |             |
| `truncateValues` | `Nullable<Boolean>`                                    |             |
| `consistency`    | `ConsistencyOptions<ClusterVariableSearchQueryResult>` |             |
| `ct`             | `CancellationToken`                                    |             |

**Returns:** `Task<ClusterVariableSearchQueryResult>`

**Example**

```csharp
public static async Task SearchClusterVariablesExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchClusterVariablesAsync(
        new ClusterVariableSearchQueryRequest());

    foreach (var variable in result.Items)
    {
        Console.WriteLine($"Variable: {variable.Name}");
    }
}
```

#### SearchVariableHistoryAsync(VariableHistoryItemSearchQuery?, bool?, ConsistencyOptions\<VariableHistoryItemSearchQueryResult\>?, CancellationToken)

```csharp
public Task<VariableHistoryItemSearchQueryResult> SearchVariableHistoryAsync(VariableHistoryItemSearchQuery? body = null, bool? truncateValues = null, ConsistencyOptions<VariableHistoryItemSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search variable history

Search for variable history items, which record the changes made to a variable's value over time. The audit log configuration decides which changes are recorded; by default, only changes made by users are.

Results are sorted by `variableHistoryItemKey` ascending by default, which lists the changes of one variable from oldest to newest. Across partitions, the key says nothing about time: a search that spans partitions, for example by process definition, lists the changes of one partition after the other.

By default, the endpoint truncates long variable values in the response. For the output collection of a multi-instance element or an ad-hoc sub-process, the endpoint cuts the value at the size limit regardless of the `truncateValues` parameter. The truncation size limit is configurable.

| Parameter        | Type                                                       | Description |
| ---------------- | ---------------------------------------------------------- | ----------- |
| `body`           | `VariableHistoryItemSearchQuery`                           |             |
| `truncateValues` | `Nullable<Boolean>`                                        |             |
| `consistency`    | `ConsistencyOptions<VariableHistoryItemSearchQueryResult>` |             |
| `ct`             | `CancellationToken`                                        |             |

**Returns:** `Task<VariableHistoryItemSearchQueryResult>`

**Example**

```csharp
public static async Task SearchVariableHistoryExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchVariableHistoryAsync(
        new VariableHistoryItemSearchQuery
        {
            Filter = new VariableHistoryItemFilter
            {
                Name = "orderStatus",
            },
            Page = new LimitPagination
            {
                Limit = 20,
            },
        });

    foreach (var change in result.Items)
    {
        Console.WriteLine($"{change.Timestamp}: {change.Name} = {change.Value}");
    }
}
```

#### SearchVariablesAsync(VariableSearchQuery?, bool?, ConsistencyOptions\<VariableSearchQueryResult\>?, CancellationToken)

```csharp
public Task<VariableSearchQueryResult> SearchVariablesAsync(VariableSearchQuery? body = null, bool? truncateValues = null, ConsistencyOptions<VariableSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search variables

Search for variables based on given criteria.

This endpoint returns variables that exist directly at the specified scopes - it does not include variables from parent scopes that would be visible through the scope hierarchy.

Variables can be process-level (scoped to the process instance) or local (scoped to specific BPMN elements like tasks, subprocesses, etc.).

By default, long variable values in the response are truncated.

| Parameter        | Type                                            | Description |
| ---------------- | ----------------------------------------------- | ----------- |
| `body`           | `VariableSearchQuery`                           |             |
| `truncateValues` | `Nullable<Boolean>`                             |             |
| `consistency`    | `ConsistencyOptions<VariableSearchQueryResult>` |             |
| `ct`             | `CancellationToken`                             |             |

**Returns:** `Task<VariableSearchQueryResult>`

#### UpdateGlobalClusterVariableAsync(ClusterVariableName, UpdateClusterVariableRequest, CancellationToken)

```csharp
public Task<ClusterVariableResult> UpdateGlobalClusterVariableAsync(ClusterVariableName name, UpdateClusterVariableRequest body, CancellationToken ct = default)
```

Update a global-scoped cluster variable

Updates the value of an existing global cluster variable. The variable must exist, otherwise a 404 error is returned.

| Parameter | Type                           | Description |
| --------- | ------------------------------ | ----------- |
| `name`    | `ClusterVariableName`          |             |
| `body`    | `UpdateClusterVariableRequest` |             |
| `ct`      | `CancellationToken`            |             |

**Returns:** `Task<ClusterVariableResult>`

#### UpdateTenantClusterVariableAsync(TenantId, ClusterVariableName, UpdateClusterVariableRequest, CancellationToken)

```csharp
public Task<ClusterVariableResult> UpdateTenantClusterVariableAsync(TenantId tenantId, ClusterVariableName name, UpdateClusterVariableRequest body, CancellationToken ct = default)
```

Update a tenant-scoped cluster variable

Updates the value of an existing tenant-scoped cluster variable. The variable must exist, otherwise a 404 error is returned.

| Parameter  | Type                           | Description |
| ---------- | ------------------------------ | ----------- |
| `tenantId` | `TenantId`                     |             |
| `name`     | `ClusterVariableName`          |             |
| `body`     | `UpdateClusterVariableRequest` |             |
| `ct`       | `CancellationToken`            |             |

**Returns:** `Task<ClusterVariableResult>`

### Mappings

#### CreateMappingRuleAsync(MappingRuleCreateRequest?, CancellationToken)

```csharp
public Task<MappingRuleCreateResult> CreateMappingRuleAsync(MappingRuleCreateRequest? body = null, CancellationToken ct = default)
```

Create mapping rule

Create a new mapping rule

| Parameter | Type                       | Description |
| --------- | -------------------------- | ----------- |
| `body`    | `MappingRuleCreateRequest` |             |
| `ct`      | `CancellationToken`        |             |

**Returns:** `Task<MappingRuleCreateResult>`

**Example**

```csharp
public static async Task CreateMappingRuleExample()
{
    using var client = CamundaClient.Create();

    var result = await client.CreateMappingRuleAsync(new MappingRuleCreateRequest
    {
        ClaimName = "groups",
        ClaimValue = "engineering",
        Name = "Engineering Group Mapping",
    });

    Console.WriteLine($"Mapping rule: {result.MappingRuleId}");
}
```

#### DeleteMappingRuleAsync(MappingRuleId, CancellationToken)

```csharp
public Task DeleteMappingRuleAsync(MappingRuleId mappingRuleId, CancellationToken ct = default)
```

Delete a mapping rule

Deletes the mapping rule with the given ID.

| Parameter       | Type                | Description |
| --------------- | ------------------- | ----------- |
| `mappingRuleId` | `MappingRuleId`     |             |
| `ct`            | `CancellationToken` |             |

**Returns:** `Task`

#### GetMappingRuleAsync(MappingRuleId, ConsistencyOptions\<MappingRuleResult\>?, CancellationToken)

```csharp
public Task<MappingRuleResult> GetMappingRuleAsync(MappingRuleId mappingRuleId, ConsistencyOptions<MappingRuleResult>? consistency = null, CancellationToken ct = default)
```

Get a mapping rule

Gets the mapping rule with the given ID.

| Parameter       | Type                                    | Description |
| --------------- | --------------------------------------- | ----------- |
| `mappingRuleId` | `MappingRuleId`                         |             |
| `consistency`   | `ConsistencyOptions<MappingRuleResult>` |             |
| `ct`            | `CancellationToken`                     |             |

**Returns:** `Task<MappingRuleResult>`

#### SearchMappingRuleAsync(MappingRuleSearchQueryRequest?, ConsistencyOptions\<MappingRuleSearchQueryResult\>?, CancellationToken)

```csharp
public Task<MappingRuleSearchQueryResult> SearchMappingRuleAsync(MappingRuleSearchQueryRequest? body = null, ConsistencyOptions<MappingRuleSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search mapping rules

Search for mapping rules based on given criteria.

| Parameter     | Type                                               | Description |
| ------------- | -------------------------------------------------- | ----------- |
| `body`        | `MappingRuleSearchQueryRequest`                    |             |
| `consistency` | `ConsistencyOptions<MappingRuleSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                |             |

**Returns:** `Task<MappingRuleSearchQueryResult>`

#### UpdateMappingRuleAsync(MappingRuleId, MappingRuleUpdateRequest?, CancellationToken)

```csharp
public Task<MappingRuleUpdateResult> UpdateMappingRuleAsync(MappingRuleId mappingRuleId, MappingRuleUpdateRequest? body = null, CancellationToken ct = default)
```

Update mapping rule

Update a mapping rule.

| Parameter       | Type                       | Description |
| --------------- | -------------------------- | ----------- |
| `mappingRuleId` | `MappingRuleId`            |             |
| `body`          | `MappingRuleUpdateRequest` |             |
| `ct`            | `CancellationToken`        |             |

**Returns:** `Task<MappingRuleUpdateResult>`

### Decision Instances

#### DeleteDecisionInstanceAsync(DecisionEvaluationKey, DeleteDecisionInstanceRequest?, CancellationToken)

```csharp
public Task DeleteDecisionInstanceAsync(DecisionEvaluationKey decisionEvaluationKey, DeleteDecisionInstanceRequest? body = null, CancellationToken ct = default)
```

Delete decision instance

Delete all associated decision evaluations based on provided key.

| Parameter               | Type                            | Description |
| ----------------------- | ------------------------------- | ----------- |
| `decisionEvaluationKey` | `DecisionEvaluationKey`         |             |
| `body`                  | `DeleteDecisionInstanceRequest` |             |
| `ct`                    | `CancellationToken`             |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task DeleteDecisionInstanceExample(DecisionEvaluationKey decisionEvaluationKey)
{
    using var client = CamundaClient.Create();

    await client.DeleteDecisionInstanceAsync(
        decisionEvaluationKey,
        new DeleteDecisionInstanceRequest());
}
```

#### DeleteDecisionInstancesBatchOperationAsync(DecisionInstanceDeletionBatchOperationRequest, CancellationToken)

```csharp
public Task<BatchOperationCreatedResult> DeleteDecisionInstancesBatchOperationAsync(DecisionInstanceDeletionBatchOperationRequest body, CancellationToken ct = default)
```

Delete decision instances (batch)

Delete multiple decision instances. This will delete the historic data from secondary storage. This is done asynchronously, the progress can be tracked using the batchOperationKey from the response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

| Parameter | Type                                            | Description |
| --------- | ----------------------------------------------- | ----------- |
| `body`    | `DecisionInstanceDeletionBatchOperationRequest` |             |
| `ct`      | `CancellationToken`                             |             |

**Returns:** `Task<BatchOperationCreatedResult>`

**Example**

```csharp
public static async Task DeleteDecisionInstancesBatchOperationExample()
{
    using var client = CamundaClient.Create();

    var result = await client.DeleteDecisionInstancesBatchOperationAsync(
        new DecisionInstanceDeletionBatchOperationRequest());

    Console.WriteLine($"Batch operation key: {result.BatchOperationKey}");
}
```

#### GetDecisionInstanceAsync(DecisionEvaluationInstanceKey, ConsistencyOptions\<DecisionInstanceGetQueryResult\>?, CancellationToken)

```csharp
public Task<DecisionInstanceGetQueryResult> GetDecisionInstanceAsync(DecisionEvaluationInstanceKey decisionEvaluationInstanceKey, ConsistencyOptions<DecisionInstanceGetQueryResult>? consistency = null, CancellationToken ct = default)
```

Get decision instance

Returns a decision instance.

| Parameter                       | Type                                                 | Description |
| ------------------------------- | ---------------------------------------------------- | ----------- |
| `decisionEvaluationInstanceKey` | `DecisionEvaluationInstanceKey`                      |             |
| `consistency`                   | `ConsistencyOptions<DecisionInstanceGetQueryResult>` |             |
| `ct`                            | `CancellationToken`                                  |             |

**Returns:** `Task<DecisionInstanceGetQueryResult>`

**Example**

```csharp
public static async Task GetDecisionInstanceExample(DecisionEvaluationInstanceKey decisionEvaluationInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetDecisionInstanceAsync(
        decisionEvaluationInstanceKey);

    Console.WriteLine($"Decision instance: {result.DecisionDefinitionId}");
}
```

#### SearchDecisionInstancesAsync(DecisionInstanceSearchQuery?, ConsistencyOptions\<DecisionInstanceSearchQueryResult\>?, CancellationToken)

```csharp
public Task<DecisionInstanceSearchQueryResult> SearchDecisionInstancesAsync(DecisionInstanceSearchQuery? body = null, ConsistencyOptions<DecisionInstanceSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search decision instances

Search for decision instances based on given criteria.

| Parameter     | Type                                                    | Description |
| ------------- | ------------------------------------------------------- | ----------- |
| `body`        | `DecisionInstanceSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<DecisionInstanceSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                     |             |

**Returns:** `Task<DecisionInstanceSearchQueryResult>`

**Example**

```csharp
public static async Task SearchDecisionInstancesExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchDecisionInstancesAsync(
        new DecisionInstanceSearchQuery());

    foreach (var di in result.Items)
    {
        Console.WriteLine($"Decision instance: {di.DecisionDefinitionId}");
    }
}
```

### Decisions

#### EvaluateDecisionAsync(DecisionEvaluationInstruction, CancellationToken)

```csharp
public Task<EvaluateDecisionResult> EvaluateDecisionAsync(DecisionEvaluationInstruction body, CancellationToken ct = default)
```

Evaluate decision

Evaluates a decision. You specify the decision to evaluate either by using its unique key (as returned by DeployResource), or using the decision ID. When using the decision ID, the latest deployed version of the decision is used.

| Parameter | Type                            | Description |
| --------- | ------------------------------- | ----------- |
| `body`    | `DecisionEvaluationInstruction` |             |
| `ct`      | `CancellationToken`             |             |

**Returns:** `Task<EvaluateDecisionResult>`

**Example**

```csharp
public static async Task EvaluateDecisionByIdExample(DecisionDefinitionId decisionDefinitionId)
{
    using var client = CamundaClient.Create();

    var result = await client.EvaluateDecisionAsync(new DecisionEvaluationById
    {
        DecisionDefinitionId = decisionDefinitionId,
    });

    Console.WriteLine($"Decision output: {result.Output}");
}

public static async Task EvaluateDecisionByKeyExample(DecisionDefinitionKey decisionDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.EvaluateDecisionAsync(new DecisionEvaluationByKey
    {
        DecisionDefinitionKey = decisionDefinitionKey,
    });

    Console.WriteLine($"Decision output: {result.Output}");
}
```

### Audit Logs

#### GetAuditLogAsync(AuditLogKey, ConsistencyOptions\<AuditLogResult\>?, CancellationToken)

```csharp
public Task<AuditLogResult> GetAuditLogAsync(AuditLogKey auditLogKey, ConsistencyOptions<AuditLogResult>? consistency = null, CancellationToken ct = default)
```

Get audit log

Get an audit log entry by auditLogKey.

| Parameter     | Type                                 | Description |
| ------------- | ------------------------------------ | ----------- |
| `auditLogKey` | `AuditLogKey`                        |             |
| `consistency` | `ConsistencyOptions<AuditLogResult>` |             |
| `ct`          | `CancellationToken`                  |             |

**Returns:** `Task<AuditLogResult>`

**Example**

```csharp
public static async Task GetAuditLogExample(AuditLogKey auditLogKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetAuditLogAsync(auditLogKey);
    Console.WriteLine($"Audit log: {result.AuditLogKey}");
}
```

#### SearchAuditLogsAsync(AuditLogSearchQueryRequest?, ConsistencyOptions\<AuditLogSearchQueryResult\>?, CancellationToken)

```csharp
public Task<AuditLogSearchQueryResult> SearchAuditLogsAsync(AuditLogSearchQueryRequest? body = null, ConsistencyOptions<AuditLogSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search audit logs

Search for audit logs based on given criteria.

| Parameter     | Type                                            | Description |
| ------------- | ----------------------------------------------- | ----------- |
| `body`        | `AuditLogSearchQueryRequest`                    |             |
| `consistency` | `ConsistencyOptions<AuditLogSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                             |             |

**Returns:** `Task<AuditLogSearchQueryResult>`

**Example**

```csharp
public static async Task SearchAuditLogsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchAuditLogsAsync(
        new AuditLogSearchQueryRequest());

    foreach (var log in result.Items)
    {
        Console.WriteLine($"Audit log: {log.AuditLogKey}");
    }
}
```

### Decision Definitions

#### GetDecisionDefinitionAsync(DecisionDefinitionKey, ConsistencyOptions\<DecisionDefinitionResult\>?, CancellationToken)

```csharp
public Task<DecisionDefinitionResult> GetDecisionDefinitionAsync(DecisionDefinitionKey decisionDefinitionKey, ConsistencyOptions<DecisionDefinitionResult>? consistency = null, CancellationToken ct = default)
```

Get decision definition

Returns a decision definition by key.

| Parameter               | Type                                           | Description |
| ----------------------- | ---------------------------------------------- | ----------- |
| `decisionDefinitionKey` | `DecisionDefinitionKey`                        |             |
| `consistency`           | `ConsistencyOptions<DecisionDefinitionResult>` |             |
| `ct`                    | `CancellationToken`                            |             |

**Returns:** `Task<DecisionDefinitionResult>`

**Example**

```csharp
public static async Task GetDecisionDefinitionExample(DecisionDefinitionKey decisionDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetDecisionDefinitionAsync(
        decisionDefinitionKey);

    Console.WriteLine($"Decision definition: {result.Name}");
}
```

#### GetDecisionDefinitionXmlAsync(DecisionDefinitionKey, ConsistencyOptions\<object\>?, CancellationToken)

```csharp
public Task<object> GetDecisionDefinitionXmlAsync(DecisionDefinitionKey decisionDefinitionKey, ConsistencyOptions<object>? consistency = null, CancellationToken ct = default)
```

Get decision definition XML

Returns decision definition as XML.

| Parameter               | Type                         | Description |
| ----------------------- | ---------------------------- | ----------- |
| `decisionDefinitionKey` | `DecisionDefinitionKey`      |             |
| `consistency`           | `ConsistencyOptions<Object>` |             |
| `ct`                    | `CancellationToken`          |             |

**Returns:** `Task<Object>`

**Example**

```csharp
public static async Task GetDecisionDefinitionXmlExample(DecisionDefinitionKey decisionDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetDecisionDefinitionXmlAsync(
        decisionDefinitionKey);

    Console.WriteLine($"XML: {result}");
}
```

#### SearchDecisionDefinitionsAsync(DecisionDefinitionSearchQuery?, ConsistencyOptions\<DecisionDefinitionSearchQueryResult\>?, CancellationToken)

```csharp
public Task<DecisionDefinitionSearchQueryResult> SearchDecisionDefinitionsAsync(DecisionDefinitionSearchQuery? body = null, ConsistencyOptions<DecisionDefinitionSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search decision definitions

Search for decision definitions based on given criteria.

| Parameter     | Type                                                      | Description |
| ------------- | --------------------------------------------------------- | ----------- |
| `body`        | `DecisionDefinitionSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<DecisionDefinitionSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                       |             |

**Returns:** `Task<DecisionDefinitionSearchQueryResult>`

**Example**

```csharp
public static async Task SearchDecisionDefinitionsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchDecisionDefinitionsAsync(
        new DecisionDefinitionSearchQuery());

    foreach (var dd in result.Items)
    {
        Console.WriteLine($"Decision definition: {dd.Name}");
    }
}
```

### Decision Requirements

#### GetDecisionRequirementsAsync(DecisionRequirementsKey, ConsistencyOptions\<DecisionRequirementsResult\>?, CancellationToken)

```csharp
public Task<DecisionRequirementsResult> GetDecisionRequirementsAsync(DecisionRequirementsKey decisionRequirementsKey, ConsistencyOptions<DecisionRequirementsResult>? consistency = null, CancellationToken ct = default)
```

Get decision requirements

Returns Decision Requirements as JSON.

| Parameter                 | Type                                             | Description |
| ------------------------- | ------------------------------------------------ | ----------- |
| `decisionRequirementsKey` | `DecisionRequirementsKey`                        |             |
| `consistency`             | `ConsistencyOptions<DecisionRequirementsResult>` |             |
| `ct`                      | `CancellationToken`                              |             |

**Returns:** `Task<DecisionRequirementsResult>`

**Example**

```csharp
public static async Task GetDecisionRequirementsExample(DecisionRequirementsKey decisionRequirementsKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetDecisionRequirementsAsync(
        decisionRequirementsKey);

    Console.WriteLine($"DRD: {result.DecisionRequirementsName}");
}
```

#### GetDecisionRequirementsXmlAsync(DecisionRequirementsKey, ConsistencyOptions\<object\>?, CancellationToken)

```csharp
public Task<object> GetDecisionRequirementsXmlAsync(DecisionRequirementsKey decisionRequirementsKey, ConsistencyOptions<object>? consistency = null, CancellationToken ct = default)
```

Get decision requirements XML

Returns decision requirements as XML.

| Parameter                 | Type                         | Description |
| ------------------------- | ---------------------------- | ----------- |
| `decisionRequirementsKey` | `DecisionRequirementsKey`    |             |
| `consistency`             | `ConsistencyOptions<Object>` |             |
| `ct`                      | `CancellationToken`          |             |

**Returns:** `Task<Object>`

**Example**

```csharp
public static async Task GetDecisionRequirementsXmlExample(DecisionRequirementsKey decisionRequirementsKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetDecisionRequirementsXmlAsync(
        decisionRequirementsKey);

    Console.WriteLine($"XML: {result}");
}
```

#### SearchDecisionRequirementsAsync(DecisionRequirementsSearchQuery?, ConsistencyOptions\<DecisionRequirementsSearchQueryResult\>?, CancellationToken)

```csharp
public Task<DecisionRequirementsSearchQueryResult> SearchDecisionRequirementsAsync(DecisionRequirementsSearchQuery? body = null, ConsistencyOptions<DecisionRequirementsSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search decision requirements

Search for decision requirements based on given criteria.

| Parameter     | Type                                                        | Description |
| ------------- | ----------------------------------------------------------- | ----------- |
| `body`        | `DecisionRequirementsSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<DecisionRequirementsSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                         |             |

**Returns:** `Task<DecisionRequirementsSearchQueryResult>`

**Example**

```csharp
public static async Task SearchDecisionRequirementsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchDecisionRequirementsAsync(
        new DecisionRequirementsSearchQuery());

    foreach (var drd in result.Items)
    {
        Console.WriteLine($"DRD: {drd.DecisionRequirementsName}");
    }
}
```

### Incidents

#### GetIncidentAsync(IncidentKey, ConsistencyOptions\<IncidentResult\>?, CancellationToken)

```csharp
public Task<IncidentResult> GetIncidentAsync(IncidentKey incidentKey, ConsistencyOptions<IncidentResult>? consistency = null, CancellationToken ct = default)
```

Get incident

Returns incident as JSON.

| Parameter     | Type                                 | Description |
| ------------- | ------------------------------------ | ----------- |
| `incidentKey` | `IncidentKey`                        |             |
| `consistency` | `ConsistencyOptions<IncidentResult>` |             |
| `ct`          | `CancellationToken`                  |             |

**Returns:** `Task<IncidentResult>`

**Example**

```csharp
public static async Task GetIncidentExample(IncidentKey incidentKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetIncidentAsync(incidentKey);
    Console.WriteLine($"Incident: {result.IncidentKey}");
}
```

#### ResolveIncidentAsync(IncidentKey, IncidentResolutionRequest?, CancellationToken)

```csharp
public Task ResolveIncidentAsync(IncidentKey incidentKey, IncidentResolutionRequest? body = null, CancellationToken ct = default)
```

Resolve incident

Marks the incident as resolved; most likely a call to Update job will be necessary to reset the job's retries, followed by this call.

| Parameter     | Type                        | Description |
| ------------- | --------------------------- | ----------- |
| `incidentKey` | `IncidentKey`               |             |
| `body`        | `IncidentResolutionRequest` |             |
| `ct`          | `CancellationToken`         |             |

**Returns:** `Task`

**Example**

```csharp
public static async Task ResolveIncidentExample(IncidentKey incidentKey)
{
    using var client = CamundaClient.Create();

    await client.ResolveIncidentAsync(
        incidentKey,
        new IncidentResolutionRequest());
}
```

#### SearchElementInstanceIncidentsAsync(ElementInstanceKey, IncidentSearchQuery?, ConsistencyOptions\<IncidentSearchQueryResult\>?, CancellationToken)

```csharp
public Task<IncidentSearchQueryResult> SearchElementInstanceIncidentsAsync(ElementInstanceKey elementInstanceKey, IncidentSearchQuery? body = null, ConsistencyOptions<IncidentSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search for incidents of a specific element instance

Search for incidents caused by the specified element instance, including incidents of any child instances created from this element instance.

Although the `elementInstanceKey` is provided as a path parameter to indicate the root element instance, you may also include an `elementInstanceKey` within the filter object to narrow results to specific child element instances. This is useful, for example, if you want to isolate incidents associated with nested or subordinate elements within the given element instance while excluding incidents directly tied to the root element itself.

| Parameter            | Type                                            | Description |
| -------------------- | ----------------------------------------------- | ----------- |
| `elementInstanceKey` | `ElementInstanceKey`                            |             |
| `body`               | `IncidentSearchQuery`                           |             |
| `consistency`        | `ConsistencyOptions<IncidentSearchQueryResult>` |             |
| `ct`                 | `CancellationToken`                             |             |

**Returns:** `Task<IncidentSearchQueryResult>`

**Example**

```csharp
public static async Task SearchElementInstanceIncidentsExample(ElementInstanceKey elementInstanceKey)
{
    using var client = CamundaClient.Create();

    var result = await client.SearchElementInstanceIncidentsAsync(
        elementInstanceKey,
        new IncidentSearchQuery());

    foreach (var incident in result.Items)
    {
        Console.WriteLine($"Incident: {incident.IncidentKey}");
    }
}
```

#### SearchIncidentsAsync(IncidentSearchQuery?, ConsistencyOptions\<IncidentSearchQueryResult\>?, CancellationToken)

```csharp
public Task<IncidentSearchQueryResult> SearchIncidentsAsync(IncidentSearchQuery? body = null, ConsistencyOptions<IncidentSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search incidents

Search for incidents based on given criteria.

| Parameter     | Type                                            | Description |
| ------------- | ----------------------------------------------- | ----------- |
| `body`        | `IncidentSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<IncidentSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                             |             |

**Returns:** `Task<IncidentSearchQueryResult>`

**Example**

```csharp
public static async Task SearchIncidentsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchIncidentsAsync(new IncidentSearchQuery());

    foreach (var incident in result.Items)
    {
        Console.WriteLine($"Incident: {incident.IncidentKey}");
    }
}
```

### Process Definitions

#### GetProcessDefinitionAsync(ProcessDefinitionKey, ConsistencyOptions\<ProcessDefinitionResult\>?, CancellationToken)

```csharp
public Task<ProcessDefinitionResult> GetProcessDefinitionAsync(ProcessDefinitionKey processDefinitionKey, ConsistencyOptions<ProcessDefinitionResult>? consistency = null, CancellationToken ct = default)
```

Get process definition

Returns process definition as JSON.

| Parameter              | Type                                          | Description |
| ---------------------- | --------------------------------------------- | ----------- |
| `processDefinitionKey` | `ProcessDefinitionKey`                        |             |
| `consistency`          | `ConsistencyOptions<ProcessDefinitionResult>` |             |
| `ct`                   | `CancellationToken`                           |             |

**Returns:** `Task<ProcessDefinitionResult>`

**Example**

```csharp
public static async Task GetProcessDefinitionExample(ProcessDefinitionKey processDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessDefinitionAsync(
        processDefinitionKey);

    Console.WriteLine($"Process definition: {result.Name}");
}
```

#### GetProcessDefinitionInstanceStatisticsAsync(ProcessDefinitionInstanceStatisticsQuery?, ConsistencyOptions\<ProcessDefinitionInstanceStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessDefinitionInstanceStatisticsQueryResult> GetProcessDefinitionInstanceStatisticsAsync(ProcessDefinitionInstanceStatisticsQuery? body = null, ConsistencyOptions<ProcessDefinitionInstanceStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get process instance statistics

Get statistics about process instances, grouped by process definition and tenant.

| Parameter     | Type                                                                 | Description |
| ------------- | -------------------------------------------------------------------- | ----------- |
| `body`        | `ProcessDefinitionInstanceStatisticsQuery`                           |             |
| `consistency` | `ConsistencyOptions<ProcessDefinitionInstanceStatisticsQueryResult>` |             |
| `ct`          | `CancellationToken`                                                  |             |

**Returns:** `Task<ProcessDefinitionInstanceStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetProcessDefinitionInstanceStatisticsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessDefinitionInstanceStatisticsAsync(
        new ProcessDefinitionInstanceStatisticsQuery());

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Definition: {stat.ProcessDefinitionId}");
    }
}
```

#### GetProcessDefinitionInstanceVersionStatisticsAsync(ProcessDefinitionInstanceVersionStatisticsQuery, ConsistencyOptions\<ProcessDefinitionInstanceVersionStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessDefinitionInstanceVersionStatisticsQueryResult> GetProcessDefinitionInstanceVersionStatisticsAsync(ProcessDefinitionInstanceVersionStatisticsQuery body, ConsistencyOptions<ProcessDefinitionInstanceVersionStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get process instance statistics by version

Get statistics about process instances, grouped by version for a given process definition. The process definition ID must be provided as a required field in the request body filter.

| Parameter     | Type                                                                        | Description |
| ------------- | --------------------------------------------------------------------------- | ----------- |
| `body`        | `ProcessDefinitionInstanceVersionStatisticsQuery`                           |             |
| `consistency` | `ConsistencyOptions<ProcessDefinitionInstanceVersionStatisticsQueryResult>` |             |
| `ct`          | `CancellationToken`                                                         |             |

**Returns:** `Task<ProcessDefinitionInstanceVersionStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetProcessDefinitionInstanceVersionStatisticsExample(ProcessDefinitionId processDefinitionId)
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessDefinitionInstanceVersionStatisticsAsync(
        new ProcessDefinitionInstanceVersionStatisticsQuery
        {
            Filter = new ProcessDefinitionInstanceVersionStatisticsFilter
            {
                ProcessDefinitionId = processDefinitionId,
            },
        });

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Version: {stat.ProcessDefinitionVersion}");
    }
}
```

#### GetProcessDefinitionMessageSubscriptionStatisticsAsync(ProcessDefinitionMessageSubscriptionStatisticsQuery?, ConsistencyOptions\<ProcessDefinitionMessageSubscriptionStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessDefinitionMessageSubscriptionStatisticsQueryResult> GetProcessDefinitionMessageSubscriptionStatisticsAsync(ProcessDefinitionMessageSubscriptionStatisticsQuery? body = null, ConsistencyOptions<ProcessDefinitionMessageSubscriptionStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get message subscription statistics

Get message subscription statistics, grouped by process definition.

| Parameter     | Type                                                                            | Description |
| ------------- | ------------------------------------------------------------------------------- | ----------- |
| `body`        | `ProcessDefinitionMessageSubscriptionStatisticsQuery`                           |             |
| `consistency` | `ConsistencyOptions<ProcessDefinitionMessageSubscriptionStatisticsQueryResult>` |             |
| `ct`          | `CancellationToken`                                                             |             |

**Returns:** `Task<ProcessDefinitionMessageSubscriptionStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetProcessDefinitionMessageSubscriptionStatisticsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessDefinitionMessageSubscriptionStatisticsAsync(
        new ProcessDefinitionMessageSubscriptionStatisticsQuery());

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Message subscriptions: {stat.ActiveSubscriptions}");
    }
}
```

#### GetProcessDefinitionStatisticsAsync(ProcessDefinitionKey, ProcessDefinitionElementStatisticsQuery?, ConsistencyOptions\<ProcessDefinitionElementStatisticsQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessDefinitionElementStatisticsQueryResult> GetProcessDefinitionStatisticsAsync(ProcessDefinitionKey processDefinitionKey, ProcessDefinitionElementStatisticsQuery? body = null, ConsistencyOptions<ProcessDefinitionElementStatisticsQueryResult>? consistency = null, CancellationToken ct = default)
```

Get process definition statistics

Get statistics about elements in currently running process instances by process definition key and search filter.

| Parameter              | Type                                                                | Description |
| ---------------------- | ------------------------------------------------------------------- | ----------- |
| `processDefinitionKey` | `ProcessDefinitionKey`                                              |             |
| `body`                 | `ProcessDefinitionElementStatisticsQuery`                           |             |
| `consistency`          | `ConsistencyOptions<ProcessDefinitionElementStatisticsQueryResult>` |             |
| `ct`                   | `CancellationToken`                                                 |             |

**Returns:** `Task<ProcessDefinitionElementStatisticsQueryResult>`

**Example**

```csharp
public static async Task GetProcessDefinitionStatisticsExample(ProcessDefinitionKey processDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessDefinitionStatisticsAsync(
        processDefinitionKey,
        new ProcessDefinitionElementStatisticsQuery());

    foreach (var stat in result.Items)
    {
        Console.WriteLine($"Element: {stat.ElementId}");
    }
}
```

#### GetProcessDefinitionXmlAsync(ProcessDefinitionKey, ConsistencyOptions\<object\>?, CancellationToken)

```csharp
public Task<object> GetProcessDefinitionXmlAsync(ProcessDefinitionKey processDefinitionKey, ConsistencyOptions<object>? consistency = null, CancellationToken ct = default)
```

Get process definition XML

Returns process definition as XML.

| Parameter              | Type                         | Description |
| ---------------------- | ---------------------------- | ----------- |
| `processDefinitionKey` | `ProcessDefinitionKey`       |             |
| `consistency`          | `ConsistencyOptions<Object>` |             |
| `ct`                   | `CancellationToken`          |             |

**Returns:** `Task<Object>`

**Example**

```csharp
public static async Task GetProcessDefinitionXmlExample(ProcessDefinitionKey processDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetProcessDefinitionXmlAsync(
        processDefinitionKey);

    Console.WriteLine($"XML: {result}");
}
```

#### GetStartProcessFormAsync(ProcessDefinitionKey, ConsistencyOptions\<FormResult\>?, CancellationToken)

```csharp
public Task<FormResult> GetStartProcessFormAsync(ProcessDefinitionKey processDefinitionKey, ConsistencyOptions<FormResult>? consistency = null, CancellationToken ct = default)
```

Get process start form

Get the start form of a process. Note that this endpoint will only return linked forms. This endpoint does not support embedded forms.

| Parameter              | Type                             | Description |
| ---------------------- | -------------------------------- | ----------- |
| `processDefinitionKey` | `ProcessDefinitionKey`           |             |
| `consistency`          | `ConsistencyOptions<FormResult>` |             |
| `ct`                   | `CancellationToken`              |             |

**Returns:** `Task<FormResult>`

**Example**

```csharp
public static async Task GetStartProcessFormExample(ProcessDefinitionKey processDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.GetStartProcessFormAsync(
        processDefinitionKey);

    Console.WriteLine($"Form: {result.FormKey}");
}
```

#### ResumeProcessDefinitionsAsync(ProcessDefinitionResumptionInstruction, CancellationToken)

```csharp
public Task<ProcessDefinitionResumptionResult> ResumeProcessDefinitionsAsync(ProcessDefinitionResumptionInstruction body, CancellationToken ct = default)
```

Resume process definitions

Resumes suspended process definitions so that process instances can be created from them again. The definition is selected either by `processDefinitionKey`, which identifies exactly one version, or by `processDefinitionId` with an optional `processDefinitionVersion` and `tenantId`. Without a version, all versions of the process definition ID are resumed. Set `includeProcessInstances` to also resume the suspended process instances of the affected versions; the instances are changed by a batch operation, returned as `batchOperationKey`.

| Parameter | Type                                     | Description |
| --------- | ---------------------------------------- | ----------- |
| `body`    | `ProcessDefinitionResumptionInstruction` |             |
| `ct`      | `CancellationToken`                      |             |

**Returns:** `Task<ProcessDefinitionResumptionResult>`

**Example**

```csharp
public static async Task ResumeProcessDefinitionsExample(ProcessDefinitionKey processDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.ResumeProcessDefinitionsAsync(
        new ProcessDefinitionResumptionInstructionByKey
        {
            ProcessDefinitionKey = processDefinitionKey,
        });

    foreach (var pd in result.ProcessDefinitions)
    {
        Console.WriteLine($"Version {pd.ProcessDefinitionVersion}: {pd.Outcome}");
    }
}
```

#### SearchProcessDefinitionVariableNamesAsync(ProcessDefinitionKey, ProcessDefinitionVariableNameSearchQuery?, ConsistencyOptions\<ProcessDefinitionVariableNameSearchQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessDefinitionVariableNameSearchQueryResult> SearchProcessDefinitionVariableNamesAsync(ProcessDefinitionKey processDefinitionKey, ProcessDefinitionVariableNameSearchQuery? body = null, ConsistencyOptions<ProcessDefinitionVariableNameSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search process definition variable names

Search for distinct variable names defined on a process definition, optionally narrowed by the name filter.

| Parameter              | Type                                                                 | Description |
| ---------------------- | -------------------------------------------------------------------- | ----------- |
| `processDefinitionKey` | `ProcessDefinitionKey`                                               |             |
| `body`                 | `ProcessDefinitionVariableNameSearchQuery`                           |             |
| `consistency`          | `ConsistencyOptions<ProcessDefinitionVariableNameSearchQueryResult>` |             |
| `ct`                   | `CancellationToken`                                                  |             |

**Returns:** `Task<ProcessDefinitionVariableNameSearchQueryResult>`

**Example**

```csharp
public static async Task SearchProcessDefinitionVariableNamesExample(ProcessDefinitionKey processDefinitionKey)
{
    using var client = CamundaClient.Create();

    var result = await client.SearchProcessDefinitionVariableNamesAsync(
        processDefinitionKey,
        new ProcessDefinitionVariableNameSearchQuery());

    foreach (var variable in result.Items)
    {
        Console.WriteLine($"Variable name: {variable.Name}");
    }
}
```

#### SearchProcessDefinitionsAsync(ProcessDefinitionSearchQuery?, ConsistencyOptions\<ProcessDefinitionSearchQueryResult\>?, CancellationToken)

```csharp
public Task<ProcessDefinitionSearchQueryResult> SearchProcessDefinitionsAsync(ProcessDefinitionSearchQuery? body = null, ConsistencyOptions<ProcessDefinitionSearchQueryResult>? consistency = null, CancellationToken ct = default)
```

Search process definitions

Search for process definitions based on given criteria.

| Parameter     | Type                                                     | Description |
| ------------- | -------------------------------------------------------- | ----------- |
| `body`        | `ProcessDefinitionSearchQuery`                           |             |
| `consistency` | `ConsistencyOptions<ProcessDefinitionSearchQueryResult>` |             |
| `ct`          | `CancellationToken`                                      |             |

**Returns:** `Task<ProcessDefinitionSearchQueryResult>`

**Example**

```csharp
public static async Task SearchProcessDefinitionsExample()
{
    using var client = CamundaClient.Create();

    var result = await client.SearchProcessDefinitionsAsync(
        new ProcessDefinitionSearchQuery());

    foreach (var pd in result.Items)
    {
        Console.WriteLine($"Process definition: {pd.Name}");
    }
}
```

#### SuspendProcessDefinitionsAsync(ProcessDefinitionSuspensionInstruction, CancellationToken)

```csharp
public Task<ProcessDefinitionSuspensionResult> SuspendProcessDefinitionsAsync(ProcessDefinitionSuspensionInstruction body, CancellationToken ct = default)
```

Suspend process definitions

Suspends process definitions so that no new process instances can be created from them. The definition is selected either by `processDefinitionKey`, which identifies exactly one version, or by `processDefinitionId` with an optional `processDefinitionVersion` and `tenantId`. Without a version, all versions of the process definition ID are suspended. Set `includeProcessInstances` to also suspend the running process instances of the affected versions; the instances are changed by a batch operation, returned as `batchOperationKey`.

| Parameter | Type                                     | Description |
| --------- | ---------------------------------------- | ----------- |
| `body`    | `ProcessDefinitionSuspensionInstruction` |             |
| `ct`      | `CancellationToken`                      |             |

**Returns:** `Task<ProcessDefinitionSuspensionResult>`

**Example**

```csharp
public static async Task SuspendProcessDefinitionsExample(ProcessDefinitionId processDefinitionId)
{
    using var client = CamundaClient.Create();

    var result = await client.SuspendProcessDefinitionsAsync(
        new ProcessDefinitionSuspensionInstructionById
        {
            ProcessDefinitionId = processDefinitionId,
            IncludeProcessInstances = true,
        });

    foreach (var pd in result.ProcessDefinitions)
    {
        Console.WriteLine($"Version {pd.ProcessDefinitionVersion}: {pd.Outcome}");
    }

    if (result.BatchOperationKey is { } batchOperationKey)
    {
        Console.WriteLine($"Batch operation: {batchOperationKey}");
    }
}
```
