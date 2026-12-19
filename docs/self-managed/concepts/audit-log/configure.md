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

The audit log is enabled by default, and the storage it requires may result in increased costs. To mitigate these resource costs, only user operations are tracked by default, not [client](../../../components/zeebe/technical-concepts/architecture.md#clients) or unknown actor operations.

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

Variable history records variable changes and their values according to the audit log actor configuration. With the default configuration, user changes are recorded without additional configuration. Client and engine changes are opt-in, as shown in the examples above. Recording more changes increases storage and resource usage.

In current 8.11 development builds, Elasticsearch and OpenSearch store variable history in a `variable-history` index. You can [search variable history](/apis-tools/orchestration-cluster-api-rest/specifications/search-variable-history.api.mdx) through the API. Relational databases also record history, but reading it is not yet supported.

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

The client settings also affect client audit log entries. These settings don't change the default recording of user operations. The `unknown` actor section is also opt-in: you can configure `unknown.categories` to include `DEPLOYED_RESOURCES` to record changes without a known actor. Anonymous requests are not recorded, even if `unknown` is enabled.

To stop recording variable history while keeping audit log entries, set `camunda.data.audit-log.variable-history-enabled` to `false`, or set `CAMUNDA_DATA_AUDITLOG_VARIABLEHISTORYENABLED=false`. By contrast, adding `VARIABLE` to an actor's `excludes` also excludes that actor's variable entries from the audit log. A period with recording disabled or an actor type excluded can leave gaps in the history of running instances.

Variable history follows the retention of the root process instance under the cluster's secondary storage retention policy.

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
