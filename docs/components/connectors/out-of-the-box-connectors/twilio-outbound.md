---
id: twilio-outbound
title: Twilio connector
sidebar_label: Twilio outbound
description: Send SMS and WhatsApp messages, and get or list messages, with Twilio from your BPMN process.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the Twilio outbound connector to send SMS and WhatsApp messages, and to get or list messages, with [Twilio](https://www.twilio.com/) from your BPMN process.

## About this connector

The **Twilio connector** calls the [Twilio Programmable Messaging API](https://www.twilio.com/docs/messaging/api) from a service task. You select an operation, for example **Send a SMS**, and the connector sends the request to Twilio and returns the response. For example, use it to notify a customer by SMS when an order ships, or to check the delivery status of a message you sent earlier.

The connector is built on the [REST connector](/components/connectors/protocol/rest.md). To start or continue a process when Twilio receives a message, use the [Twilio Webhook connector](./twilio-inbound.md).

## Prerequisites

To use the **Twilio connector**, create a Twilio account and get either an account SID and auth token, or an API key and secret, from the [Twilio Console](https://www.twilio.com/console). To send messages, you also need a Twilio phone number, or a Twilio WhatsApp sender, to use as the sender.

:::note
Use secrets to avoid exposing your Twilio credentials as plain text.
For more information, see [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

Twilio supports two authentication methods: an account SID with an auth token, or an API key with an API secret. For more information, see the [Twilio documentation on security](https://www.twilio.com/docs/usage/security).

In Camunda 8.11 and later, you can select a reusable credential in the **Authentication credential** field instead of entering the authentication details on each element. When you select a credential, the other authentication properties are hidden and not required. A Twilio credential can hold an account SID and auth token, or an API key and secret. For more information, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials) and [credentials](/components/hub/organization/credentials/index.md).

| Property                  | Type          | Required                                                                                                           | Description                                                                                  | Example |
| :------------------------ | :------------ | :----------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------- | :------ |
| Authentication credential | Configuration | No                                                                                                                 | A reusable Twilio credential. Leave it empty to configure the authentication on the element. |         |
| Authentication type       | Dropdown      | Yes, if no **Authentication credential** is selected                                                               | The authentication method: **Account SID and Auth token** or **API key and secret**.         |         |
| Account SID               | String        | Yes, if no **Authentication credential** is selected                                                               | Your Twilio account SID. It's required for both authentication types.                        |         |
| Authentication token      | String        | Yes, if no **Authentication credential** is selected and **Authentication type** is **Account SID and Auth token** | Your Twilio auth token. Use a secret to store this value securely.                           |         |
| API key                   | String        | Yes, if no **Authentication credential** is selected and **Authentication type** is **API key and secret**         | Your Twilio API key.                                                                         |         |
| API secret                | String        | Yes, if no **Authentication credential** is selected and **Authentication type** is **API key and secret**         | Your Twilio API secret. Use a secret to store this value securely.                           |         |

### Connection

| Property           | Type   | Required | Description                                                                                                                                                      | Example |
| :----------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Connection timeout | String | No       | The time in seconds to wait to establish a connection, or `0` for an infinite timeout. It accepts a number of seconds or a FEEL expression. The default is `20`. |         |

## Operations

Select an **Operation type**. The input properties depend on the operation you select. The connector supports the operations **Send a SMS**, **Send a WhatsApp message**, **Get message**, and **List messages**.

The connector returns the Twilio API response. The **Result expression** can access it as `response`, which has the same structure as the [REST connector response](/components/connectors/protocol/rest.md#response). Use `response.body` to access the content that Twilio returns.

### Send an SMS message

Send an SMS message from your Twilio phone number. Select **Send a SMS** as the **Operation type**. Twilio API: [Create a Message resource](https://www.twilio.com/docs/messaging/api/message-resource#create-a-message-resource).

#### Input parameters

| Property     | Type   | Required | Description                                                       | Example |
| :----------- | :----- | :------- | :---------------------------------------------------------------- | :------ |
| Message text | Text   | Yes      | The content of the message to send.                               |         |
| From number  | String | Yes      | The originating Twilio phone number used for sending the message. |         |
| To number    | String | Yes      | The phone number of the recipient.                                |         |

#### Output

The connector returns the Twilio API response. The `body` contains the created message resource. For example, the response can look like this:

```json
{
  "status": 201,
  "headers": {
    "content-type": "application/json"
  },
  "body": {
    "sid": "SM1234567890",
    "date_created": "2023-04-18T15:30:00Z",
    "date_updated": "2023-04-18T15:30:00Z",
    "date_sent": null,
    "account_sid": "AC1234567890",
    "from": "+1234567890",
    "to": "+0987654321",
    "body": "Hello, World!",
    "status": "queued",
    "num_segments": "1",
    "direction": "outbound-api",
    "api_version": "2010-04-01",
    "price": null,
    "price_unit": "USD",
    "error_code": null,
    "error_message": null,
    "uri": "/2010-04-01/Accounts/AC1234567890/Messages/SM1234567890.json",
    "subresource_uris": {
      "media": "/2010-04-01/Accounts/AC1234567890/Messages/SM1234567890/Media.json"
    }
  }
}
```

The `sid` attribute uniquely identifies the message. To store it and other attributes in process variables, use a **Result expression**, for example:

```feel
= {
  sid: response.body.sid,
  status: response.body.status,
  from: response.body.from,
  to: response.body.to
}
```

### Send a WhatsApp message

Send a WhatsApp message from your Twilio WhatsApp sender. Select **Send a WhatsApp message** as the **Operation type**. Twilio API: [Send a WhatsApp message](https://www.twilio.com/docs/whatsapp/api).

#### Input parameters

| Property                     | Type     | Required                                                   | Description                                                                                                                                            | Example                         |
| :--------------------------- | :------- | :--------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------ |
| WhatsApp message type        | Dropdown | Yes                                                        | The type of message: **Free form message** or **Template message**.                                                                                    |                                 |
| WhatsApp message text        | Text     | Yes, if **WhatsApp message type** is **Free form message** | The content of the WhatsApp message to send.                                                                                                           |                                 |
| WhatsApp template ID         | String   | Yes, if **WhatsApp message type** is **Template message**  | The ID of the Twilio content template. The connector sends it to Twilio as `ContentSid`.                                                               |                                 |
| WhatsApp template parameters | Text     | Yes, if **WhatsApp message type** is **Template message**  | The values to substitute in the template, as a FEEL context with numbered keys. Make sure all keys and values are strings or are converted to strings. | `{"1": "Test", "2": "Message"}` |
| From WhatsApp number         | String   | Yes                                                        | The originating Twilio WhatsApp phone number used for sending the message.                                                                             | `whatsapp:+1234567890`          |
| To WhatsApp number           | String   | Yes                                                        | The WhatsApp phone number of the recipient.                                                                                                            | `whatsapp:+1234567890`          |

#### Output

The connector returns the Twilio API response. The `body` contains the created message resource, with the same structure as in [Send an SMS message](#send-an-sms-message). Use `response.body.sid` to get the message SID.

### Get a message

Get the details of a message that you sent from your Twilio account. Select **Get message** as the **Operation type**. Twilio API: [Fetch a Message resource](https://www.twilio.com/docs/messaging/api/message-resource#fetch-a-message-resource).

#### Input parameters

| Property    | Type   | Required | Description                                        | Example |
| :---------- | :----- | :------- | :------------------------------------------------- | :------ |
| Message SID | String | Yes      | The unique identifier (SID) of the message to get. |         |

#### Output

The connector returns the Twilio API response. The `body` contains the message resource, with the same structure as in [Send an SMS message](#send-an-sms-message). For example, use `response.body.status` to check the delivery status.

### List messages

List the messages sent from or to your Twilio account, optionally filtered. Select **List messages** as the **Operation type**. Twilio API: [Read multiple Message resources](https://www.twilio.com/docs/messaging/api/message-resource#read-multiple-message-resources).

#### Input parameters

All input parameters are optional filters. Enter dates and times in ISO 8601 format, for example `2023-04-19T08:30:00Z`.

| Property                     | Type   | Required | Description                                                                                    | Example                |
| :--------------------------- | :----- | :------- | :--------------------------------------------------------------------------------------------- | :--------------------- |
| Date sent                    | String | No       | The date and time the message was sent.                                                        | `2023-04-19T08:30:00Z` |
| Date before message was sent | String | No       | The date and time before which messages were sent. Twilio returns messages sent before it.     | `2023-04-19T08:30:00Z` |
| Date after message was sent  | String | No       | The date and time after which messages were sent. Twilio returns messages sent on or after it. | `2023-04-19T08:30:00Z` |
| From                         | String | No       | The phone number or client identifier of the message sender.                                   |                        |
| To                           | String | No       | The phone number or client identifier of the message recipient.                                |                        |
| Page size                    | String | No       | The maximum number of messages to retrieve per page. The value must be between 1 and 1000.     |                        |

#### Output

The connector returns the Twilio API response. The `body` contains the matching messages in a `messages` array. To keep only the SID and status of each message, use a **Result expression** such as:

```feel
= {
  messages: for message in response.body.messages return {
    sid: message.sid,
    status: message.status
  }
}
```

## Handle delivery failures

Messages can be delayed or fail to deliver, for example because of an invalid phone number or a network issue. To handle this reliably, model retries and error scenarios in your process. For example, use an intermediate timer event to retry after some time, or an error boundary event to catch and handle errors. Limit the number of retries to avoid performance issues.

For more information, see [BPMN errors and failing jobs](/components/connectors/use-connectors/index.md#bpmn-errors).

<ErrorHandling />

### Twilio request fails

If the connector task fails, check the following:

- Your Twilio credentials are correct.
- Your Twilio account is set up and has a valid phone number or WhatsApp sender.
- The properties of the operation are set correctly.
- The logs of the connector runtime contain error messages with details.

If the problem persists, contact [Camunda support](https://camunda.com/services/support/).

## Further resources

- [Twilio documentation](https://www.twilio.com/docs)
- [Twilio Programmable Messaging API](https://www.twilio.com/docs/messaging/api)
- [Twilio Webhook connector](./twilio-inbound.md)
