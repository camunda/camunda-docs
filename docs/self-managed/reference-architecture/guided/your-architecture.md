---
id: your-architecture
title: "Your architecture"
sidebar_label: "Your architecture"
description: "See the Camunda 8 Self-Managed architecture that your answers in Find your architecture lead to, with its components, reference architectures, diagram, bill of materials, bundle download, and a link to share it."
pagination_prev: null
pagination_next: null
---

import { Downloads, ForAgents, GuidedNext, GuidedProgress, YourArchitecture } from "@site/src/components/GuidedDeployment";
import DefaultArchitecture from "./_generated/_default-architecture.md";
import DownloadCoverage from "./_generated/_downloads.md";
import AgentYourArchitecture from "./_generated/_agent-your-architecture.md";

Your architecture is the Camunda 8 Self-Managed architecture that your answers in Find your architecture lead to. This page lists its components, links to the reference architectures that implement it, draws it, offers its bundle for download, and gives you a link that reproduces it.

<GuidedProgress />

## Review your architecture

Your architecture starts with the reference architectures that match it, and what each one doesn't deploy. Then come the components, their dependencies, the topology, the storage, the identity setup, the warnings, the assumptions, the diagram, and the bill of materials. Questions that you haven't answered use their recommendation or default, and the bill of materials marks them.

<YourArchitecture>

<DefaultArchitecture />

</YourArchitecture>

## Download your bundle

A bundle is the deployment of your architecture as files: the reference Terraform, its configuration for your choices, and the procedure to deploy, update, and destroy it. For Kubernetes platforms, it also holds the merged Helm values of each release with the component configuration. For Amazon ECS, it holds Terraform only. Each bundle is a zip that the [camunda-deployment-references](https://github.com/camunda/camunda-deployment-references) release builds, attests, and publishes as a release asset. This site hosts no bundle: **Download** links the zip of your choices on the release that this site pins, and this section gives its SHA-256 and the commands to check the zip and its provenance before you use it.

Only the choice sets that a reference architecture supports get a bundle. For any other choice set, this section lists the reasons and offers no download. Amazon EC2 and Amazon ECS dual-region have no bundle yet: for them, this section links the guide of the reference architecture instead. The support status says how far the bundle is validated. No bundle has been deployed by Camunda's CI, so review it before you apply it.

The bundle holds no credentials. You fill in its placeholders, such as domains and network ranges, and create the passwords and Kubernetes Secrets that its README names. Keep those values and your Terraform state: you need them to update or destroy the deployment. Each bundle records its choices and versions in `camunda-bundle.lock.json`. To update, open that file below to find the bundle of the same choices in the pinned release, download it, and compare the two locks.

<Downloads>

<DownloadCoverage />

</Downloads>

## Share or change your architecture

The choices live in the query string of the page, so a link reproduces the same architecture. Use **Copy link to your architecture**, or copy the address of the page. A link wins over the choices stored in your browser.

To change a choice, open its step from the bill of materials or the progress above. A change keeps your other answers. If it rules out a later choice, the nearest valid choice replaces it, and the step says why. **Reset choices** clears every choice after you confirm it in the page.

<ForAgents>

<AgentYourArchitecture />

</ForAgents>

<GuidedNext />
