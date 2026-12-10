---
id: twilio-inbound
title: Twilio Webhook connector
sidebar_label: Twilio inbound
description: Start or continue a BPMN process when Twilio receives an event, such as an incoming SMS message.
---

import ConnectorTask from '../../../components/react-components/connector-task.md'

Use the Twilio Webhook connector to start a process instance, or continue a running one, when a [Twilio event](https://www.twilio.com/docs/usage/webhooks) occurs.

## About this connector

The **Twilio Webhook connector** is an inbound connector that receives events from Twilio through a webhook. It exposes a webhook URL that you register in your Twilio account, and it can start or continue a process when an event arrives. For example, use it to start a support process when a customer sends an SMS message to your Twilio phone number.

You can use the connector with a **Start Event**, **Message Start Event**, **Intermediate Catch Event**, **Boundary Event**, or **Receive Task**. To send messages from a process, use the [Twilio outbound connector](./twilio-outbound.md).

## Prerequisites

To use the **Twilio Webhook connector**, you need a Twilio account with a phone number that can receive messages. Twilio must be able to reach the URL of the connector runtime. To validate incoming requests with HMAC, you also need your [Twilio auth token](https://support.twilio.com/hc/en-us/articles/223136027-Auth-Tokens-and-How-to-Change-Them).

:::note
Use Camunda secrets to store your credentials securely. Refer to the [Camunda secrets documentation](/components/console/manage-clusters/manage-secrets.md) for more details.
:::

## Create a Twilio Webhook connector task

<ConnectorTask />

## Configuration

### Webhook configuration

| Property            | Type     | Required                                       | Description                                                                                                                                                             | Example |
| :------------------ | :------- | :--------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Webhook method      | Dropdown | Yes                                            | The HTTP method that triggers the webhook: **Any**, **Get**, or **Post**. The default is **Any**, which accepts every method.                                           |         |
| Webhook ID          | String   | Yes                                            | The ID of the webhook. It becomes part of the webhook URL. By default, the Modeler fills it with a random value. See [activate the connector](#activate-the-connector). |         |
| HMAC authentication | Dropdown | Yes                                            | Whether the connector verifies the HMAC signature of incoming requests: **Enabled** or **Disabled**. The default is **Disabled**.                                       |         |
| HMAC secret key     | String   | Yes, if **HMAC authentication** is **Enabled** | The shared secret key that the connector uses to verify the HMAC signature. Use your Twilio auth token and store it as a secret.                                        |         |

### Activation

| Property  | Type   | Required | Description                                                                                                                                                                                                                       | Example                                |
| :-------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------- |
| Condition | String | No       | A FEEL condition that defines when an event triggers the connector. Leave it empty to trigger the connector for every event. For details, see [activation conditions](/components/connectors/use-connectors/index.md#activation). | `=(request.body.SmsStatus="received")` |

For example, when Twilio triggers the webhook with the body `{"SmsStatus": "received", "Body": "Hello world"}`, the condition `=(request.body.SmsStatus="received")` triggers the connector only for received messages.

### Correlation

The **Correlation** section configures message correlation. It isn't available for the plain **Start Event** template, because plain start events are triggered by process instance creation and don't rely on message correlation.

| Property                  | Type     | Required | Description                                                                                                                                                                                                                                                                                                                | Example              |
| :------------------------ | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------- |
| Correlation required      | Dropdown | Yes      | Whether correlation is required: **Correlation not required** or **Correlation required**. Only shown for the **Message Start Event**, where it is needed for event-based sub-processes. The default is **Correlation not required**.                                                                                      |                      |
| Correlation key (process) | String   | Yes      | A FEEL expression that defines the correlation key of the subscription. It corresponds to the **Correlation key** of a regular message catch event. For the **Message Start Event**, it is required only if **Correlation required** is **Correlation required**.                                                          | `=myCorrelationKey`  |
| Correlation key (payload) | String   | Yes      | A FEEL expression that extracts the correlation key from the incoming message. For the **Message Start Event**, it is required only if **Correlation required** is **Correlation required**.                                                                                                                               | `=request.body.Body` |
| Message ID expression     | String   | No       | A FEEL expression that extracts the message ID from the incoming message. The message ID is a unique identifier that Zeebe uses for message correlation and deduplication. In most cases, you don't need to set it. For details, see [message correlation](/components/concepts/messages.md#message-correlation-overview). |                      |

For example, if your process defines the correlation key in the `myCorrelationKey` process variable, and you want to correlate by the `Body` property of a request body such as `{"Body": "Continue process", "SmsStatus": "received"}`, set the following values:

- **Correlation key (process)**: `=myCorrelationKey`
- **Correlation key (payload)**: `=request.body.Body`

For more information about correlation keys, see the [messages guide](/components/concepts/messages.md) and [correlation](/components/connectors/use-connectors/index.md#correlation).

## Activate the connector

When you deploy your diagram, the **Twilio Webhook connector** is activated and publicly available. The URL of the connector follows this pattern:

`http(s)://<base URL>/inbound/<webhook ID>`

- `<base URL>` is the URL of the connectors component deployment. In Camunda 8 SaaS, it typically contains your **region ID** and **cluster ID**, which you find in your client credentials on the **API** tab of your cluster.
- `<webhook ID>` is the **Webhook ID** you configured in the connector properties.

If you change the connector configuration, redeploy the BPMN diagram for the changes to take effect. If you use the **Intermediate Catch Event**, **Boundary Event**, or **Receive Task**, also start a process instance, because these elements wait for a message in a running process. A **Start Event** only needs the deployment.

When you select an element with the **Twilio Webhook connector** applied, a **Webhooks** tab appears in the properties panel. It shows the connector URL for every cluster where you deployed the diagram.

:::note
The **Webhooks** tab is only supported in Web Modeler as part of the Camunda 8 SaaS offering.
You can still use the Twilio Webhook connector in Desktop Modeler or with Camunda 8 Self-Managed.
In that case, Desktop Modeler doesn't display the connector deployments and URLs.
:::

## Configure Twilio

To set a webhook URL in Twilio for incoming SMS messages, follow these steps:

1. Log in to your Twilio account at [www.twilio.com/console](https://www.twilio.com/console).
2. Navigate to the **Phone Numbers** section in the left-hand side menu.
3. Select the phone number for which you want to set the webhook URL.
4. Scroll down to the **Messaging** section and locate the **A message comes in** field.
5. In the field next to **A message comes in**, enter the URL of the connector and select the HTTP method that matches your **Webhook method**.
6. Save your changes.

After you set the webhook URL, Twilio sends a `POST` or `GET` request to that URL whenever the phone number receives an SMS message.

## Output

The connector returns the incoming HTTP request. Use **Result variable** to store the request in a process variable, for example `myResultVariable`. Use **Result expression** to map specific fields into process variables with [FEEL](/components/modeler/feel/what-is-feel.md).

The request contains the following fields:

- `request.body`: The payload of the Twilio event.
- `request.headers`: The HTTP headers of the request.
- `request.params`: The query parameters of the request.

For example, when the webhook is triggered with the body `{"SmsStatus": "received", "Body": "Hello world"}`, the following **Result expression** extracts the status as the `mySmsStatus` process variable:

```feel
= {
  mySmsStatus: request.body.SmsStatus
}
```

## Troubleshooting

To learn about general error handling in Camunda, see [BPMN errors and failing jobs](/components/connectors/use-connectors/index.md#bpmn-errors).

## Further resources

- [Twilio webhooks](https://www.twilio.com/docs/usage/webhooks)
- [Twilio webhooks FAQ](https://www.twilio.com/docs/usage/webhooks/webhooks-faq)
- [Twilio webhooks security](https://www.twilio.com/docs/usage/webhooks/webhooks-security)
- [Twilio outbound connector](./twilio-outbound.md)
