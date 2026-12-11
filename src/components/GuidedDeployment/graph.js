// @ts-check
/**
 * The component and dependency graph of Find your architecture, for one
 * Camunda version. It turns the answers that apply (`engine.resolve().values`)
 * into an architecture: the Camunda components and what each one requires,
 * the topology, the storage, the identity setup, the matching reference
 * architectures, the warnings, and the assumptions.
 *
 * Every derived item names the rule that produced it (`because`), so a
 * recommendation can be traced back to the answers.
 *
 * Sources, for the `next` documentation (Camunda 8.11):
 * - Components and dependencies: `reference-architecture/reference-architecture.md`.
 * - Regions and storage: `concepts/multi-region/resilience-tiers.md`.
 * - Reference architectures: the pages in `references` below, and
 *   camunda/camunda-deployment-references at `main`.
 *
 * Change a rule here, check the page it comes from.
 */

const engine = require("./engine");

/**
 * @typedef {import("./model").Condition} Condition
 * @typedef {import("./model").DiagramContribution} DiagramContribution
 * @typedef {object} Component
 * @property {string} id
 * @property {string} label
 * @property {string} role What it does in the architecture.
 * @property {string[]=} includes What the component bundles.
 * @property {string} href A page about the component.
 * @property {{ rule: string, when?: Condition, because: string }[]} selectedWhen
 *   The component is part of the architecture when one of these holds.
 * @property {DiagramContribution=} diagram
 * @typedef {object} Dependency
 * @property {string} from A component id.
 * @property {string} to A component id.
 * @property {string} label
 * @property {Condition=} when
 * @typedef {"reference" | "experimental" | "guidance"} SupportStatus
 * @typedef {object} Reference
 * @property {string} id
 * @property {string} title
 * @property {string} provider
 * @property {string} platform
 * @property {string[]} regions
 * @property {string[]} storage
 * @property {string} storageLabel The secondary storage the reference uses.
 * @property {SupportStatus} status
 * @property {{ label: string, href: string }[]} docs
 * @property {string | null} repo A directory of camunda/camunda-deployment-references, or null.
 * @property {{ optimize: boolean, managementIdentity: boolean, hub: boolean, auth: string[], backup: boolean }} deploys
 *   What the reference deploys: Optimize, Management Identity, Camunda Hub,
 *   the sign-in it configures (signIn option ids), and a backup bucket.
 * @property {string=} note A limitation that the reference states.
 * @typedef {object} Warning
 * @property {string} id
 * @property {Condition=} when
 * @property {Condition=} unless
 * @property {string} text
 * @property {{ label: string, href: string }[]=} links
 */

/** The Camunda version and documentation version that the rules follow. */
const version = {
  graph: 2,
  camunda: "8.11",
  docs: "next",
};

