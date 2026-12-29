---
id: email-outbound
title: Email connector
sidebar_label: Email outbound
description: Connect your BPMN service to email using SMTP, POP3, or IMAP, and send, receive, or manage emails.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the Email outbound connector to send emails with SMTP, and to read, search, move, and delete emails with POP3 or IMAP.

## About this connector

The **Email outbound connector** allows your BPMN service to send and receive emails via an email server. It supports multiple email protocols: SMTP for sending emails, and POP3 and IMAP for receiving and managing emails. Select the protocol in the **Email Protocol** property, then select the action for that protocol.

| Protocol | Operations                                                       |
| :------- | :--------------------------------------------------------------- |
| SMTP     | Send email                                                       |
| POP3     | List emails, read email, delete email, search emails             |
| IMAP     | List emails, read email, delete email, search emails, move email |

To consume emails as a start, intermediate, or boundary event, or as a receive task, use the [Email inbound connector](./email-inbound.md).

## Prerequisites

To use the **Email connector**, you must have an SMTP, POP3, or IMAP server available to connect to.

:::note
Use secrets to avoid exposing your sensitive data as plain text.
See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

Select a reusable email account credential, or choose an authentication type and enter the authentication details on the element.

| Property                 | Type          | Required    | Description                                                                                                                                                                                                                                                                                                                                                          | Example                  |
| :----------------------- | :------------ | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------- |
| Email account credential | Configuration | No          | A reusable **Email Account (Outbound)** credential. Available from Camunda 8.10. When you select a credential, the authentication properties and the server connection properties of each protocol are hidden. Leave it empty to configure the connection on the element. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |                          |
| Authentication           | Dropdown      | Conditional | The authentication strategy: **Simple** or **None**. The default is **Simple**. **None** is only supported for SMTP servers that do not require authentication. Required if you don't select an **Email account credential**.                                                                                                                                        |                          |
| Username                 | String        | Conditional | Your full email address or the username provided by your email service. Required if **Authentication** is **Simple**.                                                                                                                                                                                                                                                | `user@example.com`       |
| Email password           | String        | Conditional | The password for your email account. Required if **Authentication** is **Simple**. Keep your password secure and do not share it with others.                                                                                                                                                                                                                        | `{{secrets.EMAIL_PASS}}` |

### Email protocol

Select the protocol in the **Email Protocol** property. The server connection properties depend on the protocol. They are hidden if you select an **Email account credential**.

| Property       | Type     | Required | Description                                                                    | Example |
| :------------- | :------- | :------- | :----------------------------------------------------------------------------- | :------ |
| Email Protocol | Dropdown | Yes      | The protocol to use: **IMAP**, **POP3**, or **SMTP**. The default is **SMTP**. |         |

#### POP3

The Post Office Protocol version 3 (POP3) is an Internet standard protocol used by local email clients to retrieve
emails from a remote server over a TCP/IP connection. POP3 allows users to download messages from their email server to
their local computer, where they can be read, managed, or archived even without an internet connection. It operates on a
simple download-and-delete model, meaning emails are typically removed from the server once they are retrieved.

| Property               | Type     | Required    | Description                                                                                                                                                        | Example           |
| :--------------------- | :------- | :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------- |
| POP3 Host              | String   | Conditional | The address of the POP3 server. Required if you don't select an **Email account credential**.                                                                      | `pop.example.com` |
| POP3 Port              | Number   | Conditional | The port for connecting to the POP3 server. The default is `995`. The standard port is 995 for secure connections with SSL/TLS, or 110 for non-secure connections. | `995`             |
| Cryptographic protocol | Dropdown | Conditional | How the connection to the server is secured: **TLS**, **SSL**, or **None**. The default is **TLS**.                                                                |                   |

#### SMTP

Simple Mail Transfer Protocol (SMTP) is the standard communication protocol for sending emails across the Internet. It
facilitates mail transfer from a client's email application to the outgoing mail server and between servers for relaying
email messages to their final destination. SMTP operates on a push model, where the sending server pushes the message to
the receiving server for delivery to the appropriate mailbox.

| Property               | Type     | Required    | Description                                                                                                                                                                                       | Example            |
| :--------------------- | :------- | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------- |
| SMTP Host              | String   | Conditional | The address of the SMTP server used for sending emails. Required if you don't select an **Email account credential**.                                                                             | `smtp.example.com` |
| SMTP Port              | Number   | Conditional | The port for connecting to the SMTP server. The default is `587`. Typically, port 587 is used for secure connections with STARTTLS, port 465 for SSL/TLS, and port 25 for non-secure connections. | `587`              |
| Cryptographic protocol | Dropdown | Conditional | How the connection to the server is secured: **TLS**, **SSL**, or **None**. The default is **TLS**.                                                                                               |                    |

