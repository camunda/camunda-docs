<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Without choices, the guide uses the default of every question. The bill of materials of the defaults:

- Cloud provider
  - Which cloud provider do you deploy to? **Amazon Web Services (AWS)** (default)
  - How many regions do you need? **One region** (default)
- Network
  - Where does the VPC come from? **Create a VPC** (default)
- Compute
  - Where does the Orchestration Cluster run? Not decided
- Secondary storage
  - Which secondary storage does the cluster use? Not decided
  - Which Aurora instance class do you start with? **db.t3.medium** (default)
- Object storage
  - Do you create a backup bucket? **Create a backup bucket (recommended)** (default)
- Exposure
  - How do users reach the web applications? **Plain HTTP on port 80** (default)
  - Do you create the internal load balancer for broker traffic? **Create it from the start** (default)
- Identity
  - How do users and clients sign in? **Basic: built-in users** (default)
- Orchestration Cluster
  - How are brokers and replicas laid out over zones? **One zone: three brokers, three replicas** (the only option)
- Management plane
  - Do you deploy Camunda Hub and Management Identity? **No management plane** (default)

The Mermaid source of the diagram of the defaults:

```mermaid
flowchart TB
  classDef external stroke-dasharray: 5 5
  users(["Users and clients"]):::external
  subgraph aws["AWS"]
    subgraph region_a["Region A"]
      backup_a[("S3 backup bucket")]
      subgraph vpc_a["New VPC, three availability zones"]
        web_a["Load balancer"]
        subgraph oc_a["Orchestration Cluster, zone-a"]
          brokers_a["Zeebe brokers zone-a_0 to zone-a_2"]
          webapps_a["Operate, Tasklist, and Admin"]
          connectors_a["Connectors"]
        end
      end
    end
  end
  web_a -->|"REST, gRPC, web applications"| oc_a
  oc_a -.->|"Backups"| backup_a
  users -->|"HTTP 80"| web_a
```
