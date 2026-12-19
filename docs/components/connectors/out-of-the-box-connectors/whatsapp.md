---
id: whatsapp
title: WhatsApp connector
sidebar_label: WhatsApp
description: Send messages with [WhatsApp Business](https://business.whatsapp.com/) from your BPMN process.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Send plain text messages and approved message templates with WhatsApp Business from your BPMN process.

## About this connector

The WhatsApp connector is an outbound connector that sends messages to a WhatsApp user through the [WhatsApp Business Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api/). Use it to notify customers or other recipients from a process, for example to confirm an order or announce a delivery.

The connector is built on top of the [REST connector](/components/connectors/protocol/rest.md), so the response is handled as [described for the REST connector](/components/connectors/protocol/rest.md#response).

:::note
Camunda doesn't support WhatsApp webhooks. The connector can only send messages and can't receive them.
:::

## Prerequisites

To use the WhatsApp connector, you need:

- An approved Meta WhatsApp application. Follow the [official guide](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started) to create one.
- A Meta access token. To learn how to obtain one, see the [Meta blog post on auth tokens](https://developers.facebook.com/blog/post/2022/12/05/auth-tokens/).
- The ID of a phone number registered in your WhatsApp application. You can find it in the Meta developer portal.
- For message templates, an approved WhatsApp message template. See the [Meta message template guidelines](https://developers.facebook.com/docs/whatsapp/message-templates/guidelines/).

:::note
Use secrets to avoid exposing your WhatsApp access token as plain text. Refer to [manage secrets](/components/saas/clusters/manage-secrets.md) to learn more.
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

Choose a reusable **Authentication credential**, or enter an **Access token** in the task.

| Property                  | Type          | Required                                             | Description                                                                                                                                                                                                     |
| :------------------------ | :------------ | :--------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authentication credential | Configuration | No                                                   | A reusable WhatsApp credential. If you select a credential, you don't need to enter an **Access token** in the task. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |
| Access token              | String        | Yes, if no **Authentication credential** is selected | A temporary or permanent WhatsApp application access token. Use a secret.                                                                                                                                       |

### Payload

| Property               | Type     | Required | Description                                                                                                                                                                          |
| :--------------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sender phone number ID | String   | Yes      | The ID of a phone number registered in your WhatsApp application. Find it in the Meta developer portal.                                                                              |
| Recipient phone number | String   | Yes      | The phone number that receives the message.                                                                                                                                          |
| Message type           | Dropdown | Yes      | The type of message to send: [Plain text](#send-a-plain-text-message) or [Message template](#send-a-message-template). The other inputs depend on it. The default is **Plain text**. |

## Operations

### Send a plain text message

Sends an arbitrary text message to the recipient.

#### Input parameters

| Property     | Type | Required | Description                                      |
| :----------- | :--- | :------- | :----------------------------------------------- |
| Message text | Text | Yes      | The plain text message to send to the recipient. |

#### Output

The connector returns the response of the WhatsApp Business Cloud API in `response.body`. To learn more about the response, see the [Meta message API reference](https://developers.facebook.com/docs/whatsapp/cloud-api/reference/messages).

### Send a message template

Sends an approved WhatsApp message template to the recipient.

#### Input parameters

| Property               | Type   | Required | Description                                                                                                                             | Example                                          |
| :--------------------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------- |
| Template name          | String | Yes      | The name of an approved WhatsApp message template.                                                                                      | `my_delivery_scheduled_template`                 |
| Template language code | String | Yes      | The language code of the template.                                                                                                      | `en_US`                                          |
| Header variables       | Text   | No       | A FEEL expression that returns a list of values for the template header. Set it only if the header has variables. The default is `=[]`. | `=[{"type": "text", "text": "My header param"}]` |
| Body variables         | Text   | No       | A FEEL expression that returns a list of values for the template body. Set it only if the body has variables. The default is `=[]`.     | `=[{"type": "text", "text": "My body param"}]`   |

For more information and examples, see the [official Meta guide](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-message-templates/).

#### Output

The connector returns the response of the WhatsApp Business Cloud API in `response.body`. To learn more about the response, see the [Meta message API reference](https://developers.facebook.com/docs/whatsapp/cloud-api/reference/messages).

<ErrorHandling />
