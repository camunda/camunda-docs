module.exports = {
  Guides: [
    {
      type: "category",
      label: "Get started",
      link: {
        type: "doc",
        id: "guides/introduction-to-camunda",
      },
      items: [
        "guides/getting-started-hello-world",
        "guides/getting-started-agentic-orchestration",
        "guides/getting-started-example",
        "guides/orchestrate-human-tasks",
        "guides/orchestrate-apis",
      ],
    },
    {
      type: "category",
      label: "Migrate from Camunda 7",
      link: {
        type: "doc",
        id: "guides/migrating-from-camunda-7/index",
      },
      items: [
        "guides/migrating-from-camunda-7/migration-journey",
        "guides/migrating-from-camunda-7/conceptual-differences",
        {
          type: "category",
          label: "Migration tools",
          link: {
            type: "doc",
            id: "guides/migrating-from-camunda-7/migration-tooling/index",
          },
          items: [
            "guides/migrating-from-camunda-7/migration-tooling/diagram-converter",
            "guides/migrating-from-camunda-7/migration-tooling/code-conversion",
            {
              type: "category",
              label: "Data Migrator",
              link: {
                type: "doc",
                id: "guides/migrating-from-camunda-7/migration-tooling/data-migrator/index",
              },
              items: [
                "guides/migrating-from-camunda-7/migration-tooling/data-migrator/install",
                "guides/migrating-from-camunda-7/migration-tooling/data-migrator/runtime",
                {
                  type: "category",
                  label: "History",
                  link: {
                    type: "doc",
                    id: "guides/migrating-from-camunda-7/migration-tooling/data-migrator/history",
                  },
                  items: [
                    "guides/migrating-from-camunda-7/migration-tooling/data-migrator/history-coverage",
                  ],
                },
                "guides/migrating-from-camunda-7/migration-tooling/data-migrator/identity",
                "guides/migrating-from-camunda-7/migration-tooling/data-migrator/variables",
                "guides/migrating-from-camunda-7/migration-tooling/data-migrator/cockpit-plugin",
                "guides/migrating-from-camunda-7/migration-tooling/data-migrator/limitations",
                {
                  type: "category",
                  label: "Configuration & reference",
                  items: [
                    "guides/migrating-from-camunda-7/migration-tooling/data-migrator/database",
                    "guides/migrating-from-camunda-7/migration-tooling/data-migrator/config-examples",
                    "guides/migrating-from-camunda-7/migration-tooling/data-migrator/config-properties",
                  ],
                },
                "guides/migrating-from-camunda-7/migration-tooling/data-migrator/troubleshooting",
              ],
            },
            "guides/migrating-from-camunda-7/migration-tooling/version-compatibility",
            "guides/migrating-from-camunda-7/migration-tooling/update-guide",
          ],
        },
        "guides/migrating-from-camunda-7/migration-readiness",
      ],
    },
  ],
  BuildWithAI: [
    {
      type: "category",
      label: "Agentic orchestration",
      link: {
        type: "doc",
        id: "components/agentic-orchestration/overview",
      },
      items: [
        {
          type: "category",
          label: "Get started",
          link: {
            type: "doc",
            id: "components/agentic-orchestration/agentic-orchestration-overview",
          },
          items: [
            "components/agentic-orchestration/ai-agents",
            "components/agentic-orchestration/agent-definitions-and-instances",
            "components/agentic-orchestration/agent-states-and-metrics",
          ],
        },
        {
          type: "category",
          label: "Build",
          link: {
            type: "doc",
            id: "components/agentic-orchestration/build-agents",
          },
          items: [
            "components/agentic-orchestration/camunda-provided-llm",
            "components/agentic-orchestration/add-tool-to-ai-agent",
            "components/agentic-orchestration/rag-ai-agents",
            "components/agentic-orchestration/connect-external-agent",
            "components/agentic-orchestration/expose-process-as-mcp-tool",
          ],
        },
        {
          type: "category",
          label: "Evaluate",
          link: {
            type: "doc",
            id: "components/agentic-orchestration/evaluate-agents/evaluate-ai-agents",
          },
          items: [
            "components/agentic-orchestration/evaluate-agents/monitor-ai-agents",
            "components/agentic-orchestration/evaluate-agents/detect-off-rail-agents",
            "components/agentic-orchestration/evaluate-agents/analyze-ai-agents",
            "components/agentic-orchestration/evaluate-agents/test-ai-agents",
          ],
        },
        {
          type: "category",
          label: "Best practices",
          link: {
            type: "doc",
            id: "components/agentic-orchestration/best-practices-agentic",
          },
          items: [
            "components/agentic-orchestration/ai-usage-guidelines",
            "components/agentic-orchestration/ao-design",
            "components/agentic-orchestration/choose-right-model-agentic",
            "components/agentic-orchestration/model-recommendations-agentic",
          ],
        },
      ],
    },
    {
      type: "category",
      label: "ProcessOS",
      link: {
        type: "doc",
        id: "components/process-os/overview",
      },
      items: [
        {
          type: "category",
          label: "ProcessOS Harness",
          className: "sidebar-cta-preview sidebar-badge-early-access",
          link: {
            type: "doc",
            id: "components/process-os-harness/overview",
          },
          items: [
            {
              type: "category",
              label: "Setup",
              items: [
                "components/process-os-harness/setup/project-setup",
                "components/process-os-harness/setup/builder-workspace",
                "components/process-os-harness/setup/system-requirements",
              ],
            },
            "components/process-os-harness/installation",
            {
              type: "category",
              label: "Build",
              link: {
                type: "doc",
                id: "components/process-os-harness/build",
              },
              items: [
                "components/process-os-harness/build/governance-process",
                "components/process-os-harness/build/review-cycle",
                "components/process-os-harness/build/builder-task",
                {
                  type: "category",
                  label: "Phases",
                  items: [
                    "components/process-os-harness/build/phases/discovery",
                    "components/process-os-harness/build/phases/transformation",
                    "components/process-os-harness/build/phases/implementation",
                  ],
                },
              ],
            },
            {
              type: "category",
              label: "Best practices",
              items: [
                "components/process-os-harness/best-practices/data-handling",
              ],
            },
            "components/process-os-harness/changelog",
          ],
        },
      ],
    },
    "reference/mcp-docs/docs-mcp",
  ],
  Components: [
    "components/components-overview",
    {
      type: "category",
      label: "Introduction to Camunda 8",
      link: {
        type: "doc",
        id: "components/concepts/concepts-overview",
      },
      items: [
        {
          type: "category",
          label: "Processes",
          link: {
            type: "doc",
            id: "components/concepts/processes",
          },
          items: [
            "components/concepts/process-instance-creation",
            "components/concepts/process-instance-modification",
            "components/concepts/process-instance-migration",
            "components/concepts/process-instance-deletion",
            "components/concepts/process-instance-suspension",
            "components/concepts/incidents",
          ],
        },
        {
          type: "category",
          label: "Process modeling",
          link: {
            type: "doc",
            id: "components/modeler/about-modeler",
          },
          items: [
            "components/modeler/using-hub-and-desktop-modeler-together",
            require("./docs/components/modeler/forms/sidebar-schema"),
            require("./docs/components/modeler/element-templates/sidebar-schema"),
            "components/modeler/data-handling",
            "components/modeler/element-validation",
            require("./docs/components/modeler/reference/sidebar-schema"),
          ],
        },
        "components/concepts/workspaces",
        "components/concepts/projects",
        "components/concepts/clusters",
        "components/concepts/environments",
        "components/concepts/batch-operations",
        "components/concepts/workflow-patterns",
        {
          type: "category",
          label: "Identity and access management",
          link: {
            type: "doc",
            id: "components/concepts/access-control/access-control-overview",
          },
          items: [
            "components/concepts/access-control/authorizations",
            "components/concepts/access-control/connect-to-identity-provider",
            "components/concepts/access-control/mapping-rules",
            "components/concepts/multi-tenancy",
          ],
        },
        "components/concepts/job-workers",
        "components/concepts/outbound-connectors-job-workers",
        {
          type: "category",
          label: "Secrets",
          link: {
            type: "doc",
            id: "components/concepts/secrets",
          },
          items: [
            "components/concepts/secret-resolution",
            "components/concepts/secret-resolution-and-job-activation",
            "components/concepts/secret-resolution-incidents",
          ],
        },
        "components/concepts/element-templates",
        {
          Listeners: [
            "components/concepts/execution-listeners",
            {
              type: "category",
              label: "User task listeners",
              link: {
                type: "doc",
                id: "components/concepts/user-task-listeners",
              },
              items: [
                {
                  type: "category",
                  label: "Global user task listeners",
                  link: {
                    type: "doc",
                    id: "components/concepts/global-user-task-listeners",
                  },
                  items: [
                    "components/concepts/global-user-task-listeners/configuration",
                    "components/concepts/global-user-task-listeners/access-control",
                  ],
                },
                "components/concepts/listen-to-user-tasks",
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Messages",
          link: {
            type: "doc",
            id: "components/concepts/messages",
          },
          items: ["components/concepts/message-aggregation"],
        },
        "components/concepts/signals",
        "components/concepts/conditionals",
        "components/concepts/variables",
        "components/concepts/expressions",
        "components/concepts/resource-deletion",
        "components/concepts/decision-instance-deletion",
      ],
    },
    {
      type: "category",
      label: "Best Practices",
      link: {
        type: "doc",
        id: "components/best-practices/best-practices-overview",
      },
      items: [
        {
          "Project management": [
            "components/best-practices/management/following-the-customer-success-path",
            "components/best-practices/management/doing-a-proper-poc",
          ],
          Architecture: [
            "components/best-practices/architecture/data-flow",
            "components/best-practices/architecture/deciding-about-your-stack",
            {
              type: "category",
              label: "Size your environment",
              link: {
                type: "doc",
                id: "components/best-practices/architecture/sizing-your-environment",
              },
              items: [
                "components/best-practices/architecture/sizing-saas",
                "components/best-practices/architecture/sizing-self-managed",
                "components/best-practices/architecture/sizing-physical-tenants",
                "components/best-practices/architecture/sizing-benchmarks",
              ],
            },
            "components/best-practices/architecture/understanding-human-tasks-management",
          ],
          Development: [
            "components/best-practices/development/connecting-the-workflow-engine-with-your-world",
            "components/best-practices/development/service-integration-patterns",
            "components/best-practices/development/writing-good-workers",
            "components/best-practices/development/dealing-with-problems-and-exceptions",
            "components/best-practices/development/handling-data-in-processes",
            "components/best-practices/development/routing-events-to-processes",
            "components/best-practices/development/testing-process-definitions",
            "components/best-practices/development/local-development-with-element-templates",
          ],
          Modeling: [
            "components/best-practices/modeling/creating-readable-process-models",
            "components/best-practices/modeling/naming-bpmn-elements",
            "components/best-practices/modeling/naming-technically-relevant-ids",
            "components/best-practices/modeling/modeling-beyond-the-happy-path",
            "components/best-practices/modeling/modeling-with-situation-patterns",
            "components/best-practices/modeling/building-flexibility-into-bpmn-models",
            "components/best-practices/modeling/choosing-the-dmn-hit-policy",
            "components/best-practices/modeling/choosing-the-resource-binding-type",
          ],
          Operations: [
            "components/best-practices/operations/versioning-process-definitions",
            "components/best-practices/operations/reporting-about-processes",
          ],
          "CI/CD guidelines": [
            "components/best-practices/cicd-guidelines/element-templates-at-scale",
          ],
        },
      ],
    },
    {
      type: "category",
      label: "Features and integrations",
      link: {
        type: "doc",
        id: "components/features-integrations/features-integrations",
      },
      items: [
        {
          type: "category",
          label: "Intelligent document processing (IDP)",
          link: {
            type: "doc",
            id: "components/hub/workspace/modeler/idp",
          },
          items: [
            "components/hub/workspace/modeler/idp/idp-configuration",
            "components/hub/workspace/modeler/idp/idp-projects",
            "components/hub/workspace/modeler/idp/idp-templates-in-projects",
            "components/hub/workspace/modeler/idp/idp-document-classification",
            {
              type: "category",
              label: "Document extraction",
              link: {
                type: "doc",
                id: "components/hub/workspace/modeler/idp/idp-document-extraction",
              },
              items: [
                "components/hub/workspace/modeler/idp/idp-unstructured-extraction",
                "components/hub/workspace/modeler/idp/idp-structured-extraction",
              ],
            },
            // "components/hub/workspace/modeler/idp/idp-document-automation",
            {
              type: "category",
              label: "Integrate IDP into your processes",
              link: {
                type: "doc",
                id: "components/hub/workspace/modeler/idp/idp-integrate",
              },
              items: ["components/hub/workspace/modeler/idp/idp-example"],
            },
            "components/hub/workspace/modeler/idp/idp-key-concepts",
            "components/hub/workspace/modeler/idp/idp-reference",
          ],
        },
        {
          type: "category",
          label: "Robotic Process Automation (RPA)",
          link: {
            type: "doc",
            id: "components/rpa/overview",
          },
          items: [
            "components/rpa/getting-started",
            "components/rpa/production",
            {
              type: "link",
              label: "RPA library specifications",
              href: "https://camunda.github.io/rpa-python-libraries/",
            },
          ],
        },
        {
          type: "category",
          label: "Document handling",
          link: {
            type: "doc",
            id: "components/document-handling/getting-started",
          },
          items: [
            "components/document-handling/use-cases",
            "components/document-handling/upload-document-to-bpmn-process",
            "components/document-handling/display-and-download-document",
            "components/document-handling/send-document-to-external-system-via-connector",
          ],
        },
        "components/wait-states/overview",
        {
          type: "category",
          label: "Audit log",
          link: {
            type: "doc",
            id: "components/audit-log/overview",
          },
          items: [
            "components/audit-log/overview/access-control",
            "components/audit-log/overview/recorded-operations",
            "components/audit-log/overview/operation-structure",
          ],
        },
        {
          type: "category",
          label: "Camunda integrations",
          link: {
            type: "doc",
            id: "components/camunda-integrations/overview",
          },
          items: [
            {
              type: "category",
              label: "App Integrations",
              link: {
                type: "doc",
                id: "components/camunda-integrations/app-integrations/app-integrations",
              },
              items: [
                "components/camunda-integrations/app-integrations/microsoft-teams",
                "components/camunda-integrations/app-integrations/slack",
                "components/camunda-integrations/app-integrations/notification-rules",
                "components/camunda-integrations/app-integrations/installation",
                "components/camunda-integrations/app-integrations/troubleshoot",
              ],
            },
            "components/camunda-integrations/ms-teams",
            "components/camunda-integrations/slack",
            {
              type: "category",
              label: "SAP",
              link: {
                type: "doc",
                id: "components/camunda-integrations/sap/sap-integration",
              },
              items: [
                "components/camunda-integrations/sap/prerequisites",
                // {
                //   "Feature documentation": [
                //     "components/camunda-integrations/sap/feature/sap-demo-blueprint",
                //     "components/camunda-integrations/sap/feature/manage-sap-records",
                //     "components/camunda-integrations/sap/feature/connector-principal-propagation",
                //     "components/camunda-integrations/sap/feature/sap-advanced-mesh-events",
                //     "components/camunda-integrations/sap/feature/sap-task-center-mvp",
                //   ],
                // },
                {
                  "Integration modules": [
                    "components/camunda-integrations/sap/odata-connector",
                    "components/camunda-integrations/sap/rfc-connector",
                    "components/camunda-integrations/sap/eventing",
                    "components/camunda-integrations/sap/csap-cli",
                  ],
                },
                // {
                //   "Cross-cutting concerns": [
                //     "components/camunda-integrations/sap/cross-cutting/security",
                //     "components/camunda-integrations/sap/cross-cutting/logging-monitoring",
                //     "components/camunda-integrations/sap/cross-cutting/error-handling",
                //     "components/camunda-integrations/sap/cross-cutting/compliance",
                //   ],
                // },
                // {
                //   "Examples & templates": [
                //     "components/camunda-integrations/sap/examples/bpmn-templates",
                //     "components/camunda-integrations/sap/examples/sample-config",
                //     "components/camunda-integrations/sap/examples/test-data",
                //   ],
                // },
                // {
                //   "Troubleshooting & FAQs": [
                //     "components/camunda-integrations/sap/troubleshooting/troubleshooting",
                //     "components/camunda-integrations/sap/troubleshooting/pitfalls",
                //     "components/camunda-integrations/sap/troubleshooting/limitations",
                //   ],
                // },
              ],
            },
            {
              type: "category",
              label: "ServiceNow",
              link: {
                type: "doc",
                id: "components/camunda-integrations/servicenow/servicenow-integration",
              },
              items: [
                "components/camunda-integrations/servicenow/prerequisites",
                "components/camunda-integrations/servicenow/setup-and-configuration",
                "components/camunda-integrations/servicenow/camunda-spoke",
                {
                  type: "category",
                  label: "Connectors",
                  items: [
                    "components/camunda-integrations/servicenow/connectors/outbound-connector",
                    "components/camunda-integrations/servicenow/connectors/incident-handler",
                    "components/camunda-integrations/servicenow/connectors/flow-starter",
                  ],
                },
                "components/camunda-integrations/servicenow/blueprints",
                "components/camunda-integrations/servicenow/best-practices",
                "components/camunda-integrations/servicenow/troubleshooting",
                "components/camunda-integrations/servicenow/glossary",
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Early access",
          link: {
            type: "doc",
            id: "components/early-access/overview",
          },
          items: [
            {
              type: "category",
              label: "Alpha features",
              link: {
                type: "doc",
                id: "components/early-access/alpha/alpha-features",
              },
              items: [
                "components/early-access/alpha/bpmn-copilot/bpmn-copilot",
                "components/early-access/alpha/feel-copilot/feel-copilot",
                {
                  type: "category",
                  label: "A2A Client",
                  link: {
                    type: "doc",
                    id: "components/early-access/alpha/a2a-client/a2a-client",
                  },
                  items: [
                    "components/early-access/alpha/a2a-client/a2a-client-connector",
                    "components/early-access/alpha/a2a-client/a2a-client-polling-connector",
                    "components/early-access/alpha/a2a-client/a2a-client-webhook-connector",
                    "components/early-access/alpha/a2a-client/a2a-client-usage-patterns",
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: "category",
      label: "BPMN, DMN, and FEEL",
      link: {
        type: "doc",
        id: "components/concepts/bpmn-dmn-feel", // create this doc
      },
      items: [
        {
          BPMN: [
            "components/modeler/bpmn/modeler-bpmn",
            "components/modeler/bpmn/automating-a-process-using-bpmn",
            "components/modeler/bpmn/bpmn-primer",
            "components/modeler/bpmn/bpmn-coverage",
            "components/modeler/bpmn/data-flow",
            {
              Tasks: [
                "components/modeler/bpmn/tasks",
                "components/modeler/bpmn/service-tasks/service-tasks",
                "components/modeler/bpmn/user-tasks/user-tasks",
                "components/modeler/bpmn/receive-tasks/receive-tasks",
                "components/modeler/bpmn/business-rule-tasks/business-rule-tasks",
                "components/modeler/bpmn/script-tasks/script-tasks",
                "components/modeler/bpmn/send-tasks/send-tasks",
                "components/modeler/bpmn/manual-tasks/manual-tasks",
                "components/modeler/bpmn/undefined-tasks/undefined-tasks",
              ],
            },
            {
              Gateways: [
                "components/modeler/bpmn/gateways",
                "components/modeler/bpmn/exclusive-gateways/exclusive-gateways",
                "components/modeler/bpmn/parallel-gateways/parallel-gateways",
                "components/modeler/bpmn/event-based-gateways/event-based-gateways",
                "components/modeler/bpmn/inclusive-gateways/inclusive-gateways",
              ],
            },
            {
              Events: [
                "components/modeler/bpmn/events",
                "components/modeler/bpmn/none-events/none-events",
                "components/modeler/bpmn/message-events/message-events",
                "components/modeler/bpmn/signal-events/signal-events",
                "components/modeler/bpmn/timer-events/timer-events",
                "components/modeler/bpmn/conditional-events/conditional-events",
                "components/modeler/bpmn/error-events/error-events",
                "components/modeler/bpmn/escalation-events/escalation-events",
                "components/modeler/bpmn/terminate-events/terminate-events",
                "components/modeler/bpmn/link-events/link-events",
                "components/modeler/bpmn/compensation-events/compensation-events",
              ],
            },
            {
              Subprocesses: [
                "components/modeler/bpmn/subprocesses",
                "components/modeler/bpmn/embedded-subprocesses/embedded-subprocesses",
                "components/modeler/bpmn/call-activities/call-activities",
                "components/modeler/bpmn/event-subprocesses/event-subprocesses",
                "components/modeler/bpmn/ad-hoc-subprocesses/ad-hoc-subprocesses",
              ],
            },
            {
              Markers: [
                "components/modeler/bpmn/markers",
                "components/modeler/bpmn/multi-instance/multi-instance",
                "components/modeler/bpmn/compensation-handler/compensation-handler",
              ],
            },
          ],
        },
        require("./docs/components/modeler/dmn/sidebar-schema"),
        require("./docs/components/modeler/feel/sidebar-schema"),
      ],
    },
    {
      type: "category",
      label: "Orchestration Cluster",
      link: {
        type: "doc",
        id: "components/orchestration-cluster",
      },
      items: [
        {
          type: "category",
          label: "Zeebe",
          link: {
            type: "doc",
            id: "components/zeebe/zeebe-overview",
          },
          items: [
            "components/zeebe/technical-concepts/technical-concepts-overview",
            "components/zeebe/technical-concepts/architecture",
            "components/zeebe/technical-concepts/batch-operations",
            "components/zeebe/technical-concepts/clustering",
            "components/zeebe/technical-concepts/health",
            "components/zeebe/technical-concepts/partitions",
            "components/zeebe/technical-concepts/internal-processing",
            "components/zeebe/technical-concepts/process-lifecycles",
            "components/zeebe/technical-concepts/protocols",
          ],
        },
        {
          type: "category",
          label: "Operate",
          link: {
            type: "doc",
            id: "components/operate/operate-introduction",
          },
          items: [
            {
              Overview: [
                "components/operate/overview/access-control",
                "components/operate/overview/batch-operations-overview",
                "components/operate/overview/batch-operation-details-overview",
              ],
            },
            "components/operate/userguide/basic-operate-navigation",
            "components/operate/userguide/filter-process-instances",
            "components/operate/userguide/resolve-incidents-update-variables",
            "components/operate/userguide/selections-operations",
            "components/operate/userguide/monitor-batch-operations",
            "components/operate/userguide/manage-batch-operations",
            "components/operate/userguide/delete-finished-instances",
            "components/operate/userguide/delete-resources",
            "components/operate/userguide/suspend-resume-process-instance",
            {
              "Process instance modification": [
                "components/operate/userguide/process-instance-modification",
                "components/operate/userguide/process-instance-batch-modification",
              ],
            },
            "components/operate/userguide/process-instance-migration",
            "components/operate/userguide/audit-operations",
            "components/operate/userguide/view-wait-states",
          ],
        },
        {
          type: "category",
          label: "Tasklist",
          link: {
            type: "doc",
            id: "components/tasklist/introduction-to-tasklist",
          },
          items: [
            "components/tasklist/userguide/access-control",
            "components/tasklist/user-task-authorization",
            "components/tasklist/userguide/using-tasklist",
            "components/tasklist/api-versions",
            "components/tasklist/userguide/managing-tasks",
            "components/tasklist/userguide/using-filters",
            "components/tasklist/userguide/defining-task-priorities",
            "components/tasklist/userguide/starting-processes",
            "components/tasklist/userguide/tasklist-localization",
            "components/tasklist/userguide/audit-task-history",
          ],
        },
        {
          type: "category",
          label: "Admin",
          link: {
            type: "doc",
            id: "components/admin/admin-introduction",
          },
          items: [
            "components/admin/access-control",
            "components/admin/user",
            "components/admin/group",
            "components/admin/role",
            "components/admin/authorization",
            "components/admin/client",
            "components/admin/mapping-rules",
            "components/admin/tenant",
            "components/admin/cluster-admin",
            "components/admin/cluster-variables",
            "components/admin/global-user-task-listeners",
            "components/admin/audit-operations",
          ],
        },
      ],
    },
    {
      type: "category",
      label: "Camunda Hub",
      link: {
        type: "doc",
        id: "components/hub/camunda-hub",
      },
      items: [
        {
          type: "category",
          label: "Organization",
          link: {
            type: "doc",
            id: "components/hub/organization/organization",
          },
          items: [
            {
              type: "category",
              label: "Manage workspaces",
              link: {
                type: "doc",
                id: "components/hub/organization/manage-workspaces/manage-workspaces",
              },
              items: [
                "components/hub/organization/manage-workspaces/manage",
                "components/hub/organization/manage-workspaces/manage-workspace-members",
              ],
            },
            {
              type: "category",
              label: "Manage environments",
              link: {
                type: "doc",
                id: "components/hub/organization/manage-environments/manage-environments",
              },
              items: [
                "components/hub/organization/manage-environments/assign-environments",
              ],
            },
            {
              type: "category",
              label: "Manage clusters",
              link: {
                type: "doc",
                id: "components/hub/organization/manage-clusters/index",
              },
              items: [
                "components/hub/organization/manage-clusters/cluster-connectors",
              ],
            },
            {
              type: "category",
              label: "Manage the catalog",
              link: {
                type: "doc",
                id: "components/hub/organization/manage-catalog/manage-catalog",
              },
              items: [
                "components/hub/organization/manage-catalog/getting-started-catalog",
                "components/hub/organization/manage-catalog/manage-asset-lifecycle",
                "components/hub/organization/manage-catalog/track-asset-usage",
                "components/hub/organization/manage-catalog/sync-multiple-repositories",
              ],
            },
            "components/hub/organization/analyze-operations/business-value-dashboard",
            {
              type: "category",
              label: "Manage credentials",
              link: {
                type: "doc",
                id: "components/hub/organization/credentials/credentials",
              },
              items: [
                "components/hub/organization/credentials/credentials-modeling-interface",
              ],
            },
            "components/hub/organization/console",
            {
              type: "category",
              label: "Manage organization",
              link: {
                type: "doc",
                id: "components/hub/organization/manage-organization-settings/organization-settings",
              },
              items: ["components/hub/organization/users-and-roles"],
            },
            "components/hub/workspace/manage-projects/recently-deleted",
            {
              type: "category",
              label: "Analyze operations",
              link: {
                type: "doc",
                id: "components/hub/organization/analyze-operations/analyze-operations",
              },
              items: [
                "components/hub/organization/analyze-operations/job-dashboard",
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Workspace",
          link: {
            type: "doc",
            id: "components/hub/workspace/workspace",
          },
          items: [
            {
              type: "category",
              label: "Manage projects",
              link: {
                type: "doc",
                id: "components/hub/workspace/manage-projects/manage-projects",
              },
              items: [
                "components/hub/workspace/manage-projects/create-a-project",
                "components/hub/workspace/manage-projects/validate-project",
                "components/hub/workspace/manage-projects/project-versioning",
                "components/hub/workspace/manage-projects/deploy-project",
                "components/hub/workspace/manage-projects/git-sync",
                "components/hub/workspace/manage-projects/project-settings",
              ],
            },
            {
              type: "category",
              label: "Model business processes",
              link: {
                type: "doc",
                id: "components/hub/workspace/modeler/index",
              },
              items: [
                {
                  Model: [
                    "components/hub/workspace/modeler/modeling/model-your-first-diagram",
                    "components/hub/workspace/modeler/modeling/browse-all-resources",
                    "components/hub/workspace/modeler/modeling/utilize-forms",
                    "components/hub/workspace/modeler/run-or-publish-your-process",
                    "components/hub/workspace/modeler/modeling/connect-to-a-runtime",
                    "components/hub/workspace/modeler/process-landscape-visualization",
                    "components/hub/workspace/modeler/modeling/fix-problems-in-your-diagram",
                    "components/hub/workspace/modeler/modeling/versions",
                    "components/hub/workspace/modeler/modeling/file-download",
                    "components/hub/workspace/modeler/modeling/camunda-marketplace",
                    {
                      type: "category",
                      label: "Import",
                      items: [
                        "components/hub/workspace/modeler/modeling/import-diagram",
                        "components/hub/workspace/modeler/modeling/import-resources",
                        "components/hub/workspace/modeler/modeling/prepare-resources",
                      ],
                    },
                    {
                      type: "category",
                      label: "Element templates",
                      link: {
                        type: "doc",
                        id: "components/hub/workspace/modeler/element-templates/manage-element-templates",
                      },
                      items: [
                        "components/hub/workspace/modeler/element-templates/element-template-generator",
                        "components/hub/workspace/modeler/element-templates/using-templates-in-modeler",
                        "components/hub/workspace/modeler/element-templates/use-catalog-assets",
                        "components/hub/workspace/modeler/element-templates/save-as-element-templates",
                        "components/hub/workspace/modeler/element-templates/best-practices",
                      ],
                    },
                    {
                      "AI features": [
                        "components/hub/workspace/modeler/modeling/advanced-modeling/camunda-docs-ai",
                      ],
                    },
                    {
                      "Advanced modeling": [
                        "components/hub/workspace/modeler/modeling/advanced-modeling/business-rule-task-linking",
                        "components/hub/workspace/modeler/modeling/advanced-modeling/call-activity-linking",
                        "components/hub/workspace/modeler/modeling/advanced-modeling/form-linking",
                        "components/hub/workspace/modeler/modeling/advanced-modeling/process-documentation-with-readme-files",
                      ],
                    },
                  ],
                },
                {
                  type: "category",
                  label: "Collaborate",
                  link: {
                    type: "doc",
                    id: "components/hub/workspace/modeler/collaboration/collaboration",
                  },
                  items: [
                    "components/hub/workspace/modeler/collaboration/collaborate-with-modes",
                    "components/hub/workspace/modeler/collaboration/design-your-process",
                    "components/hub/workspace/modeler/collaboration/implement-your-process",
                    "components/hub/workspace/modeler/integrate-modeler-in-ci-cd",
                  ],
                },
                {
                  Validate: [
                    "components/hub/workspace/modeler/validation/test-your-process",
                    "components/hub/workspace/modeler/validation/test-files",
                    "components/hub/workspace/modeler/validation/token-simulation",
                    "components/hub/workspace/modeler/validation/element-validation",
                  ],
                },
                "components/hub/workspace/modeler/modeler-settings",
              ],
            },
            {
              type: "doc",
              id: "components/hub/workspace/manage-workspace/manage-workspace",
            },
          ],
        },
      ],
    },
    {
      type: "category",
      label: "Desktop Modeler",
      link: {
        type: "doc",
        id: "components/modeler/desktop-modeler/index",
      },
      items: [
        "components/modeler/desktop-modeler/install-the-modeler",
        "components/modeler/desktop-modeler/model-your-first-diagram",
        "components/modeler/desktop-modeler/connect-to-camunda-8",
        "components/modeler/desktop-modeler/deploy-diagram",
        "components/modeler/desktop-modeler/start-instance",
        "components/modeler/desktop-modeler/projects",
        "components/modeler/desktop-modeler/utilize-forms",
        "components/modeler/desktop-modeler/use-connectors",
        "components/modeler/desktop-modeler/credentials",
        {
          "Element templates": [
            "components/modeler/desktop-modeler/element-templates/configuring-templates",
            "components/modeler/desktop-modeler/element-templates/hosting-template-sources",
            "components/modeler/desktop-modeler/element-templates/using-templates",
          ],
        },
        {
          "Additional configuration": [
            "components/modeler/desktop-modeler/flags/flags",
            "components/modeler/desktop-modeler/plugins/plugins",
            "components/modeler/desktop-modeler/custom-lint-rules/custom-lint-rules",
            "components/modeler/desktop-modeler/search-paths/search-paths",
            "components/modeler/desktop-modeler/telemetry/telemetry",
          ],
        },
        "components/modeler/desktop-modeler/settings/settings",
        "components/modeler/desktop-modeler/element-validation",
        "components/modeler/desktop-modeler/troubleshooting",
      ],
    },
    {
      type: "category",
      label: "Connectors",
      link: {
        type: "doc",
        id: "components/connectors/introduction-to-connectors",
      },
      items: [
        {
          type: "category",
          label: "How to use connectors",
          link: {
            type: "doc",
            id: "components/connectors/use-connectors/index",
          },
          items: [
            "components/connectors/use-connectors/migrate-secrets",
            "components/connectors/use-connectors/configuring-out-of-the-box-connectors",
            "components/connectors/connector-types",
            "components/connectors/use-connectors/inbound",
            "components/connectors/use-connectors/outbound",
          ],
        },
        {
          type: "category",
          label: "Advanced connector topics",
          items: [
            "components/connectors/advanced-topics/connector-deduplication",
            "components/connectors/advanced-topics/inbound-lifecycle",
            "components/connectors/advanced-topics/intrinsic-functions",
            "components/connectors/use-connectors-in-hybrid-mode",
          ],
        },
        {
          type: "category",
          label: "Built-in connectors",
          link: {
            type: "doc",
            id: "components/connectors/out-of-the-box-connectors/available-connectors-overview",
          },
          items: [
            {
              "Agentic AI": [
                {
                  type: "category",
                  label: "AI Agent",
                  link: {
                    type: "doc",
                    id: "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent",
                  },
                  items: [
                    {
                      type: "category",
                      label: "AI Agent Sub-process",
                      link: {
                        type: "doc",
                        id: "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-subprocess",
                      },
                      items: [
                        "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-subprocess-example",
                      ],
                    },
                    {
                      type: "category",
                      label: "AI Agent Task",
                      link: {
                        type: "doc",
                        id: "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-task",
                      },
                      items: [
                        "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-task-example",
                      ],
                    },
                    {
                      type: "category",
                      label: "Fundamentals",
                      items: [
                        "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-execution-model",
                        "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-tool-definitions",
                        "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-model-providers",
                        "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-documents",
                      ],
                    },
                    {
                      type: "category",
                      label: "Advanced topics",
                      items: [
                        "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-process-instance-migration",
                        "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-customization",
                      ],
                    },
                    "components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-upgrade",
                  ],
                },
                {
                  type: "category",
                  label: "MCP Client",
                  link: {
                    type: "doc",
                    id: "components/connectors/out-of-the-box-connectors/agentic-ai-mcp-client",
                  },
                  items: [
                    "components/connectors/out-of-the-box-connectors/agentic-ai-mcp-client-connector",
                    "components/connectors/out-of-the-box-connectors/agentic-ai-mcp-remote-client-connector",
                    "components/connectors/out-of-the-box-connectors/agentic-ai-mcp-client-config",
                    "components/connectors/out-of-the-box-connectors/agentic-ai-mcp-client-tool-discovery",
                    "components/connectors/out-of-the-box-connectors/agentic-ai-mcp-client-human-in-the-loop",
                  ],
                },
                "components/connectors/out-of-the-box-connectors/agentic-ai-mcp-start-event",
                "components/connectors/out-of-the-box-connectors/agentic-ai-ad-hoc-tools-schema-resolver",
              ],
            },
            {
              "Amazon AWS": [
                "components/connectors/out-of-the-box-connectors/amazon-bedrock",
                "components/connectors/out-of-the-box-connectors/amazon-bedrock-agentcore-long-term-memory",
                "components/connectors/out-of-the-box-connectors/amazon-bedrock-agentcore-runtime",
                "components/connectors/out-of-the-box-connectors/amazon-bedrock-codeinterpreter",
                "components/connectors/out-of-the-box-connectors/amazon-bedrock-knowledgebase",
                "components/connectors/out-of-the-box-connectors/amazon-comprehend",
                "components/connectors/out-of-the-box-connectors/amazon-dynamodb",
                {
                  "AWS EventBridge": [
                    "components/connectors/out-of-the-box-connectors/amazon-eventbridge-inbound",
                    "components/connectors/out-of-the-box-connectors/amazon-eventbridge-outbound",
                  ],
                },
                "components/connectors/out-of-the-box-connectors/aws-lambda",
                "components/connectors/out-of-the-box-connectors/amazon-sagemaker",
                {
                  "AWS SNS": [
                    "components/connectors/out-of-the-box-connectors/amazon-sns-inbound",
                    "components/connectors/out-of-the-box-connectors/amazon-sns-outbound",
                  ],
                },
                {
                  "AWS SQS": [
                    "components/connectors/out-of-the-box-connectors/amazon-sqs-inbound",
                    "components/connectors/out-of-the-box-connectors/amazon-sqs-outbound",
                  ],
                },
                "components/connectors/out-of-the-box-connectors/amazon-s3",
                "components/connectors/out-of-the-box-connectors/amazon-textract",
              ],
            },
            "components/connectors/out-of-the-box-connectors/app-integrations",
            "components/connectors/out-of-the-box-connectors/asana",
            "components/connectors/out-of-the-box-connectors/automation-anywhere",
            "components/connectors/out-of-the-box-connectors/blueprism",
            "components/connectors/out-of-the-box-connectors/box",
            "components/connectors/out-of-the-box-connectors/csv",
            {
              type: "category",
              label: "Databricks",
              link: {
                type: "doc",
                id: "components/connectors/out-of-the-box-connectors/databricks/databricks",
              },
              items: [
                "components/connectors/out-of-the-box-connectors/databricks/databricks-ai-fraud-detection",
              ],
            },
            "components/connectors/out-of-the-box-connectors/easy-post",
            "components/connectors/out-of-the-box-connectors/elevenlabs",
            {
              Email: [
                "components/connectors/out-of-the-box-connectors/email-inbound",
                "components/connectors/out-of-the-box-connectors/email-outbound",
              ],
            },
            {
              GitHub: [
                "components/connectors/out-of-the-box-connectors/github-inbound",
                "components/connectors/out-of-the-box-connectors/github-outbound",
              ],
            },
            "components/connectors/out-of-the-box-connectors/gitlab",
            {
              Google: [
                "components/connectors/out-of-the-box-connectors/google-cloud-storage",
                "components/connectors/out-of-the-box-connectors/googledrive",
                "components/connectors/out-of-the-box-connectors/google-maps-platform",
                "components/connectors/out-of-the-box-connectors/google-sheets",
                "components/connectors/out-of-the-box-connectors/google-gemini",
              ],
            },
            "components/connectors/protocol/graphql",
            "components/connectors/protocol/polling",
            "components/connectors/protocol/http-webhook",
            "components/connectors/out-of-the-box-connectors/hubspot",
            "components/connectors/out-of-the-box-connectors/hugging-face",
            "components/connectors/out-of-the-box-connectors/kafka",
            "components/connectors/out-of-the-box-connectors/message-send",
            {
              Microsoft: [
                "components/connectors/out-of-the-box-connectors/azure-open-ai",
                "components/connectors/out-of-the-box-connectors/azure-blob-storage",
                "components/connectors/out-of-the-box-connectors/microsoft-teams",
                "components/connectors/out-of-the-box-connectors/microsoft-o365-mail",
                "components/connectors/out-of-the-box-connectors/microsoft-o365-mail-inbound",
              ],
            },
            "components/connectors/out-of-the-box-connectors/mixpanel",
            "components/connectors/out-of-the-box-connectors/notion",
            "components/connectors/out-of-the-box-connectors/openai",
            "components/connectors/out-of-the-box-connectors/orchestration-cluster-api",
            "components/connectors/out-of-the-box-connectors/rabbitmq",
            "components/connectors/protocol/rest",
            "components/connectors/out-of-the-box-connectors/salesforce",
            "components/connectors/out-of-the-box-connectors/sendgrid",
            "components/connectors/out-of-the-box-connectors/slack",
            "components/connectors/out-of-the-box-connectors/snowflake",
            "components/connectors/protocol/soap",
            "components/connectors/out-of-the-box-connectors/sql",
            "components/connectors/out-of-the-box-connectors/twilio",
            "components/connectors/out-of-the-box-connectors/uipath",
            "components/connectors/out-of-the-box-connectors/embeddings-vector-db",
            "components/connectors/out-of-the-box-connectors/whatsapp",
          ],
        },
        {
          type: "category",
          label: "Build custom connectors",
          link: {
            type: "doc",
            id: "components/connectors/custom-built-connectors/build-connector",
          },
          items: [
            {
              type: "category",
              label: "Connector templates",
              link: {
                type: "doc",
                id: "components/connectors/custom-built-connectors/connector-templates",
              },
              items: [
                "components/connectors/manage-connector-templates",
                "components/connectors/custom-built-connectors/create-connector-from-rest",
                "components/connectors/custom-built-connectors/credential-templates",
              ],
            },
            "components/connectors/custom-built-connectors/connector-sdk",
            "components/connectors/custom-built-connectors/host-custom-connectors",
          ],
        },
      ],
    },
    {
      type: "category",
      label: "Optimize",
      link: {
        type: "doc",
        id: "components/optimize/what-is-optimize",
      },
      items: [
        "components/optimize/improve-processes-with-optimize",
        "components/optimize/userguide/collections-dashboards-reports",
        "components/optimize/userguide/user-permissions",
        "components/optimize/userguide/data-sources",
        {
          Dashboards: [
            "components/optimize/userguide/creating-dashboards",
            "components/optimize/userguide/edit-mode",
            "components/optimize/userguide/view-mode",
          ],
        },
        {
          "Dashboards maintained by Camunda": [
            "components/optimize/userguide/process-dashboards",
            "components/optimize/userguide/instant-process-dashboards",
            "components/optimize/userguide/agentic-control-plane",
          ],
        },
        "components/optimize/userguide/creating-reports",
        "components/optimize/userguide/process-KPIs",

        {
          "Process analysis": [
            "components/optimize/userguide/process-analysis/process-analysis-overview",
            "components/optimize/userguide/process-analysis/task-analysis",
            "components/optimize/userguide/process-analysis/branch-analysis",
            "components/optimize/userguide/process-analysis/user-task-analytics",
            {
              "Report analysis": [
                "components/optimize/userguide/process-analysis/report-analysis/overview",
                {
                  "Edit mode": [
                    "components/optimize/userguide/process-analysis/report-analysis/edit-mode",
                    "components/optimize/userguide/process-analysis/report-analysis/select-process-definitions",
                    "components/optimize/userguide/process-analysis/report-analysis/define-reports",
                    "components/optimize/userguide/process-analysis/report-analysis/measures",
                    "components/optimize/userguide/process-analysis/report-analysis/compare-target-values",
                    "components/optimize/userguide/process-analysis/report-analysis/process-instance-parts",
                    "components/optimize/userguide/process-analysis/report-analysis/configure-reports",
                  ],
                },

                "components/optimize/userguide/process-analysis/report-analysis/view-mode",
              ],
            },

            {
              Filters: [
                "components/optimize/userguide/process-analysis/filters",
                "components/optimize/userguide/process-analysis/metadata-filters",
                "components/optimize/userguide/process-analysis/instance-state-filters",
                "components/optimize/userguide/process-analysis/flow-node-filters",
                "components/optimize/userguide/process-analysis/process-instance-filters",
                "components/optimize/userguide/process-analysis/variable-filters",
              ],
            },
          ],
        },

        {
          "Additional features": [
            "components/optimize/userguide/additional-features/alerts",
            "components/optimize/userguide/additional-features/export-import",
            "components/optimize/userguide/additional-features/variable-labeling",
            "components/optimize/userguide/additional-features/process-variants-comparison",
            "components/optimize/userguide/additional-features/ml-dataset",
          ],
        },
      ],
    },
    {
      type: "category",
      label: "Camunda 8 SaaS",
      link: {
        type: "doc",
        id: "components/saas/saas",
      },
      items: [
        {
          type: "category",
          label: "Clusters",
          link: {
            type: "doc",
            id: "components/saas/clusters",
          },
          items: [
            "components/saas/clusters/create-cluster",
            "components/saas/clusters/manage-cluster",
            "components/saas/clusters/manage-api-clients",
            "components/saas/clusters/manage-secrets",
            "components/saas/clusters/manage-alerts",
            "components/saas/clusters/manage-ip-allowlists",
            "components/saas/clusters/create-backups",
            "components/saas/clusters/settings",
            "components/saas/clusters/connect-external-identity-provider",
            "components/saas/clusters/cluster-capacity",
            "components/saas/clusters/configure-audit-log",
            "components/saas/clusters/troubleshoot-clusters",
          ],
        },
        {
          type: "category",
          label: "Organization",
          link: {
            type: "doc",
            id: "components/saas/organization/organization",
          },
          items: [
            "components/saas/organization/organization-ownership",
            "components/saas/organization/create-manage-users",
            "components/saas/organization/manage-user-groups",
            "components/saas/organization/resource-based-auth",
            "components/saas/organization/external-sso",
            "components/saas/organization/view-organization-activity",
            "components/saas/organization/enable-alpha-features",
            "components/saas/organization/usage-history",
            "components/saas/organization/usage-alerts",
            "components/saas/organization/switch-organization",
            "components/saas/organization/delete-account",
            {
              "Manage plan": [
                "components/saas/organization/manage-plan/create-account",
                "components/saas/organization/manage-plan/available-plans",
                "components/saas/organization/manage-plan/update-billing-reservations",
              ],
            },
          ],
        },
        "components/saas/regions",
        "components/saas/data-locations",
        {
          type: "category",
          label: "Monitoring",
          link: {
            type: "doc",
            id: "components/saas/monitoring/overview",
          },
          items: [
            {
              type: "category",
              label: "Cluster Metrics endpoint",
              link: {
                type: "doc",
                id: "components/saas/monitoring/cluster-metrics-endpoint/overview",
              },
              items: [
                "components/saas/monitoring/cluster-metrics-endpoint/set-up-cluster-metrics-endpoint",
                "components/saas/monitoring/cluster-metrics-endpoint/configure-monitoring-systems-to-scrape-metrics",
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Secure connectivity (AWS PrivateLink)",
          link: {
            type: "doc",
            id: "components/saas/secure-connectivity/secure-connectivity-AWS",
          },
          items: [
            "components/saas/secure-connectivity/enable-secure-connectivity",
          ],
        },

        {
          type: "category",
          label: "Encryption",
          link: {
            type: "doc",
            id: "components/saas/byok/overview",
          },
          items: [
            "components/saas/encryption-at-rest",
            "components/saas/byok/aws-external-encryption-setup",
            "components/saas/byok/key-rotation-audit-logging",
            "components/saas/byok/key-state-behavior",
            "components/saas/byok/faq-and-troubleshooting",
          ],
        },

        {
          type: "category",
          label: "Backup and restore",
          link: {
            type: "doc",
            id: "components/saas/backup-restore-overview",
          },
          items: [
            "components/saas/backups",
            "components/saas/how-to-restore",
            "components/saas/restore-scenarios",
            "components/saas/restore-troubleshooting",
            "components/saas/cross-region-cold-recovery",
          ],
        },
        "components/saas/auto-updates",
        "components/saas/data-retention",
        "components/saas/camunda-help-center",
        "components/saas/status",
        "components/saas/saas-ip-addresses",
      ],
    },

    "reference/glossary",
  ],
  "APIs & Tools": [
    "apis-tools/working-with-apis-tools",
    {
      APIs: [
        require("./docs/apis-tools/orchestration-cluster-api-rest/sidebar-schema"),
        require("./docs/apis-tools/management-api/sidebar-schema"),
        require("./docs/apis-tools/orchestration-cluster-api-mcp/sidebar-schema"),
        require("./docs/apis-tools/processes-mcp/sidebar-schema"),
        require("./docs/apis-tools/administration-api/sidebar-schema"),
        require("./docs/apis-tools/hub-api-saas/sidebar-schema"),
        require("./docs/apis-tools/hub-api-sm/sidebar-schema"),
        {
          type: "category",
          label: "Optimize API",
          link: {
            type: "doc",
            id: "apis-tools/optimize-api/overview",
          },
          items: [
            "apis-tools/optimize-api/optimize-api-authentication",
            "apis-tools/optimize-api/optimize-api-tutorial",
            {
              Configuration: [
                "apis-tools/optimize-api/configuration/enable-sharing",
                "apis-tools/optimize-api/configuration/disable-sharing",
              ],
            },

            {
              Dashboard: [
                "apis-tools/optimize-api/dashboard/get-dashboard-ids",
                "apis-tools/optimize-api/dashboard/delete-dashboard",
                "apis-tools/optimize-api/dashboard/export-dashboard-definitions",
              ],
            },

            {
              Report: [
                "apis-tools/optimize-api/report/get-report-ids",
                "apis-tools/optimize-api/report/delete-report",
                "apis-tools/optimize-api/report/export-report-definitions",
                "apis-tools/optimize-api/report/get-data-export",
              ],
            },
            "apis-tools/optimize-api/external-variable-ingestion",
            "apis-tools/optimize-api/health-readiness",
            "apis-tools/optimize-api/import-entities",
            "apis-tools/optimize-api/variable-labeling",
            "apis-tools/optimize-api/delete-process-definition-data",
          ],
        },
        require("./docs/apis-tools/zeebe-api/sidebar-schema"),
        {
          Deprecated: [
            require("./docs/apis-tools/web-modeler-api/sidebar-schema"),
            {
              "Zeebe API (REST)": [
                "apis-tools/zeebe-api-rest/zeebe-api-rest-overview",
                "apis-tools/zeebe-api-rest/zeebe-api-rest-authentication",
                "apis-tools/zeebe-api-rest/zeebe-api-tutorial",
                {
                  Specifications: [
                    {
                      type: "doc",
                      id: "apis-tools/zeebe-api-rest/specifications/zeebe-rest-api",
                    },
                    {
                      type: "category",
                      label: "Cluster",
                      items: [
                        {
                          type: "doc",
                          id: "apis-tools/zeebe-api-rest/specifications/get-cluster-topology",
                          label: "Get cluster topology",
                          className: "api-method get",
                        },
                      ],
                    },
                    {
                      type: "category",
                      label: "User task",
                      items: [
                        {
                          type: "doc",
                          id: "apis-tools/zeebe-api-rest/specifications/complete-a-user-task",
                          label: "Complete a user task",
                          className: "api-method post",
                        },
                        {
                          type: "doc",
                          id: "apis-tools/zeebe-api-rest/specifications/assign-a-user-task",
                          label: "Assign a user task",
                          className: "api-method post",
                        },
                        {
                          type: "doc",
                          id: "apis-tools/zeebe-api-rest/specifications/update-a-user-task",
                          label: "Update a user task",
                          className: "api-method patch",
                        },
                        {
                          type: "doc",
                          id: "apis-tools/zeebe-api-rest/specifications/unassign-a-user-task",
                          label: "Unassign a user task",
                          className: "api-method delete",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        "apis-tools/choose-between-rest-and-grpc",
      ],
    },
    {
      "API Clients": [
        {
          type: "category",
          label: "Java client",
          link: {
            type: "doc",
            id: "apis-tools/java-client/getting-started",
          },
          items: [
            "apis-tools/java-client/job-worker",
            "apis-tools/java-client/physical-tenants",
            "apis-tools/java-client/secrets",
            "apis-tools/java-client/logging",
          ],
        },
        {
          type: "category",
          label: "Camunda Spring Boot Starter",
          link: {
            type: "doc",
            id: "apis-tools/camunda-spring-boot-starter/getting-started",
          },
          items: [
            "apis-tools/camunda-spring-boot-starter/configuration",
            "apis-tools/camunda-spring-boot-starter/properties-reference",
          ],
        },
        require("./docs/apis-tools/c8ctl/sidebar-schema"),
        {
          type: "category",
          label: "C# SDK",
          link: {
            type: "doc",
            id: "apis-tools/csharp-sdk",
          },
          items: [
            {
              type: "autogenerated",
              dirName: "apis-tools/csharp-sdk",
            },
          ],
        },
        {
          type: "category",
          label: "Go SDK",
          className: "sidebar-cta-preview",
          link: {
            type: "doc",
            id: "apis-tools/go-sdk",
          },
          items: [
            {
              type: "autogenerated",
              dirName: "apis-tools/go-sdk",
            },
          ],
        },
        {
          type: "category",
          label: "Python SDK",
          link: {
            type: "doc",
            id: "apis-tools/python-sdk",
          },
          items: [
            {
              type: "autogenerated",
              dirName: "apis-tools/python-sdk",
            },
          ],
        },
        {
          type: "category",
          label: "Rust SDK",
          className: "sidebar-cta-preview",
          link: {
            type: "doc",
            id: "apis-tools/rust-sdk",
          },
          items: [
            {
              type: "autogenerated",
              dirName: "apis-tools/rust-sdk",
            },
          ],
        },
        {
          type: "category",
          label: "PHP SDK",
          className: "sidebar-cta-preview",
          link: {
            type: "doc",
            id: "apis-tools/php-sdk",
          },
          items: [
            {
              type: "autogenerated",
              dirName: "apis-tools/php-sdk",
            },
          ],
        },
        {
          type: "category",
          label: "TypeScript SDK",
          link: {
            type: "doc",
            id: "apis-tools/typescript/typescript-sdk",
          },
          items: [
            "apis-tools/typescript/camunda8-sdk",
            "apis-tools/typescript/oca-client",
            "apis-tools/typescript/migrating-to-oca",
            "apis-tools/typescript/backpressure",
            "apis-tools/typescript/eventual-consistency",
            {
              type: "category",
              label: "API Reference",
              items: [
                {
                  type: "autogenerated",
                  dirName: "apis-tools/typescript/api-reference",
                },
              ],
            },
          ],
        },
        {
          "Community clients": [
            "apis-tools/community-clients/index",
            "apis-tools/build-your-own-client",
          ],
        },
      ],
    },
    require("./docs/apis-tools/frontend-development/sidebar-schema"),
    {
      Testing: [
        {
          type: "category",
          label: "Camunda Process Test",
          link: {
            type: "doc",
            id: "apis-tools/testing/getting-started",
          },
          items: [
            "apis-tools/testing/configuration",
            "apis-tools/testing/assertions",
            "apis-tools/testing/utilities",
            "apis-tools/testing/connectors",
            "apis-tools/testing/json-test-cases",
          ],
        },
      ],
    },
    {
      type: "category",
      label: "Upgrade to Camunda 8.10",
      className: "sidebar-cta",
      link: {
        type: "doc",
        id: "apis-tools/migration-manuals/migrate-to-810",
      },
      items: [
        "apis-tools/migration-manuals/migrate-from-web-modeler-to-hub-api",
        "apis-tools/migration-manuals/web-modeler-v1-apis",
        "apis-tools/migration-manuals/migrate-to-camunda-api",
        "apis-tools/migration-manuals/migrate-component-apis",
        "apis-tools/migration-manuals/migrate-to-camunda-java-client",
        "apis-tools/migration-manuals/migrate-to-camunda-user-tasks",
        "apis-tools/migration-manuals/migrate-to-camunda-spring-boot-starter",
        "apis-tools/migration-manuals/migrate-to-camunda-process-test",
        "apis-tools/migration-manuals/migrate-from-grpc-to-orchestration-cluster-api",
        "apis-tools/migration-manuals/saas-orchestration-architecture",
      ],
    },
  ],
  Reference: [
    "reference/overview",
    {
      type: "category",
      label: "Release information",
      link: {
        type: "doc",
        id: "reference/announcements-release-notes/overview",
      },
      items: [
        "reference/announcements-release-notes/8110/whats-new-in-811",
        "reference/announcements-release-notes/8110/8110-announcements",
        "reference/announcements-release-notes/8110/8110-release-notes",
        {
          type: "category",
          label: "8.10",
          link: {
            type: "doc",
            id: "reference/announcements-release-notes/8100/whats-new-in-810",
          },
          items: [
            "reference/announcements-release-notes/8100/whats-new-in-810",
            "reference/announcements-release-notes/8100/8100-announcements",
            "reference/announcements-release-notes/8100/8100-release-notes",
          ],
        },
        {
          type: "category",
          label: "8.9",
          link: {
            type: "doc",
            id: "reference/announcements-release-notes/890/whats-new-in-89",
          },
          items: [
            "reference/announcements-release-notes/890/whats-new-in-89",
            "reference/announcements-release-notes/890/890-announcements",
            "reference/announcements-release-notes/890/890-release-notes",
          ],
        },
        {
          type: "category",
          label: "8.8",
          link: {
            type: "doc",
            id: "reference/announcements-release-notes/880/whats-new-in-88",
          },
          items: [
            "reference/announcements-release-notes/880/whats-new-in-88",
            "reference/announcements-release-notes/880/880-announcements",
            "reference/announcements-release-notes/880/880-release-notes",
          ],
        },
      ],
    },
    "reference/announcements-release-notes/release-policy",
    "reference/release-versions",
    "reference/notices",
    "reference/licenses",
    "reference/public-api",
    "reference/supported-environments",
    "reference/dependencies",
    {
      type: "category",
      label: "Data collection",
      link: {
        type: "doc",
        id: "reference/data-collection/data-collection",
      },
      items: ["reference/data-collection/usage-metrics"],
    },
    "reference/contact",
    "reference/legal",
  ],
  "Self-Managed": [
    "self-managed/about-self-managed",
    {
      type: "category",
      label: "Quickstart",
      link: {
        type: "doc",
        id: "self-managed/quickstart/overview",
      },
      items: [
        {
          type: "category",
          label: "For Developers",
          link: {
            type: "doc",
            id: "self-managed/quickstart/developer-quickstart",
          },
          items: [
            {
              type: "category",
              label: "Camunda 8 Run",
              link: {
                type: "doc",
                id: "self-managed/quickstart/developer-quickstart/c8run",
              },
              items: [
                "self-managed/quickstart/developer-quickstart/c8run/install-start",
                "self-managed/quickstart/developer-quickstart/c8run/configuration",
                "self-managed/quickstart/developer-quickstart/c8run/secondary-storage",
                "self-managed/quickstart/developer-quickstart/c8run-troubleshooting",
              ],
            },
            {
              type: "category",
              label: "Docker Compose",
              link: {
                type: "doc",
                id: "self-managed/quickstart/developer-quickstart/docker-compose",
              },
              items: [
                "self-managed/quickstart/developer-quickstart/docker-compose/install-start",
                "self-managed/quickstart/developer-quickstart/docker-compose/configuration",
                "self-managed/quickstart/developer-quickstart/docker-compose/secondary-storage",
                "self-managed/quickstart/developer-quickstart/docker-compose/connectors-and-modeling",
              ],
            },
          ],
        },
        "self-managed/quickstart/administrator-quickstart",
      ],
    },
    {
      type: "category",
      label: "Reference architecture",
      link: {
        type: "doc",
        id: "self-managed/reference-architecture/reference-architecture",
      },
      items: [
        "self-managed/reference-architecture/kubernetes",
        "self-managed/reference-architecture/containers",
        "self-managed/reference-architecture/manual",
        {
          type: "category",
          label: "Guided deployment",
          link: {
            type: "doc",
            id: "self-managed/reference-architecture/guided/guided-deployment",
          },
          items: [
            "self-managed/reference-architecture/guided/cloud-provider",
            "self-managed/reference-architecture/guided/network",
            "self-managed/reference-architecture/guided/compute",
            "self-managed/reference-architecture/guided/secondary-storage",
            "self-managed/reference-architecture/guided/object-storage",
            "self-managed/reference-architecture/guided/exposure",
            "self-managed/reference-architecture/guided/identity",
            {
              type: "category",
              label: "Orchestration Cluster",
              link: {
                type: "doc",
                id: "self-managed/reference-architecture/guided/orchestration-cluster/overview",
              },
              items: [
                "self-managed/reference-architecture/guided/orchestration-cluster/zones-and-brokers",
              ],
            },
            {
              type: "category",
              label: "Management plane",
              link: {
                type: "doc",
                id: "self-managed/reference-architecture/guided/management-plane/overview",
              },
              items: [
                "self-managed/reference-architecture/guided/management-plane/identity-provider",
                "self-managed/reference-architecture/guided/management-plane/management-identity",
                "self-managed/reference-architecture/guided/management-plane/camunda-hub",
              ],
            },
            "self-managed/reference-architecture/guided/your-architecture",
            {
              type: "category",
              label: "Grow your deployment",
              items: [
                "self-managed/reference-architecture/guided/grow/single-to-dual-region",
                "self-managed/reference-architecture/guided/grow/dual-to-three-regions",
              ],
            },
          ],
        },
      ],
    },
    {
      type: "category",
      label: "Deploy and manage",
      link: {
        type: "doc",
        id: "self-managed/deployment/index",
      },
      items: [
        //production readiness
        {
          type: "category",
          label: "Kubernetes with Helm",
          link: {
            type: "doc",
            id: "self-managed/deployment/helm/index",
          },
          items: [
            {
              type: "category",
              label: "Install",
              link: {
                type: "doc",
                id: "self-managed/deployment/helm/install/index",
              },
              items: [
                "self-managed/deployment/helm/install/quick-install",
                {
                  type: "category",
                  label: "Deployment topology",
                  link: {
                    type: "doc",
                    id: "self-managed/deployment/helm/install/topology/index",
                  },
                  items: [
                    "self-managed/deployment/helm/install/topology/hub-release",
                    "self-managed/deployment/helm/install/topology/orchestration-release",
                    "self-managed/deployment/helm/install/topology/optimize-release",
                    "self-managed/deployment/helm/install/topology/topology-physical-tenants",
                  ],
                },
                "self-managed/deployment/helm/install/production/index",
              ],
            },
            "self-managed/deployment/helm/chart-parameters",
            //production guide
            {
              type: "category",
              label: "Configure",
              link: {
                type: "doc",
                id: "self-managed/deployment/helm/configure/index",
              },
              items: [
                // {
                //   type: "category",
                //   label: "Authentication",
                //   link: {
                //     type: "doc",
                //     id: "self-managed/deployment/helm/configure/authentication/index",
                //   },
                //   items: [
                //     "self-managed/deployment/helm/configure/authentication/oidc",
                //     "self-managed/deployment/helm/configure/authentication/using-existing-keycloak",
                //     "self-managed/deployment/helm/configure/authentication/basic",
                //   ],
                // },
                "self-managed/deployment/helm/configure/configuration-responsibilities",
                "self-managed/deployment/helm/configure/application-configs",
                "self-managed/deployment/helm/configure/orchestration-tls-modes",
                "self-managed/deployment/helm/configure/pod-networking",
                "self-managed/deployment/helm/configure/pod-scheduling",
                "self-managed/deployment/helm/configure/multi-region-zone-awareness",
                "self-managed/deployment/helm/configure/service-configuration",
                "self-managed/deployment/helm/configure/health-probes",
                "self-managed/deployment/helm/configure/operator-based-infrastructure",
                "self-managed/deployment/helm/configure/enable-additional-components",
                "self-managed/deployment/helm/configure/data-retention",
                {
                  type: "category",
                  label: "Registry and images",
                  link: {
                    type: "doc",
                    id: "self-managed/deployment/helm/configure/registry-and-images/index",
                  },
                  items: [
                    "self-managed/deployment/helm/configure/registry-and-images/air-gapped-installation",
                  ],
                },
                {
                  type: "category",
                  label: "Database",
                  link: {
                    type: "doc",
                    id: "self-managed/deployment/helm/configure/database/index",
                  },
                  items: [
                    {
                      type: "category",
                      label: "Orchestration Cluster",
                      items: [
                        {
                          type: "category",
                          label: "RDBMS",
                          link: {
                            type: "doc",
                            id: "self-managed/deployment/helm/configure/database/rdbms",
                          },
                          items: [
                            {
                              type: "doc",
                              id: "self-managed/deployment/helm/install/helm-with-rdbms",
                              label: "RDBMS example deployment",
                            },
                            "self-managed/deployment/helm/configure/database/rdbms-jdbc-drivers",
                            "self-managed/deployment/helm/configure/database/rdbms-search-and-result-limits",
                            "self-managed/deployment/helm/configure/database/rdbms-schema-management",
                            "self-managed/deployment/helm/configure/database/rdbms-troubleshooting",
                            "self-managed/deployment/helm/configure/database/validate-rdbms",
                            "self-managed/deployment/helm/configure/database/access-sql-liquibase-scripts",
                          ],
                        },
                        {
                          type: "category",
                          label: "Elasticsearch / OpenSearch",
                          link: {
                            type: "doc",
                            id: "self-managed/deployment/helm/configure/database/non-sql",
                          },
                          items: [
                            "self-managed/deployment/helm/configure/database/elasticsearch/using-external-elasticsearch",
                            "self-managed/deployment/helm/configure/database/using-external-opensearch",
                            {
                              type: "category",
                              label: "Shared Elasticsearch/OpenSearch tasks",
                              items: [
                                "self-managed/deployment/helm/configure/database/configure-db-custom-headers",
                                "self-managed/deployment/helm/configure/database/elasticsearch/prefix-elasticsearch-indices",
                              ],
                            },
                            "self-managed/deployment/helm/configure/database/all-shards-failed",
                          ],
                        },
                      ],
                    },
                    {
                      type: "category",
                      label: "Management Identity and Camunda Hub",
                      items: [
                        "self-managed/deployment/helm/configure/database/using-existing-postgres",
                      ],
                    },
                    {
                      type: "category",
                      label: "Optimize",
                      link: {
                        type: "doc",
                        id: "self-managed/deployment/helm/configure/database/optimize/index",
                      },
                      items: [
                        "self-managed/deployment/helm/configure/database/optimize/using-external-elasticsearch",
                        "self-managed/deployment/helm/configure/database/optimize/using-external-opensearch",
                      ],
                    },
                  ],
                },
                {
                  type: "category",
                  label: "Ingress",
                  link: {
                    type: "doc",
                    id: "self-managed/deployment/helm/configure/ingress/index",
                  },
                  items: [
                    "self-managed/deployment/helm/configure/ingress/ingress-setup",
                    "self-managed/deployment/helm/configure/ingress/accessing-components-without-ingress",
                    "self-managed/deployment/helm/configure/ingress/gateway-api-setup",
                  ],
                },
                {
                  type: "category",
                  label: "Authentication and authorization",
                  link: {
                    type: "doc",
                    id: "self-managed/deployment/helm/configure/authentication-and-authorization/index",
                  },
                  items: [
                    "self-managed/deployment/helm/configure/authentication-and-authorization/basic-authentication",
                    "self-managed/deployment/helm/configure/authentication-and-authorization/custom-users-and-clients",
                    {
                      type: "category",
                      label: "Internal Keycloak",
                      link: {
                        type: "doc",
                        id: "self-managed/deployment/helm/configure/authentication-and-authorization/internal-keycloak",
                      },
                      items: [
                        "self-managed/deployment/helm/configure/authentication-and-authorization/keycloak-support-and-upgrades",
                      ],
                    },
                    {
                      type: "category",
                      label: "External OIDC provider",
                      link: {
                        type: "doc",
                        id: "self-managed/deployment/helm/configure/authentication-and-authorization/external-oidc-provider",
                      },
                      items: [
                        "self-managed/deployment/helm/configure/authentication-and-authorization/microsoft-entra",
                        "self-managed/deployment/helm/configure/authentication-and-authorization/ping-identity",
                        "self-managed/deployment/helm/configure/authentication-and-authorization/generic-oidc-provider",
                        "self-managed/deployment/helm/configure/authentication-and-authorization/external-keycloak",
                        "self-managed/deployment/helm/configure/authentication-and-authorization/external-idp-via-internal-keycloak",
                        "self-managed/deployment/helm/configure/authentication-and-authorization/troubleshooting-oidc",
                        "self-managed/deployment/helm/configure/authentication-and-authorization/jwt-token-claims",
                      ],
                    },
                  ],
                },
                "self-managed/deployment/helm/configure/secret-management",
                "self-managed/deployment/helm/configure/tls",
                "self-managed/deployment/helm/configure/running-custom-connectors",
                "self-managed/deployment/helm/configure/add-extra-manifests",
                "self-managed/deployment/helm/configure/license-key",
                "self-managed/deployment/helm/configure/configure-logical-tenants",
                "self-managed/deployment/helm/configure/configure-physical-tenants",
              ],
            },
            {
              type: "category",
              label: "Operational tasks",
              link: {
                type: "doc",
                id: "self-managed/deployment/helm/operational-tasks/index",
              },
              items: [
                "self-managed/deployment/helm/operational-tasks/migration-from-bitnami/index",
                "self-managed/deployment/helm/operational-tasks/deploy-multiple-optimize-instances",
                "self-managed/deployment/helm/operational-tasks/diagnostics",
                "self-managed/deployment/helm/operational-tasks/dual-region-operational-procedure",
                "self-managed/deployment/helm/operational-tasks/multi-region-rdbms-operational-procedure",
                "self-managed/deployment/helm/operational-tasks/zone-aware-migration",
                "self-managed/deployment/helm/operational-tasks/helm-v4",
                "self-managed/deployment/helm/operational-tasks/moving-helm-v3-to-v4",
                "self-managed/deployment/helm/operational-tasks/camunda-helm-toolkit",
                "self-managed/deployment/helm/operational-tasks/helm-values-schema-validation",
              ],
            },
            {
              type: "category",
              label: "Cloud providers",
              link: {
                type: "doc",
                id: "self-managed/deployment/helm/cloud-providers/index",
              },
              items: [
                {
                  type: "category",
                  label: "Local",
                  items: ["self-managed/deployment/helm/cloud-providers/kind"],
                },
                {
                  type: "category",
                  label: "Amazon",
                  link: {
                    type: "doc",
                    id: "self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/amazon-eks",
                  },
                  items: [
                    {
                      type: "category",
                      label: "Amazon EKS",
                      link: {
                        type: "doc",
                        id: "self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/amazon-eks",
                      },
                      items: [
                        {
                          Quickstart: [
                            "self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/eks-eksctl",
                          ],
                        },
                        "self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/eks-terraform",
                        "self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/eks-helm",
                        "self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/dual-region",
                        "self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/multi-region-rdbms",
                        {
                          Troubleshooting: [
                            "self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/irsa",
                          ],
                        },
                      ],
                    },
                    {
                      type: "category",
                      label: "ROSA",
                      link: {
                        type: "doc",
                        id: "self-managed/deployment/helm/cloud-providers/amazon/openshift/terraform-setup",
                      },
                      items: [
                        "self-managed/deployment/helm/cloud-providers/amazon/openshift/terraform-setup",
                        "self-managed/deployment/helm/cloud-providers/amazon/openshift/terraform-setup-dual-region",
                      ],
                    },
                  ],
                },
                "self-managed/deployment/helm/cloud-providers/gcp/google-gke",
                {
                  type: "category",
                  label: "Microsoft",
                  link: {
                    type: "doc",
                    id: "self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/microsoft-aks",
                  },
                  items: [
                    "self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/aks-terraform",
                    "self-managed/deployment/helm/cloud-providers/azure/microsoft-aks/aks-helm",
                  ],
                },
                {
                  type: "category",
                  label: "Red Hat OpenShift",
                  items: [
                    {
                      type: "doc",
                      label: "Single Region",
                      id: "self-managed/deployment/helm/cloud-providers/openshift/redhat-openshift",
                    },
                    {
                      type: "doc",
                      label: "Dual Region",
                      id: "self-managed/deployment/helm/cloud-providers/openshift/redhat-openshift-dual-region",
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Containers",
          items: [
            "self-managed/deployment/docker/docker",
            {
              type: "category",
              label: "Amazon ECS",
              link: {
                type: "doc",
                id: "self-managed/deployment/containers/cloud-providers/amazon/index",
              },
              items: [
                "self-managed/deployment/containers/cloud-providers/amazon/aws-ecs",
                "self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region",
                "self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region-ops",
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Manual",
          items: [
            "self-managed/deployment/manual/install",
            {
              type: "category",
              label: "Manual installation with RDBMS",
              link: {
                type: "doc",
                id: "self-managed/deployment/manual/rdbms/index",
              },
              items: [
                "self-managed/deployment/manual/rdbms/rdbms-production-architecture",
                "self-managed/deployment/manual/rdbms/configuration",
                "self-managed/deployment/manual/rdbms/operations",
              ],
            },
            {
              type: "category",
              label: "Cloud providers",
              items: [
                {
                  type: "category",
                  label: "Amazon",
                  items: [
                    "self-managed/deployment/manual/cloud-providers/amazon/aws-ec2",
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      Concepts: [
        {
          Authentication: [
            "self-managed/concepts/authentication/authentication-to-orchestration-cluster",
            "self-managed/concepts/authentication/authentication-to-management-components",
            "self-managed/concepts/authentication/authentication-to-optimize",
          ],
        },
        {
          type: "category",
          label: "Secondary storage",
          link: {
            type: "doc",
            id: "self-managed/concepts/secondary-storage/index",
          },
          items: [
            {
              type: "category",
              label: "Configure",
              link: {
                type: "doc",
                id: "self-managed/concepts/secondary-storage/configuring-secondary-storage",
              },
              items: [
                "self-managed/concepts/secondary-storage/no-secondary-storage",
              ],
            },
            "self-managed/concepts/secondary-storage/managing-secondary-storage",
            {
              type: "category",
              label: "Databases",
              link: {
                type: "doc",
                id: "self-managed/concepts/databases/overview",
              },
              items: [
                {
                  type: "category",
                  label: "Document store databases",
                  link: {
                    type: "doc",
                    id: "self-managed/concepts/databases/elasticsearch/elasticsearch-privileges",
                  },
                  items: [
                    {
                      Privileges: [
                        "self-managed/concepts/databases/elasticsearch/elasticsearch-privileges",
                        "self-managed/concepts/databases/elasticsearch/elasticsearch-without-cluster-privileges",
                        "self-managed/concepts/databases/elasticsearch/opensearch-privileges",
                        "self-managed/concepts/databases/elasticsearch/opensearch-without-cluster-privileges",
                      ],
                    },
                  ],
                },
                {
                  type: "category",
                  label: "Relational databases",
                  link: {
                    type: "doc",
                    id: "self-managed/concepts/databases/relational-db/index",
                  },
                  items: [
                    "self-managed/concepts/databases/relational-db/rdbms-setup-guide",
                    "self-managed/concepts/databases/relational-db/database-configuration",
                    "self-managed/concepts/databases/relational-db/rdbms-support-policy",
                    "self-managed/concepts/secondary-storage/rdbms-benchmark-results",
                  ],
                },
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Back up and restore",
          link: {
            type: "doc",
            id: "self-managed/operational-guides/backup-restore/backup-and-restore",
          },
          items: [
            {
              Elasticsearch: [
                "self-managed/operational-guides/backup-restore/elasticsearch/es-backup",
                {
                  type: "category",
                  label: "Restore a backup",
                  link: {
                    type: "doc",
                    id: "self-managed/operational-guides/backup-restore/elasticsearch/es-restore",
                  },
                  items: [
                    "self-managed/operational-guides/backup-restore/elasticsearch/es-restore-api",
                    "self-managed/operational-guides/backup-restore/elasticsearch/es-restore-application",
                  ],
                },
              ],
              "Relational databases": [
                "self-managed/operational-guides/backup-restore/rdbms/rdbms-backup",
                {
                  type: "category",
                  label: "Restore a backup",
                  link: {
                    type: "doc",
                    id: "self-managed/operational-guides/backup-restore/rdbms/rdbms-restore",
                  },
                  items: [
                    "self-managed/operational-guides/backup-restore/rdbms/rdbms-restore-api",
                    "self-managed/operational-guides/backup-restore/rdbms/rdbms-restore-application",
                  ],
                },
              ],
            },
            {
              "Backup Management API": [
                "self-managed/operational-guides/backup-restore/optimize-backup",
                "self-managed/operational-guides/backup-restore/webapps-backup",
                "self-managed/operational-guides/backup-restore/zeebe-backup-and-restore",
              ],
            },
            "self-managed/operational-guides/backup-restore/modeler-backup-and-restore",
            "self-managed/operational-guides/backup-restore/optimize-backup-and-restore",
          ],
        },
        {
          type: "category",
          label: "Document handling",
          link: {
            type: "doc",
            id: "self-managed/concepts/document-handling/getting-started",
          },
          items: [
            {
              type: "category",
              label: "Configuration",
              link: {
                type: "doc",
                id: "self-managed/concepts/document-handling/configuration/index",
              },
              items: [
                "self-managed/concepts/document-handling/configuration/camunda-8-run",
                "self-managed/concepts/document-handling/configuration/docker",
                "self-managed/concepts/document-handling/configuration/helm",
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Multi-tenancy",
          link: {
            type: "doc",
            id: "self-managed/concepts/multi-tenancy/multi-tenancy-overview",
          },
          items: [
            "self-managed/concepts/multi-tenancy/logical-tenants",
            {
              type: "category",
              label: "Physical Tenants",
              link: {
                type: "doc",
                id: "self-managed/concepts/multi-tenancy/physical-tenants",
              },
              items: [
                "self-managed/concepts/physical-tenants/index",
                "self-managed/concepts/physical-tenants/getting-started",
                "self-managed/concepts/physical-tenants/configuration-reference",
                "self-managed/concepts/physical-tenants/provisioning-and-lifecycle",
                "self-managed/concepts/physical-tenants/storage-isolation",
                "self-managed/concepts/physical-tenants/custom-exporters",
                "self-managed/concepts/physical-tenants/authentication-authorization",
                "self-managed/concepts/physical-tenants/authorization-model",
                "self-managed/concepts/physical-tenants/api-routing",
                "self-managed/concepts/physical-tenants/troubleshooting",
                "self-managed/concepts/physical-tenants/connectors-runtime",
                "self-managed/concepts/physical-tenants/optimize",
                "self-managed/concepts/physical-tenants/app-integrations",
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Audit log",
          link: {
            type: "doc",
            id: "self-managed/concepts/audit-log/index",
          },
          items: ["self-managed/concepts/audit-log/configure-audit-log"],
        },
        "self-managed/concepts/wait-states/configure-wait-states",
        "self-managed/concepts/exporters",
        "self-managed/operational-guides/configure-flow-control/configure-flow-control",
        {
          Monitoring: [
            "self-managed/operational-guides/monitoring/log-levels",
            "self-managed/operational-guides/monitoring/metrics",
          ],
        },
        {
          type: "category",
          label: "Multi-region",
          link: {
            type: "doc",
            id: "self-managed/concepts/multi-region/resilience-tiers",
          },
          items: [
            "self-managed/concepts/multi-region/cold-recovery",
            "self-managed/concepts/multi-region/dual-region",
            {
              type: "category",
              label: "Multi-Region RDBMS",
              link: {
                type: "doc",
                id: "self-managed/concepts/multi-region/multi-region-rdbms",
              },
              items: [
                "self-managed/concepts/multi-region/multi-region-rdbms-growth",
                "self-managed/concepts/multi-region/multi-region-rdbms-region-loss",
              ],
            },
          ],
        },
        "self-managed/operational-guides/data-purge",
      ],
    },
    {
      Components: [
        "self-managed/components/identity/how-identity-works",
        {
          type: "category",
          label: "Orchestration Cluster",
          link: {
            type: "doc",
            id: "self-managed/components/orchestration-cluster/overview",
          },
          items: [
            {
              type: "category",
              label: "Core settings and features",
              link: {
                type: "doc",
                id: "self-managed/components/orchestration-cluster/core-settings/overview",
              },
              items: [
                {
                  Configuration: [
                    "self-managed/components/orchestration-cluster/core-settings/configuration/properties",
                    "self-managed/components/orchestration-cluster/core-settings/configuration/csrf-protection",
                    "self-managed/components/orchestration-cluster/core-settings/configuration/licensing",
                    "self-managed/components/orchestration-cluster/core-settings/configuration/webserver",
                    "self-managed/components/orchestration-cluster/core-settings/configuration/logging",
                    "self-managed/components/orchestration-cluster/orchestration-cluster-api-rest-deployment-configuration",
                    "self-managed/components/orchestration-cluster/core-settings/configuration/admin-identity-as-code",
                  ],
                },
                {
                  Concepts: [
                    "self-managed/components/orchestration-cluster/core-settings/concepts/monitoring",
                    "self-managed/components/orchestration-cluster/core-settings/concepts/backups",
                    "self-managed/components/orchestration-cluster/core-settings/concepts/data-retention",
                    "self-managed/components/orchestration-cluster/core-settings/concepts/usage-metrics",
                    "self-managed/components/orchestration-cluster/core-settings/concepts/schema-and-migration",
                    "self-managed/components/orchestration-cluster/core-settings/concepts/version-compatibility",
                  ],
                },
              ],
            },
            {
              Zeebe: [
                "self-managed/components/orchestration-cluster/zeebe/overview",
                {
                  "Zeebe Gateway": [
                    "self-managed/components/orchestration-cluster/zeebe/zeebe-gateway/overview",
                    "self-managed/components/orchestration-cluster/zeebe/zeebe-gateway/interceptors",
                    "self-managed/components/orchestration-cluster/zeebe/zeebe-gateway/filters",
                    "self-managed/components/orchestration-cluster/zeebe/zeebe-gateway/job-streaming",
                  ],
                },
                {
                  Configuration: [
                    "self-managed/components/orchestration-cluster/zeebe/configuration/configuration",
                    "self-managed/components/orchestration-cluster/zeebe/configuration/gateway-health-probes",
                    "self-managed/components/orchestration-cluster/zeebe/configuration/environment-variables",
                    "self-managed/components/orchestration-cluster/zeebe/configuration/fixed-partitioning",
                    "self-managed/components/orchestration-cluster/zeebe/configuration/priority-election",
                    "self-managed/components/orchestration-cluster/zeebe/configuration/broker-config",
                    "self-managed/components/orchestration-cluster/zeebe/configuration/gateway-config",
                    "self-managed/components/orchestration-cluster/zeebe/configuration/zone-aware-clusters",
                  ],
                },
                {
                  Security: [
                    "self-managed/components/orchestration-cluster/zeebe/security/security",
                    "self-managed/components/orchestration-cluster/zeebe/security/client-authorization",
                    "self-managed/components/orchestration-cluster/zeebe/security/secure-client-communication",
                    "self-managed/components/orchestration-cluster/zeebe/security/secure-cluster-communication",
                  ],
                },
                {
                  Operation: [
                    "self-managed/components/orchestration-cluster/zeebe/operations/zeebe-in-production",
                    "self-managed/components/orchestration-cluster/zeebe/operations/network-ports",
                    "self-managed/components/orchestration-cluster/zeebe/operations/setting-up-a-cluster",
                    "self-managed/components/orchestration-cluster/zeebe/operations/health",
                    "self-managed/components/orchestration-cluster/zeebe/operations/backpressure",
                    "self-managed/components/orchestration-cluster/zeebe/operations/disk-space",
                    "self-managed/components/orchestration-cluster/zeebe/operations/update-zeebe",
                    "self-managed/components/orchestration-cluster/zeebe/operations/rebalancing",
                    "self-managed/components/orchestration-cluster/zeebe/operations/move-raft-leadership",
                    "self-managed/components/orchestration-cluster/zeebe/operations/management-api",
                    "self-managed/components/orchestration-cluster/zeebe/operations/backups",
                    "self-managed/components/orchestration-cluster/zeebe/operations/cluster-scaling",
                    "self-managed/components/orchestration-cluster/zeebe/operations/modes",
                  ],
                },
                {
                  type: "category",
                  label: "Exporters",
                  link: {
                    type: "doc",
                    id: "self-managed/components/orchestration-cluster/zeebe/exporters/exporters",
                  },
                  items: [
                    "self-managed/components/orchestration-cluster/zeebe/exporters/analytics-exporter",
                    "self-managed/components/orchestration-cluster/zeebe/exporters/camunda-exporter",
                    "self-managed/components/orchestration-cluster/zeebe/exporters/rdbms-exporter",
                    "self-managed/components/orchestration-cluster/zeebe/exporters/elasticsearch-exporter",
                    "self-managed/components/orchestration-cluster/zeebe/exporters/opensearch-exporter",
                  ],
                },
              ],
              Operate: [
                "self-managed/components/orchestration-cluster/operate/operate-configuration",
              ],
              Tasklist: [
                "self-managed/components/orchestration-cluster/tasklist/tasklist-configuration",
                "self-managed/components/orchestration-cluster/tasklist/tasklist-custom-styling",
              ],
            },
            {
              Admin: [
                "self-managed/components/orchestration-cluster/admin/overview",
                "self-managed/components/orchestration-cluster/admin/connect-external-identity-provider",
                "self-managed/components/orchestration-cluster/admin/connect-multiple-identity-providers",
                "self-managed/components/orchestration-cluster/admin/bring-your-groups",
                "self-managed/components/orchestration-cluster/admin/debugging-authentication",
                "self-managed/components/orchestration-cluster/admin/mcp-processes",
                "self-managed/components/orchestration-cluster/admin/special-oidc-cases",
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Camunda Hub",
          link: {
            type: "doc",
            id: "self-managed/components/hub/camunda-hub",
          },
          items: [
            "self-managed/components/hub/usage-metrics",
            "self-managed/components/hub/monitoring",
            "self-managed/components/hub/version-upgrade",
            {
              Configuration: [
                "self-managed/components/hub/configuration/properties",
                "self-managed/components/hub/configuration/environments",
                "self-managed/components/hub/configuration/legacy-cluster-config",
                "self-managed/components/hub/configuration/database",
                "self-managed/components/hub/configuration/identity",
                "self-managed/components/hub/configuration/logging",
                "self-managed/components/hub/configuration/ssl",
                "self-managed/components/hub/configuration/copilot",
              ],
            },
            {
              type: "category",
              label: "Troubleshooting",
              items: [
                "self-managed/components/hub/troubleshooting/troubleshoot-database-connection",
                "self-managed/components/hub/troubleshooting/troubleshoot-zeebe-connection",
                "self-managed/components/hub/troubleshooting/troubleshoot-missing-data",
                "self-managed/components/hub/troubleshooting/troubleshoot-proxy-configuration",
                "self-managed/components/hub/troubleshooting/troubleshoot-other-problems",
              ],
            },
          ],
        },
        {
          "Desktop Modeler": [
            "self-managed/components/modeler/desktop-modeler/connect-to-self-managed",
            "self-managed/components/modeler/desktop-modeler/deploy-to-self-managed",
          ],
        },
        {
          Connectors: [
            "self-managed/components/connectors/overview",
            "self-managed/components/connectors/connectors-configuration",
            "self-managed/components/connectors/http-proxy-configuration",
            "self-managed/components/connectors/performance",
          ],
        },
        {
          Optimize: [
            "self-managed/components/optimize/overview",
            {
              Configuration: [
                {
                  "System configuration": [
                    "self-managed/components/optimize/configuration/system-configuration",
                    "self-managed/components/optimize/configuration/system-configuration-platform-8",
                  ],
                },
                "self-managed/components/optimize/configuration/logging",
                "self-managed/components/optimize/configuration/security-instructions",
                "self-managed/components/optimize/configuration/shared-elasticsearch-cluster",
                "self-managed/components/optimize/configuration/history-cleanup",
                "self-managed/components/optimize/configuration/process-definition-deletion",
                "self-managed/components/optimize/configuration/localization",
                "self-managed/components/optimize/configuration/object-variables",
                "self-managed/components/optimize/configuration/variable-import",
                "self-managed/components/optimize/configuration/multi-tenancy",
                "self-managed/components/optimize/configuration/optimize-export-filtering",
              ],
            },
          ],
        },
        {
          type: "category",
          label: "Management Identity",
          link: {
            type: "doc",
            id: "self-managed/components/management-identity/overview",
          },
          items: [
            "self-managed/components/management-identity/get-started",
            {
              type: "category",
              label: "Configuration",
              link: {
                type: "doc",
                id: "self-managed/components/management-identity/configuration/identity-configuration-overview",
              },
              items: [
                "self-managed/components/management-identity/configuration/connect-to-an-oidc-provider",
                "self-managed/components/management-identity/configuration/connect-to-an-existing-keycloak",
                "self-managed/components/management-identity/configuration/configure-external-identity-provider",
                "self-managed/components/management-identity/configuration/alternative-db",
                "self-managed/components/management-identity/configuration/initialize-tenants",
                "self-managed/components/management-identity/configuration/scope-permissions-by-component",
              ],
            },
            "self-managed/components/management-identity/authentication",
            {
              type: "category",
              label: "Management",
              items: [
                {
                  type: "category",
                  label: "Users, groups, roles, and applications",
                  link: {
                    type: "doc",
                    id: "self-managed/components/management-identity/application-user-group-role-management/identity-application-user-group-role-management-overview",
                  },
                  items: [
                    "self-managed/components/management-identity/application-user-group-role-management/manage-groups",
                    "self-managed/components/management-identity/application-user-group-role-management/manage-roles",
                    "self-managed/components/management-identity/application-user-group-role-management/applications",
                  ],
                },
                {
                  type: "category",
                  label: "Access and permissions",
                  link: {
                    type: "doc",
                    id: "self-managed/components/management-identity/access-management/access-management-overview",
                  },
                  items: [
                    "self-managed/components/management-identity/access-management/manage-permissions",
                  ],
                },
                "self-managed/components/management-identity/mapping-rules",
                "self-managed/components/management-identity/manage-tenants",
              ],
            },
            {
              Reference: [
                "self-managed/components/management-identity/miscellaneous/application-monitoring",
                "self-managed/components/management-identity/miscellaneous/configuration-variables",
                "self-managed/components/management-identity/miscellaneous/configure-logging",
                "self-managed/components/management-identity/miscellaneous/making-identity-production-ready",
                "self-managed/components/management-identity/miscellaneous/resource-management",
                "self-managed/components/management-identity/miscellaneous/starting-configuration",
                "self-managed/components/management-identity/miscellaneous/troubleshoot-identity",
              ],
            },
          ],
        },
      ],
    },
    "self-managed/operational-guides/troubleshooting",
    {
      type: "category",
      label: "Upgrade to Camunda 8.10",
      className: "sidebar-cta",
      link: {
        type: "doc",
        id: "self-managed/upgrade/index",
      },
      items: [
        "self-managed/upgrade/prepare-for-upgrade",
        {
          type: "category",
          label: "Helm upgrade",
          link: {
            type: "doc",
            id: "self-managed/upgrade/helm/index",
          },
          items: [
            "self-managed/upgrade/helm/8100-to-8110",
            "self-managed/upgrade/helm/890-to-8100",
            "self-managed/upgrade/helm/combined-to-split-topology",
            "self-managed/upgrade/helm/connect-existing-clusters",
          ],
        },
        {
          type: "category",
          label: "Component upgrade",
          link: {
            type: "doc",
            id: "self-managed/upgrade/components/index",
          },
          items: [
            "self-managed/upgrade/components/8100-to-8110",
            "self-managed/upgrade/components/890-to-8100",
          ],
        },
      ],
    },
  ],
};
