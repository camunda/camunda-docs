<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](/self-managed/reference-architecture/guided/agent-interview.md) first: they explain the choices, the order, and the notation.

This step asks 8 questions, one at a time, in this order. Apply the rules to the choices that you hold, and offer the available options only. Record the answer of the user before you go on. When only one option is available, don't ask, and record nothing: say that it applies, and why.

#### Question `regions`

Ask: "How many regions does the Orchestration Cluster span?" Learn more: [Multi-region resilience](/self-managed/concepts/multi-region/resilience-tiers.md). Applies always.

| Option ID | Option                                         | Description                                                                                                                            |
| --------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `1`       | One region, three availability zones (default) | Survives the loss of a zone. Restore from backups after the loss of a region.                                                          |
| `2`       | Two regions                                    | Dual-region: recovery in about 15 minutes after a region loss, with a manual failover. On Kubernetes, Camunda Hub stays in one region. |
| `3`       | Three regions                                  | Multi-region RDBMS: processing continues through the loss of a region. On Kubernetes, Camunda Hub stays in one region.                 |

Rules:

- `regions.2.requires.platform`: `2` is unavailable unless `platform` is `eks`, `rosa`, or `ecs`. Reason: Requires Amazon EKS, ROSA, or Amazon ECS: they have a dual-region reference architecture.
- `regions.2.requires.design.when.platform`: `2` is unavailable when `platform` is `ecs`, unless `design` is `no`. Reason: The Amazon ECS dual-region reference deploys the Orchestration Cluster and Connectors only, without Camunda Hub.
- `regions.2.recommends.0`: `2` is recommended when `availability` is `critical`.
- `regions.2.nearest`: if a change makes a chosen `2` unavailable, replace it with the first available of `1`.
- `regions.3.requires.analyze`: `3` is unavailable unless `analyze` is `no`. Reason: Optimize isn't available with multi-region RDBMS: it requires Elasticsearch or OpenSearch.
- `regions.3.requires.platform`: `3` is unavailable unless `platform` is `eks`. Reason: Requires Amazon EKS: it has the multi-region RDBMS reference architecture.
- `regions.3.recommends.0`: `3` is recommended when `availability` is `continuous`.
- `regions.3.nearest`: if a change makes a chosen `3` unavailable, replace it with the first available of `2` or `1`.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `1`, the default, if it's available.

#### Question `zones`

Ask: "How are brokers and replicas laid out over the regions?" Applies always.

| Option ID | Option                                               | Description                                                                                                                                                              |
| --------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `1-zone`  | Three brokers, three replicas                        | A single region, spread over three availability zones.                                                                                                                   |
| `4-4`     | Two regions: 4-4                                     | Eight brokers, four in each region. Each region holds a full copy of the data.                                                                                           |
| `2-2-1`   | Three regions: six brokers, replicas 2-2-1 (default) | Two brokers in each region. Two replicas of every partition in each database region and one in the third, replication factor 5, so no region holds half of the replicas. |

Rules:

- `zones.1-zone.requires.regions`: `1-zone` is unavailable unless `regions` is `1`. Reason: Requires one region.
- `zones.4-4.requires.regions`: `4-4` is unavailable unless `regions` is `2`. Reason: Requires two regions.
- `zones.2-2-1.requires.regions`: `2-2-1` is unavailable unless `regions` is `3`. Reason: Requires three regions.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `2-2-1`, the default, if it's available.

#### Question `network`

Ask: "Where does the network come from?" Applies only when `platform` is `eks`, `rosa`, `ecs`, `ec2`, or `aks` (rule `network.appliesWhen`). Otherwise, it has no answer: don't ask it, remove it from the choices, and tell the user: Only with a Terraform reference architecture: on GKE, you bring the cluster and its network.

