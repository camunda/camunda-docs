---
id: agentic-ai-aiagent-upgrade
sidebar_label: Upgrade AI Agent element templates
title: Upgrade AI Agent element templates
description: Move AI Agent Task and AI Agent Sub-process elements from the legacy to the new element templates.
---

<!--
DRAFT NOTES (remove before publishing). The proposed shared migration is tracked in [Connectors issue #10548](https://github.com/camunda/connectors/issues/10548). It depends on [#11238](https://github.com/camunda/connectors/pull/11238) to expose the existing Vertex endpoint as an editable property. c8ctl's shared-engine cutover is paused in [c8ctl issue #775](https://github.com/camunda/c8ctl/issues/775): library 2.41.0 ships `updatePaths` but not the `./migration` export c8ctl needs. Do not describe the proposed migration as available in Modeler or c8ctl, and do not infer a c8ctl minimum version from the library release. See the [shared #128 migration specification at commit 3c022e3](https://github.com/camunda/agentic-orchestration-pod/blob/3c022e3b32e4cfeef9ce45f8c82f73ae515af773/initiatives/element-template-migration-tooling/hub-ai-agent-migration/hub-ai-agent-migration.specification.md).
-->

Move AI Agent elements from the legacy element templates to the new ones, and migrate their model provider configurations. The current c8ctl recipe and manual template replacement are available now. A shared migration is in development; its availability in Modeler and c8ctl is not confirmed.

## Legacy and new element templates

Camunda 8.10 provides two generations of AI Agent element templates. Each generation runs on its own job type.

| Element              | Generation | Element template ID                                      | Job type                                    |
| -------------------- | ---------- | -------------------------------------------------------- | ------------------------------------------- |
| AI Agent Task        | Legacy     | `io.camunda.connectors.agenticai.aiagent.v1`             | `io.camunda.agenticai:aiagent:1`            |
| AI Agent Task        | New        | `io.camunda.connectors.agenticai.ai-agent-task.v2`       | `io.camunda.agenticai:aiagent:task:2`       |
| AI Agent Sub-process | Legacy     | `io.camunda.connectors.agenticai.aiagent.jobworker.v1`   | `io.camunda.agenticai:aiagent-job-worker:1` |
| AI Agent Sub-process | New        | `io.camunda.connectors.agenticai.ai-agent-subprocess.v2` | `io.camunda.agenticai:aiagent:subprocess:2` |

For hybrid templates, add the `-hybrid` suffix to both IDs.

The job type in a deployed process definition determines which connector implementation executes the element. A definition deployed with a legacy template keeps using the legacy job type until you deploy a new version.

## Why upgrade

The legacy templates are deprecated in 8.10. They keep working, but they receive no new provider capabilities. The new templates add:

- Reasoning configuration: Anthropic **Effort**/**Thinking mode**, OpenAI **Effort**, Google Gemini **Thinking budget**/**Thinking level**.
- Prompt caching for Anthropic and AWS Bedrock Converse.
- More backends: [AWS Bedrock Mantle](agentic-ai-aiagent-model-providers.md#anthropic) for Claude, the [Google Gemini API](agentic-ai-aiagent-model-providers.md#google-gemini), and Microsoft Foundry for both OpenAI and Anthropic models.
- A [custom chat model provider](agentic-ai-aiagent-model-providers.md#custom-implementation) for Self-Managed and hybrid deployments.

New AI Agent implementations should use the new templates directly.

## Upgrade {#how-to-upgrade}

### 1. Migrate the elements

Today, use [c8ctl's existing migration recipe](#upgrade-with-c8ctl) or [upgrade manually in Modeler](#upgrade-manually-in-modeler). The shared migration described below is planned, not confirmed as available in either product.

#### Planned shared migration

Connectors is developing a shared migration using the `updatePaths` contract. The expected mappings and manual Anthropic follow-up below describe that work, not a released Modeler or c8ctl feature. See the [Connectors implementation issue](https://github.com/camunda/connectors/issues/10548) and the [Vertex endpoint prerequisite](https://github.com/camunda/connectors/pull/11238).

The proposed migration carries common provider settings, saved system prompts (including the legacy default), user prompts, memory, limits, output settings, and AI Agent Task tool inputs. It copies FEEL expressions and secret references as stored text; it does not resolve them. Migrated Anthropic and Bedrock configurations keep prompt caching off. This does not change the default for newly configured v2 templates.

The migration does not deploy workers or process definitions, migrate running instances, or establish runtime equivalence. After the feature is released, follow [deploy and run](#complete-the-upgrade) and review any manual changes.

Migration is not limited to v1@13. It targets the latest loaded legacy template without a minimum source-version bound; v1@13 is the reference test case, and earlier available versions may also be offered migration after source updates. Verify historical-version coverage before relying on migration for an older template.

#### In Modeler {#in-modeler}

Modeler integration and release availability have not been verified. Standalone browser tests against `bpmn-js-element-templates` 2.41.0 do not establish support in a shipped Desktop Modeler or Hub release. Verify the bundled version and product integration before describing the shared migration as available. The new templates themselves require Desktop Modeler 5.51.0 or later; earlier versions show them as **Not found**.

#### With c8ctl {#upgrade-with-c8ctl}

The current c8ctl migration uses the older `metadata.migratesFrom` recipe, not the shared `updatePaths` declaration. Its shared-engine cutover is paused in [c8ctl issue #775](https://github.com/camunda/c8ctl/issues/775). Library 2.41.0 ships `updatePaths` but does not export `./migration`, so c8ctl cannot yet use the shared engine. c8ctl 4.6.1 or later is required for this existing recipe only; this is not a minimum-version claim for the planned shared migration. Set the BPMN execution platform version (`modeler:executionPlatformVersion`) to Camunda 8.10 or later; c8ctl does not change this version.

1. Refresh the local template cache:

   ```shell
   c8ctl element-template sync
   ```

2. Preview the upgrade. The `--dry-run` option prints a report and does not change the file:

   ```shell
   c8ctl element-template update io.camunda.connectors.agenticai.aiagent.jobworker.v1 process.bpmn \
     --to io.camunda.connectors.agenticai.ai-agent-subprocess.v2 --dry-run
   ```

3. Read the report for each element. It lists added, changed, moved, and dropped values, and any notes from the recipe.
4. Apply the upgrade:

   ```shell
   c8ctl element-template update io.camunda.connectors.agenticai.aiagent.jobworker.v1 process.bpmn \
     --to io.camunda.connectors.agenticai.ai-agent-subprocess.v2 --in-place
   ```

- One command handles one legacy template ID. If the file also has AI Agent Task elements, run it again with `io.camunda.connectors.agenticai.aiagent.v1` and `--to io.camunda.connectors.agenticai.ai-agent-task.v2`.
- To migrate a single element, add its ID before the file: `update <legacy-id> <element-id> process.bpmn --to <new-id>`.
- The current c8ctl recipe accepts legacy version 12 or later. Elements below version 12 are first updated to version 12.
- The report marks moved values with `>` and recipe-set values with `set by recipe`. If it shows neither, c8ctl did not use the recipe. The report gives the reason, which is usually an outdated cache. Run `sync` and try again.
- c8ctl writes only if no values are lost. If the report lists dropped values, review them and use `--allow-lossy` to accept the loss, then restore any needed values after the upgrade.
- Add `--json` for machine-readable output. Run `c8ctl element-template update --help` for all options.

If c8ctl cannot use the recipe for an element, it copies only values with the same key. The report gives the reason, and writing the result requires `--allow-lossy`.

<!-- This is a historical report, not a current c8ctl output example. Its target version and result are outdated. -->

This historical c8ctl dry-run report for an AI Agent Sub-process using legacy version 7 and Azure OpenAI shows the earlier recipe's output. It does not represent the current published target template version or the planned shared migration. Read the current dry-run report for the result:

```text
AI Agent (AI_Agent)
  AI Agent Sub-process v7  →  AI Agent Sub-process v1
  io.camunda.connectors.agenticai.aiagent.jobworker.v1@7 → io.camunda.connectors.agenticai.ai-agent-subprocess.v2@1
  recipe: embedded in io.camunda.connectors.agenticai.ai-agent-subprocess.v2
  The element is on v7, which is too old for this recipe. Updating it to v12 first.

  Model provider
  ~ Provider               Azure OpenAI → OpenAI [openai]          set by recipe
  + API                    Chat Completions [completions]          set by recipe
  + Backend                Microsoft Foundry (Azure) [foundry]     set by recipe
  > API endpoint           https://your-resource.openai.azure.com  was Endpoint
  > Authentication         Entra ID: Client credentials
  > Client ID              your-client-id
  > Client secret          [REDACTED]
  > Tenant ID              your-tenant-id
    keys renamed: provider.azureOpenAi.authentication.* → provider.openai.backend.foundry.authentication.* (4)

  Model
  > Model                  gpt-6-sol                               was Model deployment name
  + Effort                 default [modelDefault]                  template default

  Model options
  > Max completion tokens  =4096                                   was Model › Maximum tokens
  > Temperature            =1                                      was Model › Temperature
  > top P                  =1                                      was Model › top P

  ✅ 13 updated, 16 kept unchanged, 0 lost

1 element updated. Dry run: nothing was written.
```

The existing c8ctl recipe differs from the planned shared migration:

- It turns on prompt caching for Anthropic and AWS Bedrock.
- It copies Anthropic endpoints as-is. Remove a trailing `/v1` or `/anthropic/v1` yourself.
- It moves a custom Google Vertex AI endpoint to a hidden field. The draft prerequisite [#11238](https://github.com/camunda/connectors/pull/11238) proposes exposing that existing setting as an optional editable field; it is not yet available.

#### Upgrade manually in Modeler {#upgrade-manually-in-modeler}

Until an editor migration is available, apply the new template and re-enter the values manually:

1. Open the element in [Camunda Hub](/components/hub/workspace/modeler/index.md) or [Desktop Modeler](/components/modeler/desktop-modeler/index.md), and set the process execution platform version to Camunda 8.10 or later.
2. Select the element, choose **Change element**, and apply the new **AI Agent Task** or **AI Agent Sub-process** template.
3. Re-enter the model provider configuration using the [provider mapping](#provider-mapping).
4. Review the rest of the configuration, including tools, memory, limits, response, and error handling, and re-enter any values as needed.

### 2. Deploy and run {#complete-the-upgrade}

1. Make sure a connectors runtime with the new AI Agent job worker is available.
2. AI Agent Task only: [update the tools sub-process](#ai-agent-task-tools-sub-process).
3. Deploy the new process version to a non-production environment. Run a representative prompt and tool call, and check authentication, endpoint, and model behavior. See [testing process definitions](/components/best-practices/development/testing-process-definitions.md).
4. If the agent does not behave as before, see [edge cases](#edge-cases).
5. Promote the new version to production.

Deployed process definitions and their running instances keep using the legacy job type. Keep the legacy job worker running while they need it. The earlier process version remains your rollback path.

### AI Agent Task: tools sub-process

The AI Agent Task references a separate ad-hoc sub-process for its tools. Neither the new template nor the migration changes that sub-process. Update it by hand:

1. In **Extension properties**, add `io.camunda.agenticai.toolContainer` with the value `true`. This enables Modeler's agent tool features, such as linting and autofill. See [declare a sub-process as agentic](/components/modeler/reference/modeling-guidance/rules/agent-fromai-contract.md#declare-a-sub-process-as-agentic).
2. Set the multi-instance **Output element** to:

   ```feel
   {
     id: toolCall._meta.id,
     name: toolCall._meta.name,
     content: toolCallResult,
     completedAt: now()
   }
   ```

   Without `completedAt`, the connector uses the time it processes the results, which can be later than the actual completion time for slow or parallel tool calls.

The AI Agent Sub-process manages its own ad-hoc sub-process and needs no extra step.

## Provider mapping

The planned shared migration is expected to apply this mapping. It is not yet available. Use the field names to configure the new template manually. Fields not listed keep their label and value. See [choose a provider and backend](agentic-ai-aiagent-model-providers.md#choose-a-provider-and-backend).

<a id="model-provider-configuration-mapping"></a>

| Legacy provider   | New provider / backend                         | Renamed or moved fields                                                                                                   |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| <a id="anthropic"></a>Anthropic | Anthropic / Anthropic API when no endpoint is set; Custom for explicit endpoints | **Endpoint** → **API endpoint**; **Anthropic API key** → **API key** |
| <a id="aws-bedrock"></a><a id="migrating-to-aws-bedrock-converse"></a>AWS Bedrock | AWS Bedrock Converse | **Region** → **AWS region**; **Endpoint** → **Custom endpoint** |
| <a id="openai"></a>OpenAI | OpenAI / OpenAI API, **API**: Chat Completions | **Maximum completion tokens** → **Max completion tokens** |
| <a id="azure-openai"></a>Azure OpenAI | OpenAI / Microsoft Foundry, **API**: Chat Completions | **Endpoint** → **API endpoint**; **Model deployment name** → **Model**; **Maximum tokens** → **Max completion tokens**; **Client credentials** → **Entra ID: Client credentials** |
| <a id="openai-compatible"></a>OpenAI-compatible | OpenAI / Custom, **API**: Chat Completions | **Maximum completion tokens** → **Max completion tokens**; **Custom parameters** → **Body properties**; **API key** → **Authentication**: API key, or None if the key is empty |
| <a id="google-vertex-ai"></a>Google Vertex AI | Google Gemini / Enterprise Agent Platform (Vertex AI) | **Maximum output tokens** → **Maximum tokens**; the custom endpoint is expected to carry over when prerequisite [#11238](https://github.com/camunda/connectors/pull/11238) is available |

After the upgrade, you can opt in to new capabilities, such as **Effort**, **Thinking mode**, prompt caching, or the OpenAI **Responses** API (enter the token limit in **Max output tokens**). See [model providers](agentic-ai-aiagent-model-providers.md).

#### Anthropic endpoint follow-up

The planned migration does not resolve endpoint expressions or secrets. Review explicit Anthropic endpoints after migration:

| Legacy Anthropic endpoint | Expected migration and manual follow-up |
| --- | --- |
| No explicit endpoint | Uses the Anthropic API backend and carries over the API key. |
| Public API URL, such as `https://api.anthropic.com` | Migrates as Custom. Select **Anthropic API**. |
| Microsoft Foundry URL | Migrates as Custom. Select **Microsoft Foundry (Azure)**, use the resource URL without `/anthropic/v1`, and re-enter the API key or secret reference. |
| Other custom URL | Remains Custom. Remove a redundant trailing `/v1`, because the new template appends `/v1/messages`. Adjust any appended suffix in a FEEL expression manually. |

The Anthropic custom backend and OpenAI-compatible backend support OAuth 2.0 client credentials for gateways. Microsoft Foundry also supports **Entra ID: Managed identity** in Self-Managed and hybrid deployments, and an optional **Entra ID scope** override. In a multi-replica connectors runtime, each replica acquires and caches its own Entra ID token independently.

## Other changes {#other-changes-in-the-new-templates}

- <a id="agent-definition"></a>**Agent definition:** The new templates add a `zeebe:agentDefinition` extension element, so Camunda recognizes the element as an [agent definition](/components/agentic-orchestration/agent-definitions-and-instances.md). Nothing to configure.
- <a id="job-type-overrides"></a>**Job type overrides:** Standard v1 worker types map to their v2 equivalents. Keep the v1 workers while legacy definitions or instances still use them. For Hybrid templates, preserve custom job types and configure the v2 worker to use the same custom type.

  | Element              | Legacy variable                      | New variable                         |
  | -------------------- | ------------------------------------ | ------------------------------------ |
  | AI Agent Task        | `CONNECTOR_AI_AGENT_TYPE`            | `CONNECTOR_AI_AGENT_TASK_TYPE`       |
  | AI Agent Sub-process | `CONNECTOR_AI_AGENT_JOB_WORKER_TYPE` | `CONNECTOR_AI_AGENT_SUBPROCESS_TYPE` |

  The element template must reference the same custom job type as the new worker.

- <a id="custom-extensions"></a>**Custom extensions:** If you extend the connector with a custom conversation store or chat model, the Java APIs changed. See the [breaking changes for custom extensions](https://github.com/camunda/connectors/blob/stable/8.10/connectors/agentic-ai/docs/breaking-changes.md).

## Stay on the legacy templates

To update elements to the newest legacy version without switching templates, run `sync`, then `update` without `--to`:

```shell
c8ctl element-template update io.camunda.connectors.agenticai.aiagent.jobworker.v1 process.bpmn --in-place
```

The execution platform version determines which legacy template versions are compatible. The elements keep the legacy job type. The report shows the deprecation and the new template target for a later upgrade.

## Edge cases

The Anthropic endpoint table records the accepted follow-up for the planned migration. The other cases identify behavior that still needs validation; they are not claims that the migration handles those configurations. Check them during testing before you deploy to production.

<details>
<summary>AI Agent Task: literal system prompt in an 8.9 fixture</summary>

In the tested 8.9 AI Agent Task fixture, `data.systemPrompt.prompt` contains literal text. Browser tests with `bpmn-js-element-templates` 2.41.0 reproduce the retained same-binding migration hint rewriting it as an unquoted FEEL expression, which Zeebe rejects at deployment. Removing the hint preserves the literal but replaces the saved legacy default with the v2 default, so the hint remains.

For this fixture, replace the migrated value with a FEEL string expression such as `="You are a helpful assistant."`, using the intended prompt text. Camunda Process Test (CPT) passed five Task and five Sub-process cases, including the corrected migrated Task and an unchanged FEEL-prompt migrated Sub-process tested with WireMock. These results cover the tested cases on `bpmn-js-element-templates` 2.41.0 only; they do not establish support in a shipped Desktop Modeler or Hub release.

</details>

<details>
<summary>OpenAI-compatible: both an API key and an <code>Authorization</code> header</summary>

The migration review has not established how conflicting API key and `Authorization` header values behave for every configuration. Check both fields after migration and test the resulting authentication before deployment.

</details>

<details>
<summary>Google Vertex AI: custom endpoint</summary>

The v2 runtime supports a custom Vertex AI endpoint, but its template field is currently hidden. The proposed prerequisite [#11238](https://github.com/camunda/connectors/pull/11238) exposes the existing setting as an optional editable field; until it is merged and released, do not assume the field is available in Modeler. The planned migration depends on this prerequisite to preserve a custom endpoint. c8ctl's existing recipe moves the value to the hidden field. If your custom endpoint is not the regional default:

- Forward proxy: configure the connectors runtime HTTP proxy instead.
- Private hostname for Google APIs: resolve the default `*aiplatform.googleapis.com` host to your private endpoint through DNS. See [Private Service Connect for Google APIs](https://cloud.google.com/vpc/docs/configure-private-service-connect-apis).
- Neither works: keep the element on the legacy template.

</details>

<details>
<summary>Anthropic: endpoint from a secret or FEEL expression</summary>

The migration copies expressions and secret references as stored text; it does not resolve them to choose a backend. Use the [Anthropic endpoint follow-up](#anthropic-endpoint-follow-up) to correct the backend or endpoint after migration.

</details>

<details>
<summary>OpenAI-compatible: request path</summary>

The new template appends `/chat/completions` to **API endpoint**. Verify that your gateway expects this path; adjust **API endpoint** if needed.

</details>

<a id="migrating-to-anthropic--aws-bedrock-mantle"></a>

<details>
<summary>AWS Bedrock: run Claude on Bedrock Mantle</summary>

The migration keeps Bedrock elements on **AWS Bedrock Converse**. To use Anthropic-specific features for Claude models, switch by hand to **Anthropic** with the **AWS Bedrock Mantle** backend:

- **Custom endpoint** expects the full Mantle base URL, including `/anthropic`, for example `https://your-vpce-host/anthropic`.
- **Model** uses Anthropic model IDs, not Bedrock model IDs. See the [Claude models overview](https://docs.anthropic.com/en/docs/about-claude/models/all-models).
- Mantle needs a different IAM policy than Bedrock Runtime. Update it before you switch. Otherwise, the first call fails with a permission error.

</details>
