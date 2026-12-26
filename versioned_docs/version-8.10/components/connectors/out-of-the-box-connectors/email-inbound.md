---
id: email-inbound
title: Email connector
sidebar_label: Email inbound
description: Connect your BPMN service to email using IMAP, and trigger process instances from incoming emails.
---

import InboundConnectorBasics from '../../../components/react-components/\_connector-inbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the Email inbound connector to receive emails through IMAP and start or continue a process when an email arrives.

## About this connector

The **Email inbound connector** polls a folder on your IMAP server and correlates each email it finds to a process. You can use it with the following elements:

- Message start event: Starts a new process instance for each incoming email.
- Intermediate message catch event
- Boundary event
- Receive task

To send, read, search, move, or delete emails from a process, use the [Email outbound connector](./email-outbound.md).

## Prerequisites

To use the **Email inbound connector**, you must have an IMAP server available to connect to.

:::note
Use secrets to avoid exposing your sensitive data as plain text.
See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<InboundConnectorBasics />

## Configuration

### Authentication

Select a reusable email account credential, or enter the authentication details on the element. The connector authenticates to the mail server with an email address and password (simple authentication).

| Property                 | Type          | Required    | Description                                                                                                                                                                                                                                                                                                                        | Example                  |
| :----------------------- | :------------ | :---------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------- |
| Email account credential | Configuration | No          | A reusable **Email Account (Inbound)** credential. Available from Camunda 8.10. When you select a credential, the authentication and **IMAP details** properties are hidden. Leave it empty to configure the connection on the element. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |                          |
| Authentication           | Dropdown      | Conditional | The authentication strategy. The only option is **Simple**. Required if you don't select an **Email account credential**.                                                                                                                                                                                                          |                          |
| Username                 | String        | Conditional | Your full email address or the username provided by your email service. Required if you don't select an **Email account credential**.                                                                                                                                                                                              | `user@example.com`       |
| Email password           | String        | Conditional | The password for your email account. Required if you don't select an **Email account credential**. Keep your password secure and do not share it with others.                                                                                                                                                                      | `{{secrets.EMAIL_PASS}}` |

### IMAP details

Configure the connection to your IMAP server in the **Imap Details** section. These properties are hidden if you select an **Email account credential**.

| Property            | Type     | Required    | Description                                                                                                                                                      | Example            |
| :------------------ | :------- | :---------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------- |
| IMAP Host           | String   | Conditional | The address of the IMAP server used to retrieve your emails. Required if you don't select an **Email account credential**.                                       | `imap.example.com` |
| IMAP Port           | String   | Conditional | The port for connecting to the IMAP server. The default is `993`. Common ports are 993 for secure connections using SSL/TLS, or 143 for non-secure connections.  | `993`              |
| Encryption protocol | Dropdown | Conditional | The encryption protocol for email security: **TLS**, **SSL**, or **None**. The default is **TLS**. Required if you don't select an **Email account credential**. |                    |

### Listener information

The connector creates a process instance or correlates a message each time it receives a new email. Define in the **Listener information** section which folder to monitor and how to handle processed emails.

