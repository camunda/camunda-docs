---
id: sizing-self-managed
title: Self-Managed resource planning
description: "Provision Camunda 8 on your Self-Managed cluster with Kubernetes and Helm using these baseline configurations, then adjust sizing based on your workload."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

Provisioning Camunda 8 on your Self-Managed cluster depends on several factors. Use [Kubernetes with Helm](/self-managed/deployment/helm/index.md) to deploy and manage your Self-Managed cluster.

Use the configurations and guidance below as a baseline, then adjust based on your workload. For background on the factors that drive provisioning requirements, see [Size your environment](sizing-your-environment.md).

## Camunda 8.8+ resource consumption

Camunda 8.8 introduced a streamlined architecture that consolidates the broker, gateway, Operate, Tasklist, and Identity into a single application, the [Orchestration Cluster](/components/orchestration-cluster.md). This changes how you think about resource consumption compared to older versions.

If you are upgrading from a pre-8.8 version, expect different resource profiles:

- The Orchestration Cluster requires **more CPU per broker** compared to 8.7 (approximately 75% more CPU, for example, 2 to 3.5 cores, to maintain equivalent throughput).
- Throughput at the default 2 CPU cores drops ~35% compared to 8.7.x.
- With properly aligned resources (3.5 CPU cores), 8.8.x achieves similar throughput to 8.7.x with **significantly lower latency** (approximately a 2x improvement).
- The streamlined architecture reduces operational complexity (fewer pods to manage) but consolidates resource consumption into fewer, larger pods.

All components are clustered to provide high-availability, fault-tolerance, and resilience.

The Orchestration Cluster scales horizontally by adding more nodes (pods). This is limited by the [number of partitions](/components/zeebe/technical-concepts/partitions.md) configured for a cluster, as the work within one partition cannot be parallelized by design. Hence, you need to define enough partitions to utilize your hardware. The [number of partitions can be scaled up](/self-managed/components/orchestration-cluster/zeebe/operations/cluster-scaling.md) after the cluster is initially provisioned, but not yet scaled down.

Camunda 8 runs on Kubernetes. Every component runs as a pod with assigned resources. These resources can be scaled vertically (assigned more or fewer resources dynamically) within certain limits. Vertical scaling does not always increase throughput, since the components depend on each other.

:::note
Camunda licensing does not depend on the provisioned hardware resources, making it easy to size according to your needs.
:::

## Baseline performance

