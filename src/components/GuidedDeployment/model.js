// @ts-check
/**
 * The model of Find your architecture: every step, question, and option, and
 * the rules between them. The component graph (`graph.js`) derives the
 * architecture from the answers.
 *
 * The flow is component first. Six discovery questions ask what the business
 * needs: capabilities, users, sign-in, availability, retention, and how the
 * team prefers to run software. Then the reader picks a platform, and refines
 * the supported technical options. The recommendation follows from them all.
 *
 * This file is the single source of truth. The choice panels, the conditional
 * content, the progress indicator, the "Your architecture" page, and the
 * published model are all generated from it and from `graph.js`. The rules
 * follow the `next` documentation (Camunda 8.11): change a rule, check the
 * page it comes from.
 *
 * Vocabulary
 * ----------
 * - A **step** is a band of the flow, such as Availability. It has a page and
 *   asks zero or more questions, in order. Its `phase` is `discover`,
 *   `platform`, `refine`, or `recommend`.
 * - A **question** is one decision, such as "Which cloud provider do you
 *   use?". Its id is also the query string key of a shareable link
 *   (`?provider=azure`). A question with `kind: "toggle"` is a yes or no
 *   question that the page shows as one checkbox of its step.
 * - An **option** is one answer. Its id is the query string value.
 * - A **condition** maps question ids to the option ids that satisfy it:
 *   `{ platform: ["eks", "rosa"] }` means "platform is Amazon EKS or ROSA".
 *   Several keys must all hold.
 *
 * Rules
 * -----
 * Rules only look backwards: a question can depend on the questions before it
 * in `questionOrder`, never on later ones. The engine resolves the questions in
 * order, so changing an early choice can disable a later one, which is then
 * replaced by its nearest alternative, or cleared, and reported. A test
 * enforces the direction.
 *
 * - `question.appliesWhen`: the question is asked only when the condition holds.
 *   Otherwise it's shown as not applicable, with `notApplicableReason`.
 * - `option.requires`: a list of requirements. Each has `needs` (a condition),
 *   an optional `when` (the requirement holds only when that condition holds),
 *   and an optional `reason`. The default reason is "Requires <option labels>".
 * - `option.excludes`: a condition on later questions. While this option is
 *   selected, the options it names are disabled with "Not available with <this
 *   option>".
 * - `option.unavailable`: a fixed reason why the option can't be chosen at all.
 *   It's still shown, greyed out.
 * - `option.defaultWhen`: conditions on earlier answers under which the option
 *   is the recommended answer. The first enabled option with a condition that
 *   holds applies until the reader chooses.
 * - `option.default`: the answer that applies when no option is recommended. If
 *   a question has no usable default and only one option is left, that option
 *   applies.
 * - `option.nearest`: the options that replace this one, in order, when the
 *   reader picked it and a change disables it. The first enabled one wins.
 * - `option.implies`: choices that a link with this option implies when it
 *   leaves them out, such as the operations preference of a platform.
 *
 * Unanswered questions never disable anything: the default view of a page
 * shows every option and all content.
 *
 * Diagram contributions
 * ---------------------
 * `base.diagram`, `option.diagram`, and the components of `graph.js`
 * contribute `groups` (labels for the containers in `groups` below), `nodes`,
 * and `edges`. Each entry can carry `when` (a condition that must hold) and
 * `unless` (a condition that must not hold), evaluated on the resolved
 * answers, defaults included.
 *
 * - Nodes and groups inside a per-region group (region, network, cluster,
 *   Orchestration Cluster) repeat in every region. `regions: "first"` or
 *   `"others"` limits them.
 * - Edges between two per-region items connect them inside each region. When
 *   one end exists in a single region, such as the backup bucket, every
 *   instance of the other end connects to it. With `cross: "mesh"`, an edge
 *   connects every pair of regions instead, and with `cross: "fromFirst"` the
 *   first region to each of the others.
 * - Labels can use `{region}` (A, B, C), `{zone}` (zone-a), `{brokers}`, and
 *   `{brokerRange}` (zone-a_0 to zone-a_2), taken from the zone layout.
 * - Node shapes: `box` (default), `db` (cylinder), `external` (outside the
 *   cloud, dashed), and `bucket`.
 */

