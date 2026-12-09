---
id: slack-inbound
title: Slack Webhook connector
sidebar_label: Slack inbound
description: Start or continue a BPMN process when a Slack event, slash command, or interactive message occurs.
---

import InboundConnectorBasics from '../../../components/react-components/\_connector-inbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the Slack Webhook connector to start a process instance, or continue a running one, when a [Slack](https://slack.com/) event, slash command, or interactive message occurs.

## About this connector

The **Slack Webhook connector** is an inbound connector that receives requests from Slack through a webhook. It exposes a webhook URL that you register in your Slack app as the request URL for event subscriptions or slash commands, and it can start or continue a process when a request arrives. For example, use it to start a support process when someone mentions your bot in a channel.

You can use the connector with a **Start Event**, **Message Start Event**, **Intermediate Catch Event**, **Boundary Event**, or **Receive Task**. To send messages and manage channels from a process, use the [Slack outbound connector](./slack-outbound.md).

:::note
If your organization uses [Camunda app integrations](/components/camunda-integrations/app-integrations/app-integrations.md), the [App Integrations connector](/components/connectors/out-of-the-box-connectors/app-integrations.md#receive-a-chat-message) receives chat messages through the app your users already have connected.
:::

## Prerequisites

To use the **Slack Webhook connector**, you need a Slack app in your workspace and permission to modify it. You also need the signing secret of the app, which you find in the **Basic Information** page of the app. Slack must be able to reach the URL of the connector runtime.

<InboundConnectorBasics />

## Configuration

### Webhook configuration

Choose a reusable **Slack credential**, or configure the signing secret in the task. If you select a credential, the **Slack signing secret** property is hidden and not required.

| Property             | Type          | Required                               | Description                                                                                                                                                                                                                         | Example |
| :------------------- | :------------ | :------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Webhook ID           | String        | Yes                                    | The ID of the webhook. It becomes part of the webhook URL that you register in Slack. By default, the field is prefilled with a random value. See [activate the connector](#activate-the-connector).                                |         |
| Slack credential     | Configuration | No                                     | A reusable Slack signing secret credential. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials).                                                                                              |         |
| Slack signing secret | String        | Yes, if no **Slack credential** is set | The signing secret of your Slack app. The connector uses it to verify that incoming requests come from Slack. Learn more about [verifying requests from Slack](https://api.slack.com/authentication/verifying-requests-from-slack). |         |

### Activation

| Property                 | Type    | Required | Description                                                                                                                                                                                                                      | Example                                      |
| :----------------------- | :------ | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------- |
| Activation condition     | String  | No       | A FEEL condition that defines when a request triggers the connector. Leave it empty to catch all events. Learn more about [activation conditions](/components/connectors/use-connectors/index.md#activation).                    | `=(request.body.event.type = "app_mention")` |
| Consume unmatched events | Boolean | Yes      | Whether the connector consumes requests that don't match the activation condition and returns a success response. It is selected by default. Clear it to reject unmatched requests. Not available for the plain **Start Event**. |                                              |

Use the following activation conditions as examples:

- To trigger the connector for every `app_mention` event: `=(request.body.event.type = "app_mention")`.
- To trigger the connector for every `/test` slash command: `=(connectorData.command = "/test")`.

### Correlation

The **Correlation** section configures message correlation. It isn't available for the plain **Start Event** template, because plain start events are triggered by process instance creation and don't rely on message correlation.

| Property                        | Type     | Required | Description                                                                                                                                                                                                                                                                                                                | Example                    |
| :------------------------------ | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------- |
| Subprocess correlation required | Dropdown | Yes      | Whether correlation is required: **Correlation not required** or **Correlation required**. Only shown for the **Message Start Event**, where it is needed for event-based sub-processes. The default is **Correlation not required**.                                                                                      |                            |
| Correlation key (process)       | String   | Yes      | A FEEL expression that defines the correlation key of the subscription. It corresponds to the **Correlation key** of a regular message catch event. For the **Message Start Event**, it is required only if **Subprocess correlation required** is **Correlation required**.                                               | `=myCorrelationKey`        |
| Correlation key (payload)       | String   | Yes      | A FEEL expression that extracts the correlation key from the incoming message. For the **Message Start Event**, it is required only if **Subprocess correlation required** is **Correlation required**.                                                                                                                    | `=request.body.event.text` |
| Message ID expression           | String   | No       | A FEEL expression that extracts the message ID from the incoming message. The message ID is a unique identifier that Zeebe uses for message correlation and deduplication. In most cases, you don't need to set it. Learn more about [message correlation](/components/concepts/messages.md#message-correlation-overview). | `=request.body.event.text` |
| Message TTL                     | String   | No       | The time-to-live of the correlated message as an ISO 8601 duration. It defines how long Zeebe buffers the message if it can't correlate it immediately. Learn more about [message buffering](/components/concepts/messages.md#message-buffering).                                                                          | `PT1H`                     |

For example, if your process defines the correlation key in the `myCorrelationKey` process variable, and the request body contains `{"event": {"text": "12345"}}`, set the following values:

- **Correlation key (process)**: `=myCorrelationKey`
- **Correlation key (payload)**: `=request.body.event.text`

For a slash command, the form fields are available in `connectorData`. For example, when the request body contains `text=hello`, set **Correlation key (payload)** to `=connectorData.text`.

Learn more about correlation keys in the [messages guide](/components/concepts/messages.md) and in [correlation](/components/connectors/use-connectors/index.md#correlation).

## Activate the connector

When you deploy your diagram, the **Slack Webhook connector** is activated and publicly available. The URL of the connector follows this pattern:

`https://<base URL>/inbound/<webhook ID>`

- `<base URL>` is the URL of the connectors component deployment. In Camunda 8 SaaS, it typically contains your **region ID** and **cluster ID**, which you find in your client credentials on the **API** tab of your cluster.
- `<webhook ID>` is the **Webhook ID** you configured in the connector properties.

If you change the connector configuration, redeploy the BPMN diagram for the changes to take effect.

When you select an element with the **Slack Webhook connector** applied, a **Webhooks** tab appears in the properties panel. It shows the connector URL for every cluster where you deployed the diagram.

:::note
The **Webhooks** tab is only supported in Camunda Hub as part of the Camunda 8 SaaS offering.
You can still use the Slack Webhook connector in Desktop Modeler or with Camunda 8 Self-Managed.
In that case, Desktop Modeler doesn't display the connector deployments and URLs.
:::

## Configure Slack

### Subscribe to events

This is a simplified guide. For the full guide, refer to the [Slack documentation for the Events API](https://api.slack.com/apis/connections/events-api).

1. Make sure you have sufficient permissions to modify your Slack app.
2. Open the [Slack API portal](https://api.slack.com) and select your Slack app.
3. Go to **Event Subscriptions**.
4. Turn on **Enable Events**.
5. In the **Request URL** field, enter the webhook URL. You find it in the **Webhooks** tab of the properties panel of your BPMN diagram.
6. Wait until Slack shows the **Request URL** as **Verified**. This can take several seconds.
7. Select **Subscribe to bot events**.
8. Select all events you want to receive. Some messages produce several events. For example, the message `@YourBot test` generates both `app_mention` and `message` events.
9. Select **Save Changes**.
10. Install or reinstall your app in your workspace.

### Create a slash command

This is a simplified guide. For the full guide, refer to the [Slack documentation for slash commands](https://api.slack.com/interactivity/slash-commands).

1. Make sure you have sufficient permissions to modify your Slack app.
2. Open the [Slack API portal](https://api.slack.com) and select your Slack app.
3. Go to **Slash Commands**.
4. Select **Create New Command**.
5. Fill out the **Command**, **Short Description**, and **Usage Hint** fields.
6. In the **Request URL** field, enter the webhook URL. You find it in the **Webhooks** tab of the properties panel of your BPMN diagram.
7. Select **Save**.

## Output

The connector returns the incoming HTTP request. Use **Result variable** to store the request in a process variable, for example `myResultVariable`. Use **Result expression** to map specific fields into process variables with [FEEL](/components/modeler/feel/what-is-feel.md).

What the request contains depends on the kind of Slack request:

- **Events**: `request.body` contains the payload of the Slack event, and `request.headers` and `request.params` contain the HTTP headers and query parameters.
- **Slash commands**: The form fields of the command, such as `command`, `text`, and `user_id`, are available in `connectorData`.
- **Interactive messages**: The connector parses the `payload` form field that Slack sends and provides the resulting JSON object as `request.body`.

For example, the following **Result expression** extracts the sender ID and the text from an `app_mention` event:

```feel
= {
  senderId: request.body.event.user,
  text: request.body.event.text
}
```

The following **Result expression** extracts the sender ID and the text from a `/test hello` slash command:

```feel
= {
  senderId: connectorData.user_id,
  text: connectorData.text
}
```

<details>
<summary>Example of an <code>app_mention</code> event request</summary>

```
POST https://<base URL>/inbound/<webhook ID>

connection: close
content-type: application/json
content-length: 429
x-slack-request-timestamp: 1687791117
x-slack-signature: v0=aaaaaaaabbbbbbbbcccccccddddddeeeeeeffffffff
accept: application/json,*/*
accept-encoding: gzip,deflate
user-agent: Slackbot 1.0 (+https://api.slack.com/robots)
host: <base URL>

{
   "token": "XXXXXXXX",
   "team_id": "XXXXXXXX",
   "api_app_id": "XXXXXXXX",
   "event": {
      "client_msg_id": "ffb7ded2-6f55-468d-926f-cad3195c8056",
      "type": "app_mention",
      "text": "<@XXXXXXXX> say hello",
      "user": "XXXXXXXX",
      "ts": "11111111.2222222",
      "blocks": [
         {
            "type": "rich_text",
            "block_id": "rarsi",
            "elements": [
               {
                  "type": "rich_text_section",
                  "elements": [
                     {
                        "type": "user",
                        "user_id": "XXXXXXXX"
                     },
                     {
                        "type": "text",
                        "text": " say hello"
                     }
                  ]
               }
            ]
         }
      ],
      "team": "XXXXXXXX",
      "thread_ts": "1687864866.335329",
      "parent_user_id": "XXXXXXXX",
      "channel": "XXXXXXXX",
      "event_ts": "1687866358.496959"
   },
   "type": "event_callback",
   "event_id": "XXXXXXXX",
   "event_time": 1687866358,
   "authorizations": [
      {
         "enterprise_id": null,
         "team_id": "XXXXXXXX",
         "user_id": "XXXXXXXX",
         "is_bot": true,
         "is_enterprise_install": false
      }
   ],
   "is_ext_shared_channel": false,
   "event_context": "XXXXXXXX"
}
```

</details>

<details>
<summary>Example of a slash command request</summary>

The following request results from running the command `/test123 test`.

```
POST https://<base URL>/inbound/<webhook ID>

connection: close
content-type: application/x-www-form-urlencoded
content-length: 429
x-slack-request-timestamp: 1687792480
x-slack-signature: v0=aaaaaaaabbbbbbbbcccccccddddddeeeeeeffffffff
accept: application/json,*/*
accept-encoding: gzip,deflate
user-agent: Slackbot 1.0 (+https://api.slack.com/robots)
host: <base URL>

token=qQqQqQqQqQqQqQqQqQ
&team_id=T05ABCDEFG
&team_domain=yourdomain
&channel_id=C05QQQQQQ
&channel_name=channel1
&user_id=U05AAAAAAA
&user_name=your.user
&command=%2Ftest123
&text=test
&api_app_id=A05DDDDDDD
&is_enterprise_install=false
&response_url=https%3A%2F%2Fhooks.slack.com%2Fcommands%2FXXXXXXXXX%2FYYYYYYYYYYY%2FZZZZZZZZ
&trigger_id=111111111.222222222.33333333
```

</details>

## Security considerations

Slack signs each request with an HMAC and your Slack signing secret. The **Slack Webhook connector** verifies the HMAC integrity of every incoming request. Learn more about signing secrets in the [Slack documentation](https://api.slack.com/authentication/verifying-requests-from-slack).

<ErrorHandling />

## Further resources

- [Slack Events API](https://api.slack.com/apis/connections/events-api)
- [Slack slash commands](https://api.slack.com/interactivity/slash-commands)
- [Slack outbound connector](./slack-outbound.md)