#### IMAP

The Internet Message Access Protocol (IMAP) is a protocol used by email clients to access messages stored on a mail
server, allowing users to view and manage their emails from multiple devices. Unlike POP3, IMAP supports both online and
offline modes, synchronizes email across devices, and allows manipulation of mailboxes (create, delete, and rename) as
well as messages (read, delete, or flag) directly on the server.

| Property            | Type     | Required    | Description                                                                                                                                                     | Example            |
| :------------------ | :------- | :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------- |
| IMAP Host           | String   | Conditional | The address of the IMAP server used to retrieve your emails. Required if you don't select an **Email account credential**.                                      | `imap.example.com` |
| IMAP Port           | Number   | Conditional | The port for connecting to the IMAP server. The default is `993`. Common ports are 993 for secure connections using SSL/TLS, or 143 for non-secure connections. | `993`              |
| Encryption protocol | Dropdown | Conditional | How the connection to the server is secured: **TLS**, **SSL**, or **None**. The default is **TLS**.                                                             |                    |

### Job timeout

| Property    | Type   | Required | Description                                                                                                                            | Example |
| :---------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Job timeout | String | No       | An ISO 8601 duration after which Zeebe considers the job timed out if it is not completed yet. Leave empty to use the default timeout. | `PT5M`  |

## Operations

Select the protocol in the **Email Protocol** property, then select the action in the **IMAP action**, **POP3 action**, or **SMTP action** property.

| Property    | Type     | Required                               | Description                                                                                                                                          | Example |
| :---------- | :------- | :------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| IMAP action | Dropdown | Yes, if **Email Protocol** is **IMAP** | The operation to run: **Delete an email**, **List emails**, **Move email**, **Read an email**, or **Search emails**. The default is **List emails**. |         |
| POP3 action | Dropdown | Yes, if **Email Protocol** is **POP3** | The operation to run: **Delete Email**, **List Emails**, **Read Email**, or **Search emails**. The default is **List Emails**.                       |         |
| SMTP action | Dropdown | Yes, if **Email Protocol** is **SMTP** | The operation to run: **Send Email**. It is the only SMTP operation.                                                                                 |         |

:::note
As of the 8.8 release, angle brackets (`<` and `>`) are no longer removed from the `messageId`.
:::

### Send email (SMTP)

Sends an email from the connected email account.

#### Input parameters

| Property           | Type     | Required                                                     | Description                                                                                                                                                                                                  | Example                         |
| :----------------- | :------- | :----------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------ |
| From               | String   | Yes                                                          | The sender's email address or addresses. Use a single email address, a comma-separated list of addresses, or a Friendly Enough Expression Language (FEEL) expression that returns a list of email addresses. | `=["example@camunda.com"]`      |
| To                 | String   | Yes                                                          | The email recipients. Use a single email address, a comma-separated list, or a FEEL expression, as in **From**.                                                                                              | `=["example@camunda.com"]`      |
| Cc                 | String   | No                                                           | The addresses to include in the **Carbon Copy (CC)** field. The format is the same as for **From** and **To**.                                                                                               |                                 |
| Bcc                | String   | No                                                           | The addresses to include in the **Blind Carbon Copy (BCC)** field. The format is the same as for **Cc**. BCC recipients are not visible to other recipients.                                                 |                                 |
| Headers            | String   | No                                                           | A FEEL expression containing the headers to add to the email.                                                                                                                                                | `={ "customHeaders": "value" }` |
| Subject            | String   | Yes                                                          | The email subject line.                                                                                                                                                                                      |                                 |
| ContentType        | Dropdown | Yes                                                          | The format of the email body: **PLAIN** sends plain text only, **HTML** sends HTML only, and **HTML & Plaintext** sends both as a multipart message. The default is **PLAIN**.                               |                                 |
| Email Text Content | Text     | Yes, if **ContentType** is **PLAIN** or **HTML & Plaintext** | The text content of the email. Provide it only if **ContentType** is **PLAIN** or **HTML & Plaintext**.                                                                                                      |                                 |
| Email Html Content | Text     | Yes, if **ContentType** is **HTML** or **HTML & Plaintext**  | The HTML content of the email. Provide it only if **ContentType** is **HTML** or **HTML & Plaintext**.                                                                                                       |                                 |

To learn more about FEEL expressions, see [what is FEEL?](/components/modeler/feel/what-is-feel.md).

