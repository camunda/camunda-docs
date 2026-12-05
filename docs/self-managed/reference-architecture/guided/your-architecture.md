---
id: your-architecture
title: "Your architecture"
sidebar_label: "Your architecture"
description: "See the Camunda 8 Self-Managed architecture that your answers in Find your architecture lead to, with its components, reference architectures, diagram, bill of materials, and a link to share it."
pagination_prev: null
pagination_next: null
---

import { AllOptions, ForAgents, GuidedNext, GuidedProgress, YourArchitecture } from "@site/src/components/GuidedDeployment";
import DefaultArchitecture from "./_generated/_default-architecture.md";
import Examples from "./_generated/_examples.md";
import References from "./_generated/_references.md";
import Rules from "./_generated/_rules.md";
import AgentYourArchitecture from "./_generated/_agent-your-architecture.md";

Your architecture is the Camunda 8 Self-Managed architecture that your answers in Find your architecture lead to. This page lists its components, links to the reference architectures that implement it, draws it, and gives you a link that reproduces it.

<GuidedProgress />

## Review your architecture

Your architecture starts with the reference architectures that match it, and what each one doesn't deploy. Then come the components, their dependencies, the topology, the storage, the identity setup, the warnings, the assumptions, the diagram, and the bill of materials. Questions that you haven't answered use their recommendation or default, and the bill of materials marks them.

<YourArchitecture>

<DefaultArchitecture />

</YourArchitecture>

## Share or change your architecture

The choices live in the query string of the page, so a link reproduces the same architecture. Use **Copy link to your architecture**, or copy the address of the page. A link wins over the choices stored in your browser.

To change a choice, open its step from the bill of materials or the progress above. A change keeps your other answers. If it rules out a later choice, the nearest valid choice replaces it, and the step says why. **Reset choices** clears every choice after you confirm it in the page.

## Compare the reference architectures

The reference architectures are the implementations that Find your architecture links to. Each one has documentation, and all but the Google Cloud guidance have Terraform and a procedure in the [deployment references repository](https://github.com/camunda/camunda-deployment-references).

<References />

## See every option

Find your architecture has one model of every option and the rules between them. The diagram below shows it: which choice requires another, which one rules out another, and which choices raise a question.

<AllOptions>

<Rules />

</AllOptions>

## Start from an example

Each example is a common architecture, with a link that opens it, its components, its reference architectures, and its diagram. Open one and change the answers that differ for you.

<Examples />

<ForAgents>

<AgentYourArchitecture />

</ForAgents>

<GuidedNext />