/**
 * @typedef {Record<string, string[]>} Condition
 * @typedef {{ needs: Condition, when?: Condition, reason?: string }} Requirement
 * @typedef {{ id: string, label?: string, parent?: string, regions?: "first" | "others", when?: Condition, unless?: Condition }} GroupContribution
 * @typedef {{ id: string, label: string, in?: string, shape?: "box" | "db" | "external" | "bucket", regions?: "first" | "others", when?: Condition, unless?: Condition }} NodeContribution
 * @typedef {{ from: string, to: string, label?: string, style?: "solid" | "dashed", twoWay?: boolean, cross?: "mesh" | "fromFirst", when?: Condition, unless?: Condition }} EdgeContribution
 * @typedef {{ groups?: GroupContribution[], nodes?: NodeContribution[], edges?: EdgeContribution[] }} DiagramContribution
 * @typedef {{ step: string, text: string, when?: Condition, unless?: Condition }} BomNote
 * @typedef {{ label: string, href: string }} ConceptLink
 * @typedef {object} Option
 * @property {string} id
 * @property {string} label
 * @property {string=} description
 * @property {string=} phrase How the option reads inside a sentence, when its label doesn't.
 * @property {boolean=} default
 * @property {Condition[]=} defaultWhen
 * @property {string[]=} nearest
 * @property {Record<string, string>=} implies Choices that a link with this option implies when it leaves them out.
 * @property {string=} unavailable
 * @property {Requirement[]=} requires
 * @property {Condition=} excludes
 * @property {DiagramContribution=} diagram
 * @property {BomNote[]=} bom
 * @property {number=} regionCount Only for the regions question.
 * @property {number[]=} zoneLayout Only for the zones question: brokers for each zone.
 * @property {number[]=} zoneReplicas Only for the zones question: replicas of every partition in each zone. Their sum is the replication factor.
 * @property {string=} zoneLabel Only for the zones question.
 * @typedef {object} Question
 * @property {string} id
 * @property {string} step
 * @property {string} label
 * @property {string=} short A short name for notices and the progress, such as "Platform".
 * @property {"choice" | "toggle"=} kind
 * @property {string} page The page that holds the choice panel of the question.
 * @property {Condition=} appliesWhen
 * @property {string=} notApplicableReason
 * @property {ConceptLink[]=} concepts Links to concept pages, shown at the end of the question, or of the step of a toggle. The guided pages link to supporting docs this way only.
 * @property {Option[]} options
 * @typedef {object} Step
 * @property {string} id
 * @property {string} title
 * @property {"discover" | "recommend" | "platform" | "refine"} phase
 * @property {string} page
 * @property {string=} label For a step of toggles: the question that the checkboxes answer together.
 * @property {string[]=} always For a step of toggles: what every architecture includes, shown checked.
 * @property {string[]} questions
 * @typedef {object} Page
 * @property {string} id
 * @property {string} path Path below `reference-architecture/guided/`, without the extension.
 * @property {string} title
 * @property {string=} step
 * @property {Condition=} shownWhen The flow skips the page unless the condition holds.
 * @typedef {object} Example
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {Record<string, string>} choices
 * @typedef {{ key?: string, values?: Record<string, string> }} LegacyKey
 */

const pin = require("./release.pin.json");

/**
 * The requirements of the options of a question that the Kubernetes bundles
 * of the pinned reference release refuse whatever the other answers are: a
 * refusal of a target on that question alone (`download.refusalsOf`). The
 * target is the platform, region count, and storage of its selector key, so
 * the option needs one of the other platforms there. The reason is the
 * manifest's, without its `answer on target:` prefix.
 *
 * @param {string} questionId
 * @returns {Record<string, Requirement[]>} By option id.
 */
function bundleRequirements(questionId) {
  const family = pin.families["kubernetes-production-bundles"];
  /** @type {Map<string, { option: string, regions: string, storage: string[], reason: string, platforms: string[] }>} */
  const refused = new Map();
  for (const { key, target } of family.selector) {
    if (!target) continue;
    const [platform, regions, storage] = JSON.parse(key);
    for (const { when, reasons } of family.targets[target].refusals) {
      const keys = Object.keys(when);
      if (keys.length !== 1 || keys[0] !== questionId) continue;
      const option = String(when[questionId]);
      const reason = reasons[0]
        .replace(/^\S+=\S+ on \S+: /, "")
        .replace(/\.$/, "");
      const id = JSON.stringify([option, regions, storage, reason]);
      const entry = refused.get(id) ?? {
        option,
        regions,
        storage: [storage],
        reason,
        platforms: [],
      };
      entry.platforms.push(platform);
      refused.set(id, entry);
    }
  }
  // One requirement for the storages of a region count that the same
  // platforms refuse for the same reason.
  /** @type {Map<string, { option: string, regions: string, storage: string[], reason: string, platforms: string[] }>} */
  const merged = new Map();
  for (const entry of refused.values()) {
    const id = JSON.stringify([
      entry.option,
      entry.regions,
      entry.reason,
      [...entry.platforms].sort(),
    ]);
    const known = merged.get(id);
    if (known) known.storage.push(...entry.storage);
    else merged.set(id, { ...entry, storage: [...entry.storage] });
  }
  /** @type {Record<string, Requirement[]>} */
  const byOption = {};
  for (const {
    option,
    regions,
    storage,
    reason,
    platforms,
  } of merged.values()) {
    (byOption[option] ??= []).push({
      when: { regions: [regions], storage },
      needs: { platform: PLATFORMS.filter((p) => !platforms.includes(p)) },
      reason,
    });
  }
  return byOption;
}

/** The platform option ids. */
const PLATFORMS = ["eks", "rosa", "ecs", "ec2", "aks", "gke"];

/** Why a Kubernetes platform needs the Kubernetes preference. */
const KUBERNETES_ONLY = "Only when your team prefers Kubernetes";

/** A yes or no question: the reader checks a box for yes. */
const TOGGLE = [
  { id: "no", label: "No", default: true },
  { id: "yes", label: "Yes" },
];

