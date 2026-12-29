---
id: credentials-modeling-interface
title: Configure credentials in the modeling interface
description: "Select, create, edit, and upgrade a credential from the properties panel in the Camunda Hub modeling interface."
keywords: [credential, credentials, modeling, authentication]
---

Select an existing [credential](./index.md) on a connector task in the Camunda Hub modeling interface, or create a new one without leaving the properties panel.

:::note
This page covers credentials that authenticate connector tasks, such as an AWS Credential. It is unrelated to the [client credentials](/components/hub/workspace/modeler/run-or-publish-your-process.md#missing-client-credentials) required to deploy or run a process, which authenticate Camunda Hub against your cluster.
:::

## Select a credential

Connectors that support credentials show a credential field in the properties panel, such as **AWS Credential**. Select the field to open the credential chooser, which lists the credentials deployed to the environment you're [connected to](../../workspace/modeler/modeling/connect-to-a-runtime.md) that match the credential type the connector needs. On a Self-Managed cluster with several environments, the chooser also lists credentials deployed only to another environment on that cluster; those don't resolve at runtime in the environment you are connected to.

Selecting a credential stores only a reference to it in your diagram. The credential's values stay in the environment they were deployed to.

If no credential matches, the chooser tells you so by name, for example `Cannot find AWS Credential with name AWS_PROD`. This usually means the credential doesn't exist in the connected environment, or it was created for a different credential type.

## What you can do in the chooser

What the chooser offers depends on whether you can edit the diagram, that is, whether you have edit access to the project.

| Situation                                                            | Available actions                                 |
| -------------------------------------------------------------------- | ------------------------------------------------- |
| You can edit the diagram                                             | Select a credential, or create a new one.         |
| You can edit the diagram, and the selected credential is compatible  | Select a credential, or edit the selected one.    |
| You can edit the diagram, and the selected credential is out of date | Select a credential, or upgrade the selected one. |
| You cannot edit the diagram                                          | Select a credential only.                         |

This only controls what the chooser offers. On the [**Credentials** page](./index.md#permissions), any member of your organization who has access to Camunda Hub can manage credentials, and the cluster's own authorizations apply whenever Hub writes a credential to it.

The chooser is unavailable while you aren't connected to an environment, while you work offline, while the connected environment is paused, or when it runs a Camunda version before 8.10. The field tells you which of these applies.

A connector declares the minimum credential version it needs. A newer credential always satisfies an older requirement, so upgrading is only needed when a credential is older than the connector requires.

## Create a credential

To create a credential from the properties panel:

1. Open the credential field, then select the option to create a new credential.
2. Enter a **Credential name**. Camunda Hub suggests a **Credential ID** based on the name.
3. Change the **Credential ID** if you want a different one. You cannot change it after the credential is created.
4. Fill in the fields for this credential type. For a sensitive field, enter a reference to a secret that already exists on the cluster, using `camunda.secrets.` followed by the secret key, such as `camunda.secrets.AWS_SECRET_KEY`. Select the field to pick from the secrets on the cluster behind the connected environment.
5. Save the credential. Camunda Hub creates it in the connected environment and selects it on the connector task.

Camunda Hub highlights a sensitive field and warns you when its value is not a secret reference. Saving is still allowed, so replace the value with a reference to keep the sensitive value in the secrets vault. For the reference syntax, see [reference a secret from a credential field](./index.md#reference-a-secret-from-a-credential-field).

Camunda Hub checks whether the secret you referenced exists on the cluster, without revealing its value. If the secret is missing, you see a warning, but you can still save the credential. The connector fails at runtime until the secret exists.

A value that embeds `camunda.secrets.` mid-word, such as `foo.camunda.secrets.AWS_SECRET_KEY`, holds no reference, so Camunda Hub reports it as plain text rather than as a missing secret. The plain-text warning replaces the missing secret warning on that field.

:::note
You cannot create the secret itself here. Add the secret to the cluster first in [Connector secrets](/components/saas/clusters/manage-secrets.md), then reference it from the credential.
:::

A credential you create here is managed in Camunda Hub immediately. It appears on the **Managed in Hub** tab of the [**Credentials** page](./index.md#managed-credentials).

## Edit or upgrade a credential

Editing a credential opens the same form, pre-filled with its current values. Saving replaces the credential's values in the environment, which takes effect immediately for every process that references it.

Upgrading a credential opens the same form and shows the fields that the newer credential version adds. Fill them in and save to make the credential usable with the connector version you are modeling against.

## Check whether a credential works

When the connected environment runs Camunda 8.11.0-alpha3 or later, the modeling interface checks whether a credential's connection works, for example whether AWS accepts the access key. A connector runtime of the connected cluster runs the check as a [probe](/components/concepts/probes.md), with your identity and the secret values the cluster resolves. The check never blocks you: you can still save the credential, deploy, and test the task.

Only some credential types can be checked. For a type the connector runtime can't validate, or when the check can't run, for example because you lack the [permissions to validate](./index.md#permissions) or the cluster doesn't answer in time, the modeling interface shows nothing.

### On the connector task

When you select a connector task, Camunda Hub checks the credential selected in each of its credential fields. A credential that works shows nothing. A credential that fails shows a warning on its credential field, on the task in the canvas, and in the [**Problems** panel](/components/hub/workspace/modeler/modeling/fix-problems-in-your-diagram.md). The warning gives the cluster's message, followed by `Edit the credential to fix it.`, or `Ask an administrator to fix it.` if you can't edit the diagram.

A credential that works isn't checked again for 5 minutes, so a credential that stops working in that time shows no warning until then. To check a failed credential again, select the task again after at least 30 seconds. Saving a credential, or connecting to another environment, clears its result.

### In the credential dialog

When you create, edit, or upgrade a credential, the dialog checks the values you entered about a second after you stop typing. When you edit an existing credential, it checks the stored values as soon as the dialog opens. The result appears at the top of the dialog:

| Notice                                                                                                | Meaning                                                                                                                                                                                     |
| :---------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Checking connection`                                                                                 | The check is running.                                                                                                                                                                       |
| `Connection works`                                                                                    | The connector runtime accepted the values.                                                                                                                                                  |
| `Connection failed`, or the cluster's message                                                         | The connector runtime rejected the values, or a secret they reference can't be resolved. The message says why when the cluster gives a reason.                                              |
| `Fill in all required fields to check whether the connection works.`                                  | A required field is empty or invalid.                                                                                                                                                       |
| `Reference an existing secret in each secret field to check whether the connection works.`            | A secret field references a secret that doesn't exist on the cluster, or contains only `camunda.secrets.`.                                                                                  |
| `The connection is not checked while a secret field contains plain text. Reference a secret instead.` | A secret field holds a plain value. The dialog never sends plain values for checking. See [store sensitive values as secrets](./index.md#store-sensitive-values-as-secrets-not-plain-text). |

The dialog shows no notice when the connected environment uses Basic authentication or runs a version before 8.11.0-alpha3.

A failure that a secret can cause ends with `If you changed a secret recently, the cluster can still use its previous value for up to 20 minutes.` For the messages on the **Credentials** page, which use the same check, see [validate a credential](./index.md#validate-a-credential).

## Additional resources

- [Credentials](./index.md)
- [Run or publish your process](/components/hub/workspace/modeler/run-or-publish-your-process.md)