| Property              | Type     | Required | Description                                                                                                                                                                                                                                     | Example         |
| :-------------------- | :------- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------- |
| Folder to listen      | String   | No       | The folder the connector monitors. If you leave it empty, the connector monitors `INBOX`. For subfolders, use a `.` or `/` separated path.                                                                                                      | `inside/folder` |
| Polling wait time     | String   | Yes      | The interval between polling operations, as an ISO 8601 duration. The default is `PT20S`. See [timer events](/components/modeler/bpmn/timer-events/timer-events.md#time-duration) for more information on time duration and the correct format. | `PT20S`         |
| Polling configuration | Dropdown | Yes      | Which emails the connector polls: **Poll unseen emails** (the default) polls only emails not marked as read. **Poll all emails** polls every email in the folder.                                                                               |                 |

#### Polling configuration

The available handling strategies depend on the **Polling configuration**.

| Property                 | Type     | Required                                                                     | Description                                                                                                                                                                                                                                                                                                                             | Example        |
| :----------------------- | :------- | :--------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------- |
| Handling strategy        | Dropdown | Yes                                                                          | What happens to an email after the connector processes it. For **Poll unseen emails**: **Mark as read after processing** (the default), **Delete after processing**, or **Move to another folder after processing**. For **Poll all emails**: **Delete after processing** (the default) or **Move to another folder after processing**. |                |
| Choose the target folder | String   | Yes, if **Handling strategy** is **Move to another folder after processing** | The destination folder for processed emails. To specify a new folder or a nested hierarchy, use a `.` or `/` separated path. The connector creates non-existent folders in the path automatically.                                                                                                                                      | `Archive/test` |

:::warning
**Poll all emails** with **Delete after processing** permanently deletes each email after the connector processes it.
:::

### Activation and correlation

| Property                        | Type     | Required                                                       | Description                                                                                                                                                                                                                                                          | Example                      |
| :------------------------------ | :------- | :------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------- |
| Activation condition            | String   | No                                                             | A FEEL expression evaluated against the email. The connector only triggers when it evaluates to `true`. Leave it empty to trigger for every email. Learn more about the [activation condition](/components/connectors/use-connectors/index.md#activation-condition). | `=(subject = "Urgent Test")` |
| Consume unmatched events        | Boolean  | No                                                             | Whether to consume emails that do not match the activation condition. It is selected by default. Learn more about [consuming unmatched events](/components/connectors/use-connectors/inbound.md#consume-unmatched-events).                                           |                              |
| Subprocess correlation required | Dropdown | Yes, for message start events                                  | Whether correlation is required: **Correlation not required** or **Correlation required**. Select **Correlation required** for message start events in an event-based sub-process. The default is **Correlation not required**.                                      |                              |
| Correlation key (process)       | String   | Yes. For message start events, only if correlation is required | A FEEL expression that defines the correlation key for the subscription. Learn more about the [correlation key (process)](/components/connectors/use-connectors/index.md#correlation-key-process).                                                                   | `=orderId`                   |
| Correlation key (payload)       | String   | Yes. For message start events, only if correlation is required | A FEEL expression that extracts the correlation key from the incoming email. Learn more about the [correlation key (payload)](/components/connectors/use-connectors/index.md#correlation-key-payload).                                                               | `=subject`                   |
| Message ID expression           | String   | No                                                             | A FEEL expression that extracts a unique identifier from the incoming email. Learn more about the [message ID expression](/components/connectors/use-connectors/index.md#message-id-expression).                                                                     | `=messageId`                 |
| Message TTL                     | String   | No                                                             | The time-to-live of the correlated message in the broker, as an ISO 8601 duration. Learn more about [message buffering](/components/concepts/messages.md#message-buffering).                                                                                         | `PT1H`                       |
| Message name                    | String   | No                                                             | The name of the message. By default, the connector generates a random UUID. Use a unique message name for each connector element in the diagram. Learn more about [message subscriptions](/components/concepts/messages.md#message-subscriptions).                   |                              |

The **Subprocess correlation required** property is available only on the message start event.

### Deduplication

| Property         | Type    | Required                       | Description                                                                                                                                                                                                                                                                       | Example |
| :--------------- | :------ | :----------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Manual mode      | Boolean | No                             | Customize the deduplication ID instead of using automatic deduplication. By default, similar connectors receive the same deduplication ID. Learn more about [inbound connector deduplication](/components/connectors/advanced-topics/deduplication.md). It is cleared by default. |         |
| Deduplication ID | String  | Yes, if **Manual mode** is set | The custom deduplication ID. It can only contain alphanumeric characters, dashes, and underscores.                                                                                                                                                                                |         |

## Output

The connector returns a JSON object containing detailed information about the email:

- `messageId`: The unique identifier of the email message.
- `fromAddress`: The email address of the sender.
- `headers`: A list of the email headers.
- `subject`: The subject line of the email.
- `size`: The size of the email in bytes.
- `plainTextBody`: The plain text version of the email content.
- `htmlBody`: The HTML version of the email content, if it exists.
- `attachments`: A list of document references.
- `receivedDateTime`: The date and time the email was received.

:::note
As of the 8.8 release, angle brackets (`<` and `>`) are no longer removed from the `messageId`.
:::

### Example response

The following example JSON response shows the data structure produced when an email triggers the creation of a process
instance:

```json
{
  "messageId": "messageId",
  "fromAddress": "example@camunda.com",
  "subject": "Urgent Test",
  "size": 65646,
  "plainTextBody": "Hey how are you?\r\n",
  "htmlBody": "<html>Hello</html>",
  "headers": [
    {
      "key": "header1",
      "value": "example"
    },
    {
      "key": "header2",
      "value": "test"
    }
  ],
  "attachments": [
    {
      "storeId": "in-memory",
      "documentId": "20f1fd6a-d8ea-403b-813c-e281c1193495",
      "metadata": {
        "contentType": "image/webp; name=305a4816-b3df-4724-acd3-010478a54add.webp",
        "size": 311032,
        "fileName": "305a4816-b3df-4724-acd3-010478a54add.webp"
      },
      "documentType": "camunda"
    }
  ],
  "receivedDateTime": "2024-08-19T06:54:28Z"
}
```

This response includes essential email details such as the `messageId`, sender address, subject, size, and the content
of the email both in plain text and HTML format. Use this information in your process, for example to prioritize tasks, analyze content, or send automated responses.

To store the entire email in a process variable, set the **Result variable**, for example `email`. To map individual fields into process variables, set the **Result expression**:

```feel
= {
  "emailSubject": response.subject,
  "sender": response.fromAddress,
  "receivedAt": response.receivedDateTime
}
```

<ErrorHandling />
