---
id: changelog
title: ProcessOS Harness changelog
sidebar_label: Changelog
description: "Changes in each ProcessOS Harness alpha and stable release, listed newest first."
keywords: ["ProcessOS Harness", "changelog", "release notes"]
---

Camunda recommends using the latest [stable](#stable) ProcessOS Harness release. [Alpha](#alpha) releases preview the next minor version, so you can try upcoming changes early.

Releases in each section are listed newest first. For installation instructions, see [installation](installation.md). To upgrade an existing installation, see [keep an installation up to date](installation.md#keep-an-installation-up-to-date).

## Stable

### 1.0.0 (2026-10-13)

#### Features

- Group generated bpmns
- Track source artifacts through transformation and artifact generation
- Redesign configure forms and align governance BPMN
- Remove transformation.config.md
- Add skip-system-context run config toggle
- Bundle process-os for opencode
- Raise c8ctl minimum version to 4.3.0
- Move python projects to src/&lt;package> layout
- Extract info from images, standalone and embedded
- Append the version to Download Center zip names
- Add a PROCESS_OS.md pointer to the docs at every bundle root
- Clean up the java and typescript blueprints
- Give every run-config key a concrete value

#### Bug fixes

- Sort Python imports and align build gate guidance
- Source the system-category examples and update renamed products
- Remove Camunda Docs MCP from distributions
- Run plugin specialists on the session model unless a tier is mapped
- Add discovery skip settings and align discovery settings with the skill
- Wire process tests and drop dead implementation settings
- Ask for the camunda version once, on the transformation form
- Fix implementation settings after the first generation
- Report the python sdk fallback note once
- Strip skill test-fixtures/ directories from the dists
- Follow the project's camunda-version
- Use spring boot 4 camunda artifacts for 8.8 clients
- Stop the java build gate when no jdk or maven is available

## Alpha

<details>
<summary>2.0.0-alpha.3 (2026-12-15)</summary>

#### Features

- Apply the agentic orchestration book as the modeling guideline across phases
- Shared scripts fail the job on a hard error
- Stage 3.1 - the derived decision record
- Stage 3.2 - transformation.verdicts.check and the check subcommand
- Stage 3.5 - transformation.criteria and the data subcommand
- Stage 3.6 - the transformation.guidelines slot
- Stage 3.3 - the findings record and discovery.findings.check

#### Bug fixes

- Lint with the ProcessOS recommended config
- Raise token limit of generate-bpmn-extraction eval
- Count level-four step headings in cdd-refresh scorer
- Accept a paraphrase of the baseline reuse statement

</details>

<details>
<summary>2.0.0-alpha.2 (2026-12-03)</summary>

:::caution
To install ProcessOS Harness 2.0.0-alpha.2 or later, you need version 0.6.0 or later of the ProcessOS Harness c8ctl plugin, so update it first with `c8 upgrade plugin @camunda8/c8ctl-plugin-process-os`.
:::

#### Features

- Stage 1 - plugins base contract and init.check
- Stage 1' - bundle side of the plugin cli
- Scaffold and run the CPT harness for a python target sdk
- Signal job failures through a shared failure file
- Annotate every ad-hoc sub-process with its goal
- Apply the Camunda brand to reader pages
- Stage 2a - discovery hook contracts and raw material
- Stage 2b - round-step dispatcher, raw-material publication and queries
- Stage 2c - discovery runs the plugin round steps and knowledge slots
- Add opencode as a release bundle target
- Stage 3 - discovery specialists through discovery.gather

#### Bug fixes

- Keep a wrapped status-line command's output when it ignores stdin
- Read an answer typed on the Answer marker line
- Check transition request tier against iteration manifest
- Keep connector and AI Agent template bindings across generator re-runs
- Report unbound call points when seeding the migration tier
- Accept feedback-fold paraphrases in scorer
- Make tier run statement mandatory
- Cover process-main.bpmn and new-step structural gaps
- Skip error end events caught inside the process
- Exit 2 on a missing bpmnlint config, fall back when default is absent
- Group each question on the gaps forms and keep the row id
- Guide message buffering and report message scope
- Skip deploy check when bpmn-color writes a diagram

</details>

<details>
<summary>2.0.0-alpha.1 (2026-11-19)</summary>

#### Breaking changes

- Remove the discovery plugin system. The `process-os-discovery-plugin` skill, discovery plugin specialists, and `plugin-model-<tier>` run configuration keys have been removed. Discovery now runs only its built-in specialists, and `run.config.yaml` removes the old keys the next time it is written. A new, more powerful plugin system will replace the previous one in the stable 2.x.x release.

#### Features

- Enforce model-review findings as lint errors on generated bpmn
- Compare two transformation tiers side by side
- Show a dark factory status timeline and give workers room to finish
- Answer and resolve review threads, with a highlights-only summary
- Draw grouped stages collapsed with drill-down diagrams
- Record agent-reported session usage entries
- Drop the feature lane and take only tasks and bugs

#### Bug fixes

- Read modeling best practices and review findings on every generation path
- Unblock dark factory reviews: allow the App, stop on failed reviewers, read statuses
- Read commit statuses with the workflow token
- Fix model-review findings and report the rest as unresolved
- Require node 22.18 or later
- Keep human-only checks from the fix agent, and give the agents more room
- Allow the Jackson library name in the name gate
- Check a retried review at once, retry the config read, and number rounds as the status does
- Group steps into sub-processes instead of folding them
- List every named system as its own source artifact
- Cite benign commit in github specialist output
- Report prerequisites before asking, and ask step 3 in plain text
- Count transformation gateway markers
- Make subagent dispatch resilient to stalls and lost outputs
- Correct c8ctl smoke-test command and add HTTP 413 triage row
- Report unknown response ids

</details>

<details>
<summary>1.1.0-alpha.4 (2026-11-09)</summary>

#### Features

- Split the customer-info gate and validate checks on merge groups
- Name github release artifacts like the download center
- Write sparse business notes instead of technical annotations
- Write human-facing reports in simple English
- Share the BPMN diff viewer and the Camunda report theme
- Generate review questions for the migration tier

#### Bug fixes

- Map model-review finding v2 to no-gateway-join-fork
- Treat four-part version in markdown link as version, not ipv4

</details>

<details>
<summary>1.1.0-alpha.3 (2026-11-02)</summary>

#### Bug fixes

- Non-colliding port default and worker-sized HTTP pool

</details>

<details>
<summary>1.1.0-alpha.2 (2026-10-26)</summary>

#### Features

- Implement color guideline for deliberate signaling

#### Bug fixes

- Read AI Agent provider.type from the element template
- Check handedit-regenerated structurally, not by token

</details>

<details>
<summary>1.1.0-alpha.1 (2026-10-21)</summary>

#### Features

- Add source field and show it as context in every projection
- Require c8ctl 4.6.0 and document instance migration and modification

#### Bug fixes

- Keep plugin inputs away from the orchestrator and built-in specialists
- Enable provenance by default
- Pin the 8.10 java client and match the cpt engine image to it
- Keep a rejected answer unresolved and record why
- Verify c8ctl writes, re-check edit pass, cap fix loops, drop hardwired q2c
- Resolve activities from the per-phase discovery layout

</details>
