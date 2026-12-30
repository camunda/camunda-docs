---
id: soap
title: SOAP connector
sidebar_label: SOAP
description: Send requests to SOAP web service endpoints from your BPMN process, with optional WS-Security authentication.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the SOAP connector to send requests to SOAP web service endpoints from your BPMN process.

:::note
The **SOAP connector** is only supported by Self-Managed and Hybrid Camunda 8 instances.
:::

## About this connector

[Simple Object Access Protocol (SOAP)](https://www.w3.org/TR/soap/) is a messaging protocol specification for exchanging structured information in web services.

The SOAP connector sends a request to a SOAP service endpoint and returns the response as JSON. It supports SOAP versions 1.1 and 1.2, WS-Security authentication, and request bodies defined as XML compatible JSON or as an XML template.

For example, use this connector to call a legacy enterprise web service from a service task and map the result into process variables.

## Prerequisites

To use the **SOAP connector**, ensure you have an active SOAP service and its URL.

<OutboundConnectorBasics />

## Configuration

### Connection

| Property    | Type   | Required | Description                     | Example                                       |
| ----------- | ------ | -------- | ------------------------------- | --------------------------------------------- |
| Service URL | String | Yes      | The URL where the service runs. | `https://myservice.com/service/MyService.wso` |

### Authentication

Select how the connector authenticates with the SOAP service.

| Property        | Type          | Required                                   | Description                                                                                                                                                                                                                          | Example |
| --------------- | ------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| SOAP credential | Configuration | No                                         | A reusable SOAP credential. When you select one, the inline authentication properties are hidden and the credential is used. For details, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |         |
| Authentication  | Dropdown      | Yes, if no **SOAP credential** is selected | The authentication type: **None**, **WSS username token**, or **WSS signature**. Use **None** if the SOAP service does not require authentication. Shown when no **SOAP credential** is selected.                                    |         |

#### WSS username token

Select **WSS username token** when the SOAP endpoint requires the [username token extension](https://docs.oasis-open.org/wss/v1.1/wss-v1.1-spec-pr-UsernameTokenProfile-01.htm#_Toc104276211).

| Property | Type     | Required                                   | Description                                         | Example |
| -------- | -------- | ------------------------------------------ | --------------------------------------------------- | ------- |
| Username | String   | Yes, if no **SOAP credential** is selected | The username to authenticate with.                  |         |
| Password | String   | Yes, if no **SOAP credential** is selected | The password to authenticate with.                  |         |
| Encoded  | Dropdown | Yes, if no **SOAP credential** is selected | Whether the password is encoded: **Yes** or **No**. |         |

:::note
The **SOAP connector** currently supports only `SHA-1` password encoding.
:::

#### WSS signature

Select **WSS signature** when the SOAP endpoint requires the message to be cryptographically signed with a [signature](http://docs.oasis-open.org/wss-m/wss/v1.1.1/cs01/wss-SOAPMessageSecurity-v1.1.1-cs01.html#_Toc307407954). Enter all necessary properties according to your service specification.

| Property                     | Type     | Required                                   | Description                                                                                                                                                                                             | Example |
| ---------------------------- | -------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Certificate type             | Dropdown | Yes, if no **SOAP credential** is selected | Where the certificate is obtained from: **Single certificate** or **Keystore certificate**.                                                                                                             |         |
| Certificate                  | String   | Yes, if no **SOAP credential** is selected | For **Single certificate**: the X.509 certificate used to sign the request.                                                                                                                             |         |
| Private key                  | String   | Yes, if no **SOAP credential** is selected | For **Single certificate**: the private key for the certificate.                                                                                                                                        |         |
| Keystore location            | String   | Yes, if no **SOAP credential** is selected | For **Keystore certificate**: the path to the keystore file. Mount the keystore file to the connector container at this path.                                                                           |         |
| Keystore password            | String   | Yes, if no **SOAP credential** is selected | For **Keystore certificate**: the password of the keystore.                                                                                                                                             |         |
| Certificate alias            | String   | Yes, if no **SOAP credential** is selected | For **Keystore certificate**: the alias of the certificate in the keystore that is used to sign the SOAP message.                                                                                       |         |
| Certificate password         | String   | Yes, if no **SOAP credential** is selected | For **Keystore certificate**: the password of the certificate.                                                                                                                                          |         |
| Signature algorithm          | String   | No                                         | Fully qualified name of an alternative signature algorithm. If empty, the default of the underlying WSS4J library applies.                                                                              |         |
| Digest algorithm             | String   | No                                         | Fully qualified name of an alternative digest algorithm. If empty, the default of the underlying WSS4J library applies.                                                                                 |         |
| Timestamp timeout in seconds | Number   | No                                         | If set, adds a timestamp to the SOAP header that is valid for the given number of seconds.                                                                                                              |         |
| Signature parts              | String   | No                                         | Array of signature parts, each with a namespace and a local name, that defines which parts of the SOAP message are signed. If empty, the default signature parts of the underlying WSS4J library apply. |         |

#### Use a reusable SOAP credential

Instead of configuring authentication on the task, select a reusable credential in the **SOAP credential** property. A SOAP credential can hold a **WSS username token** or a **WSS signature** with a single certificate. The following options are only available inline:

- **Keystore certificate**: The keystore points at a file mounted into the connector runtime.
- **Signature parts**: A credential can't hold the list of signature parts, so the default signature parts of the underlying WSS4J library apply.

### Timeout

| Property                      | Type   | Required | Description                                                                                                                                                                                                    | Example |
| ----------------------------- | ------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Connection timeout in seconds | Number | No       | How long the connector waits to establish a connection with the SOAP service and to read its response. The default is 20 seconds. If you set this to 0 or leave it empty, the connector doesn't set a timeout. | `20`    |

### Maximum response size

The SOAP connector accepts SOAP responses up to 10 MB (10,485,760 bytes) by default. If a response is larger, the job fails with the error code `SOAP_MESSAGE_TOO_LARGE` and the following message:

```text
The SOAP response is larger than the maximum message size of <limit> bytes. Set CAMUNDA_CONNECTOR_SOAP_MAX_MESSAGE_SIZE on the connector runtime to change the limit.
```

To change the limit, set the `CAMUNDA_CONNECTOR_SOAP_MAX_MESSAGE_SIZE` environment variable on the connector runtime:

| Value              | Example    | Limit                                          |
| ------------------ | ---------- | ---------------------------------------------- |
| A size with a unit | `20MB`     | 20 MB, calculated as 20 × 1,024 × 1,024 bytes. |
| A number of bytes  | `20971520` | 20,971,520 bytes.                              |
| `-1`               | `-1`       | No limit.                                      |

If the value is `0` or can't be parsed, the job fails with an error that names the environment variable.

## Operations

### Send a SOAP request

Use this operation to send a SOAP request with the configured header and body to the service URL.

#### Input parameters

| Property               | Type     | Required | Description                                                                                                                                       | Example                                                   |
| ---------------------- | -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| SOAP version           | Dropdown | Yes      | The version of the SOAP service: **1.1** or **1.2**.                                                                                              |                                                           |
| SOAPAction HTTP header | String   | No       | The SOAPAction HTTP header used in the request. Only shown for SOAP version 1.1. Leave it empty if your request doesn't use this header.          |                                                           |
| SOAP header            | Dropdown | Yes      | Whether the request has a SOAP header, and in which format you provide it: **Template**, **XML compatible JSON**, or **No SOAP header required**. |                                                           |
| SOAP body              | Dropdown | Yes      | The format of the SOAP request body: **Template** or **XML compatible JSON**.                                                                     |                                                           |
| Namespaces             | String   | No       | The namespaces declared on the SOAP envelope, as a FEEL context.                                                                                  | `={"camunda":"http://my.service.com/webservicesserver/"}` |

When you select **Template** for the **SOAP header** or the **SOAP body**, the following properties are shown for that part.

| Property             | Type   | Required | Description                                               | Example                                                                                |
| -------------------- | ------ | -------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| XML template         | Text   | Yes      | The template for the header or body in XML format.        | `<camunda:Param><camunda:ParamType>{{paramValue}}</camunda:ParamType></camunda:Param>` |
| XML template context | String | Yes      | The context used to fill the template, as a FEEL context. | `={paramValue: 1234567890}`                                                            |

When you select **XML compatible JSON** for the **SOAP header** or the **SOAP body**, the following property is shown for that part.

| Property        | Type   | Required | Description                                                 | Example                                                      |
| --------------- | ------ | -------- | ----------------------------------------------------------- | ------------------------------------------------------------ |
| JSON definition | String | Yes      | The definition of the header or body as a FEEL JSON object. | `={"camunda:Object01": {"camunda:Object02": myObjectValue}}` |

#### Output

The connector returns the SOAP response as JSON. A typical response looks as follows:

```json
{
  "Envelope": {
    "Header": {
      "MyHeader": "Header value"
    },
    "Body": {
      "MyResponseObject": {
        "MyResponseObjectField": "My result value"
      }
    }
  }
}
```

Use the **Result variable** property to store the complete response in a process variable, or the **Result expression** property to unpack it into multiple variables with a [FEEL context expression](/components/modeler/feel/language-guide/feel-context-expressions.md). For example, to extract the `MyResponseObjectField` value into its own variable:

```feel
= {
    MyResponseObjectResult: response.Envelope.Body.MyResponseObject.MyResponseObjectField
}
```

<ErrorHandling />

## Usage examples

### Example 1

For example, imagine you want to send the following SOAP request:

URL: `https://myservice:8888/webservice.wso`

Body:

```xml
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <Object01>
      <Object02>12345</Object02>
    </Object01>
  </soap:Body>
</soap:Envelope>
```

In your BPMN diagram, set the field **Service URL** as `https://myservice:8888/webservice.wso`, and **SOAP body** as:

```json
{
  "Object01": {
    "Object02": 12345
  }
}
```

### Example 2: Pre-defined namespaces

Suppose your objects define a namespace, and you want to send the following request:

URL: `https://myservice:8888/webservice.wso`

Body:

```xml
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <Object01 xmlns="http://www.my.namespace.com/namespace/">
      <Object02>12345</Object02>
    </Object01>
  </soap:Body>
</soap:Envelope>
```

In your BPMN diagram, set the field **Service URL** as `https://myservice:8888/webservice.wso`, and **SOAP body** as:

```json
{
  "ns:Object01": {
    "ns:Object02": 12345
  }
}
```

:::note
Here, we introduced a new `ns:` prefix. The prefix can be any arbitrary string that is not defined as a namespace.
:::

Now, you'll need to associate a namespace. Set the following value at the **Namespaces** field.
For the given example, it should be set as:

```json
{
  "ns": "http://www.my.namespace.com/namespace/"
}
```

### Example 3: Using templates

As an alternative, you can use templates to send SOAP messages.

URL: `https://myservice:8888/webservice.wso`

Body:

```xml
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <Object01>
      <Object02>12345</Object02>
    </Object01>
  </soap:Body>
</soap:Envelope>
```

Set the **SOAP body** dropdown to **Template**.

In the **XML template** field, define the template. For example:

```xml
<Object01>
  <Object02>{{myObjectValue}}</Object02>
</Object01>
```

In the **XML template context** field, define context JSON. For example:

```json
{
  "myObjectValue": 12345
}
```