/** @type {Step[]} */
const steps = [
  {
    id: "capabilities",
    title: "Capabilities",
    phase: "discover",
    page: "capabilities",
    label: "What should Camunda do for your business?",
    always: ["Automate processes"],
    questions: ["tasks", "monitor", "analyze", "design", "connect"],
  },
  {
    id: "users",
    title: "Users",
    phase: "discover",
    page: "users",
    questions: ["users"],
  },
  {
    id: "sign-in",
    title: "Sign-in",
    phase: "discover",
    page: "sign-in",
    questions: ["signIn"],
  },
  {
    id: "availability",
    title: "Availability",
    phase: "discover",
    page: "availability",
    questions: ["availability"],
  },
  {
    id: "retention",
    title: "Retention",
    phase: "discover",
    page: "retention",
    questions: ["retention"],
  },
  {
    id: "operations",
    title: "Operations",
    phase: "discover",
    page: "operations",
    questions: ["operations"],
  },
  {
    id: "platform",
    title: "Platform",
    phase: "platform",
    page: "platform",
    questions: ["provider", "platform"],
  },
  {
    id: "technical-options",
    title: "Technical options",
    phase: "refine",
    page: "technical-options",
    questions: [
      "regions",
      "zones",
      "network",
      "link",
      "storage",
      "backup",
      "tls",
      "managementPlane",
    ],
  },
  {
    id: "recommendation",
    title: "Recommendation",
    phase: "recommend",
    page: "recommendation",
    questions: [],
  },
];

/**
 * The pages of the flow, in reading order. "Next" follows this order and skips
 * pages whose `shownWhen` doesn't hold.
 *
 * @type {Page[]}
 */
const pages = [
  {
    id: "overview",
    path: "guided-deployment",
    title: "Find your architecture",
  },
  {
    id: "capabilities",
    path: "capabilities",
    title: "Capabilities",
    step: "capabilities",
  },
  { id: "users", path: "users", title: "Users", step: "users" },
  { id: "sign-in", path: "sign-in", title: "Sign-in", step: "sign-in" },
  {
    id: "availability",
    path: "availability",
    title: "Availability",
    step: "availability",
  },
  { id: "retention", path: "retention", title: "Retention", step: "retention" },
  {
    id: "operations",
    path: "operations",
    title: "Operations",
    step: "operations",
  },
  { id: "platform", path: "platform", title: "Platform", step: "platform" },
  {
    id: "technical-options",
    path: "technical-options",
    title: "Technical options",
    step: "technical-options",
  },
  {
    id: "recommendation",
    path: "recommendation",
    title: "Recommendation",
    step: "recommendation",
  },
  {
    id: "your-architecture",
    path: "your-architecture",
    title: "Your architecture",
  },
];

/**
 * Containers of the architecture diagram, from the outside in. A group appears
 * only when the base or an option gives it a label and it holds something.
 * Without a label, its content moves up to the parent.
 *
 * @type {Record<string, { parent: string | null, perRegion: boolean }>}
 */
const groups = {
  cloud: { parent: null, perRegion: false },
  region: { parent: "cloud", perRegion: true },
  network: { parent: "region", perRegion: true },
  cluster: { parent: "network", perRegion: true },
  oc: { parent: "cluster", perRegion: true },
  mp: { parent: "cluster", perRegion: true },
};

/**
 * What every architecture has, whatever the choices. The components of
 * `graph.js` add the rest.
 *
 * @type {{ diagram: DiagramContribution, bom: BomNote[] }}
 */
const base = {
  diagram: {
    groups: [
      { id: "region", label: "Region {region}" },
      { id: "oc", label: "Orchestration Cluster, {zone}" },
    ],
    nodes: [
      { id: "users", label: "Users and applications", shape: "external" },
      { id: "web", label: "Load balancer or ingress", in: "network" },
    ],
    edges: [],
  },
  bom: [],
};

/** Links to concept pages, by topic. */
const concepts = {
  referenceArchitecture: {
    label: "Reference architecture overview",
    href: "/self-managed/reference-architecture/reference-architecture.md",
  },
  orchestrationCluster: {
    label: "Orchestration Cluster",
    href: "/self-managed/reference-architecture/reference-architecture.md#orchestration-cluster",
  },
  managementPlane: {
    label: "Management plane",
    href: "/self-managed/reference-architecture/reference-architecture.md#camunda-hub",
  },
  optimize: {
    label: "Optimize",
    href: "/components/optimize/what-is-optimize.md",
  },
  hub: { label: "Camunda Hub", href: "/components/hub/index.md" },
  connectors: {
    label: "Connectors",
    href: "/components/connectors/introduction.md",
  },
  tasklist: {
    label: "Tasklist",
    href: "/components/tasklist/introduction-to-tasklist.md",
  },
  operate: {
    label: "Operate",
    href: "/components/operate/operate-introduction.md",
  },
  identity: {
    label: "How identity works in Camunda",
    href: "/self-managed/components/identity/how-identity-works.md",
  },
  managementIdentity: {
    label: "Management Identity",
    href: "/self-managed/components/management-identity/overview.md",
  },
  resilience: {
    label: "Multi-region resilience",
    href: "/self-managed/concepts/multi-region/resilience-tiers.md",
  },
  backups: {
    label: "Backup and restore",
    href: "/self-managed/operational-guides/backup-restore/backup-and-restore.md",
  },
  retention: {
    label: "Data retention",
    href: "/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md",
  },
  secondaryStorage: {
    label: "Secondary storage",
    href: "/self-managed/concepts/secondary-storage/index.md",
  },
  kubernetes: {
    label: "Kubernetes reference architecture",
    href: "/self-managed/reference-architecture/kubernetes.md",
  },
  containers: {
    label: "Containers reference architecture",
    href: "/self-managed/reference-architecture/containers.md",
  },
  manual: {
    label: "Manual reference architecture",
    href: "/self-managed/reference-architecture/manual.md",
  },
  supportedEnvironments: {
    label: "Supported environments",
    href: "/reference/supported-environments.md",
  },
};

