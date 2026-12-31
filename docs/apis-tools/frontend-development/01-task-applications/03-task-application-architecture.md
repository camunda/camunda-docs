---
id: task-application-architecture
title: "Task application architecture"
description: "Understand and decide on the architecture of your task application."
---

A custom task application's frontend calls a backend-for-frontend. The backend uses the Orchestration Cluster REST API to retrieve Camunda user tasks, forms, and variables, and to assign or complete tasks. It can also retrieve business data from your own services.

```mermaid
%%{init: {"flowchart": {"htmlLabels": true}} }%%
flowchart LR
    subgraph Application[Custom task application]
        Frontend --> BFF[Backend for frontend]
    end
    BFF --> BusinessData[Business data services]
    subgraph Cluster[Camunda 8]
        API[Orchestration Cluster REST API]
    end
    BFF -->|Retrieve, assign, or complete tasks| API
style Frontend fill:#2272c9,color:#fff
style BFF fill:#2272c9,color:#fff
style API fill:#10c95d,color:#000
```

Follow these resources to learn more about the individual components:

- See the [Orchestration Cluster REST API reference](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md) for available operations and [assign a user task](/apis-tools/orchestration-cluster-api-rest/specifications/assign-user-task.api.mdx) for an example.
- If you still use older job worker-based user tasks, review [migrating to Camunda user tasks](/apis-tools/migration-manuals/migrate-to-camunda-user-tasks.md) and complete that migration before upgrading to 8.10, because this capability relied on the removed V1 Tasklist API.
- Understand how to design, embed, and customize [forms](/apis-tools/frontend-development/03-forms/01-introduction-to-forms.md).
- Understand how this architecture fits into the overall Camunda architecture with the [Java greenfield stack](/components/best-practices/architecture/deciding-about-your-stack.md).
