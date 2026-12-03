---
id: microsoft-o365-mail-inbound
title: Microsoft 365 email inbound connector
sidebar_label: Microsoft 365 Email (Inbound)
description: Integrate Outlook email with Microsoft 365 in your processes.
---

import InboundConnectorBasics from '../../../components/react-components/\_connector-inbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'
import MicrosoftGraphAuth from './\_partials/\_microsoft-graph-auth.md'

Use the Microsoft 365 Email inbound connector to poll a [Microsoft 365](https://outlook.office.com/mail/) mailbox and start or continue a BPMN process when an email arrives.

## About this connector

The **Microsoft 365 Email inbound connector** polls a mailbox folder through the [Microsoft Graph API](https://learn.microsoft.com/en-us/graph/overview) and correlates each email it finds to a process. You can use it with the following elements:

- Message start event
- Intermediate message catch event
- Boundary event

To send, read, or manage emails from a process, use the [Microsoft 365 outbound connector](./microsoft-o365-mail.md).

## Prerequisites

To use the **Microsoft 365 Email inbound connector**, you need:

- A [Microsoft 365](https://outlook.office.com/mail/) mailbox to monitor.
- Sufficient access rights at [Microsoft Entra](https://entra.microsoft.com) to create a new app and set [Microsoft Graph](https://developer.microsoft.com/en-us/graph) permissions.
- The following Microsoft Graph API permissions for your application:
  - `Mail.Read`: Read emails from mailboxes.
  - `Mail.ReadWrite`: Read and modify emails. Required for the postprocessing operations to mark as read, move, or delete.

Learn more about [creating, configuring, and authorizing Microsoft apps](https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app).

:::note
Use secrets to avoid exposing your Microsoft credentials as plain text. See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<span id="configure-the-microsoft-365-outlook-connector"></span>

### Register an application in Microsoft Entra

This is a simplified guide to help you get started. For the full guide, refer to the [Microsoft documentation](https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app).

1. Sign in to the [Microsoft Entra admin center](https://entra.microsoft.com).
2. Go to **Identity > Applications > App registrations**.
3. Click **New registration**.
4. Enter a name for your application (for example, `Camunda Email Connector`).
5. Select **Accounts in this organizational directory only** for supported account types.
6. Click **Register**.

### Configure API permissions

1. In your registered application, go to **API permissions**.
2. Click **Add a permission**.
3. Select **Microsoft Graph > Application permissions**.
4. Search for and add the `Mail.Read` permission. To use a postprocessing operation, add the `Mail.ReadWrite` permission as well.
5. Click **Add permissions**.
6. Click **Grant admin consent** for your organization. This requires administrator privileges.

:::warning
The **Grant admin consent** step is required. Without admin consent, the application cannot access mailbox data.
:::

### Restrict mailbox access

By default, a Microsoft Entra application with `Mail.Read` or `Mail.ReadWrite` permissions can access _all mailboxes_ in your organization. In the OAuth 2.0 client credentials flow, the application gets access to all mailboxes it has been granted permissions for.

To restrict access to specific mailboxes, use _Role-Based Access Control (RBAC) for Applications_. Learn more about [scoping application permissions to specific Exchange Online mailboxes](https://learn.microsoft.com/en-us/graph/auth-limit-mailbox-access).

<InboundConnectorBasics />

## Configuration

<!-- Legacy anchor: already-distributed element templates link to #configuration. Do not remove. -->
<span id="configuration" />

### Authentication

The connector supports multiple authentication methods. For server-to-server scenarios without user interaction, use **Client credentials**. For delegated (user-context) scenarios, use **Refresh token**. Visit the [Microsoft Graph auth overview](https://learn.microsoft.com/en-us/graph/auth/) for more information.

| Property                      | Type          | Required                                                                          | Description                                                                                                                                                                                                    | Example |
| :---------------------------- | :------------ | :-------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Microsoft Entra ID credential | Configuration | No                                                                                | Select a saved Microsoft Entra ID credential, or enter the authentication details in the fields below. Learn more about [credentials](/components/hub/organization/credentials/index.md). Available from 8.11. |         |
| Type                          | Dropdown      | Conditional                                                                       | The authentication type: **Bearer token**, **Client credentials**, or **Refresh token**. The default is **Client credentials**. Required if you don't select a **Microsoft Entra ID credential**.              |         |
| Bearer token                  | String        | Yes, if **Type** is **Bearer token**                                              | A valid Microsoft Graph access token.                                                                                                                                                                          |         |
| Client ID                     | String        | Yes, if **Type** is **Client credentials** or **Refresh token**                   | The application ID that the Azure app registration portal assigned to your app.                                                                                                                                |         |
| Tenant ID                     | String        | Yes, if **Type** is **Client credentials** or **Refresh token**                   | Your Microsoft Entra tenant ID, also called directory ID.                                                                                                                                                      |         |
| Client secret                 | String        | Yes, if **Type** is **Client credentials**. No, if **Type** is **Refresh token**. | The secret value of the Microsoft Entra ID application. For **Refresh token**, it depends on whether the client is public or private.                                                                          |         |
| Refresh token                 | String        | Yes, if **Type** is **Refresh token**                                             | Your refresh token value.                                                                                                                                                                                      |         |

:::note Choosing an authentication type for email polling

- **Client credentials**: Uses the Azure SDK's automatic token renewal. Best suited for long-running polling connectors.
- **Refresh token**: The connector re-exchanges the refresh token for a fresh access token on every poll cycle, ensuring continuous access. Suitable for delegated (user-context) scenarios.
- **Bearer token**: The client is created once with the provided token. Bearer tokens are short-lived (typically one hour) and not recommended for polling connectors. The token expires and the connector stops working.

:::

#### Authentication types

<MicrosoftGraphAuth />

### Mailbox configuration

The **Listener Information** section defines which mailbox and folder the connector monitors.

| Property               | Type     | Required                                              | Description                                                                                                                                                                                                                 | Example            |
| :--------------------- | :------- | :---------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------- |
| Mailbox Owner          | String   | Yes                                                   | The email address or user ID of the mailbox to monitor.                                                                                                                                                                     | `user@company.com` |
| Folder Identifier Type | Dropdown | Yes                                                   | How to identify the folder to monitor: **Folder ID** or **Folder Name**. The default is **Folder ID**. Use **Folder ID** for well-known folders, and **Folder Name** for custom folders where you don't know the folder ID. |                    |
| Folder ID              | String   | Yes, if **Folder Identifier Type** is **Folder ID**   | A [well-known folder ID](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0#properties) or a custom folder ID. The default is `inbox`.                                                    | `drafts`           |
| Folder Name            | String   | Yes, if **Folder Identifier Type** is **Folder Name** | The display name of the folder. It must be unique within the mailbox.                                                                                                                                                       |                    |

### Polling

| Property         | Type   | Required | Description                                                                                                                                                                                                                                                    | Example |
| :--------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Polling interval | String | Yes      | The time between polls, as an ISO 8601 duration. The default is `PT30S`. Learn more about [time durations](/components/modeler/bpmn/timer-events/timer-events.md#time-duration). More frequent polling increases API usage but provides faster response times. | `PT5M`  |

### Email filtering

Filter which emails trigger the process. Set **Filter Specification** to **Simple** or **Advanced**.

| Property             | Type     | Required                                         | Description                                                                                                                                                          | Example              |
| :------------------- | :------- | :----------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------- |
| Filter Specification | Dropdown | Yes                                              | Use predefined filter conditions (**Simple**) or provide your own OData filter string (**Advanced**). The default is **Simple**.                                     |                      |
| Only Unread          | Boolean  | Yes, if **Filter Specification** is **Simple**   | When selected, only unread emails (`isRead eq false`) trigger the process. When cleared, both read and unread emails trigger the process. It is selected by default. |                      |
| Subject Contains     | String   | No                                               | Only fetch emails where the subject contains this text (case-sensitive). Shown if **Filter Specification** is **Simple**.                                            | `Invoice`            |
| From Email Address   | String   | No                                               | Only fetch emails from this sender address (exact match). Shown if **Filter Specification** is **Simple**.                                                           | `invoice@vendor.com` |
| OData Filter String  | String   | Yes, if **Filter Specification** is **Advanced** | A custom [OData filter query](https://learn.microsoft.com/en-us/graph/query-parameters#filter-parameter).                                                            | `isRead eq false`    |

OData filter queries are evaluated at deployment time and can only use static values or [secrets](/components/saas/clusters/manage-secrets.md). They cannot reference process variables. For dynamic filtering based on runtime data, use the **Activation condition**.

The following examples show filters that the simple filter does not support.

Filter emails from a specific domain:

```
endswith(from/emailAddress/address, '@example.com') and isRead eq false
```

Filter emails whose body contains specific text:

```
contains(body/content, 'password') and isRead eq false
```

### Postprocessing

Select what happens to an email after it is processed. You can select one operation.

| Property                                    | Type     | Required                                                             | Description                                                                                                       | Example |
| :------------------------------------------ | :------- | :------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------- | :------ |
| Postprocessing configuration                | Dropdown | Yes                                                                  | The operation to run: **Delete**, **Mark as Read**, or **Move to other folder**. The default is **Mark as Read**. |         |
| Force delete (email is permanently deleted) | Boolean  | Yes, if **Postprocessing configuration** is **Delete**               | Bypass the deleted items folder and permanently delete the email. It is cleared by default.                       |         |
| Folder Identifier Type                      | Dropdown | Yes, if **Postprocessing configuration** is **Move to other folder** | How to identify the destination folder: **Folder ID** or **Folder Name**. The default is **Folder ID**.           |         |
| Folder ID                                   | String   | Yes, if **Folder Identifier Type** is **Folder ID**                  | The well-known folder ID or custom folder ID of the destination folder. The default is `inbox`.                   |         |
| Folder Name                                 | String   | Yes, if **Folder Identifier Type** is **Folder Name**                | The display name of the destination folder. It must be unique within the mailbox.                                 |         |

:::warning
Make sure the postprocessing operation stops the email from matching your filter again. If an email still matches the filter after processing, the connector processes it on every poll and can create multiple process instances for the same email.

For example, this happens if you clear **Only Unread** and use **Mark as Read**, because the email stays in the monitored folder and keeps matching the filter. It also happens if another process or rule moves the email back into the monitored folder.
:::

### Activation

| Property                 | Type    | Required | Description                                                                                                                                                                                                                                                                                  | Example                             |
| :----------------------- | :------ | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------- |
| Activation condition     | String  | No       | A FEEL expression evaluated against the email. The connector only triggers when it evaluates to `true`. Leave it empty to trigger for every email that matches the filter. Learn more about the [activation condition](/components/connectors/use-connectors/index.md#activation-condition). | `=(subject = "Order Confirmation")` |
| Consume unmatched events | Boolean | No       | Whether to process emails that do not match the activation condition. See [unmatched emails](#unmatched-emails). It is selected by default.                                                                                                                                                  |                                     |

The activation condition is evaluated after the email filter. Use email filters for simple conditions and the activation condition for complex FEEL logic.

To filter on attachment properties without downloading the attachment, use `attachmentMetadata`. For example, the following condition matches emails with at least one PDF attachment. Learn more about `attachmentMetadata` in the [output](#output).

```feel
=(some a in attachmentMetadata satisfies a.contentType = "application/pdf")
```

#### Unmatched emails

When **Consume unmatched events** is selected, the connector runs the postprocessing operation on emails that match the filter but not the activation condition. These emails are not fetched again.

When **Consume unmatched events** is cleared, the connector does not trigger for these emails and does not run the postprocessing operation (they are not marked as read, deleted, or moved). The connector fetches them again on the next polling cycle. Learn more about [consuming unmatched events](/components/connectors/use-connectors/inbound.md#consume-unmatched-events).

### Correlation

| Property                        | Type     | Required                                                                                               | Description                                                                                                                                                                                                                                                        | Example                  |
| :------------------------------ | :------- | :----------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------- |
| Subprocess correlation required | Dropdown | Yes, for message start events                                                                          | Whether correlation is required: **Correlation not required** or **Correlation required**. Select **Correlation required** for message start events in an event-based sub-process. The default is **Correlation not required**.                                    |                          |
| Correlation key (process)       | String   | Yes. For message start events, only if **Subprocess correlation required** is **Correlation required** | A FEEL expression that defines the correlation key for the subscription. Learn more about the [correlation key (process)](/components/connectors/use-connectors/index.md#correlation-key-process).                                                                 | `=orderId`               |
| Correlation key (payload)       | String   | Yes. For message start events, only if **Subprocess correlation required** is **Correlation required** | A FEEL expression that extracts the correlation key from the incoming email. Learn more about the [correlation key (payload)](/components/connectors/use-connectors/index.md#correlation-key-payload).                                                             | `=substring(subject, 8)` |
| Message ID expression           | String   | No                                                                                                     | A FEEL expression that extracts a unique identifier from the incoming email. By default, the connector uses the email ID from Microsoft Graph. Learn more about the [message ID expression](/components/connectors/use-connectors/index.md#message-id-expression). | `=id`                    |
| Message TTL                     | String   | No                                                                                                     | The time-to-live of the correlated message, as an ISO 8601 duration. It defines how long Zeebe buffers the message if it cannot be correlated immediately. Learn more about [message buffering](/components/concepts/messages.md#message-buffering).               | `PT1H`                   |
| Message name                    | String   | No                                                                                                     | The name of the message. By default, a random UUID is generated. Use a unique message name for each connector element in the diagram. Learn more about [message subscriptions](/components/concepts/messages.md#message-subscriptions).                            |                          |

For example, if your process uses the `orderId` process variable as correlation key, and the incoming email subject is `Order #12345`, extract the order ID from the subject:

- **Correlation key (process)**: `=orderId`
- **Correlation key (payload)**: `=substring(subject, 8)`, which extracts `12345` from `Order #12345`

### Deduplication

| Property         | Type    | Required                       | Description                                                                                                                                                                                                                                                                            | Example |
| :--------------- | :------ | :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Manual mode      | Boolean | No                             | Customize the deduplication ID instead of using the automatic deduplication. By default, connector elements with the same subscription properties share one subscription. Learn more about [inbound connector deduplication](/components/connectors/advanced-topics/deduplication.md). |         |
| Deduplication ID | String  | Yes, if **Manual mode** is set | The custom deduplication ID. It can only contain alphanumeric characters, dashes, and underscores.                                                                                                                                                                                     |         |

## Output

The connector returns the consumed email with the following structure:

```json
{
  "id": "AAMkAGVmMDEzM...",
  "conversationId": "AAQkAGVmMDEzM...",
  "subject": "Invoice #12345",
  "body": "Please find attached...",
  "bodyContentType": "text/plain",
  "sender": {
    "name": "John Doe",
    "address": "john.doe@example.com"
  },
  "recipients": [
    {
      "name": "Jane Smith",
      "address": "jane.smith@company.com"
    }
  ],
  "cc": [],
  "bcc": [],
  "receivedDateTime": "2024-01-15T14:30:00Z",
  "hasAttachments": true,
  "attachmentMetadata": [
    {
      "id": "AAMkAGVmMDEzM...",
      "name": "invoice.pdf",
      "contentType": "application/pdf",
      "size": 125000,
      "isInline": false
    }
  ],
  "attachments": [
    {
      "storeId": "gcp",
      "documentId": "example-document-id",
      "contentHash": "fwkhkj34843rfhfwho3297ufdsj0df09",
      "metadata": {
        "contentType": "application/pdf",
        "size": 125000,
        "fileName": "invoice.pdf"
      },
      "camunda.document.type": "camunda"
    }
  ]
}
```

The connector resolves `attachmentMetadata` while polling, before it evaluates the activation condition and before it downloads any attachment content. Use it to filter on file name, type, or size without the cost of a download. It also includes inline attachments, such as embedded signature images. To exclude them, check `isInline`.

The `attachments` array contains the downloaded document references. It stays empty until the activation condition matches.

Use **Result variable** to store the entire email in a process variable, for example `emailMessage`. Use **Result expression** to map fields into separate process variables. For example:

```feel
= {
  "emailSubject": response.subject,
  "senderEmail": response.sender.address,
  "receivedAt": response.receivedDateTime,
  "hasAttachments": count(response.attachments) > 0
}
```

Learn more about [variable and response mapping](/components/connectors/use-connectors/index.md#variable-and-response-mapping).

## FAQ

### What happens if email processing fails?

If the connector fails to process an email (for example, because Zeebe is unavailable), the email remains unprocessed and the connector tries again on the next polling cycle.

The connector runs the postprocessing operation only after the email is correlated successfully.

### Can I monitor multiple folders?

To monitor multiple folders, create separate connector instances with different folder configurations. You can reuse the same authentication credentials across multiple instances.

### How are email attachments handled?

The connector fetches email attachments and stores them using [Camunda document handling](/components/document-handling/getting-started.md). It resolves lightweight attachment metadata before the download and includes it as `attachmentMetadata` in the connector output. Each downloaded attachment is available as a document reference in `attachments`, which you can use in subsequent process steps. Learn more about the [output](#output).

For example, to pass an attachment to another connector or download it, use the document reference from the `attachments` array:

```feel
= {
  "firstAttachment": response.attachments[1],
  "allAttachments": response.attachments
}
```

### What lifecycle does the Microsoft 365 Email inbound connector have?

The connector is a long-running connector. It activates when you deploy the process, and deactivates when you undeploy the process or overwrite it with a new version.

<ErrorHandling />

## Further resources

- [Microsoft Graph Mail API](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview)
- [Scoping application permissions to specific mailboxes](https://learn.microsoft.com/en-us/graph/auth-limit-mailbox-access)
- [Inbound connectors](/components/connectors/use-connectors/inbound.md)
