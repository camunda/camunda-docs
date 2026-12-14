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
    title: "Desktop Modeler",
    description:
      "Model BPMN, DMN, and forms in a desktop app that works alongside your IDE.",
    category: "Build and model",
    deploy: "both",
    to: "/docs/components/modeler/desktop-modeler/",
  },
  {
    title: "Best practices",
    description:
      "Proven guidance for modeling, development, architecture, and operations.",
    category: "Deploy and operate",
    deploy: "both",
    to: "/docs/components/best-practices/best-practices-overview/",
  },
  {
    title: "BPMN",
    description: "Model executable processes in the BPMN standard notation.",
    category: "Build and model",
    deploy: "both",
    to: "/docs/components/modeler/bpmn/modeler-bpmn/",
  },
  {
    title: "DMN",
    description: "Model business decisions with decision tables and DRDs.",
    category: "Build and model",
    deploy: "both",
    to: "/docs/components/modeler/dmn/desktop-modeler-dmn/",
  },
  {
    title: "Glossary",
    description: "Definitions of the terms and abbreviations used in the docs.",
    category: "Build and model",
    deploy: "both",
    to: "/docs/reference/glossary/",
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
    title: "App integrations",
    description:
      "Work with Camunda tasks, processes, and notifications in Microsoft Teams and Slack.",
    category: "Integrate",
    deploy: "both",
    to: "/docs/components/camunda-integrations/app-integrations/",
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
    category: "Deploy and operate",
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
    title: "AI agents",
    description:
      "Add agents to a process that use an LLM and tools to reach a goal.",
    category: "AI",
    deploy: "both",
    to: "/docs/components/agentic-orchestration/ai-agents/",
  },
  {
    title: "Intelligent Document Processing",
    description:
      "Extract data from and classify documents, then use the results in your processes.",
    category: "AI",
    deploy: "both",
    to: "/docs/components/hub/workspace/modeler/idp/",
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
    title: "C# SDK",
    description: "Build process applications and job workers in C#.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/csharp-sdk/",
  },
  {
    title: "Python SDK",
    description: "Build process applications and job workers in Python.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/python-sdk/",
  },
  {
    title: "TypeScript SDK",
    description: "Build process applications and job workers in TypeScript.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/typescript/typescript-sdk/",
  },
  {
    title: "Camunda Process Test",
    description: "Test your BPMN processes and process applications in Java.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/testing/getting-started/",
  },
  {
    title: "Spring Boot Starter",
    description: "Use Camunda from a Spring Boot application.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/camunda-spring-boot-starter/getting-started/",
  },
  {
    title: "Camunda 8 CLI (c8ctl)",
    description: "The command line for deploying and managing processes.",
    category: "APIs and SDKs",
    deploy: "both",
    to: "/docs/apis-tools/c8ctl/getting-started/",
  },
  {
    title: "Camunda 8 Run",
    description: "Run Camunda 8 on your machine for local development.",
    category: "Deploy and operate",
    deploy: "sm",
    to: "/docs/self-managed/quickstart/developer-quickstart/c8run/",
  },
  {
    title: "SaaS",
    description:
      "Use Camunda 8 as a fully managed cloud service, with no install.",
    category: "Deploy and operate",
    deploy: "saas",
    to: "/docs/components/saas/",
  },
  {
    title: "Self-Managed",
    description: "Install and run Camunda 8 on your own infrastructure.",
    category: "Deploy and operate",
    deploy: "sm",
    to: "/docs/self-managed/about-self-managed/",
  },
  {
    title: "Reference architectures",
    description: "Recommended production setups for Self-Managed.",
    category: "Deploy and operate",
    deploy: "sm",
    to: "/docs/self-managed/reference-architecture/",
  },
];