/** @type {Component[]} */
const components = [
  {
    id: "orchestration-cluster",
    label: "Orchestration Cluster",
    role: "Runs and stores processes. Bundles the engine, the web applications, and the APIs.",
    includes: ["Zeebe", "Operate", "Tasklist", "Admin"],
    href: "/self-managed/reference-architecture/reference-architecture.md#orchestration-cluster",
    selectedWhen: [
      {
        rule: "component.orchestration-cluster.always",
        because: "Every architecture automates processes",
      },
      {
        rule: "component.orchestration-cluster.tasks",
        when: { tasks: ["yes"] },
        because:
          "People work on tasks in Tasklist, which is part of the Orchestration Cluster, not a separate deployment",
      },
      {
        rule: "component.orchestration-cluster.monitor",
        when: { monitor: ["yes"] },
        because:
          "Operations teams monitor and troubleshoot processes in Operate, which is part of the Orchestration Cluster, not a separate deployment",
      },
    ],
    diagram: {
      nodes: [
        { id: "brokers", label: "Zeebe brokers {brokerRange}", in: "oc" },
        { id: "webapps", label: "Operate, Tasklist, and Admin", in: "oc" },
      ],
      edges: [{ from: "web", to: "oc", label: "REST, gRPC, web applications" }],
    },
  },
  {
    id: "connectors",
    label: "Connectors",
    role: "Connects processes to external systems. A separate workload, deployed with the Orchestration Cluster in the same release.",
    href: "/components/connectors/introduction.md",
    selectedWhen: [
      {
        rule: "component.connectors.connect",
        when: { connect: ["yes"] },
        because: "Processes connect to external systems",
      },
    ],
    diagram: {
      nodes: [{ id: "connectors", label: "Connectors", in: "oc" }],
    },
  },
  {
    id: "optimize",
    label: "Optimize",
    role: "Analyzes process performance and builds reports, from data that the Orchestration Cluster exports.",
    href: "/components/optimize/what-is-optimize.md",
    selectedWhen: [
      {
        rule: "component.optimize.analyze",
        when: { analyze: ["yes"] },
        because: "Analysts analyze process performance and build reports",
      },
    ],
    diagram: {
      nodes: [
        { id: "optimize", label: "Optimize", in: "cluster", regions: "first" },
      ],
    },
  },
  {
    id: "hub",
    label: "Camunda Hub",
    role: "Designs processes in the browser and manages Orchestration Clusters centrally.",
    href: "/components/hub/index.md",
    selectedWhen: [
      {
        rule: "component.hub.design",
        when: { design: ["yes"], managementPlane: ["hub"] },
        because:
          "Teams design processes in the browser and manage clusters centrally",
      },
      {
        rule: "component.hub.managementPlane",
        when: { design: ["no"], managementPlane: ["hub"] },
        because: "You chose Camunda Hub in the technical options",
      },
    ],
    diagram: {
      groups: [{ id: "mp", label: "Management plane", regions: "first" }],
      nodes: [{ id: "hub", label: "Camunda Hub", in: "mp" }],
      edges: [{ from: "users", to: "hub", label: "Design and manage" }],
    },
  },
  {
    id: "management-identity",
    label: "Management Identity",
    role: "Signs users in to Camunda Hub and Optimize, and holds their roles and permissions. Separate from Admin in the Orchestration Cluster.",
    href: "/self-managed/components/management-identity/overview.md",
    selectedWhen: [
      {
        rule: "component.management-identity.hub",
        when: { managementPlane: ["hub"] },
        because: "Camunda Hub requires Management Identity",
      },
      {
        rule: "component.management-identity.optimize",
        when: { managementPlane: ["identity"] },
        because: "Optimize requires Management Identity",
      },
    ],
    diagram: {
      groups: [{ id: "mp", label: "Management plane", regions: "first" }],
      nodes: [{ id: "mi", label: "Management Identity", in: "mp" }],
    },
  },
  {
    id: "keycloak",
    label: "Keycloak",
    role: "The identity provider. Management Identity integrates with it directly.",
    href: "/self-managed/components/identity/how-identity-works.md",
    selectedWhen: [
      {
        rule: "component.keycloak.signIn",
        when: { signIn: ["keycloak"] },
        because: "People and applications sign in through Keycloak",
      },
    ],
    diagram: {
      nodes: [
        { id: "idp", label: "Keycloak", in: "cluster", regions: "first" },
      ],
    },
  },
  {
    id: "oidc-provider",
    label: "Your OIDC provider",
    role: "Your organization's identity provider, such as Microsoft Entra ID or Okta. You run it outside this architecture.",
    href: "/self-managed/components/identity/how-identity-works.md",
    selectedWhen: [
      {
        rule: "component.oidc-provider.signIn",
        when: { signIn: ["oidc"] },
        because:
          "People and applications sign in through your identity provider",
      },
    ],
    diagram: {
      nodes: [{ id: "idp", label: "Your OIDC provider", shape: "external" }],
    },
  },
  {
    id: "secondary-storage",
    label: "Secondary storage",
    role: "Holds the data that the web applications and APIs query, and the history of finished processes.",
    href: "/self-managed/concepts/secondary-storage/index.md",
    selectedWhen: [
      {
        rule: "component.secondary-storage.always",
        because: "The Orchestration Cluster needs secondary storage",
      },
    ],
    diagram: {
      nodes: [
        {
          id: "storage",
          label: "{storage}",
          in: "network",
          shape: "db",
          when: { storage: ["search"] },
        },
        {
          id: "storage",
          label: "{storage}",
          in: "network",
          shape: "db",
          regions: "first",
          when: { storage: ["rdbms"] },
        },
      ],
    },
  },
  {
    id: "optimize-storage",
    label: "Elasticsearch or OpenSearch for Optimize",
    role: "Optimize imports the exported records from, and stores its reports in, Elasticsearch or OpenSearch, even when the Orchestration Cluster uses a relational database.",
    href: "/self-managed/reference-architecture/reference-architecture.md#optimize",
    selectedWhen: [
      {
        rule: "component.optimize-storage.rdbms",
        when: { analyze: ["yes"], storage: ["rdbms"] },
        because:
          "Optimize requires Elasticsearch or OpenSearch, and the Orchestration Cluster uses a relational database",
      },
    ],
    diagram: {
      nodes: [
        {
          id: "optstorage",
          label: "Elasticsearch or OpenSearch for Optimize",
          in: "network",
          shape: "db",
          regions: "first",
        },
      ],
    },
  },
  {
    id: "management-database",
    label: "Relational database of the management plane",
    role: "Camunda Hub persists its data in a relational database. Management Identity needs its own database with a generic OIDC provider.",
    href: "/self-managed/reference-architecture/reference-architecture.md#camunda-hub",
    selectedWhen: [
      {
        rule: "component.management-database.hub",
        when: { managementPlane: ["hub"] },
        because: "Camunda Hub persists its data in a relational database",
      },
      {
        rule: "component.management-database.oidc",
        when: { managementPlane: ["identity"], signIn: ["oidc"] },
        because:
          "Management Identity needs its own database with a generic OIDC provider",
      },
    ],
    diagram: {
      nodes: [
        {
          id: "mpdb",
          label: "Relational database of the management plane",
          in: "mp",
          shape: "db",
        },
      ],
    },
  },
  {
    id: "backup",
    label: "Backup bucket",
    role: "Object storage that Camunda writes its backups to and restores from.",
    href: "/self-managed/operational-guides/backup-restore/backup-and-restore.md",
    selectedWhen: [
      {
        rule: "component.backup.create",
        when: { backup: ["create"] },
        because: "You create a backup bucket",
      },
    ],
    diagram: {
      nodes: [
        {
          id: "backup",
          label: "Backup bucket",
          in: "region",
          shape: "bucket",
          regions: "first",
        },
      ],
      edges: [{ from: "oc", to: "backup", label: "Backups", style: "dashed" }],
    },
  },
];

/**
 * What each component needs. An edge is drawn and listed when both ends are
 * part of the architecture and its condition holds.
 *
 * @type {Dependency[]}
 */
