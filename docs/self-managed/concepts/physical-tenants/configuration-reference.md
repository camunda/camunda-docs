---
id: configuration-reference
title: "Configuration reference"
sidebar_label: "Configuration reference"
description: "Configure Physical Tenants in Self-Managed deployments with root defaults, per-tenant overrides, and startup validation rules."
---

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

## Configuration model

Configuration is static. You define Physical Tenants in application configuration, then apply changes with a rolling restart.

At startup, Camunda resolves tenant configuration using this model:

1. Root-level `camunda.*` acts as the implicit base configuration.
2. The `default` Physical Tenant is always present.
3. Optional `camunda.physical-tenants.default.*` overrides the root-level values for the default Physical Tenant.
4. Additional tenants are configured under `camunda.physical-tenants.<tenant-key>.*`.

## Section structure

Use this structure for Physical Tenants:

```yaml
camunda:
  # Root-level defaults (implicit default tenant base)
  data:
    secondary-storage:
      rdbms:
        url: jdbc:postgresql://db/shared
  security:
    authentication:
      method: oidc
      providers:
        # Cluster-level provider definitions
        oidc:
          my-idp:
            issuer-uri: https://my-idp.example.com/realms/camunda
            client-id: camunda-client
            client-secret: ${MY_IDP_CLIENT_SECRET}
            audiences:
              - camunda-api
            username-claim: preferred_username

  physical-tenants:
    # Optional overrides for the always-present default tenant
    default:
      cluster:
        # Required when you override default-tenant values
        partition-count: 3
      data:
        secondary-storage:
          rdbms:
            url: jdbc:postgresql://db/default_tenant
      security:
        authentication:
          providers:
            assigned:
              - my-idp

    # Additional Physical Tenant
    tenanta:
      cluster:
        partition-count: 3
      data:
        secondary-storage:
          rdbms:
            url: jdbc:postgresql://db/tenanta
      security:
        authentication:
          providers:
            assigned:
              - my-idp
```

## Required and optional properties per tenant

Each configured tenant under `camunda.physical-tenants.<tenant-key>` must assign at least one identity provider through `security.authentication.providers.assigned`. All other tenant-level properties are optional overrides of the root-level defaults.

Identity providers are usually defined at the cluster level, then assigned per tenant. A tenant can also define a provider of its own under `camunda.physical-tenants.<tenant-key>.security.authentication.providers.oidc.<provider-id>`, and must then assign it as well.

For the full list of available properties, see the [Orchestration Cluster configuration properties](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md) reference.

## Cluster-wide defaults and per-tenant overrides

Use root-level `camunda.*` for shared defaults across all tenants.

Use `camunda.physical-tenants.<tenant-key>.*` only for tenant-specific differences.

A tenant value overrides the root value field by field, and the tenant keeps each root value it does not set. This also applies to each property of an identity provider. A list, such as `audiences` or `scope`, replaces the root list instead of adding to it.

Some properties are cluster-scoped and cannot be overridden per tenant. Per-tenant override behavior is indicated in the [Orchestration Cluster configuration properties](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md) reference.

## Default tenant behavior and compatibility

The `default` Physical Tenant is always present and immutable.

For backward compatibility:

- Existing root-level single-tenant configuration maps to the `default` Physical Tenant.
- If you upgrade from 8.9 to 8.10, no manual migration step is required for this mapping.
- `camunda.physical-tenants.default.*` is interpreted as overrides for the existing default tenant, not as creation of a new tenant.

## Validation and constraints

At startup, configuration validation enforces tenant-level constraints. Any validation failure prevents the cluster from starting. Most validation failures throw a `UnifiedConfigurationException`. Secret store and cache validation is an exception and throws an `IllegalStateException` or `IllegalArgumentException` directly. These validation failures don't have a separate error code. Camunda reports the message at startup instead of logging it as a warning. For the exact error message when a tenant is missing `providers.assigned`, see [IdP provider assignment](./authentication-authorization.md#idp-provider-assignment).

Known constraints and behavior:

