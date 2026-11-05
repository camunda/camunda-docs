<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

### Run on Amazon ECS in one region

The Orchestration Cluster on Amazon ECS with Fargate in one region, with Aurora PostgreSQL as secondary storage. The Terraform of the guided deployment deploys it.

[Open this architecture](/self-managed/reference-architecture/guided/your-architecture.md?compute=ecs&storage=aurora). Its link holds `compute=ecs`, `storage=aurora`, and every other question takes its default.

- Cloud provider
  - Which cloud provider do you deploy to? **Amazon Web Services (AWS)** (default)
  - How many regions do you need? **One region** (default)
- Network
  - Where does the VPC come from? **Create a VPC** (default)
- Compute
  - Where does the Orchestration Cluster run? **Amazon ECS with Fargate**
- Secondary storage
  - Which secondary storage does the cluster use? **Aurora PostgreSQL (RDBMS)**
  - Which Aurora instance class do you start with? **db.t3.medium** (default)
- Object storage
  - Do you create a backup bucket? **Create a backup bucket (recommended)** (default)
  - Follows from the choices: Required with Amazon ECS: one node ID lease bucket for each zone, in the region of the zone
- Exposure
  - How do users reach the web applications? **Plain HTTP on port 80** (default)
  - Do you create the internal load balancer for broker traffic? **Create it from the start** (default)
- Identity
  - How do users and clients sign in? **Basic: built-in users** (default)
- Orchestration Cluster
  - How are brokers and replicas laid out over zones? **One zone: three brokers, three replicas** (the only option)
- Management plane
  - Do you deploy Camunda Hub and Management Identity? **No management plane** (default)

```mermaid
flowchart TB
  classDef external stroke-dasharray: 5 5
  users(["Users and clients"]):::external
  subgraph aws["AWS"]
    subgraph region_a["Region A"]
      lease_a[("S3 lease bucket, zone-a")]
      backup_a[("S3 backup bucket")]
      secrets_a["Secrets Manager, generated passwords"]
      subgraph vpc_a["New VPC, three availability zones"]
        efs_a[("Amazon EFS (broker data)")]
        web_a["Application Load Balancer"]
        grpc_a["Network Load Balancer, gRPC 26500"]
        db_a[("Aurora PostgreSQL")]
        raft_a["Internal Network Load Balancer, brokers 26502"]
        subgraph compute_a["Amazon ECS cluster (Fargate)"]
          subgraph oc_a["Orchestration Cluster, zone-a"]
            brokers_a["Zeebe brokers zone-a_0 to zone-a_2"]
            webapps_a["Operate, Tasklist, and Admin"]
            connectors_a["Connectors"]
          end
        end
      end
    end
  end
  brokers_a -->|"Broker data"| efs_a
  brokers_a -.->|"Node ID lease"| lease_a
  web_a -->|"REST, web applications"| oc_a
  grpc_a -->|"gRPC"| brokers_a
  users -->|"gRPC 26500"| grpc_a
  oc_a -->|"Secondary storage"| db_a
  oc_a -.->|"Backups"| backup_a
  users -->|"HTTP 80"| web_a
  raft_a -->|"Raft"| brokers_a
  oc_a -.-> secrets_a
```

### Run on Amazon EKS in one region

The Orchestration Cluster on Amazon EKS with the Helm chart in one region, with Amazon OpenSearch Service as secondary storage, which Optimize requires.

[Open this architecture](/self-managed/reference-architecture/guided/your-architecture.md?compute=eks&storage=opensearch). Its link holds `compute=eks`, `storage=opensearch`, and every other question takes its default.

- Cloud provider
  - Which cloud provider do you deploy to? **Amazon Web Services (AWS)** (default)
  - How many regions do you need? **One region** (default)
- Network
  - Where does the VPC come from? **Create a VPC** (default)
- Compute
  - Where does the Orchestration Cluster run? **Amazon EKS**
- Secondary storage
  - Which secondary storage does the cluster use? **Amazon OpenSearch Service or Elasticsearch**
- Object storage
  - Do you create a backup bucket? **Create a backup bucket (recommended)** (default)
- Exposure
  - How do users reach the web applications? **Plain HTTP on port 80** (default)
- Identity
  - How do users and clients sign in? **Basic: built-in users** (default)
- Orchestration Cluster
  - How are brokers and replicas laid out over zones? **One zone: three brokers, three replicas** (the only option)
- Management plane
  - Do you deploy Camunda Hub and Management Identity? **No management plane** (default)

