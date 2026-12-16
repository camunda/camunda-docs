---
id: recommendation
title: "Review your recommendation"
sidebar_label: "Recommendation"
description: "Review the Camunda components, dependencies, topology, storage, and identity that Find your architecture derives from your answers, platform, and technical options."
pagination_prev: null
pagination_next: null
---

import { ForAgents, GuidedNext, GuidedProgress, Recommendation } from "@site/src/components/GuidedDeployment";
import AgentRecommendation from "./_generated/_agent-recommendation.md";

Your recommendation is the architecture that your answers, platform, and technical options lead to. It lists the Camunda components, why each one is there, what each one needs, and the warnings about your answers.

<GuidedProgress />

<Recommendation />

The recommendation follows the [component model of the reference architecture](/self-managed/reference-architecture/reference-architecture.md#architecture). To change it, change an answer. Your other answers stay as they are.

<ForAgents>

<AgentRecommendation />

</ForAgents>

<GuidedNext />
