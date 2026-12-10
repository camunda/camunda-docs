---
id: properties
title: "Property reference"
description: "Read details on the configuration variables of Camunda Hub Self-Managed."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

Camunda Hub Self-Managed consists of two components: [`restapi`](#configuration-of-the-restapi-component) and [`websocket`](#configuration-of-the-websocket-component).
Each component is configured separately as described below.

- The `restapi` component is a Spring Boot application. Its configuration is stored in a YAML file (`application.yml`) by default. All Camunda Hub-specific settings are prefixed with `camunda.hub`.
- The `websocket` (PHP/Laravel) component is configured via environment variables.

:::note Configuration methods
The two components support configuration through environment variables.
For the `restapi` component, environment variables can be used as an alternative to `application.yml` following [Spring Boot conventions](https://docs.spring.io/spring-boot/reference/features/external-config.html#features.external-config.typesafe-configuration-properties.relaxed-binding.environment-variables): convert the property to uppercase, remove any dashes, and replace any delimiters (`.`) with `_`.

For example, the property `camunda.hub.clusters[0].name` is represented by the environment variable `CAMUNDA_HUB_CLUSTERS_0_NAME`.

If you are using the Camunda 8 Helm chart, read more about the different configuration options in the chart's [Helm chart values documentation](https://artifacthub.io/packages/helm/camunda/camunda-platform#webmodeler-parameters).
You can pass environment variables to each component via `camundaHub.restapi.env` and `camundaHub.websockets.env` in your `values.yaml`.

For which settings belong in the chart and which belong here, see [Helm and application configuration responsibilities](/self-managed/deployment/helm/configure/configuration-responsibilities.md). The recommended path for the properties on this page is `camundaHub.restapi.extraConfiguration`.
:::

For a working example configuration showing how the components are correctly wired together, see the [Docker Compose file for Camunda Hub](https://github.com/camunda/camunda-distributions/blob/main/docker-compose/versions/camunda-8.10/docker-compose-hub.yaml) (`docker-compose-hub.yaml`). For how to run it, see [deploy with Camunda Hub](/self-managed/quickstart/developer-quickstart/docker-compose/connectors-and-modeling.md#deploy-with-camunda-hub) in the Docker Compose quickstart.

## Licensing

import Licensing from '../../../../self-managed/react-components/licensing.md'

<Licensing/>

## Configuration of the `restapi` component

As a Spring Boot application, the `restapi` component supports any standard [Spring configuration](https://docs.spring.io/spring-boot/reference/features/external-config.html) method.

The tables below list each setting in two formats:

- **Application properties** – the property names used in `application.yml`, the native Spring Boot configuration file format.
- **Environment variables** – suitable for Docker Compose or direct shell usage.

:::tip Passing JVM options
When running the `restapi` component in a container (Docker / Kubernetes), use the `JAVA_TOOL_OPTIONS` environment variable to pass JVM arguments, for example for trust store settings or proxy configuration.
:::

### General

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                        | Description                                                                                                                                                   | Example value                                            | Default value |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------- |
| `camunda.hub.server.url`        | URL at which users access Camunda Hub in the browser (used to construct redirect URLs in the client-side login flow as well as links in notification emails). | `https://hub.example.com`,<br/>`https://example.com/hub` | -             |
| `server.servlet.context-path`   | [optional]<br/>Context path of the URL. Must be set if `camunda.hub.server.url` does not point to the root path of a (sub-)domain.                            | `/hub`                                                   | -             |
| `camunda.hub.server.https-only` | [optional]<br/>Enforce the usage of HTTPS when users access Camunda Hub (by redirecting from `http://` to `https://`).                                        | `true`                                                   | `true`        |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable           | Description                                                                                                                                                   | Example value                                            | Default value |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------- |
| `CAMUNDA_HUB_SERVER_URL`       | URL at which users access Camunda Hub in the browser (used to construct redirect URLs in the client-side login flow as well as links in notification emails). | `https://hub.example.com`,<br/>`https://example.com/hub` | -             |
| `SERVER_SERVLET_CONTEXTPATH`   | [optional]<br/>Context path of the URL. Must be set if `CAMUNDA_HUB_SERVER_URL` does not point to the root path of a (sub-)domain.                            | `/hub`                                                   | -             |
| `CAMUNDA_HUB_SERVER_HTTPSONLY` | [optional]<br/>Enforce the usage of HTTPS when users access Camunda Hub (by redirecting from `http://` to `https://`).                                        | `true`                                                   | `true`        |

</TabItem>
</Tabs>

### Clusters

To show your Orchestration Clusters in Camunda Hub, use the following configuration options available from Camunda 8.10. If you're migrating from an older version of Camunda Self-Managed, refer to the deprecated [legacy configurations](./legacy-cluster-config.md) and the [migration guide](../../../upgrade/components/890-to-8100.md#camunda-hub).

The Camunda 8.10 Helm chart can deploy one Hub release with orchestration releases from supported chart versions:

| Hub chart | Orchestration chart | Topology mode   |
| :-------- | :------------------ | :-------------- |
| 8.10      | 8.10                | `orchestration` |
| 8.10      | 8.9                 | `orchestration` |
| 8.10      | 8.8                 | `orchestration` |
| 8.10      | 8.7                 | `orchestration` |

Set `global.topology.mode: orchestration` in each orchestration release. The 8.7, 8.8, and 8.9 charts don't support Hub mode or `global.topology.clusters`; configure the Hub release and cluster inventory with the 8.10 chart.

An orchestration release must disable its local Management Identity and set `global.identity.service.url` to the Management Identity service in the Hub release. Chart 8.7 uses separate Zeebe, Operate, and Tasklist components, so its Hub inventory must use the legacy component endpoints rather than the unified Orchestration Cluster endpoints.

#### Management Identity cluster

If `identity.enabled` is `true` for a Hub release, the Helm chart automatically adds a `management-cluster` entry named **Management Identity** to `camunda.hub.clusters`, containing only the Hub's own Management Identity component. This entry appears in the Clusters pages alongside your Orchestration Cluster registrations so Console and DevOps role holders can manage the Hub's Management Identity instance. You don't need to configure this entry manually, and it isn't affected by [dynamic cluster management](#dynamic-cluster-management).

:::note
Access to the cluster pages in Camunda Hub depends on the user's role: `Console` and `DevOps` role holders (users with the [`admin:clusters` permission](/self-managed/components/management-identity/access-management/access-management-overview.md#permissions)) get management access to the cluster pages, Hub admins (users with the [`admin:*` permission](/self-managed/components/management-identity/access-management/access-management-overview.md#permissions)) get full access, and other Hub members get read-only access.
:::

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                                         | Description                                                                                                              | Example value                                |
| :----------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- | :------------------------------------------- |
| `camunda.hub.clusters[0].id`                     | An identifier for the cluster.                                                                                           | `camunda-platform`                           |
| `camunda.hub.clusters[0].name`                   | A readable name for the cluster.                                                                                         | `Camunda Platform`                           |
| `camunda.hub.clusters[0].version`                | The cluster version.                                                                                                     | `8.10.0`                                     |
| `camunda.hub.clusters[0].tags`                   | A list of tags. The tags appear on every [environment](./environments.md) of the cluster. Use `prod` to mark production. | `['dev', 'test']`                            |
| `camunda.hub.clusters[0].authentication`         | The [authentication method](#available-authentication-methods).                                                          | `BEARER_TOKEN`                               |
| `camunda.hub.clusters[0].authorizations.enabled` | Enables or disables authorizations for the cluster. If enabled, users see a hint when they deploy from Camunda Hub.      | `true`                                       |
| `camunda.hub.clusters[0].custom-properties`      | A list of custom properties.                                                                                             | See [custom properties](#custom-properties). |
| `camunda.hub.clusters[0].components`             | A list of components for the clusters.                                                                                   | See [components](#components).               |

</TabItem>
<TabItem value="env" label="Environment variables">

| Environment variable                            | Description                                                                                                              | Example value                                |
| :---------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- | :------------------------------------------- |
| `CAMUNDA_HUB_CLUSTERS_0_ID`                     | An identifier for the cluster.                                                                                           | `camunda-platform`                           |
| `CAMUNDA_HUB_CLUSTERS_0_NAME`                   | A readable name for the cluster.                                                                                         | `Camunda Platform`                           |
| `CAMUNDA_HUB_CLUSTERS_0_VERSION`                | The cluster version.                                                                                                     | `8.10.0`                                     |
| `CAMUNDA_HUB_CLUSTERS_0_TAGS`                   | A list of tags. The tags appear on every [environment](./environments.md) of the cluster. Use `prod` to mark production. | `['dev', 'test']`                            |
| `CAMUNDA_HUB_CLUSTERS_0_AUTHENTICATION`         | The [authentication method](#available-authentication-methods).                                                          | `BEARER_TOKEN`                               |
| `CAMUNDA_HUB_CLUSTERS_0_AUTHORIZATIONS_ENABLED` | Enables or disables authorizations for the cluster. If enabled, users see a hint when they deploy from Camunda Hub.      | `true`                                       |
| `CAMUNDA_HUB_CLUSTERS_0_CUSTOMPROPERTIES`       | A list of custom properties.                                                                                             | See [custom properties](#custom-properties). |
| `CAMUNDA_HUB_CLUSTERS_0_COMPONENTS`             | A list of components for the cluster.                                                                                    | See [components](#components).               |

</TabItem>
</Tabs>

#### Available authentication methods

Clusters must be configured using the following options to access the cluster from within Camunda Hub:

| Method         | Description                                                                                                                             | When to use?                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BEARER_TOKEN` | Camunda Hub sends the authenticated user's token in the `Authorization` header with every request to the cluster.                       | **Cluster version >= 8.8**<br/>The cluster uses [OIDC authentication](/self-managed/components/orchestration-cluster/admin/connect-external-identity-provider.md) with the same identity provider as Camunda Hub.<br/>_Note_: You need to ensure that the cluster [accepts Camunda Hub's token audience](/self-managed/components/orchestration-cluster/admin/connect-external-identity-provider.md#step-4-configure-the-oidc-connection-details). |
| `BASIC`        | Camunda Hub sends a username and password with every request to the cluster. The credentials have to be provided by the user in the UI. | **Cluster version >= 8.8**<br/>The cluster uses Basic authentication.<br/><br/>**Console limitation**<br/>Console pages in Camunda Hub don't support clusters configured with Basic authentication. Console requests to the Orchestration Cluster are made automatically in the background, so there is no UI to collect credentials. Clusters using Basic authentication _will not work correctly_ with Camunda Hub's Console functionality.<br/> |
| `NONE`         | Camunda Hub does not send any authentication information.                                                                               | **Cluster version >= 8.8**<br/>The cluster API is [configured as unprotected](/self-managed/components/orchestration-cluster/admin/overview.md#enable-api-authentication-and-authorizations) and can be used without authentication.                                                                                                                                                                                                               |

#### Custom properties

Use custom properties to include helpful links in the **Clusters** user interface:

<Tabs groupId="configType" className="tabs-hidden" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                                                     | Description                           |
| :----------------------------------------------------------- | :------------------------------------ |
| `camunda.hub.clusters[0].custom-properties[0].description`   | A description of the custom property. |
| `camunda.hub.clusters[0].custom-properties[0].links`         | A list of links.                      |
| `camunda.hub.clusters[0].custom-properties[0].links[0].name` | A name for the link.                  |
| `camunda.hub.clusters[0].custom-properties[0].links[0].url`  | The link's URL.                       |

Example configuration:

```yaml
camunda:
  hub:
    clusters:
      - id: camunda-platform
        # other fields...
        custom-properties:
          - description: This is the integration environment for the Camunda platform.
            links:
              - name: Camunda
                url: https://camunda.com/
              - name: Documentation
                url: https://docs.camunda.io/
```

</TabItem>
<TabItem value="env" label="Environment variables">

| Environment variable                                     | Description                           |
| :------------------------------------------------------- | :------------------------------------ |
| `CAMUNDA_HUB_CLUSTERS_0_CUSTOMPROPERTIES_0_DESCRIPTION`  | A description of the custom property. |
| `CAMUNDA_HUB_CLUSTERS_0_CUSTOMPROPERTIES_0_LINKS_0_NAME` | A name for the indexed link.          |
| `CAMUNDA_HUB_CLUSTERS_0_CUSTOMPROPERTIES_0_LINKS_0_URL`  | The link's URL.                       |

Example configuration:

```bash
CAMUNDA_HUB_CLUSTERS_0_CUSTOMPROPERTIES_0_DESCRIPTION="This is the integration environment for the Camunda platform."
CAMUNDA_HUB_CLUSTERS_0_CUSTOMPROPERTIES_0_LINKS_0_NAME=Camunda
CAMUNDA_HUB_CLUSTERS_0_CUSTOMPROPERTIES_0_LINKS_0_URL=https://camunda.com/
```

</TabItem>
</Tabs>

#### Components

<Tabs groupId="configType" className="tabs-hidden" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

Use `components` to set up components in the cluster:

| Property                                               | Description                                                                                                                                                                                                                                            |
| :----------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `camunda.hub.clusters[0].components[0].name`           | The component's name.                                                                                                                                                                                                                                  |
| `camunda.hub.clusters[0].components[0].type`           | The component's type.                                                                                                                                                                                                                                  |
| `camunda.hub.clusters[0].components[0].version`        | The component's version.                                                                                                                                                                                                                               |
| `camunda.hub.clusters[0].components[0].urls.webapp`    | The API base URL for all components with a web app: Admin, Management Identity, Optimize, Tasklist, Operate.                                                                                                                                           |
| `camunda.hub.clusters[0].components[0].urls.rest`      | The REST API base URL for Connectors and the Orchestration Cluster. Required.                                                                                                                                                                          |
| `camunda.hub.clusters[0].components[0].urls.grpc`      | The [address](#notes-on-host-names-and-port-numbers) of the [Zeebe gRPC API](/apis-tools/zeebe-api/grpc.md). Optional. If you omit it, Camunda Hub uses the REST API for deployments, instance starts, and job workers, and job streaming is disabled. |
| `camunda.hub.clusters[0].components[0].urls.readiness` | The address of the health check endpoint.                                                                                                                                                                                                              |

</TabItem>
<TabItem value="env" label="Environment variables">

Use `CAMUNDA_HUB_CLUSTERS_0_COMPONENTS` to set up components in the cluster:

| Environment variable                                 | Description                                                                                                                                                                                                                                            |
| :--------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_NAME`           | The component's name.                                                                                                                                                                                                                                  |
| `CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_TYPE`           | The component's type.                                                                                                                                                                                                                                  |
| `CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_VERSION`        | The component's version.                                                                                                                                                                                                                               |
| `CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_URLS_WEBAPP`    | The API base URL for all components with a web app: Admin, Management Identity, Optimize, Tasklist, Operate.                                                                                                                                           |
| `CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_URLS_REST`      | The REST API base URL for Connectors and the Orchestration Cluster. Required.                                                                                                                                                                          |
| `CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_URLS_GRPC`      | The [address](#notes-on-host-names-and-port-numbers) of the [Zeebe gRPC API](/apis-tools/zeebe-api/grpc.md). Optional. If you omit it, Camunda Hub uses the REST API for deployments, instance starts, and job workers, and job streaming is disabled. |
| `CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_URLS_READINESS` | The address of the health check endpoint.                                                                                                                                                                                                              |

</TabItem>
</Tabs>

:::note Cluster communication protocol
The REST URL is required for clusters version 8.8 and later. The gRPC URL is optional.

- If you configure both URLs, Camunda Hub uses gRPC to interact with the cluster. To use REST instead, set `camunda.client.gateway.preferRestOverGrpc=true` (environment variable `CAMUNDA_CLIENT_GATEWAY_PREFERRESTOVERGRPC`).
- If you configure only the REST URL, Camunda Hub uses REST to interact with the cluster. Job streaming is disabled because it is only available over gRPC. Use this setup if the network between Camunda Hub and the cluster only allows HTTP(S) traffic, for example when port `26500` is blocked.
- If you configure only the gRPC URL, or neither URL, startup validation fails.

:::

Available component types and requirements:

| Configuration value | Component             | Requirements                        |
| :------------------ | :-------------------- | :---------------------------------- |
| `connectors`        | Connectors            | REST URL                            |
| `identity`          | Management Identity   | -                                   |
| `hub`               | Camunda Hub           | -                                   |
| `operate`           | Operate               | -                                   |
| `optimize`          | Optimize              | -                                   |
| `orchestration`     | Orchestration Cluster | Cluster version >= 8.8 and REST URL |
| `admin`             | Admin                 | -                                   |
| `tasklist`          | Tasklist              | -                                   |

:::note Backward compatibility
The old values `webModelerWebApp` (replaced by `hub`) and `orchestrationIdentity` (replaced by `admin`) are still accepted for backward compatibility.
:::

Example configuration:

<Tabs groupId="configType" className="tabs-hidden" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

```yaml
camunda:
  hub:
    clusters:
      - id: camunda-platform
        # other fields...
        components:
          - name: "Orchestration Cluster"
            type: "orchestration"
            version: "8.10-SNAPSHOT"
            urls:
              grpc: "grpcs://camunda.example.com:26500"
              rest: "https://camunda.example.com"
              readiness: "https://camunda.example.com:9600/core/actuator/health/readiness"
          - name: "Orchestration Admin"
            type: "admin"
            version: "8.10-SNAPSHOT"
            urls:
              webapp: "https://camunda.example.com"
              readiness: "https://camunda.example.com:9600/core/actuator/health/readiness"
```

</TabItem>
<TabItem value="env" label="Environment variables">

```bash
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_NAME='Orchestration Cluster'
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_TYPE=orchestration
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_VERSION=8.10-SNAPSHOT
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_URLS_GRPC=grpcs://camunda.example.com:26500
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_URLS_REST=https://camunda.example.com
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_0_URLS_READINESS=https://camunda.example.com:9600/core/actuator/health/readiness

CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_1_NAME='Orchestration Admin'
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_1_TYPE=admin
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_1_VERSION=8.10-SNAPSHOT
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_1_URLS_WEBAPP=https://camunda.example.com
CAMUNDA_HUB_CLUSTERS_0_COMPONENTS_1_URLS_READINESS=https://camunda.example.com:9600/core/actuator/health/readiness
```

</TabItem>
</Tabs>

#### Mark a cluster as production

This step is optional. Tag a cluster with `prod` only if you want Camunda Hub to treat its environments as production environments. Camunda Hub treats an environment as a production environment if the tags of its cluster include `prod`. The match is exact and case-sensitive, so `prod` works but `Prod` and `production` don't. All Physical Tenants of a cluster tagged `prod` are production environments. See the [project deployment settings](/components/hub/workspace/modeler/modeler-settings.md#project-deployment).

```yaml
camunda:
  hub:
    clusters:
      - id: camunda-platform
        # other fields...
        tags: ["prod"]
```

### Environments and Physical Tenants

Camunda Hub creates environments from your clusters and their Physical Tenants. To declare Physical Tenants, override their components, and see how Camunda Hub determines the status of an environment, see [environments and Physical Tenants](./environments.md).

### Database

Camunda Hub currently supports PostgreSQL, Oracle, Microsoft SQL Server (MSSQL), MySQL, MariaDB, and H2 as persistent data storage.

:::info Oracle and MySQL driver
The Oracle and MySQL drivers are not provided by default and must be downloaded and supplied for the application to load.
Refer to the [Oracle](database.md#oracle) and [MySQL](database.md#mysql) database configuration section for details.
:::

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                              | Description                                                                                                                                                                                                                                                                                                        | Example value                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `spring.datasource.url`               | JDBC URL of the database                                                                                                                                                                                                                                                                                           | `jdbc:postgresql://postgres.example.com:5432/hub-db` |
| `spring.datasource.username`          | Database user name                                                                                                                                                                                                                                                                                                 | `hub-user`                                           |
| `spring.datasource.password`          | Database user password                                                                                                                                                                                                                                                                                             | \*\*\*                                               |
| `spring.datasource.driver-class-name` | [optional]<br/>Java class name of the database driver                                                                                                                                                                                                                                                              | `software.amazon.jdbc.Driver`                        |
| `spring.datasource.hikari.schema`     | [optional; only supported for PostgreSQL]<br/>Database schema.<br/>Defaults to the default schema of the database user (usually `public`) if not set.<br/>Refer to the [PostgreSQL documentation](https://www.postgresql.org/docs/current/sql-syntax-lexical.html#SQL-SYNTAX-IDENTIFIERS) for naming restrictions. | `custom_schema`                                      |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable                | Description                                                                                                                                                                                                                                                                                                        | Example value                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `SPRING_DATASOURCE_URL`             | JDBC URL of the database                                                                                                                                                                                                                                                                                           | `jdbc:postgresql://postgres.example.com:5432/hub-db` |
| `SPRING_DATASOURCE_USERNAME`        | Database user name                                                                                                                                                                                                                                                                                                 | `hub-user`                                           |
| `SPRING_DATASOURCE_PASSWORD`        | Database user password                                                                                                                                                                                                                                                                                             | \*\*\*                                               |
| `SPRING_DATASOURCE_DRIVERCLASSNAME` | [optional]<br/>Java class name of the database driver                                                                                                                                                                                                                                                              | `software.amazon.jdbc.Driver`                        |
| `SPRING_DATASOURCE_HIKARI_SCHEMA`   | [optional; only supported for PostgreSQL]<br/>Database schema.<br/>Defaults to the default schema of the database user (usually `public`) if not set.<br/>Refer to the [PostgreSQL documentation](https://www.postgresql.org/docs/current/sql-syntax-lexical.html#SQL-SYNTAX-IDENTIFIERS) for naming restrictions. | `custom_schema`                                      |

</TabItem>
</Tabs>

Refer to the [Advanced Database Configuration Guide](./database.md) for additional details on how to configure Camunda Hub's database connection.

### SMTP / email

Camunda Hub requires an SMTP server to send notification emails to users.

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                                             | Description                                                                                    | Example value         | Default value |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------- | ------------- |
| `spring.mail.host`                                   | SMTP server host name                                                                          | `smtp.example.com`    | -             |
| `spring.mail.port`                                   | SMTP server port                                                                               | `587`                 | -             |
| `spring.mail.username`                               | [optional]<br/>SMTP user name                                                                  | `hub-user`            | -             |
| `spring.mail.password`                               | [optional]<br/>SMTP user password                                                              | \*\*\*                | -             |
| `spring.mail.properties.mail.smtp.auth`              | [optional]<br/>Set to `true` if you provide a user name and password.                          | `true`                | `true`        |
| `spring.mail.properties.mail.smtp.starttls.enable`   | [optional]<br/>Enable TLS encryption for SMTP connections (using STARTTLS).                    | `true`                | `true`        |
| `spring.mail.properties.mail.smtp.starttls.required` | [optional]<br/>Enforce the use of STARTTLS (to prevent fallback to non-protected connections). | `true`                | `true`        |
| `camunda.hub.mail.from-address`                      | Email address used as the sender of emails sent by Camunda Hub.                                | `noreply@example.com` | -             |
| `camunda.hub.mail.from-name`                         | [optional]<br/>Name displayed as the sender of emails sent by Camunda Hub.                     | `Camunda`             | `Camunda`     |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable                                 | Description                                                                                    | Example value         | Default value |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------- | ------------- |
| `SPRING_MAIL_HOST`                                   | SMTP server host name                                                                          | `smtp.example.com`    | -             |
| `SPRING_MAIL_PORT`                                   | SMTP server port                                                                               | `587`                 | -             |
| `SPRING_MAIL_USERNAME`                               | [optional]<br/>SMTP user name                                                                  | `hub-user`            | -             |
| `SPRING_MAIL_PASSWORD`                               | [optional]<br/>SMTP user password                                                              | \*\*\*                | -             |
| `SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH`              | [optional]<br/>Set to `true` if you provide a user name and password.                          | `true`                | `true`        |
| `SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE`   | [optional]<br/>Enable TLS encryption for SMTP connections (using STARTTLS).                    | `true`                | `true`        |
| `SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_REQUIRED` | [optional]<br/>Enforce the use of STARTTLS (to prevent fallback to non-protected connections). | `true`                | `true`        |
| `CAMUNDA_HUB_MAIL_FROMADDRESS`                       | Email address used as the sender of emails sent by Camunda Hub.                                | `noreply@example.com` | -             |
| `CAMUNDA_HUB_MAIL_FROMNAME`                          | [optional]<br/>Name displayed as the sender of emails sent by Camunda Hub.                     | `Camunda`             | `Camunda`     |

</TabItem>
</Tabs>

### WebSocket

Camunda Hub uses a [WebSocket server](#configuration-of-the-websocket-component) to send events (e.g. "file updated", "comment added", "user opened diagram") between the backend and the client application in the browser.
This enables features like real-time notifications and immediate UI updates.

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                              | Description                                                                                                                                   | Example value    | Default value |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------- |
| `camunda.hub.pusher.host`             | [Internal](#notes-on-host-names-and-port-numbers) host name of the WebSocket server.                                                          | `hub-websockets` | -             |
| `camunda.hub.pusher.port`             | [Internal](#notes-on-host-names-and-port-numbers) port number of the WebSocket server.                                                        | `8060`           | `8060`        |
| `camunda.hub.pusher.app-id`           | _must be the same as_ [`PUSHER_APP_ID`](#configuration-of-the-websocket-component)                                                            | `hub`            | -             |
| `camunda.hub.pusher.key`              | _must be the same as_ [`PUSHER_APP_KEY`](#configuration-of-the-websocket-component)                                                           | \*\*\*           | -             |
| `camunda.hub.pusher.secret`           | _must be the same as_ [`PUSHER_APP_SECRET`](#configuration-of-the-websocket-component)                                                        | \*\*\*           | -             |
| `camunda.hub.pusher.client.host`      | [External](#notes-on-host-names-and-port-numbers) host name on which the Camunda Hub client accesses the WebSocket server from the browser.   | `ws.example.com` | -             |
| `camunda.hub.pusher.client.port`      | [External](#notes-on-host-names-and-port-numbers) port number on which the Camunda Hub client accesses the WebSocket server from the browser. | `443`            | `80`          |
| `camunda.hub.pusher.client.path`      | [optional]<br/>_must be the same as_ [`PUSHER_APP_PATH`](#configuration-of-the-websocket-component)                                           | `/hub-ws`        | `/`           |
| `camunda.hub.pusher.client.force-tls` | Enable TLS encryption for WebSocket connections initiated by the browser.                                                                     | `true`           | `false`       |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable                 | Description                                                                                                                                   | Example value    | Default value |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------- |
| `CAMUNDA_HUB_PUSHER_HOST`            | [Internal](#notes-on-host-names-and-port-numbers) host name of the WebSocket server.                                                          | `hub-websockets` | -             |
| `CAMUNDA_HUB_PUSHER_PORT`            | [Internal](#notes-on-host-names-and-port-numbers) port number of the WebSocket server.                                                        | `8060`           | `8060`        |
| `CAMUNDA_HUB_PUSHER_APPID`           | _must be the same as_ [`PUSHER_APP_ID`](#configuration-of-the-websocket-component)                                                            | `hub`            | -             |
| `CAMUNDA_HUB_PUSHER_KEY`             | _must be the same as_ [`PUSHER_APP_KEY`](#configuration-of-the-websocket-component)                                                           | \*\*\*           | -             |
| `CAMUNDA_HUB_PUSHER_SECRET`          | _must be the same as_ [`PUSHER_APP_SECRET`](#configuration-of-the-websocket-component)                                                        | \*\*\*           | -             |
| `CAMUNDA_HUB_PUSHER_CLIENT_HOST`     | [External](#notes-on-host-names-and-port-numbers) host name on which the Camunda Hub client accesses the WebSocket server from the browser.   | `ws.example.com` | -             |
| `CAMUNDA_HUB_PUSHER_CLIENT_PORT`     | [External](#notes-on-host-names-and-port-numbers) port number on which the Camunda Hub client accesses the WebSocket server from the browser. | `443`            | `80`          |
| `CAMUNDA_HUB_PUSHER_CLIENT_PATH`     | [optional]<br/>_must be the same as_ [`PUSHER_APP_PATH`](#configuration-of-the-websocket-component)                                           | `hub-ws`         | `/`           |
| `CAMUNDA_HUB_PUSHER_CLIENT_FORCETLS` | Enable TLS encryption for WebSocket connections initiated by the browser.                                                                     | `true`           | `false`       |

</TabItem>
</Tabs>

### Identity / Keycloak

Camunda Hub uses Keycloak as the default authentication provider (using OAuth 2.0 + OpenID Connect) and integrates with [Management Identity](/self-managed/components/management-identity/overview.md) for user management and authorization (see [Manage access and permissions](/self-managed/components/management-identity/access-management/access-management-overview.md)).

:::note
Configure Camunda Hub authentication with the properties on this page, not with the Orchestration Cluster's `camunda.security.authentication.oidc.*` settings. The one exception is the claim that identifies a user: set `camunda.security.authentication.oidc.username-claim` directly. This is unrelated to `CAMUNDA_IDENTITY_USERNAMECLAIM` (`camunda.identity.username-claim`), which only sets a user's display name. See [change the user ID claim](./identity.md#change-the-user-id-claim).

See [authentication](./identity.md) for more details.
:::

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                                                   | Description                                                                                                                                                                                                                                                                             | Example value                                                                             | Default value            |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------ |
| `camunda.identity.base-url`                                | [Internal](#notes-on-host-names-and-port-numbers) base URL of the Identity API (used to fetch user data).                                                                                                                                                                               | `http://identity:8080`                                                                    | -                        |
| `camunda.identity.username-claim`                          | [optional]<br/>ID token claim used to assign usernames.                                                                                                                                                                                                                                 | `preferred_username`                                                                      | `name`                   |
| `camunda.hub.security.jwt.audience.internal-api`           | Expected value of the audience claim in user access tokens (used for JWT validation).                                                                                                                                                                                                   | `web-modeler-api`                                                                         | `web-modeler-api`        |
| `camunda.hub.security.jwt.audience.public-api`             | Expected value of the audience claim in M2M access tokens required for [Camunda Hub's API](/apis-tools/hub-api-sm/authentication.md) (used for JWT validation).                                                                                                                         | `web-modeler-public-api`                                                                  | `web-modeler-public-api` |
| `camunda.identity.issuer-backend-url`                      | [optional]<br/>[Internal](#notes-on-host-names-and-port-numbers) URL used to request Keycloak's [OpenID Provider Configuration](https://openid.net/specs/openid-connect-discovery-1_0.html#ProviderConfig); if not set, `spring.security.oauth2.resourceserver.jwt.issuer-uri` is used. | `http://keycloak:18080/auth/realms/camunda-platform`                                      | -                        |
| `spring.security.oauth2.resourceserver.jwt.issuer-uri`     | URL of the token issuer (used for JWT validation).                                                                                                                                                                                                                                      | `https://keycloak.example.com/auth/realms/camunda-platform`                               | -                        |
| `spring.security.oauth2.resourceserver.jwt.jwk-set-uri`    | [optional] URL of the JWK Set endpoint (used for JWT validation). Only necessary if URL cannot be derived from the OIDC configuration endpoint.                                                                                                                                         | `https://keycloak.example.com/auth/realms/camunda-platform/protocol/openid-connect/certs` | -                        |
| `spring.security.oauth2.resourceserver.jwt.jws-algorithms` | [optional] List of trusted JWS algorithms used for JWT validation. Only necessary if the algorithms cannot be derived from the JWK Set response.                                                                                                                                        | `ES256`                                                                                   | -                        |
| `spring.security.oauth2.resourceserver.jwt.audiences`      | [optional]<br/>Comma-separated list of accepted audience claim values, validated in addition to `camunda.hub.security.jwt.audience.internal-api` and `camunda.hub.security.jwt.audience.public-api`.                                                                                    | `web-modeler-api`                                                                         | -                        |
| `camunda.hub.oauth2.client-id`                             | Client ID of the Camunda Hub application configured in Identity.                                                                                                                                                                                                                        | `web-modeler`                                                                             | -                        |
| `camunda.hub.oauth2.client.scope`                          | [optional]<br/>OIDC scopes requested during authentication, determining what user information is included in the token.                                                                                                                                                                 | `full`                                                                                    | `openid email profile`   |
| `camunda.hub.oauth2.client.fetch-request-credentials`      | [optional]<br/>Configuration whether credentials should be sent along with requests to the OIDC provider, see [documentation](https://developer.mozilla.org/en-US/docs/Web/API/Request/credentials#value). Use this if you are using a proxy that requires cookies.                     | `include`                                                                                 | -                        |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable                                      | Description                                                                                                                                                                                                                                                                            | Example value                                                                             | Default value            |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------ |
| `CAMUNDA_IDENTITY_BASEURL`                                | [Internal](#notes-on-host-names-and-port-numbers) base URL of the Identity API (used to fetch user data).                                                                                                                                                                              | `http://identity:8080`                                                                    | -                        |
| `CAMUNDA_IDENTITY_USERNAMECLAIM`                          | ID token claim used to assign usernames.                                                                                                                                                                                                                                               | `preferred_username`                                                                      | `name`                   |
| `CAMUNDA_HUB_SECURITY_JWT_AUDIENCE_INTERNALAPI`           | Expected value of the audience claim in user access tokens (used for JWT validation).                                                                                                                                                                                                  | `web-modeler-api`                                                                         | `web-modeler-api`        |
| `CAMUNDA_HUB_SECURITY_JWT_AUDIENCE_PUBLICAPI`             | Expected value of the audience claim in M2M access tokens required for [Camunda Hub's API](/apis-tools/hub-api-sm/authentication.md) (used for JWT validation).                                                                                                                        | `web-modeler-public-api`                                                                  | `web-modeler-public-api` |
| `CAMUNDA_IDENTITY_ISSUERBACKENDURL`                       | [optional]<br/>[Internal](#notes-on-host-names-and-port-numbers) URL used to request Keycloak's [OpenID Provider Configuration](https://openid.net/specs/openid-connect-discovery-1_0.html#ProviderConfig); if not set, `SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_ISSUERURI` is used. | `http://keycloak:18080/auth/realms/camunda-platform`                                      | -                        |
| `SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_ISSUERURI`     | URL of the token issuer (used for JWT validation).                                                                                                                                                                                                                                     | `https://keycloak.example.com/auth/realms/camunda-platform`                               | -                        |
| `SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_JWKSETURI`     | [optional] URL of the JWK Set endpoint (used for JWT validation). Only necessary if URL cannot be derived from the OIDC configuration endpoint.                                                                                                                                        | `https://keycloak.example.com/auth/realms/camunda-platform/protocol/openid-connect/certs` | -                        |
| `SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_JWSALGORITHMS` | [optional] List of trusted JWS algorithms used for JWT validation. Only necessary if the algorithms cannot be derived from the JWK Set response.                                                                                                                                       | `ES256`                                                                                   | -                        |
| `SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_AUDIENCES`     | [optional]<br/>Comma-separated list of accepted audience claim values, validated in addition to `CAMUNDA_HUB_SECURITY_JWT_AUDIENCE_INTERNALAPI` and `CAMUNDA_HUB_SECURITY_JWT_AUDIENCE_PUBLICAPI`.                                                                                     | `web-modeler-api`                                                                         | -                        |
| `CAMUNDA_HUB_OAUTH2_CLIENTID`                             | Client ID of the Camunda Hub application configured in Identity.                                                                                                                                                                                                                       | `web-modeler`                                                                             | -                        |
| `CAMUNDA_HUB_OAUTH2_CLIENT_SCOPE`                         | [optional]<br/>OIDC scopes requested during authentication, determining what user information is included in the token.                                                                                                                                                                | `full`                                                                                    | `openid email profile`   |
| `CAMUNDA_HUB_OAUTH2_CLIENT_FETCHREQUESTCREDENTIALS`       | [optional]<br/>Configuration whether credentials should be sent along with requests to the OIDC provider, see [documentation](https://developer.mozilla.org/en-US/docs/Web/API/Request/credentials#value). Use this if you are using a proxy that requires cookies.                    | `include`                                                                                 | -                        |

</TabItem>
</Tabs>

:::note Helm behavior
The `restapi` component default for `CAMUNDA_IDENTITY_USERNAMECLAIM` is `name`.
In Helm-based setups, OIDC configuration commonly uses `preferred_username`, so usernames may appear as email-style identifiers unless you explicitly set `CAMUNDA_IDENTITY_USERNAMECLAIM=name` for the Camunda Hub `restapi` environment.
:::

Refer to the [authentication guide](./identity.md) for additional details on how Camunda Hub authenticates users, and on how to connect a custom OpenID Connect (OIDC) authentication provider.

### Camunda client

Camunda Hub uses the [Camunda Java client](/apis-tools/java-client/getting-started.md) to connect to Zeebe.
To customize the client configuration, you can provide optional properties.

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                         | Description                                                                                                                            | Example value                    | Default value    |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------- |
| `camunda.ca-certificate-path`    | [optional]<br/>Path to a root CA certificate to be used instead of the certificate in the default store.                               | `/path/to/certificate`           | -                |
| `camunda.client.config-path`     | [optional]<br/>Path to a file used to cache the client's OAuth credentials on disk. When unset, credentials are cached in memory only. | `/path/to/credentials/cache.txt` | _in-memory only_ |
| `camunda.client.request-timeout` | [optional]<br/>The request timeout used when communicating with a target Zeebe cluster.                                                | `60000`                          | `10000`          |
| `camunda.auth.connect-timeout`   | [optional]<br/>The connection timeout for requests to the OAuth server.                                                                | `30000`                          | `5000`           |
| `camunda.auth.read-timeout`      | [optional]<br/>The data read timeout for requests to the OAuth server.                                                                 | `30000`                          | `5000`           |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable            | Description                                                                                                                            | Example value                    | Default value    |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------- |
| `CAMUNDA_CA_CERTIFICATE_PATH`   | [optional]<br/>Path to a root CA certificate to be used instead of the certificate in the default store.                               | `/path/to/certificate`           | -                |
| `CAMUNDA_CLIENT_CONFIG_PATH`    | [optional]<br/>Path to a file used to cache the client's OAuth credentials on disk. When unset, credentials are cached in memory only. | `/path/to/credentials/cache.txt` | _in-memory only_ |
| `CAMUNDA_CLIENT_REQUESTTIMEOUT` | [optional]<br/>The request timeout used when communicating with a target Zeebe cluster.                                                | `60000`                          | `10000`          |
| `CAMUNDA_AUTH_CONNECT_TIMEOUT`  | [optional]<br/>The connection timeout for requests to the OAuth server.                                                                | `30000`                          | `5000`           |
| `CAMUNDA_AUTH_READ_TIMEOUT`     | [optional]<br/>The data read timeout for requests to the OAuth server.                                                                 | `30000`                          | `5000`           |

</TabItem>
</Tabs>

For more details, [see the Zeebe connection troubleshooting section](/self-managed/components/hub/troubleshooting/troubleshoot-zeebe-connection.md).

### Logging

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                           | Description                                         | Example value                                 | Default value |
| ---------------------------------- | --------------------------------------------------- | --------------------------------------------- | ------------- |
| `logging.config`                   | [optional]<br/>Path to custom Log4j2 configuration. | `file:/full/path/to/custom-log4j2-spring.xml` | -             |
| `camunda.hub.client.logging.level` | [optional]<br/>Log level for the client.            | `DEBUG`                                       | `WARN`        |

The `CAMUNDA_HUB_LOG_LEVEL`, `CAMUNDA_LOG_FILE_APPENDER_ENABLED`, and `CAMUNDA_HUB_LOG_APPENDER` settings are only available as environment variables.

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable                | Description                                                          | Example value                                 | Default value |
| ----------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | ------------- |
| `LOGGING_CONFIG`                    | [optional]<br/>Path to custom Log4j2 configuration.                  | `file:/full/path/to/custom-log4j2-spring.xml` | -             |
| `CAMUNDA_HUB_LOG_LEVEL`             | [optional]<br/>Defines the log level for the Camunda Hub components. | `DEBUG`                                       | `INFO`        |
| `CAMUNDA_LOG_FILE_APPENDER_ENABLED` | [optional]<br/>To enable logging to a file.                          | `true`                                        | `false`       |
| `CAMUNDA_HUB_LOG_APPENDER`          | [optional]<br/>Defines which appender to use for logging.            | `Stackdriver`                                 | `Console`     |
| `CAMUNDA_HUB_CLIENT_LOGGING_LEVEL`  | [optional]<br/>Log level for the client.                             | `DEBUG`                                       | `WARN`        |

</TabItem>
</Tabs>

Refer to the [advanced logging configuration guide](./logging.md#logging-configuration-for-the-restapi-component) for additional details on how to customize the `restapi` logging output.

:::info

- For log level options, see [understanding log levels](/self-managed/operational-guides/monitoring/log-levels.md#understanding-log-levels).

:::

### SSL

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                                        | Description                                                                          | Example value                        | Default value |
| ----------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------ | ------------- |
| `server.ssl.enabled`                            | [optional]<br/>Whether to enable SSL support.                                        | `true`                               | `false`       |
| `server.ssl.certificate`                        | [optional]<br/>Path to a PEM-encoded SSL certificate file.                           | `file:/full/path/to/certificate.pem` | -             |
| `server.ssl.certificate-private-key`            | [optional]<br/>Path to a PEM-encoded private key file for the SSL certificate.       | `file:/full/path/to/key.pem`         | -             |
| `management.server.ssl.enabled`                 | [optional]<br/>Whether to enable SSL support for the management server routes.       | `true`                               | `false`       |
| `management.server.ssl.certificate`             | [optional]<br/>Path to a PEM-encoded SSL certificate file.                           | `file:/full/path/to/certificate.pem` | -             |
| `management.server.ssl.certificate-private-key` | [optional]<br/>Path to a PEM-encoded private key file for the SSL certificate.       | `file:/full/path/to/key.pem`         | -             |
| `camunda.hub.pusher.ssl-enabled`                | [optional]<br/>Whether to enable communication via SSL to the `websocket` component. | `true`                               | `false`       |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable                          | Description                                                                          | Example value                        | Default value |
| --------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------ | ------------- |
| `SERVER_SSL_ENABLED`                          | [optional]<br/>Whether to enable SSL support.                                        | `true`                               | `false`       |
| `SERVER_SSL_CERTIFICATE`                      | [optional]<br/>Path to a PEM-encoded SSL certificate file.                           | `file:/full/path/to/certificate.pem` | -             |
| `SERVER_SSL_CERTIFICATEPRIVATEKEY`            | [optional]<br/>Path to a PEM-encoded private key file for the SSL certificate.       | `file:/full/path/to/key.pem`         | -             |
| `MANAGEMENT_SERVER_SSL_ENABLED`               | [optional]<br/>Whether to enable SSL support for the management server routes.       | `true`                               | `false`       |
| `MANAGEMENT_SERVER_SSL_CERTIFICATE`           | [optional]<br/>Path to a PEM-encoded SSL certificate file.                           | `file:/full/path/to/certificate.pem` | -             |
| `MANAGEMENT_SERVER_SSL_CERTIFICATEPRIVATEKEY` | [optional]<br/>Path to a PEM-encoded private key file for the SSL certificate.       | `file:/full/path/to/key.pem`         | -             |
| `CAMUNDA_HUB_PUSHER_SSLENABLED`               | [optional]<br/>Whether to enable communication via SSL to the `websocket` component. | `true`                               | `false`       |

</TabItem>
</Tabs>

Refer to the [advanced SSL configuration guide](./ssl.md) for additional details on how to set up secure connections (incoming & outgoing) to the Camunda Hub components.

### Monitoring and health probes {#monitoring}

The `restapi` component is a Spring Boot application that includes the [Spring Boot Actuator](https://docs.spring.io/spring-boot/docs/current/reference/html/production-ready-features.html#production-ready), providing health check and metrics endpoints out of the box.
These endpoints are served on a separate management port (default: `8091`).

By default, Camunda Hub uses the following actuator configuration:

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                                                            | Description                                                                                     | Example value        | Default value                       |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------- |
| `management.server.port`                                            | [optional]<br/>Port for the management server (health and metrics endpoints).                   | `8091`               | `8091`                              |
| `management.endpoints.access.default`                               | [optional]<br/>Default access level for all actuator endpoints.                                 | `read-only`          | `none`                              |
| `management.endpoints.web.exposure.include`                         | [optional]<br/>Comma-separated list of actuator endpoints to expose over the web.               | `health, prometheus` | `health, info, prometheus, loggers` |
| `management.endpoints.web.base-path`                                | [optional]<br/>Base path for all web-exposed actuator endpoints.                                | `/actuator`          | `/`                                 |
| `management.endpoints.web.path-mapping.health`                      | [optional]<br/>Custom path mapping for the health endpoint.                                     | `health`             | `health`                            |
| `management.endpoints.web.path-mapping.prometheus`                  | [optional]<br/>Custom path mapping for the Prometheus endpoint.                                 | `prometheus`         | `metrics`                           |
| `management.endpoint.prometheus.access`                             | [optional]<br/>Access level for the Prometheus endpoint.                                        | `unrestricted`       | `read-only`                         |
| `management.endpoint.health.access`                                 | [optional]<br/>Access level for the health endpoint.                                            | `unrestricted`       | `read-only`                         |
| `management.endpoint.health.probes.enabled`                         | [optional]<br/>Whether Kubernetes-style readiness and liveness probes are enabled.              | `true`               | `true`                              |
| `management.endpoint.health.group.readiness.additional-path`        | [optional]<br/>Expose the readiness probe on an additional path (e.g. on the main server port). | `server:/health`     | `server:/health`                    |
| `management.endpoint.info.access`                                   | [optional]<br/>Access level for the info endpoint.                                              | `unrestricted`       | `read-only`                         |
| `management.endpoint.loggers.access`                                | [optional]<br/>Access level for the loggers endpoint.                                           | `read-only`          | `unrestricted`                      |
| `management.info.git.enabled`                                       | [optional]<br/>Whether Git info is exposed via the info endpoint.                               | `true`               | `false`                             |
| `management.health.defaults.enabled`                                | [optional]<br/>Whether default health indicators are enabled.                                   | `true`               | `false`                             |
| `management.metrics.distribution.percentiles[http.server.requests]` | [optional]<br/>Comma-separated list of percentiles to publish for HTTP server request metrics.  | `0.5, 0.9, 0.99`     | `0.5, 0.9, 0.99`                    |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable                                               | Description                                                                                     | Example value        | Default value                       |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------- |
| `MANAGEMENT_SERVER_PORT`                                           | [optional]<br/>Port for the management server (health and metrics endpoints).                   | `8091`               | `8091`                              |
| `MANAGEMENT_ENDPOINTS_ACCESS_DEFAULT`                              | [optional]<br/>Default access level for all actuator endpoints.                                 | `read-only`          | `none`                              |
| `MANAGEMENT_ENDPOINTS_WEB_EXPOSURE_INCLUDE`                        | [optional]<br/>Comma-separated list of actuator endpoints to expose over the web.               | `health, prometheus` | `health, info, prometheus, loggers` |
| `MANAGEMENT_ENDPOINTS_WEB_BASEPATH`                                | [optional]<br/>Base path for all web-exposed actuator endpoints.                                | `/actuator`          | `/`                                 |
| `MANAGEMENT_ENDPOINTS_WEB_PATHMAPPING_HEALTH`                      | [optional]<br/>Custom path mapping for the health endpoint.                                     | `health`             | `health`                            |
| `MANAGEMENT_ENDPOINTS_WEB_PATHMAPPING_PROMETHEUS`                  | [optional]<br/>Custom path mapping for the Prometheus endpoint.                                 | `prometheus`         | `metrics`                           |
| `MANAGEMENT_ENDPOINT_PROMETHEUS_ACCESS`                            | [optional]<br/>Access level for the Prometheus endpoint.                                        | `unrestricted`       | `read-only`                         |
| `MANAGEMENT_ENDPOINT_HEALTH_ACCESS`                                | [optional]<br/>Access level for the health endpoint.                                            | `unrestricted`       | `read-only`                         |
| `MANAGEMENT_ENDPOINT_HEALTH_PROBES_ENABLED`                        | [optional]<br/>Whether Kubernetes-style readiness and liveness probes are enabled.              | `true`               | `true`                              |
| `MANAGEMENT_ENDPOINT_HEALTH_GROUP_READINESS_ADDITIONALPATH`        | [optional]<br/>Expose the readiness probe on an additional path (e.g. on the main server port). | `server:/health`     | `server:/health`                    |
| `MANAGEMENT_ENDPOINT_INFO_ACCESS`                                  | [optional]<br/>Access level for the info endpoint.                                              | `unrestricted`       | `read-only`                         |
| `MANAGEMENT_ENDPOINT_LOGGERS_ACCESS`                               | [optional]<br/>Access level for the loggers endpoint.                                           | `read-only`          | `unrestricted`                      |
| `MANAGEMENT_INFO_GIT_ENABLED`                                      | [optional]<br/>Whether Git info is exposed via the info endpoint.                               | `true`               | `false`                             |
| `MANAGEMENT_HEALTH_DEFAULTS_ENABLED`                               | [optional]<br/>Whether default health indicators are enabled.                                   | `true`               | `false`                             |
| `MANAGEMENT_METRICS_DISTRIBUTION_PERCENTILES_HTTP_SERVER_REQUESTS` | [optional]<br/>Comma-separated list of percentiles to publish for HTTP server request metrics.  | `0.5, 0.9, 0.99`     | `0.5, 0.9, 0.99`                    |

</TabItem>
</Tabs>

#### Available endpoints

| Endpoint                         | Description        |
| -------------------------------- | ------------------ |
| `<server>:8091/metrics`          | Prometheus metrics |
| `<server>:8091/health/readiness` | Readiness probe    |
| `<server>:8091/health/liveness`  | Liveness probe     |

For more details, including Kubernetes probe configuration examples and `websocket` health endpoints, see the [Monitoring](../monitoring.md) page.

### Git Sync

Camunda Hub supports syncing files via [Git Sync](/components/hub/workspace/manage-projects/git-sync.md). Provide the base URL for your provider if you are using a self-hosted GitLab, GitHub, or Azure DevOps Server instance. By default, Git sync rejects provider URLs that resolve to private, loopback, or link-local IP addresses. If your self-hosted provider runs on a private network, set `camunda.hub.git-sync.allow-private-ip-address` (environment variable `CAMUNDA_HUB_GITSYNC_ALLOWPRIVATEIPADDRESS`) to `true`.

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Provider      | Property                                         | Description                                                                                                                                                                  | Default value                                 |
| ------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| All providers | `camunda.hub.git-sync.max-files`                 | Maximum number of allowed files for sync operations.                                                                                                                         | `100`                                         |
| All providers | `camunda.hub.git-sync.max-in-memory-size`        | Maximum memory size that can be processed by calls to the Git provider. This limits the maximum file size that can be synced.                                                | `4MB`                                         |
| All providers | `camunda.hub.git-sync.allow-private-ip-address`  | Allows Git sync to connect to Git provider hosts on private, loopback, or link-local IP addresses. Set to `true` if your self-hosted Git provider runs on a private network. | `false`                                       |
| GitHub        | `camunda.hub.git-sync.github.base-url`           | The base URL of your self-hosted GitHub instance.                                                                                                                            | `https://api.github.com`                      |
| GitLab        | `camunda.hub.git-sync.gitlab.base-url`           | The base URL of your self-hosted GitLab instance.                                                                                                                            | `https://gitlab.com/api/v4`                   |
| Azure DevOps  | `camunda.hub.git-sync.azure.base-url`            | The base URL of your self-hosted Azure DevOps Server instance.                                                                                                               | `https://dev.azure.com`                       |
| Azure DevOps  | `camunda.hub.git-sync.azure.api-version`         | The Azure DevOps API versions to use.                                                                                                                                        | `7.1`                                         |
| Azure DevOps  | `camunda.hub.git-sync.azure.authority-base-path` | URL used to access authentication and authorization services for Microsoft cloud identities.                                                                                 | `https://login.microsoftonline.com`           |
| Azure DevOps  | `camunda.hub.git-sync.azure.scope`               | OAuth scope requested for Azure DevOps authentication.                                                                                                                       | `https://app.vssps.visualstudio.com/.default` |
| Bitbucket     | `camunda.hub.git-sync.bitbucket.base-url`        | The base URL of Bitbucket Cloud.                                                                                                                                             | `https://api.bitbucket.org/2.0/repositories`  |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Provider      | Environment variable                          | Description                                                                                                                                                                  | Default value                                 |
| ------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| All providers | `CAMUNDA_HUB_GITSYNC_MAXFILES`                | Maximum number of allowed files for sync operations.                                                                                                                         | `100`                                         |
| All providers | `CAMUNDA_HUB_GITSYNC_MAXINMEMORYSIZE`         | Maximum memory size that can be processed by calls to the Git provider. This limits the maximum file size that can be synced.                                                | `4MB`                                         |
| All providers | `CAMUNDA_HUB_GITSYNC_ALLOWPRIVATEIPADDRESS`   | Allows Git sync to connect to Git provider hosts on private, loopback, or link-local IP addresses. Set to `true` if your self-hosted Git provider runs on a private network. | `false`                                       |
| GitHub        | `CAMUNDA_HUB_GITSYNC_GITHUB_BASEURL`          | The base URL of your self-hosted GitHub instance.                                                                                                                            | `https://api.github.com`                      |
| GitLab        | `CAMUNDA_HUB_GITSYNC_GITLAB_BASEURL`          | The base URL of your self-hosted GitLab instance.                                                                                                                            | `https://gitlab.com/api/v4`                   |
| Azure DevOps  | `CAMUNDA_HUB_GITSYNC_AZURE_BASEURL`           | The base URL of your self-hosted Azure DevOps Server instance.                                                                                                               | `https://dev.azure.com`                       |
| Azure DevOps  | `CAMUNDA_HUB_GITSYNC_AZURE_APIVERSION`        | The Azure DevOps API versions to use.                                                                                                                                        | `7.1`                                         |
| Azure DevOps  | `CAMUNDA_HUB_GITSYNC_AZURE_AUTHORITYBASEPATH` | URL used to access authentication and authorization services for Microsoft cloud identities.                                                                                 | `https://login.microsoftonline.com`           |
| Azure DevOps  | `CAMUNDA_HUB_GITSYNC_AZURE_SCOPE`             | OAuth scope requested for Azure DevOps authentication.                                                                                                                       | `https://app.vssps.visualstudio.com/.default` |
| Bitbucket     | `CAMUNDA_HUB_GITSYNC_BITBUCKET_BASEURL`       | The base URL of Bitbucket Cloud.                                                                                                                                             | `https://api.bitbucket.org/2.0/repositories`  |

</TabItem>
</Tabs>

### Catalog

Use the following settings to adjust the [limits](/components/hub/organization/manage-catalog/getting-started.md#ingestion-limits) for the [catalog ingestion API endpoint](/apis-tools/hub-api-sm/specifications/ingest-catalog-assets.api.mdx).

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                                    | Description                                                                     | Example value | Default value |
| ------------------------------------------- | ------------------------------------------------------------------------------- | ------------- | ------------- |
| `server.tomcat.max-part-count`              | [optional]<br/>Maximum number of parts in `multipart/form-data` requests.       | `5000`        | `5000`        |
| `spring.servlet.multipart.max-request-size` | [optional]<br/>Maximum request size for `multipart/form-data` requests.         | `20MB`        | `20MB`        |
| `spring.servlet.multipart.max-file-size`    | [optional]<br/>Maximum size of a single file in `multipart/form-data` requests. | `10MB`        | `4MB`         |

</TabItem>
<TabItem value="env" label="Environment variables">

| Property                                  | Description                                                                     | Example value | Default value |
| ----------------------------------------- | ------------------------------------------------------------------------------- | ------------- | ------------- |
| `SERVER_TOMCAT_MAXPARTCOUNT`              | [optional]<br/>Maximum number of parts in `multipart/form-data` requests.       | `5000`        | `5000`        |
| `SPRING_SERVLET_MULTIPART_MAXREQUESTSIZE` | [optional]<br/>Maximum request size for `multipart/form-data` requests.         | `20MB`        | `20MB`        |
| `SPRING_SERVLET_MULTIPART_MAXFILESIZE`    | [optional]<br/>Maximum size of a single file in `multipart/form-data` requests. | `10MB`        | `4MB`         |

</TabItem>
</Tabs>

### Feature flags

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                                                 | Description                                                                                                                                                                                                                                                                                          | Example value | Default value |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------- |
| `camunda.hub.feature.test-mode-enabled`                  | [optional]<br/>Enables the [**Test** mode](../../../../components/hub/workspace/modeler/validation/test-your-process.md) in the BPMN editor, allowing users to test processes in a playground environment.                                                                                           | `false`       | `true`        |
| `camunda.hub.feature.bpmn-deployment-enabled`            | [optional]<br/>Enables the [**Deploy** and **Run**](../../../../components/hub/workspace/modeler/run-or-publish-your-process.md) actions in the BPMN editor.<br/>When disabled, it prevents users from deploying and starting instances of processes via the UI.                                     | `false`       | `true`        |
| `camunda.hub.feature.dmn-deployment-enabled`             | [optional]<br/>Enables the [**Deploy**](../../../../components/hub/workspace/modeler/run-or-publish-your-process.md) action in the DMN editor.<br/>When disabled, it prevents users from deploying decisions via the UI.                                                                             | `false`       | `true`        |
| `camunda.hub.feature.dynamic-cluster-management-enabled` | [optional]<br/>Enables [dynamic cluster management](#dynamic-cluster-management).                                                                                                                                                                                                                    | `true`        | `false`       |
| `camunda.hub.feature.ui-user-invite-enabled`             | [optional]<br/>Enables the **Add members** button on the workspace **Members** page for users who aren't **Organization admins**. **Organization admins** always see the button, regardless of this setting. Adding members through the [Hub API](/apis-tools/hub-api-sm/overview.md) is unaffected. | `false`       | `true`        |
| `camunda.hub.feature.runtime-connection-enabled`         | [optional]<br/>Enables the [runtime connection](../../../../components/hub/workspace/modeler/modeling/connect-to-a-runtime.md) selector in the BPMN editor.<br/>When disabled, task testing uses its own cluster selection and connector credentials aren't offered in the properties panel.         | `false`       | `true`        |
| `camunda.hub.feature.credentials-enabled`                | [optional]<br/>Enables [credentials](../../../../components/hub/organization/credentials/index.md) in Camunda Hub.<br/>Offering connector credentials in the properties panel of the BPMN editor also requires `camunda.hub.feature.runtime-connection-enabled`.                                     | `false`       | `true`        |
| `camunda.hub.feature.marketplace-enabled`                | [optional]<br/>Enables the integration of the [Camunda Marketplace](https://marketplace.camunda.com). If enabled, users can browse the Marketplace and download [resources](../../../../components/hub/workspace/modeler/modeling/camunda-marketplace.md) directly inside Camunda Hub.               | `false`       | `true`        |
| `camunda.hub.feature.process-os-enabled`                 | [optional]<br/>Enables ProcessOS in Camunda Hub.                                                                                                                                                                                                                                                     | `false`       | `true`        |

</TabItem>
<TabItem value="env" label="Environment variables">

| Environment variable                                  | Description                                                                                                                                                                                                                                                                                  | Example value | Default value |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------- |
| `CAMUNDA_HUB_FEATURE_TESTMODEENABLED`                 | [optional]<br/>Enables the [**Test** mode](../../../../components/hub/workspace/modeler/validation/test-your-process.md) in the BPMN editor, allowing users to test processes in a playground environment.                                                                                   | `false`       | `true`        |
| `CAMUNDA_HUB_FEATURE_BPMNDEPLOYMENTENABLED`           | [optional]<br/>Enables the [**Deploy** and **Run**](../../../../components/hub/workspace/modeler/run-or-publish-your-process.md) actions in the BPMN editor.<br/>When disabled, it prevents users from deploying and starting instances of processes via the UI.                             | `false`       | `true`        |
| `CAMUNDA_HUB_FEATURE_DMNDEPLOYMENTENABLED`            | [optional]<br/>Enables the [**Deploy**](../../../../components/hub/workspace/modeler/run-or-publish-your-process.md) action in the DMN editor.<br/>When disabled, it prevents users from deploying decisions via the UI.                                                                     | `false`       | `true`        |
| `CAMUNDA_HUB_FEATURE_DYNAMICCLUSTERMANAGEMENTENABLED` | [optional]<br/>Enables [dynamic cluster management](#dynamic-cluster-management).                                                                                                                                                                                                            | `true`        | `false`       |
| `CAMUNDA_HUB_FEATURE_UIUSERINVITEENABLED`             | [optional]<br/>[Enables the button](#hide-add-members-button) for inviting members to a workspace.                                                                                                                                                                                           | `false`       | `true`        |
| `CAMUNDA_HUB_FEATURE_RUNTIMECONNECTIONENABLED`        | [optional]<br/>Enables the [runtime connection](../../../../components/hub/workspace/modeler/modeling/connect-to-a-runtime.md) selector in the BPMN editor.<br/>When disabled, task testing uses its own cluster selection and connector credentials aren't offered in the properties panel. | `false`       | `true`        |
| `CAMUNDA_HUB_FEATURE_CREDENTIALSENABLED`              | [optional]<br/>Enables [credentials](../../../../components/hub/organization/credentials/index.md) in Camunda Hub.<br/>Offering connector credentials in the properties panel of the BPMN editor also requires `CAMUNDA_HUB_FEATURE_RUNTIMECONNECTIONENABLED`.                               | `false`       | `true`        |
| `CAMUNDA_HUB_FEATURE_MARKETPLACEENABLED`              | [optional]<br/>Enables the integration of the [Camunda Marketplace](https://marketplace.camunda.com). If enabled, users can browse the Marketplace and download [resources](../../../../components/hub/workspace/modeler/modeling/camunda-marketplace.md) directly inside Camunda Hub.       | `false`       | `true`        |
| `CAMUNDA_HUB_FEATURE_PROCESSOSENABLED`                | [optional]<br/>Enables ProcessOS in Camunda Hub.                                                                                                                                                                                                                                             | `false`       | `true`        |

</TabItem>
</Tabs>

#### Dynamic cluster management

Use dynamic cluster management to automatically register your clusters with Camunda Hub.

By default, clusters shown in Camunda Hub are strictly managed by your [configuration](#clusters). Cluster registrations are created, updated, and deleted when you change your cluster configuration values.

Dynamic cluster management changes this to a hybrid model. Camunda Hub uses your cluster configuration—if you provide one—alongside the following API endpoints, which are only exposed when dynamic cluster management is enabled:

| Name                                                                                                                       | Path                                  |
| :------------------------------------------------------------------------------------------------------------------------- | :------------------------------------ |
| [**Create or update a cluster registration**](/apis-tools/hub-api-saas/specifications/create-cluster-registration.api.mdx) | `POST /api/v2/clusters`               |
| [**Remove a cluster registration**](/apis-tools/hub-api-saas/specifications/remove-cluster-registration.api.mdx)           | `DELETE /api/v2/clusters/{clusterId}` |

In this mode, you:

1. [Configure your Orchestration Clusters](/self-managed/components/orchestration-cluster/zeebe/configuration/broker.md#camunda-hub-ping-configuration) to send license information directly to the [create or update a cluster registration](/apis-tools/hub-api-saas/specifications/create-cluster-registration.api.mdx) endpoint. If you didn't define the clusters in your configuration, this call registers them with minimal information and no management functionality in the Camunda Hub interface.
2. Remove stale cluster registrations from Camunda Hub using the [remove a cluster registration](/apis-tools/hub-api-saas/specifications/remove-cluster-registration.api.mdx) endpoint.

You can still define new clusters in your configuration, though it's not required. When you do, Camunda Hub automatically registers them with all [available settings](#clusters) and full management functionality in the interface.

:::note
With dynamic cluster management enabled, don't call the create or update cluster registration endpoint manually—only let your cluster configuration do it. The endpoint doesn't yet support creating clusters with all configurable settings.
:::

#### Hide add members button

Hide the **Add members** button on the workspace **Members** page (which is displayed by default):

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

```yaml
camunda:
  hub:
    feature:
      ui-user-invite-enabled: false
```

</TabItem>
<TabItem value="env" label="Environment variables">

```shell
CAMUNDA_HUB_FEATURE_UIUSERINVITEENABLED=false
```

</TabItem>
</Tabs>

Organization admins always see the button, regardless of this setting. Other users will not see the button. Instead, they must add members with the [Camunda Hub API](/apis-tools/hub-api-sm/overview.md).

### Unstable configuration options

These are unstable options that are not officially supported and may be removed without deprecation in future releases. They are intended for testing and feedback purposes only.

<Tabs groupId="configType" defaultValue="application.yaml" queryString>
<TabItem value="application.yaml" label="Application properties">

| Property                                               | Description                                                                                                                                                                                                | Example value | Default value |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------- |
| `camunda.hub.resource-import.allow-private-ip-address` | Allow importing resources from a host that resolves to a private IP address. Enabling this option weakens server-side request forgery (SSRF) protections and can significantly increase security exposure. | `true`        | `false`       |

</TabItem>
<TabItem value="env"  label="Environment variables">

| Environment variable                               | Description                                                                                                                                                                                                | Example value | Default value |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------- |
| `CAMUNDA_HUB_RESOURCEIMPORT_ALLOWPRIVATEIPADDRESS` | Allow importing resources from a host that resolves to a private IP address. Enabling this option weakens server-side request forgery (SSRF) protections and can significantly increase security exposure. | `true`        | `false`       |

</TabItem>
</Tabs>

## Configuration of the `websocket` component

The [WebSocket](https://en.wikipedia.org/wiki/WebSocket) server shipped with Camunda Hub Self-Managed is based on the [laravel-websockets](https://laravel.com/docs/10.x/broadcasting#open-source-alternatives-php) open source package and implements the [Pusher Channels Protocol](https://pusher.com/docs/channels/library_auth_reference/pusher-websockets-protocol/).

The `websocket` component is configured via environment variables.
When using the Camunda Helm chart, you can pass these variables via `camundaHub.websockets.env` in your `values.yaml`.
See the [Helm chart values docs](https://artifacthub.io/packages/helm/camunda/camunda-platform#webmodeler-parameters) for all available configuration options.

| Environment variable | Description                                                                                                                                                          | Example value | Default value |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------- |
| `PUSHER_APP_ID`      | ID of the single application/tenant configured for Camunda Hub.                                                                                                      | `hub`         | -             |
| `PUSHER_APP_KEY`     | A unique key used for authentication. Provide a random alphanumeric string of at least 20 characters.                                                                | \*\*\*        | -             |
| `PUSHER_APP_SECRET`  | A unique secret used for authentication. Provide a random alphanumeric string of at least 20 characters.                                                             | \*\*\*        | -             |
| `PUSHER_APP_PATH`    | [optional]<br/>Base path of the WebSocket endpoint. Can be used to expose the endpoint on a sub path instead of the domain root (e.g. `https://example.com/hub-ws`). | `/hub-ws`     | `/`           |

### Logging

| Environment variable | Description                                                                                                                     | Example value | Default value |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------- |
| `LOG_CHANNEL`        | [optional]<br/>Log channel driver, see [Laravel documentation](https://laravel.com/docs/10.x/logging#available-channel-drivers) | `single`      | `stack`       |

Refer to the [Advanced Logging Configuration Guide](./logging.md#logging-configuration-for-the-websocket-component) for additional details on how to customize the `websocket` logging output.

### SSL

| Environment variable    | Description                                                                    | Example value                   | Default value |
| ----------------------- | ------------------------------------------------------------------------------ | ------------------------------- | ------------- |
| `PUSHER_SSL_CERT`       | [optional]<br/>Path to a PEM-encoded SSL certificate file.                     | `/full/path/to/certificate.pem` | -             |
| `PUSHER_SSL_KEY`        | [optional]<br/>Path to a PEM-encoded private key file for the SSL certificate. | `/full/path/to/key.pem`         | -             |
| `PUSHER_SSL_PASSPHRASE` | [optional]<br/>Passphrase for the private key file.                            | `change-me`                     | -             |

Refer to the [advanced SSL configuration guide](./ssl.md) for additional details on how to set up secure connections (incoming & outgoing) to the Camunda Hub components.

## Notes on host names and port numbers

- _Internal_ refers to host names and port numbers that are only used inside a Docker Compose network or Kubernetes cluster for backend-to-backend communication.
- _External_ refers to host names and port numbers that are exposed to the outside and can be reached from a web browser.
