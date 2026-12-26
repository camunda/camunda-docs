---
id: multi-tenancy-overview
title: "Multi-tenancy"
sidebar_label: "Multi-tenancy"
description: "Isolate data, configurations, and operations for multiple teams, departments, or organizations within a single Camunda 8 installation."
---

import PageDescription from '@site/src/components/PageDescription';
import ExampleImg from './img/multi-cluster-banking-example.png';

<PageDescription />

## About

Camunda 8 supports three distinct multi-tenancy models, each with different isolation levels and operational characteristics.

All models run on the same platform and tooling. They differ in how much they isolate, from a shared database separated by a tenant ID, to a fully separate cluster per tenant.

### Choose your model

Choose the model based on what each team needs to manage independently and which resources it can share.

| Aspect              | Logical Tenants                                                         | Physical Tenants                                                                                                                   | Separate clusters                                                                                    |
| :------------------ | :---------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| Availability        | Self-Managed and SaaS                                                   | Self-Managed                                                                                                                       | Self-Managed and SaaS                                                                                |
| Data                | Tenant IDs distinguish records in shared storage.                       | Each tenant has its own partitions and secondary-storage location. Partitions on the same broker share its primary-storage volume. | Each cluster has its own broker storage. Provision separate secondary-storage backends if required.  |
| Compute             | Tenants share brokers and gateways.                                     | Tenants share broker CPU, memory, and gateways. One tenant's load can affect another.                                              | Size clusters independently. Use separate infrastructure if workloads must not compete for hardware. |
| Identity and access | Tenant membership scopes access within a shared identity configuration. | Assign identity providers, roles, and authorizations per tenant. Web app sessions are tenant-specific.                             | Configure identity and access per cluster.                                                           |
| Backup and restore  | Back up and restore at the cluster level, not per Logical Tenant.       | Back up and restore individual Physical Tenants.                                                                                   | Back up and restore each cluster independently.                                                      |
| Operations          | Manage one cluster and assign tenant memberships.                       | Manage one cluster plus each tenant's storage locations, exporters, and access settings.                                           | Provision, monitor, and maintain each cluster separately.                                            |
| Upgrades            | All tenants use the cluster version.                                    | All tenants use the cluster version.                                                                                               | Upgrade clusters on separate schedules.                                                              |

For example:

- Choose **Logical Tenants** for departments that need separate access to process data but can share storage, backups, and maintenance windows.
- Choose **Physical Tenants** for teams that need separate secondary-storage schemas or index prefixes and independent restores, but can share brokers and upgrade together. For example, several project tenants with about 6,000 process instances per month combined can use separate secondary-storage schemas or index prefixes and back up and restore each project independently, without running a cluster per project. This fits when data separation, not throughput, is the driver; Physical Tenants don't provide dedicated broker compute or primary-storage volumes.
- Choose **separate clusters** if a workload needs dedicated broker volumes or a different upgrade schedule. If you also need dedicated compute or database capacity, provision those resources separately.

There is no migration path from Logical Tenants to Physical Tenants, and none is planned.

## Logical Tenants

Lightweight tenant-ID based multi-tenancy for cost-efficient subdivision within a single cluster.

Logical Tenants share infrastructure but have logically isolated data, configurations, and access controls. This model is best for departments or teams within the same organization with low-risk separation needs.

<p class="link-arrow">[Logical Tenants](logical-tenants.md)</p>

## Physical Tenants

Physical Tenants separate secondary storage and allow tenant-level backup and restore within one Orchestration Cluster.

Each tenant has its own Raft partition group. This doesn't give it a dedicated broker, data volume, or compute resources.

In Camunda Hub, each Physical Tenant appears as an [environment](/components/concepts/environments.md) that organization admins assign to workspaces.

Physical Tenants and Logical Tenants can be used together. Each Physical Tenant can contain its own set of Logical Tenants, so you can subdivide access by tenant ID within each group's secondary-storage boundary.

<ul>
  <li><span class="link-arrow">[Physical Tenants](physical-tenants.md)</span></li>
  <li><span class="link-arrow">[Set up two isolated Physical Tenants](../physical-tenants/getting-started.md)</span></li>
</ul>

## Multi-Cluster

A separate Orchestration Cluster per tenant lets you operate and upgrade each cluster independently. Infrastructure costs and maintenance increase because you run more than one cluster.

On SaaS, this means provisioning a separate cluster per tenant rather than configuring a distinct mode. See [Clusters](/components/concepts/clusters.md).

For example, a retail bank and an investment bank under the same parent company might each run their own dedicated cluster, with no shared processes, storage, or networking between them:

<img src={ExampleImg} alt="A retail bank and an investment bank, each running its own dedicated Orchestration Cluster with its own identity provider, connector runtime, and data store, with no shared infrastructure between the two." class="img-noborder"/>

## Next steps

- Configure [Logical Tenants](/self-managed/deployment/helm/configure/configure-logical-tenants.md) for lightweight subdivision.
- Explore [Physical Tenants](physical-tenants.md) for separate secondary storage and per-tenant backups.
- Manage [tenants in Identity](/self-managed/components/management-identity/manage-tenants.md).