const dependencies = [
  {
    from: "orchestration-cluster",
    to: "secondary-storage",
    label: "Exports to, and queries, secondary storage",
  },
  {
    from: "connectors",
    to: "orchestration-cluster",
    label: "Activates jobs and starts processes through the APIs",
  },
  {
    from: "orchestration-cluster",
    to: "keycloak",
    label: "Signs in users and applications through OIDC",
  },
  {
    from: "orchestration-cluster",
    to: "oidc-provider",
    label: "Signs in users and applications through OIDC",
  },
  {
    from: "optimize",
    to: "secondary-storage",
    label: "Imports exported records from Elasticsearch or OpenSearch",
    when: { storage: ["search"] },
  },
  {
    from: "optimize",
    to: "optimize-storage",
    label: "Imports exported records and stores its data",
  },
  {
    from: "optimize",
    to: "management-identity",
    label: "Reads permissions and tenants",
  },
  {
    from: "hub",
    to: "management-identity",
    label: "Reads roles and permissions",
  },
  {
    from: "hub",
    to: "management-database",
    label: "Persists its data",
  },
  {
    from: "hub",
    to: "orchestration-cluster",
    label: "Deploys to and monitors the clusters",
  },
  {
    from: "management-identity",
    to: "keycloak",
    label: "Integrates with Keycloak directly",
  },
  {
    from: "management-identity",
    to: "oidc-provider",
    label: "Signs users in through OIDC",
  },
  {
    from: "management-identity",
    to: "management-database",
    label: "Persists users, roles, and permissions",
  },
  {
    from: "orchestration-cluster",
    to: "backup",
    label: "Writes backups",
  },
];

/** Node ids of the components in the diagram, for dependency edges. */
const DIAGRAM_NODE = {
  "orchestration-cluster": "oc",
  connectors: "connectors",
  optimize: "optimize",
  hub: "hub",
  "management-identity": "mi",
  keycloak: "idp",
  "oidc-provider": "idp",
  "secondary-storage": "storage",
  "optimize-storage": "optstorage",
  "management-database": "mpdb",
  backup: "backup",
};

const DOCS = {
  eksTerraform: {
    label: "Amazon EKS: Terraform setup",
    href: "/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/terraform-setup.md",
  },
  eksHelm: {
    label: "Amazon EKS: install with Helm",
    href: "/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/eks-helm.md",
  },
  eksDual: {
    label: "Amazon EKS: dual-region",
    href: "/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/dual-region.md",
  },
  eksMultiRegion: {
    label: "Amazon EKS: multi-region RDBMS",
    href: "/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/multi-region-rdbms.md",
  },
  ecs: {
    label: "Amazon ECS: single region",
    href: "/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs.md",
  },
  ecsDual: {
    label: "Amazon ECS: dual-region",
    href: "/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region.md",
  },
  ec2: {
    label: "Amazon EC2",
    href: "/self-managed/deployment/manual/cloud-providers/amazon/aws-ec2.md",
  },
  rosa: {
    label: "ROSA: Terraform setup",
    href: "/self-managed/deployment/helm/cloud-providers/amazon/openshift/terraform-setup.md",
  },
  openshift: {
    label: "Red Hat OpenShift: install with Helm",
    href: "/self-managed/deployment/helm/cloud-providers/openshift/redhat-openshift.md",
  },
  rosaDual: {
    label: "ROSA: dual-region Terraform setup",
    href: "/self-managed/deployment/helm/cloud-providers/amazon/openshift/terraform-setup-dual-region.md",
  },
  openshiftDual: {
    label: "Red Hat OpenShift: dual-region",
    href: "/self-managed/deployment/helm/cloud-providers/openshift/dual-region.md",
  },
  aksTerraform: {
    label: "AKS: Terraform setup",
    href: "/self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/terraform-setup.md",
  },
  aksHelm: {
    label: "AKS: install with Helm",
    href: "/self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/aks-helm.md",
  },
  gke: {
    label: "Google GKE",
    href: "/self-managed/deployment/helm/cloud-providers/gcp/google-gke.md",
  },
  kubernetes: {
    label: "Kubernetes reference architecture",
    href: "/self-managed/reference-architecture/kubernetes.md",
  },
  topology: {
    label: "Install the deployment topology",
    href: "/self-managed/deployment/helm/install/topology/index.md",
  },
  hubRelease: {
    label: "Camunda Hub release",
    href: "/self-managed/deployment/helm/install/topology/hub-release.md",
  },
  optimizeRelease: {
    label: "Optimize release",
    href: "/self-managed/deployment/helm/install/topology/optimize-release.md",
  },
  resilience: {
    label: "Multi-region resilience",
    href: "/self-managed/concepts/multi-region/resilience-tiers.md",
  },
  dualRegion: {
    label: "Dual-region",
    href: "/self-managed/concepts/multi-region/dual-region.md",
  },
  multiRegionRdbms: {
    label: "Multi-Region RDBMS",
    href: "/self-managed/concepts/multi-region/multi-region-rdbms.md",
  },
  coldRecovery: {
    label: "Cold Recovery",
    href: "/self-managed/concepts/multi-region/cold-recovery.md",
  },
  backups: {
    label: "Backup and restore",
    href: "/self-managed/operational-guides/backup-restore/backup-and-restore.md",
  },
  retention: {
    label: "Data retention",
    href: "/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md",
  },
  sizing: {
    label: "Sizing your environment",
    href: "/components/best-practices/architecture/sizing-your-environment.md",
  },
  physicalTenants: {
    label: "Physical tenants",
    href: "/self-managed/concepts/multi-tenancy/physical-tenants.md",
  },
};