/** The answers to the backup question that a target's bundles refuse. */
const backupRequirements = bundleRequirements("backup");

/** @type {Question[]} */
const questions = [
  // Capabilities: one checkbox each. Automating processes is always part of
  // the architecture, so it has no question.
  {
    id: "tasks",
    step: "capabilities",
    page: "capabilities",
    kind: "toggle",
    short: "Human tasks",
    label: "People work on tasks in the processes",
    concepts: [concepts.tasklist],
    options: TOGGLE,
  },
  {
    id: "monitor",
    step: "capabilities",
    page: "capabilities",
    kind: "toggle",
    short: "Monitor and troubleshoot",
    label: "Operations teams monitor and troubleshoot running processes",
    concepts: [concepts.operate],
    options: TOGGLE,
  },
  {
    id: "analyze",
    step: "capabilities",
    page: "capabilities",
    kind: "toggle",
    short: "Analyze and report",
    label: "Analysts analyze process performance and build reports",
    concepts: [concepts.optimize],
    options: TOGGLE,
  },
  {
    id: "design",
    step: "capabilities",
    page: "capabilities",
    kind: "toggle",
    short: "Design and manage centrally",
    label:
      "Teams design processes in the browser and manage clusters centrally",
    concepts: [concepts.hub],
    options: TOGGLE,
  },
  {
    id: "connect",
    step: "capabilities",
    page: "capabilities",
    kind: "toggle",
    short: "Connect to external systems",
    label: "Processes connect to external systems, such as REST APIs or queues",
    concepts: [concepts.connectors],
    options: TOGGLE,
  },

  // Users
  {
    id: "users",
    step: "users",
    page: "users",
    short: "Users",
    label: "Who uses Camunda?",
    options: [
      {
        id: "team",
        label: "Your development and operations teams",
        default: true,
      },
      {
        id: "organization",
        label: "People across your organization",
        description: "Such as business users who work on tasks.",
      },
      {
        id: "external",
        label: "Customers or partners, through your own applications",
      },
    ],
  },

  // Sign-in
  {
    id: "signIn",
    step: "sign-in",
    page: "sign-in",
    short: "Sign-in",
    label: "How do people and applications sign in?",
    concepts: [concepts.identity, concepts.managementIdentity],
    options: [
      {
        id: "builtin",
        label: "Users that Camunda manages",
        phrase: "Basic authentication with users that Camunda manages",
        description: "Basic authentication, with users and groups in Admin.",
        default: true,
        requires: [
          {
            needs: { analyze: ["no"], design: ["no"] },
            reason:
              "Optimize and Camunda Hub sign in through Management Identity, which needs Keycloak or an OIDC provider",
          },
        ],
      },
      {
        id: "oidc",
        label: "Your organization's identity provider",
        phrase: "your organization's identity provider",
        description:
          "OpenID Connect (OIDC), such as Microsoft Entra ID or Okta.",
        defaultWhen: [
          { users: ["organization", "external"] },
          { tasks: ["yes"] },
        ],
      },
      {
        id: "keycloak",
        label: "Keycloak",
        phrase: "Keycloak",
        description:
          "Management Identity integrates with Keycloak directly. You run Keycloak.",
        defaultWhen: [{ analyze: ["yes"] }, { design: ["yes"] }],
      },
    ],
  },

  // Availability
  {
    id: "availability",
    step: "availability",
    page: "availability",
    short: "Availability",
    label: "What must happen when a whole cloud region fails?",
    concepts: [concepts.resilience],
    options: [
      {
        id: "standard",
        label: "Restore within hours",
        description:
          "Losing minutes to hours of data is acceptable. Zone failures don't interrupt processing.",
        default: true,
      },
      {
        id: "critical",
        label: "Recover in about 15 minutes, with no data loss",
        description: "Business critical. An operator runs the failover.",
      },
      {
        id: "continuous",
        label: "Keep processing without an operator",
        description: "Processing continues through the loss of a region.",
        requires: [
          {
            needs: { analyze: ["no"] },
            reason:
              "Optimize isn't available when processing continues through a region loss: that needs relational secondary storage, and Optimize requires Elasticsearch or OpenSearch",
          },
        ],
        nearest: ["critical"],
      },
    ],
  },

  // Retention
  {
    id: "retention",
    step: "retention",
    page: "retention",
    short: "Retention",
    label: "How long do you keep the history of finished processes?",
    concepts: [concepts.retention, concepts.secondaryStorage],
    options: [
      {
        id: "weeks",
        label: "Days or weeks",
        description: "Long enough to operate and troubleshoot.",
        default: true,
      },
      {
        id: "years",
        label: "Months or years",
        description: "For audits, compliance, or reporting.",
      },
    ],
  },

  // Operations
  {
    id: "operations",
    step: "operations",
    page: "operations",
    short: "Operations",
    label: "How does your team prefer to run software?",
    concepts: [concepts.kubernetes, concepts.containers, concepts.manual],
    options: [
      {
        id: "kubernetes",
        label: "On Kubernetes",
        default: true,
      },
      {
        id: "openshift",
        label: "On Red Hat OpenShift",
        requires: [
          {
            needs: { availability: ["standard", "critical"] },
            reason:
              "Processing through a region loss needs three regions, which only Amazon EKS supports",
          },
        ],
      },
      {
        id: "containers",
        label: "In managed containers, without Kubernetes",
        requires: [
          {
            needs: { analyze: ["no"] },
            reason: "Amazon ECS doesn't run Optimize",
          },
          {
            needs: { availability: ["standard", "critical"] },
            reason:
              "Processing through a region loss needs three regions, which only Amazon EKS supports",
          },
          {
            when: { design: ["yes"] },
            needs: { availability: ["standard"] },
            reason:
              "With Camunda Hub, Amazon ECS runs in one region only, so it can't recover from a region loss in minutes",
          },
        ],
      },
      {
        id: "vms",
        label: "On virtual machines",
        requires: [
          {
            needs: { analyze: ["no"], design: ["no"] },
            reason: "Amazon EC2 doesn't run Optimize or Camunda Hub",
          },
          {
            needs: { availability: ["standard"] },
            reason:
              "Amazon EC2 runs in one region only, so it can't recover from a region loss in minutes",
          },
        ],
      },
    ],
  },

  // Platform
  {
    id: "provider",
    step: "platform",
    page: "platform",
    short: "Cloud provider",
    label: "Which cloud provider do you use?",
    options: [
      {
        id: "aws",
        label: "Amazon Web Services (AWS)",
        default: true,
        diagram: { groups: [{ id: "cloud", label: "AWS" }] },
      },
      {
        id: "azure",
        label: "Microsoft Azure",
        requires: [
          {
            needs: { operations: ["kubernetes"] },
            reason: "On Microsoft Azure, Camunda runs on Kubernetes (AKS) only",
          },
          {
            needs: { availability: ["standard"] },
            reason:
              "The Microsoft Azure reference architecture runs in one region only, so it can't recover from a region loss in minutes",
          },
        ],
        diagram: { groups: [{ id: "cloud", label: "Microsoft Azure" }] },
      },
      {
        id: "gcp",
        label: "Google Cloud",
        requires: [
          {
            needs: { operations: ["kubernetes"] },
            reason: "On Google Cloud, Camunda runs on Kubernetes (GKE) only",
          },
          {
            needs: { availability: ["standard"] },
            reason:
              "The Google Cloud reference architecture runs in one region only, so it can't recover from a region loss in minutes",
          },
        ],
        diagram: { groups: [{ id: "cloud", label: "Google Cloud" }] },
      },
    ],
  },
  {
    id: "platform",
    step: "platform",
    page: "platform",
    short: "Platform",
    label: "Where does Camunda run?",
    options: [
      {
        id: "eks",
        label: "Amazon EKS",
        implies: { operations: "kubernetes" },
        description: "Kubernetes, with the Helm chart.",
        default: true,
        requires: [
          { needs: { provider: ["aws"] }, reason: "Runs on AWS" },
          { needs: { operations: ["kubernetes"] }, reason: KUBERNETES_ONLY },
        ],
        defaultWhen: [{ provider: ["aws"], operations: ["kubernetes"] }],
        nearest: ["aks", "gke"],
        diagram: {
          groups: [{ id: "cluster", label: "Amazon EKS cluster" }],
        },
      },
      {
        id: "rosa",
        label: "Red Hat OpenShift Service on AWS (ROSA)",
        implies: { operations: "openshift" },
        description:
          "OpenShift with hosted control planes, with the Helm chart.",
        requires: [
          { needs: { provider: ["aws"] }, reason: "Runs on AWS" },
          {
            needs: { operations: ["openshift"] },
            reason: "Only when your team prefers Red Hat OpenShift",
          },
        ],
        defaultWhen: [{ provider: ["aws"], operations: ["openshift"] }],
        nearest: ["eks", "aks", "gke"],
        diagram: { groups: [{ id: "cluster", label: "ROSA cluster" }] },
      },
      {
        id: "ecs",
        label: "Amazon ECS with Fargate",
        implies: { operations: "containers" },
        description: "Containers without operating Kubernetes.",
        requires: [
          { needs: { provider: ["aws"] }, reason: "Runs on AWS" },
          {
            needs: { operations: ["containers"] },
            reason: "Only when your team prefers managed containers",
          },
          {
            needs: { analyze: ["no"] },
            reason:
              "The Amazon ECS reference architectures don't deploy Optimize, and no guide runs it on Amazon ECS",
          },
        ],
        defaultWhen: [{ provider: ["aws"], operations: ["containers"] }],
        nearest: ["eks", "aks", "gke"],
        diagram: {
          groups: [{ id: "cluster", label: "Amazon ECS cluster (Fargate)" }],
        },
      },
      {
        id: "ec2",
        label: "Amazon EC2",
        implies: { operations: "vms" },
        description: "Virtual machines, with the Camunda application.",
        requires: [
          { needs: { provider: ["aws"] }, reason: "Runs on AWS" },
          {
            needs: { operations: ["vms"] },
            reason: "Only when your team prefers virtual machines",
          },
          {
            needs: { analyze: ["no"], design: ["no"] },
            reason:
              "The manual installation on virtual machines doesn't support Optimize, Management Identity, or Camunda Hub",
          },
        ],
        defaultWhen: [{ provider: ["aws"], operations: ["vms"] }],
        nearest: ["ecs", "eks", "aks", "gke"],
        diagram: {
          groups: [
            {
              id: "cluster",
              label: "Amazon EC2 instances, one for each availability zone",
            },
          ],
        },
      },
      {
        id: "aks",
        label: "Azure Kubernetes Service (AKS)",
        implies: { operations: "kubernetes" },
        description: "Kubernetes, with the Helm chart.",
        requires: [
          { needs: { provider: ["azure"] }, reason: "Runs on Microsoft Azure" },
        ],
        defaultWhen: [{ provider: ["azure"] }],
        nearest: ["eks", "gke"],
        diagram: { groups: [{ id: "cluster", label: "AKS cluster" }] },
      },
      {
        id: "gke",
        label: "Google Kubernetes Engine (GKE)",
        implies: { operations: "kubernetes" },
        description: "Kubernetes, with the Helm chart.",
        requires: [
          { needs: { provider: ["gcp"] }, reason: "Runs on Google Cloud" },
        ],
        defaultWhen: [{ provider: ["gcp"] }],
        nearest: ["eks", "aks"],
        diagram: { groups: [{ id: "cluster", label: "GKE cluster" }] },
      },
    ],
  },

  // Technical options
  {
    id: "regions",
    step: "technical-options",
    page: "technical-options",
    short: "Regions",
    label: "How many regions does the Orchestration Cluster span?",
    concepts: [concepts.resilience],
    options: [
      {
        id: "1",
        label: "One region, three availability zones",
        description:
          "Survives the loss of a zone. Restore from backups after the loss of a region.",
        default: true,
        regionCount: 1,
      },
      {
        id: "2",
        label: "Two regions",
        description:
          "Dual-region: recovery in about 15 minutes after a region loss, with a manual failover. On Kubernetes, Camunda Hub stays in one region.",
        defaultWhen: [{ availability: ["critical"] }],
        nearest: ["1"],
        requires: [
          {
            needs: { platform: ["eks", "rosa", "ecs"] },
            reason:
              "Requires Amazon EKS, ROSA, or Amazon ECS: they have a dual-region reference architecture",
          },
          {
            when: { platform: ["ecs"] },
            needs: { design: ["no"] },
            reason:
              "The Amazon ECS dual-region reference deploys the Orchestration Cluster and Connectors only, without Camunda Hub",
          },
        ],
        regionCount: 2,
      },
      {
        id: "3",
        label: "Three regions",
        description:
          "Multi-region RDBMS: processing continues through the loss of a region. On Kubernetes, Camunda Hub stays in one region.",
        defaultWhen: [{ availability: ["continuous"] }],
        nearest: ["2", "1"],
        requires: [
          {
            needs: { analyze: ["no"] },
            reason:
              "Optimize isn't available with multi-region RDBMS: it requires Elasticsearch or OpenSearch",
          },
          {
            needs: { platform: ["eks"] },
            reason:
              "Requires Amazon EKS: it has the multi-region RDBMS reference architecture",
          },
        ],
        regionCount: 3,
      },
    ],
  },
  {
    id: "zones",
    step: "technical-options",
    page: "technical-options",
    short: "Zones and brokers",
    label: "How are brokers and replicas laid out over the regions?",
    options: [
      {
        id: "1-zone",
        label: "Three brokers, three replicas",
        description: "A single region, spread over three availability zones.",
        zoneLayout: [3],
        zoneReplicas: [3],
        zoneLabel: "3",
        requires: [
          { needs: { regions: ["1"] }, reason: "Requires one region" },
        ],
      },
      {
        id: "4-4",
        label: "Two regions: 4-4",
        description:
          "Eight brokers, four in each region. Each region holds a full copy of the data.",
        zoneLayout: [4, 4],
        zoneReplicas: [2, 2],
        zoneLabel: "4-4",
        requires: [
          { needs: { regions: ["2"] }, reason: "Requires two regions" },
        ],
      },
      {
        id: "2-2-1",
        label: "Three regions: six brokers, replicas 2-2-1",
        description:
          "Two brokers in each region. Two replicas of every partition in each database region and one in the third, replication factor 5, so no region holds half of the replicas.",
        default: true,
        zoneLayout: [2, 2, 2],
        zoneReplicas: [2, 2, 1],
        zoneLabel: "2-2-1",
        requires: [
          { needs: { regions: ["3"] }, reason: "Requires three regions" },
        ],
      },
    ],
  },
  {
    id: "network",
    step: "technical-options",
    page: "technical-options",
    short: "Network",
    label: "Where does the network come from?",
    appliesWhen: { platform: ["eks", "rosa", "ecs", "ec2", "aks"] },
    notApplicableReason:
      "Only with a Terraform reference architecture: on GKE, you bring the cluster and its network",
    options: [
      {
        id: "create",
        label: "Create the network",
        description: "The reference architecture creates it.",
        default: true,
        diagram: { groups: [{ id: "network", label: "New network" }] },
      },
      {
        id: "existing",
        label: "Use an existing network",
        description:
          "You deploy into a landing zone with its own address plan, routing, and egress. Adapt the network part of the reference architecture.",
        diagram: {
          groups: [{ id: "network", label: "Your existing network" }],
        },
      },
    ],
  },
  {
    id: "link",
    step: "technical-options",
    page: "technical-options",
    short: "Cross-region network",
    label: "How do the regions connect?",
    appliesWhen: { regions: ["2", "3"], platform: ["eks", "rosa", "ecs"] },
    notApplicableReason: "Only with two or more regions",
    options: [
      {
        id: "peering",
        label: "VPC peering",
        description: "Two regions, connected directly.",
        default: true,
        requires: [
          {
            needs: { regions: ["2"] },
            reason:
              "Requires two regions: the three-region reference connects them with a transit gateway",
          },
        ],
        nearest: ["tgw"],
        diagram: {
          edges: [
            {
              from: "network",
              to: "network",
              label: "VPC peering",
              cross: "mesh",
              twoWay: true,
            },
          ],
        },
      },
      {
        id: "tgw",
        label: "Transit gateway",
        description:
          "A hub-and-spoke network, for three regions or an existing transit gateway.",
        requires: [
          {
            when: { regions: ["2"] },
            needs: { platform: ["ecs"] },
            reason:
              "With two regions, requires Amazon ECS with Fargate: the EKS and ROSA dual-region references connect the regions with VPC peering",
          },
        ],
        nearest: ["peering"],
        diagram: {
          nodes: [{ id: "tgw", label: "Transit gateway", in: "region" }],
          edges: [
            {
              from: "tgw",
              to: "tgw",
              label: "Peering attachment",
              cross: "mesh",
              twoWay: true,
            },
            { from: "tgw", to: "network", twoWay: true },
          ],
        },
      },
    ],
  },
  {
    id: "storage",
    step: "technical-options",
    page: "technical-options",
    short: "Secondary storage",
    label: "Which secondary storage does the Orchestration Cluster use?",
    concepts: [concepts.secondaryStorage],
    options: [
      {
        id: "search",
        label: "Elasticsearch or OpenSearch",
        description:
          "Search-heavy, filter-heavy, and analytics-heavy workloads. Optimize uses it too.",
        default: true,
        requires: [
          {
            needs: { regions: ["1", "2"] },
            reason:
              "Requires one or two regions: multi-region RDBMS uses a relational database",
          },
          {
            needs: { platform: ["eks", "rosa", "ec2", "aks", "gke"] },
            reason:
              "The Amazon ECS reference architecture uses Aurora PostgreSQL",
          },
        ],
        nearest: ["rdbms"],
      },
      {
        id: "rdbms",
        label: "A relational database (RDBMS)",
        description:
          "Relational operations and moderate query workloads. Optimize still needs Elasticsearch or OpenSearch.",
        defaultWhen: [{ regions: ["3"] }],
        requires: [
          {
            when: { regions: ["2"] },
            needs: { platform: ["ecs"] },
            reason:
              "Dual-region on Kubernetes uses Elasticsearch, one cluster for each region: only the experimental Amazon ECS dual-region reference uses a relational database",
          },
        ],
        nearest: ["search"],
      },
    ],
  },
  // Where a reference creates no backup bucket, or always creates one, the
  // other answer has no bundle: the pinned release says which.
  {
    id: "backup",
    step: "technical-options",
    page: "technical-options",
    short: "Backups",
    label: "Do you create a backup bucket?",
    concepts: [concepts.backups],
    options: [
      {
        id: "create",
        label: "Create a backup bucket",
        description:
          "Camunda writes its backups to object storage and restores from there.",
        default: true,
        requires: backupRequirements.create,
      },
      {
        id: "none",
        label: "No backup bucket",
        description: "You can't restore after losing data or a region.",
        requires: backupRequirements.none,
      },
    ],
  },
  {
    id: "tls",
    step: "technical-options",
    page: "technical-options",
    short: "TLS",
    label: "How do users reach the web applications and APIs?",
    options: [
      {
        id: "https",
        label: "HTTPS with your certificate and domain",
        description: "A certificate and a DNS name that you control.",
        defaultWhen: [
          { users: ["organization", "external"] },
          { tasks: ["yes"] },
        ],
        diagram: {
          nodes: [{ id: "dns", label: "Your domain", shape: "external" }],
          edges: [
            { from: "users", to: "dns", label: "Resolves" },
            { from: "users", to: "web", label: "HTTPS" },
          ],
        },
      },
      {
        id: "http",
        label: "Without a domain",
        description:
          "Plain HTTP or port forwarding. Suited to an evaluation only.",
        default: true,
        requires: [
          {
            when: { platform: ["ecs"] },
            needs: { signIn: ["builtin"] },
            reason:
              "On Amazon ECS, browser sign-in through OIDC doesn't complete over plain HTTP: the reference architecture needs an ACM certificate and a domain",
          },
        ],
        nearest: ["https"],
        diagram: { edges: [{ from: "users", to: "web", label: "HTTP" }] },
      },
    ],
  },
  {
    id: "managementPlane",
    step: "technical-options",
    page: "technical-options",
    short: "Management plane",
    label: "What does the management plane hold?",
    concepts: [concepts.managementPlane],
    options: [
      {
        id: "none",
        label: "No management plane",
        description:
          "The Orchestration Cluster manages its own access in Admin.",
        default: true,
        requires: [
          {
            needs: { analyze: ["no"], design: ["no"] },
            reason: "Optimize and Camunda Hub require Management Identity",
          },
        ],
      },
      {
        id: "identity",
        label: "Management Identity only",
        description: "For Optimize.",
        defaultWhen: [{ analyze: ["yes"] }],
        requires: [
          {
            needs: { analyze: ["yes"] },
            reason:
              "Management Identity alone serves Optimize: choose analysis and reports in the capabilities",
          },
          {
            needs: { design: ["no"] },
            reason: "Camunda Hub is part of your capabilities",
          },
        ],
        nearest: ["hub"],
      },
      {
        id: "hub",
        label: "Camunda Hub and Management Identity",
        description: "One management plane for several Orchestration Clusters.",
        defaultWhen: [{ design: ["yes"] }],
        requires: [
          {
            needs: { signIn: ["oidc", "keycloak"] },
            reason:
              "Requires an identity provider: Camunda Hub signs in through Management Identity",
          },
          {
            needs: { platform: ["eks", "rosa", "ecs", "aks", "gke"] },
            reason: "Camunda Hub isn't supported on virtual machines",
          },
          {
            when: { platform: ["ecs"] },
            needs: { regions: ["1"] },
            reason:
              "The Amazon ECS dual-region reference deploys the Orchestration Cluster and Connectors only",
          },
        ],
        nearest: ["identity"],
      },
    ],
  },
];