```mermaid
flowchart TB
  classDef external stroke-dasharray: 5 5
  users(["Users and clients"]):::external
  subgraph aws["AWS"]
    subgraph region_a["Region A"]
      backup_a[("S3 backup bucket")]
      subgraph vpc_a["New VPC, three availability zones"]
        web_a["Ingress (load balancer)"]
        ebs_a[("Amazon EBS volume for each broker")]
        db_a[("Elasticsearch or OpenSearch")]
        subgraph compute_a["Amazon EKS cluster"]
          optimize_a["Optimize"]
          subgraph oc_a["Orchestration Cluster, zone-a"]
            brokers_a["Zeebe brokers zone-a_0 to zone-a_2"]
            webapps_a["Operate, Tasklist, and Admin"]
            connectors_a["Connectors"]
          end
        end
      end
    end
  end
  brokers_a -->|"Broker data"| ebs_a
  web_a -->|"REST, gRPC, web applications"| oc_a
  oc_a -->|"Secondary storage"| db_a
  optimize_a --> db_a
  oc_a -.->|"Backups"| backup_a
  users -->|"HTTP 80"| web_a
```

### Run on Amazon EKS in two regions with the management plane

The Orchestration Cluster on Amazon EKS in two regions, with Elasticsearch or OpenSearch as secondary storage, OIDC sign-in, and Camunda Hub and Management Identity in the first region.

[Open this architecture](/self-managed/reference-architecture/guided/your-architecture.md?regions=2&compute=eks&storage=opensearch&auth=oidc&managementPlane=deploy). Its link holds `regions=2`, `compute=eks`, `storage=opensearch`, `auth=oidc`, `managementPlane=deploy`, and every other question takes its default.

- Cloud provider
  - Which cloud provider do you deploy to? **Amazon Web Services (AWS)** (default)
  - How many regions do you need? **Two regions**
- Network
  - Where does the VPC come from? **Create a VPC** (default)
  - How do the regions connect? **VPC peering** (default)
- Compute
  - Where does the Orchestration Cluster run? **Amazon EKS**
- Secondary storage
  - Which secondary storage does the cluster use? **Amazon OpenSearch Service or Elasticsearch**
- Object storage
  - Do you create a backup bucket? **Create a backup bucket (recommended)** (default)
- Exposure
  - How do users reach the web applications? **Plain HTTP on port 80** (default)
- Identity
  - How do users and clients sign in? **OIDC: an identity provider**
- Orchestration Cluster
  - How are brokers and replicas laid out over zones? **Two zones: 3-3** (the only option)
- Management plane
  - Do you deploy Camunda Hub and Management Identity? **Deploy the management plane**
  - Which OIDC provider do the management plane and the clusters use? **Deploy the identity provider of this guide** (default)

```mermaid
flowchart TB
  classDef external stroke-dasharray: 5 5
  users(["Users and clients"]):::external
  subgraph aws["AWS"]
    subgraph region_a["Region A"]
      backup_a[("S3 backup bucket")]
      subgraph vpc_a["New VPC, three availability zones"]
        web_a["Ingress (load balancer)"]
        ebs_a[("Amazon EBS volume for each broker")]
        db_a[("Elasticsearch or OpenSearch")]
        subgraph compute_a["Amazon EKS cluster"]
          optimize_a["Optimize"]
          subgraph oc_a["Orchestration Cluster, zone-a"]
            brokers_a["Zeebe brokers zone-a_0 to zone-a_2"]
            webapps_a["Operate, Tasklist, and Admin"]
            connectors_a["Connectors"]
          end
          subgraph mp_a["Management plane"]
            hub_a["Camunda Hub"]
            mi_a["Management Identity"]
            mpdb_a[("Databases of the management plane")]
            idp_a["OIDC provider"]
          end
        end
      end
    end
    subgraph region_b["Region B"]
      subgraph vpc_b["New VPC, three availability zones"]
        web_b["Ingress (load balancer)"]
        ebs_b[("Amazon EBS volume for each broker")]
        db_b[("Elasticsearch or OpenSearch")]
        subgraph compute_b["Amazon EKS cluster"]
          optimize_b["Optimize"]
          subgraph oc_b["Orchestration Cluster, zone-b"]
            brokers_b["Zeebe brokers zone-b_0 to zone-b_2"]
            webapps_b["Operate, Tasklist, and Admin"]
            connectors_b["Connectors"]
          end
        end
      end
    end
  end
  vpc_a <-->|"VPC peering"| vpc_b
  brokers_a -->|"Broker data"| ebs_a
  brokers_b -->|"Broker data"| ebs_b
  web_a -->|"REST, gRPC, web applications"| oc_a
  web_b -->|"REST, gRPC, web applications"| oc_b
  oc_a -->|"Secondary storage"| db_a
  oc_b -->|"Secondary storage"| db_b
  optimize_a --> db_a
  optimize_b --> db_b
  oc_a -.->|"Backups"| backup_a
  oc_b -.->|"Backups"| backup_a
  users -->|"HTTP 80"| web_a
  users -->|"HTTP 80"| web_b
  oc_a -.->|"OIDC sign-in"| idp_a
  oc_b -.->|"OIDC sign-in"| idp_a
  users -->|"Design and manage"| hub_a
  hub_a -->|"Roles"| mi_a
  hub_a -->|"REST, gRPC, health"| oc_a
  hub_a -->|"REST, gRPC, health"| oc_b
  hub_a --> mpdb_a
  mi_a --> mpdb_a
  hub_a -.->|"Sign-in"| idp_a
  mi_a -.->|"Sign-in"| idp_a
```
