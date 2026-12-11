---
id: data-locations
title: "Data locations"
description: "Data location information for Camunda 8 Saas, such as where your Camunda 8 SaaS data is located and how data is handled."
---

Learn more about where your Camunda 8 SaaS data is located and how data is handled.

## About Camunda 8 SaaS data locations

- Console and the Web Modeler are hosted in the EU.
- You can create Camunda Orchestration Clusters on AWS (Amazon Web Services) or GCP (Google Cloud Platform) in the [region](regions.md) of your choice.

:::caution Processing personal data
Unless specifically mentioned, Camunda does not process personal data on behalf of its customers. It is the responsibility of you as the customer to decide whether to use Camunda for processing personal data.
:::

## Alerts

Camunda 8 [Alerts](/components/console/manage-clusters/manage-alerts.md) can notify you when process instances stop with an error.

| Host location     | Data handled                                          | Personal data processing |
| :---------------- | :---------------------------------------------------- | :----------------------- |
| Germany, EU (AWS) | Route alerts containing administrative metadata only. | N/A                      |

:::note optional
Camunda 8 Alerts are optional. This information only applies if you use Alerts.
:::

## Connector secrets (credentials)

This only applies if you want to create [connector secrets](/components/console/manage-clusters/manage-secrets.md) and are using the Camunda-hosted connector version. Connector secrets are configured and referenced via Console.

- If you want to control the location where the secrets are stored, you can also [host your own connector runtime](/components/connectors/custom-built-connectors/host-custom-connector.md).
- If you want to use your own secret management solution, see [Secrets (Self‑Managed)](/self-managed/components/connectors/connectors-configuration.md).

| Host location                                                                                                                                                                                                                                                                                                                                                                      | Data handled                                                                                        | Personal data processing                                                                                                                                                                                                                                         |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <p>GCP Secret Manager, [replicated globally](https://cloud.google.com/secret-manager/docs/secret-manager-secrets-comparison) for high availability.</p><p>From December 2025: Connector secrets for Camunda Orchestration Clusters >= 8.7 created in an AWS region will be stored inside AWS Secret Manager, in the same AWS region as the Camunda Orchestration Cluster only.</p> | Stores credentials required by connectors (API keys, tokens, passwords), not business process data. | <p>Not intended for personal data processing.</p><p>If you embed personal data in connector secrets, note the global replication of data. You should review if your company has specific data residency requirements, and use connector secrets accordingly.</p> |

:::note optional
Connector secrets are optional. This information only applies if you use connector secrets.
:::

## Console

The Camunda‑hosted [Console](/components/console/introduction-to-console.md) admin UI is used for cluster and organization management.

| Host location     | Data handled                                      | Personal data processing                                                                                                                                                        |
| :---------------- | :------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Germany, EU (AWS) | Only stores administrative metadata and settings. | Limited to account/authentication data to access Camunda Platform SaaS. It does not include personal data in scope of [Data Processing Agreements](https://legal.camunda.com/). |

## Admin

[Admin](/components/admin/admin-introduction.md) is managed by Camunda for SaaS. Single Sign-on (SSO) is supported.

| Host location                       | Data handled                                                               | Personal data processing                                                                                                                                                                      |
| :---------------------------------- | :------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Germany, EU (Auth0 as part of Okta) | User accounts and authentication metadata. Separate from process payloads. | Limited to account/authentication data by design to access the Camunda Platform SaaS. It does not include personal data in scope of [Data Processing Agreements](https://legal.camunda.com/). |

:::info Learn more

- [Admin](/components/admin/admin-introduction.md)
- [Connect to an identity provider](/components/console/manage-organization/external-sso.md)

:::

## App Integrations

App Integrations enable connection between Camunda 8 clusters and your productivity tools, currently Microsoft Teams and Slack.

| Host location     | Data handled                                                               | Personal data processing                                                                                                                                                                                                                                           |
| :---------------- | :------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Germany, EU (AWS) | User accounts and authentication metadata. Separate from process payloads. | Limited to account/authentication data to access the Camunda Platform SaaS. Dependent on the data you send to Camunda over App Integrations. We do not expect that personal data in scope of [Data Processing Agreements](https://legal.camunda.com/) is included. |

:::note optional
App Integrations are optional. This information only applies if you use App Integrations.
:::

## Orchestration Clusters and backups

You can choose a [region](regions.md) in **GCP** or **AWS**. Each [Orchestration Cluster](/components/orchestration-cluster.md) uses a dedicated infrastructure.

| Host location                                                                                                                                                                                                                                                                                                                 | Data handled                                                                                                                                                | Personal data processing                                                                                                    |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| <p>Orchestration Clusters are created on AWS or GCP, in one of the available [regions](regions.md).</p><p>Backups are single‑region by default, in the same region as the Orchestration Cluster.</p><p>Optionally, you can replicate backups in a [secondary region](regions.md), depending on the chosen primary region.</p> | All data uploaded to Camunda in Orchestration Clusters during customers’ process orchestration (used in Zeebe, Operate, Tasklist, Optimize and Connectors). | Dependent on the data you sent to Camunda in the Orchestration Clusters. Camunda does not process personal data by default. |

:::info Learn More

- [Backups](/components/saas/backups.md)
- [Console backups](/components/console/manage-clusters/cluster-backups.md)

:::

<a id="rest-connector-traffic-routing"></a>

## Connector traffic routing

For security reasons, the outbound HTTP requests of the following connectors are all routed through a dedicated proxy hosted by Camunda in the EU. These connectors use either an AWS or a GCP-hosted proxy, depending on your chosen Orchestration Cluster cloud provider.

- [REST connector](/components/connectors/protocol/rest.md), and the connectors built on it, such as the [GraphQL connector](/components/connectors/protocol/graphql.md) and the [HTTP Polling connector](/components/connectors/protocol/polling.md)
- [AI Agent connector](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent.md), for its calls to the model providers
- [MCP Client connector](/components/connectors/out-of-the-box-connectors/agentic-ai-mcp-client.md) and A2A Client connector
- [Embeddings Vector Database connector](/components/connectors/out-of-the-box-connectors/embeddings-vector-db.md)

The proxy forwards requests without storing their content. For `https://` targets, TLS runs end to end between the connector and the target service, so the proxy only sees the target host name and port. For plain `http://` targets, the proxy can see the content of the requests.

As a customer, you can either use the Camunda‑hosted connectors, or [host your own connector runtime](/components/connectors/custom-built-connectors/host-custom-connector.md) (hybrid mode) to keep traffic in your chosen location.

| Host location                                                                   | Data handled                                                                                                                                                                                      | Personal data processing                                                                                                  |
| :------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------ |
| <ul><li>Belgium, EU (GCP clusters)</li><li>Germany, EU (AWS clusters)</li></ul> | <p>All data uploaded to Camunda in an Orchestration Cluster and processed by the connectors listed above.</p><p>Use of these connectors is optional, and depends on the customers’ workflows.</p> | Dependent on the data you send to Camunda in an Orchestration Cluster. Camunda does not process personal data by default. |

:::note optional
Use of these connectors is optional. This information only applies if you use them.
:::

## Web Modeler

You can use the Camunda‑hosted [Web Modeler](/components/modeler/web-modeler/index.md) in the EU, or [Desktop Modeler](/components/modeler/desktop-modeler/index.md) with Camunda Self‑Managed if you want to control the hosting location.

| Host location     | Data handled                                   | Personal data processing                   |
| :---------------- | :--------------------------------------------- | :----------------------------------------- |
| Germany, EU (AWS) | Only stores process models (diagrams/designs). | Not intended for personal data processing. |
