---
id: manage-secrets
title: Manage cluster secrets
description: Create secrets and reference them in your connectors without exposing sensitive information in your BPMN processes.
---

Create [SaaS-managed secrets](/reference/glossary.md#saas-managed-secret) and reference them in your connectors without exposing sensitive information in your BPMN processes.

:::note
This page applies to Camunda 8 SaaS. For clusters in Self-Managed, see [clusters in Self-Managed](/components/hub/organization/manage-clusters/index.md), and [connector secrets configuration](/self-managed/components/connectors/connectors-configuration.md).
:::

:::warning
Secrets on the **Cluster secrets** tab are managed at the cluster level, so ensure you deploy your processes to the cluster that contains the necessary secrets.
If you deploy and the secret is missing, [Operate](../../operate/operate-introduction.md) will show an incident.
:::

## Create a secret

To manage secrets:

1. In the left navigation, click **Environments**. Click **Clusters**, then select a cluster.
1. On the **Cluster secrets** tab, click **Create new secret**.
1. Provide a **Key** for your secret that you will use to reference your secret from your connector.
1. Provide the **Value** that will be assigned to the **Key**.

   ![secrets-create](./img/cluster-detail-secrets-create.png)

1. Click **Create** and view your new secret in the list.

:::tip
In Self-Managed, review [connector secrets configuration](/self-managed/components/connectors/connectors-configuration.md).
:::

## Use secrets in a workflow

Secrets are used inside connector tasks in your BPMN model. Add a connector task, then reference the secret key with a [secret reference](/reference/glossary.md#secret-reference-orchestration-cluster) in a field that supports secrets. Use the recommended `camunda.secrets.<key>` syntax. It also works in the input mappings of any job worker, not only in connector tasks. The [legacy syntax](#use-legacy-secret-references) remains supported for existing models.

Text around the secret, for example an authorization header value:

```feel
="Bearer " + camunda.secrets.MY_API_KEY
```

A secret in a FEEL context:

```feel
= { myHeader: camunda.secrets.MY_API_KEY }
```

For more details on where secrets are supported, see [using `camunda.secrets.*` references](/components/connectors/use-connectors/index.md#using-camundasecrets-references). To learn how to update existing references, see [rewrite secret references](/components/connectors/use-connectors/migrate-secrets.md#rewrite-secret-references).

To reuse a complete set of authentication and connection settings, rather than a single value, see [credentials](/components/hub/organization/credentials/index.md). A credential's sensitive fields reference secrets you create here.

## Reference connector secrets as `camunda.secrets.<name>`

In SaaS, `camunda.secrets.<key>` is the recommended way to reference the connector secrets you create here. Camunda resolves these references centrally, and you can use them directly in connector fields that accept a FEEL expression and in input mappings. The legacy `{{secrets.KEY}}` syntax remains supported. For example, write `Bearer {{secrets.MY_API_KEY}}` as `="Bearer " + camunda.secrets.MY_API_KEY`.

To move existing models to this syntax, see [Migrate to `camunda.secrets.<name>`](/components/connectors/use-connectors/migrate-secrets.md#migrate-in-saas). In SaaS, you only update the references in your models.

To learn how to use these references, see [Secret references in input mappings](/components/concepts/variables.md#secret-references-in-input-mappings). To understand how Camunda resolves a reference before job activation, see [Secret resolution and job activation](/components/concepts/secret-resolution-and-job-activation.md).

In SaaS, the secret store is provisioned and managed for you. You don't configure a store type, path, or credentials. Add and update values on the **Cluster secrets** tab; the cluster can resolve them without additional setup.

In Self-Managed, an operator must [configure the secret store](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#secrets).

A key referenced as `camunda.secrets.<key>` can contain only ASCII letters, digits, `_`, and `-`. Rename any key with other characters before you use it this way. To learn where such a key still works, see [reference a name with other characters](/components/concepts/secret-resolution.md#reference-a-name-with-other-characters). A key with a `-` must be backtick-escaped in FEEL (for example, `` =camunda.secrets.`db-password` ``), because a bare `-` is FEEL's minus operator.

## Use legacy secret references

Existing models can keep using the [legacy secret reference](/reference/glossary.md#secret-reference-legacy) `{{secrets.<key>}}`. The legacy syntax remains fully supported, so you can [migrate to the new syntax](/components/connectors/use-connectors/migrate-secrets.md#migrate-in-saas) at your own pace.

In a plain text field, such as an authorization header value, use the placeholder directly:

```txt
Bearer {{secrets.MY_API_KEY}}
```

In a FEEL expression, wrap the placeholder in double quotes:

```feel
= { myHeader: "{{secrets.MY_API_KEY}}" }
```
