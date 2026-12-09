<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](/self-managed/reference-architecture/guided/agent-interview.md) first: they explain the choices, the order, and the notation.

This is the last step. Present the result as the result contract below describes, from its tables and nothing else. To change an answer afterwards, go back to the step of the question, and come back here.

#### Result contract

Present the result in these parts, in this order. Take every part from the tables below, for the answers that apply: the answers in the choices, and for every other question that applies, the answer that it takes without a choice. Don't add components, platforms, reference architectures, or downloads that the tables don't list.

1. **Link**: `https://docs.camunda.io/docs/next/self-managed/reference-architecture/guided/your-architecture/?<choices>`, where `<choices>` holds every key of the choices as `key=value`, joined with `&`, in the order `tasks`, `monitor`, `analyze`, `design`, `connect`, `users`, `signIn`, `availability`, `retention`, `operations`, `provider`, `platform`, `regions`, `zones`, `network`, `link`, `storage`, `backup`, `tls`, `managementPlane`. Leave out the questions that take their answer without a choice. Without choices, it's the page without `?`.
2. **Answers**: every question that applies, its answer, and whether the user chose it, or it's the recommendation, the default, or the only option left.
3. **Reference architectures**: from the reference selection table, each with its status, its documentation and Terraform links, its note, and its gaps from the gap table. Mark the nearest match as such.
4. **Components**: every component that an inclusion rule includes, in the order of the components table, with what it does and why it's here: the reasons of every rule that holds.
5. **Dependencies**: every row of the dependencies table whose two components are included and whose condition holds.
6. **Topology**: the row of the topology table for `regions` and `zones`.
7. **Storage**: the secondary storage of the Orchestration Cluster from the reference selection table, then every storage guidance row that holds.
8. **Identity**: the row of the identity table for `signIn`. Mention Management Identity only when component `management-identity` is included.
9. **Exposure**: every exposure row that holds.
10. **Warnings**: every warning row that holds, in table order, then the experimental warning of each listed reference that has one, in the order of the references.
11. **Assumptions**: all of them.
12. **Downloads**: the row of the download table for `platform`, `regions`, and `storage`, as the downloads part below says. Never offer a download that it doesn't.

When the answers that apply are the answers of an example on this page, your result must equal the architecture of that example. The Your architecture page, opened with the link, derives the architecture with the rules engine. That's the final check: if the user reports a difference, the page is right.

#### Components

