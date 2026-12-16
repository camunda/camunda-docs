---
id: data-flow
title: "Data flow"
sidebar_label: "Data flow"
description: "Understand how data moves through Camunda 8.10+ and why it matters when sizing your environment."
---

Understand how data moves through Camunda 8.10+ and why it matters when sizing your environment.

## About

Camunda 8.8 introduced a consolidated [Orchestration Cluster](/components/orchestration-cluster.md). Camunda 8.10 introduced a consolidated design-time management and modeling component: [Camunda Hub](/components/hub/index.md).

This is an overview of Camunda 8.10+ architecture:

<!-- Source: Miro board https://miro.com/app/board/uXjVGiNnJBc=/?moveToWidget=3458764684561552016&cot=14 -->

![Camunda 8.10+ architecture overview](assets/architecture-8.10plus.jpg)

See the [reference architecture](/self-managed/reference-architecture/reference-architecture.md) for a component-topology overview.

### How Camunda stores data

Every record in Camunda passes through two distinct storage layers. Understanding the difference between them is the key to understanding sizing.

- **[Primary storage](/reference/glossary.md#primary-storage)** is the multi-Raft cluster in Camunda, with partitions as the scaling unit. Each partition has a Raft append-only log, RocksDB to store internal state, and snapshots for compaction. All writes land here first. It is durable and strongly consistent, but it is not directly queryable from outside the cluster. Each partition has exactly one leader responsible for both processing commands and exporting records.

- **[Secondary storage](/reference/glossary.md#secondary-storage)** is an external data storage where events are written, such as Elasticsearch, OpenSearch, or an RDBMS (available from 8.9). It is eventually consistent and populated asynchronously by the export pipeline. Everything Operate, Tasklist, Admin, and the REST Query API reads comes exclusively from secondary storage.

## Command processing path

A command travels from the client to primary storage and then to the engine. A response only comes back after processing.
Its processing path (command lifecycle) follows this pattern:

**Client (REST or gRPC) → Camunda API (Gateway) → Broker (Command API) → Raft partition (log) → Raft replication → Processing Engine → event on log → RocksDB state update → Client response**

This path is highlighted green in the following diagram:

<!-- Source: Miro board https://miro.com/app/board/uXjVGiNnJBc=/?moveToWidget=3458764684814573543&cot=14 -->

![Camunda 8.10+ architecture overview - Data Flow Command processing path](assets/architecture-8.10plus-data-flow-command.jpg)

Client responses are not sent until the command is fully processed by the engine. The engine can only process a command once it has been committed to the log (as part of the Raft consensus protocol). Commands are read sequentially per partition, only one command per partition is processed at a time, and only the Raft partition leader runs the engine.

This means command response latency is bounded below by Raft commit time, engine processing time, and processing queue length. In a healthy and stable cluster, this typically results in sub-second response latency for simple commands.

Raft commit time depends on disk performance: the leader and enough followers to reach quorum must flush each appended batch to disk before the engine can process the command. Primary storage therefore needs low-latency SSDs with enough sustained IOPS per broker, otherwise throughput drops and latency rises. See [Disk IOPS](sizing-self-managed.md#disk-iops) for the recommended value.

If the engine cannot process commands fast enough, for example, because disk I/O is saturated, network latency is high, or the backlog is large, the Command API applies backpressure to the client.

See [internal processing](../../zeebe/technical-concepts/internal-processing.md) for more details.

## Job activation path

A [job](/reference/glossary.md#job) is a unit of work, such as a service task, that a [job worker](/components/concepts/job-workers.md) activates, runs, and completes. Job workers get jobs either by polling the gateway or through a stream the gateway keeps open. Polling costs broker work for every request, even when no job is available. Streaming pushes jobs to workers as they become available.

### Polling path

The cost of polling depends on whether jobs are available.

#### Jobs are available

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 60, "rankSpacing": 160}}}%%
flowchart LR
    W["Polling worker"] -- "ActivateJobs" --> G["Gateway"]
    G -- "JOB_BATCH ACTIVATE" --> P["Partition with jobs"]
    P -. "activated jobs" .-> G
    G -. "jobs in the response" .-> W
```

The gateway asks the partitions in turn until it has activated enough jobs, then returns them in the response right away. The worker doesn't wait for the long-polling timeout, so its request rate follows how fast it takes jobs.

#### No jobs are available

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 60, "rankSpacing": 160}}}%%
flowchart LR
    W["Polling workers<br/>(including idle ones)"] -- "ActivateJobs,<br/>about one per worker<br/>per long-polling timeout" --> G["Gateway"]
    G -- "JOB_BATCH ACTIVATE,<br/>finds no jobs" --> P1["Partition 1"]
    G -- "JOB_BATCH ACTIVATE,<br/>finds no jobs" --> P2["Partition 2"]
    G -- "JOB_BATCH ACTIVATE,<br/>finds no jobs" --> P3["Partition 3"]
```

Each `ActivateJobs` request becomes one `JOB_BATCH ACTIVATE` command per partition, and each command writes a command record and an event record. The gateway then keeps the request open until the long-polling timeout, and the worker sends the next one. This cost grows with the number of polling workers and partitions, and shrinks with a longer long-polling timeout. However, the gateway also re-probes the partitions for each waiting job type at most once per probe interval, which is 10 seconds by default.

### Streaming path

With job streaming, you can avoid the overhead of polling: workers open a stream, and the gateway pushes jobs to them as they become available:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 60, "rankSpacing": 160}}}%%
flowchart LR
    S["Streaming workers"] -- "open stream" --> G["Gateway"]
    S -- "backfill poll,<br/>Java client backs off up to about 1 minute<br/>while no jobs return" --> G
    G -. "register stream" .-> P["Partitions"]
    P -. "job pushed" .-> G
    G -. "job pushed" .-> S
    G -- "JOB_BATCH ACTIVATE<br/>per partition,<br/>backfill only" --> P
