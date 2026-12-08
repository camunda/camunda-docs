---
id: rfc-connector
title: SAP RFC connector
description: "The SAP RFC connector is a Java Spring Boot application that runs on SAP BTP."
---

The [SAP RFC](/reference/glossary.md#rfc) [Connector](/components/connectors/introduction.md) is a [protocol and outbound connector](/components/connectors/connector-types.md).<br/>
This connector is a Java Spring Boot application that runs as a `.war` on the SAP Business Technology Platform (BTP).

It connects to Camunda 8 SaaS, and utilizes SAP BTP's [Destination](https://help.sap.com/docs/connectivity/sap-btp-connectivity-cf/destination-service) and [Connectivity](https://help.sap.com/docs/connectivity/sap-btp-connectivity-cf/what-is-sap-btp-connectivity) concepts to query a SAP system via the RFC protocol to interact with remote-enabled Function Modules and BAPIs.

## Overview

For a standard overview of the steps involved in the SAP RFC connector, see the following diagram:

![RFC overview](./img/rfc-connector-ops.png)

## Prerequisites

- Camunda API client:
  - [Create an API client](/components/saas/clusters/manage-api-clients.md#create-a-client) for your Camunda 8 SaaS cluster with access to the [Orchestration Cluster API](/components/saas/clusters/manage-api-clients.md#scopes). If you use SaaS-managed secrets, grant access to the Secrets resource in the Administration API as well.
- SAP infrastructure:
  - [Cloud Foundry CLI](https://github.com/cloudfoundry/cli) with the [multiapps plugin](https://github.com/cloudfoundry/multiapps-cli-plugin) installed on the machine executing the deployment.
  - SAP BTP subaccount with a [Cloud Foundry environment](https://discovery-center.cloud.sap/serviceCatalog/cloud-foundry-runtime?region=all) enabled and a [created space](https://help.sap.com/docs/btp/sap-business-technology-platform/create-spaces).
  - Sufficient [space quotas](https://help.sap.com/docs/btp/sap-business-technology-platform/managing-space-quota-plans) for the app's `disk-quota` and `memory` settings in the `mtad.yaml.example` file for your release.
- [Entitlements](https://help.sap.com/docs/btp/sap-business-technology-platform/managing-entitlements-and-quotas-using-cockpit) for:
  - [Connectivity Service](https://discovery-center.cloud.sap/serviceCatalog/connectivity-service?region=all), `lite` plan.
  - [Destination Service](https://discovery-center.cloud.sap/serviceCatalog/destination?service_plan=lite&region=all&commercialModel=btpea), `lite` plan.
  - [Authorization and Trust Management Service](https://discovery-center.cloud.sap/serviceCatalog/authorization-and-trust-management-service?region=all), `application` plan.
- One or more [RFC destinations](https://help.sap.com/docs/connectivity/sap-btp-connectivity-cf/on-premise-configure-rfc-destination) at the service instance or subaccount level. Set the destination properties for your target SAP system and use the same destination name in your connector task.
  ![Example RFC destination in the SAP BTP cockpit](./img/btp-destination-rfc.png)
- For an on-premises SAP system, a SAP Cloud Connector connected to your BTP subaccount. [Configure the RFC system mapping and allow the required function modules](https://help.sap.com/docs/connectivity/sap-btp-connectivity-cf/configure-access-control-rfc). The virtual system in your destination must match the mapping. If the destination specifies a Cloud Connector location ID, it must match the Cloud Connector's location ID.

## Configuration and deployment

Unlike other built-in connectors, the SAP RFC connector must be deployed as a Java `.war` archive. This is because it uses SAP's [JCo Java library](https://support.sap.com/en/product/connectors/jco.html) to connect via RFC to the configured SAP system. the JCo library's license prohibits redistribution, but it is available at runtime on BTP and auto-discovered by Camunda's RFC connector.

A descriptor file is required to deploy the SAP RFC connector to a space in a SAP BTP subaccount. An exemplary deployment descriptor `mtad.yaml.example` is provided by Camunda. This is a standard format in SAP BTP's Cloud Foundry environment to describe the application that needs deployment.

### Configuring the RFC connector

Configure the SAP RFC connector via the [CSAP c8ctl plugin](./csap-cli.md) (recommended) or manually. Using `c8ctl csap-setup` simplifies the process by automatically gathering all required files and customizing them for your BTP environment based on the details you provide through prompts or command-line options.

#### Using the CSAP c8ctl plugin

Use the CSAP c8ctl plugin in either:

- **Interactive mode:** By following the on-screen prompts.
- **Non-interactive mode:** By providing all required parameters directly to the plugin.

Use the command `c8ctl csap-setup` to guide you interactively.

- Assuming your [Camunda cluster's API credentials](/components/saas/clusters/manage-api-clients.md#create-a-client) are sourced in your shell environment, this will do the configuration for you:

```shell
c8ctl csap-setup --for rfc \
	--camunda 8.10 \
	--deployment SaaS
```

#### Manual configuration

1. Select an RFC release matching your Camunda 8 SaaS major and minor version from the [SAP Connectors releases](https://github.com/camunda/sap-connectors/releases). For example, [RFC 8.10.5](https://github.com/camunda/sap-connectors/releases/tag/rfc-8.10.5) provides `rfc-8.10.5.war` for Camunda 8.10.
2. Download the WAR, `mtad.yaml.example`, and `sap-rfc-connector.json` from the same release. Keep the JSON file for importing the element template into Desktop Modeler or Camunda Hub.
3. In your deployment directory, save `mtad.yaml.example` as `mtad.yaml`. Replace the placeholders for your deployment and Camunda 8 SaaS cluster, including the API client credentials. Replace `<app-version>` in the module's `path` with your RFC release version and place the WAR at that path relative to `mtad.yaml`. For example, use `target/rfc-8.10.5.war` for RFC 8.10.5.

### Deploying to BTP

1. Log into the desired SAP BTP subaccount via the [Cloud Foundry `cli`](https://github.com/cloudfoundry/cli) (cf-cli):

```shell
$> cf login
API endpoint: https://api.cf. ...
...
```

2. Deploy the SAP RFC connector via the `cf-cli`. Note that this requires [the "multiapps" plugin of Cloud Foundry](https://github.com/cloudfoundry/multiapps-cli-plugin) to be installed on the machine the deployment runs on.

```shell
$> cf deploy ./ # append the -f flag to shortcircuit ongoing deployments
Deploying multi-target app archive /some/path/sap-rfc-connector in org <your-org> / space <your-space> as you@example.org ..
...
Application "sap-rfc-connector" started and available at "some.url.hana.ondemand.com"
```

After deployment, verify SAP connectivity by running a process that performs a read-only RFC call through the configured destination. Check that the task completes and returns the expected result. A successful `cf deploy` confirms the app starts, not that it can reach the SAP backend.

### Deployment in Camunda 8 SaaS

- If using Camunda Hub, [import the SAP RFC connector's element template](/components/hub/workspace/modeler/element-templates/manage-element-templates.md#importing-an-existing-element-template) contained in the repository in `element-templates/sap-rfc-connector.json` for use in your process design.

![sap-rfc-connector-task-in-model](./img/sap-rfc-connector-task-in-model.png)

- If using Desktop Modeler, [follow the standard importing procedure](/components/modeler/desktop-modeler/element-templates/configuring-templates.md).

## Working with the SAP RFC connector in Camunda Hub and Desktop Modeler

### Modeling options

To use the **SAP RFC connector** in your process, either change the type of existing task by clicking on it and selecting the **Change element** menu icon, or create a new connector task by using the **Append connector** context menu. Follow our [guide to using connectors](/components/connectors/use-connectors/index.md) to learn more.

![sap-rfc-connector-task-in-model](./img/sap-rfc-connector-element-template.png)

First, choose whether to call a `BAPI` or a Function Module (`FM`).

Then, provide the `exporting`-, `importing-`, and `tables` parameters as lists of objects.

All object entries in the list look similar to `[{name:"param", type:"type"}]`, pointing to the parameter name of the BAPI/FM and its type. For example, `[{name:"PERSON_IN_CHARGE_FROM", type:"BAPI0012_GEN-PERS_IN_CHRG"}]`.

For those with experience in `ABAP`, the configuration options are similar.

### Sending variables to the RFC target

The `exporting parameter` is sent to the RFC target. The object structure generally looks like `[{name: "param", type: "type", value: <value> }]`.

Example:

```json
[
  {
    "name": "CONTROLLINGAREA",
    "type": "BAPI0012_GEN-CO_AREA",
    "value": "1000"
  }
]
```

This corresponds with the BAPI's/FM's `importing` definition, meaning it imports these variables from the RFC call:

```ABAP
*"  IMPORTING <-- this is the BAPI/FM - don't be confused! In Camunda, this is "exporting" :)
*"     VALUE(CONTROLLINGAREA) LIKE  BAPI0012_GEN-CO_AREA
```

### Receiving variables from the RFC target

`Importing parameter` is what is expected back from the RFC target. They are configured in the same "list of objects" style pattern in the element template as the other parameters and generally look like `[{name: "param", type: "type"}]`.

Example:

```json
[
  {
    "name": "DETAIL_DATA",
    "type": " BAPI1079_DETAIL"
  }
]
```

This corresponds with the BAPI's/FM's `exporting` definition, meaning it exports these variables to the caller:

```ABAP
*"       EXPORTING
*"             VALUE(DETAIL_DATA) LIKE  BAPI1079_DETAIL
```

### Special cases: sending and/or receiving a "table" and a "changing" structure

#### tables

The `tables parameter` can be both "exporting" and "importing".

:::danger
Sending tables as tabular data to an RFC target is not yet supported.
:::

```json
{
  "name": "COSTCENTERLIST",
  "type": "BAPI0012_CCLIST"
}
```

The above example is an object parameter in the `tables parameter` section that describes a result table to be received back from the RFC call. In conforms with the BAPI `BAPI_COSTCENTER_GETLIST1` parameter definition on the SAP system:

```ABAP
*"  TABLES
*"      COSTCENTERLIST STRUCTURE  BAPI0012_CCLIST
```

The same is applicable for the return structure `BAPIRET2` that denotes the result status of the RFC call:

```json
{
  "name": "BAPIRET2",
  "isReturn": true
}
```

This aligns with the BAPI definition:

```ABAP
*"  TABLES
*"      ....
*"      RETURN STRUCTURE  BAPIRET2
```

#### changing

A `changing parameter` is a variable received by an RFC target that is processed, changed, and returned. It is only available for `FM`-type RFC targets in the SAP RFC connector. The overall structure is `[{name: "param", type: "type", value: <value> }]`.

Example:

```json
[
  {
    "name": "CV_RESULT",
    "type": "I",
    "value": "100"
  }
]
```

The value `100` is sent to the Fuction Module and sent back as `CV_RESULT`.

## Query result structure

### BAPI

The result of a call to a BAPI holds the following JSON structure:

```json
{
  tables: [
  	{ ... }
	],
  importing: {
    { ... }
  }
]
```

`tables` holds a representation of the result tables configured.

`importing` is the result of what was sent to the BAPI in the `exporting` section above.

### Function Module

The result of a call to a Function Module holds the following JSON structure:

```json
{
  tables: [
  	{ ... }
	],
  importing: [
    { ... }
  ],
  changing: [
    { ... }
  ]
]
```

- `tables` holds a representation of the result tables configured.
- `importing` is the result of what was sent to the Function Module in the `exporting` section above.
- `changing` is the result of what was sent to the Function Module in the `changing` section above.

## Error handling

The SAP RFC connector allows handling of query errors directly in the model. This means an RFC error is relayed to the process instance in the reserved variables `bpmnError` and `error` and can be processed accordingly:

```
DESTINATION_ERROR,
REQUEST_EXECUTION_ERROR,
REQUEST_SERIALIZATION_ERROR,
JCO_RUNTIME_ERROR,
GENERIC_ERROR
```
