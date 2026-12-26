---
id: guided-deployment
title: "Find your architecture"
sidebar_label: "Find your architecture"
description: "Answer six questions about your business, choose a platform, refine the technical options, and review the Camunda 8 Self-Managed architecture and reference architecture they lead to."
pagination_prev: null
pagination_next: null
---

import { ForAgents, GuidedNext, GuidedProgress } from "@site/src/components/GuidedDeployment";
import LinkKeys from "./_generated/_link-keys.md";
import Rules from "./_generated/_rules.md";
import AgentOverview from "./_generated/_agent-overview.md";

Find your architecture recommends a Camunda 8 Self-Managed architecture from what your business needs. You answer six questions, choose a platform, and refine the technical options. Then you review the Camunda components they lead to. The result links to the reference architectures that implement it.

<GuidedProgress />

## Follow the steps

Find your architecture starts with your business and ends with the infrastructure. Each step only offers the options that your earlier answers allow, and says why an option isn't available. When a change rules out a later choice, the nearest valid choice replaces it, and the page says why.

| Step                                        | What you decide                                                      |
| ------------------------------------------- | -------------------------------------------------------------------- |
| [Capabilities](./capabilities.md)           | What Camunda does for your business                                  |
| [Users](./users.md)                         | Who uses Camunda                                                     |
| [Sign-in](./sign-in.md)                     | How people and applications sign in                                  |
| [Availability](./availability.md)           | What must happen when a cloud region fails                           |
| [Retention](./retention.md)                 | How long you keep the history of finished processes                  |
| [Operations](./operations.md)               | How your team prefers to run software                                |
| [Platform](./platform.md)                   | The cloud provider and the platform                                  |
| [Technical options](./technical-options.md) | Regions, zones, network, storage, backups, TLS, and management plane |
| [Recommendation](./recommendation.md)       | Nothing: review the components, topology, storage, and warnings      |
| [Your architecture](./your-architecture.md) | Nothing: share the architecture, and open its reference architecture |

## Know what the result includes

Your architecture lists the Camunda components and why each one is part of it, their dependencies, the topology, the storage, the identity setup, a diagram, a bill of materials, warnings, and assumptions. It links to the reference architectures that match it, and states what each one doesn't deploy.

Find your architecture doesn't generate Terraform. It recommends existing reference architectures only, and states when a platform has documentation but no Terraform, such as Google Cloud. It doesn't size the cluster, and it assumes one Orchestration Cluster with the default tenant.

## Use Find your architecture from a tool or an agent

An AI agent can guide you through Find your architecture with the Markdown of these pages: the [instructions for AI agents](./agent-interview.md) explain how. Scripts and tools can read the [model](pathname:///guided-deployment/model.json) and the [choices schema](pathname:///guided-deployment/choices.schema.json).

<ForAgents>

<AgentOverview />

Find your architecture is also published as data, for scripts and tools. Both files are generated from the model and the graph that these pages use:

- The [model](pathname:///guided-deployment/model.json) lists every step, page, question, option, recommendation, and rule, with a rule ID and the reason that the pages show. It holds the component graph, the reference architectures and what each one deploys, and the architecture of the defaults and of some examples.
- The [choices schema](pathname:///guided-deployment/choices.schema.json) is a JSON Schema of a choices document: an object from question key to option value. It accepts the choices that Find your architecture keeps as they are.

Each step page lists its options and rules as text in its Markdown.

### Link to an architecture

A link to [your architecture](./your-architecture.md) with choices in its query string opens that architecture. Each key of the query string is a question, and each value is one of its options:

<LinkKeys />

Find your architecture reads a link this way:

- A question that the link leaves out takes its recommendation, its default, or the only option that's left. A link only needs the choices that differ.
- A platform implies its operations preference when the link leaves it out: `?platform=ecs` opens Amazon ECS with managed containers.
- It ignores unknown keys and values, and keeps other query string parameters.
- It applies the choices in the order of the table. A choice that an earlier choice rules out is replaced by its nearest alternative, if it has one, or else dropped. For example, `?analyze=yes&platform=ec2` opens Amazon EKS instead of Amazon EC2: virtual machines don't support Optimize, so the operations preference takes its default, Kubernetes, and Amazon EKS is the platform of Kubernetes on AWS.
- It reads the keys of the earlier guided deployment, such as `compute=ecs` or `storage=aurora`, and translates them. Keys without a counterpart, such as `dbClass`, are ignored.
- A link wins over the choices stored in the browser. The address then shows the choices that Find your architecture kept.

### Every rule

<Rules />

</ForAgents>

<GuidedNext />