##### Attachments

The outbound email connector supports sending documents as attachments. Each attachment uses a [document source](/components/document-handling/send-document-to-external-system.md#document-sources): a **Camunda document** reference, **inline content** built from process data, or an **external document** URL. See additional details and limitations in [document handling](/components/document-handling/getting-started.md).

| Property            | Type     | Required                                                  | Description                                                                                                                 | Example                   |
| :------------------ | :------- | :-------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------- | :------------------------ |
| Number of documents | Dropdown | Yes                                                       | How many documents to attach: **None**, **Single document**, or **Multiple documents**. The default is **None**.            |                           |
| Document source     | Dropdown | Yes, if **Number of documents** is **Single document**    | The source of the document: **Camunda Document**, **Inline Content**, or **From URL**. The default is **Camunda Document**. |                           |
| Camunda document    | String   | Yes, if **Document source** is **Camunda Document**       | A reference to a document in the Camunda document store.                                                                    | `=document1`              |
| Content             | String   | Yes, if **Document source** is **Inline Content**         | The content of the document.                                                                                                |                           |
| File name           | String   | Yes, if **Document source** is **Inline Content**         | The file name of the inline document.                                                                                       |                           |
| Content type        | String   | Yes, if **Document source** is **Inline Content**         | The content type of the inline document.                                                                                    |                           |
| URL                 | String   | Yes, if **Document source** is **From URL**               | The URL of the external document.                                                                                           |                           |
| File name           | String   | Yes, if **Document source** is **From URL**               | The file name of the external document.                                                                                     |                           |
| Documents           | String   | Yes, if **Number of documents** is **Multiple documents** | A FEEL expression that returns an array of documents.                                                                       | `=[document1, document2]` |

#### Output

The connector returns the following JSON object after it sends the email:

- `subject`: Echoes back the subject of the sent email.
- `sent`: A boolean value indicating the success status of the email being sent (`true` for success, `false` for failure).
- `messageId`: A unique identifier for the email message.

```json
{
  "subject": "Example Subject",
  "sent": true,
  "messageId": "<messageId>"
}
```

In this response:

- `sent: true` confirms that the email with the specified subject "Example Subject" was successfully sent.
- `sent: false` indicates the email failed to send.

### List emails (POP3)

Fetches a list of emails from the `INBOX` folder, with customizable sorting and limitation options.

#### Input parameters

| Property                            | Type     | Required | Description                                                                                                                                                                                  | Example |
| :---------------------------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Maximum number of emails to be read | Number   | Yes      | The maximum number of emails to retrieve. This limits the number of emails fetched to avoid performance issues with large mailboxes. The default is `100`.                                   | `100`   |
| Sort emails by                      | Dropdown | Yes      | The field to sort the emails by: **Sent Date** (the default), which sorts by the date and time the emails were sent, or **Size**, which sorts by the size of the email.                      |         |
| Sort order                          | Dropdown | Yes      | The sort order: **ASC** (the default) lists from the oldest or smallest value to the most recent or largest. **DESC** lists from the most recent or largest value to the oldest or smallest. |         |

Emails are sorted first, by the sorting field and order. The list is then limited to the number of emails defined by **Maximum number of emails to be read**. For example, if you sort by **Sent Date** in **DESC** order with a limit of `1`, the task returns the most recently sent email.

#### Output

The connector returns a list of emails in JSON format. Each email object contains the following information:

- `messageId`: A unique identifier for the email message.
- `fromAddress`: The email address of the sender.
- `subject`: The subject line of the email.
- `size`: The size of the email in bytes.

```json
[
  {
    "messageId": "RandomId",
    "fromAddress": "msa@communication.microsoft.com",
    "subject": "Example",
    "size": 99865
  },
  {
    "messageId": "RandomId2",
    "fromAddress": "example@camunda.com",
    "subject": "Example",
    "size": 48547
  }
]
```

### Read email (POP3)

Retrieves the contents of an email, using the unique `messageId` of the email message.

:::danger
Reading an email using the POP3 protocol deletes the email.
:::

#### Input parameters

| Property   | Type   | Required | Description                                                                               | Example |
| :--------- | :----- | :------- | :---------------------------------------------------------------------------------------- | :------ |
| Message ID | String | Yes      | The identifier of the email message to read, typically returned by a previous email task. |         |

<span id="response-structure-1"></span>

#### Output

The connector returns a JSON object containing detailed information about the email:

- `messageId`: The unique identifier of the email message.
- `fromAddress`: The email address of the sender.
- `headers`: A list of the email headers.
- `subject`: The subject line of the email.
- `size`: The size of the email in bytes.
- `plainTextBody`: The plain text version of the email content.
- `htmlBody`: The HTML version of the email content, if it exists.
- `attachments`: A list of all the email attachments, provided as document references.
- `receivedDateTime`: The date and time the email was received.

The connector stores attachments in the Camunda document store. See [document handling](/components/document-handling/getting-started.md) for details and limitations.

```json
{
  "messageId": "MessageId",
  "fromAddress": "example@camunda.com",
  "subject": "Example Subject",
  "size": 99865,
  "plainTextBody": "Any text content",
  "htmlBody": "<html>Any Html Content</html>",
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

### Delete email (POP3)

Deletes an email from the server, using the `messageId` assigned to the email message.

#### Input parameters

| Property   | Type   | Required | Description                                                                                 | Example |
| :--------- | :----- | :------- | :------------------------------------------------------------------------------------------ | :------ |
| Message ID | String | Yes      | The identifier of the email message to delete, typically returned by a previous email task. |         |

#### Output

After the deletion, the connector returns a JSON object to confirm the action:

- `deleted`: A boolean value that indicates whether the deletion was successful (`true`) or not (`false`).
- `messageId`: The identifier of the email message that the connector attempted to delete.

```json
{
  "deleted": true,
  "messageId": "MessageId"
}
```

### Search emails (POP3)

Searches the `INBOX` folder with a criteria-based query. Learn more about the [search criteria syntax](#search-criteria-syntax).

#### Input parameters

| Property        | Type | Required | Description                                                                                                                   | Example                                                |
| :-------------- | :--- | :------- | :---------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------- |
| Search criteria | Text | No       | The search query, as a FEEL expression that returns a JSON object. See the [search criteria syntax](#search-criteria-syntax). | `={ "field": "FROM", "value": "example@camunda.com" }` |

#### Output

The connector returns a list of the matching emails:

- `subject`: The email subject line.
- `messageId`: The identifier of the email message.

```json
[
  { "messageId": "MessageId", "subject": "Important" },
  { "messageId": "MessageId2", "subject": "Urgent" }
]
```

### List emails (IMAP)

Fetches a list of emails from a folder, with customizable sorting and limitation options.

#### Input parameters

| Property                            | Type     | Required | Description                                                                                                                                                                                                                                     | Example         |
| :---------------------------------- | :------- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------- |
| Maximum number of emails to be read | Number   | Yes      | The maximum number of emails to retrieve. This limits the number of emails fetched to avoid performance issues with large mailboxes. The default is `100`.                                                                                      | `100`           |
| Folder                              | String   | No       | The folder to list emails from. If you leave it empty, the connector uses `INBOX`. For subfolders, use a `.` or `/` separated path.                                                                                                             | `inside/folder` |
| Sort emails by                      | Dropdown | Yes      | The field to sort the emails by: **Received Date** (the default), which sorts by the date and time the emails were received, **Sent Date**, which sorts by the date and time they were sent, or **Size**, which sorts by the size of the email. |                 |
| Sort order                          | Dropdown | Yes      | The sort order: **ASC** (the default) lists from the oldest or smallest value to the most recent or largest. **DESC** lists from the most recent or largest value to the oldest or smallest.                                                    |                 |

Emails are sorted first, by the sorting field and order. The list is then limited to the number of emails defined by **Maximum number of emails to be read**. For example, if you sort by **Sent Date** in **DESC** order with a limit of `1`, the task returns the most recently sent email.

#### Output

The connector returns a list of emails in JSON format. Each email object contains the following information:

- `messageId`: A unique identifier for the email message.
- `fromAddress`: The email address of the sender.
- `subject`: The subject line of the email.
- `size`: The size of the email in bytes.

```json
[
  {
    "messageId": "RandomId",
    "fromAddress": "msa@communication.microsoft.com",
    "subject": "Example",
    "size": 99865
  },
  {
    "messageId": "RandomId2",
    "fromAddress": "example@camunda.com",
    "subject": "Example",
    "size": 48547
  }
]
```

### Read email (IMAP)

Retrieves an email's details based on the specified `messageId`.

#### Input parameters

| Property   | Type   | Required | Description                                                                                                                            | Example         |
| :--------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------- | :-------------- |
| Message ID | String | Yes      | The identifier of the email message to read, typically returned by a previous email task.                                              |                 |
| Folder     | String | No       | The folder to read the email from. If you leave it empty, the connector uses `INBOX`. For subfolders, use a `.` or `/` separated path. | `inside/folder` |

#### Output

The connector returns a JSON object with the same structure as for [Read email (POP3)](#read-email-pop3), including the `attachments` as document references.

```json
{
  "messageId": "MessageId",
  "fromAddress": "example@camunda.com",
  "subject": "Example Subject",
  "size": 99865,
  "plainTextBody": "Any text content",
  "htmlBody": "<html>Any Html Content</html>",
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

### Delete email (IMAP)

Deletes an email from a folder, using the unique `messageId` of the email.

#### Input parameters

| Property   | Type   | Required | Description                                                                                                                              | Example |
| :--------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Message ID | String | Yes      | The identifier of the email message to delete, typically returned by a previous email task.                                              |         |
| Folder     | String | No       | The folder to delete the email from. If you leave it empty, the connector uses `INBOX`. For subfolders, use a `.` or `/` separated path. | `Trash` |

#### Output

The connector returns a JSON object that indicates the outcome of the deletion request:

- `deleted`: A boolean value that signifies whether the email was successfully deleted (`true`) or not (`false`).
- `messageId`: The `messageId` of the email that the connector attempted to delete.

```json
{
  "deleted": true,
  "messageId": "MessageId"
}
```

### Search emails (IMAP)

Searches a folder with a criteria-based query. Learn more about the [search criteria syntax](#search-criteria-syntax).

#### Input parameters

| Property        | Type   | Required | Description                                                                                                                   | Example                                                |
| :-------------- | :----- | :------- | :---------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------- |
| Search criteria | Text   | No       | The search query, as a FEEL expression that returns a JSON object. See the [search criteria syntax](#search-criteria-syntax). | `={ "field": "FROM", "value": "example@camunda.com" }` |
| Folder          | String | No       | The folder to search. If you leave it empty, the connector uses `INBOX`. For subfolders, use a `.` or `/` separated path.     | `INBOX/Archives`                                       |

#### Output

The connector returns a list of the matching emails:

- `subject`: The email subject line.
- `messageId`: The identifier of the email message.

```json
[
  { "messageId": "MessageId", "subject": "Important" },
  { "messageId": "MessageId2", "subject": "Urgent" }
]
```

### Move email (IMAP)

Moves an email from one folder to another.

#### Input parameters

| Property      | Type   | Required | Description                                                                                                                                                                   | Example        |
| :------------ | :----- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------- |
| Message ID    | String | Yes      | The identifier of the email to move, typically returned by a previous email task.                                                                                             |                |
| Source folder | String | Yes      | The folder to move the email from. For subfolders, use a `.` or `/` separated path.                                                                                           | `INBOX`        |
| Target folder | String | Yes      | The destination folder. To specify a new folder or a nested hierarchy, use a `.` or `/` separated path. The connector automatically creates non-existent folders in the path. | `Archive/test` |

#### Output

After the move, the connector returns a JSON object with the following details:

- `messageId`: The `messageId` of the email that was moved.
- `from`: The source folder from which the email was moved.
- `to`: The target folder to which the email was moved.

```json
{
  "messageId": "<VE1P191MB1101730EEA31B2FEAB320143919A2@VE1P191MB1101.EURP191.PROD.OUTLOOK.COM>",
  "from": "INBOX",
  "to": "TEST"
}
```

### Search criteria syntax

The **Search criteria** property of the POP3 and IMAP search operations takes a search query as a JSON object. Because the property is a FEEL expression, you can also build the query from process variables. The following example uses an `AND` and an `OR` operator to combine multiple conditions:

```json
{
  "operator": "AND",
  "criteria": [
    {
      "field": "FROM",
      "value": "example@camunda.com"
    },
    {
      "operator": "OR",
      "criteria": [
        {
          "field": "SUBJECT",
          "value": "urgent"
        },
        {
          "field": "SUBJECT",
          "value": "important"
        }
      ]
    }
  ]
}
```

This example query returns emails from "example@camunda.com" with a subject containing either "urgent" or "important".

A simpler query without logical operators might look like the following example:

```json
{
  "field": "FROM",
  "value": "example@camunda.com"
}
```

Search supports the following logical operators:

- **AND**: Returns emails that match all the specified criteria.
- **OR**: Returns emails that match any of the specified criteria.

The following email fields can be used to set search criteria:

- **BODY**: The content of the email body.
- **SUBJECT**: The subject line of the email.
- **FROM**: The email address of the sender.

When you use an operator such as `AND` or `OR`, you must also define a `criteria` array. This array contains the individual conditions that the search evaluates against the emails. Each condition within the `criteria` array is itself a JSON object with a `field` and a `value`.

<ErrorHandling />