| Component ID            | Component                                   | What it does                                                                                                                                                        | Learn more                                                                                                                |
| ----------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `orchestration-cluster` | Orchestration Cluster                       | Runs and stores processes. Bundles the engine, the web applications, and the APIs. Includes Zeebe, Operate, Tasklist, Admin.                                        | [Orchestration Cluster](/self-managed/reference-architecture/reference-architecture.md#orchestration-cluster)             |
| `connectors`            | Connectors                                  | Connects processes to external systems. A separate workload, deployed with the Orchestration Cluster in the same release.                                           | [Connectors](/components/connectors/introduction.md)                                                                      |
| `optimize`              | Optimize                                    | Analyzes process performance and builds reports, from data that the Orchestration Cluster exports.                                                                  | [Optimize](/components/optimize/what-is-optimize.md)                                                                      |
| `hub`                   | Camunda Hub                                 | Designs processes in the browser and manages Orchestration Clusters centrally.                                                                                      | [Camunda Hub](/components/hub/index.md)                                                                                   |
| `management-identity`   | Management Identity                         | Signs users in to Camunda Hub and Optimize, and holds their roles and permissions. Separate from Admin in the Orchestration Cluster.                                | [Management Identity](/self-managed/components/management-identity/overview.md)                                           |
| `keycloak`              | Keycloak                                    | The identity provider. Management Identity integrates with it directly.                                                                                             | [Keycloak](/self-managed/components/identity/how-identity-works.md)                                                       |
| `oidc-provider`         | Your OIDC provider                          | Your organization's identity provider, such as Microsoft Entra ID or Okta. You run it outside this architecture.                                                    | [Your OIDC provider](/self-managed/components/identity/how-identity-works.md)                                             |
| `secondary-storage`     | Secondary storage                           | Holds the data that the web applications and APIs query, and the history of finished processes.                                                                     | [Secondary storage](/self-managed/concepts/secondary-storage/index.md)                                                    |
| `optimize-storage`      | Elasticsearch or OpenSearch for Optimize    | Optimize imports the exported records from, and stores its reports in, Elasticsearch or OpenSearch, even when the Orchestration Cluster uses a relational database. | [Elasticsearch or OpenSearch for Optimize](/self-managed/reference-architecture/reference-architecture.md#optimize)       |
| `management-database`   | Relational database of the management plane | Camunda Hub persists its data in a relational database. Management Identity needs its own database with a generic OIDC provider.                                    | [Relational database of the management plane](/self-managed/reference-architecture/reference-architecture.md#camunda-hub) |
| `backup`                | Backup bucket                               | Object storage that Camunda writes its backups to and restores from.                                                                                                | [Backup bucket](/self-managed/operational-guides/backup-restore/backup-and-restore.md)                                    |

A component is included when at least one of its rules holds:

- `component.orchestration-cluster.always` includes `orchestration-cluster` (holds when always): Every architecture automates processes.
- `component.orchestration-cluster.tasks` includes `orchestration-cluster` (holds when `tasks` is `yes`): People work on tasks in Tasklist, which is part of the Orchestration Cluster, not a separate deployment.
- `component.orchestration-cluster.monitor` includes `orchestration-cluster` (holds when `monitor` is `yes`): Operations teams monitor and troubleshoot processes in Operate, which is part of the Orchestration Cluster, not a separate deployment.
- `component.connectors.connect` includes `connectors` (holds when `connect` is `yes`): Processes connect to external systems.
- `component.optimize.analyze` includes `optimize` (holds when `analyze` is `yes`): Analysts analyze process performance and build reports.
- `component.hub.design` includes `hub` (holds when `design` is `yes` and `managementPlane` is `hub`): Teams design processes in the browser and manage clusters centrally.
- `component.hub.managementPlane` includes `hub` (holds when `design` is `no` and `managementPlane` is `hub`): You chose Camunda Hub in the technical options.
- `component.management-identity.hub` includes `management-identity` (holds when `managementPlane` is `hub`): Camunda Hub requires Management Identity.
- `component.management-identity.optimize` includes `management-identity` (holds when `managementPlane` is `identity`): Optimize requires Management Identity.
- `component.keycloak.signIn` includes `keycloak` (holds when `signIn` is `keycloak`): People and applications sign in through Keycloak.
- `component.oidc-provider.signIn` includes `oidc-provider` (holds when `signIn` is `oidc`): People and applications sign in through your identity provider.
- `component.secondary-storage.always` includes `secondary-storage` (holds when always): The Orchestration Cluster needs secondary storage.
- `component.optimize-storage.rdbms` includes `optimize-storage` (holds when `analyze` is `yes` and `storage` is `rdbms`): Optimize requires Elasticsearch or OpenSearch, and the Orchestration Cluster uses a relational database.
- `component.management-database.hub` includes `management-database` (holds when `managementPlane` is `hub`): Camunda Hub persists its data in a relational database.
- `component.management-database.oidc` includes `management-database` (holds when `managementPlane` is `identity` and `signIn` is `oidc`): Management Identity needs its own database with a generic OIDC provider.
- `component.backup.create` includes `backup` (holds when `backup` is `create`): You create a backup bucket.

#### Dependencies

| From                    | To                      | Listed when both are included and | Dependency                                                                                                |
| ----------------------- | ----------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `orchestration-cluster` | `secondary-storage`     | Always                            | Orchestration Cluster → Secondary storage: Exports to, and queries, secondary storage                     |
| `connectors`            | `orchestration-cluster` | Always                            | Connectors → Orchestration Cluster: Activates jobs and starts processes through the APIs                  |
| `orchestration-cluster` | `keycloak`              | Always                            | Orchestration Cluster → Keycloak: Signs in users and applications through OIDC                            |
| `orchestration-cluster` | `oidc-provider`         | Always                            | Orchestration Cluster → Your OIDC provider: Signs in users and applications through OIDC                  |
| `optimize`              | `secondary-storage`     | `storage` is `search`             | Optimize → Secondary storage: Imports exported records from Elasticsearch or OpenSearch                   |
| `optimize`              | `optimize-storage`      | Always                            | Optimize → Elasticsearch or OpenSearch for Optimize: Imports exported records and stores its data         |
| `optimize`              | `management-identity`   | Always                            | Optimize → Management Identity: Reads permissions and tenants                                             |
| `hub`                   | `management-identity`   | Always                            | Camunda Hub → Management Identity: Reads roles and permissions                                            |
| `hub`                   | `management-database`   | Always                            | Camunda Hub → Relational database of the management plane: Persists its data                              |
| `hub`                   | `orchestration-cluster` | Always                            | Camunda Hub → Orchestration Cluster: Deploys to and monitors the clusters                                 |
| `management-identity`   | `keycloak`              | Always                            | Management Identity → Keycloak: Integrates with Keycloak directly                                         |
| `management-identity`   | `oidc-provider`         | Always                            | Management Identity → Your OIDC provider: Signs users in through OIDC                                     |
| `management-identity`   | `management-database`   | Always                            | Management Identity → Relational database of the management plane: Persists users, roles, and permissions |
| `orchestration-cluster` | `backup`                | Always                            | Orchestration Cluster → Backup bucket: Writes backups                                                     |

#### Topology

| `regions` | `zones`  | Topology                                                                                                |
| --------- | -------- | ------------------------------------------------------------------------------------------------------- |
| `1`       | `1-zone` | One region with 3 brokers over three availability zones, replication factor 3.                          |
| `2`       | `4-4`    | 2 regions with 8 brokers, 4-4 by region, and replicas laid out 2-2 by region, replication factor 4.     |
| `3`       | `2-2-1`  | 3 regions with 6 brokers, 2-2-2 by region, and replicas laid out 2-2-1 by region, replication factor 5. |

#### Reference architectures

- `aws-eks-single-region`: Amazon EKS, single region, with Amazon OpenSearch Service. Reference architecture. Documentation: [Amazon EKS: Terraform setup](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/terraform-setup.md), [Amazon EKS: install with Helm](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/eks-helm.md). Terraform and procedure: [aws/kubernetes/eks-single-region](https://github.com/camunda/camunda-deployment-references/tree/main/aws/kubernetes/eks-single-region).
- `aws-eks-single-region-rdbms`: Amazon EKS, single region, with Aurora PostgreSQL. Reference architecture. Documentation: [Amazon EKS: Terraform setup](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/terraform-setup.md), [Amazon EKS: install with Helm](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/eks-helm.md). Terraform and procedure: [aws/kubernetes/eks-single-region-rdbms](https://github.com/camunda/camunda-deployment-references/tree/main/aws/kubernetes/eks-single-region-rdbms).
- `aws-eks-dual-region`: Amazon EKS, dual-region, with Elasticsearch. Reference architecture. Documentation: [Amazon EKS: dual-region](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/dual-region.md), [Dual-region](/self-managed/concepts/multi-region/dual-region.md). Terraform and procedure: [aws/kubernetes/eks-dual-region](https://github.com/camunda/camunda-deployment-references/tree/main/aws/kubernetes/eks-dual-region).
- `aws-eks-multi-region-rdbms`: Amazon EKS, three regions, with Aurora Global Database. Experimental reference architecture. Documentation: [Amazon EKS: multi-region RDBMS](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/multi-region-rdbms.md), [Multi-Region RDBMS](/self-managed/concepts/multi-region/multi-region-rdbms.md). Terraform and procedure: [aws/kubernetes/eks-multi-region-rdbms](https://github.com/camunda/camunda-deployment-references/tree/main/aws/kubernetes/eks-multi-region-rdbms). The reference implementation is explicitly experimental: for learning, evaluation, and design review, not production-ready as published.
- `aws-ecs-single-region`: Amazon ECS with Fargate, single region, with Aurora PostgreSQL. Reference architecture. Documentation: [Amazon ECS: single region](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs.md). Terraform and procedure: [aws/containers/ecs-single-region-fargate](https://github.com/camunda/camunda-deployment-references/tree/main/aws/containers/ecs-single-region-fargate).
- `aws-ecs-dual-region`: Amazon ECS with Fargate, dual-region, with Aurora Global Database. Experimental reference architecture. Documentation: [Amazon ECS: dual-region](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region.md). Terraform and procedure: [aws/containers/ecs-dual-region-fargate](https://github.com/camunda/camunda-deployment-references/tree/main/aws/containers/ecs-dual-region-fargate). Experimental, with a manual failover only. It deploys the Orchestration Cluster and Connectors only.
- `aws-ec2-single-region`: Amazon EC2, single region, with Amazon OpenSearch Service. Reference architecture. Documentation: [Amazon EC2](/self-managed/deployment/manual/cloud-providers/amazon/aws-ec2.md). Terraform and procedure: [aws/compute/ec2-single-region](https://github.com/camunda/camunda-deployment-references/tree/main/aws/compute/ec2-single-region).
- `aws-rosa-single-region`: ROSA, single region, with Elasticsearch. Reference architecture. Documentation: [ROSA: Terraform setup](/self-managed/deployment/helm/cloud-providers/amazon/openshift/terraform-setup.md), [Red Hat OpenShift: install with Helm](/self-managed/deployment/helm/cloud-providers/openshift/redhat-openshift.md). Terraform and procedure: [aws/openshift/rosa-hcp-single-region](https://github.com/camunda/camunda-deployment-references/tree/main/aws/openshift/rosa-hcp-single-region).
- `aws-rosa-dual-region`: ROSA, dual-region, with Elasticsearch. Reference architecture. Documentation: [ROSA: dual-region Terraform setup](/self-managed/deployment/helm/cloud-providers/amazon/openshift/terraform-setup-dual-region.md), [Red Hat OpenShift: dual-region](/self-managed/deployment/helm/cloud-providers/openshift/dual-region.md). Terraform and procedure: [aws/openshift/rosa-hcp-dual-region](https://github.com/camunda/camunda-deployment-references/tree/main/aws/openshift/rosa-hcp-dual-region).
- `azure-aks-single-region`: AKS, single region, with Elasticsearch. Reference architecture. Documentation: [AKS: Terraform setup](/self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/terraform-setup.md), [AKS: install with Helm](/self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/aks-helm.md). Terraform and procedure: [azure/kubernetes/aks-single-region](https://github.com/camunda/camunda-deployment-references/tree/main/azure/kubernetes/aks-single-region).
- `azure-aks-single-region-rdbms`: AKS, single region, with Azure Database for PostgreSQL. Reference architecture. Documentation: [AKS: Terraform setup](/self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/terraform-setup.md), [AKS: install with Helm](/self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/aks-helm.md). Terraform and procedure: [azure/kubernetes/aks-single-region-rdbms](https://github.com/camunda/camunda-deployment-references/tree/main/azure/kubernetes/aks-single-region-rdbms).
- `gcp-gke`: Google GKE, with the Helm chart. Guidance only, no Terraform. Documentation: [Google GKE](/self-managed/deployment/helm/cloud-providers/gcp/google-gke.md), [Kubernetes reference architecture](/self-managed/reference-architecture/kubernetes.md). Terraform and procedure: none. No Terraform reference architecture for Google Cloud: the documentation gives the cluster requirements and the load balancer settings for the Helm chart.

The reference architectures for the answers, in order, and the secondary storage of the Orchestration Cluster:

| `platform` | `regions` | `storage` | Reference architectures         | Match             | Secondary storage of the Orchestration Cluster                       |
| ---------- | --------- | --------- | ------------------------------- | ----------------- | -------------------------------------------------------------------- |
| `eks`      | `1`       | `search`  | `aws-eks-single-region`         | Exact             | Amazon OpenSearch Service                                            |
| `eks`      | `1`       | `rdbms`   | `aws-eks-single-region-rdbms`   | Exact             | Aurora PostgreSQL                                                    |
| `eks`      | `2`       | `search`  | `aws-eks-dual-region`           | Exact             | Elasticsearch, one cluster for each region                           |
| `eks`      | `3`       | `rdbms`   | `aws-eks-multi-region-rdbms`    | Exact             | Aurora Global Database                                               |
| `rosa`     | `1`       | `search`  | `aws-rosa-single-region`        | Exact             | Elasticsearch, deployed with ECK                                     |
| `rosa`     | `1`       | `rdbms`   | `aws-rosa-single-region`        | The nearest match | A relational database (RDBMS)                                        |
| `rosa`     | `2`       | `search`  | `aws-rosa-dual-region`          | Exact             | Elasticsearch, one cluster for each region                           |
| `ecs`      | `1`       | `rdbms`   | `aws-ecs-single-region`         | Exact             | Aurora PostgreSQL                                                    |
| `ecs`      | `2`       | `rdbms`   | `aws-ecs-dual-region`           | Exact             | Aurora Global Database                                               |
| `ec2`      | `1`       | `search`  | `aws-ec2-single-region`         | Exact             | Amazon OpenSearch Service                                            |
| `ec2`      | `1`       | `rdbms`   | `aws-ec2-single-region`         | The nearest match | A relational database (RDBMS)                                        |
| `aks`      | `1`       | `search`  | `azure-aks-single-region`       | Exact             | Elasticsearch, deployed with ECK                                     |
| `aks`      | `1`       | `rdbms`   | `azure-aks-single-region-rdbms` | Exact             | Azure Database for PostgreSQL                                        |
| `gke`      | `1`       | `search`  | `gcp-gke`                       | Exact             | Elasticsearch, OpenSearch, or a relational database that you provide |
| `gke`      | `1`       | `rdbms`   | `gcp-gke`                       | Exact             | Elasticsearch, OpenSearch, or a relational database that you provide |

The gaps of each listed reference, in this order: every gap of the reference whose condition holds. A component condition looks at the components that the inclusion rules include.

- `aws-eks-single-region`:
  - When `regions` is `2`: It covers 1 region, not 2.
  - When `regions` is `3`: It covers 1 region, not 3.
  - When `storage` is `rdbms`: It uses Amazon OpenSearch Service, not A relational database (RDBMS).
  - When component `hub` is included: It doesn't deploy Camunda Hub: add the management plane as a separate release.
  - When `signIn` is `builtin`: It doesn't configure sign-in through Basic authentication with users that Camunda manages: it uses your organization's identity provider or Keycloak.
  - When `backup` is `create`: It doesn't create a backup bucket.
- `aws-eks-single-region-rdbms`:
  - When `regions` is `2`: It covers 1 region, not 2.
  - When `regions` is `3`: It covers 1 region, not 3.
  - When `storage` is `search`: It uses Aurora PostgreSQL, not Elasticsearch or OpenSearch.
  - When component `optimize` is included: It doesn't deploy Optimize: add it as a separate release, with Management Identity and Elasticsearch or OpenSearch.
  - When component `hub` is included: It doesn't deploy Camunda Hub: add the management plane as a separate release.
  - When `signIn` is `builtin`: It doesn't configure sign-in through Basic authentication with users that Camunda manages: it uses your organization's identity provider or Keycloak.
  - When `backup` is `create`: It doesn't create a backup bucket.
- `aws-eks-dual-region`:
  - When `regions` is `1`: It covers 2 regions, not 1.
  - When `regions` is `3`: It covers 2 regions, not 3.
  - When `storage` is `rdbms`: It uses Elasticsearch, one cluster for each region, not A relational database (RDBMS).
  - When component `optimize` is included: It doesn't deploy Optimize: add it as a separate release, with Management Identity and Elasticsearch or OpenSearch.
  - When component `hub` is included: It deploys the Orchestration Cluster only, not Camunda Hub: add the management plane as a separate release in one region.
  - When component `optimize` isn't included and component `hub` isn't included and component `management-identity` is included: It doesn't deploy Management Identity.
  - When `signIn` is `oidc`: It doesn't configure sign-in through your organization's identity provider: it uses Basic authentication with users that Camunda manages.
  - When `signIn` is `keycloak`: It doesn't configure sign-in through Keycloak: it uses Basic authentication with users that Camunda manages.
- `aws-eks-multi-region-rdbms`:
  - When `regions` is `1`: It covers 3 regions, not 1.
  - When `regions` is `2`: It covers 3 regions, not 2.
  - When `storage` is `search`: It uses Aurora Global Database, not Elasticsearch or OpenSearch.
  - When component `optimize` is included: It doesn't deploy Optimize: add it as a separate release, with Management Identity and Elasticsearch or OpenSearch.
  - When component `hub` is included: It deploys the Orchestration Cluster only, not Camunda Hub: add the management plane as a separate release in one region.
  - When component `optimize` isn't included and component `hub` isn't included and component `management-identity` is included: It doesn't deploy Management Identity.
  - When `signIn` is `oidc`: It doesn't configure sign-in through your organization's identity provider: it uses Basic authentication with users that Camunda manages.
  - When `signIn` is `keycloak`: It doesn't configure sign-in through Keycloak: it uses Basic authentication with users that Camunda manages.
  - When `backup` is `create`: It doesn't create a backup bucket.
- `aws-ecs-single-region`:
  - When `regions` is `2`: It covers 1 region, not 2.
  - When `regions` is `3`: It covers 1 region, not 3.
  - When `storage` is `search`: It uses Aurora PostgreSQL, not Elasticsearch or OpenSearch.
  - When component `optimize` is included: It doesn't deploy Optimize: add it as a separate release, with Management Identity and Elasticsearch or OpenSearch.
- `aws-ecs-dual-region`:
  - When `regions` is `1`: It covers 2 regions, not 1.
  - When `regions` is `3`: It covers 2 regions, not 3.
  - When `storage` is `search`: It uses Aurora Global Database, not Elasticsearch or OpenSearch.
  - When component `optimize` is included: It doesn't deploy Optimize: add it as a separate release, with Management Identity and Elasticsearch or OpenSearch.
  - When component `hub` is included: It deploys the Orchestration Cluster only, not Camunda Hub: add the management plane as a separate release in one region.
  - When component `optimize` isn't included and component `hub` isn't included and component `management-identity` is included: It doesn't deploy Management Identity.
  - When `signIn` is `oidc`: It doesn't configure sign-in through your organization's identity provider: it uses Basic authentication with users that Camunda manages.
  - When `signIn` is `keycloak`: It doesn't configure sign-in through Keycloak: it uses Basic authentication with users that Camunda manages.
- `aws-ec2-single-region`:
  - When `regions` is `2`: It covers 1 region, not 2.
  - When `regions` is `3`: It covers 1 region, not 3.
  - When `storage` is `rdbms`: It uses Amazon OpenSearch Service, not A relational database (RDBMS).
  - When component `optimize` is included: It doesn't deploy Optimize: add it as a separate release, with Management Identity and Elasticsearch or OpenSearch.
  - When component `hub` is included: It doesn't deploy Camunda Hub: add the management plane as a separate release.
  - When component `optimize` isn't included and component `hub` isn't included and component `management-identity` is included: It doesn't deploy Management Identity.
  - When `signIn` is `oidc`: It doesn't configure sign-in through your organization's identity provider: it uses Basic authentication with users that Camunda manages.
  - When `signIn` is `keycloak`: It doesn't configure sign-in through Keycloak: it uses Basic authentication with users that Camunda manages.
  - When `backup` is `create`: It doesn't create a backup bucket.
- `aws-rosa-single-region`:
  - When `regions` is `2`: It covers 1 region, not 2.
  - When `regions` is `3`: It covers 1 region, not 3.
  - When `storage` is `rdbms`: It uses Elasticsearch, deployed with ECK, not A relational database (RDBMS).
  - When component `hub` is included: It doesn't deploy Camunda Hub: enable it in the same release with the Hub database, as the single-region OpenShift procedure describes, or add the management plane as a separate release.
  - When `signIn` is `builtin`: It doesn't configure sign-in through Basic authentication with users that Camunda manages: it uses your organization's identity provider or Keycloak.
  - When `backup` is `create`: It doesn't create a backup bucket.
- `aws-rosa-dual-region`:
  - When `regions` is `1`: It covers 2 regions, not 1.
  - When `regions` is `3`: It covers 2 regions, not 3.
  - When `storage` is `rdbms`: It uses Elasticsearch, one cluster for each region, not A relational database (RDBMS).
  - When component `optimize` is included: It doesn't deploy Optimize: add it as a separate release, with Management Identity and Elasticsearch or OpenSearch.
  - When component `hub` is included: It deploys the Orchestration Cluster only, not Camunda Hub: add the management plane as a separate release in one region.
  - When component `optimize` isn't included and component `hub` isn't included and component `management-identity` is included: It doesn't deploy Management Identity.
  - When `signIn` is `oidc`: It doesn't configure sign-in through your organization's identity provider: it uses Basic authentication with users that Camunda manages.
  - When `signIn` is `keycloak`: It doesn't configure sign-in through Keycloak: it uses Basic authentication with users that Camunda manages.
- `azure-aks-single-region`:
  - When `regions` is `2`: It covers 1 region, not 2.
  - When `regions` is `3`: It covers 1 region, not 3.
  - When `storage` is `rdbms`: It uses Elasticsearch, deployed with ECK, not A relational database (RDBMS).
  - When component `hub` is included: It doesn't deploy Camunda Hub: add the management plane as a separate release.
  - When `signIn` is `builtin`: It doesn't configure sign-in through Basic authentication with users that Camunda manages: it uses your organization's identity provider or Keycloak.
  - When `backup` is `create`: It doesn't create a backup bucket.
- `azure-aks-single-region-rdbms`:
  - When `regions` is `2`: It covers 1 region, not 2.
  - When `regions` is `3`: It covers 1 region, not 3.
  - When `storage` is `search`: It uses Azure Database for PostgreSQL, not Elasticsearch or OpenSearch.
  - When component `optimize` is included: It doesn't deploy Optimize: add it as a separate release, with Management Identity and Elasticsearch or OpenSearch.
  - When component `hub` is included: It doesn't deploy Camunda Hub: add the management plane as a separate release.
  - When `signIn` is `builtin`: It doesn't configure sign-in through Basic authentication with users that Camunda manages: it uses your organization's identity provider or Keycloak.
  - When `backup` is `create`: It doesn't create a backup bucket.
- `gcp-gke`:
  - When `regions` is `2`: It covers 1 region, not 2.
  - When `regions` is `3`: It covers 1 region, not 3.

#### Storage guidance

- `storage.same-region` (listed when always): Keep secondary storage in the same region as the Orchestration Cluster, and give it its own backup, monitoring, and scaling plan.
- `storage.search` (listed when `storage` is `search`): Elasticsearch or OpenSearch fits search-heavy, filter-heavy, and dashboard-style queries. You can't migrate to a relational database in place later.
- `storage.rdbms` (listed when `storage` is `rdbms`): A relational database fits teams that operate relational databases already, with moderate query workloads. Validate query performance with production-like data. You can't migrate to Elasticsearch or OpenSearch in place later.
- `storage.retention.years` (listed when `retention` is `years`): You keep finished processes for months or years: plan the capacity of secondary storage for that history, and configure the retention of finished data to match. See [Data retention](/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md), [Sizing your environment](/components/best-practices/architecture/sizing-your-environment.md).
- `storage.retention.weeks` (listed when `retention` is `weeks`): You keep finished processes for days or weeks: configure the retention of finished data to delete them after that. See [Data retention](/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md).
- `storage.retention.optimize` (listed when `retention` is `years` and `analyze` is `yes`): Optimize keeps its own copy of the process data for reports: plan its storage for the same history.
- `storage.backup` (listed when `backup` is `create`): Back up the Orchestration Cluster and its secondary storage together, so that a restore is consistent. See [Backup and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md).

#### Identity

| `signIn`   | Sign-in to the Orchestration Cluster                 | Management Identity, when it's included                                |
| ---------- | ---------------------------------------------------- | ---------------------------------------------------------------------- |
| `builtin`  | Basic authentication, with users and groups in Admin | Connects to your identity provider through OIDC, with its own database |
| `oidc`     | OIDC, with your identity provider                    | Connects to your identity provider through OIDC, with its own database |
| `keycloak` | OIDC, with Keycloak                                  | Integrates with Keycloak directly                                      |

#### Exposure

- `exposure.apis` (listed when always): REST and gRPC APIs: job workers, Connectors, and your applications call them.
- `exposure.external` (listed when `users` is `external`): Your applications call the REST API on behalf of customers or partners, so the APIs are the part that your applications reach.
- `exposure.tasklist` (listed when `tasks` is `yes`): Tasklist: people who work on tasks reach it in the browser, through the load balancer or Ingress.
- `exposure.tasklist.unused` (listed when `tasks` is `no`): Tasklist: deployed with the Orchestration Cluster, but no one works on tasks in it.
- `exposure.operate` (listed when `monitor` is `yes`): Operate: operations teams reach it in the browser to monitor and troubleshoot running processes.
- `exposure.admin` (listed when always): Admin: administrators manage the users, groups, and authorizations of the Orchestration Cluster.

#### Warnings

- `availability.critical.single-region` (listed when `availability` is `critical` and `regions` is `1`): Your availability goal recommends two regions. With one region, you restore from backups after a region loss, which takes hours. To evolve, keep the backup bucket, and move to dual-region when a platform with a dual-region reference fits. See [Multi-region resilience](/self-managed/concepts/multi-region/resilience-tiers.md), [Cold Recovery](/self-managed/concepts/multi-region/cold-recovery.md), [Dual-region](/self-managed/concepts/multi-region/dual-region.md).
- `availability.continuous.regions` (listed when `availability` is `continuous`, except when `regions` is `3`): Processing continues through a region loss only with three regions and Multi-Region RDBMS, which has a reference implementation on Amazon EKS. See [Multi-Region RDBMS](/self-managed/concepts/multi-region/multi-region-rdbms.md).
- `availability.standard.backup` (listed when `regions` is `1` and `backup` is `none`): Without a backup bucket, you can't restore after losing data or a region. See [Backup and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md), [Cold Recovery](/self-managed/concepts/multi-region/cold-recovery.md).
- `regions.dual.identity-provider` (listed when `regions` is `2` and `signIn` is `oidc` or `keycloak`): With OIDC, a failover restores processing only if clients and users can still get tokens: run the identity provider where it survives the loss of either region. The dual-region references configure Basic authentication. See [Dual-region](/self-managed/concepts/multi-region/dual-region.md).
- `regions.dual.optimize` (listed when `regions` is `2` and `analyze` is `yes`): The dual-region reference configuration doesn't export the records that Optimize imports. Configure the Elasticsearch exporter on every broker in both regions. See [Dual-region](/self-managed/concepts/multi-region/dual-region.md).
- `regions.multi.management-plane` (listed when `regions` is `2` or `3` and `managementPlane` is `identity` or `hub`): The multi-region references deploy the Orchestration Cluster only. Deploy the management plane as separate releases. See [Install the deployment topology](/self-managed/deployment/helm/install/topology/index.md).
- `users.builtin` (listed when `users` is `organization` or `external` and `signIn` is `builtin`): With users that Camunda manages, every Orchestration Cluster keeps its own users in Admin. For people across your organization, sign in through your identity provider. See [How identity works in Camunda](/self-managed/components/identity/how-identity-works.md).
- `tasks.http` (listed when `tasks` is `yes` and `tls` is `http`): People who work on tasks sign in to Tasklist in the browser without TLS. Use HTTPS with your certificate and domain.
- `tasks.builtin` (listed when `tasks` is `yes` and `signIn` is `builtin`): Everyone who works on tasks needs a user in Admin of the Orchestration Cluster. To use the accounts that people already have, sign in through your identity provider. See [How identity works in Camunda](/self-managed/components/identity/how-identity-works.md).
- `users.http` (listed when `users` is `organization` or `external` and `tls` is `http`): People outside your team reach Camunda without TLS. Use HTTPS with your certificate and domain.
- `storage.rdbms.optimize` (listed when `storage` is `rdbms` and `analyze` is `yes`): You operate two storage technologies: a relational database for the Orchestration Cluster, and Elasticsearch or OpenSearch for Optimize. See [Secondary storage architecture](/self-managed/reference-architecture/reference-architecture.md#secondary-storage-architecture).
- `platform.operations.mismatch` (listed when `operations` is `containers` and `provider` is `azure` or `gcp`): No reference architecture runs managed containers on your cloud provider without Kubernetes. The recommendation uses Kubernetes.
- `platform.operations.containers.optimize` (listed when `operations` is `containers` and `provider` is `aws` and `analyze` is `yes`, except when `platform` is `ecs`): The Amazon ECS reference architectures don't deploy Optimize, and no guide runs it on Amazon ECS. The recommendation uses Kubernetes.
- `platform.operations.vms` (listed when `operations` is `vms` and `provider` is `aws`, except when `platform` is `ec2`): The reference architecture on virtual machines runs on Amazon EC2, and doesn't support Optimize, Management Identity, or Camunda Hub. The recommendation uses another platform.
- `platform.operations.vms.provider` (listed when `operations` is `vms` and `provider` is `azure` or `gcp`): The reference architecture on virtual machines runs on Amazon EC2, on AWS. The recommendation uses the Kubernetes service of your cloud provider.
- `platform.operations.openshift` (listed when `operations` is `openshift`, except when `platform` is `rosa`): The OpenShift reference architecture runs on ROSA, on AWS. The recommendation uses the Kubernetes service of your cloud provider.

The experimental warning of a listed reference:

- `aws-eks-multi-region-rdbms`: Amazon EKS, three regions, with Aurora Global Database is an experimental reference architecture. The reference implementation is explicitly experimental: for learning, evaluation, and design review, not production-ready as published.
- `aws-ecs-dual-region`: Amazon ECS with Fargate, dual-region, with Aurora Global Database is an experimental reference architecture. Experimental, with a manual failover only. It deploys the Orchestration Cluster and Connectors only.

#### Assumptions

- Every region spreads the brokers over three availability zones. See [High availability](/self-managed/reference-architecture/reference-architecture.md#high-availability-ha).
- One Orchestration Cluster with the default tenant. Physical tenants aren't part of this recommendation. See [Physical tenants](/self-managed/concepts/multi-tenancy/physical-tenants.md).
- The recommendation doesn't size the cluster: size it from your load with benchmarks. See [Sizing your environment](/components/best-practices/architecture/sizing-your-environment.md).
- Databases and Elasticsearch or OpenSearch run as managed services or outside the Camunda clusters wherever the reference architecture allows it. See [Databases](/self-managed/reference-architecture/reference-architecture.md#databases).

#### Downloads

A bundle is the deployment of the architecture as files: a zip that the reference release of [camunda-deployment-references](https://github.com/camunda/camunda-deployment-references) builds, attests, and publishes as a release asset. The docs host no bundle and assemble none. [Download your bundle](/self-managed/reference-architecture/guided/your-architecture.md#download-your-bundle) on the Your architecture page links the zip of the user's choices among the assets of the pinned release, with its SHA-256 and the commands that check its provenance. Don't write a bundle or describe its files yourself, and never link a branch, `/releases/latest`, or another release than the one that the section names.

- When the row says **None**, or the platform has no row, there is no download. Say so, with the reasons of the row, and don't offer one.
- When the row names a bundle, and the list of refusals after the table has a line for that bundle whose condition holds, there is no download either. Say so, with the reasons of every such line, and don't offer one.
- Otherwise, give the name of the bundle and the support status of its bundles, and send the user to [Download your bundle](/self-managed/reference-architecture/guided/your-architecture.md#download-your-bundle) on the page that the link opens. The section looks the choices up in the docs manifest of the release again, and gives the exact download URL of the zip and its SHA-256. Tell the user to check the SHA-256 and the attestation, as the section says, before they deploy. If the section lists reasons instead, the page is right.
- No release of the reference is pinned in these docs yet, so the section offers no download for any choice set: there, Downloads is **None**. Only for a choice set that the two rules above don't refuse, name its bundle as the one that the section links once a release is pinned.

| `platform` | `regions` | `storage` | Bundle                     | Bundle name, or why there is none                                                                                                                                                                                                                                                                   | Support status of the bundles                                            |
| ---------- | --------- | --------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `eks`      | `1`       | `search`  | `eks-single-region`        | Amazon EKS, single region, with Amazon OpenSearch Service                                                                                                                                                                                                                                           | Product documentation only: rendered with the chart, never deployed (72) |
| `eks`      | `1`       | `rdbms`   | `eks-single-region-rdbms`  | Amazon EKS, single region, with Aurora PostgreSQL                                                                                                                                                                                                                                                   | Product documentation only: rendered with the chart, never deployed (36) |
| `eks`      | `2`       | `search`  | `eks-dual-region`          | Amazon EKS, dual-region, with Elasticsearch                                                                                                                                                                                                                                                         | Product documentation only: rendered with the chart, never deployed (2)  |
| `eks`      | `2`       | `rdbms`   | None                       | aws-eks-dual-region: Dual-region deployments support Elasticsearch only: each region populates its own secondary storage through the Camunda exporter, which a relational database cannot serve (docs: concepts/multi-region/dual-region, limitations). Use three regions with RDBMS on Amazon EKS. | -                                                                        |
| `eks`      | `3`       | `search`  | None                       | aws-eks-multi-region-rdbms: The three-region topology shares one relational database between the regions; no reference deploys three regions with Elasticsearch or OpenSearch.                                                                                                                      | -                                                                        |
| `eks`      | `3`       | `rdbms`   | `eks-multi-region-rdbms`   | Amazon EKS, three regions, with Aurora Global Database                                                                                                                                                                                                                                              | Product documentation only: rendered with the chart, never deployed (2)  |
| `rosa`     | `1`       | `search`  | `rosa-single-region`       | ROSA, single region, with Elasticsearch                                                                                                                                                                                                                                                             | Product documentation only: rendered with the chart, never deployed (72) |
| `rosa`     | `1`       | `rdbms`   | `rosa-single-region-rdbms` | ROSA, single region, with PostgreSQL (CloudNativePG)                                                                                                                                                                                                                                                | Product documentation only: rendered with the chart, never deployed (36) |
| `rosa`     | `2`       | `search`  | `rosa-dual-region`         | ROSA, dual-region, with Elasticsearch                                                                                                                                                                                                                                                               | Product documentation only: rendered with the chart, never deployed (2)  |
| `rosa`     | `2`       | `rdbms`   | None                       | aws-eks-dual-region: Dual-region deployments support Elasticsearch only: each region populates its own secondary storage through the Camunda exporter, which a relational database cannot serve (docs: concepts/multi-region/dual-region, limitations). Use three regions with RDBMS on Amazon EKS. | -                                                                        |
| `rosa`     | `3`       | `search`  | None                       | aws-rosa-dual-region: No OpenShift reference spans three regions; the three-region topology is referenced on Amazon EKS only.                                                                                                                                                                       | -                                                                        |
| `rosa`     | `3`       | `rdbms`   | None                       | aws-rosa-dual-region: No OpenShift reference spans three regions; the three-region topology is referenced on Amazon EKS only.                                                                                                                                                                       | -                                                                        |
| `ec2`      | `1`       | `search`  | None                       | aws-ec2-single-region: Amazon EC2 is not Kubernetes.                                                                                                                                                                                                                                                | -                                                                        |
| `ec2`      | `1`       | `rdbms`   | None                       | aws-ec2-single-region: Amazon EC2 is not Kubernetes.                                                                                                                                                                                                                                                | -                                                                        |
| `ec2`      | `2`       | `search`  | None                       | aws-ec2-single-region: Amazon EC2 is not Kubernetes.                                                                                                                                                                                                                                                | -                                                                        |
| `ec2`      | `2`       | `rdbms`   | None                       | aws-ec2-single-region: Amazon EC2 is not Kubernetes.                                                                                                                                                                                                                                                | -                                                                        |
| `ec2`      | `3`       | `search`  | None                       | aws-ec2-single-region: Amazon EC2 is not Kubernetes.                                                                                                                                                                                                                                                | -                                                                        |
| `ec2`      | `3`       | `rdbms`   | None                       | aws-ec2-single-region: Amazon EC2 is not Kubernetes.                                                                                                                                                                                                                                                | -                                                                        |
| `aks`      | `1`       | `search`  | `aks-single-region`        | AKS, single region, with Elasticsearch                                                                                                                                                                                                                                                              | Product documentation only: rendered with the chart, never deployed (72) |
| `aks`      | `1`       | `rdbms`   | `aks-single-region-rdbms`  | AKS, single region, with Azure Database for PostgreSQL                                                                                                                                                                                                                                              | Product documentation only: rendered with the chart, never deployed (36) |
| `aks`      | `2`       | `search`  | None                       | azure-aks-single-region: No Azure reference spans several regions; the multi-region topologies are referenced on Amazon EKS and ROSA.                                                                                                                                                               | -                                                                        |
| `aks`      | `2`       | `rdbms`   | None                       | azure-aks-single-region: No Azure reference spans several regions; the multi-region topologies are referenced on Amazon EKS and ROSA.                                                                                                                                                               | -                                                                        |
| `aks`      | `3`       | `search`  | None                       | azure-aks-single-region: No Azure reference spans several regions; the multi-region topologies are referenced on Amazon EKS and ROSA.                                                                                                                                                               | -                                                                        |
| `aks`      | `3`       | `rdbms`   | None                       | azure-aks-single-region: No Azure reference spans several regions; the multi-region topologies are referenced on Amazon EKS and ROSA.                                                                                                                                                               | -                                                                        |
| `gke`      | `1`       | `search`  | `gke-single-region`        | Google GKE, single region, with Elasticsearch                                                                                                                                                                                                                                                       | Product documentation only: rendered with the chart, never deployed (72) |
| `gke`      | `1`       | `rdbms`   | `gke-single-region-rdbms`  | Google GKE, single region, with Cloud SQL for PostgreSQL                                                                                                                                                                                                                                            | Product documentation only: rendered with the chart, never deployed (36) |
| `gke`      | `2`       | `search`  | None                       | gcp-gke: No Google Cloud reference spans several regions; the multi-region topologies are referenced on Amazon EKS and ROSA.                                                                                                                                                                        | -                                                                        |
| `gke`      | `2`       | `rdbms`   | None                       | gcp-gke: No Google Cloud reference spans several regions; the multi-region topologies are referenced on Amazon EKS and ROSA.                                                                                                                                                                        | -                                                                        |
| `gke`      | `3`       | `search`  | None                       | gcp-gke: No Google Cloud reference spans several regions; the multi-region topologies are referenced on Amazon EKS and ROSA.                                                                                                                                                                        | -                                                                        |
| `gke`      | `3`       | `rdbms`   | None                       | gcp-gke: No Google Cloud reference spans several regions; the multi-region topologies are referenced on Amazon EKS and ROSA.                                                                                                                                                                        | -                                                                        |
| `ecs`      | `1`       | Any       | `ecs-single-region`        | Amazon ECS on Fargate, one region                                                                                                                                                                                                                                                                   | Preview: checked offline, never applied (120)                            |
| `ecs`      | `2`       | Any       | None                       | Two or more regions are a runbook (EVOLVE-DUAL.md), not a bundle: the steps are not all verified and there is no single command for them. (G6, G7, G8)                                                                                                                                              | -                                                                        |
| `ecs`      | `3`       | Any       | None                       | Two or more regions are a runbook (EVOLVE-DUAL.md), not a bundle: the steps are not all verified and there is no single command for them. (G6, G7, G8)                                                                                                                                              | -                                                                        |

The refusals of each bundle: the answers that it refuses, whatever the other answers are. The reasons are the docs manifest's own words.

<!-- vale all.glossary = NO -->

- `aks-single-region` refuses `signIn` is `builtin`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `aks-single-region` refuses `managementPlane` is `none`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design). optimize-needs-management-identity: Optimize reads permissions and tenants from Management Identity. managementPlane=none on aks-single-region: The reference always deploys Management Identity.
- `aks-single-region` refuses `backup` is `create`: backup=create on aks-single-region: The reference creates no backup bucket.
- `aks-single-region` refuses `signIn` is `oidc` and `tls` is `http`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `aks-single-region` refuses `design` is `yes` and `managementPlane` is `identity`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `aks-single-region-rdbms` refuses `signIn` is `builtin`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `aks-single-region-rdbms` refuses `analyze` is `yes`: optimize-needs-search: Optimize needs Elasticsearch or OpenSearch. No Kubernetes reference architecture provisions a search engine next to a relational secondary storage yet (graph component optimize-storage).
- `aks-single-region-rdbms` refuses `managementPlane` is `none`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design). managementPlane=none on aks-single-region-rdbms: The reference always deploys Management Identity.
- `aks-single-region-rdbms` refuses `backup` is `create`: backup=create on aks-single-region-rdbms: The reference creates no backup bucket.
- `aks-single-region-rdbms` refuses `signIn` is `oidc` and `tls` is `http`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `aks-single-region-rdbms` refuses `design` is `yes` and `managementPlane` is `identity`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `eks-dual-region` refuses `signIn` is `keycloak`: signIn=keycloak on eks-dual-region: The dual-region reference runs the Orchestration Cluster with basic authentication only.
- `eks-dual-region` refuses `signIn` is `oidc`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `eks-dual-region` refuses `tls` is `https`: tls=https on eks-dual-region: The dual-region reference exposes no ingress; reach it through port-forward.
- `eks-dual-region` refuses `connect` is `no`: connect=no on eks-dual-region: The dual-region reference always deploys Connectors.
- `eks-dual-region` refuses `analyze` is `yes`: optimize-needs-management-identity: Optimize reads permissions and tenants from Management Identity.
- `eks-dual-region` refuses `design` is `yes`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `eks-dual-region` refuses `managementPlane` is `hub`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `eks-dual-region` refuses `managementPlane` is `identity`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `eks-dual-region` refuses `backup` is `none`: backup=none on eks-dual-region: The dual-region reference always creates the Elasticsearch snapshot bucket.
- `eks-multi-region-rdbms` refuses `signIn` is `keycloak`: signIn=keycloak on eks-multi-region-rdbms: The multi-region reference runs the Orchestration Cluster with basic authentication only.
- `eks-multi-region-rdbms` refuses `signIn` is `oidc`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `eks-multi-region-rdbms` refuses `tls` is `https`: tls=https on eks-multi-region-rdbms: The multi-region reference exposes no ingress; reach it through port-forward.
- `eks-multi-region-rdbms` refuses `connect` is `no`: connect=no on eks-multi-region-rdbms: The multi-region reference always deploys Connectors.
- `eks-multi-region-rdbms` refuses `analyze` is `yes`: optimize-needs-management-identity: Optimize reads permissions and tenants from Management Identity.
- `eks-multi-region-rdbms` refuses `design` is `yes`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `eks-multi-region-rdbms` refuses `managementPlane` is `hub`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `eks-multi-region-rdbms` refuses `managementPlane` is `identity`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `eks-multi-region-rdbms` refuses `backup` is `create`: backup=create on eks-multi-region-rdbms: The multi-region reference creates no backup bucket; the Aurora Global Database keeps its own backups.
- `eks-single-region` refuses `signIn` is `builtin`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `eks-single-region` refuses `managementPlane` is `none`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design). optimize-needs-management-identity: Optimize reads permissions and tenants from Management Identity. managementPlane=none on eks-single-region: The reference always deploys Management Identity.
- `eks-single-region` refuses `backup` is `create`: backup=create on eks-single-region: The reference creates no backup bucket.
- `eks-single-region` refuses `signIn` is `oidc` and `tls` is `http`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `eks-single-region` refuses `design` is `yes` and `managementPlane` is `identity`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `eks-single-region-rdbms` refuses `signIn` is `builtin`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `eks-single-region-rdbms` refuses `analyze` is `yes`: optimize-needs-search: Optimize needs Elasticsearch or OpenSearch. No Kubernetes reference architecture provisions a search engine next to a relational secondary storage yet (graph component optimize-storage).
- `eks-single-region-rdbms` refuses `managementPlane` is `none`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design). managementPlane=none on eks-single-region-rdbms: The reference always deploys Management Identity.
- `eks-single-region-rdbms` refuses `backup` is `create`: backup=create on eks-single-region-rdbms: The reference creates no backup bucket.
- `eks-single-region-rdbms` refuses `signIn` is `oidc` and `tls` is `http`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `eks-single-region-rdbms` refuses `design` is `yes` and `managementPlane` is `identity`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `gke-single-region` refuses `signIn` is `builtin`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `gke-single-region` refuses `managementPlane` is `none`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design). optimize-needs-management-identity: Optimize reads permissions and tenants from Management Identity. managementPlane=none on gke-single-region: The reference always deploys Management Identity.
- `gke-single-region` refuses `backup` is `create`: backup=create on gke-single-region: The reference creates no backup bucket.
- `gke-single-region` refuses `signIn` is `oidc` and `tls` is `http`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `gke-single-region` refuses `design` is `yes` and `managementPlane` is `identity`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `gke-single-region-rdbms` refuses `signIn` is `builtin`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `gke-single-region-rdbms` refuses `analyze` is `yes`: optimize-needs-search: Optimize needs Elasticsearch or OpenSearch. No Kubernetes reference architecture provisions a search engine next to a relational secondary storage yet (graph component optimize-storage).
- `gke-single-region-rdbms` refuses `managementPlane` is `none`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design). managementPlane=none on gke-single-region-rdbms: The reference always deploys Management Identity.
- `gke-single-region-rdbms` refuses `backup` is `create`: backup=create on gke-single-region-rdbms: The reference creates no backup bucket.
- `gke-single-region-rdbms` refuses `signIn` is `oidc` and `tls` is `http`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `gke-single-region-rdbms` refuses `design` is `yes` and `managementPlane` is `identity`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `rosa-dual-region` refuses `signIn` is `keycloak`: signIn=keycloak on rosa-dual-region: The dual-region reference runs the Orchestration Cluster with basic authentication only.
- `rosa-dual-region` refuses `signIn` is `oidc`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `rosa-dual-region` refuses `tls` is `https`: tls=https on rosa-dual-region: The dual-region reference exposes no route; reach it through port-forward.
- `rosa-dual-region` refuses `connect` is `no`: connect=no on rosa-dual-region: The dual-region reference always deploys Connectors.
- `rosa-dual-region` refuses `analyze` is `yes`: optimize-needs-management-identity: Optimize reads permissions and tenants from Management Identity.
- `rosa-dual-region` refuses `design` is `yes`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `rosa-dual-region` refuses `managementPlane` is `hub`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `rosa-dual-region` refuses `managementPlane` is `identity`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `rosa-dual-region` refuses `backup` is `none`: backup=none on rosa-dual-region: The dual-region reference always creates the Elasticsearch snapshot bucket.
- `rosa-single-region` refuses `signIn` is `builtin`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `rosa-single-region` refuses `managementPlane` is `none`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design). optimize-needs-management-identity: Optimize reads permissions and tenants from Management Identity. managementPlane=none on rosa-single-region: The reference always deploys Management Identity.
- `rosa-single-region` refuses `backup` is `create`: backup=create on rosa-single-region: The reference creates no backup bucket.
- `rosa-single-region` refuses `signIn` is `oidc` and `tls` is `http`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `rosa-single-region` refuses `design` is `yes` and `managementPlane` is `identity`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `rosa-single-region-rdbms` refuses `signIn` is `builtin`: management-plane-needs-oidc: Management Identity and Camunda Hub sign users in through OIDC; the built-in sign-in cannot serve them.
- `rosa-single-region-rdbms` refuses `analyze` is `yes`: optimize-needs-search: Optimize needs Elasticsearch or OpenSearch. No Kubernetes reference architecture provisions a search engine next to a relational secondary storage yet (graph component optimize-storage).
- `rosa-single-region-rdbms` refuses `managementPlane` is `none`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design). managementPlane=none on rosa-single-region-rdbms: The reference always deploys Management Identity.
- `rosa-single-region-rdbms` refuses `backup` is `create`: backup=create on rosa-single-region-rdbms: The reference creates no backup bucket.
- `rosa-single-region-rdbms` refuses `signIn` is `oidc` and `tls` is `http`: external-oidc-needs-https: An external OIDC provider only accepts HTTPS redirect URLs (generic/kubernetes/single-region/helm-values/values-oidc-no-domain.yml).
- `rosa-single-region-rdbms` refuses `design` is `yes` and `managementPlane` is `identity`: design-needs-hub: Designing processes in the browser needs Camunda Hub (graph rule component.hub.design).
- `ecs-single-region` refuses `tls` is `http` and `managementPlane` is `hub`: The OIDC provider of the management plane redirects to hostnames declared before it first starts: serve the management plane and the cluster with TLS on hostnames you control. (G3)
- `ecs-single-region` refuses `signIn` is `builtin` and `managementPlane` is `hub`: With the management plane, the cluster signs in against the management plane's OIDC provider (identity = management-plane). A management plane with your own OIDC provider is not wired by compose.sh. (G3)
- `ecs-single-region` refuses `signIn` is `keycloak` and `managementPlane` is `none`: identity = management-plane needs the management plane. (G3)
- `ecs-single-region` refuses `signIn` is `oidc` and `managementPlane` is `hub`: With the management plane, the cluster signs in against the management plane's OIDC provider (identity = management-plane). A management plane with your own OIDC provider is not wired by compose.sh. (G3)

<!-- vale all.glossary = YES -->
