---
id: agentic-ai-aiagent-upgrade
sidebar_label: Upgrade AI Agent element templates
title: Upgrade AI Agent element templates
description: Move AI Agent Task and AI Agent Sub-process elements from the legacy to the new element templates.
---

<!--
DRAFT NOTES (remove before publishing). Markers below:
- DRAFT-MODELER-UI: no Modeler release offering template migration was found. Confirm the version and UI wording.
- DRAFT-C8CTL-PARITY: c8ctl reads only its own `metadata.migratesFrom` recipe, not the bpmn-js `migratesFrom` declarations.
  The c8ctl notes below describe the published recipe. Drop them if that recipe is aligned with the Modeler declarations.
- Shared reference: [#128 migration specification at commit 767414c](https://github.com/camunda/agentic-orchestration-pod/blob/767414cf51e358e71536cfc3f8138c310fa34a7b/initiatives/element-template-migration-tooling/hub-ai-agent-migration/hub-ai-agent-migration.specification.md).
  It confirms the shared library contract in 2.41.0, not c8ctl support or Hub/Desktop integration. Do not infer a c8ctl minimum version from the library release.
-->

Move AI Agent elements from the legacy element templates to the new ones. The new templates contain a migration recipe that carries your configuration over, including the model provider. In most cases you migrate, deploy, and run.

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

Use Modeler or c8ctl. Both carry your configuration over. They differ in a few details, noted under [With c8ctl](#upgrade-with-c8ctl). If Modeler migration is not available, you can [upgrade manually](#upgrade-manually-in-modeler).

**What the Modeler migration does for you:**

- Maps each legacy provider to its new provider and backend. See [provider mapping](#provider-mapping).
- Carries over credentials, supported endpoints, model, model parameters, headers, query parameters, timeouts, prompts, memory, limits, events, response settings, and AI Agent Task tool inputs.
- Selects the Anthropic API, Microsoft Foundry, or Custom backend from the stored legacy endpoint and normalizes applicable trailing `/v1` or `/anthropic/v1` suffixes.
- Keeps OpenAI-family providers on the Chat Completions API and leaves prompt caching off.

**What the Modeler migration does not do for you:**

- Resolve FEEL expressions or secrets when selecting a backend or normalizing an endpoint.
- Carry over a custom Vertex AI endpoint or resolve conflicts between an OpenAI-compatible API key and an `Authorization` header. See [edge cases](#edge-cases).
- Update the AI Agent Task's separate [tools sub-process](#ai-agent-task-tools-sub-process).
- Verify runtime behavior, produce a loss report, or deploy and test the new process version. See [deploy and run](#complete-the-upgrade).

If a required field is empty after the migration, Modeler marks it. Fill it in before you deploy.

#### In Modeler {#in-modeler}

<!-- DRAFT-MODELER-UI: confirm the minimum Modeler version for migration and the UI wording of the steps below. 5.51.0 is only confirmed for showing the new templates. -->

Requires a Modeler version that offers template migration, and the process execution platform version set to Camunda 8.10 or later. The new templates require Desktop Modeler 5.51.0 or later; earlier versions show them as **Not found**.

1. Select a legacy AI Agent element. The migration declaration requires legacy template version 13; if the element uses an earlier version, update it to version 13 first.
2. Apply the offered migration to the new AI Agent Task or AI Agent Sub-process template.
3. Review the listed next steps.

#### With c8ctl {#upgrade-with-c8ctl}

<!-- TODO: Update the minimum c8ctl version and migration behavior when c8ctl supports the new migration schema. -->

The existing c8ctl migration recipe requires [c8ctl](/apis-tools/c8ctl/getting-started.md#install) 4.6.1 or later. This does not confirm support for the new migration schema; verify c8ctl release details before documenting a minimum for that migration. Set the BPMN execution platform version (`modeler:executionPlatformVersion`) to Camunda 8.10 or later; c8ctl does not change this version.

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
- Elements below legacy version 12 are first updated to version 12. The report shows this step.
- The report marks moved values with `>` and recipe-set values with `set by recipe`. If it shows neither, c8ctl did not use the recipe. The report gives the reason, which is usually an outdated cache. Run `sync` and try again.
- c8ctl writes only if no values are lost. If the report lists dropped values, review them and use `--allow-lossy` to accept the loss, then restore any needed values after the upgrade.
- Add `--json` for machine-readable output. Run `c8ctl element-template update --help` for all options.

If c8ctl cannot use the recipe for an element, it copies only values with the same key. The report gives the reason, and writing the result requires `--allow-lossy`.

<!-- TODO: Replace this historical report with verified output from c8ctl using the new migration schema. Confirm version handling, report markers, and migration results. -->

This example shows a historical c8ctl dry-run report for an AI Agent Sub-process using legacy version 7 and Azure OpenAI. It uses the earlier c8ctl recipe, not the new migration schema. The reported intermediate and target versions, markers, and results may change:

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

<!-- DRAFT-C8CTL-PARITY: remove this list if the published c8ctl recipe is aligned with the Modeler declarations. -->

c8ctl differs from Modeler as follows. The report notes each difference.

- It turns on prompt caching for Anthropic and AWS Bedrock.
- It copies Anthropic endpoints as-is. Remove a trailing `/v1` or `/anthropic/v1` yourself.
- It moves a custom Google Vertex AI endpoint to a hidden field. See [Vertex AI custom endpoint](#edge-cases).

#### Upgrade manually in Modeler {#upgrade-manually-in-modeler}

If template migration is not available, you can apply the new template and re-enter the values manually:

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

The migration applies this mapping. Use it to read the report, or to configure the new template by hand if you apply it without the migration. Fields not listed keep their label and value. See [choose a provider and backend](agentic-ai-aiagent-model-providers.md#choose-a-provider-and-backend).

<a id="model-provider-configuration-mapping"></a>

| Legacy provider   | New provider / backend                         | Renamed or moved fields                                                                                                   |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| <a id="anthropic"></a>Anthropic | Anthropic / Anthropic API, Microsoft Foundry, or Custom, based on **Endpoint** | **Endpoint** → **API endpoint**, without a trailing `/v1` or `/anthropic/v1`; **Anthropic API key** → **API key** |
| <a id="aws-bedrock"></a><a id="migrating-to-aws-bedrock-converse"></a>AWS Bedrock | AWS Bedrock Converse | **Region** → **AWS region**; **Endpoint** → **Custom endpoint** |
| <a id="openai"></a>OpenAI | OpenAI / OpenAI API, **API**: Chat Completions | **Maximum completion tokens** → **Max completion tokens** |
| <a id="azure-openai"></a>Azure OpenAI | OpenAI / Microsoft Foundry, **API**: Chat Completions | **Endpoint** → **API endpoint**; **Model deployment name** → **Model**; **Maximum tokens** → **Max completion tokens**; **Client credentials** → **Entra ID: Client credentials** |
| <a id="openai-compatible"></a>OpenAI-compatible | OpenAI / Custom, **API**: Chat Completions | **Maximum completion tokens** → **Max completion tokens**; **Custom parameters** → **Body properties**; **API key** → **Authentication**: API key, or None if the key is empty |
| <a id="google-vertex-ai"></a>Google Vertex AI | Google Gemini / Enterprise Agent Platform (Vertex AI) | **Maximum output tokens** → **Maximum tokens** |

After the upgrade, you can opt in to new capabilities, such as **Effort**, **Thinking mode**, prompt caching, or the OpenAI **Responses** API (enter the token limit in **Max output tokens**). See [model providers](agentic-ai-aiagent-model-providers.md).

For a manual Anthropic upgrade, select **Microsoft Foundry (Azure)** for a Foundry endpoint (`*.azure.com`, `*.azure.us`, or `*.azure.cn`) and use the legacy Anthropic API key for **API key** authentication. Select **Custom / compatible endpoint** for another custom endpoint. The new template appends `/v1/messages`; for Foundry it also adds `/anthropic` if missing.

The Anthropic custom backend and OpenAI-compatible backend support OAuth 2.0 client credentials for gateways. Microsoft Foundry also supports **Entra ID: Managed identity** in Self-Managed and hybrid deployments, and an optional **Entra ID scope** override. In a multi-replica connectors runtime, each replica acquires and caches its own Entra ID token independently.

## Other changes {#other-changes-in-the-new-templates}

- <a id="agent-definition"></a>**Agent definition:** The new templates add a `zeebe:agentDefinition` extension element, so Camunda recognizes the element as an [agent definition](/components/agentic-orchestration/agent-definitions-and-instances.md). Nothing to configure.
- <a id="job-type-overrides"></a>**Job type overrides:** If you [override the AI Agent job types](agentic-ai-aiagent-customization.md), set the new variables too. Keep the legacy ones while legacy process definitions are deployed or running.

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

These apply to a small number of configurations. Check them if the agent does not behave as before.

<details>
<summary>OpenAI-compatible: both an API key and an <code>Authorization</code> header</summary>

In the legacy template, an `Authorization` header in **Headers** overrode the **API key**. The migration selects **Authentication** from the API key and keeps the header, so the credential that wins can change. Fix it after the migration:

- `Bearer <token>`: put `<token>`, without `Bearer `, in **API key**, and remove the `Authorization` header.
- Any other scheme, such as `Basic`: keep the header and set **Authentication** to **None**.

If the legacy API key was empty, the migration already selects **None** and keeps the header. Nothing to do.

</details>

<details>
<summary>Google Vertex AI: custom endpoint</summary>

The new template does not support a custom Vertex AI endpoint. Modeler does not carry it over, so requests go to the default endpoint for **Region**. c8ctl moves it to a hidden field, which is not a supported configuration. If your endpoint was the regional default, nothing changes. Otherwise:

- Forward proxy: configure the connectors runtime HTTP proxy instead.
- Private hostname for Google APIs: resolve the default `*aiplatform.googleapis.com` host to your private endpoint through DNS. See [Private Service Connect for Google APIs](https://cloud.google.com/vpc/docs/configure-private-service-connect-apis).
- Neither works: keep the element on the legacy template.

</details>

<details>
<summary>Anthropic: endpoint from a secret or FEEL expression</summary>

The migration chooses the backend from the endpoint text without resolving secrets or FEEL. A Microsoft Foundry endpoint that is only visible at runtime is migrated to the **Custom** backend. A `/v1` suffix appended inside a FEEL expression is removed when it is visible in the expression, but not when it comes from the secret value. If the endpoint resolves to Foundry, change **Backend** to **Microsoft Foundry (Azure)**. Make sure the resolved endpoint has no trailing `/v1` or `/anthropic/v1`.

</details>

<details>
<summary>OpenAI-compatible: request path</summary>

The new template appends `/chat/completions` to **API endpoint**. If your gateway expects a different path, adjust **API endpoint**.

</details>

<a id="migrating-to-anthropic--aws-bedrock-mantle"></a>

<details>
<summary>AWS Bedrock: run Claude on Bedrock Mantle</summary>

The migration keeps Bedrock elements on **AWS Bedrock Converse**. To use Anthropic-specific features for Claude models, switch by hand to **Anthropic** with the **AWS Bedrock Mantle** backend:

- **Custom endpoint** expects the full Mantle base URL, including `/anthropic`, for example `https://your-vpce-host/anthropic`.
- **Model** uses Anthropic model IDs, not Bedrock model IDs. See the [Claude models overview](https://docs.anthropic.com/en/docs/about-claude/models/all-models).
- Mantle needs a different IAM policy than Bedrock Runtime. Update it before you switch. Otherwise, the first call fails with a permission error.

</details>
