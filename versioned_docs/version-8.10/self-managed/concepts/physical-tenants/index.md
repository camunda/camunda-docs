---
id: index
title: "Physical Tenant isolation model"
sidebar_label: "Isolation model"
description: "Learn which storage and access settings are tenant-specific and which broker resources Physical Tenants share."
---

import DocCardList from '@theme/DocCardList';
import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

## About

Within one Orchestration Cluster, each Physical Tenant has its own partition group, secondary-storage location, identity provider assignment, and backups.

This page covers one Orchestration Cluster with multiple Physical Tenants. Multi-region and multi-cluster topologies are separate topics.

:::tip
New to Physical Tenants? Start with the [Physical Tenants overview](/self-managed/concepts/multi-tenancy/physical-tenants.md) to compare tenancy models, or jump straight to [set up two isolated Physical Tenants](./getting-started.md) for a hands-on walkthrough.
:::

## Isolation model

Each Physical Tenant executes processes on its own Raft partitions. Tenant-scoped APIs and authorizations control access to its process data. The partition files are separate, but the partitions don't have dedicated disks or compute resources. A busy tenant can therefore slow requests for other tenants on the same broker.

| Layer             | Isolation model                                                                                                            | Shared or isolated                             |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------- |
| Primary storage   | Each tenant has its own Raft partition group. Its partitions have separate logstreams, RocksDB directories, and snapshots. | Separate directories on a shared broker volume |
| Brokers           | A broker can host partitions from multiple Physical Tenants.                                                               | Shared infrastructure                          |
| Gateways          | Gateways route requests to the targeted tenant.                                                                            | Shared                                         |
| Secondary storage | Use a tenant-specific schema, index prefix, or separate backend, depending on the storage type.                            | Isolated                                       |
| Document store    | Use a tenant-specific bucket, container, or subpath. The exact convention depends on the cloud provider.                   | Isolated                                       |

## Architecture

```mermaid
graph TD
    subgraph cluster["Single Orchestration Cluster"]
        cp["Cluster control plane\nshared"]
        gw["Gateways\nshared"]

        subgraph tenantA["Physical Tenant A"]
            raftA["Primary storage\nRaft group A"]
            secA["Secondary storage A"]
            docA["Document store A"]
        end

        subgraph tenantB["Physical Tenant B"]
            raftB["Primary storage\nRaft group B"]
            secB["Secondary storage B"]
            docB["Document store B"]
        end

        cp --> gw
        gw --> raftA
        gw --> raftB
        cp --> tenantA
        cp --> tenantB
    end
```

The diagram shows one Orchestration Cluster boundary with shared control-plane components and tenant-specific partition groups and secondary storage. The Raft groups are not separate broker volumes.

The same isolation extends to authentication and authorization, and web apps. Each Physical Tenant authenticates through its assigned identity providers, gets its own Operate, Tasklist, and Admin, and its own backup and restore, while Logical Tenants remain available for lightweight subdivision inside each one:

![Two Physical Tenants inside one Orchestration Cluster, each with its own identity provider, web apps, and secondary storage.](./img/physical-tenant-architecture.png)

## API routing

Use tenant-scoped routes for tenant-specific requests:

- REST: `/physical-tenants/{physicalTenantId}/v2/...`
- gRPC: `Camunda-Physical-Tenant` header (routes to `default` when omitted)
- Default tenant compatibility: plain `/v2/...` requests route to the default Physical Tenant

Cluster-wide management endpoints use a dedicated `/cluster/v2/...` path prefix and require the cluster-admin role, except `GET /cluster/v2/status`, which is deliberately unauthenticated so load balancers can use it as a health check. Tenant-scoped endpoints use `/physical-tenants/{physicalTenantId}/v2/...`; endpoints at the standard `/v2/...` paths, including `/v2/topology`, are scoped to the default Physical Tenant. See [cluster admin](/components/admin/cluster-admin.md) for the operations served under this prefix.

## Day-2 operations

