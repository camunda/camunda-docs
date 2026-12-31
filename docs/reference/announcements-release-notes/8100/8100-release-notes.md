---
id: 8100-release-notes
title: "8.10 Release notes"
sidebar_label: Release notes
description: "Release notes for new features included in the 8.10 minor release, including alpha feature releases."
toc_min_heading_level: 2
toc_max_heading_level: 2
keywords: ["8.10 release notes", "release notes for 8.10", "release notes"]
page_rank: 90
---

import PageDescription from '@site/src/components/PageDescription';
import HelmCliSupport from '../../../self-managed/deployment/helm/\_partials/\_helm-cli-support.md';

<PageDescription />

| Minor release date | End of standard maintenance | Changelog(s)                                                                 | Upgrade guides                                                                                        |
| :----------------- | :-------------------------- | :--------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| 13 October 2026    | 11 April 2028               | [Patch Releases and Changelogs](#technical-changelogs-for-all-810x-releases) | [8.10 upgrade guides](/reference/announcements-release-notes/8100/whats-new-in-810.md#upgrade-guides) |

:::info 8.10 resources

- See [What's new in Camunda 8.10](/reference/announcements-release-notes/8100/whats-new-in-810.md) for important changes to consider when planning your upgrade from Camunda 8.9.
- See [release announcements](/reference/announcements-release-notes/8100/8100-announcements.md) to learn more about supported environment changes, breaking changes, and deprecations.
- Refer to the [quality board](https://github.com/orgs/camunda/projects/187/views/23) for an overview of known bugs by component and severity.

:::

### Technical Changelogs for all 8.10.x releases

<details className="changelog-dropdown">
  <summary>Overview of all patch releases and their Changelogs in GitHub</summary>

<!-- RELEASE_LINKS_PLACEHOLDER -->
<ul><li>[Camunda 8.10.16 (28.12.2026)](https://github.com/camunda/camunda/releases/tag/8.10.16)</li><li>[Camunda 8.10.15 (23.12.2026)](https://github.com/camunda/camunda/releases/tag/8.10.15)</li><li>[Camunda 8.10.14 (18.12.2026)](https://github.com/camunda/camunda/releases/tag/8.10.14)</li><li>[Camunda 8.10.13 (01.12.2026)](https://github.com/camunda/camunda/releases/tag/8.10.13)</li><li>[Camunda 8.10.12 (26.11.2026)](https://github.com/camunda/camunda/releases/tag/8.10.12)</li><li>[Camunda 8.10.11 (24.11.2026)](https://github.com/camunda/camunda/releases/tag/8.10.11)</li><li>[Camunda 8.10.10 (18.11.2026)](https://github.com/camunda/camunda/releases/tag/8.10.10)</li><li>[Camunda 8.10.9 (05.11.2026)](https://github.com/camunda/camunda/releases/tag/8.10.9)</li><li>[Camunda 8.10.8 (02.11.2026)](https://github.com/camunda/camunda/releases/tag/8.10.8)</li><li>[Camunda 8.10.7 (26.10.2026)](https://github.com/camunda/camunda/releases/tag/8.10.7)</li><li>[Camunda 8.10.6 (22.10.2026)](https://github.com/camunda/camunda/releases/tag/8.10.6)</li><li>[Camunda 8.10.5 (19.10.2026)](https://github.com/camunda/camunda/releases/tag/8.10.5)</li><li>[Camunda 8.10.4 (13.10.2026)](https://github.com/camunda/camunda/releases/tag/8.10.4)</li><li>[Camunda 8.10.3 (12.10.2026)](https://github.com/camunda/camunda/releases/tag/8.10.3)</li><li>[Camunda 8.10.2 (07.10.2026)](https://github.com/camunda/camunda/releases/tag/8.10.2)</li><li>[Camunda 8.10.1 (06.10.2026)](https://github.com/camunda/camunda/releases/tag/8.10.1)</li><li>[Camunda 8.10.0 (29.09.2026)](https://github.com/camunda/camunda/releases/tag/8.10.0)</li><li>[Connectors 8.10.12 (16.12.2026)](https://github.com/camunda/connectors/releases/tag/8.10.12)</li><li>[Connectors 8.10.11 (01.12.2026)](https://github.com/camunda/connectors/releases/tag/8.10.11)</li><li>[Connectors 8.10.10 (27.11.2026)](https://github.com/camunda/connectors/releases/tag/8.10.10)</li><li>[Connectors 8.10.9 (26.11.2026)](https://github.com/camunda/connectors/releases/tag/8.10.9)</li><li>[Connectors 8.10.8 (23.11.2026)](https://github.com/camunda/connectors/releases/tag/8.10.8)</li><li>[Connectors 8.10.7 (23.11.2026)](https://github.com/camunda/connectors/releases/tag/8.10.7)</li><li>[Connectors 8.10.6 (18.11.2026)](https://github.com/camunda/connectors/releases/tag/8.10.6)</li><li>[Connectors 8.10.5 (06.11.2026)](https://github.com/camunda/connectors/releases/tag/8.10.5)</li><li>[Connectors 8.10.4 (05.11.2026)](https://github.com/camunda/connectors/releases/tag/8.10.4)</li><li>[Connectors 8.10.3 (02.11.2026)](https://github.com/camunda/connectors/releases/tag/8.10.3)</li><li>[Connectors 8.10.2 (22.10.2026)](https://github.com/camunda/connectors/releases/tag/8.10.2)</li><li>[Connectors 8.10.1 (20.10.2026)](https://github.com/camunda/connectors/releases/tag/8.10.1)</li><li>[Connectors 8.10.0 (30.09.2026)](https://github.com/camunda/connectors/releases/tag/8.10.0)</li></ul>
<!-- RELEASE_LINKS_PLACEHOLDER -->

</details>

## Agentic orchestration

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Agentic orchestration">Agentic orchestration</span><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--medium" title="This feature affects Camunda IDP">IDP</span></div>

### Agentic control plane

<!-- https://github.com/camunda/product-hub/issues/3621 -->

Use the Optimize agentic control plane dashboard to monitor AI agent adoption, token usage, reliability, and performance across your processes in a single view. The dashboard is primarily intended to help operators, process owners, and engineering leads who manage AI-agent-powered processes, and need to keep them reliable and cost-effective.

<p class="link-arrow">[Agentic control plane](/components/optimize/userguide/agentic-control-plane.md)</p>

### AI Agent connector

#### Conversation storage SPI redesign

<!-- https://github.com/camunda/connectors/pull/6784 -->

The conversation storage SPI used by [custom AI Agent storage backends](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-customization.md#custom-conversation-storage) has been redesigned. Built-in stores are migrated transparently; custom `ConversationStore` implementations must be updated.

<p class="link-arrow">[SPI and package changes for custom extensions](/reference/announcements-release-notes/8100/8100-announcements.md#ai-agent-connector-spi-and-package-changes)</p>

#### New native element templates

<!-- https://github.com/camunda/connectors/issues/7211, https://github.com/camunda/connectors/issues/7225 -->

The AI Agent Task and AI Agent Sub-process connectors are now available as new, native element templates, running on new job types and giving native access to each LLM provider's own SDK and wire format, including extended thinking and prompt caching configuration where supported.

Provider and backend selection are now decoupled. For example, the Anthropic provider can run through AWS Bedrock Mantle, and the OpenAI provider through Microsoft Foundry (Azure), while keeping each provider's own configuration options. The legacy element templates are deprecated as of Camunda 8.10.

This is a major redesign of the AI Agent connector, available from 8.10 only, and requires manual [migration](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-upgrade.md) of each element from the current legacy connector.

<p class="link-arrow">[Upgrade AI Agent element templates](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-upgrade.md)</p>

:::note legacy connector deprecated in 8.10
The legacy connector is deprecated in 8.10, but is not removed and continues to work. Adopting the new template is a manual, per-element migration, not an automatic upgrade.
:::

#### Claude on Microsoft Foundry and OAuth 2.0 for compatible endpoints

<!-- https://github.com/camunda/connectors/issues/8060
https://github.com/camunda/connectors/issues/8056
https://github.com/camunda/connectors/issues/8062 -->

Your AI agents can now use Claude models hosted by Microsoft Foundry (Azure), through the Anthropic provider of the new AI Agent element templates. The provider keeps Anthropic-specific configuration such as extended thinking and prompt caching. Authenticate with an API key, Microsoft Entra ID client credentials, or a managed identity (Hybrid and Self-Managed only).

The custom or compatible endpoint backends for both the Anthropic and OpenAI providers now support **OAuth 2.0 client credentials**. Use this authentication method with internal gateways that issue bearer tokens instead of accepting static API keys.

<p class="link-arrow">[AI Agent model providers](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-model-providers.md#anthropic)</p>

#### Mistral AI provider

<!-- https://github.com/camunda/connectors/issues/8052 -->

Your AI agents can now use Mistral models through the new native **Mistral AI** provider of the AI Agent element templates. Connect to the Mistral API with an API key, or to a custom Mistral-compatible endpoint with no authentication, an API key, or OAuth 2.0 client credentials. The provider supports tool calling, structured output, PDF and image input, and reasoning models. The Mistral AI provider is available from Camunda 8.10.5.

<p class="link-arrow">[AI Agent model providers](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-model-providers.md#mistral-ai)</p>

### AI agent testing with Camunda Process Test

<!-- https://github.com/camunda/product-hub/issues/3315, https://github.com/camunda/camunda/issues/46462, https://github.com/camunda/camunda/issues/46130, https://github.com/camunda/camunda/issues/49548 -->

You can now test non-deterministic AI agent behavior in Camunda Process Test (CPT) with conditional behavior controls and evaluation-based assertions, so you can validate agent behavior and output quality with more reliable test outcomes.

- Define conditional behavior in tests with a `when(condition).then(action)` API.
- Assert output quality with LLM-as-a-judge expectations, or compare semantic similarity with embeddings, when exact matching is not enough.
- Use judge and semantic similarity assertions on any string value with AssertJ, or define judge assertions in JSON test cases.
- Configure remote or local models through code and properties, for both local development and CI/CD pipelines.

<p class="link-arrow">[Test your AI agents with CPT](/components/agentic-orchestration/evaluate-agents/test-ai-agents.md)</p>

### Assisted agent tool configuration

<!-- https://github.com/camunda/product-hub/issues/3719, https://github.com/camunda/product-hub/issues/3574 -->

New features help you more easily configure your agent tools when modeling.

| Feature                           | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Available in                                                                                |
| :-------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| Fix                               | Automatically detect and apply a safe fix for an agent misconfiguration. <p><ul><li><p>If a `fromAi()` key or an output key is detected as invalid, click the **Fix** button to apply a fix.</p></li><li><p>Applying a fix only rewrites the invalid part of a field value. The **Fix** button is only shown if the field has an existing (misconfigured) value.</p></li></ul></p>                                                                                                                                                                                                            | <p><ul><li>Desktop Modeler</li><li>Hub Modeler</li></ul></p>                                |
| Input from agent, Output to agent | Automatically fill in the `fromAi()` inputs or the `toolCallResult` output configuration of an agent tool contract. <p><ul><li><p>**Input from agent**: Use to add a correctly structured agent-supplied input for a blank input mapping or blank FEEL-capable element-template field.</p></li><li><p>**Output to agent**: Use to map a tool result back to the agent.</p></li><li><p>Autofill is only available for a blank field, and becomes unavailable as soon as a field holds a value (so it can never replace your entered values).</p></li></ul></p>                                 | <p><ul><li>Desktop Modeler</li><li>Hub Modeler</li></ul></p>                                |
| Lint rule checking                | <p>Agent tool configuration lint rule checking helps you avoid agent misconfiguration and errors when modeling.</p><p><ul><li>Linting rules identify and highlight malformed `fromAi()` inputs, missing or incorrect `toolCallResult` output mappings, and missing tool descriptions before they cause silent runtime failures.</li><li><p>Configuration errors are highlighted in the Modeler. Select an error to navigate to and highlight the affected field (including fields supplied by connector templates). Inline guidance is shown to help you resolve the error.</p></li></ul></p> | <p><ul><li>Desktop Modeler</li><li>Headless BPMN linting.</li><li>Hub Modeler</li></ul></p> |

:::note

- Changes are explicit, apply only when the correction is deterministic, and can be undone.
- These configuration features are only available inside an ad-hoc sub-process marked as agentic through either the `io.camunda.agenticai.toolContainer` property or an out-of-the-box AI Agent element template. It is not available in a plain sub-process. You might need to [update your element template](/components/modeler/reference/modeling-guidance/rules/agent-fromai-contract.md#declare-a-sub-process-as-agentic) to use this new feature.

:::

<p class="link-arrow">[Assisted agent tool configuration](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-tool-definitions.md#assisted-tool-configuration)</p>

### Camunda-provided LLM for SaaS

<!-- https://github.com/camunda/product-hub/issues/2883 -->

You can now run AI Agents on Camunda 8 SaaS in minutes using the Camunda-provided LLM, without your own LLM credentials.

- Whether you start from a Camunda-provided agentic blueprint or build your own agent from scratch, the required credentials are populated automatically as cluster secrets, so there is little to no extra setup needed to get started.
- The included budget is sufficient for hundreds or thousands of agent runs even on a trial account, depending on the model used. Enterprise organizations must explicitly enable the **Camunda Provided LLM** toggle in Camunda Hub, which is separate from the **AI-powered features** toggle.
- This dramatically reduces time-to-first-running-agent by removing the need for external LLM infrastructure or credential setup.

<p class="link-arrow">[Camunda-provided LLM](/components/agentic-orchestration/camunda-provided-llm.md)</p>

### IDP supports ABBYY for document extraction

<!-- https://github.com/camunda/product-hub/issues/3492 -->

Intelligent document processing (IDP) now supports [ABBYY](https://www.abbyy.com/) as a document extraction provider.

<p class="link-arrow">[Intelligent document processing](/components/hub/workspace/modeler/intelligent-document-processing.md)</p>

### MCP start event element template

<!-- https://github.com/camunda/connectors/pull/6742 -->

The **MCP start event** element template is now available in Modeler. Apply it to a BPMN message start event to configure the process as an MCP tool with name, purpose, inputs, and usage guidance for LLMs.

<p class="link-arrow">[MCP start event](/components/connectors/out-of-the-box-connectors/agentic-ai-mcp-start-event.md)</p>

### Processes MCP Server

<!-- https://github.com/camunda/product-hub/issues/3353, https://github.com/camunda/camunda/issues/48491 -->

AI agents can use the Processes MCP Server to discover and call deployed BPMN processes as [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) tools.

- When you deploy a process with an MCP start event it is automatically registered as a callable tool.
- MCP clients connect to the `/mcp/processes` endpoint and can invoke any registered process, with the Orchestration Cluster starting a new process instance and immediately returning the process instance key.
- The server also exposes [static tools](/apis-tools/processes-mcp/processes-mcp-static-tools.md) for inspecting running process instances, so agents can check variables, state, and incidents without switching servers.

<p class="link-arrow">[Processes MCP Server](/apis-tools/processes-mcp/processes-mcp-overview.md)</p>

### Real-time agent visibility and monitoring

<!-- https://github.com/camunda/product-hub/issues/3462
https://github.com/camunda/camunda/issues/62266 -->

Monitor and evaluate AI agent behavior in Operate.

- View each agent's execution [state](/components/agentic-orchestration/agent-states-and-metrics.md#agent-states) (thinking, calling a tool, idle) highlighted on the process diagram, as well as its current tool calls, [usage metrics](/components/agentic-orchestration/agent-states-and-metrics.md#usage-metrics) (tokens, tool calls, and model calls against the configured limit), model, and system prompt.
- Trace the full reasoning chain behind AI agent decisions in the [conversation history](/components/agentic-orchestration/agent-definitions-and-instances.md#conversation-history-and-loop-iterations) such as user prompts, assistant messages, tools selected with the agent's reasoning, and tool calls with navigation to the corresponding diagram elements, so you can see exactly which messages, inputs, and tool responses informed each of the agent's next steps.
- Operate displays readable model reasoning as an inline **Thinking** entry in the conversation history. [Migrate to the AI Agent element templates introduced in 8.10](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-upgrade.md) to display reasoning where supported.
- [External agents](/components/agentic-orchestration/connect-external-agent.md) built with frameworks such as LangGraph or CrewAI get the same visibility through the new [Agent Instance API](/components/agentic-orchestration/agent-definitions-and-instances.md#visibility-for-external-agents).

<p class="link-arrow">[Monitor your AI agents with Operate](/components/agentic-orchestration/evaluate-agents/monitor-ai-agents.md)</p>

:::note
If you modeled the agent element before Camunda 8.10, you must [update its element template](/reference/announcements-release-notes/8100/8100-announcements.md#ai-agent-connectors-redesigned-templates-legacy-templates-deprecated) to at least v1 (version 13) or v2 to enable this feature.
:::

### Skills repository for pro-code AI enablement

<!-- https://github.com/camunda/product-hub/issues/3557 -->

The Camunda Skills repository toolset enables AI coding agents to build, validate, and configure Camunda artifacts. With the Skills installed, your AI agent can:

- Build and modify BPMN diagrams with a human-readable layout.
- Configure connectors using element templates (no raw XML).
- Generate form schemas with validation.
- Create and edit DMN decision tables.
- Run BPMN lint rules against generated diagrams.
- Scaffold and wire Camunda Process Test (CPT) integration tests.

<p class="link-arrow">[Camunda Skills on GitHub](https://github.com/camunda/skills)</p>

## APIs & tools

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster API">Orchestration Cluster API</span><span class="badge badge--medium" title="This feature affects API clients">API clients</span></div>

### C# SDK

<!-- https://github.com/camunda/product-hub/issues/3044 -->

Camunda now offers an officially supported C# Client for the Camunda 8 Orchestration Cluster REST API v2.

You can authenticate with your cluster (No Auth for local, Basic authentication, or OIDC access tokens) and use C# methods to deploy resources, start and manage process instances, work with user tasks, and query processes and decisions, complete with pagination helpers and typed responses via generated models.

<p class="link-arrow">[C# SDK](/apis-tools/csharp-sdk.md)</p>

### Camunda Hub API

<!-- https://github.com/camunda/product-hub/issues/3413 -->

A new public Camunda Hub API is provided under `/v2/` for programmatic access to the resources previously managed in Console and Web Modeler.

- The API aligns with the Orchestration Cluster API guidelines, with standardized error handling and data-fetching patterns.
- The Console Self-Managed and Web Modeler APIs are deprecated in favor of the Camunda Hub API.
- See the [release announcement](/reference/announcements-release-notes/8100/8100-announcements.md#console-sm-and-web-modeler-apis-deprecated) for details.

<p class="link-arrow">[Camunda Hub API](/apis-tools/hub-api-saas/overview.md)</p>

### Console API supports external encryption for cluster creation

<!-- https://github.com/camunda/product-hub/issues/3691 -->

The Camunda Console API now accepts encryption configuration parameters when creating clusters.

Organizations using Terraform, custom scripts, or CI/CD pipelines can specify the encryption type (including external customer-managed keys) directly in the cluster creation request, removing the need for a separate manual step in the web console.

- Clusters that do not meet the required encryption policy can be blocked at the API level before provisioning begins.

### FEEL evaluation with process instance key

<!-- https://github.com/camunda/product-hub/issues/3606 -->

The `POST /v2/expression/evaluation` endpoint now optionally evaluates expressions in the context of:

- A process instance, via `processInstanceKey`.
- A flow node instance, via `elementInstanceKey`.

The endpoint:

- Combines process instance variables, element-local variables (for element scope), cluster variables, and optional request context into a single evaluation context.
- Enforces `EXPRESSION:EVALUATE` plus `PROCESS_DEFINITION:READ_PROCESS_INSTANCE` on the underlying process definition.
- Requires exactly one of `processInstanceKey` or `elementInstanceKey` (mutually exclusive); sending both returns `400 Bad Request`.

Behavior remains free from side effects and uses the same timeout and guardrails as the existing cluster-scope evaluation.

<p class="link-arrow">[Evaluate an expression](/apis-tools/orchestration-cluster-api-rest/specifications/evaluate-expression.api.mdx)</p>

### Go and Rust SDKs

<!-- https://github.com/camunda/issues/issues/835 -->

8.10 introduces Technical Previews for Go and Rust language SDKs for the Orchestration Cluster API.

The Go SDK additionally contains support for gRPC job streaming. During 8.10 these SDKs will be stabilized, but there may be changes to their API surface based on user feedback. These SDKs will be fully supported and guaranteed to be stable in a later release.

<ul>
  <li><span class="link-arrow">[Go SDK](/apis-tools/go-sdk.md)</span></li>
  <li><span class="link-arrow">[Rust SDK](/apis-tools/rust-sdk.md)</span></li>
</ul>

### Invite members via the Hub API who haven't previously logged in

<!-- https://github.com/camunda/camunda-hub/pull/26666 -->

Adding a workspace member via the public API no longer requires the invitee to have previously logged in to Hub Modeler.

- You can use `PUT /v1/collaborators` or `POST /v2/workspaces/{workspaceKey}/members`.
- If the email address belongs to an organization member with no local user yet, a pending invitation is created and an invitation email sent.
- The invitee gains workspace access once they accept the invitation.

<p class="link-arrow">[Add or update a member](/apis-tools/hub-api-saas/specifications/add-member.api.mdx)</p>

### Java client in-memory OAuth credentials cached by default

<!-- https://github.com/camunda/camunda/issues/13124 -->

The Camunda Java client now caches OAuth credentials in memory by default.

The file-based cache at `$HOME/.camunda/credentials` is no longer enabled by default and is available as an explicit opt-in.

- The previous default tried to create `$HOME/.camunda/credentials` on first use. In hardened container environments such as non-root users (Kubernetes `securityContext.runAsUser`, OpenShift), read-only root filesystems, and immutable images, this raised `AccessDeniedException`/`IOException` at first cache write. Affected users had to apply a non-obvious workaround (mount a writable volume and point an environment variable at it) just to get a client to start.
- Memory-only caching removes that footgun: clients work out of the box in any deployment topology, and the in-process token cache plus proactive refresh still avoid unnecessary token endpoint calls during a JVM's lifetime.
- The file cache had also been a source of latent corruption when multiple JVMs shared the same `$HOME`; making it opt-in restricts its use to deployments where persistence across restarts is genuinely needed.

How to opt in to the file-based cache (behavior identical to pre-8.10):

| Configuration method | Example                                                                                                 |
| :------------------- | :------------------------------------------------------------------------------------------------------ |
| Java client builder  | `new OAuthCredentialsProviderBuilder().credentialsCachePath("/path/to/cache")`                          |
| Spring property      | `camunda.client.auth.credentials-cache-path: /path/to/cache`                                            |
| Environment variable | `CAMUNDA_CLIENT_CONFIG_PATH=/path/to/cache` (or `ZEEBE_CLIENT_CONFIG_PATH` for the legacy Zeebe client) |

If you previously set `CAMUNDA_CLIENT_CONFIG_PATH` / `ZEEBE_CLIENT_CONFIG_PATH` only to work around the non-root container error, you can now remove that configuration and rely on the in-memory default.

<p class="link-arrow">[Spring Boot starter configuration](/apis-tools/camunda-spring-boot-starter/configuration.md#credentials-cache-path)</p>

### Operate and Tasklist APIs removed

<!-- https://github.com/camunda/product-hub/issues/2839 -->

The deprecated Operate and Tasklist APIs are removed. Process data, task management, and operational queries are now served through the [Orchestration Cluster API](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md).

<p class="link-arrow">[Migrate to the Orchestration Cluster API](/apis-tools/migration-manuals/migrate-to-camunda-api.md)</p>

### Scheduled cluster backups via the Administration API

<!-- https://github.com/camunda/product-hub/issues/3775 -->

With the Camunda 8 SaaS Administration API, you can now schedule and manage recurring cluster backups programmatically, helping you automate disaster-recovery routines instead of relying only on manual, on-demand backups.

<p class="link-arrow">[Administration API](/apis-tools/administration-api/administration-api-reference.md)</p>

### Zeebe Client replaced by Camunda Java Client

<!-- https://github.com/camunda/product-hub/issues/2839 -->

The Zeebe Client is removed and replaced by the [Camunda Java Client](/apis-tools/java-client/getting-started.md). This covers process deployment, message correlation, and job handling.

<p class="link-arrow">[Migrate to the Camunda Java Client](/apis-tools/migration-manuals/migrate-to-camunda-java-client.md)</p>

### Zeebe Process Test replaced by Camunda Process Test

<!-- https://github.com/camunda/product-hub/issues/2839 -->

The Zeebe Process Test library is removed and replaced by [Camunda Process Test](/apis-tools/testing/getting-started.md). This provides richer assertions, Spring integration, and alignment with the Orchestration Cluster API surface.

<p class="link-arrow">[Migrate to Camunda Process Test](/apis-tools/migration-manuals/migrate-to-camunda-process-test.md)</p>

## Camunda 8 Run

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda 8 Run">Camunda 8 Run</span></div>

### Camunda 8 Run Java runtime

Camunda 8 Run now includes a bundled Java runtime. This means you no longer need to install OpenJDK or set `JAVA_HOME` before starting Camunda 8 Run.

<p class="link-arrow">[Camunda 8 Run](/self-managed/quickstart/developer-quickstart/c8run.md)</p>

## Camunda design system

The new visual Camunda design system is introduced for Admin, Camunda Hub, and Tasklist with the 8.10 release.

- The new, streamlined design system offers a cleaner, more consistent look across components.
- Accessibility improvements are built in, and the updated navigation menu makes it easier to find your way around.
- The new design system is enabled by default in both Self-Managed and SaaS.

## Camunda Hub

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Console">Console</span><span class="badge badge--medium" title="This feature affects Web Modeler">Web Modeler</span></div>

Camunda Hub is now the single place where you and your teams build, govern, and run process solutions in Camunda.

- Hub is where you design, model, manage, and oversee your processes. Hub replaces Web Modeler and Console, keeping their existing features while adding new features within a single unified platform.

- Hub is deployed only once, and serves as the single point of entry for all your environments, connecting to all your dev, staging, and production Orchestration Clusters.

**Hub changes how you and your teams work**. Instead of managing separate Web Modeler and Console instances per environment, you now use a single Hub that connects to all your clusters. You design once, and manage everything from one place.

<p class="link-arrow">[Camunda Hub](/components/hub/index.md)</p>

### Business value dashboard

<!-- https://github.com/camunda/product-hub/issues/3543 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

Use the new **Business Value** page in Camunda Hub to track process outcomes using cycle time, automation rate, activity, and agentic adoption metrics, and to set targets for cycle time and automation rate.

- A portfolio view compares every process in the selected environment on target coverage, target attainment, activity, automation rate, cycle time, and agentic adoption, and ranks off-target processes by how many targets are missed and by how far.
- A process view shows the metrics and targets for a single process, including per-metric target status and a cycle time distribution with P50, average, and P95.
- Set optional targets for cycle time and automation rate against the current baseline. Activity is shown as a metric, but you can't set a target for it in 8.10.
- Every metric is calculated from completed process instances in the selected environment. No changes to your process models are required.

<p class="link-arrow">[Business value dashboard](/components/hub/organization/analyze-operations/business-value-dashboard.md)</p>

### Catalog

<!-- https://github.com/camunda/product-hub/issues/3402, https://github.com/camunda/product-hub/issues/3490 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

The new Camunda Hub catalog gives your center of excellence (CoE) a governed, organization-wide place to publish approved element templates, so delivery teams can reuse trusted building blocks instead of rebuilding them in each project.

- Manage element templates and their metadata in your own Git repository, and use a CI/CD pipeline to publish them to the catalog through the Hub API whenever the approved set changes.
- Browse, search, and filter published assets in Hub, and read each asset's details before you apply it while modeling.
- See which assets are outdated and which workspaces and projects still use an older version, so you can prioritize migrations.
- Unpublish assets you no longer want used. Elements that already use an unpublished asset keep working and show a deprecation hint.

In 8.10, the catalog supports element templates as its only asset type.

<p class="link-arrow">[Manage the catalog](/components/hub/organization/manage-catalog/index.md)</p>

### Console {#console-hub}

<!-- https://github.com/camunda/product-hub/issues/3670 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

Console is now a top-level entry in the Camunda Hub navigation for organization owners, admins, and DevOps users, and the cluster references in Console point to the **Environments** and **Clusters** pages.

- **SaaS:** The cluster health and the cluster links on the Console dashboard open the clusters in **Environments > Clusters**. The cluster references on the organization page point to the same pages.
- **Self-Managed:** Console shows the dashboard and usage information. The cluster links open the clusters in **Environments > Clusters**, and the cluster list moved there from Console.
- **Self-Managed:** Each instance of a management component has its own entry on the dashboard.

<p class="link-arrow">[View Console](/components/hub/organization/console.md)</p>

### Duplicate a cluster in Console

<!-- https://github.com/camunda/product-hub/issues/3824 -->

With Camunda 8.10, you can now duplicate a cluster in Console without manually re-entering its settings. Selecting **Duplicate** opens the create-cluster form pre-filled with the source cluster’s configuration, ready for you to review and submit.

Process data is not copied to the new cluster, and each API client receives a new client ID and secret.

<p class="link-arrow">[Create a cluster](/components/saas/clusters/create-cluster.md)</p>

### Environments

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

<!-- https://github.com/camunda/product-hub/issues/3715 -->

Environments are the new deployment targets where teams run their processes in Camunda Hub. A cluster remains the infrastructure that administrators manage, and an environment is hosted on a cluster.

- Organization admins assign environments to workspaces, in the Camunda Hub interface or with the Camunda Hub API. Every project in a workspace can deploy to all the environments assigned to the workspace.
- Projects no longer connect clusters to deployment stages. The deploy dialog and the **Test** tab list the environments of the workspace, with their tags, version, and status.
- In Self-Managed, each Physical Tenant of a cluster at version 8.10 or later is an environment. In SaaS, each cluster has one environment.
- The **Environments** page shows every environment of the organization with its status, opens its applications, and shows a summary of its jobs.
- Organization admins can require an approved project snapshot before anyone deploys to an environment tagged `prod`.
- When you upgrade, Camunda Hub assigns the clusters that your projects used to their workspaces as environments.

<p class="link-arrow">[Environments](/components/concepts/environments.md)</p>
<br />
<p class="link-arrow">[Manage environments](/components/hub/organization/manage-environments/index.md)</p>

## Connectors

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span><span class="badge badge--medium" title="This feature affects Modeler">Modeler</span></div>

### App Integrations connector

<!-- https://github.com/camunda/product-hub/issues/3542 -->

Use the App Integrations connector to send and receive messages in Microsoft Teams and Slack.

**Send messages**: You can send Microsoft Teams and Slack messages without managing credentials. The connector sends messages to Microsoft Teams and Slack, and creates channels, through your organization's Camunda app integrations. The connection is configured once for the environment, so no endpoint or credentials appear in the process model.

**Receive messages**: You can receive Microsoft Teams and Slack messages in a process. A process can start from a message someone writes to the Camunda app in Microsoft Teams or Slack, and a process that is already holding a conversation receives the reply, so an approval, a choice, or a correction can be collected in the chat people are already in rather than in a separate form.

<p class="link-arrow">[App Integrations connector](/components/connectors/out-of-the-box-connectors/app-integrations.md)</p>

### AWS Connectors updated to AWS SDK for Java v2

<!-- https://github.com/camunda/product-hub/issues/3581 -->

All AWS connectors are updated to use AWS SDK for Java v2.

This ensures Camunda AWS connector implementations use supported client libraries and reduces maintenance risk, as AWS SDK for Java 1.x reached end of support on 31 December 2025.

### Connector Management observability

<!-- https://github.com/camunda/product-hub/issues/3019 -->

Connector Management now provides a unified view of inbound and outbound connectors.

- The refreshed experience adds status summaries, search, filtering, sorting, per-runtime health and metrics, richer process details, clearer activity logs, and direct links to Operate.
- Operators can also reset inbound connector executables from the UI, while webhook activity logs expose redacted request metadata and bounded body previews to make troubleshooting easier.

<p class="link-arrow">[Manage your connectors](/components/hub/organization/manage-clusters/manage-connectors.md)</p>

### Connector search improvements

<!-- https://github.com/camunda/product-hub/issues/3403 -->

You can now find a connector by the operation you want to perform. Built-in connector templates now describe their operations, so you can model by the action you want to take instead of the product that provides it.

- Searching in the create, append, or change element menu for `upload object` or `send email` returns the matching operations of every connector as their own entries, and selecting one applies the connector with that operation preselected.
- Connectors with several operations show their operations as a nested menu, and the operation selection is now the first group in the properties panel.
- Connectors that provide a single operation are also renamed to describe their action. For example, the **REST Outbound Connector** is renamed to **Send REST Request**. Existing process models are unaffected.

<p class="link-arrow">[Integrate a built-in connector](/components/connectors/use-connectors/configuring-out-of-the-box-connector.md)</p>

### Storage connector improvements

<!-- https://github.com/camunda/product-hub/issues/3224 -->

The following improvements are made to storage connectors (S3, Azure Blob, GCS):

- Support for direct object creation from variables and better content extraction for document references.
- Generation of .json, .txt, .csv, or binary files inline without relying on the Document Store. Documents with incorrect content-types can be read using conversion options (for example, "read as text", "read as JSON").

## Helm chart deployment

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span><span class="badge badge--medium" title="This feature affects Zeebe">Zeebe</span></div>

### Application configuration Helm keys deprecated

<!-- https://github.com/camunda/product-hub/issues/3755 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span></div>

Helm chart values that only proxy a single application property are deprecated in favor of the component's `extraConfiguration`, so application settings live in the component's own configuration. The deprecated keys continue to work in 8.10, and setting one to a non-default value logs a deprecation warning.

<p class="link-arrow">[Understand Helm and application configuration responsibilities](/self-managed/deployment/helm/configure/configuration-responsibilities.md)</p>

### Bitnami subcharts removed from the Helm chart

<!-- https://github.com/camunda/product-hub/issues/3554 -->

Starting in 8.10, the Camunda Helm chart no longer includes the bundled Bitnami subcharts for PostgreSQL, Elasticsearch, and Keycloak. Helm installations must connect to external infrastructure, such as managed databases and search services, Kubernetes operators, or customer-owned images.

If you still use Bitnami subcharts on 8.8 or 8.9, migrate to external or vendor-supported infrastructure on 8.9 before upgrading to 8.10. The 8.10 Helm chart has no Bitnami-based fallback. See the [release announcement](/reference/announcements-release-notes/8100/8100-announcements.md#bitnami-subcharts-removed-from-the-helm-chart) for details.

<p class="link-arrow">[Migrate from Bitnami subcharts](/self-managed/deployment/helm/operational-tasks/migration-from-bitnami/index.md)</p>

### Camunda Helm Toolkit

<!-- https://github.com/camunda/product-hub/issues/3563 -->

The new Helm migration and validation toolkit can help you upgrade from Camunda 8.9 to 8.10 on Kubernetes with Helm.

Use the toolkit to:

- Read your existing 8.9 Helm values (for example, values.yaml).
- Generate a sample 8.10 values file reflecting the recommended Helm CLI v4, Bitnami sub‑charts removal, Hub‑aware deployment patterns, and simplified application configuration.
- Create a migration report that lists the keys that were migrated automatically, flags keys that require manual decision (for example, infrastructure endpoints, security‑sensitive options), suggests where to find more information in the documentation, and can validate an existing 8.10 values file (for example, one drafted by hand or AI tool) against Camunda’s migration rules.

The CLI is non‑interactive, with clear exit codes and optional JSON output, making it suitable for humans using the command line, CI pipelines, and AI agents (for example, Claude Code, Copilot) that can use it as part of an automated migration workflow.

<p class="link-arrow">[Prepare Helm upgrades with the Camunda Helm Toolkit](/self-managed/deployment/helm/operational-tasks/camunda-helm-toolkit.md)</p>

### Camunda Hub replaces Console and Web Modeler in the Helm chart

<!-- https://github.com/camunda/product-hub/issues/3411 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

Camunda Hub is a drop-in replacement for Web Modeler in the Camunda Helm chart, and Console is no longer a standalone deployment. The `camunda/hub` image serves both Console and Web Modeler features, and you enable and configure it with the `camundaHub` key.

- For standard deployments, only the top-level key needs to change: replace `console.enabled` and `webModeler.enabled` with `camundaHub.enabled`.
- Existing Web Modeler Helm values keep working. A compatibility layer in the application honors the existing value structure, and deprecated keys are logged but not required to change immediately.
- Moving your values under `camundaHub` is cleanup that you can do later. The upgrade guide documents the steps.
- Review `camundaHub.restapi.resources` after upgrading, because Console now runs in the Hub REST API pod.

<p class="link-arrow">[Consolidate Console and Web Modeler into Camunda Hub](/self-managed/upgrade/helm/890-to-8100.md#consolidate-console-and-web-modeler-into-camunda-hub)</p>

### Helm chart version matrix improvements

<!-- https://github.com/camunda/product-hub/issues/3381 -->

The Helm chart version information for Camunda 8 has been redesigned into a clear, tabular version matrix. This makes installation, upgrades, and troubleshooting easier and more predictable, especially in environments with frequent patch releases.

You can now:

- Quickly see which Helm chart version corresponds to each Camunda 8 minor and patch release, including alpha and stable tags.
- Check the release date and support status of each Helm chart.
- See which Helm CLI versions are supported by each chart.
- Jump directly to change logs and related references via links in the matrix.

<p class="link-arrow">[Camunda 8 Helm chart version matrix](https://helm.camunda.io/camunda-platform/version-matrix/)</p>

### Helm CLI v3 and v4 support {#helm-v4-required}

<!-- https://github.com/camunda/product-hub/issues/3555 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span></div>

Camunda 8.10 (chart 15.x) supports Helm CLI v3 (3.10 or later) and v4. With Helm CLI v3, the chart shows a warning when you run `helm install` or `helm upgrade`.

<HelmCliSupport />

Switching CLIs does not require a release-state migration. Helm runs on the client, and both CLIs read and write the same release-storage format. Use Helm CLI v4 for new installations. Switch existing deployments before Helm CLI v3 support ends.

<p class="link-arrow">[Helm CLI v4](/self-managed/deployment/helm/operational-tasks/helm-v4.md)</p>

### Host network support for Orchestration Cluster pods

<!-- https://github.com/camunda/camunda-platform-helm/pull/6210 -->

The 8.10 Helm chart adds `orchestration.hostNetwork` (default: `false`), which lets Orchestration Cluster pods share the host node's network namespace. This is useful in bare-metal or restricted network environments where pods must be reachable directly via the node IP rather than a cluster overlay network.

When `orchestration.hostNetwork` is set to `true` and `orchestration.dnsPolicy` is not set, the chart automatically uses `dnsPolicy: ClusterFirstWithHostNet` to preserve in-cluster DNS resolution. You can override this by setting `orchestration.dnsPolicy` explicitly.

```yaml
orchestration:
  hostNetwork: true
```

<p class="link-arrow">[Configure pod networking](/self-managed/deployment/helm/configure/pod-networking.md)</p>

### Improved TLS support in the Helm chart

<!-- https://github.com/camunda/product-hub/issues/3520 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span></div>

The Camunda Helm chart now includes an optional TLS overlay, `values-tls.yaml`, that sets up trust for encrypted connections from Camunda components to your datastores and identity provider. You provide one PEM CA bundle through `global.tls.caBundle`, and the chart makes it available to every component in the format its runtime needs.

- Connect to Elasticsearch, OpenSearch, and PostgreSQL over TLS, including with self-signed or private CA certificates.
- Trust external OIDC issuers that use a private CA, such as Microsoft Entra, Okta, or an internal Keycloak.
- Use cert-manager to manage certificates, update the CA bundle, and verify that no plaintext fallback remains.

The overlay doesn't encrypt in-cluster pod-to-pod traffic. For TLS at the pod level, combine it with a service mesh.

<p class="link-arrow">[Configure TLS](/self-managed/deployment/helm/configure/tls.md)</p>

### Independent REST and gRPC TLS for the Orchestration Cluster

<!-- https://github.com/camunda/product-hub/issues/3695 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span></div>

The Camunda Helm chart now configures REST TLS and gRPC TLS on the Orchestration Cluster independently, so you can run any combination of the two. You enable each mode with `global.tls.orchestration.rest.enabled` and `global.tls.orchestration.grpc.enabled`.

When you enable a mode, the chart also:

- Sets the backend protocol on the NGINX Ingress for the Orchestration REST and gRPC endpoints to match the TLS state.
- Derives the in-cluster endpoint schemes that clients such as Connectors and Web Modeler use to reach the Orchestration Cluster.

Your explicit overrides, such as `webModeler.restapi.clusters` and `connectors.configuration`, remain authoritative. If the Orchestration server certificate is self-signed or issued by a private CA, also set `global.tls.caBundle` so in-cluster clients trust it.

<p class="link-arrow">[Configure Orchestration REST and gRPC TLS modes](/self-managed/deployment/helm/configure/orchestration-tls-modes.md)</p>

### IRSA Document store support

<!-- https://github.com/camunda/product-hub/issues/3388 -->

Camunda 8 Self‑Managed now supports using IAM Roles for Service Accounts (IRSA) with the AWS S3 document store:

- You can deploy Camunda 8 on Amazon EKS with the document store configured for S3 without providing static AWS credentials.
- The Helm chart no longer requires AWS access keys when IRSA is in use and allows pods to rely solely on their IAM role for S3 access.
- Existing deployments using static AWS keys can migrate to IRSA following documented steps.

Refer to the following updated Helm configuration and secret management documentation for more details:

- See [IAM Roles for Service Accounts (IRSA)](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/irsa.md#document-store-s3) for the IAM role and trust policy, Helm chart configuration, service account annotations, and verification steps for the AWS S3 document store.
- See [document handling configuration in Helm](/self-managed/concepts/document-handling/configuration/helm.md) for AWS S3 document store options.
- See [Helm charts secret management](/self-managed/deployment/helm/configure/secret-management.md#credential-precedence-with-irsa) to learn how static AWS credentials take precedence over IRSA.

<p class="link-arrow">[Camunda Helm chart](/self-managed/deployment/helm/index.md)</p>

### PostgreSQL databases are highly available by default

<!-- https://github.com/camunda/camunda-deployment-references/pull/3463 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span></div>

The operator-based infrastructure reference architecture now deploys each CloudNativePG cluster with two instances instead of one, on a dedicated write-ahead log (WAL) volume, and requires the two instances of a cluster to sit on different nodes.

A single-instance cluster gives CloudNativePG no switchover target, so the operator refuses to evict it and `kubectl drain` never completes. Because a Kubernetes upgrade drains one node at a time, that stalls the upgrade on whichever node holds a database. A second instance gives the operator somewhere to switch over to. The dedicated WAL volume keeps the write-ahead log that a standby's replication slot retains from growing into the data directory.

Deployments already running the single-instance shape migrate in place: CloudNativePG clones the standby from the running primary and relocates `pg_wal` onto the new volume, with no dump or restore. Environments that cannot host a second instance, such as local Kind clusters, can pass `PG_INSTANCES=1` to `deploy.sh`.

<p class="link-arrow">[High availability and node maintenance](/self-managed/deployment/helm/configure/operator-based-infrastructure.md#high-availability-and-node-maintenance)</p>

## Integrations

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Integrations">Integrations</span></div>

### Camunda for Slack

<!-- https://github.com/camunda/product-hub/issues/3542 -->

Camunda for Slack brings tasks, processes, and notifications into Slack through the same App Integrations backend as Microsoft Teams. Everything runs through the `/camunda` slash command, the Camunda direct message, and channel mentions. There is no tab app.

- List and filter tasks, claim and release them, and complete a task from a Block Kit modal.
- Start a process, and switch organization and cluster.
- Subscribe a channel or direct message to user task notifications.
- Use Slack with the App Integrations connector in both directions: a process can send a Slack message, and a Slack message can reach a process.

Microsoft Teams and Slack are independent. You can run either on its own, or both against the same backend.

<p class="link-arrow">[Camunda for Slack](/components/camunda-integrations/app-integrations/slack.md)</p>

### Microsoft Teams routing and permission-aware task actions

<!-- https://github.com/camunda/product-hub/issues/3424 -->

Camunda for Microsoft Teams now supports routing incident and task collaboration to private channels, shared channels, and group chats. Notifications and task actions in Teams now align with Camunda assignment and access rules, ensuring that only eligible users are notified and allowed to act.

<p class="link-arrow">[Camunda for Microsoft Teams](/components/camunda-integrations/app-integrations/microsoft-teams.md)</p>

## Modeler

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Hub Modeler">Hub Modeler</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

### BPMN element menu improvements

<!-- https://github.com/camunda/product-hub/issues/3480 -->

The create, append, and change menus now group BPMN elements by category, such as tasks, gateways, events, and so on. Each category includes a short description so you can quickly find the right element.

- Search still searches across all categories.
- When appending, elements that continue a flow subtly indicate where the flow continues next. Select this to open the append pad with a prominent **Append** action.

<p class="link-arrow">[Model a process](/components/modeler/bpmn/bpmn.md)</p>

### Decoupled element template lifecycle

<!-- https://github.com/camunda/product-hub/issues/3567 -->

Element templates now have a lifecycle independent of process application versioning in Web Modeler.

- Publish and version element templates on their own, without creating a process application version.
- A clear separation between template publishing and process app versioning removes unexpected coupling and side effects between template changes and business-logic versioning.
- Architects managing reusable templates across teams and environments get a more predictable mental model.

Existing templates are automatically migrated to the new lifecycle model; no manual action is required.

<p class="link-arrow">[Publish an element template](/components/hub/workspace/modeler/element-templates/manage-element-templates.md#publish-an-element-template)</p>

### Define operations in your own element templates

<!-- https://github.com/camunda/product-hub/issues/3403 -->

Element templates support the `steps` and `presets` keys to offer several predefined configurations within a single template. Use `steps` to define the menu users navigate when they apply the template, and `presets` to define the property values each operation applies. Operation names, descriptions, and keywords are matched by search, so your operations are as discoverable as the templates themselves.

<p class="link-arrow">[Predefined configurations](/components/modeler/element-templates/template-metadata.md#predefined-configurations-steps-and-presets)</p>

### FEEL context variables for the process instance

<!-- https://github.com/camunda/product-hub/issues/3436 -->

The process instance properties are now accessible in FEEL expressions via the `camunda.processInstance` context, resolvable anywhere in the process. `camunda.processInstance.key` returns the process instance's system-generated key, and `camunda.processInstance.businessId` returns its business ID (or `null` if none is set).

<p class="link-arrow">[FEEL context variables](/components/concepts/process-instance-creation.md#feel-context-variables)</p>

### Hide the Add members button

<!-- https://github.com/camunda/camunda-hub/issues/25824 -->

In Self-Managed, you can now hide the **Add members** button on the workspace **Members** page, preventing non-organization admins from adding members via the UI. They can still add members via the [modify collaborator API endpoint](https://hub.camunda.io/swagger-ui/index.html#/Collaborators/modifyCollaborator) if granted access.

<p class="link-arrow">[Feature flag reference](/self-managed/components/hub/configuration/properties.md#hide-add-members-button)</p>

### Low-code assertions

<!-- https://github.com/camunda/product-hub/issues/3496 -->

Turn process instance runs into repeatable tests. Run a process instance, observe the output, then save the input data and assertions as a low-code integration test. That test now catches regressions on every change.

- Add variable assertions to saved test cases using CPT-compatible names and values for interoperability.
- Add path assertions that require specific elements or end events.
- View pass/fail results based on assertions, not just "process completed without incidents".
- Manage test metadata and assertions in one place in the **Test** tab.

### Low-code test CI/CD compatibility

<!-- https://github.com/camunda/product-hub/issues/3498 -->

Test files in Test Studio now use the same schema as Camunda Process Test (CPT). You can record a test in Test Studio and run it in your CI/CD pipeline through CPT without converting formats, and load CPT-authored test files into Test Studio to debug them visually.

- Use one JSON schema across Test Studio and CPT: record once, run anywhere.
- Existing test scenario files are migrated automatically to the new format.

<p class="link-arrow">[Test files](/components/hub/workspace/modeler/validation/test-files.md)</p>

### Low-code test repair

<!-- https://github.com/camunda/product-hub/issues/3676 -->

Saved test cases survive diagram changes. When a BPMN element is deleted, renamed, or changed type, Test Studio now tells you which steps broke and lets you fix them in place instead of re-recording the run.

- See a broken-step indicator on the test case in the list, and a per-step warning explaining exactly which reference no longer resolves.
- Repair a step inline: re-map it to another element, pick a valid value, or delete the step.
- Repair covers execution instructions and assertions, including variable, element-instance, user-task, process-instance, message-subscription, and decision assertions.
- Open the test file editor from a broken test case for advanced edits that the graphical flow does not cover.
- Rerun immediately after repair to confirm the fix.

### Modeling menu improvements

<!-- https://github.com/camunda/product-hub/issues/3481, https://github.com/camunda/camunda-docs/pull/9764 -->

When you create, append, or change an element, the menu groups insertion options into two tabs:

- **BPMN**: Standard BPMN elements, organized by their usual categories.
- **Reusable assets**: Assets, connectors, and templates from your project, along with existing project resources such as forms, called processes, decisions, and RPA scripts.

<p class="link-arrow">[Find reusable assets in the modeling menus](/components/hub/workspace/modeler/element-templates/use-catalog-assets.md#find-reusable-assets-in-the-modeling-menus)</p>

### New organizational structure for workspaces and projects

A new organizational structure for workspaces and projects is introduced in 8.10.

With this new file resource hierarchy:

- Workspaces now **only** contain projects and IDP projects.
- Files and folders are stored inside projects.
- Previously, a workspace (called a project in Web Modeler) could contain process applications (now projects), folders, and files.

The new **Workspace > Project > File/folder** hierarchy makes resources more discoverable and your workspaces more scalable.

:::note
Your SaaS Web Modeler data, now part of Camunda Hub, was updated during the 29 August 2026 maintenance window to support this new structure.
:::

### Project versioning model

<!-- https://github.com/camunda/product-hub/issues/3175 -->

A new versioning model for workspaces, projects, and file resources is introduced in 8.10. Workspaces now only contain projects and IDP projects on the root level. Folders and files are stored inside projects. **Projects**: The new project versioning model uses snapshots to save the current state of all the project files, in a single action. This helps you track a project throughout its development lifecycle and ensures the correct state is referenced.

**File versioning:** Every BPMN diagram, DMN diagram, form, RPA script, README file, and test file keeps a version history, a single timeline of the autosaves and named versions created as you work. You can open that history to view an earlier state of the file, compare any two entries, restore an entry, or copy one to another project.

### Runtime connection targets environments

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

<!-- https://github.com/camunda/product-hub/issues/3475 -->

In Camunda Hub, the runtime connection of the modeler is a connection to an environment instead of a cluster. Select the environment from the modeling toolbar to model against.

- Connector-credential names of the connected environment autocomplete in your FEEL expressions.
- Task testing runs in the connected environment.
- Two Physical Tenants on the same cluster are separate connections.

:::note
In Self-Managed, the runtime connection is enabled by default. You can [turn it off](/components/hub/workspace/modeler/modeling/connect-to-a-runtime.md#configure-the-runtime-connection-in-self-managed).
:::

<p class="link-arrow">[Connect to a runtime](/components/hub/workspace/modeler/modeling/connect-to-a-runtime.md)</p>

### Safe deletion with a 30-day recovery window

<!-- https://github.com/camunda/product-hub/issues/3568 -->

Deleting an item in Camunda Hub no longer removes it immediately. Deleted workspaces, projects, files, folders, and IDP projects are moved to **Recently deleted** for 30 days. During that time, users with the appropriate permissions can see who deleted an item and when, and restore it. After 30 days, items are permanently deleted.

Deletion no longer corrupts project version history, as existing snapshots continue to reference deleted files correctly. The recovery window applies to deletions made in 8.10 and later; items deleted before upgrading cannot be recovered.

<p class="link-arrow">[Recover deleted resources](/components/hub/workspace/manage-projects/recently-deleted.md)</p>

### Start a process instance with a business ID

<!-- https://github.com/camunda/product-hub/issues/3436 -->

You can now set a business ID when starting a process instance directly from Camunda Hub or Desktop Modeler. The business ID field is available in the start process instance dialog alongside variables.

<p class="link-arrow">[Business ID](/components/concepts/process-instance-creation.md#business-id)</p>

### Support for configurable headers for execution listeners

<!-- https://github.com/camunda/product-hub/issues/3450 -->

Execution listeners now support configurable headers, aligned with service task job headers.

- In BPMN, execution listeners can define `<zeebe:taskHeaders>`. The headers are passed to the listener’s job worker alongside any base-element headers, with listener headers overriding on key conflicts.
- In Modeler, you can configure execution listener headers visually (name/value pairs) without editing BPMN XML.
- Listener workers can consume these headers as metadata and configuration parameters using the same patterns as service task job workers.

### Support for start forms in Desktop Modeler

<!-- https://github.com/camunda/product-hub/issues/2406 -->

Desktop Modeler now supports defining form references on [none start events](/components/modeler/bpmn/none-events/none-events.md) in Camunda 8 BPMN models, matching the existing Camunda Hub capability.

You can configure start forms directly in Desktop Modeler's properties panel using:

- Camunda Form (linked): Reference a deployed Camunda Form by ID.
- Camunda Form (embedded): Embed form JSON in the BPMN diagram (deprecated).

Start forms can now be defined and edited in both modelers, ensuring a seamless experience when working with diagrams across Camunda Hub and Desktop Modeler.

### Task testing supports call activities

<!-- https://github.com/camunda/product-hub/issues/3486 -->

Task testing now supports call activities in both Desktop Modeler and Camunda Hub. Testing a call activity starts the deployed called process, shows its progress in the execution log with a link to open it in Operate, and reports incidents raised inside it.

<p class="link-arrow">[Task testing](/components/modeler/element-validation.md)</p>

### Test process segments in test mode

<!-- https://github.com/camunda/product-hub/issues/2896 -->

When testing your process within test mode in Camunda Hub, you can now capture and rerun targeted sections of a process as low-code integration tests:

- Run segment tests individually or in batches to validate process changes faster.
- Test BPMN elements like connectors, DMN, forms, and LLM tasks without a full end-to-end run.
- Reuse saved segment tests during iterative model changes to catch regressions earlier.

<p class="link-arrow">[Test your process](/components/hub/workspace/modeler/validation/test-your-process.md)</p>

### Variables panel improvements

<!-- https://github.com/camunda/product-hub/issues/3474, https://github.com/camunda/camunda-modeler/issues/5934, https://github.com/camunda/camunda-modeler/issues/5938, https://github.com/camunda/camunda-modeler/issues/5926, https://github.com/camunda/camunda-modeler/issues/5928 -->

When you hover over "written in X elements" or an element ID in the variables panel, the diagram now highlights the corresponding element or elements so you can quickly see where a variable is used.

FEEL expressions in the variable outline now use the same syntax highlighting as the FEEL editor, with more granular tokens that distinguish function names from arguments and operators from literals, making complex expressions easier to read.

When no element is selected on the canvas, the variables panel now highlights the process (root) scope, matching how it highlights the scope of a selected element. Variable value previews also no longer repeat the opening brackets of nested objects and arrays, so previews are easier to scan.

<p class="link-arrow">[Inspect variables](/components/modeler/data-handling.md#inspecting-variables)</p>

## Optimize

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span></div>

### Client bearer tokens are now classified for permission checks

<!-- https://github.com/camunda/product-hub/issues/3607 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

Optimize now classifies each bearer token as belonging to a user or a machine-to-machine (M2M) client, using `camunda.security.authentication.oidc.username-claim` and `client-id-claim`, and enforces your configured Optimize permission only on tokens it classifies as a user's. A token Optimize can't classify is treated as belonging to a user, and checked against your configured Optimize permission.

<p class="link-arrow">[Optimize authentication in Self-Managed](/self-managed/concepts/authentication/authentication-to-optimize.md#configure-oidc-for-optimize)</p>

### Delete a process definition's data via API

<!-- https://github.com/camunda/product-hub/issues/3716 -->

Optimize now exposes a public API endpoint to delete all analytics data for a given process definition, so you can remove data for retired processes or respond to data removal requests without manually touching Elasticsearch or OpenSearch. The deletion runs asynchronously: the API accepts and queues the request, then processes it in the background.

<p class="link-arrow">[Delete process definition data](/apis-tools/optimize-api/delete-process-definition-data.md)</p>

### Object variables no longer flattened by default in Self-Managed

<!-- https://github.com/camunda/product-hub/issues/3785 -->

Starting in 8.10, Optimize no longer flattens object variables by default in Self-Managed deployments.

Object variables are not flattened into per-property fields, and their raw values are no longer stored. This significantly reduces Optimize storage and CPU usage and aligns Self-Managed with the default Camunda 8 SaaS behavior.

- If you rely on object variable properties in reports, filters, or Raw Data Reports, you can opt in by setting `zeebe.includeObjectVariableValue: true` (env `CAMUNDA_OPTIMIZE_ZEEBE_INCLUDE_OBJECT_VARIABLE=true`).

- If the setting is not explicitly configured, Optimize logs a `WARN` on startup stating that object variables will not be flattened, and details the opt-in setting.

- SaaS deployments are unaffected as this behavior is already disabled.

**Recovery:** The Optimize importer is idempotent. As long as the object variables still exist in the `zeebe-record-variable\*` indices (within your Zeebe retention window), you can enable the flag and reset the importer to reimport/flatten historical variables.

<p class="link-arrow">[Object variables configuration](/self-managed/components/optimize/configuration/object-variables.md)</p>

### Optimize data filters

<!-- https://github.com/camunda/product-hub/issues/3679 -->

You can now configure Optimize data filters directly in cluster settings, without editing Helm values or configuration files.

The **Data filters** section in cluster settings lets you:

- Enable or disable Optimize export filtering per cluster.
- Include or exclude process definitions by exact `bpmnProcessId`.
- Include or exclude variable names by prefix — for example, `business_` includes all variables whose names start with `business_`.
- Exclusion takes precedence over inclusion when both are configured.

New SaaS clusters include a default `business_` variable include filter, which limits Optimize to variables starting with `business_` to reduce Elasticsearch storage and shard usage. Existing clusters show data filters disabled with a one-click opt-in — no automatic migration occurs.

Saving filter changes triggers a rolling restart of the Orchestration Cluster; the cluster is briefly unavailable while it restarts.

:::warning
Filtered records are permanently excluded from Optimize and cannot be recovered even if you relax the filters later.
:::

<p class="link-arrow">[Configure Optimize data filters](/components/saas/clusters/settings.md#data-filters)</p>

### Optimize disabled by default on new trial clusters

<!-- https://github.com/camunda/product-hub/issues/3700 -->

On new trial clusters in Camunda 8 SaaS, Optimize is now disabled by default. When Optimize is disabled, the overview shows a muted tile with an **Enable Optimize** prompt so it stays discoverable.

Upgrading from a trial to a paid plan automatically enables Optimize, with no manual action required.

### Scope-aware variable export configuration for Optimize

<!-- https://github.com/camunda/product-hub/issues/3435 -->

You can now configure variable export behavior by scope:

- You can enable or disable root (process instance) variables and local variables independently.
- You can exclude all local variables by default, while still allowing specific local variables by name pattern.
- Configuration integrates with the existing variable filtering mechanism, using consistent syntax and semantics.

Terminology aligns with Camunda 8 docs:

- **Root scope/process instance scope**: Variables visible across the process.
- **Local variables**: Variables defined in child scopes only.

With this, you can configure setups such as:

- Export only root variables for all processes.
- Export a curated subset of local variables (for example, `taskContextDisplayName` or specific local audit variables) without exposing all locals.

## Orchestration Cluster

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span><span class="badge badge--medium" title="This feature affects Operate">Operate</span><span class="badge badge--medium" title="This feature affects Tasklist">Tasklist</span><span class="badge badge--medium" title="This feature affects Zeebe">Zeebe</span></div>

### Bespoke cluster generations for SaaS

<!-- https://github.com/camunda/product-hub/issues/3704 -->

Organizations can now access exclusive Camunda 8 generation versions tailored specifically for their organization, available for both new cluster creation and upgrades. These generations are not visible to other organizations.

### Bring your own identity provider per cluster in SaaS

<!-- https://github.com/camunda/product-hub/issues/3190 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

You can now connect your own identity provider to individual clusters in Camunda SaaS. Each Orchestration Cluster authenticates users through its own OIDC connection instead of Camunda's built-in organization identity provider, so you can enforce your own security and compliance policies.

- Configure the OIDC connection per cluster, including standard OIDC parameters and custom claims mapping with mapping rules.
- Migrate from the built-in provider with minimal disruption to existing user authentication.

Web Modeler and Console continue to use Camunda's built-in identity provider. Only Orchestration Clusters use your identity provider directly.

<!-- TODO: Add a link-arrow to the connect-external-identity-provider.md page (the open PR adds it under /components/hub/organization/manage-clusters/, which moved to /components/saas/clusters/) once https://github.com/camunda/camunda-docs/pull/10199 is merged. -->

### Business ID in message correlation

<!-- https://github.com/camunda/product-hub/issues/3436 -->

You can now include a business ID when publishing or correlating a message. Business ID acts as an additional filter alongside the message name and correlation key.

Supported combinations for start events: message name alone; name + business ID; name + correlation key; name + correlation key + business ID. For non-start events, business ID is usable alongside name + correlation key. When both a correlation key and business ID are provided, both fields must match the corresponding values stored on the subscription.

If business ID uniqueness is enabled, a blocked message-start waits in the buffer until the active instance releases the business ID or the TTL expires — it is not dropped immediately.

<p class="link-arrow">[Business ID in message correlation](/components/concepts/messages.md#business-id-in-message-correlation)</p>

### Business ID propagation in call activities

<!-- https://github.com/camunda/product-hub/issues/3436 -->

Call activities now support configuring the business ID assigned to the child process instance. Child instances inherit the parent's business ID by default (unchanged from 8.9). You can override this per call activity with a literal value or FEEL expression. The FEEL context variable `camunda.processInstance.businessId` provides access to the parent's ID within the expression.

The resolved value is set once at child creation and is immutable.

<p class="link-arrow">[Business ID propagation](/components/modeler/bpmn/call-activities/call-activities.md#business-id-propagation)</p>

### Cancel execution listener

<!-- https://github.com/camunda/product-hub/issues/2768 -->

Execution listeners now support a `cancel` event type on the process element. Cancel listeners run when a process instance is terminated — useful for cleanup, audit logging, or notifying external systems.

<p class="link-arrow">[`cancel` listeners](/components/concepts/execution-listeners.md#cancel-listeners)</p>

### Centralized Secret Resolution via Zeebe

<!-- https://github.com/camunda/product-hub/issues/3040 -->

Centralized secret resolution through Zeebe is introduced in 8.10.

Processes can reference credentials from customer-managed secret stores without persisting secret values in Camunda.

- Reference secrets as `camunda.secrets.NAME` in input mappings, expressions, and output mappings. The legacy `{{secrets.NAME}}` syntax continues to work.
- Secrets are resolved automatically for activated jobs and can also be requested through the Gateway APIs `/v2/secrets/resolve` and `/v2/secrets/list`.
- Resolved values are not written to engine state, exports, backups, Operate, Tasklist, or application logs.
- Self-Managed deployments support AWS Secrets Manager and GCP Secret Manager with workload identity authentication. A file-based provider is available for development and testing.
- SaaS requires no configuration and uses Camunda’s managed secret backend.
- Camunda 8 Run uses the file-based provider: create one file per secret (filename = secret name, contents = value), and set `camunda.secrets.stores.file.default.path` to that directory in the Camunda 8 Run application configuration.

**Migration:** Existing processes continue to work without changes. For new processes, use `camunda.secrets.NAME`. To migrate hardcoded or connector-specific credentials, store the value in a supported secret store and replace it with a centralized secret reference.

**Limitations:**
This feature does not yet include HashiCorp Vault or Azure Key Vault support, secret access audit logging, per-process secret restrictions, or centralized resolution for Hybrid Connector Runtimes. Cache entries expire after the configured TTL, which is 20 seconds by default.

<p class="link-arrow">[Secret resolution](/components/concepts/secret-resolution.md)</p>

### Cluster variable metadata

<!-- https://github.com/camunda/camunda/issues/54797 -->

You can now add metadata to cluster variables as a map of string keys to scalar values (strings or numbers). Camunda stores the metadata alongside the variable but keeps it separate from its value.

Use metadata to discover and filter variables by semantic attributes without inspecting their values. The search endpoint supports metadata filters with equality, numeric range, existence, `in`, and `like` operators for each key. Metadata is not exposed as part of the FEEL-accessible runtime value.

<p class="link-arrow">[Cluster variable metadata](/components/modeler/feel/cluster-variable/metadata.md)</p>

### Cluster version selection for SaaS

<!-- https://github.com/camunda/product-hub/issues/3582 -->

You can now create new SaaS clusters on specific supported Camunda 8 minor and patch versions, including:

- The latest recommended versions (latest patch of each active minor)
- Other still-supported versions that you already run on existing clusters in the same organization.

### Cross-region cold recovery for SaaS

<!-- https://github.com/camunda/product-hub/issues/3243 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Console">Console</span></div>

If a primary region fails, you can now recover your SaaS Orchestration Cluster in a secondary region from replicated backups, without depending on a support request. Cross-region cold recovery creates a new Orchestration Cluster in the secondary region and restores the backup you select.

- Enable dual-region backup when you create the cluster, and select the backup location in Console.
- Start failover in Console or through the API, and select the backup to restore from.
- Cold recovery is available for AWS and GCP clusters in region pairs marked **Cold recovery supported**, including AWS clusters that use Bring Your Own Key (BYOK).
- Use only the recovered cluster after failover. Don't run the original cluster at the same time, to avoid conflicting writes.

The data you can lose depends on the backup you select and your backup interval, because the recovered cluster contains only the data up to that backup.

<p class="link-arrow">[Cross-region cold recovery](/components/saas/cross-region-cold-recovery.md)</p>

### Dark and light mode persists across Admin, Operate, and Tasklist

<!-- https://github.com/camunda/product-hub/issues/3447 -->

Dark mode and light mode preferences now persist across Admin, Operate, and Tasklist. Set your preference once and it applies across all Orchestration Cluster applications.

### Default RocksDB memory allocation strategy changed to `FRACTION`

The default RocksDB memory allocation strategy changes from `PARTITION` to `FRACTION`. RocksDB memory is now allocated as a fraction of total available memory (default `0.1`, or 10%) instead of scaling with the number of partitions per broker. This may result in a different amount of memory being allocated to RocksDB.

To keep the previous behavior, explicitly set the strategy to `PARTITION`. See the [release announcement](/reference/announcements-release-notes/8100/8100-announcements.md#rocksdb-memory-allocation-strategy) for more details.

<p class="link-arrow">[Zeebe memory allocation](/components/best-practices/architecture/sizing-self-managed.md#memory)</p>

### Docker images

<!-- https://github.com/camunda/camunda/issues/50159 -->

Camunda no longer produces the following Docker images in Camunda 8.10 and later, or in Camunda 8.9 from patch release 8.9.12:

- [camunda/zeebe](https://hub.docker.com/r/camunda/zeebe)
- [camunda/operate](https://hub.docker.com/r/camunda/operate)
- [camunda/tasklist](https://hub.docker.com/r/camunda/tasklist)

Use the unified [camunda/camunda](https://hub.docker.com/r/camunda/camunda) Docker image instead.

### Edit roles and tenants in Admin

<!-- https://github.com/camunda/product-hub/issues/3469, https://github.com/camunda/product-hub/issues/3470 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Admin">Admin</span></div>

You can now edit the name and description of a role or tenant directly in Admin, without deleting and re-creating it. Existing assignments stay in place.

- Default roles and the `<default>` tenant are system entities and cannot be edited.
- Role and tenant IDs cannot be changed after creation.

<ul>
  <li><span class="link-arrow">[Update a role](/components/admin/role.md#update-a-role)</span></li>
  <li><span class="link-arrow">[Update a tenant](/components/admin/tenant.md#update-a-tenant)</span></li>
</ul>

### Job and process prioritization

<!-- https://github.com/camunda/product-hub/issues/3573 -->

Camunda 8.10 introduces job and process instance prioritization for pull-based job activation. This covers the gRPC `ActivateJobs` call and the REST job activation endpoint, including long polling.

- Set a priority on a process with `zeebe:jobPriorityDefinition` to apply it to every job its instances create, and override it on supported tasks. Priorities are integers (for example, 0–99), and higher values are activated first.
- Use a FEEL expression to give each process instance its own priority, for example from a variable set when the instance starts.
- Priority ordering is automatic. Job workers don't need any flag or configuration.
- Update the priority of existing jobs, one at a time or in a batch, without redeploying the process.
- Job streaming (gRPC `StreamActivatedJobs`) ignores priority. If you pull and stream the same job type, you lose the benefit of priority for that type.

<p class="link-arrow">[Job prioritization](/components/concepts/job-workers.md#job-prioritization)</p>

### Late Business ID assignment

<!-- https://github.com/camunda/product-hub/issues/3436 -->

You can now assign a business ID to a running process instance that has none, using the `POST /process-instances/{processInstanceKey}/business-id-assignment` REST endpoint, the `AssignProcessInstanceBusinessId` gRPC command, or by including `businessId` in a job completion request. The assignment is single and irreversible, and only available while business ID uniqueness enforcement is disabled.

<p class="link-arrow">[Late Business ID assignment](/components/concepts/process-instance-creation.md#late-business-id-assignment)</p>

### Multi-instance activity execution listeners

<!-- https://github.com/camunda/product-hub/issues/3458 -->

Execution listeners can now be configured on the enclosing body of multi-instance activities. `beforeAll` listeners run once per multi-instance body activation, before the `inputCollection` is evaluated and inner instances are created, making listener-produced variables available to the body's `inputCollection` expression.

- Replicate Camunda 7 multi-instance and execution listener patterns without redesigning your process.
- Dynamically calculate collections using custom logic or external data before instance creation.

<p class="link-arrow">[`beforeAll` listeners](/components/concepts/execution-listeners.md#beforeall-listeners)</p>

### Multi-tenancy support in SaaS

<!-- https://github.com/camunda/product-hub/issues/3244 -->

Camunda 8 SaaS now officially supports multi-tenancy via tenant identifiers, bringing the same logical tenant isolation model available in Self-Managed to SaaS clusters.

:::note
Multi-tenancy is available on SaaS clusters running generation **8.8 and later** — including existing 8.8 and 8.9 clusters. You do not need to upgrade to 8.10 to use this feature.
:::

- Owners and Admins can create, update, and delete tenants in Camunda Hub, and assign users, groups, and client credentials to them.
- Camunda Hub and Desktop Modeler support tenant-scoped deployments to multi-tenant clusters by specifying a tenant ID.
- Tenant usage is reflected in Camunda Hub reporting so org owners can monitor tenant consumption across a cluster.

Multi-tenancy is enabled at the cluster level. Process definitions, instances, and decisions are scoped to the tenant they were deployed to, keeping data isolated across teams and applications sharing a single cluster.

<p class="link-arrow">[Multi-tenancy](/components/concepts/multi-tenancy.md)</p>

### New AWS US West region

<!-- https://github.com/camunda/product-hub/issues/3274, https://github.com/camunda/product-hub/issues/3649 -->

With the new Camunda 8 SaaS **AWS US West (us-west-2)** region in North America, you can deploy orchestration workloads with full US data residency and improved regional stability.

<p className="link-arrow">[Supported AWS regions](/components/saas/regions.md#amazon-web-services-aws-regions)</p>

### New GCP Montréal region

<!-- https://github.com/camunda/product-hub/issues/3744 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Console">Console</span></div>

Camunda 8 SaaS now supports the Google Cloud Platform (GCP) Montréal, North America (`northamerica-northeast1`) region. Together with the existing Toronto region, you can now run process orchestration with your data hosted in Canada. To use it, select the Montréal region when you create a cluster in Console.

<p class="link-arrow">[Supported GCP regions](/components/saas/regions.md#google-cloud-platform-gcp-regions)</p>

### OIDC Diagnostic Logging

<!-- https://github.com/camunda/product-hub/issues/3758 -->

OIDC authentication failures now surface actionable diagnostics in application logs.

- Enable `camunda.security.authentication.oidc.diagnostics.enabled` to log the redirect URI Camunda expects against the one your identity provider returned, and to flag a callback that arrives without a valid session, the two most common causes of a login redirect loop.
- If you use Microsoft Entra as your identity provider, an app registration issuing v1 tokens now fails authentication with an explicit error naming the fix (`api.requestedAccessTokenVersion = 2`) instead of looping silently.

### Operate batch delete completed process and decision instances

<!-- https://github.com/camunda/product-hub/issues/3597 -->

Operate now supports deleting completed process instances and evaluated decision instances as a batch operation. When selecting finished instances from the list, you can use the new **Delete** batch action in the toolbar to remove multiple instances at once. A confirmation modal prevents accidental mass deletion.

### Operate Business ID visibility and filtering

<!-- https://github.com/camunda/product-hub/issues/3436 -->

Business ID is now a first-class searchable attribute across Operate and the Orchestration Cluster API. Operations engineers can search and filter process instances, decision instances and user tasks by Business ID, enabling fast identification and investigation of business cases.

- Business ID is visible in Operate process instance lists, decision instance lists, details views, and filters.
- Advanced filtering supports exact match, not-equal, exists, and wildcard searches.
- Business ID participates in message correlation as an additional constraint alongside the existing correlation key.
- Business ID is visible in Tasklist task views for task workers to identify the associated business case.

#### Business ID filtering

Operate now exposes business ID as a filter field for process instances. You can filter using **Equals**, **Contains** (with `*` and `?` wildcards), and **Is one of** — or use the full operator set (`$eq`, `$neq`, `$exists`, `$like`, `$in`, `$notIn`) via the API.

<p class="link-arrow">[Business ID filtering](/components/concepts/process-instance-creation.md#searching-and-filtering-by-business-id)</p>

#### Visibility for decision instances

Business ID is now visible in Operate for decision instances, in both the decision instance list and the decision instance details view. Filter decision instances by business ID using **Equals**, **Contains**, and **Is one of** in the filter UI, or the full operator set (`$eq`, `$neq`, `$exists`, `$like`, `$in`, `$notIn`) via the API.

<p class="link-arrow">[Business ID for decision instances](/components/operate/userguide/basic-operate-navigation.md#business-id-for-decision-instances)</p>

#### Visibility for process instances

Business ID is now visible in Operate for process instances. The `businessId` field appears in the process instance list and the process instance details view.

<p class="link-arrow">[Business ID for process instances](/components/concepts/process-instance-creation.md#business-id)</p>

#### Visibility for reference Documents

<!-- https://github.com/camunda/product-hub/issues/3465 -->

View documents attached to process instances directly in the Operate process instance detail view.

Documents display metadata (name, type, size, creation date) and support in-product preview for formats such as PDF, JSON, plain text, PNG, and JPG. Operators can now inspect agent memory, large payloads, connector attachments, and IDP source documents without leaving Operate or making API calls.

### Operate JSON display improvements

<!-- https://github.com/camunda/product-hub/issues/3464 -->

The JSON display functionality in Operate for SaaS is improved. You can now:

- Open JSON variables in a dedicated JSON viewer directly from the variables panel, without entering editing mode.
- View JSON values with consistent, easier to understand formatting.
- Copy full JSON variable values to the clipboard.
- Use the improved in-line variables display.

These improvements help you navigate more complex data during operations and troubleshooting.

### Operate multi-variable filtering

<!-- https://github.com/camunda/product-hub/issues/3459 -->

In Operate, you can now combine multiple variable filters with `AND` logic to find exactly the process instances you need.

Filter by variable name, value, and comparison operators, such as `equals`, `contains`, `greater than`, and `less than`, including nested JSON paths.

<p class="link-arrow">[Multi-variable filters](/components/operate/userguide/filter-process-instances.md#multi-variable-filters)</p>

### Operate wait state visibility

<!-- https://github.com/camunda/camunda/issues/45040, https://github.com/camunda/product-hub/issues/3455 -->

Operate now shows what an active process instance is waiting for.

- When you inspect an active element, you can see the wait state and its details, for example, a timer's due date, a receive task's message name and correlation key, a signal name, a condition expression, or a job's type and state.
- Wait state tracking is enabled by default and writes records to secondary storage. In Camunda 8 Self-Managed, you can [disable it](/self-managed/concepts/wait-states/configure.md) if you do not want to track this data.

<p class="link-arrow">[Wait states](/components/wait-states/overview.md)</p>

### Opt-in analytics exporter

<!-- https://github.com/camunda/product-hub/issues/3247 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Camunda 8.10 adds an opt-in analytics exporter for Self-Managed clusters. It is disabled by default, so you decide whether to enable it. When enabled, it shares product usage data with Camunda to help us prioritize improvements.

<!-- TODO: Add a link-arrow to the analytics exporter docs page (/self-managed/components/orchestration-cluster/zeebe/exporters/analytics-exporter.md) once https://github.com/camunda/camunda-docs/pull/9697 is merged. -->

### Physical tenants: strong tenant isolation in one Orchestration Cluster

<!-- https://github.com/camunda/product-hub/issues/3430, https://github.com/camunda/product-hub/issues/3639, https://github.com/camunda/product-hub/issues/3600 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Self-Managed Orchestration Clusters can now host multiple physical tenants. Each one is an isolated execution unit with its own Raft partitions, secondary storage (separate RDBMS schema, Elasticsearch/OpenSearch cluster, or prefixed indices), document store, exporters, and identity provider. Teams and business units get strong isolation without running a separate cluster for each.

- **Operations:** Back up and restore each tenant on its own, manage its partitions, exporters, and scaling separately, and monitor it with its own metrics and logs.
- **APIs and clients:** Clients pick a tenant through `/physical-tenants/{physicalTenantId}/v2/...` on REST or the `Camunda-Physical-Tenant` header on gRPC. `CamundaClient` supports tenant selection, and a single Java/Spring client or Connectors runtime can serve multiple tenants.
- **Web apps:** Operate, Tasklist, and Admin are available per tenant at `<baseurl>/physical-tenants/<physicalTenantId>/<webapp>` and show only the selected tenant's data.
- **Identity:** Each tenant enforces its own roles, mapping rules, and permissions, so a user can have different roles on different tenants. You define identity providers at the cluster level, and each tenant chooses which ones it accepts. Cluster-wide operations (topology, backups, restore) are protected by a claim-based cluster admin role.

Every cluster has a default physical tenant, so existing setups run unchanged. `tenantId`-based logical tenants still work inside each physical tenant. Physical tenants are defined in configuration and applied with a rolling restart. Upgrades apply to the whole cluster, and queries cannot span tenants. Data cannot be moved from a logical tenant into a separate physical tenant. Tenants can share brokers, and quotas between tenants are not included. SaaS is not supported yet.

<p class="link-arrow">[Physical Tenant isolation model](/self-managed/concepts/physical-tenants/index.md)</p>

### Process instance suspension and resumption

<!-- https://github.com/camunda/product-hub/issues/3526 -->

You can now suspend and resume a running process instance without canceling it. Suspending halts execution at its current point: no jobs activate or complete, no events correlate, and no timers fire. Resuming picks up from exactly where execution stopped, with no loss of progress or data.

- Suspend or resume a single instance, or a batch of instances, from Operate or the REST API.
- You can still read and update variables on a suspended instance, so you can fix data before resuming.
- Timers that come due during a suspension fire immediately on resume. Messages and signals are not correlated to a suspended instance.

<p class="link-arrow">[Suspend and resume a process instance](/components/operate/userguide/suspend-resume-process-instance.md)</p>

### Rebalance API for coordinated leadership transfer

<!-- https://github.com/camunda/product-hub/issues/3630 -->

Coordinated leadership transfer for Orchestration Clusters is introduced in 8.10.

The existing rebalance endpoint asks every leader to step down at once and returns immediately, without guarantee that the intended broker wins the resulting election. The new rebalance API transfers leadership deterministically, ensuring transfer in most cases in a way that is both minimally disruptive and observable.

| Feature                     | Description                                                                                                                                                                                                                                                                                                                                                             |
| :-------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coordinated rebalancing API | `POST /cluster/v2/rebalance` starts a rebalance, `GET /cluster/v2/rebalance` reports the cluster's balance state and the progress of each partition, and `DELETE /cluster/v2/rebalance` stops a running rebalance once the transfer in flight has finished. The endpoint requires cluster-admin credentials.                                                            |
| Deterministic transfers     | Leadership is handed directly to the partition's highest-priority replica instead of being left to an open election, so a rebalance reaches the intended leader layout.                                                                                                                                                                                                 |
| Minimal disruptions         | Transfers are sequenced one partition at a time across the cluster, so at most one partition is affected at any moment, rather than every partition becoming leaderless simultaneously.                                                                                                                                                                                 |
| Configurable                | The replication lag a desired leader is allowed to have, how long a partition may wait for that leader to catch up, and how long to wait for a leaderless partition can all be set as cluster defaults and overridden per request. When the desired leader cannot take over in time, the partition resumes under its current leader.                                    |
| Observable                  | `POST /cluster/v2/rebalance?dryRun=true` returns the plan a rebalance would carry out, without pausing any partition or moving any leadership. Each partition reports how its transfer ended or why it was skipped (already led by the desired leader, replication lag too high, replication timed out, and so on), so an incomplete rebalance can be diagnosed easily. |

:::important

- The previous /actuator/rebalance endpoint continues to work unchanged, and is superseded by the new API.
- There are some cases where rebalancing is still not guaranteed, notably where the desired leader is simply not available or becomes unavailable during the operation. Such cases require manual retries once the desired leader of a given partition is back online.

:::

### Region-aware partition placement

<!-- https://github.com/camunda/product-hub/issues/3618 -->

Camunda 8.10 introduces region awareness to the Orchestration Cluster. Operators declare which region each broker belongs to using a topology label, and the engine uses those declarations to distribute partition replicas across regions, ensuring no single region holds a quorum for any partition.

Leader election priorities respect region boundaries, preferring region-local leaders under normal conditions and adjusting automatically when a region becomes unavailable. The same mechanism extends to availability zone or datacenter isolation using the same configuration.

<p class="link-arrow">[Orchestration Cluster configuration properties](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md)</p>

### Restore API for Orchestration Cluster backups

<!-- https://github.com/camunda/product-hub/issues/2302 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

You can now restore an Orchestration Cluster from a backup through the Restore API, without restarting the brokers or running the restore application on each broker. The Restore API works with Elasticsearch, OpenSearch, and relational database secondary storage. While a restore runs, the cluster is in recovery mode and processes no work.

- Switch the cluster into recovery mode and trigger the restore with two non-blocking requests. Each returns a `changeId` that you use to track progress, so you can script and rehearse disaster recovery.
- Restore from selected backups, and validate a request first with `dryRun=true`, which returns the planned operations without changing the cluster.
- In a cluster with physical tenants, restore your own tenant with `/v2/restore`, or restore one or all tenants with `/cluster/v2/restore` as a cluster admin.

<p class="link-arrow">[Backup and restore](/self-managed/operational-guides/backup-restore/backup-and-restore.md)</p>

### S3-compatible object stores for Document Handling

<!-- https://github.com/camunda/product-hub/issues/3507 -->

Document Handling now supports any S3-compatible object store such as MinIO, Cloudian, or Garage alongside Amazon S3, Google Cloud Storage, and Azure Blob Storage.

- Configure an S3-compatible backend by pointing the existing AWS S3 document store to your custom provider endpoint.
- No migration is required for existing AWS S3 deployments.

<p class="link-arrow">[Document handling configuration](/self-managed/concepts/document-handling/configuration/index.md)</p>

### Secure connectivity with AWS inbound PrivateLink for Camunda 8.7

<!-- https://github.com/camunda/product-hub/issues/3651 -->

Camunda 8.7 SaaS on AWS now supports inbound AWS PrivateLink with cluster authentication. Follow the Secure connectivity guide to configure your VPC endpoint.

<p class="link-arrow">[Secure connectivity (AWS PrivateLink)](/components/saas/secure-connectivity/index.md)</p>

### Select a DMN version with a FEEL expression

<!-- https://github.com/camunda/product-hub/issues/3501 -->

You can now call a dynamically calculated version of a DMN decision from a BPMN business rule task by specifying the version with a FEEL expression.

<p class="link-arrow">[Business rule tasks](/components/modeler/bpmn/business-rule-tasks/business-rule-tasks.md#defining-a-task)</p>

### Select a target version when upgrading a cluster

<!-- https://github.com/camunda/product-hub/issues/3741 -->

When you upgrade an Orchestration Cluster that has more than one valid upgrade target, Camunda Hub now shows a version selection step in the upgrade wizard. Each option displays the generation name and the Zeebe patch version.

The recommended version (the longest upgrade path) is pre-selected and labeled **latest**, and you can choose a different option before proceeding. Clusters with only one upgrade target keep the existing flow.

### Self-service restore for SaaS orchestration clusters from backups

<!-- https://github.com/camunda/product-hub/issues/2135 -->

Organization admins can now restore a SaaS orchestration cluster directly from a completed backup in Hub and via the Administration API.

- Reduced time to recovery for operational incidents.
- Operational control without opening a support ticket for standard same-cluster restores.
- Clear restore status visibility during execution.

During a restore, the cluster is unavailable until it completes.

<p class="link-arrow">[Restore a cluster from backup](/components/saas/how-to-restore.md)</p>

### Startup no longer depends on a reachable identity provider

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda 8 Run">Camunda 8 Run</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

The Orchestration Cluster contacts an OIDC provider at the first request that needs it, and not at startup. A provider that is still starting, or that is down, no longer stops the cluster from starting.

- Only the requests that need the unreachable provider fail, such as browser login requests and token-validation requests for that provider. All other requests succeed.
- A session that the cluster authenticated before the outage keeps its access token until the token expires. The refresh that follows fails, and the session ends.
- Each new request tries again. The traffic recovers when the provider answers, and you do not need a restart. The cluster holds no queue of failed requests, and it makes no attempt in the background.
- A failed request writes a warning that names the step that failed and the provider with its issuer, at most once each minute for each combination of step and provider. The warning follows the traffic, and it is not a health check of the provider.

<p class="link-arrow">[Requests fail when an identity provider is unreachable](/self-managed/components/orchestration-cluster/admin/debugging-authentication.md#requests-fail-when-an-identity-provider-is-unreachable)</p>

### Startup warns about an incorrect OIDC configuration

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda 8 Run">Camunda 8 Run</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

The Orchestration Cluster checks its OIDC configuration at startup, without contacting the provider, and writes a warning for each problem it finds. The cluster still starts.

- The checks cover the client ID, the set of endpoints, the scope, and the shape of the redirect URI.
- A redirect URI with no callback path, or with a path that has no leading slash, falls back to `{baseUrl}/sso-callback`. Any other unusable value stays as configured, and the login fails later.
- The warnings come from the loggers `io.camunda.security.spring.oidc.ScopedClientRegistrationFactory` and `io.camunda.security.spring.oidc.OidcRedirectionEndpoint`.

<p class="link-arrow">[Redirect URI](/self-managed/components/orchestration-cluster/admin/connect-external-identity-provider.md#redirect-uri)</p>

### Tasklist Business ID

<!-- https://github.com/camunda/product-hub/issues/3436 -->

Business ID is now visible in Tasklist, in both the task list and task detail views. Filter tasks by business ID using **Equals**, **Contains**, and **Is one of** in the filter dialog, or the `$neq`/`$exists`/`$notIn` operators via the API.

<p class="link-arrow">[Business ID filter](/components/tasklist/userguide/using-filters.md#business-id-filter)</p>

### Unified authentication for the Orchestration Cluster and Optimize

<!-- https://github.com/camunda/product-hub/issues/3607 -->

Optimize can now be configured with the same `camunda.security.authentication.*` settings already used by the Orchestration Cluster, so you configure authentication once, in one place. Nothing changes for the Orchestration Cluster, which already used these settings in 8.9.

Optimize continues to accept its 8.9 authentication settings in 8.10, translating the recognized properties to their new equivalents at startup, but those 8.9 properties are deprecated and will be removed in a future release. Confirm your `camunda.security.authentication.oidc.issuer-uri` and `.audiences` settings match your IdP before upgrading Optimize.

User, group, role, tenant, and permission management for Optimize is unchanged in this release, and is still handled by Management Identity.

<p class="link-arrow">[Optimize authentication in Self-Managed](/self-managed/concepts/authentication/authentication-to-optimize.md)</p>

### Unified configuration property changes

Camunda 8.10 completes the unified configuration of the Orchestration Cluster that began in 8.8.

- The 8.10 property changes are documented in [Property changes in Camunda 8.10](/versioned_docs/version-8.10/self-managed/components/orchestration-cluster/core-settings/configuration/configuration-mapping.md), including new properties, removed properties, and changed defaults.
- You can search, sort, and filter the table to show breaking changes, direct mappings, and new properties.
- For more information on each property (including default values), see the [property reference](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md).

<p class="link-arrow">[Property changes in Camunda 8.10](/versioned_docs/version-8.10/self-managed/components/orchestration-cluster/core-settings/configuration/configuration-mapping.md)</p>

### Unified frontend application for Admin, Operate, and Tasklist

<!-- https://github.com/camunda/product-hub/issues/3456 -->

Operate, Tasklist, and Admin are now accessed from a single frontend application with shared navigation, consistent design patterns, and unified deployment. Your user preferences, such as dark or light mode, are applied across all views.

<p class="link-arrow">[Operate overview](/components/operate/operate-introduction.md)</p>

### Upgrade readiness APIs

<!-- https://github.com/camunda/product-hub/issues/3067 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Self-Managed Orchestration Clusters now provide upgrade readiness APIs that report whether a cluster has finished the migrations and exports it needs before you upgrade to the next minor version.

Use them to avoid back-to-back minor upgrades that can put your secondary storage data at risk.

<p class="link-arrow">[Upgrade Readiness API](/self-managed/components/orchestration-cluster/zeebe/operations/management-api.md#upgrade-readiness-api)</p>

### Usage & billing metrics for 2025 enterprise license model

<!-- https://github.com/camunda/product-hub/issues/3571 -->

Camunda Hub and Accounts now support the 2025 enterprise license model.

- A new `licensing_model` attribute on `OrganizationMetaData` identifies if an enterprise organization is using the **2025** or **legacy** license model. If unset, it is treated as **legacy**.
- If you are an organization with `licensing_model = 2025`, your Usage and Billing views only show **Process Instance (PI)** metrics. **Decision Instance (DI)** and **Unique Task User (TU)** information is no longer shown. Legacy organizations continue to see the existing metric set.
- For enterprise (`salesplantype = enterprise`) organizations, the licensing model is shown in the organization details. Admins can edit this by selecting either **legacy** or **2025** via a modal action.
- The enterprise onboarding wizard now includes a license selection step (defaults to **2025**). The `ExternalOnboardingRouter` accepts an optional licensing model parameter (defaulting to **2025** if not provided).

## ProcessOS

<div class="release"><span class="badge badge--medium" title="This feature affects ProcessOS">ProcessOS</span><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--medium" title="This feature is in early access">Early access</span></div>

### ProcessOS Harness

Discover your existing processes, re-engineer them against defined outcomes, and generate executable Camunda solutions, with a governed process that keeps AI-generated work auditable.

<p class="link-arrow">[ProcessOS Harness](/components/process-os-harness/overview.md)</p>

## Reference architectures

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Deployment references">Deployment references</span></div>

### Amazon ECS reference architecture

<!-- https://github.com/camunda/product-hub/issues/3432 -->

A new reference architecture details how you can run the full Camunda 8 stack on Amazon ECS, including Orchestration Cluster, Camunda Hub, and Management Identity.

What’s included:

- A reference architecture diagram and dependency overview for ECS.
- A Terraform‑based reference deployment paired with step‑by‑step documentation.
- Guidance for:
  - Networking, storage, secrets, and IAM (including IRSA where relevant).
  - Basic Day‑2 operations (scaling, updates, troubleshooting entry points).

This helps support Amazon ECS as a first‑class, documented deployment option for Camunda 8 Self‑Managed, alongside Kubernetes.

<p class="link-arrow">[Deploy to Amazon ECS](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs.md)</p>

### Dual-region Amazon ECS reference architecture

<!-- https://github.com/camunda/product-hub/issues/3552 -->

A new dual‑region reference architecture details how you can run the Orchestration Cluster and Connectors on AWS ECS with RDBMS secondary storage (such as Aurora Global Database).

What's included:

- Recommended topology, exporter configuration, and RDBMS replication setup.
- Step‑by‑step failover and failback procedures so your platform team can design, deploy, and operate an active‑active (or active‑passive) two‑region ECS environment that meets enterprise HA/DR requirements without bespoke architecture work.

<p class="link-arrow">[Dual-region ECS reference architecture](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region.md)</p>

### Kubernetes reference architecture updated for Camunda Hub

<!-- https://github.com/camunda/product-hub/issues/3561 -->

With Camunda 8.10, the Kubernetes reference architecture is updated to reflect the Camunda Hub-based deployment model:

- The architecture diagrams now separate Camunda Hub from the Orchestration Cluster, aligning with the recommended production topology.
- The documentation clarifies how a single Camunda Hub can manage multiple Orchestration Clusters, which components are deployed with each, and how this split maps to Kubernetes namespaces and services.
- Updated guidance and configuration examples help you adapt the reference architecture to your environment.

Use this updated reference architecture as the starting point for new 8.10+ deployments, and as a guide when you evolve existing clusters toward a Camunda Hub-centric model.

<p class="link-arrow">[Kubernetes reference architecture](/self-managed/reference-architecture/kubernetes.md)</p>

### Multi-region RDBMS reference architecture

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

<!-- https://github.com/camunda/product-hub/issues/3553 -->

A new multi-region reference architecture details how you can design, deploy, and operate one Orchestration Cluster stretched across three or more Kubernetes regions, where the Zeebe data plane is active-active across every region and the relational secondary storage is active-standby, with a single global writer and replication owned by the database.

What's included:

- A zone-aware topology for primary storage that keeps its Raft quorum when a region is lost, so processing continues without an operator step.
- A multi-region RDBMS as secondary storage, with the asynchronous replication monitoring that lets Zeebe replay exported records after a writer failover.
- Cross-region networking, zone activation, region loss, and failback procedures for a reference implementation on Amazon EKS.

This architecture removes the recovery procedure rather than the recovery window: no operator step restores Zeebe processing after a region loss, while re-election, client rerouting, and database writer promotion still take time.

<p class="link-arrow">[Multi-Region RDBMS](/self-managed/concepts/multi-region/multi-region-rdbms.md)</p>

## Secondary storage

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Data">Data</span></div>

### Archive by ID for Elasticsearch and OpenSearch

<!-- https://github.com/camunda/camunda-docs/pull/9172 -->

Archiving of finished process instance data in Elasticsearch and OpenSearch secondary storage now uses a targeted, incremental approach by default.

- Documents are moved in small, targeted batches rather than in a single operation, improving stability and reducing resource pressure during archiving.
- The `rolloverBatchSize` and `reindexBatchSize` properties control how many process instances and individual documents are processed per batch.

<p class="link-arrow">[Data retention](/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md)</p>

### Async replication support for RDBMS secondary storage

<!-- https://github.com/camunda/product-hub/issues/3585 -->

Camunda 8.10 adds first-class support for asynchronously replicated relational databases as secondary storage, including AWS Aurora and PostgreSQL.

- The exporter layer detects when the active RDBMS endpoint is unreachable, including during a standby promotion or cross-region failover, and pauses export operations automatically rather than entering an error state. Export position is preserved in the Zeebe log and replayed on reconnection.
- After failover, a reconciliation path replays missing events from the Zeebe log to close any replication lag gap, restoring a consistent secondary storage state without manual data repair. A single-exporter configuration is now supported for deployments where the RDBMS handles cross-region replication natively.

<p class="link-arrow">[RDBMS configuration](/self-managed/concepts/databases/relational-db/configuration.md)</p>

### Elasticsearch 9.x and OpenSearch 3.x support

<!-- https://github.com/camunda/product-hub/issues/3588 -->

Camunda 8.10 supports Elasticsearch 9.4+, Elasticsearch 8.19+, OpenSearch 3.6+, and OpenSearch 2.19+. Operators can upgrade their search layer to the latest certified versions without impact on process history, active instance visibility, or incident management.

<p class="link-arrow">[Supported environments](/reference/supported-environments.md)</p>

### Elasticsearch index sizing and replication

<!-- https://github.com/camunda/camunda-docs/pull/9809, https://github.com/camunda/product-hub/issues/3518 -->

New comprehensive Elasticsearch configuration documentation explains how to:

- Size your Elasticsearch cluster for Camunda 8 workloads.
- Configure index replicas to achieve fault‑tolerant indices in multi‑node clusters.
- Adjust retention and rollover intervals to avoid oversharding while meeting your data‑retention requirements.

This documentation helps Self‑Managed customers:

- Avoid oversharding (too many shards per node).
- Prevent index unavailability and related Operate/Tasklist errors.
- Reduce Elasticsearch‑related incidents in production.

<p class="link-arrow">[Install Camunda for production with Helm](/self-managed/deployment/helm/install/production/index.md)</p>

### New RDBMS version support

<!-- https://github.com/camunda/product-hub/issues/3589 -->

Camunda 8.10 adds support for new relational database versions. Operators running Self-Managed Camunda clusters can upgrade their database layer to the latest supported versions without disruption to running process instances.

New supported versions include Amazon Aurora PostgreSQL 18, MariaDB 12.3, Microsoft SQL Server 2025, and MySQL 9.7.

<p class="link-arrow">[RDBMS version support policy](/self-managed/concepts/databases/relational-db/rdbms-support-policy.md)</p>

### Rolling upgrades

<!-- https://github.com/camunda/product-hub/issues/2702 -->

You can now perform rolling upgrades of the self-managed Orchestration Cluster between patch and minor versions with zero downtime across all supported secondary storage backends, including Elasticsearch, OpenSearch, and relational databases.

- The cluster stays operational during a rolling upgrade: workflows continue executing, and Operate remains accessible for monitoring and incident response.
- Schema changes between versions are strictly backwards-compatible and applied transparently.
- Camunda Hub isn't included: it doesn't support [rolling upgrades between minor versions](/self-managed/components/hub/version-upgrade.md#rolling-upgrades).

<p class="link-arrow">[Rolling upgrades](/self-managed/deployment/helm/configure/database/rdbms-schema-management.md#rolling-upgrades)</p>

## 8.10.0-alpha5

| Release date     | Changelog(s)                                                                                        | Blog |
| :--------------- | :-------------------------------------------------------------------------------------------------- | :--- |
| 8 September 2026 | <ul><li>[ Camunda 8 core ](https://github.com/camunda/camunda/releases/tag/8.10.0-alpha5)</li></ul> | -    |

### Agentic orchestration

#### AI Agent connector: new native element templates

<!-- https://github.com/camunda/connectors/issues/7211
https://github.com/camunda/connectors/issues/7225 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Agentic orchestration">Agentic orchestration</span><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The AI Agent Task and AI Agent Sub-process connectors are now available as new, native element templates, running on new job types and giving native access to each LLM provider's own SDK and wire format, including extended thinking and prompt caching configuration where supported.

Provider and backend selection are now decoupled: for example, the Anthropic provider can run through AWS Bedrock Mantle, and the OpenAI provider through Microsoft Foundry (Azure), while keeping each provider's own configuration options. The legacy element templates are deprecated as of Camunda 8.10.

This is a major redesign of the AI Agent connector, available from 8.10 only, and requires manually [migrating](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-upgrade.md) each element from the still-functioning legacy connector.

See the [release announcement](/reference/announcements-release-notes/8100/8100-announcements.md#ai-agent-connectors-redesigned-templates-legacy-templates-deprecated) for more details.

:::note
The legacy connector is deprecated in 8.10, but is not removed and continues to work. Adopting the new template is a manual, per-element migration, not an automatic upgrade.
:::

#### Improved agent tool configuration

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Agentic orchestration">Agentic orchestration</span><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

<!-- https://github.com/camunda/product-hub/issues/3719, https://github.com/camunda/product-hub/issues/3574 -->

New features help you more easily configure your agent tools when modeling.

| Feature                           | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Available in                                                                                |
| :-------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| Fix                               | Automatically detect and apply a safe fix for an agent misconfiguration. <p><ul><li><p>If a `fromAi()` key or an output key is detected as invalid, click the **Fix** button to apply a fix.</p></li><li><p>Applying a fix only rewrites the invalid part of a field value. The **Fix** button is only shown if the field has an existing (misconfigured) value.</p></li></ul></p>                                                                                                                                                                                                            | <p><ul><li>Desktop Modeler</li><li>Camunda Hub</li></ul></p>                                |
| Input from agent, Output to agent | Automatically fill in the `fromAi()` inputs or the `toolCallResult` output configuration of an agent tool contract. <p><ul><li><p>**Input from agent**: Use to add a correctly structured agent-supplied input for a blank input mapping or blank FEEL-capable element-template field.</p></li><li><p>**Output to agent**: Use to map a tool result back to the agent.</p></li><li><p>Autofill is only available for a blank field, and becomes unavailable as soon as a field holds a value (so it can never replace your entered values).</p></li></ul></p>                                 | <p><ul><li>Desktop Modeler</li><li>Camunda Hub</li></ul></p>                                |
| Lint rule checking                | <p>Agent tool configuration lint rule checking helps you avoid agent misconfiguration and errors when modeling.</p><p><ul><li>Linting rules identify and highlight malformed `fromAi()` inputs, missing or incorrect `toolCallResult` output mappings, and missing tool descriptions before they cause silent runtime failures.</li><li><p>Configuration errors are highlighted in the Modeler. Select an error to navigate to and highlight the affected field (including fields supplied by connector templates). Inline guidance is shown to help you resolve the error.</p></li></ul></p> | <p><ul><li>Desktop Modeler</li><li>Headless BPMN linting.</li><li>Camunda Hub</li></ul></p> |

<p class="link-arrow">[Assisted tool configuration](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-tool-definitions.md#assisted-tool-configuration)</p>

:::note

- Changes are explicit, apply only when the correction is deterministic, and can be undone.
- These configuration features are only available inside an ad-hoc sub-process marked as agentic through either the `io.camunda.agenticai.toolContainer` property or an out-of-the-box AI Agent element template. It is not available in a plain sub-process. You might need to [update your element template](/components/modeler/reference/modeling-guidance/rules/agent-fromai-contract.md#declare-a-sub-process-as-agentic) to use this new feature.

:::

#### Real-time agent visibility and monitoring

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Agentic orchestration">Agentic orchestration</span><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--medium" title="This feature affects Operate">Operate</span></div>

<!-- https://github.com/camunda/product-hub/issues/3462 -->

Monitor and evaluate AI agent behavior in Operate.

- View each agent's execution [state](/components/agentic-orchestration/agent-states-and-metrics.md#agent-states) (thinking, calling a tool, idle) highlighted on the process diagram, as well as its current tool calls, [usage metrics](/components/agentic-orchestration/agent-states-and-metrics.md#usage-metrics) (tokens, tool calls, and model calls against the configured limit), model, and system prompt.
- Trace the full reasoning chain behind AI agent decisions in the [conversation history](/components/agentic-orchestration/agent-definitions-and-instances.md#conversation-history-and-loop-iterations) such as user prompts, assistant messages, tools selected with the agent's reasoning, and tool calls with navigation to the corresponding diagram elements, so you can see exactly which messages, inputs, and tool responses informed each of the agent's next steps.
- [External agents](/components/agentic-orchestration/connect-external-agent.md) built with frameworks such as LangGraph or CrewAI get the same visibility through the new [Agent Instance API](/components/agentic-orchestration/agent-definitions-and-instances.md#visibility-for-external-agents).

<p class="link-arrow">[Monitor your AI agents with Operate](/components/agentic-orchestration/evaluate-agents/monitor-ai-agents.md)</p>

:::note
If you modeled the agent element before Camunda 8.10, you must [update its element template](/reference/announcements-release-notes/8100/8100-announcements.md#ai-agent-connectors-redesigned-templates-legacy-templates-deprecated) to at least v1 (version 13) or v2 to enable this feature.
:::

### Camunda design system

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Operate">Operate</span></div>

The new Camunda visual design system is introduced with this alpha for Self-Managed deployments.

- A new, streamlined design system offers a cleaner, more consistent look across components.
- Accessibility improvements are built in, and the updated navigation menu makes it easier to find your way around.
- The new design system is enabled by default in Self-Managed for Camunda Hub and Operate.

:::note
The new design system will be introduced for SaaS deployments with the 8.10 minor release.
:::

### Camunda Hub

#### Modeling menu improvements

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

<!-- https://github.com/camunda/product-hub/issues/3481, https://github.com/camunda/camunda-docs/pull/9764 -->

When you create, append, or change an element, the menu groups insertion options into two tabs:

- **BPMN**: Standard BPMN elements, organized by their usual categories.
- **Reusable assets**: Assets, connectors, and templates from your project, along with existing project resources such as forms, called processes, decisions, and RPA scripts.

<p class="link-arrow">[Find reusable assets in the modeling menus](/components/hub/workspace/modeler/element-templates/use-catalog-assets.md#find-reusable-assets-in-the-modeling-menus)</p>

#### New organizational structure for workspaces and projects

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

A new organizational structure for workspaces and projects is introduced with this alpha.

With this new file resource hierarchy:

- Workspaces now **only** contain projects and IDP projects.
- Files and folders are stored inside projects.
- Previously, a workspace (called a project in Web Modeler) could contain process applications (now projects), folders, and files.

The new **Workspace > Project > File/folder** hierarchy makes resources more discoverable and your workspaces more scalable.

:::note
Your SaaS Web Modeler data, now part of Camunda Hub, was updated during the 29 August 2026 maintenance window to support this new structure.
:::

#### Project versioning model

<!-- https://github.com/camunda/product-hub/issues/3175 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

A new versioning model for workspaces, projects, and file resources is introduced with this alpha. Workspaces now only contain projects and IDP projects on the root level. Folders and files are stored inside projects.

**Projects**: The new project versioning model uses snapshots to save the current state of all the project files, in a single action. This helps you track a project throughout its development lifecycle and ensures the correct state is referenced.

**File versioning:** Every BPMN diagram, DMN diagram, form, RPA script, README file, and test file keeps a version history, a single timeline of the autosaves and named versions created as you work. You can open that history to view an earlier state of the file, compare any two entries, restore an entry, or copy one to another project.

:::note
This new versioning model will be introduced for Self-Managed deployments with the 8.10 minor release.
:::

#### Runtime connection in Camunda Hub

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

<!-- https://github.com/camunda/product-hub/issues/3475 -->

You can now view and choose which environment you are connected to in Camunda Hub.

- Connector-credential names from the connected environment autocomplete in your FEEL expressions.
- Task testing runs against the connected environment.
- Choose the environment from the bottom panel bar of the diagram, in the **Implement** tab, to model against your real runtime.

### Connectivity

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects networking">Networking</span></div>

#### Secure connectivity with AWS inbound PrivateLink for Camunda 8.7

<!-- https://github.com/camunda/product-hub/issues/3651 -->

Inbound AWS inbound PrivateLink with cluster authentication is now supported for Camunda 8.7 SaaS on AWS. Follow the Secure Connectivity (AWS PrivateLink) guide to configure your VPC endpoint.

<p class="link-arrow">[Secure connectivity (AWS PrivateLink)](/components/saas/secure-connectivity/index.md)</p>

### Connectors

#### AWS Connectors updated to AWS SDK for Java v2

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

<!-- https://github.com/camunda/product-hub/issues/3581 -->

All AWS connectors are updated to use AWS SDK for Java v2.

This ensures Camunda AWS connector implementations are using supported client libraries and reduces maintenance risk, as AWS SDK for Java 1.x reached end of support on 31 December 2025.

#### Connector Management observability improvements

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

<!-- https://github.com/camunda/product-hub/issues/3019 -->

Connector Management now provides a unified view of inbound and outbound connectors in Camunda Hub.

- The refreshed experience adds status summaries, search, filtering, sorting, per-runtime health and metrics, richer process details, clearer activity logs, and direct links to Operate.
- Operators can also reset inbound connector executables from the UI, while webhook activity logs expose redacted request metadata and bounded body previews to make troubleshooting easier.

<p class="link-arrow">[Manage your connectors](/components/hub/organization/manage-clusters/manage-connectors.md)</p>

#### Storage connector improvements

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

<!-- https://github.com/camunda/product-hub/issues/3224 -->

The following improvements are made to storage connectors (S3, Azure Blob, GCS):

- These connectors now support direct object creation from variables and better content extraction for document references.
- You can now generate .json, .txt, .csv, or binary files inline without relying on the Document Store. Documents with incorrect content-types can be read using conversion options (for example, "read as text", "read as JSON").

### Helm chart deployment

#### Elasticsearch index sizing and replication

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span></div>

<!-- https://github.com/camunda/camunda-docs/pull/9809, https://github.com/camunda/product-hub/issues/3518 -->

New comprehensive Elasticsearch configuration documentation explains how to:

- Size your Elasticsearch cluster for Camunda 8 workloads.
- Configure index replicas to achieve fault‑tolerant indices in multi‑node clusters.
- Adjust retention and rollover intervals to avoid oversharding while meeting your data‑retention requirements.

This documentation helps Self‑Managed customers:

- Avoid oversharding (too many shards per node).
- Prevent index unavailability and related Operate/Tasklist errors.
- Reduce Elasticsearch‑related incidents in production.

<p class="link-arrow">[Install Camunda for production with Helm](/self-managed/deployment/helm/install/production/index.md)</p>

#### Helm migration and validation tool

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span></div>

<!-- https://github.com/camunda/product-hub/issues/3563 -->

The new Helm migration and validation tool can help you upgrade from Camunda 8.9 to 8.10 on Kubernetes with Helm.

Use the tool to:

- Read your existing 8.9 Helm values (for example, values.yaml).
- Generate a sample 8.10 values file reflecting:
  - Bitnami sub‑charts removal.
  - Hub‑aware deployment patterns.
  - Simplified application configuration.
- Produce a migration report that:
  - Lists the keys that were migrated automatically.
  - Flags keys that require manual decision (for example, infrastructure endpoints, security‑sensitive options).
  - Suggests where to find more information in the documentation.
  - Can validate an existing 8.10 values file (for example, one drafted by hand or by an AI tool) against Camunda’s migration rules.

The CLI is non‑interactive, with clear exit codes and optional JSON output, making it suitable for humans using the command line, CI pipelines, and AI agents (for example, Claude Code, Copilot) that can use it as part of an automated migration workflow.

#### IRSA Document store support

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span></div>

<!-- https://github.com/camunda/product-hub/issues/3388 -->

Camunda 8 Self‑Managed now supports using IAM Roles for Service Accounts (IRSA) with the AWS S3 document store:

- You can deploy Camunda 8 on Amazon EKS with the document store configured for S3 without providing static AWS credentials.
- The Helm chart no longer requires AWS access keys when IRSA is in use and allows pods to rely solely on their IAM role for S3 access.
- Existing deployments using static AWS keys can migrate to IRSA following documented steps.

Refer to the following updated Helm configuration and secret management documentation for more details:

- See [IAM Roles for Service Accounts (IRSA)](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/irsa.md#document-store-s3) for the IAM role and trust policy, Helm chart configuration, service account annotations, and verification steps for the AWS S3 document store.
- See [document handling configuration in Helm](/self-managed/concepts/document-handling/configuration/helm.md) for the `global.documentStore.type.aws.irsa.enabled` setting and other AWS S3 document store options.
- See [Helm charts secret management](/self-managed/deployment/helm/configure/secret-management.md#credential-precedence-with-irsa) to learn how static AWS credentials take precedence over IRSA.

<p class="link-arrow">[Camunda Helm chart](/self-managed/deployment/helm/index.md)</p>

#### REST API, RDBMS, and Document Store support for physical tenants

<!-- https://github.com/camunda/product-hub/issues/3639 -->

Support for physical tenant isolation in 8.10 is added for the Camunda 8 REST API, RDBMS storage, and Document Store.

### Integrations

#### Camunda for Slack

<!-- https://github.com/camunda/product-hub/issues/3542 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Integrations">Integrations</span></div>

Camunda for Slack brings tasks, processes, and notifications into Slack through the same App Integrations backend as Microsoft Teams. Everything runs through the `/camunda` slash command, the Camunda direct message, and channel mentions; there is no tab app.

From Slack, you can list and filter tasks, claim and release them, complete a task from a Block Kit modal, start a process, switch organization and cluster, and subscribe a channel or direct message to user task notifications. Slack also works with the App Integrations connector in both directions: a process can send a Slack message, and a Slack message can reach a process.

Microsoft Teams and Slack are independent. You can run either on its own, or both against the same backend.

This feature is released as an early access alpha feature.

<p class="link-arrow">[Camunda for Slack](/components/camunda-integrations/app-integrations/slack.md)</p>

### Optimize

#### Delete a process definition's data via API

<!-- https://github.com/camunda/product-hub/issues/3716 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

Optimize now exposes a public API endpoint to delete all analytics data for a given process definition, so you can remove data for retired processes or respond to data removal requests without manually touching Elasticsearch or OpenSearch.

The deletion runs asynchronously: the API accepts and queues the request, then processes it in the background.

<p class="link-arrow">[Delete process definition data](/apis-tools/optimize-api/delete-process-definition-data.md)</p>

#### Object variables no longer flattened by default in Self-Managed

<!-- https://github.com/camunda/product-hub/issues/3785 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

Starting in 8.10, Optimize no longer flattens object variables by default in Self-Managed deployments.

Object variables are not flattened into per-property fields, and their raw values are no longer stored. This significantly reduces Optimize storage and CPU usage and aligns Self-Managed with the default Camunda 8 SaaS behavior.

- If you rely on object variable properties in reports, filters, or Raw Data Reports, you can opt in by setting `zeebe.includeObjectVariableValue: true` (env `CAMUNDA_OPTIMIZE_ZEEBE_INCLUDE_OBJECT_VARIABLE=true`).

- If the setting is not explicitly configured, Optimize logs a `WARN` on startup stating that object variables will not be flattened, and details the opt-in setting.

- SaaS deployments are unaffected as this behavior is already disabled.

**Recovery:** The Optimize importer is idempotent. As long as the object variables still exist in the `zeebe-record-variable\*` indices (within your Zeebe retention window), you can enable the flag and reset the importer to reimport/flatten historical variables.

<p class="link-arrow">[Object variables configuration](/self-managed/components/optimize/configuration/object-variables.md)</p>

### Orchestration Cluster

#### Centralized Secret Resolution via Zeebe

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda 8 Run">Camunda 8 Run</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span><span class="badge badge--medium" title="This feature affects Zeebe">Zeebe</span></div>

<!-- https://github.com/camunda/product-hub/issues/3040 -->

Centralized secret resolution through Zeebe is introduced with this alpha. Processes can reference credentials from customer-managed secret stores without persisting secret values in Camunda.

- Reference secrets as `camunda.secrets.NAME` in input mappings and expressions. The legacy `{{secrets.NAME}}` syntax continues to work.
- Secrets are resolved automatically for activated jobs and can also be requested through the Gateway APIs `/v2/secrets/resolve` and `/v2/secrets/list`.
- Resolved values are not written to engine state, exports, backups, Operate, Tasklist, or application logs.
- Self-Managed deployments support AWS Secrets Manager and GCP Secret Manager with workload identity authentication. A file-based provider, backed by a mounted Kubernetes secret or a local directory, is also available and can be used in production as well as for local development.
- SaaS requires no configuration and uses Camunda’s managed secret backend.
- Camunda 8 Run uses the file-based provider: create one file per secret (filename = secret name, contents = value), and set `camunda.secrets.stores.file.default.path` to that directory in the Camunda 8 Run application configuration.

**Migration:** Existing processes continue to work without changes. For new processes, use `camunda.secrets.NAME`. To migrate hardcoded or connector-specific credentials, store the value in a supported secret store and replace it with a centralized secret reference.

**Limitations:**
This feature does not yet include HashiCorp Vault or Azure Key Vault support, secret access audit logging, per-process secret restrictions, or centralized resolution for Hybrid Connector Runtimes. Cache entries expire after the configured TTL, which is 20 minutes by default.

#### New rebalance API for coordinated leadership transfer

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

<!-- https://github.com/camunda/product-hub/issues/3630 -->

Coordinated leadership transfer for Orchestration Clusters is introduced with this alpha.

The existing rebalance endpoint asks every leader to step down at once and returns immediately, without guarantee that the intended broker wins the resulting election. The new rebalance API transfers leadership deterministically, ensuring transfer in most cases in a way that is both minimally disruptive and observable.

| Feature                     | Description                                                                                                                                                                                                                                                                                                                                                             |
| :-------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coordinated rebalancing API | `POST /cluster/v2/rebalance` starts a rebalance, `GET /cluster/v2/rebalance` reports the cluster's balance state and the progress of each partition, and `DELETE /cluster/v2/rebalance` stops a running rebalance once the transfer in flight has finished. The endpoint requires cluster-admin credentials.                                                            |
| Deterministic transfers     | Leadership is handed directly to the partition's highest-priority replica instead of being left to an open election, so a rebalance reaches the intended leader layout.                                                                                                                                                                                                 |
| Minimal disruptions         | Transfers are sequenced one partition at a time across the cluster, so at most one partition is affected at any moment, rather than every partition becoming leaderless simultaneously.                                                                                                                                                                                 |
| Configurable                | The replication lag a desired leader is allowed to have, how long a partition may wait for that leader to catch up, and how long to wait for a leaderless partition can all be set as cluster defaults and overridden per request. When the desired leader cannot take over in time, the partition resumes under its current leader.                                    |
| Observable                  | `POST /cluster/v2/rebalance?dryRun=true` returns the plan a rebalance would carry out, without pausing any partition or moving any leadership. Each partition reports how its transfer ended or why it was skipped (already led by the desired leader, replication lag too high, replication timed out, and so on), so an incomplete rebalance can be diagnosed easily. |

:::important

- The previous /actuator/rebalance endpoint continues to work unchanged, and is superseded by the new API.
- There are some cases where rebalancing is still not guaranteed, notably where the desired leader is simply not available or becomes unavailable during the operation. Such cases require manual retries once the desired leader of a given partition is back online.

:::

#### Process instance suspension and resumption

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span><span class="badge badge--medium" title="This feature affects Operate">Operate</span></div>

<!-- https://github.com/camunda/product-hub/issues/3526 -->

You can now suspend and resume a running process instance without canceling it. Suspending halts execution at its current point: no jobs activate or complete, no events correlate, and no timers fire. Resuming picks up from exactly where execution stopped, with no loss of progress or data.

- Suspend or resume a single instance, or a batch of instances at once, from Operate or the REST API.
- Variables are the one exception to the halt — you can still read and update variables on a suspended instance, so you can fix data before resuming.
- Timers whose due dates pass during suspension fire immediately on resume rather than waiting out their remaining duration.
- Messages and signals are not correlated to a suspended instance; publishing itself is unaffected.

<p class="link-arrow">[Suspend and resume a process instance](/components/operate/userguide/suspend-resume-process-instance.md)</p>

#### Reference architecture for Amazon ECS

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

<!-- https://github.com/camunda/product-hub/issues/3432 -->

A new reference architecture details how you can run the full Camunda 8 stack on Amazon ECS, including Orchestration Cluster, Camunda Hub, and Management Identity.

What’s included:

- A reference architecture diagram and dependency overview for ECS.
- A Terraform‑based reference deployment paired with step‑by‑step documentation.
- Guidance for:
  - Networking, storage, secrets, and IAM (including IRSA where relevant).
  - Basic Day‑2 operations (scaling, updates, troubleshooting entry points).

This helps support Amazon ECS as a first‑class, documented deployment option for Camunda 8 Self‑Managed, alongside Kubernetes.

<p class="link-arrow">[Deploy to Amazon ECS](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs.md)</p>

#### Reference architecture for dual-region ECS RDBMS

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

<!-- https://github.com/camunda/product-hub/issues/3552 -->

A new dual‑region reference architecture details how you can run the Orchestration Cluster and Connectors on AWS ECS with RDBMS secondary storage (such as Aurora Global Database).

What's included:

- Recommended topology, exporter configuration, and RDBMS replication setup.
- Step‑by‑step failover and failback procedures so your platform team can design, deploy, and operate an active‑active (or active‑passive) two‑region ECS environment that meets enterprise HA/DR requirements without bespoke architecture work.

<p class="link-arrow">[Dual-region setup (ECS Fargate)](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region.md)</p>

#### Task testing supports call activities

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span><span class="badge badge--medium" title="This feature affects Operate">Operate</span></div>

<!-- https://github.com/camunda/product-hub/issues/3486 -->

Task testing now supports call activities in both Desktop Modeler and Camunda Hub. Testing a call activity starts the deployed called process, shows its progress in the execution log with a link to open it in Operate, and reports incidents raised inside it.

<p class="link-arrow">[Task testing](/components/modeler/element-validation.md)</p>

## 8.10.0-alpha4

| Release date   | Changelog(s)                                                                                        | Blog |
| :------------- | :-------------------------------------------------------------------------------------------------- | :--- |
| 11 August 2026 | <ul><li>[ Camunda 8 core ](https://github.com/camunda/camunda/releases/tag/8.10.0-alpha4)</li></ul> | -    |

### Agentic orchestration

#### Agentic control plane

<!-- https://github.com/camunda/product-hub/issues/3621 -->

<div class="release"><span class="badge badge--long" title="This feature affects Agentic orchestration">Agentic orchestration</span><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

Use the Optimize agentic control plane dashboard to monitor AI agent adoption, token usage, reliability, and performance across your processes in a single view.

The dashboard is primarily intended to help operators, process owners, and engineering leads who manage AI-agent-powered processes, and need to keep them reliable and cost-effective.

<p class="link-arrow">[Agentic control plane](/components/optimize/userguide/agentic-control-plane.md)</p>

### Camunda Hub

#### BPMN element menu improvements

<!-- https://github.com/camunda/product-hub/issues/3480 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

The create, append, and change menus now group BPMN elements by category, such as tasks, gateways, events, and so on. Each category includes a short description so you can quickly find the right element.

- Search still searches across all categories.
- When appending, elements that continue a flow subtly indicate where the flow continues next. Select this to open the append pad with a prominent **Append** action.

<p class="link-arrow">[Model a process](/components/modeler/bpmn/bpmn.md)</p>

#### Define operations in your own element templates

<!-- https://github.com/camunda/product-hub/issues/3403 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

Element templates support the `steps` and `presets` keys to offer several predefined configurations within a single template. Use `steps` to define the menu users navigate when they apply the template, and `presets` to define the property values each operation applies. Operation names, descriptions, and keywords are matched by search, so your operations are as discoverable as the templates themselves.

<p class="link-arrow">[Predefined configurations](/components/modeler/element-templates/template-metadata.md#predefined-configurations-steps-and-presets)</p>

#### Hide the Add members button

<!-- https://github.com/camunda/camunda-hub/issues/25824 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

In Self-Managed, you can now hide the **Add members** button on the workspace **Members** page, preventing non-organization admins from adding members via the UI. They can still add members via the [modify collaborator API endpoint](https://hub.camunda.io/swagger-ui/index.html#/Collaborators/modifyCollaborator) if granted access.

<p class="link-arrow">[Feature flag reference](/self-managed/components/hub/configuration/properties.md#hide-add-members-button)</p>

#### Optimize data filters in Camunda Hub

<!-- https://github.com/camunda/product-hub/issues/3679 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

You can now configure Optimize data filters directly in Camunda Hub cluster settings, without editing Helm values or configuration files.

The **Data filters** section in cluster settings lets you:

- Enable or disable Optimize export filtering per cluster.
- Include or exclude process definitions by exact `bpmnProcessId`.
- Include or exclude variable names by prefix — for example, `business_` includes all variables whose names start with `business_`.
- Exclusion takes precedence over inclusion when both are configured.

New SaaS clusters include a default `business_` variable include filter, which limits Optimize to variables starting with `business_` to reduce Elasticsearch storage and shard usage. Existing clusters show data filters disabled with a one-click opt-in — no automatic migration occurs.

Saving filter changes triggers a rolling restart of the Orchestration Cluster; the cluster is briefly unavailable while it restarts.

:::warning
Filtered records are permanently excluded from Optimize and cannot be recovered even if you relax the filters later.
:::

<p class="link-arrow">[Configure Optimize data filters](/components/saas/clusters/settings.md#data-filters)</p>

### Connectors

#### Find a connector by the operation you want to perform

<!-- https://github.com/camunda/product-hub/issues/3403 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

Built-in connector templates now describe their operations, so you can model by the action you want to take instead of the product that provides it. Searching in the create, append, or change element menu for `upload object` or `send email` returns the matching operations of every connector as their own entries, and selecting one applies the connector with that operation preselected. Connectors with several operations show their operations as a nested menu, and the operation selection is now the first group in the properties panel.

Connectors that provide a single operation are also renamed to describe their action — for example, **REST Outbound Connector** is now **Send REST Request**. Existing process models are unaffected.

<p class="link-arrow">[Integrate a built-in connector](/components/connectors/use-connectors/configuring-out-of-the-box-connector.md)</p>

#### Receive Microsoft Teams and Slack messages in a process

<!-- https://github.com/camunda/product-hub/issues/3542 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The **App Integrations connector** now receives messages as well as sending them. A process can start from a message someone writes to the Camunda app in Microsoft Teams or Slack, and a process that is already holding a conversation receives the reply, so an approval, a choice, or a correction can be collected in the chat people are already in rather than in a separate form.

Receiving needs no connector task and no job worker. Element templates for a chat start event, an intermediate catch event, a receive task, and a boundary event set up the correlation, so a start event and a catch event are enough for a working conversation loop. A **Chat key** on the start event decides which chats it answers: configure a Microsoft Teams channel or chat in the Camunda app's **Settings** tab, or a Slack channel or direct message with `/camunda chat`, and give the process the same key. A reply always reaches the cluster whose process asked the question. In a personal chat or direct message every message reaches the process; in a channel on either platform, @mention the Camunda app.

<p class="link-arrow">[Receive a chat message](/components/connectors/out-of-the-box-connectors/app-integrations.md#receive-a-chat-message)</p>

#### Send Microsoft Teams and Slack messages without managing credentials

<div class="release"><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The new **App Integrations connector** sends messages to Microsoft Teams and Slack, and creates channels, through your organization's Camunda app integrations. The connection is configured once for the environment, so no endpoint or credentials appear in the process model.

Messages can address a Microsoft Teams channel, user, or conversation, a Slack channel or user, or a Camunda recipient — an assignee, candidate users, or candidate groups — which the connector resolves to whichever platforms those people have connected. Alongside plain text you can send an Adaptive Card, a Block Kit payload, or a Camunda form. The result reports every destination reached and every one that failed, so a process can react to a partial delivery.

<p class="link-arrow">[App Integrations connector](/components/connectors/out-of-the-box-connectors/app-integrations.md)</p>

### Helm chart deployment

#### Camunda Hub replaces Console and Web Modeler in the Helm chart

<!-- https://github.com/camunda/product-hub/issues/3411 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

Camunda Hub is a drop-in replacement for Web Modeler in the Camunda Helm chart, and Console is no longer a standalone deployment. The `camunda/hub` image serves both Console and Web Modeler features, and you enable and configure it with the `camundaHub` key.

- For standard deployments, only the top-level key needs to change: replace `console.enabled` and `webModeler.enabled` with `camundaHub.enabled`.
- Existing Web Modeler Helm values keep working. A compatibility layer in the application honors the existing value structure, and deprecated keys are logged but not required to change immediately.
- Moving your values under `camundaHub` is cleanup that you can do later. The upgrade guide documents the steps.
- Review `camundaHub.restapi.resources` after upgrading, because Console now runs in the Hub REST API pod.

<p class="link-arrow">[Consolidate Console and Web Modeler into Camunda Hub](/self-managed/upgrade/helm/890-to-8100.md#consolidate-console-and-web-modeler-into-camunda-hub)</p>

### Operate

#### Business ID visibility for decision instances

<!-- https://github.com/camunda/product-hub/issues/3436 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Operate">Operate</span></div>

Business ID is now visible in Operate for decision instances, in both the decision instance list and the decision instance details view. Filter decision instances by business ID using **Equals**, **Contains**, and **Is one of** in the filter UI, or the full operator set (`$eq`, `$neq`, `$exists`, `$like`, `$in`, `$notIn`) via the API.

<p class="link-arrow">[Business ID](/components/operate/userguide/basic-operate-navigation.md#business-id-for-decision-instances)</p>

### Optimize

#### Client bearer tokens are now classified for permission checks

<!-- https://github.com/camunda/product-hub/issues/3607 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

Optimize now classifies each bearer token as belonging to a user or a machine-to-machine (M2M) client, using `camunda.security.authentication.oidc.username-claim` and `client-id-claim`, and enforces your configured Optimize permission only on tokens it classifies as a user's. A token Optimize can't classify is treated as belonging to a user, and checked against your configured Optimize permission.

<p class="link-arrow">[Optimize authentication in Self-Managed](/self-managed/concepts/authentication/authentication-to-optimize.md#configure-oidc-for-optimize)</p>

### Orchestration Cluster

#### Elasticsearch 9.x and OpenSearch 3.x support

<!-- https://github.com/camunda/product-hub/issues/3588 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Camunda 8.10 supports Elasticsearch 9.4+, Elasticsearch 8.19+, OpenSearch 3.6+, and OpenSearch 2.19+. Operators can upgrade their search layer to the latest certified versions without impact on process history, active instance visibility, or incident management.

The Self-Managed [reference architectures](/self-managed/reference-architecture/reference-architecture.md) ship these versions out of the box. The Elasticsearch clusters they deploy through the ECK operator run Elasticsearch 9.x, and the Amazon OpenSearch domains they provision through Terraform run OpenSearch 3.x. If you based your deployment on an earlier copy of a reference architecture, upgrade your search layer to a supported version before you move to 8.10.

<p class="link-arrow">[Supported environments](/reference/supported-environments.md)</p>

#### FEEL context variables for the process instance

<!-- https://github.com/camunda/product-hub/issues/3436 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

The process instance properties are now accessible in FEEL expressions via the `camunda.processInstance` context, resolvable anywhere in the process. `camunda.processInstance.key` returns the process instance's system-generated key, and `camunda.processInstance.businessId` returns its business ID (or `null` if none is set).

<p class="link-arrow">[FEEL context variables](/components/concepts/process-instance-creation.md#feel-context-variables)</p>

#### Late Business ID assignment

<!-- https://github.com/camunda/product-hub/issues/3436 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

You can now assign a business ID to a running process instance that has none, using the `POST /process-instances/{processInstanceKey}/business-id-assignment` REST endpoint, the `AssignProcessInstanceBusinessId` gRPC command, or by including `businessId` in a job completion request. The assignment is single and irreversible, and only available while business ID uniqueness enforcement is disabled.

<p class="link-arrow">[Late Business ID assignment](/components/concepts/process-instance-creation.md#late-business-id-assignment)</p>

#### Physical Tenant identity support

<!-- https://github.com/camunda/product-hub/issues/3600 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Physical Tenants now support independent per-tenant authorization.

- Each Physical Tenant enforces its own roles, mapping rules, and permissions.
- Users can have different roles on different Physical Tenants, such as a developer role on one, and a viewer role on another.
- Cluster-wide operations (topology, backups, restore) are protected by a claim-based cluster admin role, with no new infrastructure required.
- Identity providers are defined at the cluster level. Each Physical Tenant chooses which IdPs it can accept.

<p class="link-arrow">[Physical Tenant isolation model](/self-managed/concepts/physical-tenants/index.md)</p>

<p class="link-arrow">[Set up two isolated Physical Tenants](/self-managed/concepts/physical-tenants/getting-started.md)</p>

#### Rolling upgrades

<!-- https://github.com/camunda/product-hub/issues/2702 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

You can now perform rolling upgrades of the self-managed Orchestration Cluster between patch and minor versions with zero downtime across all supported secondary storage backends, including Elasticsearch, OpenSearch, and relational databases.

- The cluster stays operational during a rolling upgrade: workflows continue executing, and Operate remains accessible for monitoring and incident response.
- Schema changes between versions are strictly backwards-compatible and applied transparently.
- Camunda Hub isn't included: it doesn't support [rolling upgrades between minor versions](/self-managed/components/hub/version-upgrade.md#rolling-upgrades).

<p class="link-arrow">[Rolling upgrades](/self-managed/deployment/helm/configure/database/rdbms-schema-management.md#rolling-upgrades)</p>

#### S3-compatible object stores for Document Handling

<!-- https://github.com/camunda/product-hub/issues/3507 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span></div>

Document Handling now supports any S3-compatible object store such as MinIO, Cloudian, or Garage alongside Amazon S3, Google Cloud Storage, and Azure Blob Storage.

- Configure an S3-compatible backend by pointing the existing AWS S3 document store to your custom provider endpoint.
- No migration is required for existing AWS S3 deployments.

<p class="link-arrow">[Document handling configuration](/self-managed/concepts/document-handling/configuration/index.md)</p>

#### Unified authentication for the Orchestration Cluster and Optimize

<!-- https://github.com/camunda/product-hub/issues/3607 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

Optimize can now be configured with the same `camunda.security.authentication.*` settings already used by the Orchestration Cluster, so you configure authentication once, in one place. Nothing changes for the Orchestration Cluster, which already used these settings in 8.9.

Optimize continues to accept its 8.9 authentication settings in 8.10, translating the recognized properties to their new equivalents at startup, but those 8.9 properties are deprecated and will be removed in a future release. Confirm your `camunda.security.authentication.oidc.issuer-uri` and `.audiences` settings match your IdP before upgrading Optimize.

User, group, role, tenant, and permission management for Optimize is unchanged in this release, and is still handled by Management Identity.

<p class="link-arrow">[Optimize authentication in Self-Managed](/self-managed/concepts/authentication/authentication-to-optimize.md)</p>

#### Unified frontend application for Admin, Operate, and Tasklist

<!-- https://github.com/camunda/product-hub/issues/3456 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Operate">Operate</span><span class="badge badge--medium" title="This feature affects Tasklist">Tasklist</span><span class="badge badge--medium" title="This feature affects Admin">Admin</span></div>

Operate, Tasklist, and Admin are now accessed from a single frontend application with shared navigation, consistent design patterns, and unified deployment. Your user preferences (such as dark/light mode) are applied across all views, with consistent navigation patterns throughout the interface.

<p class="link-arrow">[Operate overview](/components/operate/operate-introduction.md)</p>

### Tasklist

#### Business ID in Tasklist

<!-- https://github.com/camunda/product-hub/issues/3436 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Tasklist">Tasklist</span></div>

Business ID is now visible in Tasklist, in both the task list and task detail views. Filter tasks by business ID using **Equals**, **Contains**, and **Is one of** in the filter dialog, or the `$neq`/`$exists`/`$notIn` operators via the API.

<p class="link-arrow">[Business ID filter](/components/tasklist/userguide/using-filters.md#business-id-filter)</p>

## 8.10.0-alpha3

| Release date | Changelog(s)                                                                                        | Blog |
| :----------- | :-------------------------------------------------------------------------------------------------- | :--- |
| 14 July 2026 | <ul><li>[ Camunda 8 core ](https://github.com/camunda/camunda/releases/tag/8.10.0-alpha3)</li></ul> | -    |

### Agentic orchestration

#### AI agent testing assertions in Camunda Process Test

<!-- https://github.com/camunda/product-hub/issues/3315 -->

<div class="release"><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--long" title="This feature affects Agentic orchestration">Agentic orchestration</span></div>

You can now test non-deterministic AI agent behavior in Camunda Process Test (CPT) with conditional behavior controls and evaluation-based assertions. With this, you can validate agent behavior and output quality with clearer, more reliable test outcomes.

- Define conditional behavior in tests with a `when(condition).then(action)` API for activation-based flow control.
- Assert output quality with LLM-as-a-judge expectations when exact matching is not enough.
- Assert semantic similarity with embedding-based comparison for responses that vary in phrasing.
- Configure remote or local models through code and properties for both local development and CI/CD pipelines.

<p class="link-arrow">[Test your AI agents with CPT](/components/agentic-orchestration/evaluate-agents/test-ai-agents.md)</p>

### APIs & tools

#### Invite members through the public API who haven't logged in yet

<!-- https://github.com/camunda/camunda-hub/pull/26666 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span></div>

Adding a workspace member through the public API — `PUT /v1/collaborators` or `POST /v2/workspaces/{workspaceKey}/members` — no longer requires the invitee to have already logged in to Camunda Hub at least once. If the email address belongs to an organization member with no local user yet, Camunda now creates a pending invitation and sends an invitation email, the same as when inviting through the Camunda Hub UI. The invitee gains workspace access once they accept the invitation.

<p class="link-arrow">[Add or update a member](/apis-tools/hub-api-saas/specifications/add-member.api.mdx)</p>

#### Public Camunda Hub API

<!-- https://github.com/camunda/product-hub/issues/3413 -->

A new Camunda Hub API is provided under `/v2/` for programmatic access to the resources previously managed in Console and Web Modeler. The API aligns with the Orchestration Cluster API guidelines, with standardized error handling and data-fetching patterns.

The Console Self-Managed and Web Modeler APIs are deprecated in favor of the Camunda Hub API.
See the [release announcement](/reference/announcements-release-notes/8100/8100-announcements.md#console-sm-and-web-modeler-apis-deprecated) for details.

<p class="link-arrow">[Camunda Hub API](/apis-tools/hub-api-saas/overview.md)</p>

:::note
The Camunda Hub API is not yet exposed in Camunda 8. To access it, please reach out to [Camunda success](https://camunda.com/services/camunda-success/).
:::

### Camunda Hub

#### Bespoke cluster generations for SaaS

<!-- https://github.com/camunda/product-hub/issues/3704 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

Organizations can now access exclusive Camunda 8 generation versions tailored specifically for their organization, available for both new cluster creation and upgrades. These generations are not visible to other organizations.

#### Catalog

<!-- https://github.com/camunda/product-hub/issues/3402 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

The new Camunda Hub catalog gives your center of excellence (CoE) a governed, organization-wide place to publish approved element templates, so delivery teams can reuse trusted building blocks instead of rebuilding them in each project.

- Manage element templates and their metadata in your own Git repository, and use a CI/CD pipeline to publish them to the catalog through the Hub API whenever the approved set changes.
- Browse, search, and filter published assets in Hub, and read each asset's details before you apply it while modeling.
- Track where each asset version is used, and identify projects that still use an outdated version.
- Unpublish assets you no longer want used. Elements that already use an unpublished asset keep working and show a deprecation hint.

<p class="link-arrow">[Manage the catalog](/components/hub/organization/manage-catalog/index.md)</p>

#### Safe deletion with a 30-day recovery window

<!-- https://github.com/camunda/product-hub/issues/3568 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

Deleting an item in Camunda Hub no longer removes it immediately. Deleted workspaces, projects, files, folders, and IDP projects are moved to **Recently deleted** for 30 days. During that time, users with the appropriate permissions can see who deleted an item and when, and restore it. After 30 days, items are permanently deleted.

Deletion no longer corrupts project version history, as existing snapshots continue to reference deleted files correctly. The recovery window applies to deletions made in 8.10 and later; items deleted before upgrading cannot be recovered.

<p class="link-arrow">[Recover deleted resources](/components/hub/workspace/manage-projects/recently-deleted.md)</p>

#### Select a target version when upgrading a cluster

<!-- https://github.com/camunda/product-hub/issues/3741 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

When you upgrade an Orchestration Cluster that has more than one valid upgrade target, Camunda Hub now shows a version selection step in the upgrade wizard. Each option displays the generation name and the Zeebe patch version.

The recommended version (the longest upgrade path) is pre-selected and labeled **latest**, and you can choose a different option before proceeding. Clusters with only one upgrade target keep the existing flow.

#### Self-service restore for SaaS orchestration clusters from backups

<!-- https://github.com/camunda/product-hub/issues/2135 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Organization admins can now restore a SaaS orchestration cluster directly from a completed backup in Camunda Hub and through the Administration API.

Key benefits:

- Reduced time to recovery for operational incidents.
- Operational control without opening a support ticket for standard same-cluster restores.
- Clear restore status visibility during execution.

This release supports in-place restore for the same cluster only. During restore, the cluster is unavailable until completion.

Known limitations:

- Same-cluster restore only.
- Partition count must match between backup and target cluster.
- Cross-region and cross-cluster restore are not supported in this release.

<p class="link-arrow">[Restore a cluster from backup](/components/saas/how-to-restore.md)</p>

#### Start a process instance with a business ID

<!-- https://github.com/camunda/product-hub/issues/3436 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

You can now set a business ID when starting a process instance directly from Camunda Hub or Desktop Modeler. The business ID field is available in the start process instance dialog alongside variables.

<p class="link-arrow">[Business ID](/components/concepts/process-instance-creation.md#business-id)</p>

#### Test process segments in Play

<!-- https://github.com/camunda/product-hub/issues/2896 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

When testing your process with Play in Camunda Hub, you can now capture and rerun targeted sections of an agentic process as low-code integration tests:

- Run segment tests individually or in batches to validate process changes faster.
- Test BPMN elements like connectors, DMN, forms, and LLM tasks without a full end-to-end run.
- Reuse saved segment tests during iterative model changes to catch regressions earlier.

<p class="link-arrow">[Play your process](/components/hub/workspace/modeler/validation/test-your-process.md)</p>

### Desktop Modeler

#### Variables panel improvements

<!-- https://github.com/camunda/product-hub/issues/3474, https://github.com/camunda/camunda-modeler/issues/5934, https://github.com/camunda/camunda-modeler/issues/5938, https://github.com/camunda/camunda-modeler/issues/5926, https://github.com/camunda/camunda-modeler/issues/5928 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

When you hover over "written in X elements" or an element ID in the variables panel, the diagram now highlights the corresponding element or elements so you can quickly see where a variable is used.

FEEL expressions in the variable outline now use the same syntax highlighting as the FEEL editor, with more granular tokens that distinguish function names from arguments and operators from literals, making complex expressions easier to read.

When no element is selected on the canvas, the variables panel now highlights the process (root) scope, matching how it highlights the scope of a selected element. Variable value previews also no longer repeat the opening brackets of nested objects and arrays, so previews are easier to scan.

<p class="link-arrow">[Inspect variables](/components/modeler/data-handling.md#inspecting-variables)</p>

### Helm chart deployment

#### Docker images

<!-- https://github.com/camunda/camunda/issues/50159 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Zeebe">Zeebe</span><span class="badge badge--medium" title="This feature affects Operate">Operate</span><span class="badge badge--medium" title="This feature affects Tasklist">Tasklist</span></div>

Camunda no longer produces the following Docker images in Camunda 8.10 and later, or in Camunda 8.9 from patch release 8.9.12:

- [camunda/zeebe](https://hub.docker.com/r/camunda/zeebe)
- [camunda/operate](https://hub.docker.com/r/camunda/operate)
- [camunda/tasklist](https://hub.docker.com/r/camunda/tasklist)

Use the unified [camunda/camunda](https://hub.docker.com/r/camunda/camunda) Docker image instead.

### Operate

#### Business ID filtering in Operate

<!-- https://github.com/camunda/product-hub/issues/3436 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Operate">Operate</span></div>

Operate now exposes business ID as a filter field for process instances. You can filter using **Equals**, **Contains** (with `*` and `?` wildcards), and **Is one of** — or use the full operator set (`$eq`, `$neq`, `$exists`, `$like`, `$in`, `$notIn`) via the API.

<p class="link-arrow">[Business ID](/components/concepts/process-instance-creation.md#searching-and-filtering-by-business-id)</p>

#### Multi-variable filtering

<!-- https://github.com/camunda/product-hub/issues/3459 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Operate">Operate</span></div>

In Operate, you can now combine multiple variable filters with `AND` logic to find exactly the process instances you need.

Filter by variable name, value, and comparison operators, such as `equals`, `contains`, `greater than`, and `less than`, including nested JSON paths.

<p class="link-arrow">[Multi-variable filters](/components/operate/userguide/filter-process-instances.md#multi-variable-filters)</p>

#### Wait states

<!-- https://github.com/camunda/camunda/issues/45040 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Operate">Operate</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster API">Orchestration Cluster API</span></div>

Operate now shows what an active process instance is waiting for. When you inspect an active element, you can see the wait state and its details, for example, a timer's due date, a receive task's message name and correlation key, a signal name, a condition expression, or a job's type and state.

Wait state tracking is enabled by default and writes records to secondary storage. In Camunda 8 Self-Managed, you can [disable it](/self-managed/concepts/wait-states/configure.md) if you do not want to track this data.

<p class="link-arrow">[Wait states](/components/wait-states/overview.md)</p>

### Optimize

#### Optimize disabled by default on new trial clusters

<!-- https://github.com/camunda/product-hub/issues/3700 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

On new trial clusters in Camunda 8 SaaS, Optimize is now disabled by default. When Optimize is disabled, the overview shows a muted tile with an **Enable Optimize** prompt so it stays discoverable.

Upgrading from a trial to a paid plan automatically enables Optimize, with no manual action required.

### Orchestration Cluster

#### Archive by ID for Elasticsearch and OpenSearch

<!-- https://github.com/camunda/camunda-docs/pull/9172 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Archiving of finished process instance data in Elasticsearch and OpenSearch secondary storage now uses a targeted, incremental approach by default.

Documents are moved in small, targeted batches rather than in a single operation, improving stability and reducing resource pressure during archiving. The `rolloverBatchSize` and `reindexBatchSize` properties control how many process instances and individual documents are processed per batch.

<p class="link-arrow">[Data retention](/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md)</p>

#### Async replication support for RDBMS secondary storage

<!-- https://github.com/camunda/product-hub/issues/3585 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Camunda 8.10 adds first-class support for asynchronously replicated relational databases as secondary storage, including AWS Aurora and PostgreSQL.

The exporter layer detects when the active RDBMS endpoint is unreachable, including during a standby promotion or cross-region failover, and pauses export operations automatically rather than entering an error state. Export position is preserved in the Zeebe log and replayed on reconnection.

After failover, a reconciliation path replays missing events from the Zeebe log to close any replication lag gap, restoring a consistent secondary storage state without manual data repair. A single-exporter configuration is now supported for deployments where the RDBMS handles cross-region replication natively.

<p class="link-arrow">[RDBMS configuration overview](/self-managed/concepts/databases/relational-db/configuration.md)</p>

#### Business ID in message correlation

<!-- https://github.com/camunda/product-hub/issues/3436 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Orchestration Cluster API">Orchestration Cluster API</span></div>

You can now include a business ID when publishing or correlating a message. Business ID acts as an additional filter alongside the message name and correlation key.

Supported combinations for start events: message name alone; name + business ID; name + correlation key; name + correlation key + business ID. For non-start events, business ID is usable alongside name + correlation key. When both a correlation key and business ID are provided, both fields must match the corresponding values stored on the subscription.

If business ID uniqueness is enabled, a blocked message-start waits in the buffer until the active instance releases the business ID or the TTL expires — it is not dropped immediately.

<p class="link-arrow">[Business ID in message correlation](/components/concepts/messages.md#business-id-in-message-correlation)</p>

#### Business ID propagation in call activities

<!-- https://github.com/camunda/product-hub/issues/3436 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Call activities now support configuring the business ID assigned to the child process instance. Child instances inherit the parent's business ID by default (unchanged from 8.9). You can override this per call activity with a literal value or FEEL expression. The FEEL context variable `camunda.processInstance.businessId` provides access to the parent's ID within the expression.

The resolved value is set once at child creation and is immutable.

<p class="link-arrow">[Business ID propagation](/components/modeler/bpmn/call-activities/call-activities.md#business-id-propagation)</p>

#### Cluster variable metadata

<!-- https://github.com/camunda/camunda/issues/54797 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

You can now add metadata to cluster variables as a map of string keys to scalar values (strings or numbers). Camunda stores the metadata alongside the variable but keeps it separate from its value.

Use metadata to discover and filter variables by semantic attributes without inspecting their values. The search endpoint supports metadata filters with equality, numeric range, existence, `in`, and `like` operators for each key. Metadata is not exposed as part of the FEEL-accessible runtime value.

<p class="link-arrow">[Cluster variable metadata](/components/modeler/feel/cluster-variable/metadata.md)</p>

#### Dual-region ECS reference architecture

<!-- https://github.com/camunda/product-hub/issues/3552 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Camunda 8.10 adds a dual-region reference architecture for running the Orchestration Cluster and Connectors on AWS ECS with an RDBMS secondary storage such as Aurora Global Database.

The documentation covers the recommended topology, exporter configuration, and RDBMS replication setup, and includes step-by-step failover and failback procedures for active-active and active-passive two-region ECS environments.

<p class="link-arrow">[Dual-region ECS reference architecture](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region.md)</p>

#### Multi-tenancy support in SaaS

<!-- https://github.com/camunda/product-hub/issues/3244 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Camunda 8 SaaS now officially supports multi-tenancy via tenant identifiers, bringing the same logical tenant isolation model available in Self-Managed to SaaS clusters.

:::note
Multi-tenancy is available on SaaS clusters running generation **8.8 and later** — including existing 8.8 and 8.9 clusters. You do not need to upgrade to 8.10 to use this feature.
:::

- Owners and Admins can create, update, and delete tenants in Camunda Hub, and assign users, groups, and client credentials to them.
- Camunda Hub and Desktop Modeler support tenant-scoped deployments to multi-tenant clusters by specifying a tenant ID.
- Tenant usage is reflected in Camunda Hub reporting so org owners can monitor tenant consumption across a cluster.

Multi-tenancy is enabled at the cluster level. Process definitions, instances, and decisions are scoped to the tenant they were deployed to, keeping data isolated across teams and applications sharing a single cluster.

<p class="link-arrow">[Multi-tenancy](/components/concepts/multi-tenancy.md)</p>

#### New RDBMS version support

<!-- https://github.com/camunda/product-hub/issues/3589 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Camunda 8.10 adds support for new relational database versions. Operators running Self-Managed Camunda clusters can upgrade their database layer to the latest supported versions without disruption to running process instances.

New supported versions include Amazon Aurora PostgreSQL 18, MariaDB 12.3, Microsoft SQL Server 2025, and MySQL 9.7.

<p class="link-arrow">[RDBMS version support policy](/self-managed/concepts/databases/relational-db/rdbms-support-policy.md)</p>

#### Physical Tenant support

<!-- https://github.com/camunda/product-hub/issues/3639 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Camunda 8.10 introduces Physical Tenant support for RDBMS, enabling strong isolation across tenants.

- The REST API and gRPC API are exposed per Physical Tenant. `CamundaClient` supports tenant selection over both REST and gRPC.
- Web apps (Operate, Tasklist, and Admin) are accessible per Physical Tenant at `<baseurl>/physical-tenants/<physicalTenantId>/<webapp>`.
- Authentication is configurable as `basic auth` or OIDC at the cluster level, with support for multiple OIDC providers assigned to individual Physical Tenants.

<p class="link-arrow">[Physical Tenant isolation model](/self-managed/concepts/physical-tenants/index.md)</p>

<p class="link-arrow">[Set up two isolated Physical Tenants](/self-managed/concepts/physical-tenants/getting-started.md)</p>

#### Region-aware partition placement

<!-- https://github.com/camunda/product-hub/issues/3618 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Camunda 8.10 introduces region awareness to the Orchestration Cluster. Operators declare which region each broker belongs to using a topology label, and the engine uses those declarations to distribute partition replicas across regions, ensuring no single region holds a quorum for any partition.

Leader election priorities respect region boundaries, preferring region-local leaders under normal conditions and adjusting automatically when a region becomes unavailable. The same mechanism extends to availability zone or datacenter isolation using the same configuration.

<p class="link-arrow">[Orchestration Cluster configuration properties](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md)</p>

#### Select a DMN version with a FEEL expression

<!-- https://github.com/camunda/product-hub/issues/3501 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

You can now call a dynamically calculated version of a DMN decision from a BPMN business rule task by specifying the version with a FEEL expression.

<p class="link-arrow">[Business rule tasks](/components/modeler/bpmn/business-rule-tasks/business-rule-tasks.md#defining-a-task)</p>

## 8.10.0-alpha2

| Release date | Changelog(s)                                                                                                                                                                                 | Blog |
| :----------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--- |
| 09 June 2026 | <ul><li>[ Camunda 8 core ](https://github.com/camunda/camunda/releases/tag/8.10.0-alpha2)</li><li>[ Connectors ](https://github.com/camunda/connectors/releases/tag/8.10.0-alpha2)</li></ul> | -    |

### Agentic orchestration

#### Judge assertions in CPT JSON Test Cases

<!-- https://github.com/camunda/camunda/issues/46462 -->

<div class="release"><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--long" title="This feature affects Agentic orchestration">Agentic orchestration</span></div>

Camunda Process Test (CPT) now supports **judge assertions** in JSON test cases.

- Define judge assertions using [JSON test case instructions](/apis-tools/testing/json-test-cases.md#reference-instructions).
- Use a preconfigured judge from `camunda-container-runtime.properties` or Spring application properties depending on the test execution context.

#### Processes MCP Server

<div class="release"><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

<!-- https://github.com/camunda/product-hub/issues/3353, https://github.com/camunda/camunda/issues/48491 -->

AI agents can use the [Processes MCP Server](/apis-tools/processes-mcp/processes-mcp-overview.md) to discover and call deployed BPMN processes as [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) tools.

When you deploy a process with an MCP start event it is automatically registered as a callable tool. MCP clients connect to the `/mcp/processes` endpoint and can invoke any registered process, with the Orchestration Cluster starting a new process instance and immediately returning the process instance key.

The server also exposes [static tools](/apis-tools/processes-mcp/processes-mcp-static-tools.md) for inspecting running process instances, so agents can check variables, state, and incidents without switching servers.

#### Skills repository for pro-code AI enablement

<!-- https://github.com/camunda/product-hub/issues/3557 -->

<div class="release"><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--long" title="This feature affects Agentic orchestration">Agentic orchestration</span><span class="badge badge--medium" title="This feature is in early access">Early access</span></div>

The Camunda Skills repository toolset enables AI coding agents to build, validate, and configure Camunda artifacts. With the Skills installed, your AI agent can:

- Build and modify BPMN diagrams with a human-readable layout.
- Configure connectors using element templates (no raw XML).
- Generate form schemas with validation.
- Create and edit DMN decision tables.
- Run BPMN lint rules against generated diagrams.
- Scaffold and wire Camunda Process Test (CPT) integration tests.

### APIs & tools

#### Camunda 8 Run no longer requires Java

Camunda 8 Run now includes a bundled Java runtime. This means you no longer need to install OpenJDK or set `JAVA_HOME` before starting Camunda 8 Run.

<p class="link-arrow">[Camunda 8 Run](/self-managed/quickstart/developer-quickstart/c8run.md)</p>

#### FEEL evaluation with process instance key

<!-- https://github.com/camunda/product-hub/issues/3606 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Orchestration Cluster API">Orchestration Cluster API</span></div>

The `POST /v2/expression/evaluation` endpoint now optionally evaluates expressions in the context of:

- A process instance, via `processInstanceKey`.
- A flow node instance, via `elementInstanceKey`.

The endpoint:

- Combines process instance variables, element-local variables (for element scope), cluster variables, and optional request context into a single evaluation context.
- Enforces `EXPRESSION:EVALUATE` plus `PROCESS_DEFINITION:READ_PROCESS_INSTANCE` on the underlying process definition.
- Requires exactly one of `processInstanceKey` or `elementInstanceKey` (mutually exclusive); sending both returns `400 Bad Request`.

Behavior remains free from side effects and uses the same timeout and guardrails as the existing cluster-scope evaluation.

#### Removal of deprecated APIs, Zeebe Client, and Zeebe Process Test

<!-- https://github.com/camunda/product-hub/issues/2839 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Orchestration Cluster API">Orchestration Cluster API</span></div>

The deprecated Operate and Tasklist APIs are removed. Process data, task management, and operational queries are now served through the [Orchestration Cluster API](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md).

<p class="link-arrow">[Migrate to the Orchestration Cluster API](/apis-tools/migration-manuals/migrate-to-camunda-api.md)</p>

The Zeebe Client is removed and replaced by the [Camunda Java Client](/apis-tools/java-client/getting-started.md). This covers process deployment, message correlation, and job handling.

<p class="link-arrow">[Migrate to the Camunda Java Client](/apis-tools/migration-manuals/migrate-to-camunda-java-client.md)</p>

The Zeebe Process Test library is removed and replaced by [Camunda Process Test](/apis-tools/testing/getting-started.md). This provides richer assertions, Spring integration, and alignment with the Orchestration Cluster API surface.

### Camunda Hub

#### Low-code test CI/CD compatibility

<!-- https://github.com/camunda/product-hub/issues/3498 -->

Test files in Test Studio now use the same schema as Camunda Process Test (CPT). You can record a test in Test Studio and run it in your CI/CD pipeline through CPT without converting formats, and load CPT-authored test files into Test Studio to debug them visually.

- Use one JSON schema across Test Studio and CPT: record once, run anywhere.
- Existing Play test scenario files are migrated automatically to the new format.

<p class="link-arrow">[Test files](/components/hub/workspace/modeler/validation/test-files.md)</p>

### Desktop Modeler

#### Support for start forms in Desktop Modeler

<!-- https://github.com/camunda/product-hub/issues/2406 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

Desktop Modeler now supports defining form references on [none start events](/components/modeler/bpmn/none-events/none-events.md) in Camunda 8 BPMN models, matching the existing Camunda Hub capability.

You can configure start forms directly in Desktop Modeler's properties panel using:

- Camunda Form (linked): Reference a deployed Camunda Form by ID.
- Camunda Form (embedded): Embed form JSON in the BPMN diagram (deprecated).

Start forms can now be defined and edited in both modelers, ensuring a seamless experience when working with diagrams across Camunda Hub and Desktop Modeler.

### Helm chart deployment

#### Bitnami subcharts removed from the Helm chart

<!-- https://github.com/camunda/product-hub/issues/3554 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span></div>

The Camunda Helm chart no longer includes the bundled Bitnami subcharts for PostgreSQL, Elasticsearch, and Keycloak. Helm installations must connect to external infrastructure, such as managed databases and search services, Kubernetes operators, or customer-owned images.

If you still use Bitnami subcharts on 8.8 or 8.9, migrate to external or vendor-supported infrastructure on 8.9 before upgrading to 8.10; the 8.10 Helm chart has no Bitnami-based fallback. See the [release announcement](/reference/announcements-release-notes/8100/8100-announcements.md#bitnami-subcharts-removed-from-the-helm-chart) for details.

<p class="link-arrow">[Migrate from Bitnami subcharts](/self-managed/deployment/helm/operational-tasks/migration-from-bitnami/index.md)</p>

### Operate

#### Business ID visibility in Operate

<!-- https://github.com/camunda/product-hub/issues/3436 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Operate">Operate</span></div>

Business ID is now visible in Operate for process instances. The `businessId` field appears in the process instance list and the process instance details view.

<p class="link-arrow">[Business ID](/components/concepts/process-instance-creation.md#business-id)</p>

### Optimize

#### Scope-aware variable export configuration for Optimize

<!-- https://github.com/camunda/product-hub/issues/3435 -->

<div class="release"><span class="badge badge--medium" title="This feature affects Optimize">Optimize</span></div>

You can now configure variable export behavior by scope:

- You can enable or disable root (process instance) variables and local variables independently.
- You can exclude all local variables by default, while still allowing specific local variables by name pattern.
- Configuration integrates with the existing variable filtering mechanism, using consistent syntax and semantics.

Terminology aligns with Camunda 8 docs:

- **Root scope/process instance scope**: Variables visible across the process.
- **Local variables**: Variables defined in child scopes only.

With this, you can configure setups such as:

- Export only root variables for all processes.
- Export a curated subset of local variables (for example, `taskContextDisplayName` or specific local audit variables) without exposing all locals.

### Orchestration Cluster

#### Default RocksDB memory allocation strategy changed to `FRACTION`

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

The default RocksDB memory allocation strategy changes from `PARTITION` to `FRACTION`. RocksDB memory is now allocated as a fraction of total available memory (default `0.1`, or 10%) instead of scaling with the number of partitions per broker. This may result in a different amount of memory being allocated to RocksDB.

To keep the previous behavior, explicitly set the strategy to `PARTITION`. See the [release announcement](/reference/announcements-release-notes/8100/8100-announcements.md#rocksdb-memory-allocation-strategy) for more details.

<p class="link-arrow">[Zeebe memory allocation](/components/best-practices/architecture/sizing-self-managed.md#memory)</p>

#### Edit roles and tenants in Admin

<!-- https://github.com/camunda/product-hub/issues/3469, https://github.com/camunda/product-hub/issues/3470 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Admin">Admin</span></div>

You can now edit the name and description of a role or tenant directly in Admin, without deleting and re-creating it. Existing assignments stay in place.

- Default roles and the `<default>` tenant are system entities and cannot be edited.
- Role and tenant IDs cannot be changed after creation.

<ul>
  <li><span class="link-arrow">[Update a role](/components/admin/role.md#update-a-role)</span></li>
  <li><span class="link-arrow">[Update a tenant](/components/admin/tenant.md#update-a-tenant)</span></li>
</ul>

#### Multi-Instance activity execution listeners

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

<!-- https://github.com/camunda/product-hub/issues/3458 -->

Execution listeners can now be configured on the enclosing body of multi-instance activities. `beforeAll` listeners run once per multi-instance body activation, before the `inputCollection` is evaluated and inner instances are created, making listener-produced variables available to the body's `inputCollection` expression.

- Replicate Camunda 7 multi-instance and execution listener patterns without redesigning your process.
- Dynamically calculate collections using custom logic or external data before instance creation.

<p class="link-arrow">[`beforeAll` listeners](/components/concepts/execution-listeners.md#beforeall-listeners)</p>

## 8.10.0-alpha1

| Release date | Changelog(s)                                                                                                                                                                                 | Blog |
| :----------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--- |
| 13 May 2026  | <ul><li>[ Camunda 8 core ](https://github.com/camunda/camunda/releases/tag/8.10.0-alpha1)</li><li>[ Connectors ](https://github.com/camunda/connectors/releases/tag/8.10.0-alpha1)</li></ul> | -    |

### Agentic orchestration

#### AI Agent connector: Conversation storage SPI redesign

<!-- https://github.com/camunda/connectors/pull/6784 -->

<div class="release"><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--long" title="This feature affects Agentic orchestration">Agentic orchestration</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The conversation storage SPI used by [custom AI Agent storage backends](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-customization.md#custom-conversation-storage) has been redesigned. Built-in stores are migrated transparently; custom `ConversationStore` implementations must be updated.

See the [release announcement](/reference/announcements-release-notes/8100/8100-announcements.md#ai-agent-connector-spi-and-package-changes) for more details.

#### Camunda-provided LLM for SaaS

<!-- https://github.com/camunda/product-hub/issues/2883 -->

<div class="release"><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--long" title="This feature affects Agentic orchestration">Agentic orchestration</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span></div>

You can now run any AI Agent on Camunda 8 SaaS in minutes using the [Camunda-provided LLM](/components/agentic-orchestration/camunda-provided-llm.md), without wiring your own LLM credentials. Whether you start from a Camunda-provided agentic blueprint or build your own agent from scratch, the required credentials are populated automatically as cluster secrets, so there is little to no extra setup needed to get started.

The included budget is sufficient for hundreds or thousands of agent runs even on a trial account, depending on the model used. Enterprise organizations must explicitly enable the **Camunda Provided LLM** toggle in Camunda Hub, which is separate from the **AI-powered features** toggle.

This dramatically reduces time-to-first-running-agent by removing the need for external LLM infrastructure or credential setup on day one.

#### MCP start event element template

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

<!-- https://github.com/camunda/connectors/pull/6742 -->

The **MCP start event** element template is now available in Camunda Hub and Desktop Modeler. Apply it to a BPMN message start event to configure the process as an MCP tool with name, purpose, inputs, and usage guidance for LLMs.

See [MCP start event](/components/connectors/out-of-the-box-connectors/agentic-ai-mcp-start-event.md) for the full property reference.

#### Standalone evaluation assertions for judge and semantic similarity

<!-- https://github.com/camunda/camunda/issues/46130
https://github.com/camunda/camunda/issues/46130
https://github.com/camunda/camunda/issues/49548 -->

<div class="release"><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--long" title="This feature affects Agentic orchestration">Agentic orchestration</span></div>

Camunda Process Test now exposes **judge-based evaluation** and **semantic similarity evaluation** as standalone AssertJ assertions for arbitrary string values, without requiring process-variable assertions. Semantic similarity checks support configurable embedding models and thresholds, and both assertion types reuse the existing CamundaAssert configuration with optional local overrides.

### APIs & tools

#### In-memory OAuth credentials cache by default for the Java client

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects the Java client">Java client</span><span class="badge badge--medium" title="This feature affects the Spring SDK">Spring SDK</span></div>

<!-- https://github.com/camunda/camunda/issues/13124 -->

The Camunda Java client now caches OAuth credentials **in memory by default**. The file-based cache at `$HOME/.camunda/credentials` is no longer enabled out of the box and is available as an explicit opt-in.

Why this change:

- The previous default tried to create `$HOME/.camunda/credentials` on first use. In hardened container environments — non-root users (Kubernetes `securityContext.runAsUser`, OpenShift), read-only root filesystems, immutable images — this raised `AccessDeniedException`/`IOException` at first cache write. Affected users had to apply a non-obvious workaround (mount a writable volume and point an environment variable at it) just to get a client to start.
- Memory-only caching removes that footgun: clients work out of the box in any deployment topology, and the in-process token cache plus proactive refresh still avoid unnecessary token endpoint calls during a JVM's lifetime.
- The file cache had also been a source of latent corruption when multiple JVMs shared the same `$HOME`; making it opt-in restricts its use to deployments where persistence across restarts is genuinely needed.

How to opt in to the file-based cache (behavior identical to pre-8.10):

- Java client builder: `new OAuthCredentialsProviderBuilder().credentialsCachePath("/path/to/cache")`.
- Spring property: `camunda.client.auth.credentials-cache-path: /path/to/cache`.
- Environment variable: `CAMUNDA_CLIENT_CONFIG_PATH=/path/to/cache` (or `ZEEBE_CLIENT_CONFIG_PATH` for the legacy Zeebe client).

If you previously set `CAMUNDA_CLIENT_CONFIG_PATH` / `ZEEBE_CLIENT_CONFIG_PATH` only to work around the non-root container error, you can now remove that configuration and rely on the in-memory default.

<p class="link-arrow">[Spring Boot starter configuration](/apis-tools/camunda-spring-boot-starter/configuration.md#credentials-cache-path)</p>

### Camunda Hub

#### Cluster version selection for SaaS Orchestration Clusters

<!-- https://github.com/camunda/product-hub/issues/3582 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

You can now create new SaaS Orchestration Clusters on specific supported Camunda 8 minor and patch versions, including:

- The latest recommended versions (latest patch of each active minor)
- Other still-supported versions that you already run on existing clusters in the same organization.

#### Execution listener configurable header support

<!-- https://github.com/camunda/product-hub/issues/3450 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

Execution listeners now support configurable headers, aligned with service task job headers.

- In BPMN, execution listeners can define `<zeebe:taskHeaders>`. The headers are passed to the listener’s job worker alongside any base-element headers, with listener headers overriding on key conflicts.
- In Modeler, you can configure execution listener headers visually (name/value pairs) without editing BPMN XML.
- Listener workers can consume these headers as metadata and configuration parameters using the same patterns as service task job workers.

#### Usage & billing metrics for 2025 enterprise license model

<!-- https://github.com/camunda/product-hub/issues/3571 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

Camunda Hub and Accounts now support the 2025 enterprise license model.

- A new `licensing_model` attribute on `OrganizationMetaData` identifies if an enterprise organization is using the **2025** or **legacy** license model. If unset, it is treated as **legacy**.
- If you are an organization with `licensing_model = 2025`, your Usage and Billing views only show **Process Instance (PI)** metrics. **Decision Instance (DI)** and **Unique Task User (TU)** information is no longer shown. Legacy organizations continue to see the existing metric set.
- For enterprise (`salesplantype = enterprise`) organizations, the licensing model is shown in the organization details. Admins can edit this by selecting either **legacy** or **2025** via a modal action.
- The enterprise onboarding wizard now includes a license selection step (defaults to **2025**). The `ExternalOnboardingRouter` accepts an optional licensing model parameter (defaulting to **2025** if not provided).

### Helm chart deployment

<div class="release"><span class="badge badge--medium" title="This feature affects Helm charts">Helm charts</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span></div>

#### Host network support for Orchestration Cluster pods

<!-- https://github.com/camunda/camunda-platform-helm/pull/6210 -->

The 8.10 Helm chart adds `orchestration.hostNetwork` (default: `false`), which lets Orchestration Cluster pods share the host node's network namespace. This is useful in bare-metal or restricted network environments where pods must be reachable directly via the node IP rather than a cluster overlay network.

When `orchestration.hostNetwork` is set to `true` and `orchestration.dnsPolicy` is not set, the chart automatically uses `dnsPolicy: ClusterFirstWithHostNet` to preserve in-cluster DNS resolution. You can override this by setting `orchestration.dnsPolicy` explicitly.

```yaml
orchestration:
  hostNetwork: true
```

For details, see [configure pod networking](/self-managed/deployment/helm/configure/pod-networking.md).

### Integrations

#### Microsoft Teams routing and permission-aware task actions

<!-- https://github.com/camunda/product-hub/issues/3424 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Integrations">Integrations</span></div>

Camunda for Microsoft Teams now supports routing incident and task collaboration to private channels, shared channels, and group chats. Notifications and task actions in Teams now align with Camunda assignment and access rules, ensuring that only eligible users are notified and allowed to act.

### Intelligent document processing (IDP)

#### Support for ABBYY as an IDP Provider

<!-- https://github.com/camunda/product-hub/issues/3492 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Camunda IDP">IDP</span></div>

Camunda IDP now supports [ABBYY](https://www.abbyy.com/) as a document extraction provider.

### Operate

#### JSON display in Operate

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Operate">Operate</span></div>

<!-- https://github.com/camunda/product-hub/issues/3464 -->

Camunda 8.10 introduces an update to the JSON display functionality in Operate (SaaS).

You can now:

- Open JSON variables in a dedicated JSON viewer directly from the variables panel, without entering editing mode.
- View JSON values with consistent, easier to understand formatting.
- Copy full JSON variable values to the clipboard.
- Use the improved in-line variables display.

This change helps navigate more complex data during operations and troubleshooting.

### Orchestration Cluster

#### Cancel execution listener

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

<!-- https://github.com/camunda/product-hub/issues/2768 -->

Execution listeners now support a `cancel` event type on the process element. Cancel listeners run when a process instance is terminated — useful for cleanup, audit logging, or notifying external systems.

For details, see [`cancel` listeners](/components/concepts/execution-listeners.md#cancel-listeners).