/**
 * The reference architectures of the `next` documentation, and what each one
 * deploys. A reference matches an architecture when its platform, its region
 * count, and its secondary storage match.
 *
 * @type {Reference[]}
 */
const references = [
  {
    id: "aws-eks-single-region",
    title: "Amazon EKS, single region, with Amazon OpenSearch Service",
    provider: "aws",
    platform: "eks",
    regions: ["1"],
    storage: ["search"],
    storageLabel: "Amazon OpenSearch Service",
    status: "reference",
    docs: [DOCS.eksTerraform, DOCS.eksHelm],
    repo: "aws/kubernetes/eks-single-region",
    deploys: {
      optimize: true,
      managementIdentity: true,
      hub: false,
      auth: ["oidc", "keycloak"],
      backup: false,
    },
  },
  {
    id: "aws-eks-single-region-rdbms",
    title: "Amazon EKS, single region, with Aurora PostgreSQL",
    provider: "aws",
    platform: "eks",
    regions: ["1"],
    storage: ["rdbms"],
    storageLabel: "Aurora PostgreSQL",
    status: "reference",
    docs: [DOCS.eksTerraform, DOCS.eksHelm],
    repo: "aws/kubernetes/eks-single-region-rdbms",
    deploys: {
      optimize: false,
      managementIdentity: true,
      hub: false,
      auth: ["oidc", "keycloak"],
      backup: false,
    },
  },
  {
    id: "aws-eks-dual-region",
    title: "Amazon EKS, dual-region, with Elasticsearch",
    provider: "aws",
    platform: "eks",
    regions: ["2"],
    storage: ["search"],
    storageLabel: "Elasticsearch, one cluster for each region",
    status: "reference",
    docs: [DOCS.eksDual, DOCS.dualRegion],
    repo: "aws/kubernetes/eks-dual-region",
    deploys: {
      optimize: false,
      managementIdentity: false,
      hub: false,
      auth: ["builtin"],
      backup: true,
    },
  },
  {
    id: "aws-eks-multi-region-rdbms",
    title: "Amazon EKS, three regions, with Aurora Global Database",
    provider: "aws",
    platform: "eks",
    regions: ["3"],
    storage: ["rdbms"],
    storageLabel: "Aurora Global Database",
    status: "experimental",
    docs: [DOCS.eksMultiRegion, DOCS.multiRegionRdbms],
    repo: "aws/kubernetes/eks-multi-region-rdbms",
    deploys: {
      optimize: false,
      managementIdentity: false,
      hub: false,
      auth: ["builtin"],
      backup: false,
    },
    note: "The reference implementation is explicitly experimental: for learning, evaluation, and design review, not production-ready as published.",
  },
  {
    id: "aws-ecs-single-region",
    title: "Amazon ECS with Fargate, single region, with Aurora PostgreSQL",
    provider: "aws",
    platform: "ecs",
    regions: ["1"],
    storage: ["rdbms"],
    storageLabel: "Aurora PostgreSQL",
    status: "reference",
    docs: [DOCS.ecs],
    repo: "aws/containers/ecs-single-region-fargate",
    deploys: {
      optimize: false,
      managementIdentity: true,
      hub: true,
      auth: ["builtin", "oidc", "keycloak"],
      backup: true,
    },
  },
  {
    id: "aws-ecs-dual-region",
    title: "Amazon ECS with Fargate, dual-region, with Aurora Global Database",
    provider: "aws",
    platform: "ecs",
    regions: ["2"],
    storage: ["rdbms"],
    storageLabel: "Aurora Global Database",
    status: "experimental",
    docs: [DOCS.ecsDual],
    repo: "aws/containers/ecs-dual-region-fargate",
    deploys: {
      optimize: false,
      managementIdentity: false,
      hub: false,
      auth: ["builtin"],
      backup: true,
    },
    note: "Experimental, with a manual failover only. It deploys the Orchestration Cluster and Connectors only.",
  },
  {
    id: "aws-ec2-single-region",
    title: "Amazon EC2, single region, with Amazon OpenSearch Service",
    provider: "aws",
    platform: "ec2",
    regions: ["1"],
    storage: ["search"],
    storageLabel: "Amazon OpenSearch Service",
    status: "reference",
    docs: [DOCS.ec2],
    repo: "aws/compute/ec2-single-region",
    deploys: {
      optimize: false,
      managementIdentity: false,
      hub: false,
      auth: ["builtin"],
      backup: false,
    },
  },
  {
    id: "aws-rosa-single-region",
    title: "ROSA, single region, with Elasticsearch",
    provider: "aws",
    platform: "rosa",
    regions: ["1"],
    storage: ["search"],
    storageLabel: "Elasticsearch, deployed with ECK",
    status: "reference",
    docs: [DOCS.rosa, DOCS.openshift],
    repo: "aws/openshift/rosa-hcp-single-region",
    deploys: {
      optimize: true,
      managementIdentity: true,
      hub: false,
      auth: ["oidc", "keycloak"],
      backup: false,
    },
  },
  {
    id: "aws-rosa-dual-region",
    title: "ROSA, dual-region, with Elasticsearch",
    provider: "aws",
    platform: "rosa",
    regions: ["2"],
    storage: ["search"],
    storageLabel: "Elasticsearch, one cluster for each region",
    status: "reference",
    docs: [DOCS.rosaDual, DOCS.openshiftDual],
    repo: "aws/openshift/rosa-hcp-dual-region",
    deploys: {
      optimize: false,
      managementIdentity: false,
      hub: false,
      auth: ["builtin"],
      backup: true,
    },
  },
  {
    id: "azure-aks-single-region",
    title: "AKS, single region, with Elasticsearch",
    provider: "azure",
    platform: "aks",
    regions: ["1"],
    storage: ["search"],
    storageLabel: "Elasticsearch, deployed with ECK",
    status: "reference",
    docs: [DOCS.aksTerraform, DOCS.aksHelm],
    repo: "azure/kubernetes/aks-single-region",
    deploys: {
      optimize: true,
      managementIdentity: true,
      hub: false,
      auth: ["oidc", "keycloak"],
      backup: false,
    },
  },
  {
    id: "azure-aks-single-region-rdbms",
    title: "AKS, single region, with Azure Database for PostgreSQL",
    provider: "azure",
    platform: "aks",
    regions: ["1"],
    storage: ["rdbms"],
    storageLabel: "Azure Database for PostgreSQL",
    status: "reference",
    docs: [DOCS.aksTerraform, DOCS.aksHelm],
    repo: "azure/kubernetes/aks-single-region-rdbms",
    deploys: {
      optimize: false,
      managementIdentity: true,
      hub: false,
      auth: ["oidc", "keycloak"],
      backup: false,
    },
  },
  {
    id: "gcp-gke",
    title: "Google GKE, with the Helm chart",
    provider: "gcp",
    platform: "gke",
    regions: ["1"],
    storage: ["search", "rdbms"],
    storageLabel:
      "Elasticsearch, OpenSearch, or a relational database that you provide",
    status: "guidance",
    docs: [DOCS.gke, DOCS.kubernetes],
    repo: null,
    deploys: {
      optimize: false,
      managementIdentity: false,
      hub: false,
      auth: [],
      backup: false,
    },
    note: "No Terraform reference architecture for Google Cloud: the documentation gives the cluster requirements and the load balancer settings for the Helm chart.",
  },
];

