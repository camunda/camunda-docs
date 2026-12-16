<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

Without choices, Find your architecture uses the recommendation or the default of every question.

#### Reference architectures

- Amazon EKS, single region, with Amazon OpenSearch Service: Reference architecture. [Amazon EKS: Terraform setup](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/terraform-setup.md), [Amazon EKS: install with Helm](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/eks-helm.md), [Terraform and procedure](https://github.com/camunda/camunda-deployment-references/tree/main/aws/kubernetes/eks-single-region).
  - It doesn't configure sign-in through Basic authentication with users that Camunda manages: it uses your organization's identity provider or Keycloak.
  - It doesn't create a backup bucket.

#### Components

| Component                                                                                                     | What it does                                                                                                                 | Why it's here                                      |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| [Orchestration Cluster](/self-managed/reference-architecture/reference-architecture.md#orchestration-cluster) | Runs and stores processes. Bundles the engine, the web applications, and the APIs. Includes Zeebe, Operate, Tasklist, Admin. | Every architecture automates processes.            |
| [Secondary storage](/self-managed/concepts/secondary-storage/index.md)                                        | Holds the data that the web applications and APIs query, and the history of finished processes.                              | The Orchestration Cluster needs secondary storage. |
| [Backup bucket](/self-managed/operational-guides/backup-restore/backup-and-restore.md)                        | Object storage that Camunda writes its backups to and restores from.                                                         | You create a backup bucket.                        |

#### Dependencies

- Orchestration Cluster → Secondary storage: Exports to, and queries, secondary storage
- Orchestration Cluster → Backup bucket: Writes backups

#### Topology, storage, and identity

- Topology: One region with 3 brokers over three availability zones, replication factor 3.
- Secondary storage of the Orchestration Cluster: Amazon OpenSearch Service.
- Sign-in to the Orchestration Cluster: Basic authentication, with users and groups in Admin.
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
  - Teams design processes in the browser and manage clusters centrally **No** (default)
  - Processes connect to external systems, such as REST APIs or queues **No** (default)
- Users
  - Who uses Camunda? **Your development and operations teams** (default)
- Sign-in
  - How do people and applications sign in? **Users that Camunda manages** (default)
- Availability
  - What must happen when a whole cloud region fails? **Restore within hours** (default)
- Retention
  - How long do you keep the history of finished processes? **Days or weeks** (default)
- Operations
  - How does your team prefer to run software? **On Kubernetes** (default)
- Platform
  - Which cloud provider do you use? **Amazon Web Services (AWS)** (default)
  - Where does Camunda run? **Amazon EKS** (the only option)
- Technical options
  - How many regions does the Orchestration Cluster span? **One region, three availability zones** (default)
  - How are brokers and replicas laid out over the regions? **Three brokers, three replicas** (the only option)
  - Where does the network come from? **Create the network** (default)
  - Which secondary storage does the Orchestration Cluster use? **Elasticsearch or OpenSearch** (default)
  - Do you create a backup bucket? **Create a backup bucket** (default)
  - How do users reach the web applications and APIs? **Without a domain** (default)
  - What does the management plane hold? **No management plane** (the only option)
- Recommendation

#### Diagram

The Mermaid source of the diagram of the defaults:

```mermaid
flowchart TB
  classDef external stroke-dasharray: 5 5
  users(["Users and applications"]):::external
  subgraph cloud["AWS"]
    subgraph region_a["Region A"]
      backup_a[("Backup bucket")]
      subgraph network_a["New network"]
        web_a["Load balancer or ingress"]
        storage_a[("Amazon OpenSearch Service")]
        subgraph cluster_a["Amazon EKS cluster"]
          subgraph oc_a["Orchestration Cluster, zone-a"]
            brokers_a["Zeebe brokers zone-a_0 to zone-a_2"]
            webapps_a["Operate, Tasklist, and Admin"]
          end
        end
      end
    end
  end
  users -->|"HTTP"| web_a
  web_a -->|"REST, gRPC, web applications"| oc_a
  oc_a -.->|"Backups"| backup_a
  oc_a --> storage_a
```
