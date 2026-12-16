---
id: shared-elasticsearch-cluster
title: "Shared Elasticsearch/OpenSearch cluster"
description: "Operate multiple Optimize instances on a shared Elasticsearch/OpenSearch cluster."
---

In case you have a large shared Elasticsearch/OpenSearch cluster that you want to operate multiple Optimize instances on that are intended to run in complete isolation from each other, it is required to change the `*.settings.index.prefix` setting ([Elasticsearch](./system-configuration.md#elasticsearch-index-settings), [OpenSearch](./system-configuration.md#opensearch-index-settings)) for each Optimize instance.

:::note
Although a shared Elasticsearch/OpenSearch cluster setup is possible, it's recommended to operate a dedicated Elasticsearch/OpenSearch cluster per Optimize instance.

A dedicated cluster provides the highest reliability (no resource sharing and no breaking side effects due to misconfiguration) and flexibility (for example, Elasticsearch/OpenSearch and Optimize upgrades can be performed independently between different Optimize setups).
:::

The following illustration demonstrates this use case with two Optimize instances that connect to the same Elasticsearch/OpenSearch cluster but are configured with different `*.settings.index.prefix` values. This results in different indexes and aliases created on the cluster, strictly isolating the data of both Optimize instances, so no instance accesses the data of the other instance.

To deploy two Optimize instances against one Camunda 8.10 orchestration cluster with Helm, follow [deploy multiple Optimize instances with Helm](/self-managed/deployment/helm/operational-tasks/deploy-multiple-optimize-instances.md).

:::warning
Changing the value of `*.settings.index.prefix` after an instance was already running results in new indexes being created with the new prefix value. There is no support for migrating data between indexes based on different prefixes.
:::

\* Elasticsearch index prefix settings path: `es.settings.index.prefix`<br/> \* OpenSearch index prefix settings path: `opensearch.settings.index.prefix`

<!-- Editable source: ./img/shared-elasticsearch-cluster.excalidraw -->

![Two Optimize instances, each configured with its own index prefix, send HTTP(S) requests to one shared Elasticsearch/OpenSearch cluster that stores separate optimize-1 and optimize-2 indexes.](./img/shared-elasticsearch-cluster.svg)
