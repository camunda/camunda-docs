---
id: orchestration-cluster-api-rest-secrets
title: "Secrets"
description: "Learn about the shared request and response contract for the resolve and list secrets endpoints."
---

`POST /v2/secrets/resolve` and `POST /v2/secrets/list` use a shared request and response contract that differs from most of the Orchestration Cluster REST API.

For the complete request and response schema for each endpoint, see [Resolve secrets](./specifications/resolve-secrets.api.mdx) and [List secrets](./specifications/list-secrets.api.mdx). To understand what a `camunda.secrets.<name>` reference is and how Camunda resolves it elsewhere in the cluster, see [Secret resolution](../../components/concepts/secret-resolution.md). For Java client usage, see [Secrets](../java-client/secrets.md).

## Understand resolve responses

`POST /v2/secrets/resolve` accepts a batch of references and resolves each reference independently. A structurally valid request always returns HTTP 200, even if every reference in the batch fails.

Successfully resolved references are returned in `resolved`. References that cannot be resolved are returned in `errors`. A failure for one reference does not affect the others in the same batch.

### Review per-reference errors

Each entry in `errors` uses one of the following codes:

| Code                | Meaning                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| `NOT_FOUND`         | No secret exists for this reference.                                          |
| `ACCESS_DENIED`     | The caller lacks `SECRET:REVEAL` for this reference.                          |
| `INVALID_REFERENCE` | The reference is malformed or exceeds the length limit.                       |
| `UNREADABLE`        | The store contains a secret for this reference, but its value cannot be read. |

`UNREADABLE` does not mean that the secret is absent. Handle it differently from `NOT_FOUND` when responding to a failure.

### Check batch limits

A request can contain up to 20 references, with a maximum length of 256 characters per reference. The server deduplicates duplicate references within the same request and resolves each unique reference once.

### Understand HTTP 400 responses

`POST /v2/secrets/resolve` returns HTTP 400 only when the request itself is malformed. Examples include:

- A missing or non-array `references` field.
- More than 20 references.
- A `null` entry.

A well-formed request that fails to resolve every reference still returns HTTP 200 with `errors` populated.

## List secrets

`POST /v2/secrets/list` returns the names of references the caller is authorized to view. It never returns secret values.

Unauthorized references are omitted from the response rather than causing the request to fail.

The request body is optional and can be empty. The endpoint does not currently support pagination. Pagination is marked in the OpenAPI specification as a pre-GA follow-up.

### Filter by status

Use `filter.status` to list only references in a given state, for example to find secrets that have expired or are disabled. Pass a single status, or an operator such as `$in`, `$neq`, or `$notIn`:

```json
{ "filter": { "status": "EXPIRED" } }
```

```json
{ "filter": { "status": { "$in": ["DISABLED", "EXPIRED"] } } }
```

| Status           | Meaning                                                                      |
| :--------------- | :--------------------------------------------------------------------------- |
| `ACTIVE`         | The store doesn't report the secret as disabled, expired, or not yet active. |
| `DISABLED`       | The secret is disabled in the store.                                         |
| `EXPIRED`        | The secret's expiry date has passed.                                         |
| `NOT_YET_ACTIVE` | The secret's activation date is in the future.                               |

A secret can match more than one non-`ACTIVE` state. In that case, it's reported once, using the first matching state in this order:

1. `DISABLED`
2. `EXPIRED`
3. `NOT_YET_ACTIVE`

Resolution refuses secrets in any state other than `ACTIVE`.

Keep the following in mind when filtering:

- Only the [Azure Key Vault store](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#azure-key-vault-store) reports secret states. Every other store reports all its secrets as `ACTIVE`, so a filter that excludes `ACTIVE` returns an empty list for them.
- `ACTIVE` doesn't guarantee that a reference resolves. For example, a secret with an empty value is listed as `ACTIVE` but fails to resolve.
- In the Azure Key Vault store's container mode, a disabled container secret lists no references at all, so a `DISABLED` filter returns an empty list. An empty result there doesn't mean that nothing is disabled. See [Azure secret state](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#azure-secret-state).
- The filter matches each secret's current state, not upcoming changes. A secret that expires in one minute still matches `ACTIVE`.
- The response contains only reference names. With an operator such as `$in`, you can't tell which status each reference matched.
- Listing reads the current state from the store, but resolution can still return a value cached before the secret was disabled or expired. That value is served until its cache entry expires, at the latest after [`camunda.secrets.cache.ttl`](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#secret-cache).
- The filter only narrows the result. It never widens access, so the response still contains only references the caller holds `SECRET:READ` on.

The status filter is available from Camunda 8.11. An older cluster rejects a request with a filter with `400 Bad Request`.

The client libraries expose the same filter: the [Java client](../java-client/secrets.md#filter-by-status), the [TypeScript SDK](/apis-tools/typescript/api-reference/index/classes/CamundaClientBase.md#listsecrets), the [C# SDK](/apis-tools/csharp-sdk/api-reference/models.md#secretlistfilter), and the [Go SDK](/apis-tools/go-sdk/api-reference/camunda-client.md#listsecrets).

## Grant required permissions

Resolving a reference requires `SECRET:REVEAL`. Listing requires `SECRET:READ`. Neither permission grants the other.

See [Authorizations](../../components/concepts/access-control/authorizations.md) for details about permissions on the `SECRET` resource and who receives them by default.
