---
id: microsoft-o365-mail
title: Microsoft 365 connector
sidebar_label: Microsoft 365 Email (Outbound)
description: Integrate Outlook email with Microsoft 365 in your processes.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Send and read emails and manage mail folders in [Microsoft 365](https://outlook.office.com/mail/) from your BPMN process.

## About this connector

The **Microsoft 365 outbound connector** connects your BPMN service with Microsoft 365 mail through the [Microsoft Graph API](https://developer.microsoft.com/en-us/graph). It supports the following operations:

- **Get user's folders**: Lists the mail folders of a user.
- **Create mail folder for user**: Creates a mail folder for a user.
- **Get user's messages**: Lists the messages of a user.
- **Send mail on behalf of user**: Sends an email on behalf of a user.

The connector is a [protocol connector](/components/connectors/protocol/rest.md) built on top of the REST connector. To consume emails as a start, intermediate, or boundary event instead, use the [Microsoft 365 email inbound connector](/components/connectors/out-of-the-box-connectors/microsoft-o365-mail-inbound.md).

## Prerequisites

- A [Microsoft 365](https://outlook.office.com/mail/) mail instance.
- Sufficient permissions in [Microsoft Entra](https://entra.microsoft.com) to:
  - Create a new app registration
  - Configure [Microsoft Graph](https://developer.microsoft.com/en-us/graph) permissions
  - Assign the app to a user

Each operation requires permissions to be assigned by a system administrator. Learn more about [Microsoft permissions](https://learn.microsoft.com/en-us/entra/identity-platform/permissions-consent-overview) and [creating, configuring, and authorizing a Microsoft app](https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app).

:::warning
By default, an application with Mail API permissions can access _all mailboxes_ in your organization. To restrict access to specific mailboxes, use _Role-Based Access Control (RBAC) for Applications_. Learn more about [scoping application permissions to specific Exchange Online mailboxes](https://learn.microsoft.com/en-us/graph/auth-limit-mailbox-access).
:::

:::note
Use secrets to avoid exposing your Microsoft credentials as plain text.
Refer to our documentation on [managing secrets](/components/saas/clusters/manage-secrets.md) to learn more.
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

Select a reusable authentication credential, or choose an authentication type and enter the authentication details on the element.

| Property                  | Type          | Required                          | Description                                                                                                                                                                                                                                                                                                                | Example |
| :------------------------ | :------------ | :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Authentication credential | Configuration | No                                | Select a reusable authentication credential, or leave it empty to configure one-time authentication parameters. When you select a credential, the **Type** property and the properties of each authentication type are hidden. Available from Camunda 8.11. See [Using an authentication credential](#using-a-credential). |         |
| Type                      | Dropdown      | Yes, if no credential is selected | The authentication type: **Bearer token**, **OAuth 2.0**, or **Refresh token**. The default is **OAuth 2.0**.                                                                                                                                                                                                              |         |

#### Bearer token

Use this type if you own a bearer token. Select **Bearer token** in the **Type** property.

| Property     | Type   | Required | Description       | Example                       |
| :----------- | :----- | :------- | :---------------- | :---------------------------- |
| Bearer token | String | Yes      | The bearer token. | `{{secrets.MS_BEARER_TOKEN}}` |

:::note
The default time-to-live (TTL) for bearer tokens is 3600 seconds. Therefore, this approach might not work for long-living and/or repetitive processes.
:::

#### OAuth 2.0

Use this type for the OAuth 2.0 client credentials flow. Select **OAuth 2.0** in the **Type** property.

:::note
In the client credentials flow, an application gets access to all accounts associated with the organization.
For example, if an app has permissions `Mail.Read`, it will be able to read emails of all users.
:::

The app must be assigned to a user.

| Property             | Type   | Required | Description                                                                                              | Example                        |
| :------------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------- | :----------------------------- |
| OAuth token endpoint | String | Yes      | The OAuth 2.0 token endpoint.                                                                            |                                |
| Client ID            | String | Yes      | The client ID (application ID) of your application from the OAuth client.                                |                                |
| Client secret        | String | Yes      | The client secret of your application from the OAuth client. You can create it on your application page. | `{{secrets.MS_CLIENT_SECRET}}` |

#### Refresh token

Use this type to authenticate with an OAuth 2.0 refresh token. Select **Refresh token** in the **Type** property.

| Property      | Type   | Required | Description                                                                                 | Example                        |
| :------------ | :----- | :------- | :------------------------------------------------------------------------------------------ | :----------------------------- |
| Tenant ID     | String | Yes      | The tenant ID of the Microsoft Entra (Azure AD) application.                                |                                |
| Client ID     | String | Yes      | The client ID of the application.                                                           |                                |
| Client secret | String | No       | The secret value of the Azure AD application. This property is optional for public clients. | `{{secrets.MS_CLIENT_SECRET}}` |
| Refresh token | String | Yes      | The OAuth 2.0 refresh token used to obtain a new access token.                              | `{{secrets.MS_REFRESH_TOKEN}}` |

#### Using an authentication credential {#using-a-credential}

In Camunda 8.11 and later, you can select a reusable authentication credential instead of entering the authentication details on each element. For more information, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials) and [credentials](/components/hub/organization/credentials/index.md).

Microsoft Graph accepts only the following credential types:

- A **Bearer** credential. It has no scope to configure and is used as-is.
- An **OAuth 2.0** credential. The scope must be `https://graph.microsoft.com/.default`.
- A **Refresh token** credential. The scope must be `https://graph.microsoft.com/.default`, and the token endpoint must be your tenant's Microsoft Entra endpoint, `https://login.microsoftonline.com/{tenantId}/oauth2/v2.0/token`.

:::warning
API key and Basic credentials are not supported. They pass validation in the Modeler but fail at runtime. A credential with a missing or different scope, or a refresh token credential with a different token endpoint, also passes validation but fails at runtime against Microsoft Graph. The connector doesn't use the URL field of the credential.
:::

### Job timeout

| Property    | Type   | Required | Description                                                                                                                            | Example |
| :---------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Job timeout | String | No       | An ISO-8601 duration after which Zeebe considers the job timed out if it is not completed yet. Leave empty to use the default timeout. |         |

## Operations

Select the operation in the **Operation** dropdown. The **Operation** property determines which of the following properties appear.

### Get user's folders

Lists the mail folders of a user. Related Microsoft Graph API: [user: list mailFolders](https://learn.microsoft.com/en-us/graph/api/user-list-mailfolders).

#### Input parameters

| Property         | Type   | Required | Description                                                                                                                        | Example                |
| :--------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------- | :--------------------- |
| User ID          | String | Yes      | The unique identifier of the user. Can be a UUID or an email address.                                                              | `myuser@mycompany.com` |
| Query parameters | Text   | No       | Supports [OData query parameters](https://learn.microsoft.com/en-us/graph/query-parameters?tabs=http). Pass them as a JSON object. | `{ "$top": 10 }`       |

#### Output

The connector returns the Microsoft Graph response. See [handle connector response](#handle-connector-response). To store the returned folders in a process variable, set the **Result expression** to the following:

```feel
= { folders: response.body.value }
```

### Create mail folder for user

Creates a mail folder for a user. Related Microsoft Graph API: [user: create mailFolder](https://learn.microsoft.com/en-us/graph/api/user-post-mailfolders).

#### Input parameters

| Property            | Type   | Required | Description                                                           | Example                |
| :------------------ | :----- | :------- | :-------------------------------------------------------------------- | :--------------------- |
| User ID             | String | Yes      | The unique identifier of the user. Can be a UUID or an email address. | `myuser@mycompany.com` |
| Folder display name | String | Yes      | The display name of the new folder.                                   |                        |

#### Output

The connector returns the Microsoft Graph response. See [handle connector response](#handle-connector-response).

### Get user's messages

Lists the messages of a user. Related Microsoft Graph API: [user: list messages](https://learn.microsoft.com/en-us/graph/api/user-list-messages).

#### Input parameters

| Property         | Type   | Required | Description                                                                                                                        | Example                |
| :--------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------- | :--------------------- |
| User ID          | String | Yes      | The unique identifier of the user. Can be a UUID or an email address.                                                              | `myuser@mycompany.com` |
| Query parameters | Text   | No       | Supports [OData query parameters](https://learn.microsoft.com/en-us/graph/query-parameters?tabs=http). Pass them as a JSON object. | `{ "$top": 10 }`       |

#### Output

The connector returns the Microsoft Graph response. See [handle connector response](#handle-connector-response). To store the returned messages in a process variable, set the **Result expression** to the following:

```feel
= { messages: response.body.value }
```

### Send mail on behalf of user

Sends an email on behalf of a user. Related Microsoft Graph API: [user: sendMail](https://learn.microsoft.com/en-us/graph/api/user-sendmail).

#### Input parameters

| Property          | Type     | Required | Description                                                                                          | Example                                               |
| :---------------- | :------- | :------- | :--------------------------------------------------------------------------------------------------- | :---------------------------------------------------- |
| User ID           | String   | Yes      | The unique identifier of the user. Can be a UUID or an email address.                                | `myuser@mycompany.com`                                |
| Subject           | String   | Yes      | The subject of the email.                                                                            |                                                       |
| Body content type | Dropdown | Yes      | The format of the body content: **Text** or **HTML**. The default is **Text**.                       |                                                       |
| Body content      | Text     | Yes      | The body of the email.                                                                               |                                                       |
| Attachments       | String   | Yes      | The attachments. Must be an array of document objects or an empty array. The default value is `=[]`. | `=[]`                                                 |
| To recipients     | String   | Yes      | The target recipients. Must be an array of emails.                                                   | `=["myuser1@mycompany.com", "myuser2@mycompany.com"]` |
| CC recipients     | String   | No       | The copy recipients. Must be an array of emails.                                                     | `=["myuser3@mycompany.com", "myuser4@mycompany.com"]` |

#### Output

The connector returns the Microsoft Graph response. See [handle connector response](#handle-connector-response).

## Handle connector response

The Microsoft 365 connector is a protocol connector, meaning it is built on top of the **HTTP REST connector**, therefore
[handling response is still applicable](/components/connectors/protocol/rest.md#response).

<ErrorHandling />
