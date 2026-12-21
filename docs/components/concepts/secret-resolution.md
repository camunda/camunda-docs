---
id: secret-resolution
title: "Secret resolution"
description: "Learn about secret resolution references, resolution paths, and where resolution is scoped and cached."
---

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

## About

Secret resolution replaces a `camunda.secrets.<name>` reference, known as a [secret reference (Orchestration Cluster)](/reference/glossary.md#secret-reference-orchestration-cluster), with the value a configured secret store holds for it, without that value being written into a process model, a job variable literal, or a configuration file.

- This is a separate mechanism from the connector runtime's `{{secrets.<name>}}` syntax, now named "Secret reference (legacy)".
- By default, the two forms are resolved independently by different components, and each reads only its own store or providers.
- Optionally, if the connector runtime is configured for it (`camunda.connector.secret-resolver.legacy.mode` set to `FALLBACK`), a legacy reference the runtime cannot find in its providers falls back to the `camunda.secrets.<name>` store. See [Using `camunda.secrets.*` references](/components/connectors/use-connectors/index.md#using-camundasecrets-references).

:::note
The legacy form was the subject of [security notice 61](/reference/notices.md#notice-61), where an unscoped reference could resolve outside the field it was written in. The secret filter that notice introduces applies only to the legacy form. `camunda.secrets.<name>` resolution isn't affected: the broker records each reference's position in the job variables and replaces only that position, so a reference can't resolve at a field where it wasn't written.
:::

:::tip
Desktop Modeler and Camunda Hub flag legacy secret usage when the diagram's selected engine supports `camunda.secrets.<name>`. Use that hint to guide your migration to the new syntax.
:::

### Availability

Secret resolution is available in both SaaS and Self-Managed.

- See [availability](/components/concepts/secret-resolution-and-job-activation.md#availability) for what each offering provides and what you configure.
- For an overview of how secrets work in Camunda, including where values are stored and created, see [secrets](secrets.md).

## Reference syntax

A reference has the form `camunda.secrets.<name>`, where `<name>` is a single, non-empty token of ASCII letters, digits, `_`, and `-`.

`camunda.secrets.<name>` is authored as a FEEL expression (`=camunda.secrets.<name>`), so a dashed name has to be backtick-escaped. A bare dash is FEEL's minus operator:

```feel
=camunda.secrets.`db-password`
```

An unescaped dashed name is not a reference. FEEL reads `=camunda.secrets.db-password` as the reference `db` minus the variable `password`.

Name your secrets with ASCII letters, digits, `_`, and `-` only, so a reference works everywhere Camunda reads secrets.

### Reference a name with other characters

Backtick-escape a name with other characters, such as `tls.crt` or `résumé`, to reference it, for example ``=camunda.secrets.`tls.crt` ``. This only works in input mappings on tasks handled by a job worker or an outbound connector. Use such a name only if your secret store already holds it and you can't rename it.

The engine finds a reference by parsing the FEEL expression, so any name FEEL accepts between backticks resolves. Every other place reads secrets through the `/v2/secrets` API, which only accepts names matching `[\p{Alnum}_-]+`.

| Where the reference is used                                                      | `API_TOKEN`, `` `db-password` `` | `` `tls.crt` ``, `` `résumé` `` |
| :------------------------------------------------------------------------------- | :------------------------------: | :-----------------------------: |
| Input mapping or connector field on a job worker or outbound connector           |               Yes                |               Yes               |
| Inbound connector property                                                       |               Yes                |               No                |
| Camunda Hub credential field                                                     |               Yes                |               No                |
| Legacy `{{secrets.<name>}}` reference resolved through fallback mode             |               Yes                |               No                |
| Value of a `SECRET_REFERENCE` cluster variable                                   |               Yes                |               No                |
| `POST /v2/secrets/resolve`, `POST /v2/secrets/list`, and `SECRET` authorizations |               Yes                |               No                |

## Resolution paths

There are two resolution paths:

|          | Broker path                             | Gateway API path                                                                       |
| :------- | :-------------------------------------- | :------------------------------------------------------------------------------------- |
| Used by  | Job workers, outbound connectors        | Inbound connectors (`POST /v2/secrets/resolve`), Camunda Hub (`POST /v2/secrets/list`) |
| When     | Asynchronously, ahead of job activation | On demand, per request                                                                 |
| Delivery | Long polling and job push               | The HTTP response                                                                      |

### Broker path

The broker path resolves references in a job's variables in the background and injects the resolved values only when the job is activated. See [secret resolution and job activation](secret-resolution-and-job-activation.md) for the scheduler, caching, and delivery mechanics, including why no resolved value reaches a record, runtime state, or log on this path.

### Gateway API path

The gateway API path serves callers that have no job to wait on.

- An inbound connector resolves the references an expression evaluation used, in batches, through `POST /v2/secrets/resolve`.
- Camunda Hub calls `POST /v2/secrets/list` to offer known reference names in a [credential's](/components/hub/organization/credentials/index.md) secret fields.

Both endpoints share a request and response contract described in [secrets](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-secrets.md). For the full request and response schema of each, see [resolve secrets](/apis-tools/orchestration-cluster-api-rest/specifications/resolve-secrets.api.mdx) and [list secrets](/apis-tools/orchestration-cluster-api-rest/specifications/list-secrets.api.mdx).

## Physical tenant scope

A reference names no store, so it always addresses the physical tenant's `default` secret store: `camunda.secrets.X` means `camunda.secrets.default.X`.

Each physical tenant supports exactly one secret store, counted across every store type combined, and that store's ID must be `default`. Configuring a second store under a different ID is rejected at startup.

Resolving and listing both read the secret stores of the caller's physical tenant only, never another tenant's stores. See [validation and constraints](/self-managed/concepts/physical-tenants/configuration-reference.md#validation-and-constraints) for how the one-store-per-tenant rule is validated, and [secrets](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#secrets) for store configuration.

## Cache behavior

Resolving is cache-first on both paths: the broker's background scheduler and the gateway's resolve endpoint each serve a reference from the store's cache when the cache already holds it, and only read the backing store for a reference the cache doesn't hold yet.

Listing is different by design. What a store's cache holds is the values it has resolved so far, not the tenant's full set of secrets. `/v2/secrets/list` always reads the configured stores directly rather than serving from the cache.

## Unsupported features

The following features are not currently supported:

| Unsupported feature                            | Details                                                                                                                                                                                                                                     |
| :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| More than one secret store per physical tenant | A reference always addresses the `default` store.                                                                                                                                                                                           |
| Pinning a secret to a non-current version      | AWS Secrets Manager secrets cannot be pinned to a version stage other than `AWSCURRENT`, GCP Secret Manager secrets cannot be pinned to a version other than `latest`, and Azure Key Vault secrets are always read at their latest version. |
| Paginating a `POST /v2/secrets/list` response  | See [secrets](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-secrets.md#list-secrets).                                                                                                                           |

## Testing

To supply cluster secrets when you test processes with Camunda Process Test, see [cluster secrets in Camunda Process Test](/apis-tools/testing/connectors.md#cluster-secrets).

## Related resources

- [Secret resolution and job activation](secret-resolution-and-job-activation.md) covers the broker path in detail: the scheduler, retries, and both delivery paths.
- [Troubleshoot secret resolution failures](secret-resolution-incidents.md) covers the incidents raised when a reference or its injection fails.
- [Authorizations](access-control/authorizations.md) covers the `SECRET` resource's `READ` and `REVEAL` permissions.
- [Secrets](/apis-tools/java-client/secrets.md) covers the Java client's resolve and list commands, including how a per-reference failure is reported.
