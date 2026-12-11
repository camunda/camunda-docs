---
id: availability
title: "Choose your availability"
sidebar_label: "Availability"
description: "Choose what must happen when a cloud region fails, so Find your architecture can recommend one, two, or three regions."
pagination_prev: null
pagination_next: null
---

import { ChoicePanel, ForAgents, GuidedNext, GuidedProgress } from "@site/src/components/GuidedDeployment";
import OptionsAvailability from "./_generated/_options-availability.md";
import AgentAvailability from "./_generated/_agent-availability.md";

Choose what must happen when a whole cloud region fails. Availability decides how many regions your architecture spans.

<GuidedProgress />

<ChoicePanel step="availability">

<OptionsAvailability />

</ChoicePanel>

Learn more about [multi-region resilience](/self-managed/concepts/multi-region/resilience-tiers.md#get-started-choose-your-strategy).

<ForAgents>

<AgentAvailability />

</ForAgents>

<GuidedNext />
