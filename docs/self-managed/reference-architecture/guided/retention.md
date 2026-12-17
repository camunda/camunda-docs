---
id: retention
title: "Choose your retention"
sidebar_label: "Retention"
description: "Choose how long you keep the history of finished processes, so Find your architecture can give storage guidance."
pagination_prev: null
pagination_next: null
---

import { ChoicePanel, ForAgents, GuidedNext, GuidedProgress } from "@site/src/components/GuidedDeployment";
import OptionsRetention from "./_generated/_options-retention.md";
import AgentRetention from "./_generated/_agent-retention.md";

Choose how long you keep the history of finished processes. Retention decides the storage guidance of your architecture.

<GuidedProgress />

<ChoicePanel step="retention">

<OptionsRetention />

</ChoicePanel>

<ForAgents>

<AgentRetention />

</ForAgents>

<GuidedNext />
