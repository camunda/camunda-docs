---
id: multi-tenancy
title: "Multi-tenancy"
description: "Learn about the supported multi-tenancy scenarios."
---

import ExpandableTable from "@site/src/components/ExpandableTable";

<span class="badge badge--platform">Camunda 8 Self-Managed only</span>

:::note
This page describes logical tenants for Optimize. For strong physical isolation of separate teams or organizations within a single cluster, see [Physical Tenants](/self-managed/concepts/multi-tenancy/physical-tenants.md). If you run one Optimize instance per Physical Tenant behind a shared Management Identity, see [Optimize and Physical Tenants](/self-managed/concepts/physical-tenants/optimize.md#known-limitation-logical-tenants-with-the-same-id-across-physical-tenants) for a limitation with reusing the same logical tenant ID across tenants.
:::

Multi-tenancy is the ability of Camunda 8 to serve multiple distinct [tenants](/self-managed/components/management-identity/manage-tenants.md) or
clients within a single installation.

From version 8.3 onwards, Optimize has been enhanced to support multi-tenancy for Self-Managed setups. More information about
the feature can be found in the [multi-tenancy concepts](/components/concepts/multi-tenancy.md).

Optimize imports the relevant tenant information from Zeebe records and retrieves each user's tenant authorizations from Identity, so that the logged-in users only have access to the data on tenants that they are authorized to see in Identity. Because tenant authorizations are cached in Optimize to improve performance, there could be a delay until any changes made to tenant authorizations in Identity are visible in Optimize.

## Default tenant authorizations in Optimize

If multi-tenancy is enabled across components, users will be allowed to view any data from tenants for which they have authorizations configured in Identity.
If multi-tenancy is disabled in Optimize, all users will be allowed to view data from the `<default>` tenant only and no data from other tenants.

If multi-tenancy is enabled in Optimize, but disabled in Identity or Identity is not reachable for other reasons, users will not have any tenant authorizations in Optimize and will not be able to access the data of any tenants in Optimize.

## Configuration

In a Self-Managed Camunda 8 environment, the following two configurations settings are required for multi-tenancy:

| YAML path                    | Environment variable                    | Default value | Description                                                                                                        |
| ---------------------------- | --------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------ |
| `multitenancy.enabled`       | `CAMUNDA_OPTIMIZE_MULTITENANCY_ENABLED` | false         | Enables the Camunda 8 multi-tenancy feature in Optimize.                                                           |
| `security.auth.ccsm.baseUrl` | `CAMUNDA_OPTIMIZE_IDENTITY_BASE_URL`    | null          | The internal URL of the Management Identity service, reachable by Optimize from within the deployment environment. |

The `CAMUNDA_OPTIMIZE_MULTITENANCY_ENABLED` environment variable enables the feature in Optimize. The multi-tenancy feature must be enabled in all other components as well using their respective multi-tenancy feature flags.

Set `CAMUNDA_OPTIMIZE_IDENTITY_BASE_URL` to the Management Identity service URL. Optimize uses this to retrieve tenant authorizations. The URL must be the internal cluster URL reachable by Optimize from within the deployment environment; external-facing URLs may not be accessible from inside the cluster. If this base URL is not configured, Optimize cannot retrieve tenant authorizations and users cannot access any tenant's data in Optimize.

If required, the tenant authorization cache in Optimize can also be configured via these optional settings:

<ExpandableTable title="Cache">

| YAML path                                           | Environment variable                                                             | Default value | Description                                                        |
| --------------------------------------------------- | -------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------ |
| `caches.cloudTenantAuthorizations.maxSize`          | `CAMUNDA_OPTIMIZE_CACHES_CLOUD_TENANT_AUTHORIZATIONS_MAX_SIZE`                   | 10000         | The maximum size of the Camunda 8 tenant authorizations cache.     |
| `caches.cloudTenantAuthorizations.defaultTtlMillis` | `CAMUNDA_OPTIMIZE_CACHES_CLOUD_TENANT_AUTHORIZATIONS_MIN_FETCH_INTERVAL_SECONDS` | 300000        | The time in milliseconds the tenant authorizations will be cached. |

</ExpandableTable>

### Troubleshooting

To ensure seamless integration and functionality, the multi-tenancy feature must also be enabled across **all** associated components [if not configured in Helm](/self-managed/deployment/helm/configure/configure-logical-tenants.md) so users can view any data from tenants for which they have authorizations configured in Identity.