/**
 * Worked examples of common architectures. Each lists only the choices that
 * differ from the defaults and recommendations. The "Your architecture" page
 * and the published model describe them, generated from these choices.
 *
 * @type {Example[]}
 */
const examples = [
  {
    id: "aws-ecs-single-region",
    title: "Automate processes on Amazon ECS",
    description:
      "A team that runs containers without Kubernetes automates processes that call external systems, with the history kept for weeks. The recommendation is the Orchestration Cluster and Connectors on Amazon ECS with Fargate, in one region, with Aurora PostgreSQL.",
    choices: { connect: "yes", operations: "containers" },
  },
  {
    id: "aws-eks-optimize",
    title: "Analyze processes on Amazon EKS",
    description:
      "People across the organization work on tasks and analysts build reports. The recommendation adds Optimize and Management Identity, with Elasticsearch or OpenSearch, and sign-in through your identity provider.",
    choices: {
      tasks: "yes",
      analyze: "yes",
      connect: "yes",
      users: "organization",
    },
  },
  {
    id: "azure-aks-hub",
    title: "Manage processes centrally on Azure",
    description:
      "Teams design processes in the browser and manage clusters centrally, with Keycloak. The recommendation adds Camunda Hub and Management Identity on AKS.",
    choices: { design: "yes", connect: "yes", provider: "azure" },
  },
  {
    id: "aws-eks-dual-region",
    title: "Recover a business-critical deployment in minutes",
    description:
      "Business-critical processes that must recover in about 15 minutes after a region loss. The recommendation is the Orchestration Cluster on Amazon EKS across two regions, with Elasticsearch in each region.",
    choices: {
      tasks: "yes",
      monitor: "yes",
      users: "organization",
      availability: "critical",
    },
  },
];

