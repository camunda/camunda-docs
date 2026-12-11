---
id: 8110-announcements
title: "8.11 Release announcements"
sidebar_label: Release announcements
description: "Supported environment changes, breaking changes, and deprecations in Camunda 8.11."
toc_max_heading_level: 3
---

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

## APIs & tools

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### Engine records contain only the actor in the authorization data {#authorization-actor-only}

Starting with 8.11, events, rejections, and the other commands that the engine writes itself contain only these entries in `Record#getAuthorizations()`:

- `authorized_anonymous_user`
- `authorized_username`
- `authorized_client_id`

These records no longer contain `user_token_claims`, `user_groups_claims`, and `authorized_tenants`. Client commands, batch operation commands, and the commands that the engine distributes for a client command still contain all entries. The record format does not change.

Starting with 8.9.29 and 8.10.10, this already applies to events. Starting with 8.9.30 and 8.10.11, it also applies to rejections and the other commands that the engine writes itself. For details, see the [8.10 announcement](/reference/announcements-release-notes/8100/8100-announcements.md#event-authorization-actor-only).

The built-in Elasticsearch, OpenSearch, Camunda, and RDBMS exporters are unaffected. The audit log uses only the actor entries and is also unaffected.

**Action:** If you maintain a custom exporter that reads `user_token_claims`, `user_groups_claims`, or `authorized_tenants` on events, rejections, or other commands that the engine writes itself, change it. Use the actor entries, or read the full claims from the client command.

<p className="link-arrow">[camunda/camunda#69323](https://github.com/camunda/camunda/issues/69323)</p>

</div>
</div>

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### Batch process instance operations now narrow and validate the `state` filter {#batch-operation-state-filter}

Starting with 8.11, the batch operations to modify, migrate, resolve incidents, suspend, resume, and cancel process instances narrow your `state` filter with the state the operation requires, and validate it. Suspend and resume already behave this way starting with 8.10.9. Cancel narrows the filter starting with 8.10.1 and follows the same validation rules starting with 8.10.9. For details, see the [8.10 announcement](/reference/announcements-release-notes/8100/8100-announcements.md#batch-suspend-resume-state-filter).

Previously, the API documentation described the `state` filter as "ignored and overridden". This didn't match the actual behavior, which differed by operation.

| Operation                                                                                                                | Required state           | Previous behavior                             |
| :----------------------------------------------------------------------------------------------------------------------- | :----------------------- | :-------------------------------------------- |
| [Modify](/apis-tools/orchestration-cluster-api-rest/specifications/modify-process-instances-batch-operation.api.mdx)     | `ACTIVE`                 | Combined your filter with the required state. |
| [Migrate](/apis-tools/orchestration-cluster-api-rest/specifications/migrate-process-instances-batch-operation.api.mdx)   | `ACTIVE`                 | Combined your filter with the required state. |
| [Resolve incidents](/apis-tools/orchestration-cluster-api-rest/specifications/resolve-incidents-batch-operation.api.mdx) | `ACTIVE`                 | Combined your filter with the required state. |
| [Suspend](/apis-tools/orchestration-cluster-api-rest/specifications/suspend-process-instances-batch-operation.api.mdx)   | `ACTIVE`                 | Replaced your filter with the required state. |
| [Resume](/apis-tools/orchestration-cluster-api-rest/specifications/resume-process-instances-batch-operation.api.mdx)     | `SUSPENDED`              | Replaced your filter with the required state. |
| [Cancel](/apis-tools/orchestration-cluster-api-rest/specifications/cancel-process-instances-batch-operation.api.mdx)     | `ACTIVE` and `SUSPENDED` | Combined your filter with the required state. |

The following rules apply to all six operations:

- A top-level `state` filter that uses `$eq` or `$in` with a state outside the required states is rejected with `400 Bad Request`. Modify, migrate, and resolve incidents previously accepted such a filter and created an empty batch. Suspend and resume previously discarded the filter. Cancel already rejected it.
- States inside `$or` branches aren't validated. A branch that conflicts with the required state matches no instances. Cancel previously rejected invalid states in `$or` branches.
- The `$neq`, `$exists`, and `$like` operators on a top-level `state` are applied as given.

The following changes apply to the `parentProcessInstanceKey` filter:

- Suspend and resume now apply the filter as given. Previously, they discarded it and could act on instances outside your filter.
- Cancel now narrows the filter to root instances instead of replacing it. A filter that matches only child instances selects no instances and doesn't return an error.

**Action:** Remove a conflicting top-level `state` filter from your batch requests, or move it into an `$or` branch. If your integration relied on suspend or resume discarding your `parentProcessInstanceKey` filter, review the filter, because it now limits the batch.

</div>
</div>

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### `GET /v2/authentication/me` answers a caller without credentials on an unprotected API {#anonymous-current-user}

On an unprotected API, [`GET /v2/authentication/me`](/apis-tools/orchestration-cluster-api-rest/specifications/get-authentication.api.mdx) answers a caller without credentials with `200 OK` and `isAnonymous: true`, instead of `401 Unauthorized`. The `username` field of `CamundaUserResult` is still required, but it can now be `null`, so a client generated from the API specification can fail to compile. This change is also part of 8.10.9.

**Action:** See the [8.10 announcement](/reference/announcements-release-notes/8100/8100-announcements.md#anonymous-current-user) for the changed fields and what to do.

</div>
</div>

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### Camunda Spring Boot Starter `use-bare-object-mapper` property removed {#spring-boot-starter-use-bare-object-mapper-removed}

8.11 removes the deprecated `camunda.client.use-bare-object-mapper` property.
It was added in 8.9 and 8.10 as an opt-out from the fix for a JSON mapper regression.

Starting with 8.11, the starter ignores this property and uses a copy of the application's Jackson 2 `ObjectMapper`
when one exists, unless you define your own `JsonMapper` bean.

**Action:** If you set this property, update FEEL and DMN expressions and other consumers that rely on the default
Camunda JSON mapper's output, for example epoch milliseconds for `java.util.Date`, before you upgrade to 8.11.
Then remove the property.

<p className="link-arrow">[Jackson 2 `ObjectMapper` regression fix](/reference/announcements-release-notes/8100/8100-announcements.md#spring-boot-starter-jackson2-object-mapper)</p>

</div>
</div>

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--change">Change</span>
</div>
<div className="release-announcement-content">

#### User tasks of suspended process instances are now marked as suspended {#user-tasks-suspended-marker}

Starting with 8.11, when you suspend a process instance, Camunda marks its user tasks as suspended in secondary storage. When you resume the instance, Camunda removes the marker.

- The [search user tasks](/apis-tools/orchestration-cluster-api-rest/specifications/search-user-tasks.api.mdx) endpoint returns a new `isSuspended` field and supports filtering by `isSuspended`.
- Tasklist keeps suspended user tasks visible, labels them as suspended, and disables actions such as assigning, unassigning, and completing them.
- User tasks belonging to instances suspended in 8.10 or earlier are not marked as suspended after you upgrade. The instances still show as `SUSPENDED`, and Camunda still rejects actions on their tasks, but Tasklist and the search API show them as not suspended.

**Action:** No action is required. If your integration assumes that user tasks returned by the search API are actionable, filter by `isSuspended`. Note that tasks belonging to instances suspended before the upgrade are not marked as suspended.

<p className="link-arrow">[Process instance suspension](/components/concepts/process-instance-suspension.md#suspended-user-tasks-in-secondary-storage)</p>

</div>
</div>

## Connectors

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### AWS connectors reject a custom endpoint unless the runtime opts in {#aws-custom-endpoint-opt-in}

Starting with 8.11, the AWS connectors send requests to a custom endpoint only if the connector runtime allows it. Previously, any process could set the hidden `configuration.endpoint` property, which isn't shown in the Modeler, to redirect requests away from AWS. This applies to the AWS connectors, including Amazon S3, Lambda, SQS, SNS, EventBridge, DynamoDB, SageMaker, Textract, Comprehend, Bedrock, Bedrock AgentCore, Bedrock Knowledge Base, and Bedrock Code Interpreter.

The runtime now rejects a non-blank `configuration.endpoint` by default. The job fails with an incident that names the `CAMUNDA_CONNECTOR_AWS_ENDPOINT_OVERRIDE_ENABLED` environment variable. A blank endpoint is still ignored.

**Action:** If any process sets `configuration.endpoint`, for example to reach a LocalStack instance, do one of the following before you upgrade to 8.11:

- Set `CAMUNDA_CONNECTOR_AWS_ENDPOINT_OVERRIDE_ENABLED=true` on the connector runtime to keep the current behavior. Enable it only if you trust the authors of your process models.
- Remove the property from the process, and configure the endpoint on the runtime with the AWS SDK's `AWS_ENDPOINT_URL` or `AWS_ENDPOINT_URL_<SERVICE>` environment variables.

<p className="link-arrow">[AWS custom endpoint override](/self-managed/components/connectors/connectors-configuration.md#aws-custom-endpoint-override)</p>

</div>
</div>

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### Kafka producer connector no longer converts Avro union values to the first record {#kafka-producer-avro-union-record-selection}

Starting with 8.11, the [Kafka producer connector](/components/connectors/out-of-the-box-connectors/kafka.md) selects the record type of an Avro union value from the value itself, instead of always using the first record of the union.

This change affects you only if you use the **Kafka producer connector** with the **Schema registry** schema strategy and the Avro schema type. The **No schema** and **Inline schema** strategies, JSON schemas in the schema registry, the **Kafka consumer connector**, and Avro schemas without union fields are not affected.

Previously, the connector converted every object value of a union field to the first record type of the union. For example, for the field `"payload": ["null", "CreateTask", "CancelTask"]`, the connector always converted the value to `CreateTask` and silently dropped keys that don't belong to that record.

Now, the connector selects the record type as follows:

1. If the value is an object with exactly one key, and that key is the name of a type in the union, the connector uses that type. For example, `{"test.CancelTask": {"taskId": "1", "reason": "duplicate"}}`. The short name also works if only one type in the union has that name.
2. Otherwise, the connector selects the record that has a field for every key in the value and whose required fields all appear in the value. A field is required if it has no default value and isn't nullable. If no record has a field for every key, the connector ignores unknown keys and applies the required-fields rule only.
3. If the value fits several records or none, the task fails. The error lists the types of the union and shows the type name wrapper to use.

This applies to union fields in a record, array items whose type is a union, and top-level unions. If a union contains only one record type, for example `["null", "Address"]`, the connector uses that record as before.

For example, a `payload` value of `{"taskId": "1", "title": "t", "priority": 1, "reason": "r"}` was previously sent as `CreateTask`, and `reason` was lost. Now, the task fails with the error `The value matches several types of the union [null, test.CreateTask, test.CancelTask]`.

If a union contains several records and a `map` type, a value that matches none of the records is now written as the map. Previously, it was written as the first record.

The following related changes apply to the **Schema registry** strategy with Avro:

- A topic can now carry several record types if its value subject holds a top-level Avro union. Register the union in the schema registry and set the schema source to **From registry**. Previously, every message to such a topic failed with `Not a record schema`.
- A field that you omit from the message value now gets its default value from the schema. Previously, the connector serialized the field as `null`, and the task failed for non-nullable fields with a non-null default.
- Arrays whose items are a union, and maps whose values are records, are now converted correctly. Previously, they failed with `Error serializing Avro message`.
- A union schema with the **Inline** schema source now fails with an error that asks you to register the union and select **From registry**. Previously, it failed with `Not a record schema`.

**Action:** Check the message values that you send to Avro union fields with several record types. If a value contains fields of more than one record, wrap it with the name of the intended type, for example `{"test.CreateTask": {"taskId": "1", "title": "t", "priority": 1}}`, or remove the keys that don't belong to the intended record.

</div>
</div>

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### ServiceNow connector sends the query exactly as typed {#servicenow-query-sent-as-typed}

Starting with Camunda 8.11, the latest [ServiceNow outbound connector](/components/camunda-integrations/servicenow/connectors/outbound-connector.md) template (version 4) sends the **Query parameters** (`sysparm_query`) value exactly as you type it.

Earlier template versions removed every space from the query. For example, `short_description=Reset my password` was sent as `short_description=Resetmypassword`, so values that contain spaces could not match. Now, spaces are kept, including a space directly after an operator, which ServiceNow treats as part of the value. For example, `short_description=Test` matches "Test", but `short_description= Test` matches " Test".

Operators that contain a space, such as `NOT LIKE` and `NOT IN`, are now sent with the space, as in ServiceNow's [operator reference](https://github.com/ServiceNow/ServiceNowDocs/blob/brazil/markdown/api-reference/MobileGlideRecordScopedAPI.md). Earlier template versions sent them as `NOTLIKE` and `NOTIN`.

Processes you deployed earlier keep their current behavior until you update the element template and redeploy the process.

**Action:** When you update a ServiceNow element to template version 4, check its query and remove any space directly after an operator, for example `short_description=Test`. To update, open the process in Modeler, select the ServiceNow element, click **Update element template** in the properties panel, and redeploy the process.

</div>
</div>

## Deployment

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--deprecated">Deprecated</span>
</div>
<div className="release-announcement-content">

#### Unknown Helm values keys rejected by default in Camunda 8.12 {#unknown-helm-values-keys-rejected-in-812}

The Camunda 8.11 Helm chart (16.x) keeps the 8.10 behavior. It warns about each chart-owned key in your values that the chart schema doesn't declare. Helm ignores these keys, so the settings they hold aren't applied. The check doesn't cover `global` values, the values of dependency charts, or free-form maps such as annotations and labels.

Starting with Camunda 8.12 (Helm chart 17.x), unknown chart-owned keys stop `helm install` and `helm upgrade` by default.

**Action:** Remove or correct the keys that the `[camunda][warning] UNKNOWN VALUES KEY` messages name. To make unknown keys fail now, set `global.strictValues: true`.

<p className="link-arrow">[Find unknown keys in your values](/self-managed/deployment/helm/operational-tasks/helm-values-schema-validation.md#find-unknown-keys)</p>

</div>
</div>

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### Grafana dashboards use the v2 dashboard schema and require Grafana 13 or later {#grafana-dashboards-v2-schema}

Starting with Camunda 8.11, the Grafana dashboards published in [`monitor/grafana`](https://github.com/camunda/camunda/tree/main/monitor/grafana) of the `camunda/camunda` repository use the new [v2 dashboard schema](https://grafana.com/whats-new/2025-04-11-new-dashboards-schema/). Camunda 8.10 is the last release that provides the dashboards in the classic format, which [Camunda deprecated in 8.10](/reference/announcements-release-notes/8100/8100-announcements.md#classic-grafana-dashboard-format-deprecated). The classic dashboards of 8.10 and earlier releases continue to work with your Grafana instance.

The dashboards of 8.11 require Grafana 13 or later. Earlier Grafana versions cannot import the v2 dashboard schema.

**Action:** Before you move to the dashboards of 8.11, upgrade your Grafana instance to version 13 or later. To keep using the dashboards in the classic format, import them from the `stable/8.10` branch or from the branch of the release you run.

</div>
</div>

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### Physical tenant ids must be lowercase alphanumeric as written {#physical-tenant-id-validation}

In Camunda 8.10, a physical tenant declared as `camunda.physical-tenants.tenant-a`, `TenantA`, or `tenant_a` was registered as `tenanta`, because Spring normalized the id (removing dashes and underscores and lowercasing it) before Camunda validated it.

Starting with 8.11, Camunda validates the id as you wrote it, against `^[a-z0-9]{1,64}$`. An id that was only valid after normalization stops the startup. The error message names the id to use instead. This applies to YAML, properties files, `SPRING_APPLICATION_JSON`, and environment variables named like properties. Underscore-style environment variables (`CAMUNDA_PHYSICALTENANTS_<ID>_…`) aren't affected. The 8.11 Helm chart is to apply the same rule to the keys of `orchestration.secretStore.physicalTenants` and fail the render. _Unverified: this depends on an open Helm chart pull request._

**Action:** Before you upgrade from 8.10, rename each affected tenant id to its normalized form, and change only that. For example, rename `tenant-a`, `TenantA`, and `tenant_a` to `tenanta`. Update every place that declares the id, including your Helm values and the `camunda.physical-tenants` keys in `orchestration.extraConfiguration`. Clients already address the tenant by the normalized id.

:::warning
Rename only to the normalized id. Any other id creates a new, empty tenant, and the data of the existing tenant stays behind in an orphaned partition group that you can't delete. _Unverified: this behavior comes from earlier code investigations by the engineering team, not from a check of the code or a test run._
:::

**Rollback:** _Unverified: these limits come from earlier code investigations by the engineering team._

- After you rename a tenant to its normalized id, going back to 8.10 keeps the tenant key, but this isn't a supported path. Restore an 8.10 backup instead.
- After you rename a tenant to any other id, the data of the original tenant stays orphaned.

<p className="link-arrow">[camunda/camunda#66012](https://github.com/camunda/camunda/pull/66012)</p>

</div>
</div>

## Engine

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### Schema location hints in BPMN and DMN models are ignored {#schema-location-hints-ignored}

Starting with 8.11.0-alpha2, Camunda validates BPMN and DMN models only against the schemas it ships with, and ignores the `xsi:schemaLocation` and `xsi:noNamespaceSchemaLocation` attributes in models. The same change is available in the 8.8.49, 8.9.31, and 8.10.13 patch releases.

You're affected if:

- Your BPMN models carry `xsi:schemaLocation` hints for a schema they rely on, for example for default values of attributes the model leaves out. Camunda then rejects or reads such a model differently. If Camunda can't read a deployed model after the update, its partition fails, and Optimize stops importing process definitions.

  Check and fix these models before you update. For each affected model, change it so it no longer relies on the hinted schema, and deploy it as a new version. [Migrate](/components/concepts/process-instance-migration.md) the running instances of the old version, or let them complete. Then [delete the old version](/components/concepts/resource-deletion.md).

  If you can't fix the models before you update, enable the setting that follows schema location hints, for both the Orchestration Cluster (`camunda.security.bpmn.follow-schema-location-hints`) and Optimize (`zeebe.followSchemaLocationHints`), before you update. Disable it once you've deleted the old versions.

  If a partition fails or Optimize stops importing process definitions after the update, enable the setting for that component and restart it. Then fix the models as described above.

  On Camunda 8 SaaS, [contact Camunda support](/reference/contact.md) to enable the setting.

  DMN models have no such setting. Camunda rejects a DMN model that relies on such hints, or raises an incident when it evaluates one, so fix those before you update.

- Your models carry `xsi:schemaLocation` hints for your own extension namespaces, and you rely on Camunda to reject models whose extensions don't match those schemas. Camunda now deploys these models. Validate those extensions in your own tooling instead, for example in your CI pipeline.
- Your application embeds zeebe-bpmn-model (for example through the Camunda Java client) or dmn-scala, and takes the XML parser (`javax.xml.parsers.DocumentBuilderFactory`) and the schema factory (`javax.xml.validation.SchemaFactory`) from different libraries, for example by adding Apache Xerces and overriding only one of them. Reading models then fails. Take both from the same library.

<p className="link-arrow">[Orchestration Cluster setting to follow schema location hints](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#camundasecuritybpmn)</p>
<p className="link-arrow">[Optimize setting to follow schema location hints](/self-managed/components/optimize/configuration/system-configuration-platform-8.md#general-settings)</p>

</div>
</div>

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### Unchanged variable values no longer propagate past the scope that holds them {#unchanged-variable-propagation}

Starting with 8.11, variable propagation stops at the first scope that already has a variable with that name, even if the new value is the same as the existing one. This matches the documented [variable propagation](/components/concepts/variables.md#variable-propagation) and fixes a [known bug](https://github.com/camunda/camunda/issues/55491): previously, an unchanged value kept propagating to higher scopes, where it could create the variable or silently overwrite a different value.

Most processes aren't affected. You're affected only if a process reads a variable after a sub-process completes, and that variable got there because an element inside the sub-process wrote back the **same name and the same value** the sub-process already held, through an output mapping, job variables, a message payload, or a called process's result.

Multi-instance activities, elements without output mappings, and job-based ad-hoc sub-processes keep the previous behavior for variables in their own scope. This doesn't apply to elements inside a multi-instance sub-process.

**Example:** A sub-process has an input mapping that sets the local variable `status` to `"approved"`. A task inside the sub-process has an output mapping that sets `status` to `"approved"` again.

- **Before 8.11:** The value is unchanged, so Camunda propagates `status` to the process instance. Elements after the sub-process can read it, and it replaces any other value of `status` there.
- **From 8.11:** Camunda updates only the local `status` of the sub-process and discards it when the sub-process completes.

**Action:**

- If a variable must be available after a sub-process, add an explicit output mapping to the sub-process, for example source `= status` and target `status`.
- Before upgrading, run your processes on an 8.11 test cluster. After each sub-process completes, check in Operate for process instance variables that are missing or have different values compared to 8.10.

Whether a process is affected depends on the variable values at runtime, so you can't reliably spot it in the BPMN diagram alone.

<p className="link-arrow">[Variable propagation by BPMN element](/components/concepts/variables.md#variable-propagation-by-bpmn-element)</p>

</div>
</div>

## Hub

<div className="release-announcement-row">
<div className="release-announcement-badge">
<span className="badge badge--breaking-change">Breaking change</span>
</div>
<div className="release-announcement-content">

#### Git sync rejects Git provider hosts on private networks by default {#git-sync-private-ip-addresses}

Git sync in Camunda Hub rejects Git provider URLs that resolve to private, loopback, or link-local IP addresses. Git sync requests to these hosts fail with a `400 Bad Request` error. Git sync with Azure DevOps keeps its existing checks.

This affects Self-Managed installations that sync with a self-hosted GitLab, GitHub Enterprise, or Bitbucket Data Center instance on a private network. If you set the Java proxy properties `http.proxyHost`, `https.proxyHost`, or `socksProxyHost`, the proxy resolves hostnames and the connect-time check is disabled. Hostname protection then depends on the egress rules of your proxy.

**Action:** If your Git provider runs on a private network, set `camunda.hub.git-sync.allow-private-ip-address` (environment variable `CAMUNDA_HUB_GITSYNC_ALLOWPRIVATEIPADDRESS`) to `true` before you upgrade.

<p className="link-arrow">[Git sync configuration](/self-managed/components/hub/configuration/properties.md#git-sync)</p>

</div>
</div>
