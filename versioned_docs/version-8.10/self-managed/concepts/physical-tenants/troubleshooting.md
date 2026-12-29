---
id: troubleshooting
title: "Troubleshoot Physical Tenants"
sidebar_label: "Troubleshooting"
description: "Diagnose startup, routing, authorization, storage, and performance problems in an Orchestration Cluster running multiple Physical Tenants."
---

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

## About

Learn how to diagnose problems specific to running multiple Physical Tenants in one Orchestration Cluster, and separate them from general cluster faults.

Most symptoms in a multi-tenant cluster fall into one of two categories: the whole cluster is unhealthy, or a single Physical Tenant is degraded while its peers keep serving traffic. Start by determining which one you have, because the two have different causes and different fixes.

## Determine the scope of the problem

```mermaid
graph TD
    start["Symptom reported"]
    cluster{"Is /cluster/v2/status healthy?"}
    allTenants{"Do all tenants fail\nthe same way?"}
    oneTenant["Single degraded tenant\nCheck that tenant's storage,\nconfiguration, and authorization"]
    clusterWide["Cluster-wide fault\nTroubleshoot as a normal\nsingle-tenant cluster"]
    infra["Shared infrastructure\nCheck gateways, brokers,\nand network"]

    start --> cluster
    cluster -->|No| clusterWide
    cluster -->|Yes| allTenants
    allTenants -->|Yes| infra
    allTenants -->|No| oneTenant

    classDef decision fill:#e4eef8,stroke:#2272c9,color:#14082c
    classDef outcome fill:#fde8da,stroke:#fc5d0d,color:#14082c

    class cluster,allTenants decision
    class oneTenant,clusterWide,infra outcome
```

Use these endpoints to answer the questions above:

| Endpoint                             | Scope   | Tells you                                                                                      |
| :----------------------------------- | :------ | :--------------------------------------------------------------------------------------------- |
| `/cluster/v2/status`                 | Cluster | Whether the cluster as a whole is operational. Requires no credentials.                        |
| `/cluster/v2/topology`               | Cluster | Physical Tenant topology and per-tenant status. Requires cluster-admin.                        |
| `/physical-tenants/{id}/v2/topology` | Tenant  | Whether one tenant can accept work, and which partitions are available.                        |
| `/actuator/cluster`                  | Cluster | Cluster topology, plus `pendingChange` and `lastChange` for configuration changes in progress. |
| `/actuator/health`                   | Node    | Whether an individual broker or gateway node is healthy.                                       |

`/physical-tenants/{id}/v2/topology` is the tenant-prefixed form of `/v2/topology`, not a separate endpoint. An unprefixed `/v2/topology` request returns the `default` tenant's topology only; for the cluster-wide aggregate, use `/cluster/v2/topology`.

The `/cluster/v2/...` and `/physical-tenants/...` endpoints are served on the Gateway REST port, 8080 by default. The `/actuator/...` endpoints are served on the management port, 9600 by default.

If `/cluster/v2/status` is healthy but one tenant is failing, the problem is scoped to that tenant. Troubleshoot it with the sections below rather than treating it as a cluster outage.

## Degraded tenants

A Physical Tenant most often becomes **degraded** because its secondary storage is unusable, for example because its schema could not be initialized or its database is unreachable. Secondary storage is not the only cause of a degraded tenant, but it's the one this section covers.

### What you observe