/**
 * Keys and values of the infrastructure-first guided deployment, read from
 * old links and translated. Keys without a current counterpart are ignored.
 *
 * @type {Record<string, LegacyKey>}
 */
const legacy = {
  cloud: { key: "provider" },
  compute: { key: "platform" },
  vpc: { key: "network" },
  auth: { key: "signIn", values: { basic: "builtin", oidc: "oidc" } },
  storage: { values: { aurora: "rdbms", opensearch: "search" } },
  managementPlane: { values: { deploy: "hub" } },
  zones: { values: { "3-3": "4-4", "3-3-1": "2-2-1" } },
};

/**
 * Quick lookups and the global order of the questions, which is the order of
 * the steps and, inside a step, the order of its questions.
 */
const questionOrder = steps.flatMap((step) => step.questions);

/** @type {Record<string, Question>} */
const questionsById = Object.fromEntries(questions.map((q) => [q.id, q]));

/** @type {Record<string, Step>} */
const stepsById = Object.fromEntries(steps.map((s) => [s.id, s]));

/** @type {Record<string, Page>} */
const pagesById = Object.fromEntries(pages.map((p) => [p.id, p]));

module.exports = {
  steps,
  pages,
  groups,
  base,
  concepts,
  questions,
  examples,
  legacy,
  questionOrder,
  questionsById,
  stepsById,
  pagesById,
};
