---
id: microsoft-teams
title: Microsoft Teams connector
sidebar_label: Microsoft Teams
description: Create chats and channels, send messages, and read conversations in Microsoft Teams from your BPMN process using the Microsoft Teams connector.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'
import MicrosoftGraphAuth from './\_partials/\_microsoft-graph-auth.md'

Use the Microsoft Teams connector to create chats and channels, send messages, and read conversations in Microsoft Teams from your BPMN process.

## About this connector

The **Microsoft Teams connector** is an outbound connector that connects your BPMN process with [Microsoft Teams](https://www.microsoft.com/microsoft-teams/) through the [Microsoft Graph API](https://learn.microsoft.com/en-us/graph/overview). It works with two conversation types, **Chat** and **Channel**, and supports operations such as creating a chat or channel, sending a message, and listing messages or members.

For example, use this connector to send a message to a Microsoft Teams channel when a process instance reaches a specific step.

:::note
If your organization uses [Camunda app integrations](/components/camunda-integrations/app-integrations/app-integrations.md), the [App Integrations connector](/components/connectors/out-of-the-box-connectors/app-integrations.md) sends through the app your users already have connected, and carries no credentials in the process model.
:::

## Prerequisites

To use the **Microsoft Teams connector**, you need one of the following:

- A [Microsoft Teams](https://www.microsoft.com/microsoft-teams/) account with the relevant [permissions](https://support.microsoft.com/en-us/office/manage-team-settings-92d238e6-0ae2-447e-af90-40b1052c4547).
- An application registered in the [Azure Active Directory](https://aad.portal.azure.com/), with the relevant [Microsoft Graph API permissions](https://learn.microsoft.com/en-us/graph/permissions-reference). See [how to register the app](https://learn.microsoft.com/en-us/graph/auth-register-app-v2).

:::note
Use secrets to store credentials so you don't expose sensitive information directly from the process. See [managing secrets](/components/saas/clusters/manage-secrets.md) to learn more.
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

Select a reusable Microsoft Entra ID credential, or choose an authentication type and enter the authentication details on the element.
The Microsoft Teams connector uses the [Microsoft Graph API](https://learn.microsoft.com/en-us/graph/overview). Visit the [Microsoft Graph auth overview](https://learn.microsoft.com/en-us/graph/auth/) for more information on the Microsoft Graph API authentication.

You must have a user account with Microsoft Teams with the necessary permissions. See the [Microsoft Teams overview](https://learn.microsoft.com/microsoftteams/teams-overview) for more information. If you don't have administration roles and permissions, ask your Microsoft Teams administrator to add the required permissions to work with the **Microsoft Teams connector**.

| Property                      | Type          | Required                                                                              | Description                                                                                                                                                                                                                                                                                                                                                    | Example |
| :---------------------------- | :------------ | :------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Microsoft Entra ID credential | Configuration | No                                                                                    | A reusable Microsoft Entra ID credential. Available from Camunda 8.11. If you select a credential, it supplies the authentication details and the **Type** property and the properties below are hidden. Leave it empty to configure authentication on the element. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |         |
| Type                          | Dropdown      | Yes, if no **Microsoft Entra ID credential** is selected                              | The authentication type: **Bearer token**, **Client credentials**, or **Refresh token**. The default is **Client credentials**.                                                                                                                                                                                                                                |         |
| Bearer token                  | String        | Yes, if **Type** is **Bearer token**                                                  | A valid access token for the Microsoft Graph API. See [Bearer token](#bearer-token).                                                                                                                                                                                                                                                                           |         |
| Tenant ID                     | String        | Yes, if **Type** is **Client credentials** or **Refresh token**                       | Your Microsoft Entra tenant ID, also called directory ID.                                                                                                                                                                                                                                                                                                      |         |
| Client ID                     | String        | Yes, if **Type** is **Client credentials** or **Refresh token**                       | The application ID that the Azure app registration portal assigned to your app.                                                                                                                                                                                                                                                                                |         |
| Client secret                 | String        | Yes, if **Type** is **Client credentials**. Optional if **Type** is **Refresh token** | The secret value of the Microsoft Entra ID application. For **Refresh token**, it is required only for confidential clients, not for public clients.                                                                                                                                                                                                           |         |
| Refresh token                 | String        | Yes, if **Type** is **Refresh token**                                                 | The refresh token of your app. See [how to get a refresh token](https://learn.microsoft.com/en-us/graph/auth-v2-user).                                                                                                                                                                                                                                         |         |

<MicrosoftGraphAuth />

:::note
With **Client credentials** type authentication, some methods of the **Microsoft Teams connector** may not be available. Find more details in the [method availability table](#method-availability).
:::

## Operations

Choose a conversation type and a method in the **Operation** section. For example, to send a message to a Microsoft Teams channel, select the conversation type **Channel** and the method **Send message to channel**.

| Property          | Type     | Required | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Example |
| :---------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Conversation type | Dropdown | Yes      | The type of conversation: **Chat** or **Channel**. The default is **Chat**.                                                                                                                                                                                                                                                                                                                                                                                                                |         |
| Method            | Dropdown | Yes      | The operation to run. The available methods depend on the conversation type. For **Chat**: **Create a new chat**, **Get chat by ID**, **List chats**, **List chat members**, **Send message in chat** (default), **List messages in chat**, or **Get message in chat**. For **Channel**: **Create channel**, **Get channel**, **List channels**, **Send message to channel** (default), **Get channel message**, **List channel messages**, **List message replies**, or **List members**. |         |

Every operation returns the Microsoft Graph API response. See the [chat resource type](https://learn.microsoft.com/graph/api/resources/chat?view=graph-rest-1.0) and the [channel resource type](https://learn.microsoft.com/graph/api/resources/channel?view=graph-rest-1.0) for the response structure.

### Method availability

Some methods use [protected APIs](https://learn.microsoft.com/en-us/graph/api/resources/teams-api-overview#teams-apis-that-require-rscs-permissions), and some are not available with [client credentials](#client-credentials) authentication.

| Conversation type | Method                  | Uses protected APIs | Available with client credentials |
| :---------------- | :---------------------- | :------------------ | :-------------------------------- |
| Chat              | Create a new chat       | No                  | Yes                               |
| Chat              | Get chat by ID          | No                  | Yes                               |
| Chat              | List chats              | No                  | Yes                               |
| Chat              | List chat members       | No                  | No                                |
| Chat              | Send message in chat    | No                  | No                                |
| Chat              | Get message in chat     | No                  | Yes                               |
| Chat              | List messages in chat   | Yes                 | Yes                               |
| Channel           | Create channel          | No                  | Yes                               |
| Channel           | Get channel             | No                  | Yes                               |
| Channel           | List channels           | No                  | Yes                               |
| Channel           | Send message to channel | No                  | No                                |
| Channel           | Get channel message     | Yes                 | Yes                               |
| Channel           | List channel messages   | Yes                 | Yes                               |
| Channel           | List message replies    | Yes                 | Yes                               |
| Channel           | List members            | No                  | Yes                               |

### Create a new chat

Creates a one-on-one or group chat with the members you specify.

#### Input parameters

| Property  | Type            | Required | Description                                                                                                                                                     | Example |
| :-------- | :-------------- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Chat type | Dropdown        | Yes      | Select **One on one** for a private conversation between two people, or **Group** for a conversation among three or more people. The default is **One on one**. |         |
| Topic     | String          | No       | The topic of the chat. Shown only if **Chat type** is **Group**.                                                                                                |         |
| Members   | FEEL expression | Yes      | A list of members. See [Members property](#members-property).                                                                                                   |         |

##### Members property

The **Members** property must contain a list of members. Set either `userId` or `userPrincipalName` for each member. If you set both, the connector uses `userId`.

|     Property      |     Type     | Required                               |
| :---------------: | :----------: | -------------------------------------- |
|      userId       |    string    | Yes, if 'userPrincipalName' is not set |
| userPrincipalName |    string    | Yes, if 'userId' is not set            |
|       roles       | string array | Yes                                    |

```json
[
  {
    "userId": "abc01234-0c7f-412c-9876-812d5f1a2b3c",
    "roles": ["owner"]
  },
  {
    "userPrincipalName": "john.doe@example.com",
    "roles": ["owner"]
  }
]
```

#### Output

The connector returns the Microsoft Graph API response. See [Create chat](https://learn.microsoft.com/en-us/graph/api/chat-post?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

For example, the response for a chat looks like this:

```json
{
  "chatType": "ONE_ON_ONE",
  "createdDateTime": {
    "dateTime": {
      "date": {
        "year": 2022,
        "month": 11,
        "day": 29
      },
      "time": {
        "hour": 18,
        "minute": 10,
        "second": 33,
        "nano": 361000000
      }
    },
    "offset": {
      "totalSeconds": 0
    }
  },
  "lastUpdatedDateTime": {
    "dateTime": {
      "date": {
        "year": 2022,
        "month": 11,
        "day": 29
      },
      "time": {
        "hour": 18,
        "minute": 10,
        "second": 33,
        "nano": 361000000
      }
    },
    "offset": {
      "totalSeconds": 0
    }
  },
  "tenantId": "0000000-0000-0000-0000-000000000",
  "webUrl": "https://teams.microsoft.com/l/chat/19%3Aefb08ac3-0000f-0000-0000-example-chat-id_fe35bf61-0000-0000-0000-ddc97d8903d4%40unq.gbl.spaces/0?tenantId=00000-0000-0000-0000-00000000",
  "id": "19%3Aefb08ac3-0000f-0000-0000-example-chat-id_fe35bf61-0000-0000-0000-ddc97d8903d4%40unq.gbl.spaces"
}
```

To map fields from the response into process variables, use a **Result expression**. For example:

```feel
= {
  "chatId": response.id,
  "tenantId": response.tenantId
}
```

### Get chat by ID

Returns a chat by its ID.

#### Input parameters

| Property        | Type     | Required | Description                                                                                                                                                              | Example |
| :-------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Chat ID         | String   | Yes      | The ID of the Microsoft Teams chat.                                                                                                                                      |         |
| Expand response | Dropdown | Yes      | Select what to return with the chat: **Without expand** (default), **With the last message preview**, or **With chat members**. See [Expand response](#expand-response). |         |

##### Expand response

Use the **Expand response** property to get more information in the response. You can choose one of the following values:

- **With chat members**: Returns information about the chat members.
- **With the last message preview**: Returns the last message in the chat. This option doesn't work with [client credentials type authentication](#client-credentials). Use another authentication type.
- **Without expand**: Returns the main information about the chat.

#### Output

The connector returns the Microsoft Graph API response. See [Get chat](https://learn.microsoft.com/en-us/graph/api/chat-get?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### List chats

Returns the chats of the authenticated user.

This operation has no input parameters.

#### Output

The connector returns the Microsoft Graph API response. See [List chats](https://learn.microsoft.com/en-us/graph/api/chat-list?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### List chat members

Returns the members of a chat.

#### Input parameters

| Property | Type   | Required | Description                         | Example |
| :------- | :----- | :------- | :---------------------------------- | :------ |
| Chat ID  | String | Yes      | The ID of the Microsoft Teams chat. |         |

#### Output

The connector returns the Microsoft Graph API response. See [List members of a chat](https://learn.microsoft.com/en-us/graph/api/chat-list-members?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### Send message in chat

Sends a message to a chat.

#### Input parameters

| Property     | Type     | Required | Description                                                                                                                                                                    | Example |
| :----------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Chat ID      | String   | Yes      | The ID of the Microsoft Teams chat.                                                                                                                                            |         |
| Content type | Dropdown | Yes      | The content type of the message body: **Text** (default) or **HTML**. **Text** sends the body as plain text, and **HTML** renders it as HTML markup.                           |         |
| Content      | Text     | Yes      | The content of the message.                                                                                                                                                    |         |
| Attachments  | String   | No       | A [FEEL](/components/modeler/feel/what-is-feel.md) expression that returns a list of attachments. Shown only if **Content type** is **HTML**. See [Attachments](#attachments). |         |

#### Output

The connector returns the Microsoft Graph API response. See [Send message in a chat](https://learn.microsoft.com/en-us/graph/api/chat-post-messages?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### List messages in chat

Returns the messages of a chat.

#### Input parameters

| Property | Type     | Required | Description                                                                                                                                                                               | Example |
| :------- | :------- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Chat ID  | String   | Yes      | The ID of the Microsoft Teams chat.                                                                                                                                                       |         |
| Top      | String   | No       | Controls the number of items per response. The maximum allowed value is 50.                                                                                                               |         |
| Order by | Dropdown | Yes      | The order of the messages: **Without ordering** (default), **Last modified data time**, or **Created data time**.                                                                         |         |
| Filter   | String   | No       | Sets the date range filter for the `lastModifiedDateTime` and `createdDateTime` properties. [Learn more about filtering](https://learn.microsoft.com/en-us/graph/filter-query-parameter). |         |

#### Output

The connector returns the Microsoft Graph API response. See [List messages in a chat](https://learn.microsoft.com/en-us/graph/api/chat-list-messages?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### Get message in chat

Returns a single message from a chat.

#### Input parameters

| Property   | Type   | Required | Description                                 | Example |
| :--------- | :----- | :------- | :------------------------------------------ | :------ |
| Chat ID    | String | Yes      | The ID of the Microsoft Teams chat.         |         |
| Message ID | String | Yes      | The ID of the Microsoft Teams chat message. |         |

#### Output

The connector returns the Microsoft Graph API response. See [Get chat message](https://learn.microsoft.com/en-us/graph/api/chatmessage-get?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### Create channel

Creates a channel in a team.

#### Input parameters

| Property                | Type     | Required                                                         | Description                                                                                                                                                                                | Example |
| :---------------------- | :------- | :--------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Group ID                | String   | Yes                                                              | The ID of the Microsoft Teams group.                                                                                                                                                       |         |
| Display name            | String   | Yes                                                              | The display name of the new channel.                                                                                                                                                       |         |
| Description             | Text     | No                                                               | The description of the new channel.                                                                                                                                                        |         |
| Channel membership type | Dropdown | Yes                                                              | The membership type of the channel: **Standard** (default), **Private**, or **Shared**. See [Teams channels overview](https://learn.microsoft.com/microsoftteams/teams-channels-overview). |         |
| Owner                   | String   | Yes, if **Channel membership type** is **Private** or **Shared** | The owner of the channel, as a Microsoft Teams user ID or principal name.                                                                                                                  |         |

#### Output

The connector returns the Microsoft Graph API response. See [Create channel](https://learn.microsoft.com/en-us/graph/api/channel-post?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### Get channel

Returns a channel of a team.

#### Input parameters

| Property   | Type   | Required | Description                            | Example |
| :--------- | :----- | :------- | :------------------------------------- | :------ |
| Group ID   | String | Yes      | The ID of the Microsoft Teams group.   |         |
| Channel ID | String | Yes      | The ID of the Microsoft Teams channel. |         |

#### Output

The connector returns the Microsoft Graph API response. See [Get channel](https://learn.microsoft.com/en-us/graph/api/channel-get?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### List channels

Returns the channels of a team.

#### Input parameters

| Property | Type   | Required | Description                                                                                                           | Example |
| :------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------- | :------ |
| Group ID | String | Yes      | The ID of the Microsoft Teams group.                                                                                  |         |
| Filter   | String | No       | Sets the search filter. [Learn more about filtering](https://learn.microsoft.com/en-us/graph/filter-query-parameter). |         |

#### Output

The connector returns the Microsoft Graph API response. See [List channels](https://learn.microsoft.com/en-us/graph/api/channel-list?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### Send message to channel

Sends a message to a channel.

#### Input parameters

| Property            | Type     | Required    | Description                                                                                                                                                                    | Example |
| :------------------ | :------- | :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Group ID            | String   | Yes         | The ID of the Microsoft Teams group.                                                                                                                                           |         |
| Channel ID          | String   | Yes         | The ID of the Microsoft Teams channel.                                                                                                                                         |         |
| Content type        | Dropdown | Yes         | The content type of the message body: **Text** (default) or **HTML**. **Text** sends the body as plain text, and **HTML** renders it as HTML markup.                           |         |
| Content             | Text     | Yes         | The content of the message.                                                                                                                                                    |         |
| Number of documents | Dropdown | Yes         | How many documents to attach: **None** (default), **Single document**, or **Multiple documents**.                                                                              |         |
| Document source     | Dropdown | Conditional | The source of the document: **Camunda Document** (default), **Inline Content**, or **From URL**. Shown if **Number of documents** is **Single document**.                      |         |
| Camunda document    | String   | Conditional | A reference to a Camunda document, as a FEEL expression. Required if **Document source** is **Camunda Document**.                                                              |         |
| Content             | String   | Conditional | The content of the inline document. Required if **Document source** is **Inline Content**.                                                                                     |         |
| File name           | String   | No          | The name of the inline document. Shown if **Document source** is **Inline Content**.                                                                                           |         |
| Content type        | String   | No          | The MIME type of the inline document. Shown if **Document source** is **Inline Content**.                                                                                      |         |
| URL                 | String   | Conditional | The URL the document is downloaded from. Required if **Document source** is **From URL**.                                                                                      |         |
| File name           | String   | No          | The name of the external document. Shown if **Document source** is **From URL**.                                                                                               |         |
| Documents           | String   | Conditional | A FEEL expression that returns a list of documents. Required if **Number of documents** is **Multiple documents**.                                                             |         |
| Attachments         | String   | No          | A [FEEL](/components/modeler/feel/what-is-feel.md) expression that returns a list of attachments. Shown only if **Content type** is **HTML**. See [Attachments](#attachments). |         |

Each document uses a [document source](/components/document-handling/send-document-to-external-system.md#document-sources): a **Camunda document** reference, **inline content** built from process data, or an **external document** URL.

#### Output

The connector returns the Microsoft Graph API response. See [Send message in a channel](https://learn.microsoft.com/en-us/graph/api/channel-post-messages?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### Get channel message

Returns a single message from a channel.

#### Input parameters

| Property   | Type   | Required | Description                                           | Example |
| :--------- | :----- | :------- | :---------------------------------------------------- | :------ |
| Group ID   | String | Yes      | The ID of the Microsoft Teams group.                  |         |
| Channel ID | String | Yes      | The ID of the Microsoft Teams channel.                |         |
| Message ID | String | Yes      | The ID of the Microsoft Teams message in the channel. |         |

#### Output

The connector returns the Microsoft Graph API response. See [Get channel message](https://learn.microsoft.com/en-us/graph/api/chatmessage-get?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### List channel messages

Returns the messages of a channel.

#### Input parameters

| Property     | Type     | Required | Description                                                                                                           | Example |
| :----------- | :------- | :------- | :-------------------------------------------------------------------------------------------------------------------- | :------ |
| Group ID     | String   | Yes      | The ID of the Microsoft Teams group.                                                                                  |         |
| Channel ID   | String   | Yes      | The ID of the Microsoft Teams channel.                                                                                |         |
| Top          | String   | No       | Controls the number of items per response.                                                                            |         |
| With replies | Dropdown | Yes      | Select **True** to return message replies, or **False** to return messages without replies. The default is **False**. |         |

#### Output

The connector returns the Microsoft Graph API response. See [List channel messages](https://learn.microsoft.com/en-us/graph/api/channel-list-messages?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### List message replies

Returns the replies to a channel message.

#### Input parameters

| Property   | Type   | Required | Description                                    | Example |
| :--------- | :----- | :------- | :--------------------------------------------- | :------ |
| Group ID   | String | Yes      | The ID of the Microsoft Teams group.           |         |
| Channel ID | String | Yes      | The ID of the Microsoft Teams channel.         |         |
| Message ID | String | Yes      | The ID of the Microsoft Teams channel message. |         |

#### Output

The connector returns the Microsoft Graph API response. See [List replies](https://learn.microsoft.com/en-us/graph/api/chatmessage-list-replies?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

### List members

Returns the members of a channel.

#### Input parameters

| Property   | Type   | Required | Description                            | Example |
| :--------- | :----- | :------- | :------------------------------------- | :------ |
| Group ID   | String | Yes      | The ID of the Microsoft Teams group.   |         |
| Channel ID | String | Yes      | The ID of the Microsoft Teams channel. |         |

#### Output

The connector returns the Microsoft Graph API response. See [List channel members](https://learn.microsoft.com/en-us/graph/api/channel-list-members?view=graph-rest-1.0&tabs=http) for the required permissions and the return value.

## Attachments

The Microsoft Teams connector supports sending attachments, such as Adaptive Cards, when sending messages to channels or chats. With this feature, you can create rich, interactive messages with structured content.

:::note
Attachments are only available when the **Content type** is set to **HTML**. They are not supported with the **Text** body type because Microsoft Teams cannot render attachment tags in plain text messages. When the body type is set to **Text**, the attachments field is hidden and unavailable.
:::

### Attachment fields

Each attachment requires the following fields:

- `id` (`string`): A unique identifier for the attachment, for example a UUID like `16677edaada34773b62bca2e77ba059b`. This ID is used to reference the card in the message body via `<attachment id="..."></attachment>` HTML tags.
- `contentType` (`string`): The media type of the attachment. The most common value is `application/vnd.microsoft.card.adaptive` for Adaptive Cards. Other supported Microsoft Bot Framework card content types include `application/vnd.microsoft.card.hero`, `application/vnd.microsoft.card.thumbnail`, and `application/vnd.microsoft.card.receipt`.
- `content` (`string`): The JSON payload of the card, provided as a stringified JSON string. For Adaptive Cards, you can [design your card visually](https://adaptivecards.microsoft.com/designer), then copy the resulting JSON and stringify it by escaping quotes and removing newlines before pasting it into this field. If using a FEEL expression, the JSON object can be passed directly.

### Auto-appended attachment tags

If you do not manually include `<attachment id="..."></attachment>` tags in your HTML message body, the connector automatically appends them for each attachment. If the tags are already present in the body, the connector does not modify anything.

### Example

The following example shows how to send a message with an Adaptive Card attachment:

**Content (HTML body):**

```html
Hello! Here is an important update:
<attachment id="16677edaada34773b62bca2e77ba059b"></attachment>
```

**Attachments (FEEL expression):**

```feel
= [
  {
    "id": "16677edaada34773b62bca2e77ba059b",
    "contentType": "application/vnd.microsoft.card.adaptive",
    "content": "{\"type\":\"AdaptiveCard\",\"$schema\":\"http://adaptivecards.io/schemas/adaptive-card.json\",\"version\":\"1.5\",\"body\":[{\"type\":\"TextBlock\",\"text\":\"Hello from Camunda!\",\"weight\":\"Bolder\",\"size\":\"Large\"},{\"type\":\"TextBlock\",\"text\":\"This is an Adaptive Card sent via the Microsoft Teams connector.\",\"wrap\":true}],\"actions\":[{\"type\":\"Action.OpenUrl\",\"title\":\"Learn More\",\"url\":\"https://camunda.com\"}]}"
  }
]
```

**Attachments (stringified JSON for direct input):**

```json
[
  {
    "id": "16677edaada34773b62bca2e77ba059b",
    "contentType": "application/vnd.microsoft.card.adaptive",
    "content": "{\"type\":\"AdaptiveCard\",\"$schema\":\"http://adaptivecards.io/schemas/adaptive-card.json\",\"version\":\"1.5\",\"body\":[{\"type\":\"TextBlock\",\"text\":\"Hello from Camunda!\",\"weight\":\"Bolder\",\"size\":\"Large\"},{\"type\":\"TextBlock\",\"text\":\"This is an Adaptive Card sent via the Microsoft Teams connector.\",\"wrap\":true}],\"actions\":[{\"type\":\"Action.OpenUrl\",\"title\":\"Learn More\",\"url\":\"https://camunda.com\"}]}"
  }
]
```

:::tip
To create an Adaptive Card, use the [Adaptive Cards Designer](https://adaptivecards.microsoft.com/designer) to visually build your card. Once complete, copy the JSON from the **Card Payload Editor** panel, then stringify it by escaping quotes and removing newlines before using it in the `content` field.
:::

<ErrorHandling />

## Further resources

- [Microsoft Graph API overview](https://learn.microsoft.com/en-us/graph/overview)
- [Microsoft Graph authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/)
