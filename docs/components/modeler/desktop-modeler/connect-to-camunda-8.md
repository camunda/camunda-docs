---
id: connect-to-camunda-8
title: Connect to Camunda 8
description: "Set up a connection from Desktop Modeler to Camunda."
---

To deploy diagrams, start process instances, or validate elements, you must first connect Desktop Modeler to Camunda. Follow the steps below to connect to **Camunda 8 SaaS**. To connect to a local installation, visit the [Camunda 8 Self-Managed guide](../../../self-managed/components/modeler/desktop-modeler/connect-to-self-managed.md).

:::note
Since Desktop Modeler 5.56, connections use the [Orchestration Cluster REST API](../../../apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview.md) only. [gRPC connections are not supported](./troubleshooting.md#grpc-connections-are-not-supported).
:::

1. Click the connection selector. For new installations, this will show **No connection**. If you have previously selected a connection, it will show the name of that connection.

   ![No connection button in status bar](./img/connection-selector-offline.png)

2. To add a new connection, open the settings. You can either click **Manage connections**, or open the settings directly (Cmd/Ctrl + ,).

   ![Showing a connection selection popup](./img/connection-selector-offline-open.png)

   By default, a local c8run connection is already set up. If you have previously used Desktop Modeler to deploy diagrams, those connections will also be available under **Unnamed Connection**.

3. Click **Add connection**.

   ![Connection manager showing add button](./img/connection-manager-add.png)

4. Enter a name, the connection URL, and the connection credentials (client ID and client secret) for your [API client](../../saas/clusters/manage-api-clients.md). Optionally enter the tenant ID.

   ![Connection manager with new connection information filled in](./img/connection-manager-new-connection-loading.png)

   :::caution
   When connecting to a tenant, the API client must be assigned to it through [Orchestration Cluster Admin](../../admin/admin-introduction.md).
   :::

   Desktop Modeler automatically validates the connection.
   If you have issues connecting, see the [troubleshooting page](./troubleshooting.md#debug-zeebe-connection-issues).

   ![Connection manager showing connection error](./img/connection-manager-new-connection-error.png)

   If the connection is established successfully, you can go back to the connection selection, where your new connection is now available.

   ![Connection manager showing connection success](./img/connection-manager-new-connection-success.png)

5. Select the connection you just created to use it for [deployment](./deploy-diagram.md), [starting a new process instance](./start-instance.md), or [element validation](./element-validation.md).

   ![New connection selected in connection manager](./img/connection-selector-new-connection.png)
   :::note
   As a next step, [deploy your diagram](./deploy-diagram.md).
   :::