```

The gateway registers each stream once on every broker. When a job becomes available, its partition pushes the job through the gateway to a worker immediately.

Streaming workers still poll to backfill any jobs a stream can't push. While these polls return no jobs, the Java client backs off, so streaming workers send few activation requests.

For details, see [idle workers and cost](/components/concepts/job-workers.md#understand-the-cost-of-idle-job-workers) and [job streaming](/components/concepts/job-workers.md#job-streaming). For measurements, see [idle job workers and job polling load](https://camunda.github.io/zeebe-chaos/2026/11/19/Idle-workers-and-job-polling-load).

## Export pipeline

After the engine processes a command, it confirms its state change with an event on the log. Exporters asynchronously read such events from the log (only committed events) and write them to secondary storage in _batches_.

This pipeline is highlighted blue in the following diagram:

<!-- Source: Miro board https://miro.com/app/board/uXjVGiNnJBc=/?moveToWidget=3458764684816064256&cot=14 -->

![Camunda 8.10+ architecture overview - Data Flow Export pipeline](assets/architecture-8.10plus-data-flow-export-path.jpg)

**The exporters run on the same leader as the engine.** They are partition-bounded and cannot scale independently of partition count.

There are three built-in exporters involved:

| Exporter                                                                                                                                                                                                                                          | Storage and purpose                                                                                             |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------- |
| [Camunda Exporter](../../../self-managed/components/orchestration-cluster/zeebe/exporters/camunda-exporter.md)                                                                                                                                    | Aggregates and writes enriched data to secondary storage (ES/OS) for Operate, Tasklist, and the REST Query API. |
| [RDBMS Exporter](../../../self-managed/components/orchestration-cluster/zeebe/exporters/rdbms-exporter.md)                                                                                                                                        | Aggregates and writes enriched data to secondary storage (RDBMS) for Operate, Tasklist, and the REST Query API. |
| [Elasticsearch Exporter](../../../self-managed/components/orchestration-cluster/zeebe/exporters/elasticsearch-exporter.md) / [OpenSearch Exporter](../../../self-managed/components/orchestration-cluster/zeebe/exporters/opensearch-exporter.md) | Writes raw engine events into specific Elasticsearch/OpenSearch indices, consumed by Optimize.                  |

- The Camunda Exporter and RDBMS Exporter are mutually exclusive, only one can be enabled at a time.
- The Elasticsearch/OpenSearch exporter is independent and can be enabled alongside either of the other two.

:::note
Read events are applied to the registered exporters one by one, in the same order as they appear on the log. Each event is applied to ALL exporters before the next event is processed.
:::

The exporters track their position in the Exporter state (backed by RocksDB). If the exporting backlog grows over a certain threshold, Camunda reduces the record write rate via a corresponding [flow control](/self-managed/operational-guides/configure-flow-control/configure-flow-control.md) mechanics to keep the exporting backlog manageable. In extreme cases, client commands are rejected via the standard backpressure mechanism.

Exporter behavior and performance is important for the system, because:

- If an exporter falls behind, it holds up all exporters for that partition.
- Slow secondary storage directly reduces process execution throughput.
- A custom exporter runs in the same export step as the built-in exporters. A custom exporter with a slow `export()` method delays exporters that write to secondary storage, such as the Camunda Exporter. As a result, data becomes available later in Operate, Tasklist, and the REST Query API.
- When flow-control throttling is enabled, a slow custom exporter also reduces the partition’s write rate. See [performance impact](/self-managed/concepts/exporters.md#performance-impact).

## Query path

Operate, Tasklist, and the REST Query API (`GET /v2/...`) read exclusively from the configured secondary storage. They never read directly from the engine.

This path is highlighted red in the following diagram:

<!-- Source: Miro board https://miro.com/app/board/uXjVGiNnJBc=/?moveToWidget=3458764684816430552&cot=14 -->

![Camunda 8.10+ architecture overview - Data Flow Query path](assets/architecture-8.10plus-data-flow-query.jpg)

Query results depend on the performance of both the primary (processing path) and secondary storage (exporting pipeline). They are **eventually consistent**: there is always some lag between a command completing in the engine and the result being visible in search results or the UI. This is measured as the **data availability latency**.

Data availability latency is bounded below by export pipeline lag; if the exporter is behind, data availability is behind. This can be caused by a slow or overloaded secondary storage.

## Optimize data flow

Optimize sits on top of the export pipeline as a second-tier consumer.

This is highlighted purple in the following diagram:

<!-- Source: Miro board https://miro.com/app/board/uXjVGiNnJBc=/?moveToWidget=3458764684816569431&cot=14 -->

![Camunda 8.10+ architecture overview - Data Flow Optimize](assets/architecture-8.10plus-data-flow-optimize.jpg)

1. The Elasticsearch/OpenSearch exporter writes raw engine events into per-partition Elasticsearch/OpenSearch indices.
2. Optimize's **importer** reads from those indices and transforms the data into its own analytics indices.
3. Optimize writes the analytics indices **back into the same or another Elasticsearch/OpenSearch cluster**.

This means Optimize has an additional hop in the data flow compared to Operate and Tasklist, and it writes to secondary storage twice: once for the raw events and once for the analytics indices. As a result, data availability latency for Optimize is higher than for Operate and Tasklist, and the overall write load on Elasticsearch/OpenSearch is significantly higher when Optimize is enabled.

Optimize's indices store variables differently from the raw export. Each variable is stored in its owning process instance document, and its value is indexed in several forms simultaneously. This allows Optimize's variable filters and reports to support the following query types without requiring separate reindexing:

- An exact-match form.
- A case-insensitive form.
- A substring-searchable form.
- A best-effort date form.
- Best-effort numeric forms for long and double values.

As a result, Optimize's storage cost per variable is significantly higher than the cost of the raw exported record. The storage cost increases further for high-cardinality string variables because the substring-searchable form scales with the number of distinct values:

- Variables with a small number of repeated values, such as a status field, compress efficiently.
- Variables with a different value for almost every process instance, such as a customer or order ID, compress poorly.

See [Impact of Optimize](./sizing-your-environment.md#impact-of-optimize) for measured examples, including how object variable flattening compounds this by multiplying variable count rather than variable value size.

:::note
This is exactly why the architecture was changed in 8.8: the Camunda Exporter now aggregates the data for Operate and Tasklist, which previously both used an Exporter-Importer architecture similar to Optimize. See this [blog post](https://camunda.com/blog/2025/02/one-exporter-to-rule-them-all-exploring-camunda-exporter/) for more details.
:::

See the [sizing guide](./sizing-your-environment.md#impact-of-optimize) for details on the impact of running Optimize and how to reduce it.

:::note
Optimize is not supported with RDBMS backends. If Optimize is required, a separate Elasticsearch/OpenSearch instance must be present even if the core platform uses RDBMS.
:::

## Performance and sizing factors

The paths above map directly to the factors to consider when [sizing your environment](sizing-your-environment.md):

- **Partition count** bounds both command path throughput and export pipeline parallelism. More partitions means more parallel processing and exporting, up to the available hardware.

- **Elasticsearch/OpenSearch resources** is the most common cause of operational delay and degradation. Monitor and scale storage before hitting performance bottlenecks.

- **Optimize** significantly increases secondary storage write load. Size Elasticsearch/OpenSearch accordingly, or use a dedicated Elasticsearch/OpenSearch instance, if Optimize is enabled.

For hardware recommendations based on these factors, see [size your environment](sizing-your-environment.md).