With this [baseline resource configuration](#baseline-resource-configuration), you can expect the following **sustained** performance. This is a reliability target that the configuration has consistently demonstrated it can maintain, not the hardware’s absolute limit.

For the maximum throughput this configuration can achieve under stress using a much simpler process, see the `max`/stress variant in [How we test](#how-we-test).

| Metric                                          | Value                                          |
| ----------------------------------------------- | ---------------------------------------------- |
| Completed process instances per second          | 51 (includes root and child process instances) |
| Completed flow node instances (FNIs) per second | 560                                            |
| Completed tasks per second                      | 100                                            |
| Data availability (query API latency)           | < 5 seconds                                    |

:::important
These numbers reflect Camunda 8.10, measured using Camunda's [load test application](https://github.com/camunda/camunda/tree/stable/8.10/load-tests/load-tester) with a [realistic reference process](https://github.com/camunda/camunda/blob/stable/8.10/load-tests/load-tester/src/main/resources/bpmn/realistic/bankCustomerComplaintDisputeHandling.bpmn) and [realistic payload](https://github.com/camunda/camunda/blob/stable/8.10/load-tests/load-tester/src/main/resources/bpmn/realistic/realisticPayload.json) (~11 KB). For details on the testing methodology, see the [reliability testing documentation](https://github.com/camunda/camunda/blob/stable/8.10/docs/testing/reliability-testing.md).
:::

The realistic reference process starts one root process instance, which spawns 50 sub-process instances via call activities. It covers a wide variety of BPMN elements, including call activities, multi-instance, sub-processes, and DMN. The process is based on the [Credit Card Fraud Dispute Handling](https://marketplace.camunda.com/en-US/apps/449510/credit-card-fraud-dispute-handling) blueprint from the Camunda Marketplace.

## How we test

Camunda runs these load tests as part of its **reliability testing** practices. The goal is to detect performance regressions, memory leaks, and configuration issues before they affect customers, and to confirm that the system performs within its expected bounds over extended periods of continuous operation—not to produce a one-off benchmark for this page.

The numbers presented here reflect a configuration that Camunda has repeatedly demonstrated can sustain this load reliably.

These tests run on a dedicated Kubernetes cluster, using the same [load-tester](https://github.com/camunda/camunda/tree/stable/8.10/load-tests/load-tester) application and [Helm-based setup](https://github.com/camunda/camunda/blob/stable/8.10/load-tests/README.md) used to validate every release before it ships. Reliability testing focuses on two test types, run against `main` and every supported `stable/*` branch:

| Test type                                                                                                                    | Process model                                                            |                          PI/s target | FNI/s target | Purpose                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | -----------------------------------: | -----------: | ------------------------------------------------------------------------------------- |
| **[Weekly (endurance)](https://github.com/camunda/camunda/blob/main/load-tests/README.md#weekly-load-tests-endurance-test)** | Credit card fraud dispute process (call activities, multi-instance, DMN) | 1 root PIs (50 sub PIs)<sup>\*</sup> |          560 | Validates sustained reliability over four weeks (used for the numbers on this page)   |
| [Daily (stress)](https://github.com/camunda/camunda/blob/main/load-tests/README.md#daily-load-tests-stress-test)             | Single service task                                                      |                                  300 |          900 | Puts the system under stress and finds the throughput ceiling in a bounded 3-hour run |

<sup>\*</sup> One root process instance per second fans out into 50 sub-process instances via call activities, so completed PI/s includes both.

The endurance run supports the numbers on this page:

- A new instance is created every Monday for each variant and runs for four weeks.
- A configuration is considered validated only after sustaining a continuous, production-like load—not merely a short burst.
- The stress run answers a different question: how far can the system be pushed? Its ceiling of 300 PI/s is not a target for capacity planning.

See [reliability testing](https://github.com/camunda/camunda/blob/stable/8.10/docs/testing/reliability-testing.md) for the full test-type taxonomy and [load test metrics](https://github.com/camunda/camunda/blob/stable/8.10/load-tests/docs/metrics.md) for how a run is judged healthy.

## Baseline resource configuration

<Tabs groupId="secondary-storage" defaultValue="elasticsearch" values={
[
{ label: 'Elasticsearch / OpenSearch', value: 'elasticsearch', },
{ label: 'RDBMS (PostgreSQL)', value: 'rdbms', },
]}>

<TabItem value="elasticsearch">

The following table lists the Helm values for Elasticsearch or OpenSearch with Optimize. Optimize is the main driver of Elasticsearch and OpenSearch sizing in this configuration because its importer reads from and writes to the secondary storage indices in addition to the primary export traffic. See [impact of Optimize](sizing-your-environment.md#impact-of-optimize) for a breakdown of the resource requirements.

These are the exact Helm values that Camunda uses in its continuous realistic-load tests with Optimize enabled (see [how we test](#how-we-test)). The values are sourced from [`camunda-platform-values-defaults.yaml`](https://github.com/camunda/camunda/blob/main/load-tests/setup/stable-810/values/camunda-platform-values-defaults.yaml) for the Orchestration Cluster and [`load-test-setup/values.yaml`](https://github.com/camunda/camunda/blob/main/load-tests/setup/charts/load-test-setup/values.yaml) for Elasticsearch and OpenSearch, which use identical resources.

| Component                      |                     | Request | Limit |
| ------------------------------ | ------------------- | ------: | ----: |
| **Orchestration Cluster**      |                     |         |       |
| Brokers                        | 3                   |         |       |
| Partitions                     | 3                   |         |       |
| Replication factor             | 3                   |         |       |
|                                | vCPU \[cores\]      |       4 |     4 |
|                                | Memory \[GB\]       |       4 |     4 |
|                                | Disk \[GB\]         |         |    64 |
|                                | Disk IOPS           |         | 4,000 |
| **Connectors**                 |                     |         |       |
| #                              | 1                   |         |       |
|                                | vCPU \[cores\]      |     0.2 |   0.2 |
|                                | Memory limit \[GB\] |   0.512 |     1 |
| **Identity**                   |                     |         |       |
| #                              | 1                   |         |       |
|                                | vCPU \[cores\]      |     0.6 |     2 |
|                                | Memory limit \[GB\] |     0.4 |     2 |
| **Keycloak**                   |                     |         |       |
| #                              | 1                   |         |       |
|                                | vCPU \[cores\]      |       1 |     2 |
|                                | Memory limit \[GB\] |       1 |     2 |
| **Optimize**                   |                     |         |       |
| #                              | 1                   |         |       |
|                                | vCPU \[cores\]      |     0.6 |     2 |
|                                | Memory limit \[GB\] |       1 |     2 |
| **Elasticsearch / OpenSearch** |                     |         |       |
| #statefulset                   | 3                   |         |       |
|                                | vCPU \[cores\]      |       7 |     7 |
|                                | Memory limit \[GB\] |       8 |     8 |
|                                | Disk request \[GB\] |         |   256 |

:::note
If you don't use Optimize, omit the Optimize row above and size the secondary storage accordingly. Enabling Optimize roughly triples or quadruples Elasticsearch CPU and disk usage under a realistic workload. OpenSearch is expected to see a similar impact, but it hasn't been measured separately. See [impact of Optimize](sizing-your-environment.md#impact-of-optimize) for the full breakdown. Use this ratio as a starting point for sizing a smaller Elasticsearch deployment, review the available [Elasticsearch scaling](#elasticsearch-scaling) options, and validate any reduced configuration with [your own benchmarks](sizing-benchmarks.md).
:::

</TabItem>

<TabItem value="rdbms">

RDBMS (PostgreSQL) is available from Camunda 8.9. See [secondary storage considerations](#secondary-storage-considerations) for how its scaling and write throughput compare to Elasticsearch/OpenSearch.

Optimize does not support RDBMS as a data source, so running Optimize alongside RDBMS requires a separate Elasticsearch or OpenSearch cluster. The following configuration contains the exact Helm values that Camunda uses in its continuous realistic-load tests against PostgreSQL, including Optimize (see [how we test](#how-we-test)). The values are sourced from [`camunda-platform-values-defaults.yaml`](https://github.com/camunda/camunda/blob/main/load-tests/setup/stable-810/values/camunda-platform-values-defaults.yaml) for the Orchestration Cluster and [`load-test-setup/values.yaml`](https://github.com/camunda/camunda/blob/main/load-tests/setup/charts/load-test-setup/values.yaml) for PostgreSQL and Elasticsearch. If you don't use Optimize, omit the Optimize and Elasticsearch rows entirely.

| Component                    |                     | Request | Limit |
| ---------------------------- | ------------------- | ------: | ----: |
| **Orchestration Cluster**    |                     |         |       |
| Brokers                      | 3                   |         |       |
| Partitions                   | 3                   |         |       |
| Replication factor           | 3                   |         |       |
|                              | vCPU \[cores\]      |       4 |     4 |
|                              | Memory \[GB\]       |       4 |     4 |
|                              | Disk \[GB\]         |         |    64 |
|                              | Disk IOPS           |         | 4,000 |
| **Connectors**               |                     |         |       |
| #                            | 1                   |         |       |
|                              | vCPU \[cores\]      |     0.2 |   0.2 |
|                              | Memory limit \[GB\] |   0.512 |     1 |
| **Identity**                 |                     |         |       |
| #                            | 1                   |         |       |
|                              | vCPU \[cores\]      |     0.6 |     2 |
|                              | Memory limit \[GB\] |     0.4 |     2 |
| **Keycloak**                 |                     |         |       |
| #                            | 1                   |         |       |
|                              | vCPU \[cores\]      |       1 |     2 |
|                              | Memory limit \[GB\] |       1 |     2 |
| **PostgreSQL**               |                     |         |       |
|                              | vCPU \[cores\]      |       3 |     3 |
|                              | Memory limit \[GB\] |       8 |    12 |
|                              | Disk request \[GB\] |         |   256 |
| **Optimize**                 |                     |         |       |
| #                            | 1                   |         |       |
|                              | vCPU \[cores\]      |     0.6 |     2 |
|                              | Memory limit \[GB\] |       1 |     2 |
| **Elasticsearch (Optimize)** |                     |         |       |
| #statefulset                 | 3                   |         |       |
|                              | vCPU \[cores\]      |       7 |     7 |
|                              | Memory limit \[GB\] |       8 |     8 |
|                              | Disk request \[GB\] |         |   256 |

:::note
In this configuration, Elasticsearch only serves Optimize because PostgreSQL handles all primary Camunda data, but its resources are not reduced for that. The Elasticsearch row above is the same sizing as the Elasticsearch-only baseline, which covers primary export traffic and Optimize. A smaller Elasticsearch instance may be sufficient, but we haven't tested this. Treat the row above as a safe but untested starting point if you need Optimize with an RDBMS, and validate any reduction with [your own benchmarks](sizing-benchmarks.md).
:::

</TabItem>

</Tabs>

Identity and Keycloak, including Keycloak's bundled PostgreSQL database, which is not itemized here, are included in each table above because our test harness always authenticates through OIDC. Most Self-Managed deployments connect Identity to an external identity provider instead, in which case you can omit these rows entirely. If you deploy Identity and Keycloak together, the rows above show the load-test configuration for them.

In our sizing, retention is set to one day for the Camunda Exporter and three days for the legacy exporter, where applicable. This gives the Optimize importer enough time to catch up before the data is removed. See [Elasticsearch scaling](#elasticsearch-scaling) for information about how retention affects disk sizing. The daily metrics above assume that the load is distributed evenly over 24 hours.

## Primary storage

Primary storage must use low-latency **SSDs**, as HDD-backed volumes are not supported. Disk **latency**, rather than throughput, is the critical metric. Cloud providers often report similar throughput figures for HDD and SSD volumes, but the difference in latency is what matters for Camunda. In testing, HDD-backed primary storage reduced throughput by approximately 50% compared with SSDs, increased commit latency, and triggered additional Raft snapshot replication between brokers.

See [Command processing path](data-flow.md#command-processing-path) for the architectural context on why disk latency sits on the critical path, the [reference architecture minimum cluster requirements](/self-managed/reference-architecture/kubernetes.md#minimum-cluster-requirements) for concrete per-platform disk recommendations, and the [slow disk chaos day experiment](https://camunda.github.io/zeebe-chaos/2026/06/19/Using-slow-disk-with-Camunda) for the detailed findings.

### Disk IOPS

Camunda is IOPS-heavy: every broker flushes the log to disk as part of Raft commits, so each broker's volume needs enough sustained IOPS, in addition to the latency requirements in [supported environments](/reference/supported-environments.md#performance). The IOPS a broker needs depends on your workload and scales with the number of partitions it hosts. A cluster with a low load and few partitions can run with far fewer IOPS.

- **Recommended:** provision **4,000 sustained IOPS** per broker for production workloads comparable to the configuration in [Baseline resource configuration](#baseline-resource-configuration), where each broker hosts three partitions. This leaves headroom over what we measured in our load tests, so short bursts do not throttle the volume. Measure your own workload.
- **Disk bandwidth:** bandwidth (MiB/s) was not a limiting factor. Brokers write many small blocks, so the volume's IOPS limit is reached long before its bandwidth limit, and IOPS is the figure to size for.
- **Smaller clusters:** clusters with a lower load or fewer partitions per broker need fewer IOPS and can use smaller disks, provided the volume still sustains the IOPS your workload requires.

:::warning
Many cloud providers scale volume IOPS with disk capacity, or offer burstable volume types that rely on burst credits. A small or burstable volume can run fine until its credits are exhausted, then throttle and cause higher commit latency, backpressure, and lower throughput. Before choosing or shrinking a disk, check the **sustained** (not burst) IOPS the provider guarantees for that size, and size the volume to meet your target IOPS without relying on burst credits.
:::

Elasticsearch IOPS was not a limiting factor in our tests. See [Elasticsearch scaling](#elasticsearch-scaling) for secondary storage sizing.

### Disk space

All brokers in a partition use disk space to store:

- The event log for each partition in which they participate. By default, the event log has a minimum size of 128 MB per partition and grows in 128 MB segments. It is truncated once its data has been processed and successfully exported by all loaded exporters.
- A periodic snapshot of the running state (in-flight data) of each partition. Its size is unbounded and depends on the amount of in-flight work.

Every partition instance hosted by a broker, whether a leader or follower, also uses disk space to store a projection of the partition’s running state in RocksDB. Its size is unbounded and depends on the amount of in-flight work. See [RocksDB](#rocksdb) below to learn how leaders and followers build this state differently.

Use the following formula as a starting point for estimating the required disk space:

```
neededDiskSpace = replicatedState + localState

replicatedState = totalEventLogSize + totalSnapshotSize

totalEventLogSize = followerPartitionsPerNode * eventLogSize * reserveForPartialSystemFailure

totalSnapshotSize = partitionsPerNode * singleSnapshotSize * 2
// singleSnapshotSize * 2:
//   the last snapshot (already replicated) +
//   the next snapshot (in transit, while it is being replicated)

partitionsPerNode = leaderPartitionsPerNode + followerPartitionsPerNode

leaderPartitionsPerNode = partitionsCount / numberOfNodes
followerPartitionsPerNode = partitionsCount * replicationFactor / numberOfNodes

clusterSize = [number of broker nodes]
partitionsCount = [number of partitions]
replicationFactor = [number of replicas per partition]
reserveForPartialSystemFailure = [factor to account for partial system failure]
singleSnapshotSize = [size of a single RocksDB snapshot]
eventLogSize = [event log size for duration of snapshotPeriod]
```

- `eventLogSize` scales with the throughput of your system.
- `totalSnapshotSize` scales with the number of in-flight process instances. See [state size and
  active process instances](#state-size-and-active-process-instances) to estimate
  `singleSnapshotSize`.
- `reserveForPartialSystemFailure` is a reserve to account for partial system failure, such as loss of quorum inside the cluster or loss of connection to an external system. See [effects on disk growth](#effects-on-disk-growth) below.

The relevant configuration settings are:

```yaml
camunda:
  cluster:
    partition-count: 1
    replication-factor: 1
    size: 1
  data:
    snapshot-period: 5m
    primary-storage:
      log-stream:
        log-segment-size: 128MB
```

| Environment variable                                   | Default |
| ------------------------------------------------------ | ------- |
| `CAMUNDA_DATA_PRIMARYSTORAGE_LOGSTREAM_LOGSEGMENTSIZE` | `128MB` |
| `CAMUNDA_DATA_SNAPSHOTPERIOD`                          | `5m`    |
| `CAMUNDA_CLUSTER_PARTITIONCOUNT`                       | `1`     |
| `CAMUNDA_CLUSTER_REPLICATIONFACTOR`                    | `1`     |
| `CAMUNDA_CLUSTER_SIZE`                                 | `1`     |

Other factors are best observed in a production-like system under representative throughput.

By default, this data is stored in the following directories:

- `segments`: The append-only log, split into segments. Data can be deleted once it becomes part of a new snapshot.
- `state`: The active state (deployed processes, active process instances, and so on). Completed process instances or jobs are removed.
- `snapshot`: A state at a certain point in time.

:::caution Avoid unbounded log growth
Do not configure an exporter that does not advance its record position, such as the Debug Exporter. If you configure an exporter, monitor its availability and the health of its dependencies. An exporter that stops advancing prevents log truncation, causing data to accumulate on disk until the issue is resolved. See [effects on disk growth](#effects-on-disk-growth).
:::

#### Segment size and preallocation

Keep the default segment size of 128 MB. A larger segment does not improve throughput. Segments can only be deleted in full, so larger segments mean each partition retains more of its event log on disk on every broker that hosts it.

The cost of a larger segment depends on the preallocation strategy and the disk’s write speed, measured in bytes written per second:

- **`FILL`:** The broker writes zeros throughout the new segment and flushes it before use. The time this takes increases with segment size and is limited by disk write speed. This write burst occurs only when a segment is allocated, so it is separate from the steady-state IOPS requirements described in [Disk IOPS](#disk-iops). The broker prepares the next segment in the background, but on a slower disk the zero-fill competes with log flushes for disk bandwidth. This results in slow commits, longer tail latency, and, in tests, lower throughput. If the next segment is not ready when the current one is full, the log waits for it.
- **`POSIX_OR_FILL`:** The broker reserves the segment using `fallocate` without writing data. Allocation is fast and does not depend on segment size or disk write speed. The broker falls back to `FILL` if the file system does not support `fallocate`. The file system marks the reserved blocks as unwritten, so the first write to each block also updates file system metadata. On some file systems, this adds device writes during every flush, increasing the steady-state IOPS requirements described in [disk IOPS](#disk-iops).

`POSIX_OR_FILL` is the default. Configure the strategy using `camunda.cluster.raft.segment-preallocation-strategy` (`CAMUNDA_CLUSTER_RAFT_SEGMENTPREALLOCATIONSTRATEGY`).

Neither strategy is better in every situation. On Google Cloud persistent disks, `POSIX_OR_FILL` avoids the allocation cost of large `FILL` segments, and tests showed no latency penalty. At the default segment size, both strategies gave the same throughput. On AWS EBS `gp3` volumes with `ext4`, `POSIX_OR_FILL` increased flush, commit, and processing latency, and a switch of all brokers to `FILL` removed the increase. If you run on AWS EBS, start your comparison with `FILL`.

Compare both strategies under a representative load on your platform and volume type before changing the default. Compare segment allocation, flush, and commit latency using the `atomix_segment_allocation_time_seconds`, `atomix_journal_flush_time_seconds`, and `zeebe_log_appender_commit_latency_seconds` metrics.

If you change one broker first, compare its flush time with that of an unchanged broker, and check the commit latency of the partitions it leads. A commit requires only a quorum, so changing a follower that is not needed for the quorum does not affect commit latency.

### Event log

The event log for each partition is segmented. By default, the segment size is 128 MB. The event log grows over time unless and until individual segments are deleted.

An event log segment can be deleted once:

- All the events it contains have been processed by exporters.
- All the events it contains have been replicated to other brokers.
- All the events it contains have been processed.

The following conditions inhibit automatic deletion:

- The cluster loses quorum. Events are queued but not processed until quorum is reestablished.
- An exporter does not advance its read position. The event log grows without bound.

Exporting occurs only on the partition leader. Followers do not delete their replicas of a segment until the leader marks the segment as no longer needed by exporters. A segment is not deleted until a snapshot that includes it has been taken, and only log entries up to that snapshot can be deleted.

### Snapshots

The running state of a partition is captured periodically on each broker. By default, a snapshot is taken every five minutes, as configured by `snapshot-period`. A snapshot is a projection of all events that represent the current running state, including deployed processes, active process instances, and jobs that have not yet been completed. Writing a new snapshot deletes all log data written before the snapshot.

:::note
The snapshot interval was tested in a Zeebe Chaos experiment. Learn more in the [Zeebe Chaos blog](https://camunda.github.io/zeebe-chaos/2022/02/01/High-Snapshot-Frequency/#snapshot-interval).
:::

### RocksDB

The leader of a partition processes commands and applies committed events to its RocksDB state. Followers continuously replay the same committed events into their local RocksDB state without processing commands, keeping them warm and ready for fast failover if the leader changes.

In practice, the RocksDB state of a partition grows to around 2 GB under heavy load with long-running processes. Snapshot replication brings new or lagging followers fully up to date; it is not how followers normally maintain their state.

### State size and active process instances

The state of a partition grows with the number of its active process instances and the size of their
payload. Use the following formula to estimate the snapshot size of a partition:

```
singleSnapshotSize = payloadSize * activeProcessInstancesPerPartition
```

Each broker stores the snapshots and the log segments of every partition it hosts, as leader or
follower. See [disk space](#disk-space) for the formula of the disk usage.

A large number of active process instances has the following consequences:

- **Recovery time:** A broker that starts with an empty disk, for example after the loss of its
  volume, gets the state of each partition from the leader through snapshot replication. The time
  until the broker is ready scales about linearly with the snapshot size.
- **Disk growth during a backlog:** Each processed command writes several events to the log. When many
  active process instances continue at the same time, for example when job workers restart after an
  outage, the brokers write records faster than the exporters can export them. The brokers delete a
  log segment only after the exporters export its records, so the log grows until the exporters
  catch up.
- **CPU usage during a backlog:** The brokers can be CPU throttled while they process the backlog, which
  increases the latency of API requests.
- **Query latency:** Queries to secondary storage that match many active process instances get
  slower as their number grows.

For example, a [Camunda test](https://camunda.github.io/zeebe-chaos/2026/12/17/large-state/) with
three brokers, three partitions, a replication factor of three, and a payload of about 0.5 KB:

- 600,000 active process instances per partition gave a snapshot of about 350 MB, and each broker
  used about 4 GiB of disk. 1.2 million active process instances per partition gave a snapshot of
  about 600 MB.
- After the loss of its disk, a broker was ready after about two minutes with snapshots of 250 MB,
  and after more than four minutes with snapshots twice as large.
- The brokers wrote four to six times more records to the log than they processed.
- The latency of a search for active process instances grew from under 50 ms to over 200 ms.

These results use a small payload. If your payload is larger, [run your own
benchmarks](sizing-benchmarks.md#when-to-benchmark) with your payload and number of active process
instances.

### Effects on disk growth

**Exporter or external system failure.** If a system an exporter depends on fails (for example, a lost connection to Elasticsearch), the exporter stops advancing its position and brokers can't truncate their logs. The log grows until the connection is restored. Size broker disks with enough headroom to keep operating through an outage.

During a [hot backup (soft-pause window)](/self-managed/components/orchestration-cluster/zeebe/operations/management-api.md#soft-pause-exports), log compaction is intentionally blocked for the backup's duration. This adds a predictable, temporary disk requirement: roughly `throughput × backup_window_duration` of extra log data per partition, replicated across followers. Size disks with headroom for at least one full backup window on top of steady-state estimates.

**Node failure.** Only the leader exports events, and only committed (replicated) events are passed to exporters. An exporter's read position is only captured in snapshots, never in the event log itself; it can't be reconstructed from the log alone. When a partition fails over to a new leader, the new leader reconstructs state by projecting the log from the last snapshot, but the exporter position resets to that snapshot too. This means an exporter can see the same events twice after a failover. Assign idempotent IDs in your exporter (the combination of record position and partition ID is a reliable unique key) if this matters for your system.

**Quorum loss.** If a partition drops below quorum (for example, two nodes down in a three-node cluster), the leader keeps accepting requests, but they aren't replicated or committed, so they can't be truncated, and the event log grows. The disk space needed to ride this out is a function of broker throughput and how long it takes to restore quorum; size nodes with enough headroom to absorb this failure mode.

## Memory

Memory usage is determined by the Java heap size (by default, [25% of the maximum RAM](https://docs.oracle.com/en/java/javase/21/gctuning/ergonomics.html#GUID-DA88B6A6-AF89-4423-95A6-BBCBD9FAE781)) and native memory usage (also 25% by default); the JVM can use up to 50% of available RAM.

Zeebe supports three RocksDB memory allocation strategies, configured using `CAMUNDA_DATA_PRIMARYSTORAGE_ROCKSDB_MEMORYALLOCATIONSTRATEGY`:

- **`FRACTION`** (the default starting with 8.10): Total RocksDB memory is calculated as `..._MEMORYFRACTION` (default: `0.1`, or 10%) of the broker’s total system memory and is shared across all partitions on the broker.
- **`PARTITION`** (the default before 8.10): Total RocksDB memory is calculated by multiplying the number of partitions on the broker by `CAMUNDA_DATA_PRIMARYSTORAGE_ROCKSDB_MEMORYLIMIT` (default: 512 MB).
- **`BROKER`**: Total RocksDB memory is equal to `..._MEMORYLIMIT` and is shared across all partitions on the broker, regardless of the number of partitions.

When hardcoding memory values using `PARTITION` or `BROKER`, consider the following:

- Zeebe relies heavily on memory-mapped files, so sufficient OS page cache is required. Insufficient page cache degrades I/O performance.
- Reserve 20-30% of total memory for the OS page cache as a starting point, adjusting based on observed performance. The right amount depends on partition count and system throughput.

The minimum memory usage (using the `PARTITION` strategy) is:

| Component          |                    Amount |
| ------------------ | ------------------------: |
| Java heap          |                       25% |
| Java native memory |                       25% |
| RocksDB            |  512 MB × partition count |
| OS page cache      |                    20-30% |
| **Sum**            | **x MB + 50% of max RAM** |

When using `FRACTION`, replace the RocksDB row with `memory-fraction × total memory` (10% by default) instead.

### Keep the default `FRACTION` strategy for primary storage

As of 8.10, `FRACTION` is the shipped default for primary storage: no action is required to benefit from it on a new deployment.

`FRACTION` scales with the broker's actual memory automatically, unlike `PARTITION` and `BROKER`, which are absolute limits: if you resize a broker's memory or change its partition count, you have to remember to retune the limit too, or RocksDB's share of memory silently stays where it was. This also mirrors the direction Camunda SaaS already takes for primary storage.

If you're upgrading from a version before 8.10 and previously relied on the `PARTITION` default, your effective RocksDB memory allocation changes on upgrade unless you set the strategy explicitly. See the [8.10 release notes](/reference/announcements-release-notes/8100/8100-release-notes.md#default-rocksdb-memory-allocation-strategy-changed-to-fraction) for details.

```yaml
camunda:
  data:
    primary-storage:
      rocks-db:
        memory-allocation-strategy: fraction
        memory-fraction: 0.1
```

:::caution
`FRACTION` splits its budget across **all** partitions on a broker, the same way `BROKER` does. Unlike `PARTITION`, it does not scale up with partition count. On a broker with many partitions but modest total memory, a flat 10% fraction can allocate less RocksDB memory than a previously tuned fixed limit would have. An optional minimum-floor setting for `FRACTION` is proposed in [camunda/camunda#57768](https://github.com/camunda/camunda/issues/57768) (open) to address exactly this; until it ships, verify the resulting absolute memory is enough for your partition count, and fall back to an explicit `..._MEMORYLIMIT` if it isn't.
:::

If you run multiple Physical Tenants, every tenant's partitions count toward the partitions on a broker, and each partition needs a minimum share of RocksDB memory. See [size clusters with Physical Tenants](sizing-physical-tenants.md#size-rocksdb-memory) for the minimum and the other budgets that grow with tenant count.

## Scale your cluster

Once you have a baseline configuration running, you can scale in several ways:

### Horizontal scaling

Add more brokers and partitions to increase throughput capacity. Partitions can be [scaled up](/self-managed/components/orchestration-cluster/zeebe/operations/cluster-scaling.md) but not down, so avoid over-provisioning.

When scaling horizontally, **secondary storage often becomes the limiting factor**. Adding brokers increases export volume to Elasticsearch/OpenSearch. If secondary storage isn't scaled accordingly, it will bottleneck overall throughput. See [Elasticsearch scaling](#elasticsearch-scaling) for tuning options, and [secondary storage considerations](#secondary-storage-considerations) for a sharding limitation that adding nodes alone doesn’t resolve.

### Vertical scaling

Increase CPU and memory per broker. Note that there are **diminishing returns** due to component interdependencies. For example, Elasticsearch indexing speed can bottleneck broker throughput.

### Elasticsearch scaling

- **Memory:** Increase Elasticsearch memory to store more historical data without performance degradation.
- **Nodes:** Add Elasticsearch statefulset replicas for more IOPS and query throughput.
- **Disk size:** Increase disk size based on your data retention requirements. Our tests use a short retention period, one day for the Camunda Exporter, to prevent test clusters from filling up. With Optimize enabled and a realistic payload of approximately 11 KB, even a 128 GiB disk can fill up in under 12 hours at 1 PI/s if you configure a longer retention period, such as 30 days.
- **Disk type:** Use SSDs for Elasticsearch storage. Disk latency, not throughput, is the critical factor. HDD-backed Elasticsearch has been observed to cause 8-10s flush durations, a growing export backlog, increased broker memory from in-flight records, and up to ~70% throughput degradation versus an equivalent SSD setup. See the [slow disk chaos day experiment](https://camunda.github.io/zeebe-chaos/2026/06/19/Using-slow-disk-with-Camunda) for details, and [Export pipeline](data-flow.md#export-pipeline) for background on how slow secondary storage affects overall throughput.
- **Index replicas:** The disk estimates in the baseline tables above do not account for index-level replicas. In multi-node clusters, configure at least one replica per index for fault tolerance: each replica stores a full copy of the primary shard data, approximately doubling total disk usage. See [managing replicas](/self-managed/concepts/secondary-storage/managing-secondary-storage.md#replicas).

## Secondary storage considerations

The [baseline resource configuration](#baseline-resource-configuration) above provides a sizing table for each secondary storage backend: Elasticsearch, OpenSearch, and RDBMS (PostgreSQL).

[Dynamically scaling partitions](/self-managed/components/orchestration-cluster/zeebe/operations/cluster-scaling.md) scales the primary storage, but not the secondary storage, so manual steps are necessary:

- When using Elasticsearch or OpenSearch:
  - All Zeebe partitions export data to the same indices.
  - Write throughput for an index scales with the number of primary shards, not the number of nodes. Reassess the shard count for your indices when scaling the number of partitions. See the [Elasticsearch shards documentation](/self-managed/concepts/secondary-storage/managing-secondary-storage.md#shards).
- When using RDBMS (PostgreSQL):
  - The RDBMS schema has no table partitioning, and each broker opens a connection pool per physical tenant, unlike Elasticsearch/OpenSearch, which scale write throughput by adding primary shards across nodes.
  - RDBMS scales primarily **vertically** (a larger instance) rather than horizontally. Plan your initial sizing with more headroom, as adding capacity later is more disruptive.
  - RDBMS write throughput was measured at roughly 70% of Elasticsearch/OpenSearch write performance across tested scenarios; see [RDBMS benchmarking results](/self-managed/concepts/secondary-storage/rdbms-benchmark-results.md) for the full methodology and caveats.

See [Secondary storage](sizing-your-environment.md#secondary-storage) for more details.

## Custom exporter considerations

Custom exporters share each partition’s export capacity with the built-in exporters. Test custom exporters under a realistic, steady load before you use them in production. See [How we test](#how-we-test) for how Camunda tests, and [Run benchmarks](sizing-benchmarks.md) to run your own.

- Compare the average export time of your exporter with the built-in exporters. See [performance impact of exporters](/self-managed/concepts/exporters.md#performance-impact) for the metrics.
- Check that the acknowledged position of your exporter keeps advancing while the load runs. If it falls further and further behind, the exporter does not keep up and the broker delays log compaction.
- Measure how long data takes to become available in the target system of your exporter, and watch that system for rejections and timeouts. Larger batches and longer flush delays increase the time to availability, and batches that are too large can overwhelm the target. Increase the batch size step by step to find the best value for your system.

Keep the `export()` method fast and batch writes to the target system.

## Next steps

Validate your chosen configuration by [running your own benchmarks](sizing-benchmarks.md).
