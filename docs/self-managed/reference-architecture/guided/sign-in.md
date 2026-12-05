---
id: sign-in
title: "Choose how people sign in"
sidebar_label: "Sign-in"
description: "Choose how people and applications sign in to Camunda, so Find your architecture can derive the identity setup of your architecture."
pagination_prev: null
pagination_next: null
---

import { ChoicePanel, ForAgents, GuidedNext, GuidedProgress } from "@site/src/components/GuidedDeployment";
import OptionsSignIn from "./_generated/_options-sign-in.md";
import AgentSignIn from "./_generated/_agent-sign-in.md";

Choose how people and applications sign in. Sign-in decides between Basic authentication, your OIDC provider, and Keycloak.

<GuidedProgress />

<ChoicePanel step="sign-in">

<OptionsSignIn />

</ChoicePanel>

Learn more about [how identity works in Camunda](/self-managed/components/identity/how-identity-works.md) and [Management Identity](/self-managed/components/management-identity/overview.md).

<ForAgents>

<AgentSignIn />

</ForAgents>

<GuidedNext />
