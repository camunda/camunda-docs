---
id: slack-outbound
title: Slack connector
sidebar_label: Slack outbound
description: Send messages, create channels, invite users, and manage reactions and pins in your Slack workspace from your BPMN process.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the Slack outbound connector to send messages, create channels, invite users, and manage reactions and pins in your [Slack](https://slack.com) workspace from your BPMN process.

## About this connector

The **Slack outbound connector** calls the Slack Web API through a Slack app that you register in your workspace. It supports these operations: post a message, create a channel, invite users to a channel, add a reaction, and pin or unpin a message. For example, use it to notify a channel when an order is dispatched. To start or continue a process when a Slack event or slash command occurs, use the [Slack inbound connector](./slack-inbound.md).

:::note
If your organization uses [Camunda app integrations](/components/camunda-integrations/app-integrations/app-integrations.md), the [App Integrations connector](/components/connectors/out-of-the-box-connectors/app-integrations.md) sends through the app your users already have connected, and carries no credentials in the process model.
:::

## Prerequisites

To use the **Slack outbound connector**, you need a Slack app that is installed in your workspace, and the OAuth bot token of the app stored as a secret or a reusable credential.

### Configure a Slack app

You can only install a Slack app to a workspace in which you are a member or that you own. This isn't possible with guest-only permissions. For more information, see the [guide to apps in Slack](https://slack.com/help/articles/360001537467-Guide-to-apps-in-Slack).

1. [Create a Slack app](https://api.slack.com/apps).
2. Request the [scopes](https://api.slack.com/scopes) that the operations you use need. The scopes define what your app can do.

   | Operation         | Slack method                                                                 | Required scope                                                                                                    |
   | :---------------- | :--------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------- |
   | Post message      | [`chat.postMessage`](https://api.slack.com/methods/chat.postMessage)         | At least [`chat:write`](https://api.slack.com/scopes/chat:write)                                                  |
   | Create channel    | [`conversations.create`](https://api.slack.com/methods/conversations.create) | At least [`channels:manage`](https://api.slack.com/scopes/channels:manage)                                        |
   | Invite to channel | [`conversations.invite`](https://api.slack.com/methods/conversations.invite) | One of the channel or group scopes, for example [`channels:manage`](https://api.slack.com/scopes/channels:manage) |
   | Add reaction      | [`reactions.add`](https://api.slack.com/methods/reactions.add)               | [`reactions:write`](https://api.slack.com/scopes/reactions:write)                                                 |
   | Pin message       | [`pins.add`](https://api.slack.com/methods/pins.add)                         | [`pins:write`](https://api.slack.com/scopes/pins:write)                                                           |
   | Unpin message     | [`pins.remove`](https://api.slack.com/methods/pins.remove)                   | [`pins:write`](https://api.slack.com/scopes/pins:write)                                                           |

   To send attachments, also add the `files:read` and `files:write` scopes.

3. [Install the Slack app to your workspace](https://api.slack.com/authentication/basics#installing).
4. [Invite the Slack app to the channels](https://slack.com/help/articles/201259356-Slash-commands-in-Slack#h_01EPZ2Z81EJ67RA2BGDKZ9M1AN) it posts to.
5. Copy the [bot token](https://api.slack.com/authentication/token-types) of the app. It is a string that begins with `xoxb-`.

### Store the bot token

Keep the bot token out of the BPMN XML. Create a secret named `SLACK_OAUTH_TOKEN` by following the [guide for creating secrets](/components/saas/clusters/manage-secrets.md), and reference it in the connector as `{{secrets.SLACK_OAUTH_TOKEN}}`. Alternatively, create a reusable Slack credential. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials).

<OutboundConnectorBasics />

## Configuration

### Authentication

Choose a reusable **Slack credential**, or configure the OAuth token in the task. If you select a credential, the **OAuth token** property is hidden and not required.

| Property         | Type          | Required                               | Description                                                                                                                                                          | Example                         |
| :--------------- | :------------ | :------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------ |
| Slack credential | Configuration | No                                     | A reusable Slack credential that holds the OAuth token of your Slack app. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |                                 |
| OAuth token      | String        | Yes, if no **Slack credential** is set | The OAuth token of your Slack app. Use a secret to store this value securely.                                                                                        | `{{secrets.SLACK_OAUTH_TOKEN}}` |

### Operation

| Property | Type     | Required | Description                                                                                                                                                                  | Example |
| :------- | :------- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Method   | Dropdown | Yes      | The operation to run: **Post message**, **Create channel**, **Invite to channel**, **Add reaction**, **Pin Message**, or **Unpin Message**. The default is **Post message**. |         |

## Operations

The connector exposes the Slack API response as a [local variable](/components/concepts/variables.md#variable-scopes) called `response`. The content of the response depends on the operation. Use **Result variable** to store the response in a process variable, or **Result expression** to map fields of the response into process variables.

### Post message

Post a message to a channel or to a user. Select **Post message** as the **Method**. Slack API: [`chat.postMessage`](https://api.slack.com/methods/chat.postMessage).

#### Input parameters

| Property                | Type     | Required                                                  | Description                                                                                                                                                                                                                                                                                                                                                                | Example                |
| :---------------------- | :------- | :-------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------- |
| Message type            | Dropdown | Yes                                                       | The format of the message: **Plain text** or **Message block**. The default is **Plain text**.                                                                                                                                                                                                                                                                             |                        |
| Message                 | Text     | Yes, if **Message type** is **Plain text**                | The message to send.                                                                                                                                                                                                                                                                                                                                                       | `Hello World!`         |
| Message block           | String   | Yes, if **Message type** is **Message block**             | A FEEL array of rich text blocks. For details, see the [Slack block format](https://api.slack.com/reference/surfaces/formatting#stack_of_blocks).                                                                                                                                                                                                                          |                        |
| Notification text       | String   | No, applies if **Message type** is **Message block**      | The text Slack displays in notifications and to screen readers instead of the blocks. This text doesn't appear in the message itself. For details on the top-level `text` argument, see the [Slack `chat.postMessage` documentation](https://api.slack.com/methods/chat.postMessage).                                                                                      | `New order dispatched` |
| Channel/user name/email | String   | Yes                                                       | The recipient of the message. A channel starts with `#` or is a channel ID. A user starts with `@`, or is an email address.                                                                                                                                                                                                                                                | `#slack-connectors`    |
| Thread                  | String   | No                                                        | The timestamp (`ts`) of the message to reply to. The message is posted as a reply in the thread of that message. The `ts` of a message that the connector posted is available in the response. The connector can't retrieve the `ts` of a message that a user posted. For more information, see the [Slack documentation](https://api.slack.com/methods/chat.postMessage). | `1687864866.335329`    |
| Number of documents     | Dropdown | Yes                                                       | The number of attachments: **None**, **Single document**, or **Multiple documents**. The default is **None**. Attachments need the `files:read` and `files:write` scopes.                                                                                                                                                                                                  |                        |
| Document source         | Dropdown | Yes, if **Number of documents** is **Single document**    | The source of the document: **Camunda Document**, **Inline Content**, or **From URL**. The default is **Camunda Document**. For details, see [document sources](/components/document-handling/send-document-to-external-system.md#document-sources).                                                                                                                       |                        |
| Camunda document        | String   | Yes, if **Document source** is **Camunda Document**       | A FEEL reference to a Camunda document, for example a document uploaded with the [REST API](/apis-tools/orchestration-cluster-api-rest/specifications/create-document.api.mdx) and stored in a process variable.                                                                                                                                                           | `=myDocument`          |
| Content                 | String   | Yes, if **Document source** is **Inline Content**         | The content of the document, for example built from process data.                                                                                                                                                                                                                                                                                                          |                        |
| File name               | String   | Yes, if **Document source** is **Inline Content**         | The name of the file.                                                                                                                                                                                                                                                                                                                                                      | `report.txt`           |
| Content type            | String   | Yes, if **Document source** is **Inline Content**         | The media type of the content.                                                                                                                                                                                                                                                                                                                                             | `text/plain`           |
| URL                     | String   | Yes, if **Document source** is **From URL**               | The URL of the external document.                                                                                                                                                                                                                                                                                                                                          |                        |
| File name               | String   | Yes, if **Document source** is **From URL**               | The name of the file.                                                                                                                                                                                                                                                                                                                                                      |                        |
| Documents               | String   | Yes, if **Number of documents** is **Multiple documents** | A FEEL expression that returns an array of documents. Each document is a Camunda document reference, inline content, or an external document.                                                                                                                                                                                                                              |                        |

The **Channel/user name/email**, **Message**, and **Thread** properties accept [static values](/components/concepts/expressions.md#expressions-vs-static-values) or FEEL expressions. For example, set **Message** to the following FEEL expression to compose a message from a process variable:

```feel
= "Order-" + orderId + " was dispatched"
```

Slack's [guidance on formatting](https://api.slack.com/reference/surfaces/formatting#basics) helps you format messages. To use a **Camunda document** as an attachment, upload the document first and assign the result to a process variable. For more information, see [document handling](/components/document-handling/getting-started.md).

#### Output

The `response` variable contains the following fields. They describe the state in the Slack workspace.

- `ts`: The timestamp ID of the message.
- `channel`: The channel ID.
- `message`:
  - `type`: The message type.
  - `team`: The team ID.
  - `user`: The user ID.
  - `text`: The message text.
  - `ts`: The timestamp ID of the message.
  - `appId`: The Slack app ID.
  - `botId`: The Slack bot ID.

For example, the following **Result expression** stores the message text and the timestamp, which you can use as the **Thread** of a later message:

```feel
= {
  messageText: response.message.text,
  messageTs: response.ts
}
```

### Create channel

Create a public or private channel. Select **Create channel** as the **Method**. Slack API: [`conversations.create`](https://api.slack.com/methods/conversations.create).

#### Input parameters

| Property     | Type     | Required | Description                                                                                                                                                                       | Example          |
| :----------- | :------- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- |
| Channel name | String   | Yes      | The name of the new channel. It can be up to 80 characters long, and can contain lowercase letters, digits, `-`, and `_`. You can also provide a FEEL expression.                 | `order-dispatch` |
| Visibility   | Dropdown | Yes      | The visibility of the channel: **Public** channels are visible to every workspace member, and **Private** channels are visible to invited people only. The default is **Public**. |                  |

#### Output

The `response` variable contains the following fields:

- `channel`:
  - `id`: The channel ID.
  - `name`: The channel name.

You can use the `name` field as the **Channel/user name/email** of the **Post message** operation, for example `= "#" + response.channel.name`.

### Invite to channel

Invite one or more users to a channel. Select **Invite to channel** as the **Method**. Slack API: [`conversations.invite`](https://api.slack.com/methods/conversations.invite).

#### Input parameters

| Property     | Type     | Required                                  | Description                                                                                                                                                   | Example                                     |
| :----------- | :------- | :---------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------ |
| Invite By    | Dropdown | Yes                                       | How you identify the channel: **Channel ID** or **Channel name**. The default is **Channel ID**.                                                              |                                             |
| Channel name | String   | Yes, if **Invite By** is **Channel name** | The name of the channel. It can be up to 80 characters long, and can contain lowercase letters, digits, `-`, and `_`. You can also provide a FEEL expression. | `order-dispatch`                            |
| Channel ID   | String   | Yes, if **Invite By** is **Channel ID**   | A valid Slack channel ID. You can also provide a FEEL expression.                                                                                             | `C0123456789`                               |
| Users        | String   | Yes                                       | The users to invite. Provide a single user, a comma-separated list, or a FEEL expression that returns a list of strings.                                      | `@myUser, my.user@company.com, ABCDEF12345` |

Each user is identified by its format:

- A value that starts with `@` is handled as a user name.
- A value in an email format is handled as an email address.
- Any other value is handled as a user ID.

If you provide a `null` value, or a value that is neither a string nor a collection, the connector fails with an exception. If a single entry in a list isn't a string, the connector omits it. The connector also omits channel names, because you can't invite a channel to another channel.

#### Output

The `response` variable contains the following fields:

- `channel`:
  - `id`: The channel ID.
  - `name`: The channel name.
- `needed`: The scope that Slack reports as missing, if any.
- `provided`: The scopes that the token provides, if Slack reports them.

### Add reaction

Add an emoji reaction to a message. Select **Add reaction** as the **Method**. Slack API: [`reactions.add`](https://api.slack.com/methods/reactions.add).

#### Input parameters

| Property          | Type   | Required | Description                                     | Example             |
| :---------------- | :----- | :------- | :---------------------------------------------- | :------------------ |
| Channel           | String | Yes      | The channel ID of the message to react to.      | `C0123456789`       |
| Emoji name        | String | Yes      | The name of the emoji.                          | `eyes`              |
| Message timestamp | String | Yes      | The timestamp of the Slack message to react to. | `1687864866.335329` |

#### Output

The operation returns an empty `response`.

### Pin a message

Pin a message to a channel. Select **Pin Message** as the **Method**. Slack API: [`pins.add`](https://api.slack.com/methods/pins.add).

#### Input parameters

| Property          | Type   | Required | Description                                | Example             |
| :---------------- | :----- | :------- | :----------------------------------------- | :------------------ |
| Channel           | String | Yes      | The channel ID of the message to pin.      | `C0123456789`       |
| Message timestamp | String | Yes      | The timestamp of the Slack message to pin. | `1687864866.335329` |

#### Output

The operation returns an empty `response`.

### Unpin a message

Unpin a message from a channel. Select **Unpin Message** as the **Method**. Slack API: [`pins.remove`](https://api.slack.com/methods/pins.remove).

#### Input parameters

| Property          | Type   | Required | Description                                  | Example             |
| :---------------- | :----- | :------- | :------------------------------------------- | :------------------ |
| Channel           | String | Yes      | The channel ID of the message to unpin.      | `C0123456789`       |
| Message timestamp | String | Yes      | The timestamp of the Slack message to unpin. | `1687864866.335329` |

#### Output

The operation returns an empty `response`.

<ErrorHandling />

### Slack API errors

When Slack rejects a request, the connector fails the job with the error code that Slack returns, for example `missing_scope` or `not_in_channel`. Check that your Slack app has the [scopes](#configure-a-slack-app) that the operation needs, and that it's a member of the channel. For more information about error codes, see the [Slack documentation](https://api.slack.com/methods/chat.postMessage#errors).

### Text or block content required

When you post a message without a message text or message block, the connector fails with the error `Text or block content required to post a message`. Set **Message** or **Message block** for the selected **Message type**.

## Further resources

- [Slack API documentation](https://api.slack.com/docs)
- [Slack inbound connector](./slack-inbound.md)
- [Camunda app integrations for Slack](/components/camunda-integrations/slack.md)
