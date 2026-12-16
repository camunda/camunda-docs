<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

### Automate processes on Amazon ECS

A team that runs containers without Kubernetes automates processes that call external systems, with the history kept for weeks. The recommendation is the Orchestration Cluster and Connectors on Amazon ECS with Fargate, in one region, with Aurora PostgreSQL.

[Open this architecture](/self-managed/reference-architecture/guided/your-architecture.md?connect=yes&operations=containers). Its link holds `connect=yes`, `operations=containers`, and every other question takes its recommendation or default. Link to share: `https://docs.camunda.io/docs/next/self-managed/reference-architecture/guided/your-architecture/?connect=yes&operations=containers`.

#### Reference architectures

- Amazon ECS with Fargate, single region, with Aurora PostgreSQL: Reference architecture. [Amazon ECS: single region](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs.md), [Terraform and procedure](https://github.com/camunda/camunda-deployment-references/tree/main/aws/containers/ecs-single-region-fargate).

#### Components

| Component                                                                                                     | What it does                                                                                                                 | Why it's here                                      |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| [Orchestration Cluster](/self-managed/reference-architecture/reference-architecture.md#orchestration-cluster) | Runs and stores processes. Bundles the engine, the web applications, and the APIs. Includes Zeebe, Operate, Tasklist, Admin. | Every architecture automates processes.            |
| [Connectors](/components/connectors/introduction.md)                                                          | Connects processes to external systems. A separate workload, deployed with the Orchestration Cluster in the same release.    | Processes connect to external systems.             |
| [Secondary storage](/self-managed/concepts/secondary-storage/index.md)                                        | Holds the data that the web applications and APIs query, and the history of finished processes.                              | The Orchestration Cluster needs secondary storage. |
| [Backup bucket](/self-managed/operational-guides/backup-restore/backup-and-restore.md)                        | Object storage that Camunda writes its backups to and restores from.                                                         | You create a backup bucket.                        |

#### Dependencies

- Orchestration Cluster → Secondary storage: Exports to, and queries, secondary storage
- Connectors → Orchestration Cluster: Activates jobs and starts processes through the APIs
- Orchestration Cluster → Backup bucket: Writes backups

#### Topology, storage, and identity

- Topology: One region with 3 brokers over three availability zones, replication factor 3.
- Secondary storage of the Orchestration Cluster: Aurora PostgreSQL.
- Sign-in to the Orchestration Cluster: Basic authentication, with users and groups in Admin.
- Keep secondary storage in the same region as the Orchestration Cluster, and give it its own backup, monitoring, and scaling plan.
- A relational database fits teams that operate relational databases already, with moderate query workloads. Validate query performance with production-like data. You can't migrate to Elasticsearch or OpenSearch in place later.
- You keep finished processes for days or weeks: configure the retention of finished data to delete them after that. See [Data retention](/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md).
- Back up the Orchestration Cluster and its secondary storage together, so that a restore is consistent. See [Backup and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md).

#### Exposure

- REST and gRPC APIs: job workers, Connectors, and your applications call them.
- Tasklist: deployed with the Orchestration Cluster, but no one works on tasks in it.
- Admin: administrators manage the users, groups, and authorizations of the Orchestration Cluster.

#### Assumptions

- Every region spreads the brokers over three availability zones. See [High availability](/self-managed/reference-architecture/reference-architecture.md#high-availability-ha).
- One Orchestration Cluster with the default tenant. Physical tenants aren't part of this recommendation. See [Physical tenants](/self-managed/concepts/multi-tenancy/physical-tenants.md).
- The recommendation doesn't size the cluster: size it from your load with benchmarks. See [Sizing your environment](/components/best-practices/architecture/sizing-your-environment.md).
- Databases and Elasticsearch or OpenSearch run as managed services or outside the Camunda clusters wherever the reference architecture allows it. See [Databases](/self-managed/reference-architecture/reference-architecture.md#databases).

#### Bill of materials

- Capabilities
  - People work on tasks in the processes **No** (default)
  - Operations teams monitor and troubleshoot running processes **No** (default)
  - Analysts analyze process performance and build reports **No** (default)
  - Teams design processes in the browser and manage clusters centrally **No** (default)
  - Processes connect to external systems, such as REST APIs or queues **Yes**
- Users
  - Who uses Camunda? **Your development and operations teams** (default)
- Sign-in
  - How do people and applications sign in? **Users that Camunda manages** (default)
- Availability
  - What must happen when a whole cloud region fails? **Restore within hours** (default)
- Retention
  - How long do you keep the history of finished processes? **Days or weeks** (default)
- Operations
  - How does your team prefer to run software? **In managed containers, without Kubernetes**
- Recommendation
- Platform
  - Which cloud provider do you use? **Amazon Web Services (AWS)** (the only option)
  - Where does Camunda run? **Amazon ECS with Fargate** (the only option)
- Technical options
  - How many regions does the Orchestration Cluster span? **One region, three availability zones** (default)
  - How are brokers and replicas laid out over the regions? **Three brokers, three replicas** (the only option)
  - Where does the network come from? **Create the network** (default)
  - Which secondary storage does the Orchestration Cluster use? **A relational database (RDBMS)** (the only option)
  - Do you create a backup bucket? **Create a backup bucket** (default)
  - How do users reach the web applications and APIs? **Without a domain** (default)
  - What does the management plane hold? **No management plane** (the only option)

#### Diagram

```mermaid
flowchart TB
  classDef external stroke-dasharray: 5 5
  users(["Users and applications"]):::external
  subgraph cloud["AWS"]
    subgraph region_a["Region A"]
      backup_a[("Backup bucket")]
      subgraph network_a["New network"]
        web_a["Load balancer or ingress"]
        storage_a[("Aurora PostgreSQL")]
        subgraph cluster_a["Amazon ECS cluster (Fargate)"]
          subgraph oc_a["Orchestration Cluster, zone-a"]
            brokers_a["Zeebe brokers zone-a_0 to zone-a_2"]
            webapps_a["Operate, Tasklist, and Admin"]
            connectors_a["Connectors"]
          end
        end
      end
    end
  end
  users -->|"HTTP"| web_a
  web_a -->|"REST, gRPC, web applications"| oc_a
  oc_a -.->|"Backups"| backup_a
  oc_a --> storage_a
  connectors_a --> oc_a
```

### Analyze processes on Amazon EKS

People across the organization work on tasks and analysts build reports. The recommendation adds Optimize and Management Identity, with Elasticsearch or OpenSearch, and sign-in through your identity provider.

[Open this architecture](/self-managed/reference-architecture/guided/your-architecture.md?tasks=yes&analyze=yes&connect=yes&users=organization). Its link holds `tasks=yes`, `analyze=yes`, `connect=yes`, `users=organization`, and every other question takes its recommendation or default. Link to share: `https://docs.camunda.io/docs/next/self-managed/reference-architecture/guided/your-architecture/?tasks=yes&analyze=yes&connect=yes&users=organization`.

#### Reference architectures

- Amazon EKS, single region, with Amazon OpenSearch Service: Reference architecture. [Amazon EKS: Terraform setup](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/terraform-setup.md), [Amazon EKS: install with Helm](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/eks-helm.md), [Terraform and procedure](https://github.com/camunda/camunda-deployment-references/tree/main/aws/kubernetes/eks-single-region).
  - It doesn't create a backup bucket.

#### Components

| Component                                                                                                                 | What it does                                                                                                                         | Why it's here                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Orchestration Cluster](/self-managed/reference-architecture/reference-architecture.md#orchestration-cluster)             | Runs and stores processes. Bundles the engine, the web applications, and the APIs. Includes Zeebe, Operate, Tasklist, Admin.         | Every architecture automates processes. People work on tasks in Tasklist, which is part of the Orchestration Cluster, not a separate deployment. |
| [Connectors](/components/connectors/introduction.md)                                                                      | Connects processes to external systems. A separate workload, deployed with the Orchestration Cluster in the same release.            | Processes connect to external systems.                                                                                                           |
| [Optimize](/components/optimize/what-is-optimize.md)                                                                      | Analyzes process performance and builds reports, from data that the Orchestration Cluster exports.                                   | Analysts analyze process performance and build reports.                                                                                          |
| [Management Identity](/self-managed/components/management-identity/overview.md)                                           | Signs users in to Camunda Hub and Optimize, and holds their roles and permissions. Separate from Admin in the Orchestration Cluster. | Optimize requires Management Identity.                                                                                                           |
| [Your OIDC provider](/self-managed/components/identity/how-identity-works.md)                                             | Your organization's identity provider, such as Microsoft Entra ID or Okta. You run it outside this architecture.                     | People and applications sign in through your identity provider.                                                                                  |
| [Secondary storage](/self-managed/concepts/secondary-storage/index.md)                                                    | Holds the data that the web applications and APIs query, and the history of finished processes.                                      | The Orchestration Cluster needs secondary storage.                                                                                               |
| [Relational database of the management plane](/self-managed/reference-architecture/reference-architecture.md#camunda-hub) | Camunda Hub persists its data in a relational database. Management Identity needs its own database with a generic OIDC provider.     | Management Identity needs its own database with a generic OIDC provider.                                                                         |
| [Backup bucket](/self-managed/operational-guides/backup-restore/backup-and-restore.md)                                    | Object storage that Camunda writes its backups to and restores from.                                                                 | You create a backup bucket.                                                                                                                      |

#### Dependencies

- Orchestration Cluster → Secondary storage: Exports to, and queries, secondary storage
- Connectors → Orchestration Cluster: Activates jobs and starts processes through the APIs
- Orchestration Cluster → Your OIDC provider: Signs in users and applications through OIDC
- Optimize → Secondary storage: Imports exported records from Elasticsearch or OpenSearch
- Optimize → Management Identity: Reads permissions and tenants
- Management Identity → Your OIDC provider: Signs users in through OIDC
- Management Identity → Relational database of the management plane: Persists users, roles, and permissions
- Orchestration Cluster → Backup bucket: Writes backups

#### Topology, storage, and identity

- Topology: One region with 3 brokers over three availability zones, replication factor 3.
- Secondary storage of the Orchestration Cluster: Amazon OpenSearch Service.
- Sign-in to the Orchestration Cluster: OIDC, with your identity provider.
- Management Identity: Connects to your identity provider through OIDC, with its own database.
- Keep secondary storage in the same region as the Orchestration Cluster, and give it its own backup, monitoring, and scaling plan.
- Elasticsearch or OpenSearch fits search-heavy, filter-heavy, and dashboard-style queries. You can't migrate to a relational database in place later.
- You keep finished processes for days or weeks: configure the retention of finished data to delete them after that. See [Data retention](/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md).
- Back up the Orchestration Cluster and its secondary storage together, so that a restore is consistent. See [Backup and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md).

#### Exposure

- REST and gRPC APIs: job workers, Connectors, and your applications call them.
- Tasklist: people who work on tasks reach it in the browser, through the load balancer or Ingress.
- Admin: administrators manage the users, groups, and authorizations of the Orchestration Cluster.

#### Assumptions

- Every region spreads the brokers over three availability zones. See [High availability](/self-managed/reference-architecture/reference-architecture.md#high-availability-ha).
- One Orchestration Cluster with the default tenant. Physical tenants aren't part of this recommendation. See [Physical tenants](/self-managed/concepts/multi-tenancy/physical-tenants.md).
- The recommendation doesn't size the cluster: size it from your load with benchmarks. See [Sizing your environment](/components/best-practices/architecture/sizing-your-environment.md).
- Databases and Elasticsearch or OpenSearch run as managed services or outside the Camunda clusters wherever the reference architecture allows it. See [Databases](/self-managed/reference-architecture/reference-architecture.md#databases).

#### Bill of materials

- Capabilities
  - People work on tasks in the processes **Yes**
  - Operations teams monitor and troubleshoot running processes **No** (default)
  - Analysts analyze process performance and build reports **Yes**
  - Teams design processes in the browser and manage clusters centrally **No** (default)
  - Processes connect to external systems, such as REST APIs or queues **Yes**
- Users
  - Who uses Camunda? **People across your organization**
- Sign-in
  - How do people and applications sign in? **Your organization's identity provider** (recommended)
- Availability
  - What must happen when a whole cloud region fails? **Restore within hours** (default)
- Retention
  - How long do you keep the history of finished processes? **Days or weeks** (default)
- Operations
  - How does your team prefer to run software? **On Kubernetes** (default)
- Recommendation
- Platform
  - Which cloud provider do you use? **Amazon Web Services (AWS)** (default)
  - Where does Camunda run? **Amazon EKS** (the only option)
- Technical options
  - How many regions does the Orchestration Cluster span? **One region, three availability zones** (default)
  - How are brokers and replicas laid out over the regions? **Three brokers, three replicas** (the only option)
  - Where does the network come from? **Create the network** (default)
  - Which secondary storage does the Orchestration Cluster use? **Elasticsearch or OpenSearch** (default)
  - Do you create a backup bucket? **Create a backup bucket** (default)
  - How do users reach the web applications and APIs? **HTTPS with your certificate and domain** (recommended)
  - What does the management plane hold? **Management Identity only** (recommended)

#### Diagram

```mermaid
flowchart TB
  classDef external stroke-dasharray: 5 5
  users(["Users and applications"]):::external
  dns(["Your domain"]):::external
  idp(["Your OIDC provider"]):::external
  subgraph cloud["AWS"]
    subgraph region_a["Region A"]
      backup_a[("Backup bucket")]
      subgraph network_a["New network"]
        web_a["Load balancer or ingress"]
        storage_a[("Amazon OpenSearch Service")]
        subgraph cluster_a["Amazon EKS cluster"]
          optimize_a["Optimize"]
          subgraph oc_a["Orchestration Cluster, zone-a"]
            brokers_a["Zeebe brokers zone-a_0 to zone-a_2"]
            webapps_a["Operate, Tasklist, and Admin"]
            connectors_a["Connectors"]
          end
          subgraph mp_a["Management plane"]
            mi_a["Management Identity"]
            mpdb_a[("Relational database of the management plane")]
          end
        end
      end
    end
  end
  users -->|"Resolves"| dns
  users -->|"HTTPS"| web_a
  web_a -->|"REST, gRPC, web applications"| oc_a
  oc_a -.->|"Backups"| backup_a
  oc_a --> storage_a
  connectors_a --> oc_a
  oc_a -.->|"Sign-in"| idp
  optimize_a --> storage_a
  optimize_a --> mi_a
  mi_a -.->|"Sign-in"| idp
  mi_a --> mpdb_a
```

### Manage processes centrally on Azure

Teams design processes in the browser and manage clusters centrally, with Keycloak. The recommendation adds Camunda Hub and Management Identity on AKS.

[Open this architecture](/self-managed/reference-architecture/guided/your-architecture.md?design=yes&connect=yes&provider=azure). Its link holds `design=yes`, `connect=yes`, `provider=azure`, and every other question takes its recommendation or default. Link to share: `https://docs.camunda.io/docs/next/self-managed/reference-architecture/guided/your-architecture/?design=yes&connect=yes&provider=azure`.

#### Reference architectures

- AKS, single region, with Elasticsearch: Reference architecture. [AKS: Terraform setup](/self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/terraform-setup.md), [AKS: install with Helm](/self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/aks-helm.md), [Terraform and procedure](https://github.com/camunda/camunda-deployment-references/tree/main/azure/kubernetes/aks-single-region).
  - It doesn't deploy Camunda Hub: add the management plane as a separate release.
  - It doesn't create a backup bucket.

#### Components

| Component                                                                                                                 | What it does                                                                                                                         | Why it's here                                                        |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| [Orchestration Cluster](/self-managed/reference-architecture/reference-architecture.md#orchestration-cluster)             | Runs and stores processes. Bundles the engine, the web applications, and the APIs. Includes Zeebe, Operate, Tasklist, Admin.         | Every architecture automates processes.                              |
| [Connectors](/components/connectors/introduction.md)                                                                      | Connects processes to external systems. A separate workload, deployed with the Orchestration Cluster in the same release.            | Processes connect to external systems.                               |
| [Camunda Hub](/components/hub/index.md)                                                                                   | Designs processes in the browser and manages Orchestration Clusters centrally.                                                       | Teams design processes in the browser and manage clusters centrally. |
| [Management Identity](/self-managed/components/management-identity/overview.md)                                           | Signs users in to Camunda Hub and Optimize, and holds their roles and permissions. Separate from Admin in the Orchestration Cluster. | Camunda Hub requires Management Identity.                            |
| [Keycloak](/self-managed/components/identity/how-identity-works.md)                                                       | The identity provider. Management Identity integrates with it directly.                                                              | People and applications sign in through Keycloak.                    |
| [Secondary storage](/self-managed/concepts/secondary-storage/index.md)                                                    | Holds the data that the web applications and APIs query, and the history of finished processes.                                      | The Orchestration Cluster needs secondary storage.                   |
| [Relational database of the management plane](/self-managed/reference-architecture/reference-architecture.md#camunda-hub) | Camunda Hub persists its data in a relational database. Management Identity needs its own database with a generic OIDC provider.     | Camunda Hub persists its data in a relational database.              |
| [Backup bucket](/self-managed/operational-guides/backup-restore/backup-and-restore.md)                                    | Object storage that Camunda writes its backups to and restores from.                                                                 | You create a backup bucket.                                          |

#### Dependencies

- Orchestration Cluster → Secondary storage: Exports to, and queries, secondary storage
- Connectors → Orchestration Cluster: Activates jobs and starts processes through the APIs
- Orchestration Cluster → Keycloak: Signs in users and applications through OIDC
- Camunda Hub → Management Identity: Reads roles and permissions
- Camunda Hub → Relational database of the management plane: Persists its data
- Camunda Hub → Orchestration Cluster: Deploys to and monitors the clusters
- Management Identity → Keycloak: Integrates with Keycloak directly
- Management Identity → Relational database of the management plane: Persists users, roles, and permissions
- Orchestration Cluster → Backup bucket: Writes backups

#### Topology, storage, and identity

- Topology: One region with 3 brokers over three availability zones, replication factor 3.
- Secondary storage of the Orchestration Cluster: Elasticsearch, deployed with ECK.
- Sign-in to the Orchestration Cluster: OIDC, with Keycloak.
- Management Identity: Integrates with Keycloak directly.
- Keep secondary storage in the same region as the Orchestration Cluster, and give it its own backup, monitoring, and scaling plan.
- Elasticsearch or OpenSearch fits search-heavy, filter-heavy, and dashboard-style queries. You can't migrate to a relational database in place later.
- You keep finished processes for days or weeks: configure the retention of finished data to delete them after that. See [Data retention](/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md).
- Back up the Orchestration Cluster and its secondary storage together, so that a restore is consistent. See [Backup and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md).

#### Exposure

- REST and gRPC APIs: job workers, Connectors, and your applications call them.
- Tasklist: deployed with the Orchestration Cluster, but no one works on tasks in it.
- Admin: administrators manage the users, groups, and authorizations of the Orchestration Cluster.

#### Assumptions

- Every region spreads the brokers over three availability zones. See [High availability](/self-managed/reference-architecture/reference-architecture.md#high-availability-ha).
- One Orchestration Cluster with the default tenant. Physical tenants aren't part of this recommendation. See [Physical tenants](/self-managed/concepts/multi-tenancy/physical-tenants.md).
- The recommendation doesn't size the cluster: size it from your load with benchmarks. See [Sizing your environment](/components/best-practices/architecture/sizing-your-environment.md).
- Databases and Elasticsearch or OpenSearch run as managed services or outside the Camunda clusters wherever the reference architecture allows it. See [Databases](/self-managed/reference-architecture/reference-architecture.md#databases).

#### Bill of materials

- Capabilities
  - People work on tasks in the processes **No** (default)
  - Operations teams monitor and troubleshoot running processes **No** (default)
  - Analysts analyze process performance and build reports **No** (default)
  - Teams design processes in the browser and manage clusters centrally **Yes**
  - Processes connect to external systems, such as REST APIs or queues **Yes**
- Users
  - Who uses Camunda? **Your development and operations teams** (default)
- Sign-in
  - How do people and applications sign in? **Keycloak** (recommended)
- Availability
  - What must happen when a whole cloud region fails? **Restore within hours** (default)
- Retention
  - How long do you keep the history of finished processes? **Days or weeks** (default)
- Operations
  - How does your team prefer to run software? **On Kubernetes** (default)
- Recommendation
- Platform
  - Which cloud provider do you use? **Microsoft Azure**
  - Where does Camunda run? **Azure Kubernetes Service (AKS)** (the only option)
- Technical options
  - How many regions does the Orchestration Cluster span? **One region, three availability zones** (the only option)
  - How are brokers and replicas laid out over the regions? **Three brokers, three replicas** (the only option)
  - Where does the network come from? **Create the network** (default)
  - Which secondary storage does the Orchestration Cluster use? **Elasticsearch or OpenSearch** (default)
  - Do you create a backup bucket? **Create a backup bucket** (default)
  - How do users reach the web applications and APIs? **Without a domain** (default)
  - What does the management plane hold? **Camunda Hub and Management Identity** (the only option)

#### Diagram

```mermaid
flowchart TB
  classDef external stroke-dasharray: 5 5
  users(["Users and applications"]):::external
  subgraph cloud["Microsoft Azure"]
    subgraph region_a["Region A"]
      backup_a[("Backup bucket")]
      subgraph network_a["New network"]
        web_a["Load balancer or ingress"]
        storage_a[("Elasticsearch, deployed with ECK")]
        subgraph cluster_a["AKS cluster"]
          idp_a["Keycloak"]
          subgraph oc_a["Orchestration Cluster, zone-a"]
            brokers_a["Zeebe brokers zone-a_0 to zone-a_2"]
            webapps_a["Operate, Tasklist, and Admin"]
            connectors_a["Connectors"]
          end
          subgraph mp_a["Management plane"]
            hub_a["Camunda Hub"]
            mi_a["Management Identity"]
            mpdb_a[("Relational database of the management plane")]
          end
        end
      end
    end
  end
  users -->|"HTTP"| web_a
  web_a -->|"REST, gRPC, web applications"| oc_a
  users -->|"Design and manage"| hub_a
  oc_a -.->|"Backups"| backup_a
  oc_a --> storage_a
  connectors_a --> oc_a
  oc_a -.->|"Sign-in"| idp_a
  hub_a --> mi_a
  hub_a --> mpdb_a
  hub_a --> oc_a
  mi_a -.->|"Sign-in"| idp_a
  mi_a --> mpdb_a
```

### Recover a business-critical deployment in minutes

Business-critical processes that must recover in about 15 minutes after a region loss. The recommendation is the Orchestration Cluster on Amazon EKS across two regions, with Elasticsearch in each region.

[Open this architecture](/self-managed/reference-architecture/guided/your-architecture.md?tasks=yes&monitor=yes&users=organization&availability=critical). Its link holds `tasks=yes`, `monitor=yes`, `users=organization`, `availability=critical`, and every other question takes its recommendation or default. Link to share: `https://docs.camunda.io/docs/next/self-managed/reference-architecture/guided/your-architecture/?tasks=yes&monitor=yes&users=organization&availability=critical`.

#### Reference architectures

- Amazon EKS, dual-region, with Elasticsearch: Reference architecture. [Amazon EKS: dual-region](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/dual-region.md), [Dual-region](/self-managed/concepts/multi-region/dual-region.md), [Terraform and procedure](https://github.com/camunda/camunda-deployment-references/tree/main/aws/kubernetes/eks-dual-region).
  - It doesn't configure sign-in through your organization's identity provider: it uses Basic authentication with users that Camunda manages.

#### Components

| Component                                                                                                     | What it does                                                                                                                 | Why it's here                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Orchestration Cluster](/self-managed/reference-architecture/reference-architecture.md#orchestration-cluster) | Runs and stores processes. Bundles the engine, the web applications, and the APIs. Includes Zeebe, Operate, Tasklist, Admin. | Every architecture automates processes. People work on tasks in Tasklist, which is part of the Orchestration Cluster, not a separate deployment. Operations teams monitor and troubleshoot processes in Operate, which is part of the Orchestration Cluster, not a separate deployment. |
| [Your OIDC provider](/self-managed/components/identity/how-identity-works.md)                                 | Your organization's identity provider, such as Microsoft Entra ID or Okta. You run it outside this architecture.             | People and applications sign in through your identity provider.                                                                                                                                                                                                                         |
| [Secondary storage](/self-managed/concepts/secondary-storage/index.md)                                        | Holds the data that the web applications and APIs query, and the history of finished processes.                              | The Orchestration Cluster needs secondary storage.                                                                                                                                                                                                                                      |
| [Backup bucket](/self-managed/operational-guides/backup-restore/backup-and-restore.md)                        | Object storage that Camunda writes its backups to and restores from.                                                         | You create a backup bucket.                                                                                                                                                                                                                                                             |

#### Dependencies

- Orchestration Cluster → Secondary storage: Exports to, and queries, secondary storage
- Orchestration Cluster → Your OIDC provider: Signs in users and applications through OIDC
- Orchestration Cluster → Backup bucket: Writes backups

#### Topology, storage, and identity

- Topology: 2 regions with 8 brokers, 4-4 by region, and replicas laid out 2-2 by region, replication factor 4.
- Secondary storage of the Orchestration Cluster: Elasticsearch, one cluster for each region.
- Sign-in to the Orchestration Cluster: OIDC, with your identity provider.
- Keep secondary storage in the same region as the Orchestration Cluster, and give it its own backup, monitoring, and scaling plan.
- Elasticsearch or OpenSearch fits search-heavy, filter-heavy, and dashboard-style queries. You can't migrate to a relational database in place later.
- You keep finished processes for days or weeks: configure the retention of finished data to delete them after that. See [Data retention](/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md).
- Back up the Orchestration Cluster and its secondary storage together, so that a restore is consistent. See [Backup and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md).

#### Exposure

- REST and gRPC APIs: job workers, Connectors, and your applications call them.
- Tasklist: people who work on tasks reach it in the browser, through the load balancer or Ingress.
- Operate: operations teams reach it in the browser to monitor and troubleshoot running processes.
- Admin: administrators manage the users, groups, and authorizations of the Orchestration Cluster.

#### Warnings

- With OIDC, a failover restores processing only if clients and users can still get tokens: run the identity provider where it survives the loss of either region. The dual-region references configure Basic authentication. See [Dual-region](/self-managed/concepts/multi-region/dual-region.md).

#### Assumptions

- Every region spreads the brokers over three availability zones. See [High availability](/self-managed/reference-architecture/reference-architecture.md#high-availability-ha).
- One Orchestration Cluster with the default tenant. Physical tenants aren't part of this recommendation. See [Physical tenants](/self-managed/concepts/multi-tenancy/physical-tenants.md).
- The recommendation doesn't size the cluster: size it from your load with benchmarks. See [Sizing your environment](/components/best-practices/architecture/sizing-your-environment.md).
- Databases and Elasticsearch or OpenSearch run as managed services or outside the Camunda clusters wherever the reference architecture allows it. See [Databases](/self-managed/reference-architecture/reference-architecture.md#databases).

#### Bill of materials

- Capabilities
  - People work on tasks in the processes **Yes**
  - Operations teams monitor and troubleshoot running processes **Yes**
  - Analysts analyze process performance and build reports **No** (default)
  - Teams design processes in the browser and manage clusters centrally **No** (default)
  - Processes connect to external systems, such as REST APIs or queues **No** (default)
- Users
  - Who uses Camunda? **People across your organization**
- Sign-in
  - How do people and applications sign in? **Your organization's identity provider** (recommended)
- Availability
  - What must happen when a whole cloud region fails? **Recover in about 15 minutes, with no data loss**
- Retention
  - How long do you keep the history of finished processes? **Days or weeks** (default)
- Operations
  - How does your team prefer to run software? **On Kubernetes** (default)
- Recommendation
- Platform
  - Which cloud provider do you use? **Amazon Web Services (AWS)** (default)
  - Where does Camunda run? **Amazon EKS** (the only option)
- Technical options
  - How many regions does the Orchestration Cluster span? **Two regions** (recommended)
  - How are brokers and replicas laid out over the regions? **Two regions: 4-4** (the only option)
  - Where does the network come from? **Create the network** (default)
  - How do the regions connect? **VPC peering** (the only option)
  - Which secondary storage does the Orchestration Cluster use? **Elasticsearch or OpenSearch** (the only option)
  - Do you create a backup bucket? **Create a backup bucket** (default)
  - How do users reach the web applications and APIs? **HTTPS with your certificate and domain** (recommended)
  - What does the management plane hold? **No management plane** (default)

#### Diagram

```mermaid
flowchart TB
  classDef external stroke-dasharray: 5 5
  users(["Users and applications"]):::external
  dns(["Your domain"]):::external
  idp(["Your OIDC provider"]):::external
  subgraph cloud["AWS"]
    subgraph region_a["Region A"]
      backup_a[("Backup bucket")]
      subgraph network_a["New network"]
        web_a["Load balancer or ingress"]
        storage_a[("Elasticsearch, one cluster for each region")]
        subgraph cluster_a["Amazon EKS cluster"]
          subgraph oc_a["Orchestration Cluster, zone-a"]
            brokers_a["Zeebe brokers zone-a_0 to zone-a_3"]
            webapps_a["Operate, Tasklist, and Admin"]
          end
        end
      end
    end
    subgraph region_b["Region B"]
      subgraph network_b["New network"]
        web_b["Load balancer or ingress"]
        storage_b[("Elasticsearch, one cluster for each region")]
        subgraph cluster_b["Amazon EKS cluster"]
          subgraph oc_b["Orchestration Cluster, zone-b"]
            brokers_b["Zeebe brokers zone-b_0 to zone-b_3"]
            webapps_b["Operate, Tasklist, and Admin"]
          end
        end
      end
    end
  end
  network_a <-->|"VPC peering"| network_b
  users -->|"Resolves"| dns
  users -->|"HTTPS"| web_a
  users -->|"HTTPS"| web_b
  web_a -->|"REST, gRPC, web applications"| oc_a
  web_b -->|"REST, gRPC, web applications"| oc_b
  oc_a -.->|"Backups"| backup_a
  oc_b -.->|"Backups"| backup_a
  oc_a --> storage_a
  oc_b --> storage_b
  oc_a -.->|"Sign-in"| idp
  oc_b -.->|"Sign-in"| idp
```