/** @type {Record<string, string>} */
const STATUS_TEXT = {
  reference: "Reference architecture",
  experimental: "Experimental reference architecture",
  guidance: "Guidance only, no Terraform",
};

/**
 * Warnings about the answers. Each holds when `when` holds and `unless`
 * doesn't, on the answers that apply.
 *
 * @type {Warning[]}
 */
const warnings = [
  {
    id: "availability.critical.single-region",
    when: { availability: ["critical"], regions: ["1"] },
    text: "Your availability goal recommends two regions. With one region, you restore from backups after a region loss, which takes hours. To evolve, keep the backup bucket, and move to dual-region when a platform with a dual-region reference fits.",
    links: [DOCS.resilience, DOCS.coldRecovery, DOCS.dualRegion],
  },
  {
    id: "availability.continuous.regions",
    when: { availability: ["continuous"] },
    unless: { regions: ["3"] },
    text: "Processing continues through a region loss only with three regions and Multi-Region RDBMS, which has a reference implementation on Amazon EKS.",
    links: [DOCS.multiRegionRdbms],
  },
  {
    id: "availability.standard.backup",
    when: { regions: ["1"], backup: ["none"] },
    text: "Without a backup bucket, you can't restore after losing data or a region.",
    links: [DOCS.backups, DOCS.coldRecovery],
  },
  {
    id: "regions.dual.identity-provider",
    when: { regions: ["2"], signIn: ["oidc", "keycloak"] },
    text: "With OIDC, a failover restores processing only if clients and users can still get tokens: run the identity provider where it survives the loss of either region. The dual-region references configure Basic authentication.",
    links: [DOCS.dualRegion],
  },
  {
    id: "regions.dual.optimize",
    when: { regions: ["2"], analyze: ["yes"] },
    text: "The dual-region reference configuration doesn't export the records that Optimize imports. Configure the Elasticsearch exporter on every broker in both regions.",
    links: [DOCS.dualRegion],
  },
  {
    id: "regions.multi.management-plane",
    when: { regions: ["2", "3"], managementPlane: ["identity", "hub"] },
    text: "The multi-region references deploy the Orchestration Cluster only. Deploy the management plane as separate releases.",
    links: [DOCS.topology],
  },
  {
    id: "users.builtin",
    when: { users: ["organization", "external"], signIn: ["builtin"] },
    text: "With users that Camunda manages, every Orchestration Cluster keeps its own users in Admin. For people across your organization, sign in through your identity provider.",
    links: [
      {
        label: "How identity works in Camunda",
        href: "/self-managed/components/identity/how-identity-works.md",
      },
    ],
  },
  {
    id: "tasks.http",
    when: { tasks: ["yes"], tls: ["http"] },
    text: "People who work on tasks sign in to Tasklist in the browser without TLS. Use HTTPS with your certificate and domain.",
  },
  {
    id: "tasks.builtin",
    when: { tasks: ["yes"], signIn: ["builtin"] },
    text: "Everyone who works on tasks needs a user in Admin of the Orchestration Cluster. To use the accounts that people already have, sign in through your identity provider.",
    links: [
      {
        label: "How identity works in Camunda",
        href: "/self-managed/components/identity/how-identity-works.md",
      },
    ],
  },
  {
    id: "users.http",
    when: { users: ["organization", "external"], tls: ["http"] },
    text: "People outside your team reach Camunda without TLS. Use HTTPS with your certificate and domain.",
  },
  {
    id: "storage.rdbms.optimize",
    when: { storage: ["rdbms"], analyze: ["yes"] },
    text: "You operate two storage technologies: a relational database for the Orchestration Cluster, and Elasticsearch or OpenSearch for Optimize.",
    links: [
      {
        label: "Secondary storage architecture",
        href: "/self-managed/reference-architecture/reference-architecture.md#secondary-storage-architecture",
      },
    ],
  },
  {
    id: "platform.operations.mismatch",
    when: { operations: ["containers"], provider: ["azure", "gcp"] },
    text: "No reference architecture runs managed containers on your cloud provider without Kubernetes. The recommendation uses Kubernetes.",
  },
  {
    id: "platform.operations.containers.optimize",
    when: { operations: ["containers"], provider: ["aws"], analyze: ["yes"] },
    unless: { platform: ["ecs"] },
    text: "The Amazon ECS reference architectures don't deploy Optimize, and no guide runs it on Amazon ECS. The recommendation uses Kubernetes.",
  },
  {
    id: "platform.operations.vms",
    when: { operations: ["vms"], provider: ["aws"] },
    unless: { platform: ["ec2"] },
    text: "The reference architecture on virtual machines runs on Amazon EC2, and doesn't support Optimize, Management Identity, or Camunda Hub. The recommendation uses another platform.",
  },
  {
    id: "platform.operations.vms.provider",
    when: { operations: ["vms"], provider: ["azure", "gcp"] },
    text: "The reference architecture on virtual machines runs on Amazon EC2, on AWS. The recommendation uses the Kubernetes service of your cloud provider.",
  },
  {
    id: "platform.operations.openshift",
    when: { operations: ["openshift"] },
    unless: { platform: ["rosa"] },
    text: "The OpenShift reference architecture runs on ROSA, on AWS. The recommendation uses the Kubernetes service of your cloud provider.",
  },
];

