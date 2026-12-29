---
id: soap
title: SOAP connector
sidebar_label: SOAP
description: The SOAP connector allows you to connect your BPMN process with SOAP services.
---

:::note
The **SOAP connector** is only supported by Self-Managed and Hybrid Camunda 8 instances.
:::

**Simple Object Access Protocol (SOAP)** is a messaging protocol specification for exchanging structured
information in the implementation of web services in computer networks.

The **SOAP connector** allows you to interact with [SOAP](https://www.w3.org/TR/soap/) service endpoints
from your BPMN process.

## Prerequisites

To use the **SOAP connector**, ensure you have an active SOAP service.

## Create a SOAP connector task

import ConnectorTask from '../../../components/react-components/connector-task.md'

<ConnectorTask/>

## Connection

Enter your SOAP service URL in the field **Service URL**, for example `https://myservice.com/service/MyService.wso`.

## Authentication

Select the authentication type from the **Authentication** dropdown.

### None

Use **None** if the SOAP service does not require authentication.

### WSS username token

Use **WSS username token** in the **Authentication** dropdown when the requested SOAP endpoint requires
[username token extension](https://docs.oasis-open.org/wss/v1.1/wss-v1.1-spec-pr-UsernameTokenProfile-01.htm#_Toc104276211).

Enter **Username**, **Password**, and indicate if the password is encoded.

:::note
The **SOAP connector** currently supports only `SHA-1` password encoding.
:::

### WSS signature

Use the **WSS signature** in the **Authentication** dropdown when the requested SOAP endpoint requires a message to be
cryptographically signed with a [signature](http://docs.oasis-open.org/wss-m/wss/v1.1.1/cs01/wss-SOAPMessageSecurity-v1.1.1-cs01.html#_Toc307407954).

Enter all necessary fields according to your service specification:

| Field                            | Description                                                                                                                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Certificate type**             | From where the certificate is obtained: **Single certificate** or **Keystore certificate**.                                                                                                                        |
| **Certificate**                  | For **Single certificate**: the X.509 certificate to use to sign the request.                                                                                                                                      |
| **Private key**                  | For **Single certificate**: the private key for the certificate.                                                                                                                                                   |
| **Keystore location**            | For **Keystore certificate**: the path to the keystore file. The keystore file must be mounted to the connector container on this path.                                                                            |
| **Keystore password**            | For **Keystore certificate**: the password of the keystore.                                                                                                                                                        |
| **Certificate alias**            | For **Keystore certificate**: the alias of the certificate in the keystore that is used to sign the SOAP message.                                                                                                  |
| **Certificate password**         | For **Keystore certificate**: the password of the certificate.                                                                                                                                                     |
| **Signature algorithm**          | (Optional) Fully qualified name of an alternative signature algorithm. If empty, the default of the underlying WSS4J library applies.                                                                              |
| **Digest algorithm**             | (Optional) Fully qualified name of an alternative digest algorithm. If empty, the default of the underlying WSS4J library applies.                                                                                 |
| **Timestamp timeout in seconds** | (Optional) If set, adds a timestamp to the SOAP header that is valid for the given number of seconds.                                                                                                              |
| **Signature parts**              | (Optional) Array of signature parts, each with a namespace and a local name, that defines which parts of the SOAP message are signed. If empty, the default signature parts of the underlying WSS4J library apply. |

### Use a reusable SOAP credential

Instead of configuring authentication on the task, you can select a reusable credential in the **SOAP credential** field. When you select a credential, the inline authentication fields are hidden and the credential is used. Learn more about [using credentials](/components/connectors/use-connectors/index.md#using-credentials).

A SOAP credential can hold a **WSS username token** or a **WSS signature** with a single certificate. The following options are only available inline:

- **Keystore certificate**: The keystore points at a file mounted into the connector runtime.
- **Signature parts**: A credential can't hold the list of signature parts, so the default signature parts of the underlying WSS4J library apply.

## SOAP message

### SOAP version

Select the desired version of the SOAP service.

### SOAPAction HTTP header

Enter the SOAPAction HTTP header that will be used in the request. Leave this value blank if the SOAPAction HTTP header
won't be used in your request. This field is only required by SOAP version 1.1.

### SOAP header

From the dropdown, select whether the **SOAP header** is required, and if so, in which format you wish to provide it.

### SOAP body

From the **SOAP body** dropdown, select whether you will provide the SOAP request body in a form of **Template**, or
**XML compatible JSON**.

#### Template

When **Template** is chosen, enter the **XML template** value, for example `<camunda:Param><camunda:ParamType>{{paramValue}}</camunda:ParamType></camunda:Param>`.

Enter the **XML template context** value, for example `={paramValue: 1234567890}`, and enter the **Namespaces** value, for example `={"camunda":"http://my.service.com/webservicesserver/"}`.

#### XML compatible JSON

When **XML compatible JSON** is chosen, enter the **JSON definition**, for example

```json
= {
  "camunda:Object01": {
    "camunda:Object02": myObjectValue
  }
}
```

Enter the **Namespaces** value, for example `={"camunda":"http://my.service.com/webservicesserver/"}`.

## Set the connection timeout

**Connection timeout in seconds** sets how long the connector waits to establish a connection with the SOAP service and to read its response. The default value is 20 seconds. To wait indefinitely, set this value to 0 or leave it empty.

## Change the maximum response size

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

## Output mapping

### Result variable

You can export a complete response from a SOAP call into a dedicated variable accessible anywhere in a process.
To do so, input a variable name in the **Result variable** field. Use a unique name to avoid
overwriting variables.

A typical response may look like as follows:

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

### Result expression

Additionally, you can choose to unpack the content of your `response` into multiple process variables using the **Result expression**, which is a [FEEL Context Expression](/components/modeler/feel/language-guide/feel-context-expressions.md).

Given SOAP service response that looks like as follows:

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

To extract the `MyResponseObjectField` value into its own variable, you can do:

```
= {
    MyResponseObjectResult: response.Envelope.Body.MyResponseObject.MyResponseObjectField
}
```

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

Consider a namespace is defined within your objects, and you want to send the following request:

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