| Option ID  | Option                       | Description                                                                                                                          |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `create`   | Create the network (default) | The reference architecture creates it.                                                                                               |
| `existing` | Use an existing network      | You deploy into a landing zone with its own address plan, routing, and egress. Adapt the network part of the reference architecture. |

Rules: none. Every option is always available.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `create`, the default, if it's available.

#### Question `link`

Ask: "How do the regions connect?" Applies only when `regions` is `2` or `3` and `platform` is `eks`, `rosa`, or `ecs` (rule `link.appliesWhen`). Otherwise, it has no answer: don't ask it, remove it from the choices, and tell the user: Only with two or more regions.

| Option ID | Option                | Description                                                                |
| --------- | --------------------- | -------------------------------------------------------------------------- |
| `peering` | VPC peering (default) | Two regions, connected directly.                                           |
| `tgw`     | Transit gateway       | A hub-and-spoke network, for three regions or an existing transit gateway. |

Rules:

- `link.peering.requires.regions`: `peering` is unavailable unless `regions` is `2`. Reason: Requires two regions: the three-region reference connects them with a transit gateway.
- `link.peering.nearest`: if a change makes a chosen `peering` unavailable, replace it with the first available of `tgw`.
- `link.tgw.requires.platform.when.regions`: `tgw` is unavailable when `regions` is `2`, unless `platform` is `ecs`. Reason: With two regions, requires Amazon ECS with Fargate: the EKS and ROSA dual-region references connect the regions with VPC peering.
- `link.tgw.nearest`: if a change makes a chosen `tgw` unavailable, replace it with the first available of `peering`.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `peering`, the default, if it's available.

#### Question `storage`

Ask: "Which secondary storage does the Orchestration Cluster use?" Learn more: [Secondary storage](/self-managed/concepts/secondary-storage/index.md). Applies always.

| Option ID | Option                                | Description                                                                                           |
| --------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `search`  | Elasticsearch or OpenSearch (default) | Search-heavy, filter-heavy, and analytics-heavy workloads. Optimize uses it too.                      |
| `rdbms`   | A relational database (RDBMS)         | Relational operations and moderate query workloads. Optimize still needs Elasticsearch or OpenSearch. |

Rules:

- `storage.search.requires.regions`: `search` is unavailable unless `regions` is `1` or `2`. Reason: Requires one or two regions: multi-region RDBMS uses a relational database.
- `storage.search.requires.platform`: `search` is unavailable unless `platform` is `eks`, `rosa`, `ec2`, `aks`, or `gke`. Reason: The Amazon ECS reference architecture uses Aurora PostgreSQL.
- `storage.search.nearest`: if a change makes a chosen `search` unavailable, replace it with the first available of `rdbms`.
- `storage.rdbms.requires.platform.when.regions`: `rdbms` is unavailable when `regions` is `2`, unless `platform` is `ecs`. Reason: Dual-region on Kubernetes uses Elasticsearch, one cluster for each region: only the experimental Amazon ECS dual-region reference uses a relational database.
- `storage.rdbms.recommends.0`: `rdbms` is recommended when `regions` is `3`.
- `storage.rdbms.nearest`: if a change makes a chosen `rdbms` unavailable, replace it with the first available of `search`.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `search`, the default, if it's available.

#### Question `backup`

Ask: "Do you create a backup bucket?" Learn more: [Backup and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md). Applies always.

| Option ID | Option                           | Description                                                           |
| --------- | -------------------------------- | --------------------------------------------------------------------- |
| `create`  | Create a backup bucket (default) | Camunda writes its backups to object storage and restores from there. |
| `none`    | No backup bucket                 | You can't restore after losing data or a region.                      |

Rules:

- `backup.create.requires.platform.when.regions+storage`: `create` is unavailable when `regions` is `1` and `storage` is `rdbms` or `search`, unless `platform` is `ecs` or `ec2`. Reason: The reference creates no backup bucket.
- `backup.create.requires.platform.when.regions+storage.2`: `create` is unavailable when `regions` is `3` and `storage` is `rdbms`, unless `platform` is `rosa`, `ecs`, `ec2`, `aks`, or `gke`. Reason: The multi-region reference creates no backup bucket; the Aurora Global Database keeps its own backups.
- `backup.none.requires.platform.when.regions+storage`: `none` is unavailable when `regions` is `2` and `storage` is `search`, unless `platform` is `ecs`, `ec2`, `aks`, or `gke`. Reason: The dual-region reference always creates the Elasticsearch snapshot bucket.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `create`, the default, if it's available.

#### Question `tls`

Ask: "How do users reach the web applications and APIs?" Applies always.

| Option ID | Option                                 | Description                                                  |
| --------- | -------------------------------------- | ------------------------------------------------------------ |
| `https`   | HTTPS with your certificate and domain | A certificate and a DNS name that you control.               |
| `http`    | Without a domain (default)             | Plain HTTP or port forwarding. Suited to an evaluation only. |

Rules:

- `tls.https.recommends.0`: `https` is recommended when `users` is `organization` or `external`.
- `tls.https.recommends.1`: `https` is recommended when `tasks` is `yes`.
- `tls.http.requires.signIn.when.platform`: `http` is unavailable when `platform` is `ecs`, unless `signIn` is `builtin`. Reason: On Amazon ECS, browser sign-in through OIDC doesn't complete over plain HTTP: the reference architecture needs an ACM certificate and a domain.
- `tls.http.nearest`: if a change makes a chosen `http` unavailable, replace it with the first available of `https`.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `http`, the default, if it's available.

#### Question `managementPlane`

Ask: "What does the management plane hold?" Learn more: [Management plane](/self-managed/reference-architecture/reference-architecture.md#camunda-hub). Applies always.

| Option ID  | Option                              | Description                                                |
| ---------- | ----------------------------------- | ---------------------------------------------------------- |
| `none`     | No management plane (default)       | The Orchestration Cluster manages its own access in Admin. |
| `identity` | Management Identity only            | For Optimize.                                              |
| `hub`      | Camunda Hub and Management Identity | One management plane for several Orchestration Clusters.   |

Rules:

- `managementPlane.none.requires.analyze+design`: `none` is unavailable unless `analyze` is `no` and `design` is `no`. Reason: Optimize and Camunda Hub require Management Identity.
- `managementPlane.identity.requires.analyze`: `identity` is unavailable unless `analyze` is `yes`. Reason: Management Identity alone serves Optimize: choose analysis and reports in the capabilities.
- `managementPlane.identity.requires.design`: `identity` is unavailable unless `design` is `no`. Reason: Camunda Hub is part of your capabilities.
- `managementPlane.identity.recommends.0`: `identity` is recommended when `analyze` is `yes`.
- `managementPlane.identity.nearest`: if a change makes a chosen `identity` unavailable, replace it with the first available of `hub`.
- `managementPlane.hub.requires.signIn`: `hub` is unavailable unless `signIn` is `oidc` or `keycloak`. Reason: Requires an identity provider: Camunda Hub signs in through Management Identity.
- `managementPlane.hub.requires.platform`: `hub` is unavailable unless `platform` is `eks`, `rosa`, `ecs`, `aks`, or `gke`. Reason: Camunda Hub isn't supported on virtual machines.
- `managementPlane.hub.requires.regions.when.platform`: `hub` is unavailable when `platform` is `ecs`, unless `regions` is `1`. Reason: The Amazon ECS dual-region reference deploys the Orchestration Cluster and Connectors only.
- `managementPlane.hub.recommends.0`: `hub` is recommended when `design` is `yes`.
- `managementPlane.hub.nearest`: if a change makes a chosen `hub` unavailable, replace it with the first available of `identity`.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `none`, the default, if it's available.

**Next:** read [Recommendation](/self-managed/reference-architecture/guided/recommendation.md).