- Tenant keys in `camunda.physical-tenants.<tenant-key>` must be lowercase alphanumeric (`[a-z0-9]+`) with a maximum length of 64 characters.
- Validation rejects unsupported or colliding storage configurations across tenants.
- For RDBMS-backed secondary storage, the combination of `camunda.data.secondary-storage.rdbms.url` and the effective table prefix must be unique per tenant.
- For Elasticsearch and OpenSearch, the effective index prefix must be unique per tenant.
- For object stores, backend-specific location combinations must be unique per tenant:
  - AWS S3: Bucket name and bucket path.
  - GCP: Bucket name and prefix.
  - Azure: Container name, container path, and endpoint.
  - Local filesystem: Path.
- Validation failures are startup failures, not runtime warnings.
- **Identity providers**: two providers that a tenant assigns must not use the same `issuer-uri`. Issuer URIs that differ only by a trailing slash are the same issuer.
- **Client secret**: a tenant that changes the `issuer-uri` or `token-uri` of a cluster-level provider must set its own `client-secret`, so that the cluster secret is not sent to another identity provider. This does not apply with `client-authentication-method: private_key_jwt`. An `issuer-uri` that differs only by a trailing slash is not a change, but any change to `token-uri` is.
- **Document store**: non-default tenants must declare `document.assigned`. Startup also fails if two tenants resolve to the same provider, bucket or container, and path. The error names the conflicting tenants.
- **Secrets**: each physical tenant supports at most one secret store, and its ID must be `default`; any other ID is rejected. Camunda validates the cache settings per tenant. `ttl` must be at least `1m` and use whole minutes, and `max-size` must be at least `1`. To override the root-level `camunda.secrets.*` defaults for a physical tenant, use `camunda.physical-tenants.<tenant-key>.secrets.*`. With the [environment variable store](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#environment-variable-store), each tenant needs a prefix that doesn't overlap another tenant's. A tenant that inherits the root prefix overlaps the `default` tenant, so Camunda refuses to start unless you override the prefix for every additional tenant.

### Startup error message formats

**Secondary storage (RDBMS, Elasticsearch, or OpenSearch) location conflict:**

```text
Physical tenants must not share a secondary-storage location, or they would write into the same
database. Use a distinct connection, or a distinct index/table prefix per tenant. Conflicts: tenants
[tenanta, tenantb] share the same secondary-storage location [type=rdbms,
connection=jdbc:postgresql://db/shared, namespace='']
```

For Oracle, a colliding RDBMS location additionally appends a hint to isolate by schema-per-user instead: `To isolate Oracle physical tenants by schema-per-user (distinct DB users on a shared jdbc url), set data.secondary-storage.rdbms.database-vendor-id: oracle on each tenant.`

**Document store location conflict:**

```text
Physical tenants must not share a document store location, or they would read and write into the
same backing storage. Use a distinct bucket, container, or path per tenant, and never nest one
tenant's path inside another's. A nested path is reachable through a caller-supplied document id,
which no object store bounds at '/'. Conflicts: tenants [tenanta, tenantb] share the same document
store location [provider=aws, namespace=[company-docs-bucket], keyPrefix='tenant-a']
```

If one tenant's path is nested inside another's rather than identical, the message instead reads: `tenant <enclosing> 's document store location [...] encloses tenant <enclosed> 's [...]`.

**Secret store or cache misconfiguration:**

```text
Physical tenant 'riskprod' has 2 secret stores configured, but only one is supported at this time
```

```text
Physical tenant 'riskprod' configures secret store 'primary', but the only supported store id is
'default'; rename camunda.physical-tenants.riskprod.secrets.stores.file.primary to
camunda.physical-tenants.riskprod.secrets.stores.file.default
```

```text
Physical tenant 'riskprod' has an invalid secret cache configuration: camunda.secrets.cache.ttl must
be at least 1 minute, but was PT30S
```

```text
Physical tenant 'riskprod' has an invalid secret cache configuration: camunda.secrets.cache.ttl must
be a whole number of minutes, but was PT1M30S
```

```text
Physical tenant 'riskprod' has an invalid secret cache configuration: camunda.secrets.cache.max-size
must be at least 1, but was 0
```

```text
File store 'default' for physical tenant 'riskprod' has no path configured
```

```text
Environment-variable store 'default' for physical tenant 'riskprod' has an invalid
camunda.physical-tenants.riskprod.secrets.stores.env.default.prefix: The prefix 'CAMUNDA_SECRET_'
overlaps the reserved prefix 'CAMUNDA_', so a secret reference could read the platform's own
settings or credentials
```

```text
Physical tenants must not configure overlapping environment-variable secret store prefixes, or one
tenant would resolve another's secrets. Give every tenant a distinct prefix under
camunda.physical-tenants.<id>.secrets.stores.env.<store>.prefix that does not start with another
tenant's prefix. Conflicts: 'default' (prefix 'SECRET_') and 'riskprod' (prefix 'SECRET_PT1_')
```

The cache messages always report the canonical `camunda.secrets.cache.*` property path, even when the
value came from a `camunda.physical-tenants.<tenant-key>.secrets.cache.*` override; the tenant name in
the surrounding sentence is what identifies which tenant's override is at fault.

## Configuration examples

### application.yaml

```yaml
camunda:
  data:
    secondary-storage:
      rdbms:
        url: jdbc:postgresql://db/default
  document:
    default-store-id: shared-s3
    aws:
      shared-s3:
        bucket-name: company-docs-bucket
        bucket-path: default/

  database:
    url: jdbc:postgresql://db/default

  security:
    authentication:
      method: oidc
      providers:
        oidc:
          corp-idp:
            issuer-uri: https://corp-idp.example.com/realms/camunda
            client-id: camunda-client
            client-secret: ${CORP_IDP_CLIENT_SECRET}
            audiences:
              - camunda-api
            username-claim: preferred_username

  physical-tenants:
    default:
      cluster:
        partition-count: 3
      document:
        default-store-id: shared-s3
        assigned:
          - shared-s3
        # inherits bucket-path: default/ from root
      security:
        authentication:
          providers:
            assigned:
              - corp-idp

    riskprod:
      cluster:
        partition-count: 3
      data:
        secondary-storage:
          rdbms:
            url: jdbc:postgresql://db/riskprod
      database:
        url: jdbc:postgresql://db/riskprod
      document:
        default-store-id: shared-s3
        assigned:
          - shared-s3
        aws:
          shared-s3:
            bucket-path: riskprod/ # distinct path, no collision with default
      security:
        authentication:
          providers:
            assigned:
              - corp-idp
        initialization:
          roles:
            - roleId: riskprod-admin
              name: Risk Production Admin
              mappingRules:
                - riskprod-admins-mapping
          mappingrules:
            - mapping-rule-id: riskprod-admins-mapping
              claim-name: groups
              claim-value: risk-admins
          authorizations:
            - ownerType: ROLE
              ownerId: riskprod-admin
              resourceType: RESOURCE
              resourceId: "*"
              permissions:
                - CREATE
            - ownerType: ROLE
              ownerId: riskprod-admin
              resourceType: PROCESS_DEFINITION
              resourceId: "*"
              permissions:
                - CREATE_PROCESS_INSTANCE
                - UPDATE_PROCESS_INSTANCE
                - READ_PROCESS_INSTANCE
                - READ_PROCESS_DEFINITION
```

Every explicitly configured tenant needs its own `security.initialization` block when authorization is enabled; it is not inherited from the root or from other tenants.

### Environment variables

Spring environment variable mapping follows canonical property conversion. For example, a root-level property and its per-tenant override:

```bash
CAMUNDA_DATA_SECONDARYSTORAGE_RDBMS_URL=jdbc:postgresql://db/default
CAMUNDA_PHYSICALTENANTS_RISKPROD_DATA_SECONDARYSTORAGE_RDBMS_URL=jdbc:postgresql://db/riskprod
```

If YAML and environment variables are used together, use the same normalized tenant key in both forms.

:::note Related pages

- [Physical Tenant isolation model](./index.md)
- [Provisioning and lifecycle](./provisioning-and-lifecycle.md)
- [Multi-tenancy overview](../multi-tenancy/index.md)
- [Cluster admin](/components/admin/cluster-admin.md) for configuring access to cluster-wide operations

:::