- Storage-dependent `/v2/...` REST endpoints for that tenant return `503 Service Unavailable` with a `Retry-After` header and a problem-detail body.
- Other Physical Tenants continue serving requests normally.
- On Elasticsearch and OpenSearch deployments where the secondary-storage readiness check is enabled, the check is `UP` as long as at least one tenant is serviceable. The overall readiness group can still be `DOWN` because of other readiness contributors.
- The per-tenant readiness gauge `camunda.physical.tenant.secondary.storage.ready` reports `0` for the affected tenant.
- The `physicalTenantSchemaInitialization` contributor of `/actuator/health` reports the affected tenant as `DEGRADED` or `DOWN`, with its schema-initialization state, the number of failed attempts, and the last error. See [schema-initialization health](./storage-isolation.md#schema-initialization-health).
- Per-tenant transition logs name the tenant and state whether an operator needs to act.

### How recovery works

Camunda retries initialization for each degraded tenant in the background, with exponential backoff starting at 500 ms and climbing to 10 seconds. By default the retries are effectively unbounded.

When you repair the underlying cause, such as restoring network access to the database, the tenant recovers on its own. **No restart is required.**

If you have capped the retry count in your retry configuration, a tenant that exhausts the cap stays degraded until you restart the node, rather than recovering on its own. The same applies to a failure that retrying can't repair. The `physicalTenantSchemaInitialization` contributor reports these tenants as `GAVE_UP` and `FAILED`, while a tenant that still recovers on its own reports `RETRYING`.

:::note
Request rejection for degraded tenants applies to REST endpoints. gRPC and MCP requests are not rejected on this basis.
:::

If a tenant's JDBC URL uses a prefix Camunda does not recognize, such as jTDS or a driver proxy, Camunda falls back to opening one connection at startup to identify the vendor. That tenant is no longer isolated from an unreachable database, and the startup log warns and names the property that removes the fallback. Set `database-vendor-id` explicitly for these tenants.

## Startup and configuration errors

Camunda validates Physical Tenant configuration at startup and fails fast with an error that names the offending tenant.

| Symptom                                                         | Cause                                                                                                                                                  | Resolution                                                                                                                                                                                                               |
| :-------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Startup fails naming two tenants that share a storage location  | Two tenants resolve to the same schema, index prefix, or document store path                                                                           | Give each tenant a distinct location. See [storage isolation](./storage-isolation.md#rdbms-storage).                                                                                                                     |
| Startup fails on provider selection for a non-default tenant    | A configured tenant does not declare `providers.assigned`                                                                                              | Assign at least one cluster OIDC provider to the tenant.                                                                                                                                                                 |
| Startup fails naming an unresolvable database vendor            | The JDBC URL prefix is unrecognized and no `database-vendor-id` is set                                                                                 | Set `database-vendor-id` explicitly for that tenant.                                                                                                                                                                     |
| Schema migration fails on an identifier                         | The RDBMS table prefix is not a valid SQL identifier                                                                                                   | Remove hyphens, spaces, and leading digits from the prefix.                                                                                                                                                              |
| Startup reports an Oracle storage conflict for distinct tenants | Oracle tenants isolated by schema-per-user share one JDBC URL, so they look identical                                                                  | Set `data.secondary-storage.rdbms.database-vendor-id: oracle` on each tenant. The startup error includes this hint.                                                                                                      |
| Per-tenant exporter settings appear to be ignored               | The exporter isn't listed in the tenant's `exporters-assigned`, or the tenant's `args` replace the root `args` because the exporter type has no merger | List the exporter ID in the tenant's `exporters-assigned`. If the `args` replace the root `args`, repeat every root argument the tenant still needs. See [custom exporters for Physical Tenants](./custom-exporters.md). |

The provider selection error names the exact property path it expects:

```text
Invalid physical-tenant provider selection: non-default physical tenant '<tenantId>' must declare a
non-empty 'camunda.physical-tenants.<tenantId>.security.authentication.providers.assigned' selecting
which cluster OIDC providers apply to it
```

The one exception is the implicit default tenant. When no `camunda.physical-tenants.*` configuration is present at all, the default tenant inherits the full cluster provider set. Once you configure `camunda.physical-tenants.default` explicitly, it must declare its assigned providers like any other tenant.

## API routing problems

### Requests reach the wrong tenant

A request without a tenant prefix routes to the `default` Physical Tenant. If calls you expect to reach `tenanta` are returning `default` tenant data, the tenant segment is missing from the path or the gRPC header.

Check the following:

- REST calls use the `/physical-tenants/{id}/v2/...` form. The tenant segment comes **before** `/v2/`.
- gRPC calls send the `Camunda-Physical-Tenant` metadata header.
- If you use the Java client, `physicalTenantId` is set on the client. A single client instance targets exactly one tenant.
- If your REST address already contains a `/physical-tenants/{id}` segment, for example behind a reverse proxy, `prefixPhysicalTenantPath(false)` is set so the client does not insert the segment twice.

For client-side configuration, see [Physical Tenants in the Java client](/apis-tools/java-client/physical-tenants.md).

### Interpret the status code

| Status                    | Meaning                                                                                                                      |
| :------------------------ | :--------------------------------------------------------------------------------------------------------------------------- |
| `401 Unauthorized`        | The tenant exists, but credentials are missing or invalid, or the token was issued by a provider the tenant does not assign. |
| `403 Forbidden`           | The caller authenticated but lacks authorization within that tenant.                                                         |
| `404 Not Found`           | The tenant is not configured in the cluster, or has been removed from configuration and is disabled.                         |
| `503 Service Unavailable` | The tenant exists but its secondary storage is degraded. Retry after the interval in `Retry-After`.                          |

A `404` for a tenant path is not an authorization failure. The tenant does not exist in the cluster configuration, so authentication was never attempted. A tenant that was removed from configuration is disabled and also returns `404`, with its data retained.

:::note
When no Physical Tenant is explicitly configured, requests to `/physical-tenants/default/...` can return `404` even though the implicit default tenant is addressable at the unprefixed path. Configure the default tenant explicitly if you need the prefixed form to resolve.
:::

### Existing integrations after upgrading

Unprefixed paths continue to work in 8.10 and route to the default Physical Tenant. When Physical Tenants are configured, `/operate` and `/physical-tenants/default/operate` address the same application, and the same holds for Tasklist. Upgrading a single-tenant cluster does not require client changes.

## Authentication and authorization problems

### Browser login fails for a non-default tenant

When a user logs in to a non-default tenant through the browser, the OAuth redirect URI includes the tenant path prefix, such as `/physical-tenants/tenanta/sso-callback`. If your identity provider does not have that URI registered, the redirect fails.

Register the redirect URI for every Physical Tenant you add. Some identity providers support wildcard matching, which avoids a change per tenant.

### A user cannot access a tenant they should have access to

Each Physical Tenant applies its own mapping rules independently. The same token claim can grant a role in one tenant and nothing in another. Confirm the following for the specific tenant:

- The tenant assigns the identity provider that issued the token, through `providers.assigned`.
- The tenant's mapping rules cover the claim present in the token.
- The user's authorizations are defined within that tenant, not only in the default tenant.

### Cluster-wide operations are rejected

Endpoints under `/cluster/v2/...` require the cluster-admin role, except `GET /cluster/v2/status`, which is deliberately unauthenticated so load balancers can use it as a health check (see [health and status endpoints](./index.md#health-and-status-endpoints)). Brokers start successfully when the role is not configured, so a missing cluster-admin configuration only surfaces when someone calls a cluster-wide endpoint other than `/status`.

Configure cluster-admin access under `camunda.security.cluster-admin.oidc.*` for OIDC, or `camunda.security.cluster-admin.basic.users` for Basic authentication.

### Backup or exporting requests are rejected

Per-tenant backup and exporting endpoints are governed by two resource types, described in the [authorization model](./authorization-model.md): `BACKUP` (`CREATE`, `READ`, `DELETE`, `RESTORE`) and `EXPORTER` (`PAUSE`).

An Elasticsearch or OpenSearch history backup needs **both** `BACKUP:CREATE` and `EXPORTER:PAUSE`, because exporting is paused for the duration of the backup. A role granted only `BACKUP:CREATE` fails partway through. The default **admin** role holds both; **readonly-admin** holds only `BACKUP:READ`.

A `403` on a history backup endpoint has two possible causes, and the problem detail states which one applies:

- The caller lacks the required `BACKUP` permission.
- The tenant's secondary storage is neither Elasticsearch nor OpenSearch, so it cannot serve history backups at all. Granting permissions will not resolve this one.

Permissions apply to the whole resource type. There is no per-backup-ID or per-exporter grant, so only the `*` resource ID is supported.

### Sessions behave unexpectedly across tenants

Each tenant has its own path-scoped session cookie, scoped to `/physical-tenants/<id>`. A session established for one tenant is not sent to another. Logging in to a second tenant in the same browser creates a second, independent session rather than replacing the first.

For the full model, see [authentication and authorization](./authentication-authorization.md).

## Storage problems

### Index or schema not found for a specific tenant

Confirm the tenant's resolved storage location matches what exists in the backend:

- **RDBMS**: the schema or table prefix in the tenant's configuration exists and the tenant's credentials can reach it.
- **Elasticsearch or OpenSearch**: the tenant's `index-prefix` matches the indices actually present.
- **Document store**: the resolved provider, bucket or container, and path tuple points where you expect.

Startup validation catches two tenants resolving to the _same_ location, but it does not catch a tenant pointing at a location that does not exist yet.

### Overlapping index prefixes

Startup validation only rejects prefixes that are exactly identical. Prefixes where one is the leading substring of another, such as `eu` and `eu-west`, pass validation but cause `eu*` wildcard queries to match both tenants' indices. Use full tenant IDs as prefixes.

### Database rejects new connections on RDBMS

On RDBMS secondary storage, the number of database connections grows with the number of nodes multiplied by the number of Physical Tenants, and can exceed the database's connection limit. This is relevant when the Physical Tenants share the same database instance.

#### What you observe

- Brokers fail to start or restart repeatedly, and their logs show the database refusing new connections. For example:
  - PostgreSQL: `FATAL: sorry, too many clients already`
  - MySQL and MariaDB: `Too many connections`
  - Oracle: `ORA-00018: maximum number of sessions exceeded` or `ORA-00020: maximum number of processes exceeded`
- The failures start after you add Physical Tenants or broker nodes, not after an increase in load.
- Most connections open on the database are idle.

#### Why it happens

Each node opens a separate database connection pool for every Physical Tenant it serves. Nodes don't share pools, so the connections to one database instance scale with both the cluster size and the number of tenants stored on that instance. This is a known limitation, tracked in [camunda/camunda#61935](https://github.com/camunda/camunda/issues/61935). To plan connection capacity before you add tenants, see [Size RDBMS connections](/components/best-practices/architecture/sizing-physical-tenants.md#size-rdbms-connections).

| Connections                            | Formula                               | Example: 10 nodes, 10 tenants, default pool settings |
| :------------------------------------- | :------------------------------------ | :--------------------------------------------------- |
| Held open while idle                   | nodes × tenants × `minimum-idle`      | 10 × 10 × 2 = 200                                    |
| Maximum, when every pool is fully used | nodes × tenants × `maximum-pool-size` | 10 × 10 × 10 = 1,000                                 |

When the total passes the database's connection limit, the database rejects further connections. Default limits differ per vendor:

| Database             | Default connection limit                               |
| :------------------- | :----------------------------------------------------- |
| PostgreSQL           | 100 (`max_connections`)                                |
| MySQL and MariaDB    | 151 (`max_connections`)                                |
| Oracle               | Set by `processes` and `sessions`. Check your instance |
| Microsoft SQL Server | Up to 32,767 (`user connections`)                      |

In the example above, the idle connections alone exceed the PostgreSQL default before the cluster processes any load. Managed database services often set the limit from the instance size, so check the effective value for your instance.

#### How to fix it

Apply one or more of the following mitigations:

| Mitigation                               | How                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Trade-off                                                                                                                                                          |
| :--------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reduce pool sizes                        | Lower `minimum-idle` and `maximum-pool-size` under `camunda.data.secondary-storage.rdbms.connection-pool.*`, or per tenant under `camunda.physical-tenants.<tenant-id>.data.secondary-storage.rdbms.connection-pool.*`. See [connection pool configuration](/self-managed/concepts/databases/relational-db/configuration.md#connection-pool-configuration).                                                                                                                              | Pools that are too small make requests wait for a connection, and fail after `connection-timeout`. Monitor the Hikari pending-connection metrics after the change. |
| Raise the database's connection limit    | Increase `max_connections` on PostgreSQL, MySQL, or MariaDB, or `processes` and `sessions` on Oracle.                                                                                                                                                                                                                                                                                                                                                                                    | Each connection consumes database memory, and scaling further eventually reaches the new limit.                                                                    |
| Pool connections with a proxy            | Run a connection pooling proxy between Camunda and the database, and point the tenants' JDBC URLs at the proxy. Examples include [PgBouncer](https://www.pgbouncer.org/) for PostgreSQL, [ProxySQL](https://proxysql.com/) or [MariaDB MaxScale](https://mariadb.com/docs/maxscale/) for MySQL and MariaDB, and [Database Resident Connection Pooling (DRCP)](https://docs.oracle.com/en/database/oracle/oracle-database/23/jjdbc/database-resident-connection-pooling.html) for Oracle. | Adds a component to deploy and operate. Refer to the proxy's documentation for its configuration.                                                                  |
| Spread tenants across database instances | Store groups of Physical Tenants on separate database instances, so each instance only receives connections for the tenants it stores. See [storage isolation](./storage-isolation.md#rdbms-storage).                                                                                                                                                                                                                                                                                    | Requires additional database instances.                                                                                                                            |

### Verify isolation

To confirm two tenants are genuinely isolated:

- Inspect the backend directly and confirm each tenant's schema, index prefix, or document path contains only that tenant's data.
- Call the same search endpoint under two different tenant prefixes and confirm the result sets do not overlap.
- Confirm no single API call returns data from more than one tenant. Every request targets exactly one Physical Tenant, so cross-tenant results indicate a shared storage location rather than a query problem.

## Performance and noisy neighbors

Full performance isolation is out of scope. Some infrastructure is shared, so heavy load in one tenant can affect others.

| Shared resource | Effect under load                                                                 |
| :-------------- | :-------------------------------------------------------------------------------- |
| Gateways        | A saturated gateway affects requests for every tenant it serves.                  |
| Brokers         | Brokers are co-located and host partitions for more than one tenant.              |
| Actor threads   | Partition processing threads are shared. There is no per-tenant thread isolation. |

To investigate a slowdown:

1. Compare each tenant's write rate, request latency, and export backlog over the same time window. Group by `physicalTenant`. For partition metrics, keep `partition` too: different tenants can have a partition with the same number.
1. Look for a tenant whose write rate rises as others slow down. A growing backlog tells you which tenant is waiting, not which tenant caused the delay. If tenants share PostgreSQL, check whether they're waiting for connections in their application pools or at a shared pooler such as PgBouncer.
1. Check broker CPU at the container or node level. Tenant-scoped metrics don't account for all broker CPU. In releases before 8.10.14, REST route lookup could consume substantial CPU before a request reached its handler. The 8.10.14 patch reduced that cost. gRPC doesn't use the REST handler.

## Monitor per tenant

Camunda tags tenant-scoped metrics with a `physicalTenant` label. Filter by this label, and by `partition`, to isolate one tenant's behavior.

| Metric or label                                   | Use for                                                                                                                                                                                                            |
| :------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `physicalTenant` label                            | Scoping any tenant-aware metric to a single tenant.                                                                                                                                                                |
| `camunda.physical.tenant.secondary.storage.ready` | Detecting a degraded tenant. Reports `0` when storage is unusable.                                                                                                                                                 |
| `camunda.schema.init.time`                        | Diagnosing slow or stuck schema initialization per tenant.                                                                                                                                                         |
| Hikari connection pool metrics                    | Spotting per-tenant connection pool exhaustion on RDBMS backends, and tracking total connections against the database's limit. See [database rejects new connections](#database-rejects-new-connections-on-rdbms). |

The Zeebe dashboard aggregates over `(physicalTenant, partition)`, so you can filter it to one tenant without changing the queries.

Metric names above are given in their Micrometer form. When scraping through the Prometheus endpoint, dots become underscores, so `camunda.physical.tenant.secondary.storage.ready` is scraped as `camunda_physical_tenant_secondary_storage_ready`.

Recommended alerts:

- `camunda.physical.tenant.secondary.storage.ready` at `0` for longer than your expected recovery window.
- Sustained `503` responses on a single tenant's REST endpoints.
- Connection pool saturation for one tenant while others are idle.

## Known limitations

| Limitation                                                                 | Impact                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| :------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mixing RDBMS or `none` with other secondary storage types is not supported | Elasticsearch and OpenSearch can be mixed across tenants in any combination. If any tenant uses RDBMS or `none`, every tenant must use that same type. See [storage isolation](./storage-isolation.md#known-limitations).                                                                                                                                                                                                                                                            |
| Deterministic schema mismatches retry indefinitely                         | A schema mismatch that cannot succeed on retry is treated as retryable, so the tenant stays degraded instead of failing clearly. See [camunda/camunda#61063](https://github.com/camunda/camunda/issues/61063).                                                                                                                                                                                                                                                                       |
| Generic exporter assignment and arguments                                  | Root-declared generic exporters must be explicitly assigned to each tenant. Tenant arguments merge with root arguments only for exporter types that provide a merger; otherwise, tenant arguments replace the root arguments. See [custom exporters for Physical Tenants](./custom-exporters.md). Built-in Camunda and RDBMS exporters are configured separately under `camunda.data.secondary-storage.*`.                                                                           |
| Tenant deletion                                                            | Removing a tenant from configuration disables it and retains its data. There's no single API that removes a tenant's configuration and its data together. To delete its data, [purge](/self-managed/operational-guides/data-purge.md) the tenant (`POST /actuator/cluster/purge?physicalTenant={physicalTenantId}`) before removing it from configuration, then [logically remove](./provisioning-and-lifecycle.md#logically-remove-a-disabled-tenant) it from the cluster topology. |
| RDBMS connections scale with nodes and tenants                             | Every node opens a connection pool per Physical Tenant, so connections to a shared database grow as nodes × tenants and can exceed the database's connection limit. See [database rejects new connections](#database-rejects-new-connections-on-rdbms) and [camunda/camunda#61935](https://github.com/camunda/camunda/issues/61935).                                                                                                                                                 |
| Full performance isolation                                                 | Gateways, brokers, and actor threads remain shared.                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## Related pages

- [Physical Tenant isolation model](./index.md)
- [Storage isolation](./storage-isolation.md)
- [API routing](./api-routing.md)
- [Authentication and authorization](./authentication-authorization.md)
- [Provisioning and lifecycle](./provisioning-and-lifecycle.md)