/**
 * Storage guidance: what the answers mean for the data.
 *
 * @type {Warning[]}
 */
const storageGuidance = [
  {
    id: "storage.same-region",
    text: "Keep secondary storage in the same region as the Orchestration Cluster, and give it its own backup, monitoring, and scaling plan.",
  },
  {
    id: "storage.search",
    when: { storage: ["search"] },
    text: "Elasticsearch or OpenSearch fits search-heavy, filter-heavy, and dashboard-style queries. You can't migrate to a relational database in place later.",
  },
  {
    id: "storage.rdbms",
    when: { storage: ["rdbms"] },
    text: "A relational database fits teams that operate relational databases already, with moderate query workloads. Validate query performance with production-like data. You can't migrate to Elasticsearch or OpenSearch in place later.",
  },
  {
    id: "storage.retention.years",
    when: { retention: ["years"] },
    text: "You keep finished processes for months or years: plan the capacity of secondary storage for that history, and configure the retention of finished data to match.",
    links: [DOCS.retention, DOCS.sizing],
  },
  {
    id: "storage.retention.weeks",
    when: { retention: ["weeks"] },
    text: "You keep finished processes for days or weeks: configure the retention of finished data to delete them after that.",
    links: [DOCS.retention],
  },
  {
    id: "storage.retention.optimize",
    when: { retention: ["years"], analyze: ["yes"] },
    text: "Optimize keeps its own copy of the process data for reports: plan its storage for the same history.",
  },
  {
    id: "storage.backup",
    when: { backup: ["create"] },
    text: "Back up the Orchestration Cluster and its secondary storage together, so that a restore is consistent.",
    links: [DOCS.backups],
  },
];

/**
 * Who reaches which interface of the Orchestration Cluster. The capabilities
 * change what is used and exposed, not what is deployed.
 *
 * @type {Warning[]}
 */
const exposure = [
  {
    id: "exposure.apis",
    text: "REST and gRPC APIs: job workers, Connectors, and your applications call them.",
  },
  {
    id: "exposure.external",
    when: { users: ["external"] },
    text: "Your applications call the REST API on behalf of customers or partners, so the APIs are the part that your applications reach.",
  },
  {
    id: "exposure.tasklist",
    when: { tasks: ["yes"] },
    text: "Tasklist: people who work on tasks reach it in the browser, through the load balancer or Ingress.",
  },
  {
    id: "exposure.tasklist.unused",
    when: { tasks: ["no"] },
    text: "Tasklist: deployed with the Orchestration Cluster, but no one works on tasks in it.",
  },
  {
    id: "exposure.operate",
    when: { monitor: ["yes"] },
    text: "Operate: operations teams reach it in the browser to monitor and troubleshoot running processes.",
  },
  {
    id: "exposure.admin",
    text: "Admin: administrators manage the users, groups, and authorizations of the Orchestration Cluster.",
  },
];

/** What every recommendation assumes. */
const assumptions = [
  {
    text: "Every region spreads the brokers over three availability zones.",
    links: [
      {
        label: "High availability",
        href: "/self-managed/reference-architecture/reference-architecture.md#high-availability-ha",
      },
    ],
  },
  {
    text: "One Orchestration Cluster with the default tenant. Physical tenants aren't part of this recommendation.",
    links: [DOCS.physicalTenants],
  },
  {
    text: "The recommendation doesn't size the cluster: size it from your load with benchmarks.",
    links: [DOCS.sizing],
  },
  {
    text: "Databases and Elasticsearch or OpenSearch run as managed services or outside the Camunda clusters wherever the reference architecture allows it.",
    links: [
      {
        label: "Databases",
        href: "/self-managed/reference-architecture/reference-architecture.md#databases",
      },
    ],
  },
];

