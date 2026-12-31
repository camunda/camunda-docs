---
id: configure-audit-log
title: Configure the audit log
sidebar_label: Configure the audit log
description: Configure the audit log in Camunda 8 Self-Managed.
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Configure the [audit log](/reference/glossary.md#audit-log) in Camunda 8 Self-Managed.

## Configure recorded operations

The audit log is an important feature with which you can meet regulatory requirements and maintain operational integrity by accessing a record of operations. These records include who performed the operations, when, and on which entities.

The audit log is enabled by default. To limit storage costs, it records only user operations unless you also enable recording for [clients](../../../components/zeebe/technical-concepts/architecture.md#clients), the engine, or unknown actors.

To change the default behavior in Camunda 8 Self-Managed, such as to disable the audit log or configure recorded operations, you must configure your deployment:

<Tabs groupId="configType" defaultValue="application.yaml">
<TabItem value="application.yaml" label="Application properties">

```yaml
camunda:
  data:
    audit-log:
      enabled: true
      variable-history-enabled: true
      user:
        categories: [DEPLOYED_RESOURCES, USER_TASKS, ADMIN] # User operations are recorded by default
      client:
        categories: [DEPLOYED_RESOURCES, USER_TASKS, ADMIN] # You must opt in to client operations
      engine:
        categories: [DEPLOYED_RESOURCES] # You must opt in to engine variable changes
```

</TabItem>
<TabItem value="env" label="Environment variables">

```bash
CAMUNDA_DATA_AUDITLOG_ENABLED=true
CAMUNDA_DATA_AUDITLOG_VARIABLEHISTORYENABLED=true

# User operations are recorded by default
CAMUNDA_DATA_AUDITLOG_USER_CATEGORIES_0=DEPLOYED_RESOURCES
CAMUNDA_DATA_AUDITLOG_USER_CATEGORIES_1=USER_TASKS
CAMUNDA_DATA_AUDITLOG_USER_CATEGORIES_2=ADMIN

# You must opt in to client operations
CAMUNDA_DATA_AUDITLOG_CLIENT_CATEGORIES_0=DEPLOYED_RESOURCES
CAMUNDA_DATA_AUDITLOG_CLIENT_CATEGORIES_1=USER_TASKS
CAMUNDA_DATA_AUDITLOG_CLIENT_CATEGORIES_2=ADMIN

# You must opt in to engine variable changes
CAMUNDA_DATA_AUDITLOG_ENGINE_CATEGORIES_0=DEPLOYED_RESOURCES
```

</TabItem>
<TabItem value="helm" label="Helm">

```yaml
orchestration:
  extraConfiguration:
    - file: additional-spring-properties.yaml
      content: |
        camunda:
          data:
            audit-log:
              enabled: true
              variable-history-enabled: true
              user:
                categories: [DEPLOYED_RESOURCES, USER_TASKS, ADMIN] # User operations are recorded by default
              client:
                categories: [DEPLOYED_RESOURCES, USER_TASKS, ADMIN] # You must opt in to client operations
              engine:
                categories: [DEPLOYED_RESOURCES] # You must opt in to engine variable changes
```

</TabItem>
</Tabs>

See [all configuration options](../../components/orchestration-cluster/core-settings/configuration/properties.md#camundadataaudit-log) to learn more.

Restart the Orchestration Cluster after changing the audit log configuration. The new configuration also applies to process instances that are already running.

If you disable the audit log, new operations are no longer recorded. Changing this setting doesn't cause the existing audit log data to be immediately purged. Instead, it will be cleaned up according to the secondary storage retention settings. Until the data is cleaned up, you can continue to access the data in [Operate](../../../components/operate/userguide/audit-operations.md), [Tasklist](../../../components/tasklist/userguide/audit-task-history.md), [Admin](../../../components/admin/audit-operations.md), and the [Search API](/apis-tools/orchestration-cluster-api-rest/specifications/search-audit-logs.api.mdx).

## Configure variable history

See [variable history](/components/audit-log/overview/variable-history.md) for how to interpret a recorded change and when the actor can be missing or misleading.

In Camunda 8.11 Self-Managed, variable history is on by default. With the default audit log settings, Camunda records variable changes and their values when a user sets a variable directly, starts or modifies a process instance with variables, or completes a user task with variables.

To include changes made by job workers that authenticate as clients, enable client recording. Examples include completing or failing jobs, throwing errors, and completing task listener jobs with variables. To include changes made by the engine, such as output mappings, enable engine recording. Recording more changes increases storage usage.

In current 8.11 development builds, you can [search variable history](/apis-tools/orchestration-cluster-api-rest/specifications/search-variable-history.api.mdx) on Elasticsearch and OpenSearch, which store it in a `variable-history` index. Relational databases write entries to the `VARIABLE_HISTORY` table, but the API doesn't yet support reading them.

Variable changes belong to the `DEPLOYED_RESOURCES` category, which also includes other entity types. For example, to record client and engine variable changes without other entities in that category for those actors, configure:

```yaml
camunda:
  data:
    audit-log:
      client:
        categories: [DEPLOYED_RESOURCES]
        excludes: [BATCH, DECISION, INCIDENT, JOB, PROCESS_INSTANCE, RESOURCE]
      engine:
        categories: [DEPLOYED_RESOURCES]
        excludes: [BATCH, DECISION, INCIDENT, JOB, PROCESS_INSTANCE, RESOURCE]
```

These filters also apply to audit log entries for the selected actors. They don't change which user operations Camunda records. To record changes without a known actor, include `DEPLOYED_RESOURCES` in `unknown.categories`. This doesn't enable recording for anonymous requests: Camunda doesn't record them when authentication is disabled.

To stop recording history without losing variable audit log entries, set `camunda.data.audit-log.variable-history-enabled` to `false` (environment variable: `CAMUNDA_DATA_AUDITLOG_VARIABLEHISTORYENABLED=false`) and restart the Orchestration Cluster. The corresponding exporter setting is `variableHistoryEnabled`. By contrast, adding `VARIABLE` to an actor's `excludes` stops both history and variable audit log entries for that actor.

Disabling recording doesn't delete existing history. It follows the retention of the root process instance under the cluster's secondary storage retention policy. If you resume recording, changes made during the gap aren't backfilled, including for instances that were already running.

### Authentication and recorded actors

With Basic authentication and a protected API, workers and Connectors authenticate as users. Their variable changes, including values, are therefore recorded by default and cannot be excluded separately from other user changes. This can increase storage usage.

This affects the default protected API configuration for Helm and manual installations. It doesn't apply to SaaS, which uses OpenID Connect (OIDC), or to the default unprotected APIs in Camunda 8 Run and Docker Compose.

For production, Camunda recommends [OIDC authentication](../authentication/authentication-to-orchestration-cluster.md#oidc). Use client credentials for workers and Connectors, and configure the [client identification claim](../../deployment/helm/configure/authentication-and-authorization/jwt-token-claims.md#tell-a-user-token-from-a-client-token) so Camunda recognizes their tokens as clients. Without that claim, their changes can still be recorded as user changes.

## Configure secondary storage retention

With Camunda 8 Self-Managed, you control the [secondary storage retention policy](../../components/orchestration-cluster/core-settings/configuration/properties.md#data---secondary-storage), which applies to audit log records:

<Tabs groupId="configType" defaultValue="application.yaml">
<TabItem value="application.yaml" label="Application properties">

```yaml
camunda:
  data:
    secondary-storage:
      retention:
        enabled: true
        minimum-age: 30d
```

</TabItem>
<TabItem value="env" label="Environment variables">

```bash
CAMUNDA_DATA_SECONDARYSTORAGE_RETENTION_ENABLED=true
CAMUNDA_DATA_SECONDARYSTORAGE_RETENTION_MINIMUMAGE=30d
```

</TabItem>
<TabItem value="helm" label="Helm">

```yaml
orchestration:
  extraConfiguration:
    - file: retention.yaml
      content: |
        camunda:
          data:
            secondary-storage:
              retention:
                enabled: true
                minimum-age: 30d
```

See [Configure data retention](../../deployment/helm/configure/data-retention.md) for more information about the Helm configuration.

</TabItem>
</Tabs>
