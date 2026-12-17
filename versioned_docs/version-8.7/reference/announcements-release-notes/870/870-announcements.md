---
id: 870-announcements
title: "Release announcements"
description: "Supported environment changes and breaking changes or deprecations for the Camunda 8.7 release."
toc_max_heading_level: 3
---

import DeployDiagramImg from '../../img/deploy-diagram-modal.png';

Supported environment changes and breaking changes or deprecations for the Camunda 8.7 release are summarized below.

This release focuses primarily on consolidation and deprecation work to simplify APIs, align clients and SDKs, and prepare for upcoming features in 8.8 and later releases. While there are fewer net-new features in this release, these changes reduce long-term maintenance and improve consistency across Camunda components.

| Minor release date | End of standard maintenance | Release notes                                                                        | Blog                                                                            |
| :----------------- | :-------------------------- | :----------------------------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| 8 April 2025       | 13 October 2026             | [8.7 release notes](/reference/announcements-release-notes/870/870-release-notes.md) | [Announcing Camunda 8.7](https://camunda.com/blog/2025/04/camunda-8-7-release/) |

:::tip Release notes and quality board

- See [release notes](/reference/announcements-release-notes/870/870-release-notes.md) to learn more about new features and enhancements.
- Refer to the [quality board](https://github.com/orgs/camunda/projects/187/views/16) for an overview of known bugs by component and severity.

:::

<!--- [Ad-hoc subprocesses](#)
- [Document handling](#)
- [RPA](#)
  - [Fetch RPA resource API](#)
  - [deployResourceAPI for RPA](#) -->

## Changes in supported environments

### Identity Keycloak now requires v25 or v26 <span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span>

Identity 8.7 now requires Keycloak v25 or v26, and Keycloak versions must be updated to match. This update also includes changes to the Camunda Helm chart. For more information on configuration changes, see the Self-Managed [update guide](/self-managed/operational-guides/update-guide/860-to-870.md#identity).

### Camunda Spring SDK now requires Spring Boot 3.4.x <span class="badge badge--long" title="This feature affects SaaS">SaaS</span><span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span>

Camunda Spring SDK 8.7 now requires Spring Boot 3.4.x. For more information on compatibility, see the Camunda Spring SDK [version compatibility matrix](/apis-tools/spring-zeebe-sdk/getting-started.md#version-compatibility).

### Desktop Modeler no longer supports macOS 12

Following the end-of-life of macOS 12, support for Desktop Modeler on macOS 12 has been removed.

## Key changes

Collectively, these changes consolidate overlapping functionality, align configuration and client behavior across components, and establish clearer upgrade paths for upcoming releases.

### 8.7.x patch releases

The following key changes were also released as part of an 8.7.x patch release.

| Patch release                                                             | Artifact    | Type            | Key change                                                                                                       |
| :------------------------------------------------------------------------ | :---------- | :-------------- | :--------------------------------------------------------------------------------------------------------------- |
| [8.7.48](https://github.com/camunda/camunda/releases/tag/8.7.48)          | Core        | Known issue     | [Process definition draining deletion requires an 8.8.39+ upgrade target](#draining-deletion-upgrade-constraint) |
| [8.7.48](https://github.com/camunda/camunda/releases/tag/8.7.48)          | Core        | Breaking change | [Operate and Tasklist V1 OpenAPI documents corrected](#v1-openapi-documents-corrected)                           |
| [8.7.48](https://github.com/camunda/camunda/releases/tag/8.7.48)          | Core        | Breaking change | [Operate needs a `state` field mapping when `createSchema` is `false`](#operate-state-field-mapping)             |
| [8.7.47](https://github.com/camunda/camunda/releases/tag/8.7.47)          | Core        | Breaking change | [Schema location hints in BPMN and DMN models are ignored](#schema-location-hints-ignored)                       |
| [8.7.36](https://github.com/camunda/camunda/releases/tag/8.7.36)          | Core        | Regression      | [Chained input mappings can silently drop FEEL temporal value types](#chained-input-mapping-temporal-type-loss)  |
| [8.7.36](https://github.com/camunda/camunda/releases/tag/8.7.36)          | Core        | Regression      | [Nested input mappings can silently drop sibling fields](#nested-input-mapping-sibling-fields)                   |
| [8.7.33](https://github.com/camunda/camunda/releases/tag/8.7.33-optimize) | Optimize    | Breaking change | [Schema location hints in BPMN and DMN models are ignored](#schema-location-hints-ignored)                       |
| [8.7.30](https://github.com/camunda/camunda/releases/tag/8.7.30)          | Web Modeler | Breaking change | [Git sync rejects Git provider hosts on private networks by default](#git-sync-private-ip-addresses)             |
| [8.7.28](https://github.com/camunda/camunda/releases/tag/8.7.28)          | Core        | Regression      | [Multi-instance sub-process output mapping variable scope regression](#multi-instance-output-mapping-regression) |
| [8.7.28](https://github.com/camunda/camunda/releases/tag/8.7.28)          | Core        | Regression      | [Output mapping behavior change for object variables](#output-mapping-behavior-change)                           |
| [8.7.28](https://github.com/camunda/connectors/releases/tag/8.7.28)       | Connectors  | Breaking change | [Intrinsic function allow-list](#connector-intrinsic-function-allow-list)                                        |
| [8.7.27](https://github.com/camunda/camunda/releases/tag/8.7.27)          | Core        | Breaking change | [`getMessageKeys()` removed from the exporter record](#getmessagekeys-removed-from-the-exporter-record)          |
| [8.7.27](https://github.com/camunda/camunda/releases/tag/8.7.27)          | Core        | Change          | [Message TTL cleanup batch size pacing change](#message-ttl-cleanup-batch-size-pacing-change)                    |
| [8.7.25](https://github.com/camunda/connectors/releases/tag/8.7.25)       | Connectors  | Breaking change | [Connector secret filter](#connector-secret-filter)                                                              |

### Process definition draining deletion requires an 8.8.39+ upgrade target {#draining-deletion-upgrade-constraint}

Before 8.7.48, deleting a process definition that still had running instances stalled the cluster-wide deployment
distribution queue. No further process deployments or deletions were distributed until those instances finished running.

From 8.7.48, the definition drains asynchronously so deployments are no longer held up, as it is marked for deletion
immediately and removed once its instances finish. See [resource
deletion](/components/concepts/resource-deletion.md#draining). As a result, this draining introduces new records that
older 8.8 patches cannot replay.

**Safe upgrade targets:** 8.8.39+.

- This constraint primarily affects Self-Managed operators, who choose their own target patch.
- Camunda 8 SaaS is not affected as its upgrade path is gated to safe targets.

**Action:**

- When upgrading a Self-Managed cluster from 8.7 to 8.8, target **8.8.39+**. We recommend the latest 8.8 patch, which includes later draining fixes.
- Don't delete process definitions during a [rolling update](/self-managed/zeebe-deployment/operations/update-zeebe.md#rolling-update) to 8.7.48. Brokers on an older patch can't process the draining records.

### Operate and Tasklist V1 OpenAPI documents corrected {#v1-openapi-documents-corrected}

Starting with 8.7.48, the Operate V1 and Tasklist V1 OpenAPI documents describe these APIs correctly again.

Because of a dependency version mismatch, Camunda 8.7.24 to 8.7.47 published incorrect documents at `/v3/api-docs/Operate-v1` and `/v3/api-docs/Tasklist-v1`. The corrected documents match the ones published up to 8.7.23. The APIs themselves don't change: they accept the same requests and return the same responses as before.

| Document element                                                                     | Incorrect documents (8.7.24 to 8.7.47) | Corrected documents                           |
| :----------------------------------------------------------------------------------- | :------------------------------------- | :-------------------------------------------- |
| Operate V1 `key` path parameters, for example in `GET /v1/process-instances/{key}`   | `string`                               | `integer` (`int64`)                           |
| Operate V1 search request bodies, for example in `POST /v1/process-instances/search` | `string`                               | Typed schemas, such as `QueryProcessInstance` |
| `version` parameter of the Tasklist V1 `GET /v1/forms/{formId}` endpoint             | `string`                               | `integer` (`int64`)                           |
| `204 No Content` response of `POST /v1/tasks/{taskId}/variables`                     | `string` schema                        | No schema                                     |
| Default values                                                                       | Placeholders, such as `""` and `false` | No placeholders                               |

You're affected if you use these documents to generate API clients, validate requests or responses, run contract tests, or import the APIs into an API gateway. If you only call the APIs, no action is required.

**Action:** After you update to 8.7.48 or later, take the following steps that apply to you:

- If you generated clients from the documents published by 8.7.24 to 8.7.47, regenerate them from the corrected documents. Then adjust your code: pass keys as numbers (for example `Long`), and build search requests with the generated query classes.
- If you validate requests or responses, run contract tests, or import the APIs into an API gateway, replace the documents you saved from 8.7.24 to 8.7.47 with the corrected ones.

### Operate needs a `state` field mapping when `createSchema` is `false` {#operate-state-field-mapping}

Operate 8.7.48+ stores the state of each process definition (`ACTIVE`, `DRAINING`, or `DELETED`) in a new `state` field
of the `operate-process-8.3.0_` index. The index schema version doesn't change.

If Operate creates the schema (`createSchema` is `true`, the default), Operate adds the field on startup and no action
is needed.

**Action:** If you set `createSchema` to `false`, add the `state` field mapping before you upgrade Operate to 8.7.48+.
Otherwise, the process import stalls. See [add the process definition `state` field
mapping](/self-managed/operate-deployment/schema-and-migration.md#process-definition-state-field).

### Schema location hints in BPMN and DMN models are ignored {#schema-location-hints-ignored}

Starting with Camunda 8.7.47 and Optimize 8.7.33, Camunda validates BPMN and DMN models only against the schemas it ships with, and ignores the `xsi:schemaLocation` and `xsi:noNamespaceSchemaLocation` attributes in models.

You're affected if:

- Your BPMN models carry `xsi:schemaLocation` hints for a schema they rely on, for example for default values of attributes the model leaves out. Camunda then rejects or reads such a model differently. If Camunda can't read a deployed model after the update, its partition fails, and Optimize stops importing process definitions.

  Check and fix these models before you update. For each affected model, change it so it no longer relies on the hinted schema, and deploy it as a new version. [Migrate](/components/concepts/process-instance-migration.md) the running instances of the old version, or let them complete. Then [delete the old version](/components/concepts/resource-deletion.md).

  If you can't fix the models before you update, enable the setting that follows schema location hints, for both Zeebe (`zeebe.broker.experimental.engine.bpmn.followSchemaLocationHints`) and Optimize (`zeebe.followSchemaLocationHints`), before you update. Disable it once you've deleted the old versions.

  If a partition fails or Optimize stops importing process definitions after the update, enable the setting for that component and restart it. Then fix the models as described above.

  DMN models have no such setting. Camunda rejects a DMN model that relies on such hints, or raises an incident when it evaluates one, so fix those before you update.

- Your models carry `xsi:schemaLocation` hints for your own extension namespaces, and you rely on Camunda to reject models whose extensions don't match those schemas. Camunda now deploys these models. Validate those extensions in your own tooling instead, for example in your CI pipeline.
- Your application embeds zeebe-bpmn-model (for example through the Zeebe Java client) or dmn-scala, and takes the XML parser (`javax.xml.parsers.DocumentBuilderFactory`) and the schema factory (`javax.xml.validation.SchemaFactory`) from different libraries, for example by adding Apache Xerces and overriding only one of them. Reading models then fails. Take both from the same library.

[Zeebe setting to follow schema location hints](/self-managed/zeebe-deployment/configuration/broker.md#zeebebrokerexperimentalenginebpmn)

[Optimize setting to follow schema location hints](/self-managed/optimize-deployment/configuration/system-configuration-platform-8.md#general-settings)

### Connector secret filter {#connector-secret-filter}

Starting with Connectors 8.7.25, the connector runtime introduces the [secret filter](/self-managed/connectors-deployment/connectors-configuration.md#secret-filter), defaulting to `STRICT`.

In practice, this means a secret in a connector field only resolves at runtime if that same secret was already referenced in that same field at modeling time, in the deployed BPMN.

**Action:** Before upgrading, confirm that all connector fields that resolve a secret already reference that secret in the deployed BPMN.

- If a field relies on resolving a secret it doesn't reference, add the reference.
- To temporarily unblock connector jobs while you update the model, you can set `camunda.connector.secret-resolver.secret-filter.mode` to `DISABLED`, but note that this restores the affected behavior described in [Notice 61](/reference/notices.md#notice-61). Return to `STRICT` after updating the model.
- Note that `LAX` is not useful in this scenario as it only changes behavior when the process definition cannot be retrieved, not when a field simply doesn't declare the secret.

On 8.7, the outbound lookup goes through Operate, reusing the `camunda.connector.polling.enabled` property (default: `true`) that already gates Operate connectivity for inbound connectors.

- If you run an outbound-only deployment with `camunda.connector.polling.enabled=false`, every outbound connector job that resolves a secret now fails to look up its allow-list — the job fails and retries under `STRICT`, or the filter falls back to allowing all secrets under `LAX`.
- Before upgrading, you must either re-enable polling and confirm Operate is reachable, or set the mode to `DISABLED`.

### Outbound connectors refuse undeclared intrinsic function calls {#connector-intrinsic-function-allow-list}

Starting with Connectors 8.7.28, the connector runtime runs an [intrinsic function](/components/connectors/use-connectors/intrinsic-functions.md#declare-calls) only if the deployed BPMN process declares that exact call, by function name and field path, in the input mappings of the connector element.

In practice, an intrinsic function call that reaches a connector through a process variable or job variable, instead of being written in the connector element's input mapping, now fails the job. A connector result that contains an object with the `camunda.function.type` key also fails the job when you store it in a result variable or map it with a result expression.

**Action:** Before upgrading, check which processes use intrinsic functions.

- Write each `camunda.function.type` call as a literal in the input mapping of the field that uses it, and redeploy the process.
- Use a result expression that maps only the fields you need if a response from an external system can contain the `camunda.function.type` key.
- Don't use `camunda.connector.intrinsic-function.allow-list.mode` set to `DISABLED` as a workaround. This mode refuses every intrinsic function call. No setting restores unrestricted execution.

On 8.7, the outbound lookup goes through Operate and reuses the `camunda.connector.polling.enabled` property (default: `true`). If you run an outbound-only deployment with `camunda.connector.polling.enabled=false`, every outbound connector job that contains an intrinsic function call fails. Before upgrading, re-enable polling and confirm Operate is reachable.

[Intrinsic function allow-list](/self-managed/connectors-deployment/connectors-configuration.md#intrinsic-function-allow-list)

[Troubleshoot intrinsic function errors](/components/connectors/use-connectors/intrinsic-functions.md#troubleshoot-intrinsic-function-errors)

### `getMessageKeys()` removed from the exporter record {#getmessagekeys-removed-from-the-exporter-record}

Camunda 8.7.27 unintentionally removed the `getMessageKeys()` method (and the underlying `messageKeys` field) from the public `MessageBatchRecordValue` exporter record. Custom exporters that call `getMessageKeys()` on message batch records fail to compile against, or throw a `NoSuchMethodError` at runtime with, the updated `zeebe-protocol` dependency after upgrading to 8.7.27 or any later 8.7.x patch. The built-in Elasticsearch and OpenSearch exporters are unaffected.

A fix that restores the method (now deprecated, returning an empty list for records produced by newer versions) is tracked in [camunda/camunda#54823](https://github.com/camunda/camunda/issues/54823) and is available in 8.7.33.

**Action:** If you maintain a custom exporter that reads message batch records, avoid calling `getMessageKeys()` until you upgrade to a patch that includes the fix.

### Multi-instance sub-process output mapping variable scope regression {#multi-instance-output-mapping-regression}

Camunda 8.7.28 introduced a regression in which output mappings inside a multi-instance sub-process that also defines an output collection cause local variables to propagate to the parent scope.

You're affected if your process contains a multi-instance sub-process that meets both of the following conditions:

1. The sub-process defines an output collection.
2. One or more elements inside the sub-process define output mappings.

Under these conditions:

- Local variables from inside the sub-process appear in the parent scope and are visible in Operate.
- If any leaked variable shares a name with a variable on the parent scope, the parent scope value is overwritten.

**Workaround:** Ensure all variable names used inside the multi-instance sub-process are unique and do not reuse names that exist on the parent scope.

**Fix:** A fix is available in 8.7.33. The fix reverts the input/output mapping changes that introduced this regression. As a side effect, two previously resolved bugs are reintroduced:

- [camunda/camunda#11789](https://github.com/camunda/camunda/issues/11789): FEEL expressions used as mapping sources may not evaluate correctly due to ordering.
- [camunda/camunda#35251](https://github.com/camunda/camunda/issues/35251): When one value from a nested variable is listed as an output mapping, all values in the nested variable are merged into the parent scope. Workaround: map the full nested variable instead of individual values.

**Action:**

- Before the fix is available: ensure all variable names inside the multi-instance sub-process are unique and do not reuse names that exist on the parent scope.
- After upgrading to the fixed patch: bugs #11789 and #35251 are reintroduced by the fix. If you previously had adaptations in place to work around these bugs and removed them, reapply those adaptations.

### Output mapping behavior change for object variables {#output-mapping-behavior-change}

**Affected versions:** 8.7.28–8.7.32. Fixed in 8.7.33.

Patches 8.7.28–8.7.32 changed how output mappings behave when writing to object variables. Upgrading to 8.7.33+ reverts this change, which can alter the behavior of your running processes.

Before 8.7.28 and from 8.7.33+, assigning an object literal to a variable replaces the variable entirely. In 8.7.28–8.7.32, the behavior changed to _merge_: existing keys in the variable are preserved and new keys are added.

Example: task A sets `result = {a: 1}`, then task B sets `result = {b: 2}`:

- _Replace_ (before 8.7.28 and from 8.7.33+): `result = {"b": 2}` — task A's value is overwritten.
- _Merge_ (8.7.28–8.7.32): `result = {"a": 1, "b": 2}` — task A's value is preserved.

Replace is the intended long-term behavior. The merge behavior in the affected patches was an unintended regression.

**Action:**

- **Running 8.7.28–8.7.32:** your processes use merge behavior. Identify any process where one task writes to a sub-key of a variable and a later task assigns an object literal to the same parent. If found, either switch the later task to path notation `result.b = 2` or include all required keys explicitly in its object literal.
- **Upgrading to 8.7.33+:** replace behavior is restored. The same processes identified above will behave differently after upgrading. If your process was relying on earlier tasks' values being kept, you need to fix it before upgrading: instead of assigning a whole object `result = {a: 1, b: 2}`, make sure it includes all the keys it needs explicitly — or write each key separately `result.a = 1, result.b = 2`.

### Nested input mappings can silently drop sibling fields {#nested-input-mapping-sibling-fields}

**Affected versions:** 8.7.36. Reverted in 8.7.37.

Camunda 8.7.36 introduced a regression affecting elements with two or more input mappings that write to different nested fields of the same parent variable. Only one of the mapped fields retains its expected value, with the other field silently set to `null` without warning or raised incident.

**Example:** You have a parent-scope variable `foo: {bar: 1, baz: 2}` and an element with these two input mappings that both write into a local `foo` variable:

1. Target `foo.bar` ← (maps from) source `=foo.bar`
2. Target `foo.baz` ← (maps from) source `=foo.baz`

In this scenario, the local `foo` becomes `{bar: 1, baz: null}`, with `baz` (mapped by the later declaration) no longer able to resolve against the parent scope.

**Action:**

- **Running 8.7.36:** Combine the mappings into a single mapping that rebuilds the whole object at once. For example, target `foo` with source `={bar: foo.bar, baz: foo.baz}` instead of mapping `foo.bar` and `foo.baz` separately.

- **Upgrading to 8.7.37+:** The regression is reverted. Mapping individual fields of the same variable works correctly again. The workaround above is no longer required, but is harmless to keep.

### Chained input mappings can silently drop FEEL temporal value types {#chained-input-mapping-temporal-type-loss}

**Affected versions:** 8.7.36. Reverted in 8.7.37.

Camunda 8.7.36 introduced a regression affecting elements with two or more input mappings where one mapping produces a FEEL temporal value (`duration`, `date`, `time`, `date-time`, or their local variants) and a later mapping on the same element reads a property from it. The temporal value loses its type, becoming a plain string due to serialization between mapping evaluations before the later mapping runs, so the property access silently evaluates to `null` instead of the expected value. Only temporal types are affected — other FEEL types (strings, numbers, booleans, lists, and contexts) work correctly.

**Example:** An element with these two input mappings:

1. Target `age` ← (maps from) source `=@"P1D"` (a duration)
2. Target `ageDays` ← (maps from) source `=age.days`

In this scenario, the mapping results in `ageDays` as `null`, as `age`'s duration type is not preserved between the two mappings.

**Action:**

- **Running 8.7.36:** Combine the mappings into a single mapping, so the duration is created and read in the same expression instead of being written to a variable and read back later. For example, target `ageDays` with source `=@"P1D".days` instead of separate `age` and `ageDays` mappings.

- **Upgrading to 8.7.37+:** The regression is reverted. Chained mappings on temporal values work correctly again.

### Message TTL cleanup batch size pacing change {#message-ttl-cleanup-batch-size-pacing-change}

Starting in Camunda 8.7.27, expired-message cleanup `MessageBatchExpireProcessor` no longer resumes its RocksDB scan from a continuation cursor across batches. Each cleanup batch now re-scans from the start of the message deadline index and skips over the tombstones of messages already expired earlier in the same drain sequence. This makes cleanup cost per batch sensitive to `ttlCheckerBatchLimit`: a low value (for example, `10`) requires many more restart-scans to drain a backlog of expired messages, which can cause backpressure on normal process and message processing.

`zeebe.broker.experimental.engine.messages.ttlCheckerBatchLimit` defaults to `100`.

**Action:** If you previously tuned `ttlCheckerBatchLimit` down (for example, to `10`) on an earlier patch to avoid latency peaks, revalidate it after upgrading to 8.7.27 or later. Increasing it (for example, to `500`) reduces the number of restart-scans needed to drain a backlog and restores expected throughput.

### Git sync rejects Git provider hosts on private networks by default <span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span> {#git-sync-private-ip-addresses}

Starting with Camunda 8.7.30, Git sync in Web Modeler rejects Git provider URLs that resolve to private, loopback, or link-local IP addresses. Git sync requests to these hosts fail with a `400 Bad Request` error.

This affects Self-Managed installations that sync with a self-hosted GitLab or GitHub instance on a private network. If you set the Java proxy properties `http.proxyHost`, `https.proxyHost`, or `socksProxyHost`, the proxy resolves hostnames and the connect-time check is disabled. Hostname protection then depends on the egress rules of your proxy.

**Action:** If your Git provider runs on a private network, set `CAMUNDA_MODELER_GITSYNC_ALLOWPRIVATEIPADDRESS` to `true` before you upgrade.

[Git sync configuration](/self-managed/modeler/web-modeler/configuration/configuration.md#git-sync)

### Deploy diagram change <span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span> {#web-modeler-deploy-diagram-change}

With this version, we ship a breaking change to how Web Modeler **Deploy diagram** modals work. Clusters must now be proactively [configured](/self-managed/modeler/web-modeler/configuration/configuration.md#clusters) to be able to deploy from Web Modeler.

<img src={DeployDiagramImg} alt="New 8.7 deploy diagram modal" width="600px" style={{border: '0', paddingTop: '0', marginTop: '0'}} />

- In 8.6, you could still configure cluster details on the **Deploy diagram** modal when deploying.
- In 8.7, you can no longer configure cluster details on the **Deploy diagram** modal. You must [configure the cluster](/self-managed/modeler/web-modeler/configuration/configuration.md#clusters) to be able to deploy from this modal.
- Note that you must also be assigned the `Zeebe` [Identity role](/self-managed/identity/application-user-group-role-management/manage-roles.md) to be able to deploy (if `BEARER_TOKEN` is used as authentication).

### Deprecated: Web Modeler cluster authentication `OAUTH` and `CLIENT_CREDENTIALS` <span class="badge badge--long" title="This feature affects Self-Managed">Self-Managed</span>

The following authentication methods for a [configured cluster in Web Modeler](/self-managed/modeler/web-modeler/configuration/configuration.md#clusters) are now being deprecated and will no longer be supported in version 8.8:

- `OAUTH`: This method was replaced by `BEARER_TOKEN`.
- `CLIENT_CREDENTIALS`: This method was introduced as a temporary solution to support deployments from Web Modeler when [Microsoft Entra ID is used as OIDC provider](/self-managed/identity/configuration/connect-to-an-oidc-provider.md?authPlatform=microsoftEntraId#configuration).
  It is marked for removal in 8.8 as the `BEARER_TOKEN` authentication will be supported for Entra ID as well.

### Breaking changes in Camunda Process Test

In version 8.6, the element assertions use names to identify the BPMN elements. Starting with version 8.7, the [element assertions](/apis-tools/testing/assertions.md#with-bpmn-element-id) use BPMN element IDs instead of names. This change eases the migration of previous testing frameworks and aligns with other APIs.

If you prefer to stay with element names, you can use the new [element selector](/apis-tools/testing/assertions.md#with-element-selector) `io.camunda.process.test.api.assertions.ElementSelectors#byName`.

To migrate all your test cases at once, change the [default element selector](/apis-tools/testing/assertions.md#element-selector) in the configuration.

### Deprecated: OpenAPI entities with `integer (int64)` key attributes

OpenAPI entities containing keys of type `integer (int64)` are now being deprecated.
This is part of a transition where API entity keys change from type `integer (int64)` to `string`.

See the [overview about API Key Attributes][camunda8-api-overview] for more details.

[camunda8-api-overview]: /versioned_docs/version-8.7/apis-tools/camunda-api-rest/camunda-api-rest-overview.md#api-key-attributes

### Zeebe Java client

Starting with 8.8, the Zeebe Java client will become the new Camunda Java client. This transition brings a new Java client structure designed to enhance the user experience and introduce new features while maintaining compatibility with existing codebases.

The primary goal of those changes is to enable users to interact with Camunda clusters with one consolidated client rather than multiple. The `CamundaClient` will replace the `ZeebeClient`, offering the same functionality and adding new capabilities.

If you need to continue using the old `ZeebeClient`, you can use the new version 8.8 `CamundaClient` artifact without issues as it still contains the related `ZeebeClient` classes. Those classes are marked as deprecated, so you can easily spot code you need to adjust to the `CamundaClient`.

The old `zeebe-client-java` artifact will be relocation-only, so your build system is redirected to the new `camunda-client-java` artifact. We will discontinue the old artifact in version 8.10 and recommend using the new one.

:::note
The Zeebe Java client will not be developed further and will only receive bug fixes for as long as version 8.9 is officially supported. This client is scheduled for removal in version 8.10.
:::

### Spring Zeebe SDK

Starting with 8.8, the Spring Zeebe SDK will become the new Camunda Spring Boot SDK. The SDK will rely on the new Camunda Java client, designed to enhance the user experience and introduce new features while maintaining compatibility with existing codebases.

:::note
The Spring Zeebe SDK will not be developed further and will only receive bug fixes for as long as version 8.9 is officially supported. This SDK is scheduled for removal in version 8.10.
:::

### Camunda 8 Self-Managed

#### Deprecation of Self-Managed AWS Marketplace offering

As of **October 2025**, the **Self-Managed AWS Marketplace** offering will be **deprecated** and no longer publicly available.  
Existing customers may continue to use the product until their contracts expire.

For future use, refer to our [new AWS Marketplace listing](https://aws.amazon.com/marketplace/pp/prodview-6y664fcnydiqg?sr=0-1&ref_=beagle&applicationId=AWSMPContessa) for more information.

#### Helm chart - Separated Ingress deprecation

The separated Ingress Helm configuration for Camunda 8 Self-Managed has been deprecated in 8.6, and will be removed from the Helm chart in 8.8. Only the combined Ingress configuration is officially supported. See the [Ingress guide](/self-managed/setup/guides/ingress-setup.md) for more information on configuring a combined Ingress setup.

#### Helm chart: Custom users and clients for Identity

You can now configure custom users and OAuth2 clients for Identity during Helm installation.

See [adding users and clients](/self-managed/concepts/custom-users-and-clients.md) for more information on configuring custom users and clients on Management Identity during initial Helm install.

:::caution
Additional upgrade considerations are required for deployments that use custom environment variables, such as `KEYCLOAK_CLIENTS_2_PERMISSIONS_0_RESOURCE_SERVER_ID`. For these deployments, remove the environment variables that reference users or clients and migrate to the configuration method described in the guide linked above.
:::

#### Helm chart: Bitnami subcharts bundled

The Bitnami subcharts (PostgreSQL, Keycloak, Elasticsearch, and Common) are bundled directly within the Camunda Helm chart instead of being fetched from external Bitnami repositories at install time.

This change reduces the risk of unexpected breaking changes from upstream Bitnami chart updates and gives Camunda full control over the lifecycle of these subcharts. No action is required — existing deployments will continue to work as before when applying the next patch release.

#### Adjustments

- **New package structure**:
  - Package `io.camunda.client`: This package contains the new `CamundaClient` and all the features slated for release in version 8.8.
- **Properties and environment variables refactoring**:
  - All old Java client property names will be refactored to more general ones. For instance, `zeebe.client.tenantId` will become `camunda.client.tenantId`.
  - Similarly, environment variables will be renamed following the same concept: `ZEEBE_REST_ADDRESS` will become `CAMUNDA_REST_ADDRESS`.
- **Artifact ID change**:
  - The `artifactId` will change from `zeebe-client-java` to `camunda-client-java`.

### Connectors

Starting with 8.7, the connector runtime will stop using the deprecated community [Spring Zeebe library](https://github.com/camunda-community-hub/spring-zeebe) to communicate with the core APIs of Camunda. The new [Spring Zeebe SDK](/apis-tools/spring-zeebe-sdk/getting-started.md) will be used instead.

Although the official SDK is largely compatible with the community library, some changes might be required in the configuration of Self-Managed connector deployments.

We recommend updating the configuration to match the new property format of the [Spring Zeebe SDK](/apis-tools/spring-zeebe-sdk/getting-started.md) to avoid any issues. The old properties will be removed in a future release.

For more information, see the [update guide](/self-managed/operational-guides/update-guide/860-to-870.md#connectors) and the [Connectors configuration guide](/self-managed/connectors-deployment/connectors-configuration.md).