/**
 * Whether a guarded item holds on the answers.
 *
 * @param {{ when?: Condition, unless?: Condition }} item
 * @param {Record<string, string>} values
 */
function active(item, values) {
  return (
    engine.holds(item.when, values, "strict") &&
    (!item.unless || !engine.holds(item.unless, values, "strict"))
  );
}

/**
 * A sign-in option as it reads inside a sentence.
 *
 * @param {string} id
 */
function signInPhrase(id) {
  const option = engine.findOption("signIn", id);
  return option?.phrase ?? option?.label ?? id;
}

/**
 * What to do when a reference doesn't deploy Camunda Hub: only the single-region
 * OpenShift procedure enables Hub in the Orchestration Cluster release. The
 * multi-region references deploy the Orchestration Cluster only.
 *
 * @param {Reference} reference
 */
function hubGap(reference) {
  if (!reference.regions.includes("1")) {
    return "It deploys the Orchestration Cluster only, not Camunda Hub: add the management plane as a separate release in one region.";
  }
  return reference.platform === "rosa"
    ? "It doesn't deploy Camunda Hub: enable it in the same release with the Hub database, as the single-region OpenShift procedure describes, or add the management plane as a separate release."
    : "It doesn't deploy Camunda Hub: add the management plane as a separate release.";
}

/**
 * The gaps between what a reference architecture deploys and an
 * architecture: the region count, the storage, the components, the sign-in,
 * and the backup bucket.
 *
 * @param {Reference} reference
 * @param {Record<string, string>} values
 * @param {string[]} componentIds
 */
function referenceGaps(reference, values, componentIds) {
  /** @type {string[]} */
  const gaps = [];
  if (!reference.regions.includes(values.regions)) {
    gaps.push(
      `It covers ${reference.regions.join(" or ")} region${
        reference.regions.includes("1") && reference.regions.length === 1
          ? ""
          : "s"
      }, not ${values.regions}.`
    );
  }
  if (!reference.storage.includes(values.storage)) {
    gaps.push(
      `It uses ${reference.storageLabel}, not ${
        engine.findOption("storage", values.storage)?.label ?? values.storage
      }.`
    );
  }
  if (reference.status !== "guidance") {
    if (componentIds.includes("optimize") && !reference.deploys.optimize) {
      gaps.push(
        "It doesn't deploy Optimize: add it as a separate release, with Management Identity and Elasticsearch or OpenSearch."
      );
    }
    if (componentIds.includes("hub") && !reference.deploys.hub) {
      gaps.push(hubGap(reference));
    } else if (
      componentIds.includes("management-identity") &&
      !reference.deploys.managementIdentity &&
      !(componentIds.includes("optimize") && !reference.deploys.optimize)
    ) {
      gaps.push("It doesn't deploy Management Identity.");
    }
    if (values.signIn && !reference.deploys.auth.includes(values.signIn)) {
      gaps.push(
        `It doesn't configure sign-in through ${signInPhrase(
          values.signIn
        )}: it uses ${reference.deploys.auth.map(signInPhrase).join(" or ")}.`
      );
    }
    if (values.backup === "create" && !reference.deploys.backup) {
      gaps.push("It doesn't create a backup bucket.");
    }
  }
  return gaps;
}

/**
 * The reference architectures for the answers: the ones that match the
 * platform, region count, and storage, or else the nearest ones on the same
 * platform. Each comes with the gaps between what it deploys and the
 * architecture.
 *
 * @param {Record<string, string>} values
 * @param {string[]} componentIds
 */
function matchReferences(values, componentIds) {
  const onPlatform = references.filter((r) => r.platform === values.platform);
  const exact = onPlatform.filter(
    (r) =>
      r.regions.includes(values.regions) && r.storage.includes(values.storage)
  );
  const sameRegions = onPlatform.filter((r) =>
    r.regions.includes(values.regions)
  );
  const match = exact.length > 0 ? "exact" : "nearest";
  const chosen =
    exact.length > 0
      ? exact
      : sameRegions.length > 0
        ? sameRegions
        : onPlatform;
  return chosen.map((reference) => {
    const gaps = referenceGaps(reference, values, componentIds);
    return {
      id: reference.id,
      title: reference.title,
      status: reference.status,
      statusText: STATUS_TEXT[reference.status],
      match,
      docs: reference.docs,
      repo: reference.repo,
      ...(reference.note ? { note: reference.note } : {}),
      gaps,
    };
  });
}

/**
 * What the reference architectures of a platform cover, as one sentence for
 * the platform question.
 *
 * @param {string} platform
 */
function platformSupport(platform) {
  const list = references.filter((r) => r.platform === platform);
  if (list.length === 0) return "No reference architecture.";
  if (list.every((r) => r.status === "guidance")) {
    return "Guidance only: no Terraform reference architecture.";
  }
  const items = list.map((r) => {
    const scope = r.title.slice(r.title.indexOf(",") + 2);
    return r.status === "experimental" ? `${scope} (experimental)` : scope;
  });
  return `Reference architectures: ${items.join("; ")}.`;
}

