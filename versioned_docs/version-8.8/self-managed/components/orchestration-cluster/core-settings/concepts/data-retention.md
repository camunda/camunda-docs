---
id: data-retention
title: Data retention
description: "Overview of how the Orchestration Cluster stores and archives data in Elasticsearch or OpenSearch."
---

The Orchestration Cluster centrally manages data retention for all data using unified storage and policy configuration.

All cluster data, including deployed process definitions, process instance state, user operations, and technical metadata, is written to secondary storage in Elasticsearch or OpenSearch. The data representing process instance state becomes immutable after the process instance is finished, and it becomes eligible for archiving.

During data archive, data is moved to a dated index (e.g., `operate-variable_2020-01-01`), with the suffix representing the completion date of the associated process or operation.

:::note
All data present in the Database (from both **main** and **dated** indices) is visible from the UI.
:::

## Archive period

The time between a process instance finishing and being moved to a dated index can be configured using the [waitPeriodBeforeArchiving](/self-managed/components/orchestration-cluster/zeebe/exporters/camunda-exporter.md#configurations) parameter. Refer to that configuration for the current default value.

## Archive by ID

Archiving by ID moves the documents in small batches, not all at once. It uses fewer resources, which improves stability. The data moves to the same dated indices (for example, `operate-variable_2020-01-01`).

:::warning
On 8.8.23 to 8.8.28, do not enable archiving by ID when the Operate and Tasklist indices have more than one shard. These patches do not delete all archived documents from the main indices ([camunda/camunda#55357](https://github.com/camunda/camunda/issues/55357)). 8.8.29 fixes this.
:::

Archiving by ID and the `rolloverBatchSize` default depend on the 8.8 patch:

| Patch              | Archiving by ID                                                                       | `rolloverBatchSize` default |
| ------------------ | ------------------------------------------------------------------------------------- | --------------------------- |
| 8.8.22 and earlier | Not available                                                                         | 100                         |
| 8.8.23 to 8.8.28   | Off by default (`archiveByIdEnabled: false`). Do not enable with more than one shard. | 100                         |
| 8.8.29 to 8.8.42   | On by default (`archiveByIdEnabled: true`)                                            | 500, or 100 when off        |
| 8.8.43 and later   | Always on. The exporter ignores `archiveByIdEnabled`.                                 | 500                         |

`rolloverBatchSize` sets the number of process instances in each archiver run. `reindexBatchSize` sets the number of documents in each batch. When archiving by ID is on, set `rolloverBatchSize` to 500 or higher.

The Helm chart sets `rolloverBatchSize` to 100. On 8.8.29 and later, set `orchestration.history.rolloverBatchSize` to 500 or higher.

See [history archiving settings](/self-managed/components/orchestration-cluster/zeebe/exporters/camunda-exporter.md?configuration=history#options) for all options.

## Data cleanup

The amount of stored data can grow significantly over time. Therefore, we recommend implementing a data cleanup strategy.
Dated indices, which contain only finished process instances, may be safely removed from Elasticsearch/OpenSearch.

In the Orchestration Cluster, strategies for the deletion of archived data can be defined via the [retention configuration](/self-managed/components/orchestration-cluster/zeebe/exporters/camunda-exporter.md?configuration=retention#options).
