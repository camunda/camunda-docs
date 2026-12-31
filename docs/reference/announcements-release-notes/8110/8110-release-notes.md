---
id: 8110-release-notes
title: "8.11 Release notes"
sidebar_label: Release notes
description: "Release notes for new features included in the 8.11 minor release, including alpha feature releases."
keywords: ["8.11 release notes", "release notes for 8.11", "release notes"]
page_rank: 90
---

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

<!--
## 8.11.0-alpha4

| Release date    | Changelog(s)                                                                                                                                                                                 |
| :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| To be announced | <ul><li>[ Camunda 8 core ](https://github.com/camunda/camunda/releases/tag/8.11.0-alpha4)</li><li>[ Connectors ](https://github.com/camunda/connectors/releases/tag/8.11.0-alpha4)</li></ul> |

### Connectors

#### Intercom connector

Issue: https://github.com/camunda/connectors/issues/10928

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The new Intercom connector manages Intercom contacts, conversations, messages, and tickets from your processes. For example, register a customer, read a conversation and pass it to an AI agent, reply or route it to a team, or open a ticket for back-office work and set its state as the process moves on.

Authenticate with a reusable Intercom credential, which holds the access token and the region of your workspace, or with an access token on the task.

<p class="link-arrow">[Intercom connector](/components/connectors/out-of-the-box-connectors/intercom.md)</p>
-->

<!--
## 8.11.0-alpha3

| Release date    | Changelog(s)                                                                                                                                                                                 |
| :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| To be announced | <ul><li>[ Camunda 8 core ](https://github.com/camunda/camunda/releases/tag/8.11.0-alpha3)</li><li>[ Connectors ](https://github.com/camunda/connectors/releases/tag/8.11.0-alpha3)</li></ul> |

### Agentic orchestration

#### AI Agent connector: document references and document tools

Issue: https://github.com/camunda/connectors/issues/7781

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Agentic orchestration">Agentic orchestration</span><span class="badge badge--medium" title="This feature affects AI agents">AI agents</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

AI agents now work with documents by reference. Instead of reading every document from the user prompt, tool results, and events, the model sees a short reference with the file name and type, and loads the content only when it needs it. This lets an agent handle large or many documents without filling its context window.

- Tools can take documents as parameters with the new `fromAi` type `document`. The model selects a document it knows, and the tool receives the Camunda document.
- Agents can return documents with their final response. The process reads them from `responseDocuments`.
- The new **Document delivery** field in the **User prompt** group of the AI Agent Sub-process and AI Agent Task element templates controls how documents of the user prompt are delivered to the model.
- Updating an element to the new element template version enables document references for new agent instances. Running agent instances keep their behavior.

<p class="link-arrow">[AI Agent document support](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent-documents.md)</p>

### Connectors

#### Snowflake connector

Issue: https://github.com/camunda/connectors/issues/10897

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The new Snowflake connector runs SQL statements on Snowflake from your processes, so you can look up data before a decision or write a process result back to a table. Pass process variables as bind variables, and read the result of long-running statements asynchronously.

Authenticate with a reusable Snowflake credential, which holds the account URL and access token, or with a programmatic access token or External OAuth access token on the task.

<p class="link-arrow">[Snowflake connector](/components/connectors/out-of-the-box-connectors/snowflake.md)</p>

#### Notion connector

Issue: https://github.com/camunda/connectors/issues/10929

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The new Notion connector creates, updates, finds, and reads Notion pages and database items from your processes, and adds content and comments to pages. For example, add a database item for each new employee, set the status of an item, or pass the content of a page to an AI agent as Markdown.

Authenticate with a reusable Notion credential or with an access token on the task. The connector accepts a Notion personal access token or an internal connection token.

<p class="link-arrow">[Notion connector](/components/connectors/out-of-the-box-connectors/notion.md)</p>

#### AWS Context connector

Issue: https://github.com/camunda/connectors/issues/11444

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The new AWS Context connector reads from an AWS Context agent context and sends corrections back to it from your processes. Search for entities, traverse the graph, ask a question and get an answer with citations, or run a read-only SQL query over connected AWS Glue Data Catalog tables.

To keep the agent context accurate, send a change set with a correction or new definition, then let a curator review, accept, or reject the curation proposal in a human-in-the-loop step. Authenticate with a saved AWS credential, an access key and secret key, or the default credentials chain in hybrid and Self-Managed setups.

<p class="link-arrow">[AWS Context connector](/components/connectors/out-of-the-box-connectors/aws-context.md)</p>

#### PagerDuty connector

Issue: https://github.com/camunda/connectors/issues/10930

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The new PagerDuty connector creates, finds, and updates PagerDuty incidents from your processes. You can also add notes, post status updates, request more responders, and find who is on call.

Authenticate with a reusable PagerDuty credential or with a REST API key on the task, and choose the US or EU service region.

<p class="link-arrow">[PagerDuty connector](/components/connectors/out-of-the-box-connectors/pagerduty.md)</p>

### Hub

#### Validate credentials through the cluster

<!-- https://github.com/camunda/camunda-hub/issues/31253 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

On a cluster on 8.11.0-alpha3 or later, Camunda Hub validates a credential on the **Review** step through the cluster, so validation also reaches hybrid connector runtimes that Hub can't connect to. The check runs with your own identity and needs `PROBE:CREATE` and `SECRET:READ` on the cluster.

The modeling interface runs the same check against the connected cluster. A credential selected on a connector task that fails shows a warning on its credential field, on the canvas, and in the **Problems** panel. The credential dialog shows whether the connection works as you enter values. Neither blocks saving or deployment.

<ul>
  <li><span class="link-arrow">[Validate a credential](/components/hub/organization/credentials/index.md#validate-a-credential)</span></li>
  <li><span class="link-arrow">[Check whether a credential works in the modeling interface](/components/hub/organization/credentials/modeling-interface.md#check-whether-a-credential-works)</span></li>
</ul>

### Orchestration Cluster

#### Resolve secrets from Azure Key Vault

Issues: https://github.com/camunda/camunda/issues/67748, https://github.com/camunda/camunda/issues/67204

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Centralized secret resolution adds an Azure Key Vault store that resolves `camunda.secrets.<name>` references from secrets in an Azure Key Vault. The store signs in with workload identity on AKS, a managed identity, or a service principal, and never stores a credential in its configuration. Each Physical Tenant can use its own vault and identity.

Read each reference from its own Key Vault secret, or switch to container mode to read every reference from the fields of one JSON secret, which reduces Key Vault calls and allows names Key Vault doesn't accept, such as `API_KEY`. Disabled, expired, and not-yet-active secrets are refused.

`POST /v2/secrets/list` and the Java client's list secrets command now accept a status filter, so you can find disabled, expired, or not-yet-active secrets.

<ul>
  <li><span class="link-arrow">[Azure Key Vault store configuration](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#azure-key-vault-store)</span></li>
  <li><span class="link-arrow">[Set up Azure workload identity on AKS](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#set-up-azure-workload-identity-on-aks)</span></li>
  <li><span class="link-arrow">[Filter secrets by status](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-secrets.md#filter-by-status)</span></li>
</ul>

#### Probes (alpha)

<!-- https://github.com/camunda/product-hub/issues/3433 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster API">Orchestration Cluster API</span></div>

A probe sends a short request to a worker through the cluster and returns the worker's answer in the same HTTP request. Clients create probes with `POST /v2/probes`, and workers collect them by long polling with `POST /v2/probes/activation` and answer with `POST /v2/probes/{probeKey}/answer`. The cluster injects the secret values a probe's input references, as for jobs. The new `PROBE` resource type has the `CREATE` and `ANSWER` permissions, and the Java client adds `newCreateProbeCommand()` and `newProbeWorker()`.

Connector runtimes use probes to answer credential validation from Camunda Hub.

<ul>
  <li><span class="link-arrow">[Probes](/components/concepts/probes.md)</span></li>
  <li><span class="link-arrow">[Probes in the Orchestration Cluster REST API](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-probes.md)</span></li>
  <li><span class="link-arrow">[Probes in the Java client](/apis-tools/java-client/probes.md)</span></li>
</ul>

## 8.11.0-alpha2

| Release date    | Changelog(s)                                                                                                                                                                                 |
| :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8 December 2026 | <ul><li>[ Camunda 8 core ](https://github.com/camunda/camunda/releases/tag/8.11.0-alpha2)</li><li>[ Connectors ](https://github.com/camunda/connectors/releases/tag/8.11.0-alpha2)</li></ul> |

### Connectors

#### ElevenLabs connector

<!-- https://github.com/camunda/connectors/issues/10769 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The new ElevenLabs connector generates speech from text, transcribes audio, and lets ElevenLabs voice agents call a list of phone numbers from your processes. Generated speech is stored as a document, so you can pass it to other tasks, such as **Transcribe audio** or an email connector.

Authenticate with a reusable ElevenLabs credential or an API key, and choose the global ElevenLabs endpoint or a data residency endpoint.

<p class="link-arrow">[ElevenLabs connector](/components/connectors/out-of-the-box-connectors/elevenlabs.md)</p>

#### Google Drive, Google Sheets, and Google Gemini connectors: service account key

<!-- https://github.com/camunda/connectors/issues/10621 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The Google Drive, Google Sheets, and Google Gemini connectors can now authenticate with the JSON key of a Google service account. A bearer token expires after an hour, but the connector renews the access token for a service account key itself, so processes can run unattended. Select **Service account key** as the authentication type on the task or in a reusable Google credential.

For Google Drive and Google Sheets, share the files and folders the connector uses with the email address of the service account. A service account has no Google Drive storage of its own, so it cannot create files with content in a folder owned by a user, and the Google Sheets **Create spreadsheet** operation is not supported.

<ul>
  <li><span class="link-arrow">[Google Drive connector](/components/connectors/out-of-the-box-connectors/googledrive.md#service-account-key)</span></li>
  <li><span class="link-arrow">[Google Sheets connector](/components/connectors/out-of-the-box-connectors/google-sheets.md#service-account-key)</span></li>
  <li><span class="link-arrow">[Google Gemini connector](/components/connectors/out-of-the-box-connectors/google-gemini.md#service-account-key)</span></li>
</ul>

#### Mixpanel connector

<!-- https://github.com/camunda/connectors/issues/10825 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Connectors">Connectors</span></div>

The new Mixpanel connector records process milestones as Mixpanel events and reads saved Insights reports from your processes. **Import event** adds a time and a unique ID to each event, so a retried task isn't counted twice.

Authenticate with a reusable Mixpanel credential or a service account, and choose the US, EU, or India data residency.

<p class="link-arrow">[Mixpanel connector](/components/connectors/out-of-the-box-connectors/mixpanel.md)</p>

### Hub

#### Catalog insights and asset usage

<!-- https://github.com/camunda/product-hub/issues/3729 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

Organization administrators and owners can now see how widely teams adopt the Catalog. The new **Asset usage** tab on the **Catalog** page shows the total number of assets, the adoption rate, and how many projects use an older version of an asset or a deprecated asset.

Each asset has a status: **Up to date**, **Update available**, **Deprecated**, **Unused**, or **Retired**. Select an asset to see which projects and workspaces use each version, so you can prioritize migrations.

<p class="link-arrow">[Track catalog asset usage](/components/hub/organization/manage-catalog/track-asset-usage.md)</p>

#### Self-service publishing in the Camunda Marketplace

<!-- https://github.com/camunda/experience-pdp/issues/95 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

You can now add and maintain your connectors and blueprints in the Camunda Marketplace yourself. The new self-service process uses GitHub. To publish an asset, open a pull request with your listing. To update an existing listing, do the same. You no longer need to contact a Partner Manager or post in the forum.

The process is open and traceable. You can see the status of each submission and review, and you decide when to submit your changes. This helps community members and Camunda partners keep their listings up to date.

<p class="link-arrow">[Camunda Marketplace](/components/hub/workspace/modeler/modeling/camunda-marketplace.md)</p>

#### Multi-source Catalog

<!-- https://github.com/camunda/experience-pdp/issues/89, https://github.com/camunda/camunda-hub/issues/30843 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span></div>

The Catalog can now contain assets from more than one source repository. You don't need to keep all assets in one mono-repository.

Each submission to the Catalog carries a source. The example catalog repository sets the source automatically from the repository name. A sync updates and unpublishes only the assets of its own source. Assets from other sources stay unchanged.

To move an asset from a mono-repository to a new repository, sync the asset from the new repository first. The Catalog adopts the asset and keeps its version history and usage data. Then remove the asset from the old repository.

<p class="link-arrow">[Sync assets from multiple repositories](/components/hub/organization/manage-catalog/sync-multiple-repositories.md)</p>

#### IDP templates in projects

<!-- https://github.com/camunda/experience-pdp/issues/29 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects IDP">IDP</span></div>

IDP templates now live inside regular projects, next to BPMN diagrams, DMN tables, and forms. Create an IDP template from the **Create** menu of any project. IDP templates build a version history from the moment you create them, sync with your connected Git repository, and appear in file search and project listings, whether they're published or still a draft.

In this alpha, existing IDP projects keep working as they do today, and IDP templates in projects run next to them. A later alpha migrates IDP projects into regular projects.

On SaaS, the **Create** menu shows IDP templates only for organizations that turn on the IDP templates alpha feature in Console.

<p class="link-arrow">[Intelligent document processing](/components/hub/workspace/modeler/intelligent-document-processing.md)</p>

### Modeler

#### New Desktop Modeler welcome page

<!-- https://github.com/camunda/product-hub/issues/3843 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

The Desktop Modeler welcome page has a new design and puts Camunda 8 first, while Camunda 7 stays one click away. It brings together what you need to start a project:

- **Local environment status**: See whether Camunda 8 runs on your machine, and open Operate and Tasklist from the welcome page. If it isn't running, the page shows how to install the c8ctl CLI and start Camunda 8 locally.
- **AI agent blueprint**: Create an AI agent project with a process and forms, and use it as the starting point for your own agent.
- **Recent files**: Open one of your recent files to continue where you left off.

<p class="link-arrow">[Get started with c8ctl](/apis-tools/c8ctl/getting-started.md)</p>

#### Task testing renamed to Validate

<!-- https://github.com/camunda/experience-pdp/issues/77 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Camunda Hub">Camunda Hub</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

The single-element testing panel is now renamed to **Validate**. Panel buttons now read **Execute** (previously **Run test**) and **Cancel** (previously **Stop test**), to make it clear that the action runs for real against your connected cluster. This applies to a task, a sub-process, or a call activity.

<p class="link-arrow">[Element validation](/components/modeler/element-validation.md)</p>

### Orchestration Cluster

#### Resolve secrets from environment variables

<!-- https://github.com/camunda/camunda/issues/67203, https://github.com/camunda/camunda/issues/67220, https://github.com/camunda/camunda/issues/67221 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Centralized secret resolution adds an environment variable store that resolves `camunda.secrets.<name>` references from environment variables carrying a mandatory prefix. Use it for local, CI, and lightweight setups, and for Helm installations that pass Kubernetes Secrets in as environment variables, without running an external vault.

The store reads the environment once at startup, so changing a value requires a restart. If the prefix is missing, malformed, or reserved, such as `CAMUNDA_` or `ZEEBE_`, Camunda refuses to start and the error message names the setting.

Camunda 8 Run supports the store through `C8RUN_SECRETS_MODE=env` and `C8RUN_SECRETS_ENV_PREFIX`, with a separate variable prefix for each Physical Tenant.

<ul>
  <li><span class="link-arrow">[Environment variable store configuration](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#environment-variable-store)</span></li>
  <li><span class="link-arrow">[Use secrets from environment variables in Camunda 8 Run](/self-managed/quickstart/developer-quickstart/c8run/configuration.md#use-secrets-from-environment-variables)</span></li>
  <li><span class="link-arrow">[Secret resolution](/components/concepts/secret-resolution.md)</span></li>
</ul>

## 8.11.0-alpha1

| Release date     | Changelog(s)                                                                                                                                                                                 |
| :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10 November 2026 | <ul><li>[ Camunda 8 core ](https://github.com/camunda/camunda/releases/tag/8.11.0-alpha1)</li><li>[ Connectors ](https://github.com/camunda/connectors/releases/tag/8.11.0-alpha1)</li></ul> |

### APIs & tools

#### Read the engine clock and add time without pinning it

<!-- https://github.com/camunda/camunda/issues/57863, https://github.com/camunda/camunda/pull/66061, https://github.com/camunda/camunda/issues/57864, https://github.com/camunda/camunda/pull/66462 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Orchestration Cluster">Orchestration Cluster</span></div>

Use two new Orchestration Cluster REST API endpoints to read and move the engine clock without stopping it.

| Endpoint             | Description                                                                                                       | Required permission  | Java client                             |
| :------------------- | :---------------------------------------------------------------------------------------------------------------- | :------------------- | :-------------------------------------- |
| `GET /v2/clock`      | Returns the current time of the engine clock. If the clock is pinned, it returns the pinned time.                 | `READ` on `SYSTEM`   | `newClockGetRequest()`                  |
| `POST /v2/clock/add` | Moves the clock forward or backward by an ISO 8601 duration, such as `PT1H` or `-PT1H`, and returns the new time. | `UPDATE` on `SYSTEM` | `newAddClockCommand().offset(Duration)` |

Both endpoints return the time as an ISO 8601 date-time, for example `{ "timestamp": "2025-01-01T12:00:00.000Z" }`.

Unlike pinning, adding time keeps the clock running from the new time, so job timeouts and retry backoffs still run out in tests. If the clock is pinned, it stays pinned and moves to the pinned time plus the offset. To remove the added time, reset the clock with `POST /v2/clock/reset`.

<ul>
  <li><span class="link-arrow">[Get internal clock](/apis-tools/orchestration-cluster-api-rest/specifications/get-clock.api.mdx)</span></li>
  <li><span class="link-arrow">[Add time to internal clock](/apis-tools/orchestration-cluster-api-rest/specifications/add-clock.api.mdx)</span></li>
</ul>

### Hub

#### Configurable session idle timeout

<!-- https://github.com/camunda/camunda-security-library/issues/597, https://github.com/camunda/camunda-security-library/issues/692, https://github.com/camunda/camunda/issues/60021, https://github.com/camunda/camunda/issues/60196, https://github.com/camunda/camunda/issues/60201, https://github.com/camunda/camunda/issues/60208, https://github.com/camunda/camunda-cloud-management-apps/issues/9658, https://github.com/camunda/camunda-cloud-management-apps/issues/9732, https://github.com/camunda/camunda-cloud-management-apps/issues/10097. The customer-facing "Cluster defaults" tab is behind the console.orgClusterDefaults flag, which was dev-only when it merged. -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Console">Hub Console</span></div>

Camunda now supports configurable session idle timeout for SaaS and Self-Managed.

- Administrators can set an organization-wide default idle timeout and override it per cluster and connected IdP.
- Camunda automatically ends a user's session if it goes idle beyond the configured period, measured by keyboard and mouse inactivity rather than background application traffic. You can configure your organization's idle timeout policy in Hub Console.

This addresses a known compliance gap (such as PCI DSS 4.0 Requirement 8.2.8), and gives security and compliance administrators a verifiable, enforced control to reference in an audit.

##### Cluster configuration

- **Idle timeout**: Set `camunda.security.session.max-inactive-interval` to configure the idle timeout. The default is `30m` (30 minutes).
- **Timeout based on user activity**: If you set `camunda.security.session.heartbeat.enabled=true`, only keyboard and mouse activity in the browser keeps a session alive. Background polling no longer keeps a session alive. The Orchestration Cluster web application, Operate, Tasklist, and Admin all send this heartbeat.
- **Re-login after a timeout on SaaS**: Camunda sends the timeout to Auth0 as `max_age`, so an expired session asks the user to log in again instead of being silently renewed.

<p class="link-arrow">[Property reference](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#camundasecuritysession)</p>

##### Console (SaaS)

- **Per cluster**: Set the idle timeout and heartbeat in Hub cluster settings. Applies to clusters on 8.10.0-alpha5 or later.
- **Organization default**: Set a default idle timeout for new clusters. The default applies only when you create a cluster. Existing clusters keep their own value, which you can still edit.

<p class="link-arrow">[View Console](/components/hub/organization/console.md)</p>

### Modeler

#### Camunda Design System in Desktop Modeler

<!-- https://github.com/camunda/product-hub/issues/3873 -->

<div class="release"><span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Desktop Modeler">Desktop Modeler</span></div>

Desktop Modeler now uses the Camunda Design System. The application UI, the BPMN, DMN, and form editors, the properties panel, and side panels such as the variables outline and task testing all use Camunda Design System components and style.

Desktop Modeler no longer ships Carbon or its previous global styles. If your plugin relies on Carbon components, classes, or styles, replace them with Camunda Design System components and tokens, or remove them.

<ul>
  <li><span class="link-arrow">[Camunda Design System on GitHub](https://camunda.github.io/design-system/?path=/docs/introduction--docs)</span></li>
  <li><span class="link-arrow">[Camunda Design System Design Tokens on GitHub](https://camunda.github.io/design-system/?path=/docs/design-tokens--docs)</span></li>
</ul>

### Orchestration Cluster

#### Evenly distributed record indices in Elasticsearch and OpenSearch

<!-- https://github.com/camunda/camunda/issues/54601, https://github.com/camunda/camunda/pull/56522 -->

<div class="release"><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span><span class="badge badge--medium" title="This feature affects Zeebe">Zeebe</span></div>

The Elasticsearch and OpenSearch exporters now spread Zeebe records more evenly across index shards. The `zeebe-record-job` and `zeebe-record-process-instance` indices default to `5` shards, up from `3`. The `zeebe-record-user-task` index defaults to `1` shard, down from `3`. With a three-partition cluster, the records of each partition land on a separate shard instead of two partitions sharing one shard.

Only newly created dated indices use the new defaults. An existing index keeps the shard count it was created with. If you set `number-of-shards`, it still overrides the template defaults for all indices.

<ul>
  <li><span class="link-arrow">[Elasticsearch exporter configuration](/self-managed/components/orchestration-cluster/zeebe/exporters/elasticsearch-exporter.md#configuration)</span></li>
  <li><span class="link-arrow">[OpenSearch exporter configuration](/self-managed/components/orchestration-cluster/zeebe/exporters/opensearch-exporter.md#configuration)</span></li>
</ul>