/**
 * The topology of the answers: the regions, and the brokers and replicas of
 * the zone layout.
 *
 * @param {Record<string, string>} values
 */
function topology(values) {
  const regionCount =
    engine.findOption("regions", values.regions)?.regionCount ?? 1;
  const zones = engine.findOption("zones", values.zones);
  const layout = zones?.zoneLayout ?? [3];
  const replicas = zones?.zoneReplicas ?? layout;
  const brokers = layout.reduce((a, b) => a + b, 0);
  const replicationFactor = replicas.reduce((a, b) => a + b, 0);
  return {
    regions: regionCount,
    zones: zones?.zoneLabel ?? layout.join("-"),
    brokers,
    brokersPerRegion: layout,
    replicasPerRegion: replicas,
    replicationFactor,
    text:
      regionCount === 1
        ? `One region with ${brokers} brokers over three availability zones, replication factor ${replicationFactor}.`
        : `${regionCount} regions with ${brokers} brokers, ${layout.join(
            "-"
          )} by region, and replicas laid out ${replicas.join(
            "-"
          )} by region, replication factor ${replicationFactor}.`,
  };
}

/**
 * How people and applications sign in to the Orchestration Cluster and to
 * Management Identity, when the architecture has it.
 *
 * @param {Record<string, string>} values
 * @param {string[]} componentIds
 */
function identity(values, componentIds) {
  return {
    orchestrationCluster:
      values.signIn === "builtin"
        ? "Basic authentication, with users and groups in Admin"
        : values.signIn === "keycloak"
          ? "OIDC, with Keycloak"
          : "OIDC, with your identity provider",
    managementIdentity: componentIds.includes("management-identity")
      ? values.signIn === "keycloak"
        ? "Integrates with Keycloak directly"
        : "Connects to your identity provider through OIDC, with its own database"
      : null,
  };
}

/**
 * The architecture of a set of choices.
 *
 * @param {import("./engine").Choices} choices
 */
function derive(choices) {
  const resolution = engine.resolve(choices);
  const { values } = resolution;

  const selected = components
    .map((component) => {
      const rules = component.selectedWhen.filter((s) => active(s, values));
      return rules.length === 0
        ? undefined
        : {
            id: component.id,
            label: component.label,
            role: component.role,
            ...(component.includes ? { includes: component.includes } : {}),
            href: component.href,
            because: rules.map((r) => ({ rule: r.rule, text: r.because })),
          };
    })
    .filter((c) => c !== undefined);
  const ids = selected.map((c) => c.id);

  const edges = dependencies
    .filter(
      (d) => ids.includes(d.from) && ids.includes(d.to) && active(d, values)
    )
    .map((d) => ({ from: d.from, to: d.to, label: d.label }));

  const matched = values.platform ? matchReferences(values, ids) : [];
  const primary = references.find((r) => r.id === matched[0]?.id);
  const storageLabel =
    primary && primary.storage.includes(values.storage)
      ? primary.storageLabel
      : (engine.findOption("storage", values.storage)?.label ??
        "Secondary storage");

  const derivedWarnings = [...warnings]
    .filter((w) => active(w, values))
    .map((w) => ({ id: w.id, text: w.text, links: w.links ?? [] }));
  for (const reference of matched) {
    if (reference.status === "experimental") {
      derivedWarnings.push({
        id: `reference.${reference.id}.experimental`,
        text: `${reference.title} is an experimental reference architecture. ${reference.note ?? ""}`.trim(),
        links: reference.docs,
      });
    }
  }

  return {
    version,
    choices: resolution.chosen,
    answers: values,
    components: selected,
    dependencies: edges,
    topology: topology(values),
    storage: {
      orchestrationCluster: storageLabel,
      guidance: storageGuidance
        .filter((g) => active(g, values))
        .map((g) => ({ id: g.id, text: g.text, links: g.links ?? [] })),
    },
    exposure: exposure
      .filter((e) => active(e, values))
      .map((e) => ({ id: e.id, text: e.text })),
    identity: identity(values, ids),
    references: matched,
    warnings: derivedWarnings,
    assumptions,
  };
}

/**
 * The diagram contributions of the components of an architecture, with
 * their dependencies as edges.
 *
 * @param {ReturnType<typeof derive>} architecture
 * @returns {DiagramContribution[]}
 */
function diagramContributions(architecture) {
  const ids = architecture.components.map((c) => c.id);
  const parts = components
    .filter((c) => ids.includes(c.id) && c.diagram)
    .map((c) => /** @type {DiagramContribution} */ (c.diagram));
  const edges = architecture.dependencies
    .filter((d) => d.to !== "backup")
    .map((d) => ({
      from: DIAGRAM_NODE[/** @type {keyof typeof DIAGRAM_NODE} */ (d.from)],
      to: DIAGRAM_NODE[/** @type {keyof typeof DIAGRAM_NODE} */ (d.to)],
      ...(d.to === "keycloak" || d.to === "oidc-provider"
        ? { label: "Sign-in", style: /** @type {"dashed"} */ ("dashed") }
        : {}),
    }));
  return [...parts, { edges }];
}

module.exports = {
  version,
  components,
  dependencies,
  references,
  warnings,
  storageGuidance,
  exposure,
  assumptions,
  STATUS_TEXT,
  active,
  matchReferences,
  referenceGaps,
  topology,
  identity,
  platformSupport,
  derive,
  diagramContributions,
};
