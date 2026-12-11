---
id: technical-options
title: "Refine the technical options"
sidebar_label: "Technical options"
description: "Refine the network, regions, zones, storage, backups, TLS, and management plane of your architecture, within what the reference architectures support."
pagination_prev: null
pagination_next: null
---

import { ChoicePanel, ChoiceSummary, ForAgents, GuidedNext, GuidedProgress } from "@site/src/components/GuidedDeployment";
import OptionsTechnicalOptions from "./_generated/_options-technical-options.md";
import AgentTechnicalOptions from "./_generated/_agent-technical-options.md";

Refine the technical options of your architecture. Each option starts from the recommendation, and only offers what a reference architecture for your platform supports.

<GuidedProgress />

<ChoicePanel step="technical-options">

<OptionsTechnicalOptions />

</ChoicePanel>

<ChoiceSummary step="sign-in" />

Sign-in comes from your answer on [Sign-in](./sign-in.md). Learn more about [secondary storage](/self-managed/reference-architecture/reference-architecture.md#secondary-storage-architecture), [backup and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md), and the [management plane](/self-managed/reference-architecture/reference-architecture.md#camunda-hub).

<ForAgents>

<AgentTechnicalOptions />

</ForAgents>

<GuidedNext />