To configure tenant defaults, per-tenant overrides, validation expectations, and property examples, see [configuration reference](./configuration-reference.md).

To provision new tenants and understand lifecycle behavior in 8.10, including rolling restart expectations and unsupported operations, see [provisioning and lifecycle](./provisioning-and-lifecycle.md).

Learn how Operate, Tasklist, and Optimize behave per Physical Tenant, including URL navigation, data scoping, and session behavior, in [web app routing](./api-routing.md#webapp-routing).

To size broker memory, secondary storage, and noisy-neighbor protection as you add tenants, see [size clusters with Physical Tenants](/components/best-practices/architecture/sizing-physical-tenants.md).

For post-deployment operations, see [back up and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md#multiple-physical-tenants) and [cluster scaling](/self-managed/components/orchestration-cluster/zeebe/operations/cluster-scaling.md#scale-a-cluster-with-multiple-physical-tenants).

To serve several Physical Tenants from one App Integrations deployment, including per-tenant audiences and notification routing for Microsoft Teams, see [App Integrations](./app-integrations.md).

## Camunda Spring Boot Starter applications with multiple clients

When you configure multiple clients in a [Camunda Spring Boot Starter application](/apis-tools/camunda-spring-boot-starter/getting-started.md), the starter registers every `@JobWorker` against all configured clients and deploys every `@Deployment` resource to all configured clients. Workers can therefore poll and process jobs across multiple Physical Tenants, and the same BPMN resources can be deployed to each tenant. See [Physical Tenant behavior for job workers](/apis-tools/camunda-spring-boot-starter/configuration.md#physical-tenant-fan-out-for-multi-client-applications) and [deployment behavior for multi-client applications](/apis-tools/camunda-spring-boot-starter/configuration.md#deploy-resources-on-start-up).

## Optimize deployment

Deploy Optimize separately for each Physical Tenant, as its own release, and point each instance at that tenant's exported records. For how to deploy Optimize per Physical Tenant and share one Management Identity across them, see [Optimize and Physical Tenants](./optimize.md).

## What is not isolated

- Tenants with partitions on the same broker share its primary-storage volume. In Kubernetes, the broker's persistent volume claim (PVC) is per broker, not per tenant.
- RocksDB doesn't provide authentication or authorization. Anyone with access to a broker's RocksDB directories can read the tenant data stored there. Restrict access to broker pods and PVCs using Kubernetes or OpenShift role-based access control. The internal directory layout isn't a supported or stable interface.
- Tenants share broker CPU, memory (including the JVM heap), and gateways. A busy tenant can affect other tenants' response times, and a process-wide failure such as an out-of-memory error can affect multiple tenants.
- There is no protection against runaway process instances.
- In 8.10, tenants on a broker also share its actor threads and API threads.
- Separate schemas or prefixes on one database instance still share its capacity, including its connection limit. Use separate database instances if you need independent capacity.

## Storage validation

Camunda validates storage configuration at startup. If two tenants resolve to the same backend location, startup fails and the error names the conflicting tenants. For document stores, uniqueness is validated against the resolved provider, bucket or container, and path tuple.

## Issues fixed in 8.10 patches

- **No restorable backup (8.10.0–8.10.2).** If partitions completed different checkpoints, backup retention could delete the last checkpoint available on every partition of a Physical Tenant. A longer retention window doesn't guarantee a restorable backup. Upgrade to 8.10.3 or later to prevent this loss.
- **REST returns `401` but gRPC accepts the same token (8.10.0–8.10.2).** When tenants used different identity providers, REST could look for the default tenant's username or client ID claim instead of the issuing provider's claim. Upgrade to 8.10.3 or later for the REST fix.
- **A tenant's schema initialization fails but health still reports `UP` (8.10.0–8.10.1).** The node health response didn't report terminal schema failures per tenant. On these patches, check the broker logs for the affected tenant. In 8.10.2 and later, inspect `physicalTenantSchemaInitialization` in `/actuator/health` for the tenant's state and last error.

## Health and status endpoints

Physical Tenants expose three distinct endpoints for health and status:

| Endpoint                             | Scope   | Use when                                                                                                                                                                                                                                                      |
| :----------------------------------- | :------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/actuator/health`                   | Node    | Checking whether the individual broker or gateway node is healthy, ready, or live (for example, Kubernetes probes). Exposed on port 9600 by default (brokers and gateways); the other endpoints below are exposed on the Gateway REST port (8080 by default). |
| `/cluster/v2/status`                 | Cluster | Determining whether the cluster as a whole is operational.                                                                                                                                                                                                    |
| `/physical-tenants/{id}/v2/topology` | Tenant  | Checking whether a specific Physical Tenant can accept work and which of its partitions are available.                                                                                                                                                        |

`/physical-tenants/{id}/v2/topology` is the tenant-prefixed form of `/v2/topology`: the same endpoint, reached through the tenant prefix. An unprefixed `/v2/topology` request returns the `default` tenant's topology, not a cluster-wide view. For the cluster-wide aggregate, use `/cluster/v2/topology`.

The `/v2/status` endpoint is scoped to the default Physical Tenant. Use `/cluster/v2/status` for overall cluster status or `/physical-tenants/{id}/v2/topology` for per-tenant status.

## Readiness

When configuring Kubernetes readiness probes, point the probe at `/actuator/health/readiness` for node-level readiness. To check whether a specific Physical Tenant can accept work independently of the node probe, poll `/physical-tenants/{id}/v2/topology` from your own health-check logic.

For Elasticsearch and OpenSearch deployments, the secondary-storage readiness check uses schema-initialization state. The check is `UP` while at least one Physical Tenant is serviceable and `DOWN` when none are serviceable, but the overall readiness group can still be `DOWN` because of other readiness contributors. If one tenant's secondary storage is unusable, its storage-dependent REST endpoints return `503` with a `Retry-After` header while other serviceable tenants continue to serve traffic. Camunda retries transient schema-initialization failures, not terminal ones.

In 8.10.2 and later, inspect the `physicalTenantSchemaInitialization` contributor of `/actuator/health` to see each tenant's schema-initialization state and the reason a tenant is degraded. See [schema-initialization health](./storage-isolation.md#schema-initialization-health). For diagnosis steps, see [troubleshooting](./troubleshooting.md).

## Document store details

Document stores are declared once in the root `camunda.document.*` catalog. Each Physical Tenant inherits the catalog and overrides only the fields it needs, typically the bucket path or prefix, to ensure its data is written to a distinct location.

Isolation is enforced by validating the resolved `provider, bucket/container, path` tuple at startup. If two tenants resolve to the same tuple, Camunda fails startup and names the conflicting tenants in the error.

For configuration examples covering shared buckets with per-tenant paths, dedicated buckets per tenant, and GCP prefix isolation, see [document store storage](./storage-isolation.md#document-store-storage).

For the storage backends used by tenant-scoped data, see [secondary storage](../secondary-storage/index.md) and [document handling configuration](../document-handling/configuration/index.md).

## Deploying Physical Tenants with Helm

The Helm chart passes tenant configuration through rather than modeling it: there's no `orchestration.physicalTenants` values key, and tenants are declared as `camunda.physical-tenants.*` application configuration through `orchestration.extraConfiguration`. See [Helm and application configuration responsibilities](/self-managed/deployment/helm/configure/configuration-responsibilities.md).

What the chart does own is the release shape around your tenants. Each tenant needs its own Optimize release, its own index prefixes, and its own OIDC client, and adding or removing a tenant is an ordered operation across several releases.

For the release-level view, see [configure Physical Tenants across releases](/self-managed/deployment/helm/install/topology/physical-tenants.md). For the delivery mechanics alone, see [configure Physical Tenants in Helm chart](/self-managed/deployment/helm/configure/configure-physical-tenants.md).

## Explore the docs

<DocCardList />
