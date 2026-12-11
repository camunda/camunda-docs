---
id: platform
title: "Choose your platform"
sidebar_label: "Platform"
description: "Choose the cloud provider and the platform that Camunda runs on. Each option shows the reference architectures that exist for it."
pagination_prev: null
pagination_next: null
---

import { ChoicePanel, ForAgents, GuidedNext, GuidedProgress } from "@site/src/components/GuidedDeployment";
import OptionsPlatform from "./_generated/_options-platform.md";
import AgentPlatform from "./_generated/_agent-platform.md";

Choose the cloud provider and the platform that Camunda runs on. Each platform lists its reference architectures. An option that your capabilities rule out stays visible, with the reason.

<GuidedProgress />

<ChoicePanel step="platform">

<OptionsPlatform />

</ChoicePanel>

Your earlier answers stay as they are when you change the platform. If a technical option no longer fits, it's replaced by the nearest one, and the page says so. See [the reference architectures and what they deploy](./your-architecture.md#compare-the-reference-architectures).

<ForAgents>

<AgentPlatform />

</ForAgents>

<GuidedNext />
