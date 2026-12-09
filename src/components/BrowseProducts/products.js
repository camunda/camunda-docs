// Cards for the homepage "Browse by product" section.
// category: one of CATEGORIES. deploy: "both" | "saas" | "sm".
// Keep descriptions to one or two short lines. Paths are docs URLs.
export const CATEGORIES = [
  "Build and model",
  "Run and monitor",
  "Integrate",
  "AI",
  "APIs and SDKs",
  "Deploy and operate",
];

export const PRODUCTS = [
  {
    title: "Camunda Hub",
    description:
      "One place to build, govern, and run process solutions in your organization.",
    category: "Build and model",
    deploy: "both",
    to: "/docs/components/hub/",
  },
  {
    title: "Modeler",
    description: "Model BPMN processes and DMN decisions in Web or Desktop.",
    category: "Build and model",
    deploy: "both",
    to: "/docs/components/modeler/about-modeler/",
  },
  {
    title: "Forms",
    description: "Design the forms people fill in as part of a process.",
    category: "Build and model",
    deploy: "both",
    to: "/docs/components/modeler/forms/camunda-forms-reference/",
  },
  {
    title: "FEEL",
    description: "The expression language used in conditions and mappings.",
    category: "Build and model",
    deploy: "both",
    to: "/docs/components/modeler/feel/what-is-feel/",
  },
  {
    title: "Orchestration Cluster",
    description:
      "Zeebe, Operate, Tasklist and Identity: the engine and the apps around it.",
    category: "Run and monitor",
    deploy: "both",
    to: "/docs/components/orchestration-cluster/",
  },
  {
    title: "Operate",
    description:
      "Monitor instances, see what each one is waiting for, and resolve incidents.",
    category: "Run and monitor",
    deploy: "both",
    to: "/docs/components/operate/operate-introduction/",
  },
  {
    title: "Tasklist",
    description: "Work on the user tasks your processes assign to people.",
    category: "Run and monitor",
    deploy: "both",
    to: "/docs/components/tasklist/introduction-to-tasklist/",
  },
  {
    title: "Optimize",
    description:
      "Process analytics, dashboards, and reports for enterprise customers.",
    category: "Run and monitor",
    deploy: "both",
    to: "/docs/components/optimize/what-is-optimize/",
  },
  {
    title: "Connectors",
    description:
      "Ready-made integrations with external systems, with no code needed.",
    category: "Integrate",
    deploy: "both",
    to: "/docs/components/connectors/introduction-to-connectors/",
  },
  {
    title: "Document handling",
    description: "Store, process, and pass documents through your processes.",
    category: "Integrate",
    deploy: "both",
    to: "/docs/components/document-handling/use-cases/",
  },
  {
    title: "RPA",
    description: "Automate work in systems that have no API.",
    category: "Integrate",
    deploy: "saas",
    to: "/docs/components/rpa/overview/",
  },
  {
    title: "Admin",
    description: "Manage organizations, clusters, members, and access.",
    category: "Integrate",
    deploy: "saas",
    to: "/docs/components/admin/admin-introduction/",
  },
  {
    title: "Agentic orchestration",
    description: "Orchestrate agents, people, and systems in one process.",
    category: "AI",
    deploy: "both",
    to: "/docs/components/agentic-orchestration/overview/",
  },
  {
    title: "ProcessOS",
    description: "An AI layer that discovers processes and generates models.",
    category: "AI",
    deploy: "both",
    to: "/docs/components/process-os/overview/",
  },
  {
    title: "Orchestration Cluster MCP",
    description: "Give AI assistants tools to work with your cluster.",
    category: "AI",
    deploy: "both",
    to: "/docs/apis-tools/orchestration-cluster-api-mcp/orchestration-cluster-api-mcp-overview/",
  },
  {
    title: "APIs and tools",
    description: "Client libraries, component APIs, and SDKs.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/working-with-apis-tools/",
  },
  {
    title: "Orchestration Cluster REST API",
    description: "Manage processes, tasks, and incidents over REST.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview/",
  },
  {
    title: "Java client",
    description: "Build process applications and workers in Java.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/java-client/getting-started/",
  },
  {
    title: "Spring Boot Starter",
    description: "Use Camunda from a Spring Boot application.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/camunda-spring-boot-starter/getting-started/",
  },
  {
    title: "c8ctl",
    description: "The command line for deploying and managing processes.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/c8ctl/getting-started/",
  },
  {
    title: "Self-Managed",
    description: "Install and run Camunda 8 on your own infrastructure.",
    category: "Deploy and operate",
    deploy: "sm",
    to: "/docs/self-managed/about-self-managed/",
  },
  {
    title: "Reference architecture",
    description: "Recommended production setups for Self-Managed.",
    category: "Deploy and operate",
    deploy: "sm",
    to: "/docs/self-managed/reference-architecture/reference-architecture/",
  },
  {
    title: "Audit log",
    description: "Track who did what across your Camunda 8 environment.",
    category: "Deploy and operate",
    deploy: "both",
    to: "/docs/components/audit-log/overview/",
  },
];
