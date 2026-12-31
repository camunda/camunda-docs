---
id: intercom
title: Intercom connector
sidebar_label: Intercom
description: Create and update Intercom contacts, send messages, manage conversations, and create and update tickets from your BPMN process. Learn how to configure the Intercom connector and get started.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Connect your BPMN process with [Intercom](https://www.intercom.com/) to manage contacts, message customers, work on conversations, and track cases as tickets.

## About this connector

The Intercom connector is an outbound protocol connector built on top of the [REST connector](/components/connectors/protocol/rest.md). It calls the [Intercom REST API](https://developers.intercom.com/docs/references/rest-api/api.intercom.io) for you, so you select an operation and fill in its fields instead of building the HTTP request yourself.

For example, use this connector to:

- Register a customer with **Create contact** and keep the onboarding status in sync with **Update contact**.
- Read a conversation with **Get conversation**, pass it to an [AI agent](/components/connectors/out-of-the-box-connectors/agentic-ai-aiagent.md), and then answer with **Reply to conversation** or route it with **Manage conversation**.
- Open a ticket for back-office work with **Create ticket**, and set its state with **Update ticket** as the process moves on.

Every request sends the Intercom API version `2.18` in the `Intercom-Version` header, so responses don't depend on the API version set on your Intercom app.

## Prerequisites

To use the Intercom connector, you need:

| Prerequisite          | Description                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Camunda 8.11 or later | The connector template requires Camunda 8.11 or later.                                                                                                                                                                                                                                                                                                                                                                                      |
| Intercom access token | The access token of an Intercom app, from the app's **Authentication** page in the [Intercom Developer Hub](https://developers.intercom.com/docs/build-an-integration/learn-more/authentication). The app needs the permissions of the operations you use, such as reading and writing users, conversations, and tickets. Store the token as a [connector secret](/components/saas/clusters/manage-secrets.md) or in a reusable credential. |
| Workspace region      | The region that hosts your Intercom workspace: US, Europe, or Australia. A workspace in Europe or Australia has the address `app.eu.intercom.com` or `app.au.intercom.com`.                                                                                                                                                                                                                                                                 |
| Admin ID              | **Send message**, **Reply to conversation**, and **Manage conversation** act as an Intercom admin (teammate). See [find Intercom IDs](#find-intercom-ids).                                                                                                                                                                                                                                                                                  |

:::note
Use secrets to avoid exposing your Intercom access token as plain text. Refer to our documentation on [managing secrets](/components/saas/clusters/manage-secrets.md) to learn more.
:::

<OutboundConnectorBasics />

## Configuration

### Operation

Select the operation to run in the **Operation** dropdown. Each operation is described in [operations](#operations).

| Property  | Type     | Required | Description                                                                                                                                                                                                                                                              | Example        |
| :-------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------- |
| Operation | Dropdown | Yes      | One of **Create contact**, **Search contacts**, **Update contact**, **Add contact note**, **Send message**, **Get conversation**, **Search conversations**, **Reply to conversation**, **Manage conversation**, **Create ticket**, **Get ticket**, or **Update ticket**. | Create contact |

### Authentication

Choose a reusable **Intercom Authentication** credential, or enter an access token and the region in the task. The connector sends the token as a bearer token.

| Property                  | Type          | Required    | Description                                                                                                                                                                                                                                                                       | Example                      |
| :------------------------ | :------------ | :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------- |
| Authentication credential | Configuration | No          | A reusable **Intercom Authentication** credential, which holds the region and the access token. If you select a credential, the **Access token** and **Region** properties are hidden. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |                              |
| Access token              | String        | Conditional | The access token of your Intercom app. Required if you don't select an **Authentication credential**. Use a secret to avoid exposing the token.                                                                                                                                   | `{{secrets.INTERCOM_TOKEN}}` |
| Region                    | Dropdown      | Conditional | **US**, **Europe**, or **Australia**: where your Intercom workspace is hosted. Defaults to **US**. Shown if you don't select an **Authentication credential**.                                                                                                                    | US                           |

The **Intercom Authentication** credential has the same two properties: **Region** and **Access token**. The region selects the API host, so you never enter a URL.

### Timeouts

The template doesn't set timeouts, so the connector uses the REST connector defaults: 20 seconds to establish a connection and 20 seconds to read the response. See [network communication timeouts](/components/connectors/protocol/rest.md#network-communication-timeouts).

### Retries

**Retries** defaults to `0`, because a retried **Create contact**, **Add contact note**, **Send message**, **Reply to conversation**, or **Create ticket** does it twice. Only increase the retries if a repeated request is acceptable for your use case.

## Operations

Fields you leave empty aren't sent to Intercom.

All ID fields take the Intercom ID that the API returns, for example the `id` of a contact from **Create contact** or **Search contacts**. They also accept a FEEL expression, such as `=contactId`.

Intercom returns names and emails HTML-escaped, for example `&` as `&amp;`. Only **Search contacts** can return them as stored. See [names and emails in responses](#names-and-emails-in-responses).

### Create contact

Creates a user or a lead. Uses the Intercom API operation **Create contact**.

A user needs an **Email** or an **External ID**. A lead needs neither. If a user with the same email or external ID already exists, Intercom returns HTTP `409`, and the error message holds the ID of the existing contact.

#### Input parameters

| Property          | Type     | Required    | Description                                                                                                                                            | Example                                       |
| :---------------- | :------- | :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------- |
| Role              | Dropdown | Yes         | **User**, a customer with an account, or **Lead**, a prospect. Defaults to **User**.                                                                   | User                                          |
| Email             | String   | Conditional | The email address of the contact. A user needs an email or an external ID.                                                                             | `ada@example.com`                             |
| External ID       | String   | Conditional | Your own unique ID for the contact, for example the customer ID in your CRM. Shown for users only: Intercom ignores it for a lead and assigns its own. | `C-42`                                        |
| Name              | String   | No          | The full name of the contact.                                                                                                                          | `Ada Lovelace`                                |
| Phone             | String   | No          | The phone number of the contact.                                                                                                                       | `+14155550123`                                |
| Custom attributes | Text     | No          | Custom attributes as a FEEL context, keyed by attribute name. Create the attributes in Intercom first: Intercom rejects attributes it doesn't know.    | `={onboarding_status: "started", plan: plan}` |

### Search contacts

Finds contacts that match a query. Uses the Intercom API operation **Search contacts**.

To read one contact, search by `id` or `external_id`, for example `={field: "id", operator: "=", value: contactId}`.

Intercom's search index can lag by a few minutes, so a contact you created or changed just before may be missing from the results. Exact matches (`=`) on `email`, `external_id`, or `id` find it at once.

#### Input parameters

| Property         | Type     | Required | Description                                                                                                                                                                                                                                                                                                               | Example                                                  |
| :--------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------- |
| Query            | Text     | Yes      | The search query as a FEEL context: a filter with `field`, `operator`, and `value`, or `operator: "AND"` or `"OR"` with a list of filters as `value`. See the Intercom [search reference](https://developers.intercom.com/docs/references/rest-api/api.intercom.io/contacts/searchcontacts) for the fields and operators. | `={field: "email", operator: "=", value: customerEmail}` |
| Results per page | Number   | No       | The number of results per page, up to 150. Defaults to 50.                                                                                                                                                                                                                                                                | `20`                                                     |
| Start cursor     | String   | No       | Leave empty for the first page. For the next page, use `pages.next.starting_after` of the previous response.                                                                                                                                                                                                              |                                                          |
| Names and emails | Dropdown | Yes      | **As stored** or **HTML-escaped**. Defaults to **As stored**. See [names and emails in responses](#names-and-emails-in-responses).                                                                                                                                                                                        | As stored                                                |

To combine filters, for example to find a contact by email that is a user:

```feel
={operator: "AND", value: [
  {field: "email", operator: "=", value: customerEmail},
  {field: "role", operator: "=", value: "user"}
]}
```

### Update contact

Changes the fields of a contact. Uses the Intercom API operation **Update a contact**.

Fields you leave empty keep their current values. To clear a custom attribute, set it to `null`, for example `={onboarding_status: null}`.

#### Input parameters

| Property          | Type   | Required | Description                                                                                                             | Example                             |
| :---------------- | :----- | :------- | :---------------------------------------------------------------------------------------------------------------------- | :---------------------------------- |
| Contact ID        | String | Yes      | The Intercom ID of the contact. Not your external ID.                                                                   | `6762f0ad1bb69f9f2193bb62`          |
| Email             | String | No       | The new email address. Intercom doesn't check that the email is unique: another user may already have it.               | `ada@example.com`                   |
| External ID       | String | No       | Your own unique ID for the contact. Users only: Intercom ignores it for a lead, without an error.                       | `C-42`                              |
| Name              | String | No       | The new full name.                                                                                                      | `Ada Lovelace`                      |
| Phone             | String | No       | The new phone number.                                                                                                   | `+14155550123`                      |
| Custom attributes | Text   | No       | The custom attributes to change as a FEEL context, keyed by attribute name. Attributes you leave out keep their values. | `={onboarding_status: "completed"}` |

### Add contact note

Adds a note to a contact, for example to record a process outcome. Uses the Intercom API operation **Create a note**.

#### Input parameters

| Property        | Type   | Required | Description                                                                                 | Example                    |
| :-------------- | :----- | :------- | :------------------------------------------------------------------------------------------ | :------------------------- |
| Contact ID      | String | Yes      | The Intercom ID of the contact.                                                             | `6762f0ad1bb69f9f2193bb62` |
| Note            | Text   | Yes      | The text of the note. Some HTML is accepted.                                                | `Onboarding completed`     |
| Author admin ID | String | No       | The ID of the admin shown as the author. Defaults to the admin the access token belongs to. | `991267459`                |

### Send message

Sends an in-app message or an email to a contact. Uses the Intercom API operation **Create a message**.

:::note
Intercom developer workspaces can't send email: Intercom returns HTTP `400` with `This email was not sent`. Use a production workspace for email messages.
:::

#### Input parameters

| Property             | Type     | Required    | Description                                                                                                             | Example                    |
| :------------------- | :------- | :---------- | :---------------------------------------------------------------------------------------------------------------------- | :------------------------- |
| Message type         | Dropdown | Yes         | **In-app**, shown in the Intercom Messenger, or **Email**, sent to the contact's email address. Defaults to **In-app**. | In-app                     |
| Sender admin ID      | String   | Yes         | The ID of the admin who sends the message.                                                                              | `991267459`                |
| Recipient contact ID | String   | Yes         | The Intercom ID of the contact to send the message to, a user or a lead.                                                | `6762f0ad1bb69f9f2193bb62` |
| Subject              | String   | Conditional | The subject of the email. Required for **Email**, and shown only for it.                                                | `Your order shipped`       |
| Email style          | Dropdown | Conditional | **Plain** or **Personal**, which shows the sender's name and avatar. Defaults to **Plain**. Shown only for **Email**.   | Plain                      |
| Message              | Text     | Yes         | The message, as HTML or plain text.                                                                                     | `Your order is on its way` |

### Get conversation

Returns a conversation with its parts. Uses the Intercom API operation **Retrieve a conversation**.

The first message is in `response.body.source.body`, and the replies and notes are in `response.body.conversation_parts.conversation_parts`. The response holds the 500 most recent conversation parts. Older parts are left out.

#### Input parameters

| Property        | Type     | Required | Description                                                                                                                                                          | Example           |
| :-------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------- |
| Conversation ID | String   | Yes      | The `id` of the conversation, as **Search conversations** returns it.                                                                                                | `215467493583812` |
| Message format  | Dropdown | Yes      | **HTML** or **Plain text**. Defaults to **HTML**. **Plain text** removes the HTML and keeps links as `label (url)`, for example to pass the messages to an AI agent. | Plain text        |

### Search conversations

Finds conversations that match a query. Uses the Intercom API operation **Search conversations**.

The results are in `response.body.conversations`. A new conversation can take a few seconds to appear in the results.

#### Input parameters

| Property         | Type   | Required | Description                                                                                                                                                                                                                                                      | Example    |
| :--------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------- |
| Query            | Text   | Yes      | The search query as a FEEL context, in the same format as for **Search contacts**. See the Intercom [search reference](https://developers.intercom.com/docs/references/rest-api/api.intercom.io/conversations/searchconversations) for the fields and operators. | See below. |
| Results per page | Number | No       | The number of results per page, up to 150. Defaults to 50.                                                                                                                                                                                                       | `20`       |
| Start cursor     | String | No       | Leave empty for the first page. For the next page, use `pages.next.starting_after` of the previous response.                                                                                                                                                     |            |

For example, to find the open conversations of a contact, where `contactId` is a process variable:

```feel
={operator: "AND", value: [
  {field: "contact_ids", operator: "=", value: contactId},
  {field: "state", operator: "=", value: "open"}
]}
```

### Reply to conversation

Adds a reply or an internal note to a conversation, written by an admin. Uses the Intercom API operation **Reply to a conversation**.

A reply to a closed conversation opens it again.

#### Input parameters

| Property        | Type     | Required | Description                                                                                                                   | Example                     |
| :-------------- | :------- | :------- | :---------------------------------------------------------------------------------------------------------------------------- | :-------------------------- |
| Conversation ID | String   | Yes      | The `id` of the conversation.                                                                                                 | `215467493583812`           |
| Reply type      | Dropdown | Yes      | **Reply to customer**, sent to the customer, or **Internal note**, visible to admins only. Defaults to **Reply to customer**. | Internal note               |
| Admin ID        | String   | Yes      | The ID of the admin who writes the reply.                                                                                     | `991267459`                 |
| Reply           | Text     | Yes      | The reply, as HTML or plain text.                                                                                             | `Your refund was approved.` |

### Manage conversation

Assigns, closes, snoozes, or opens a conversation. Uses the Intercom API operation **Manage a conversation**.

To assign a conversation, enter the ID of an admin or a team in **Assignee ID**: Intercom tells which from the ID. Assigning a team removes the assigned admin. Assigning an admin keeps the team. Use `0` to unassign both.

#### Input parameters

| Property        | Type     | Required    | Description                                                                                                                                                                    | Example           |
| :-------------- | :------- | :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------- |
| Conversation ID | String   | Yes         | The `id` of the conversation.                                                                                                                                                  | `215467493583812` |
| Action          | Dropdown | Yes         | **Assign**, **Close**, **Snooze**, or **Open**. Defaults to **Assign**.                                                                                                        | Close             |
| Admin ID        | String   | Yes         | The ID of the admin who performs the action.                                                                                                                                   | `991267459`       |
| Assignee ID     | String   | Conditional | The ID of the admin or team to assign the conversation to, or `0` to unassign it. Required for **Assign**, and shown only for it.                                              | `814860`          |
| Snooze until    | Number   | Conditional | When the conversation opens again, as a Unix timestamp in seconds. Required for **Snooze**, and shown only for it. Intercom rejects a time in the past. See the example below. | `1767225600`      |
| Message         | Text     | No          | A message to leave in the conversation, as HTML or plain text. Shown for **Assign** and **Close**.                                                                             | `Over to billing` |

For example, to snooze for one day from now, enable FEEL in **Snooze until**. Intercom rejects a FEEL date and time such as `now() + duration("P1D")`, so convert it to Unix seconds:

```feel
=floor((now() + duration("P1D") - date and time("1970-01-01T00:00:00Z")) / duration("PT1S"))
```

### Create ticket

Opens a ticket. Uses the Intercom API operation **Create a ticket**.

#### Input parameters

| Property          | Type   | Required    | Description                                                                                                                                                                                                                                                 | Example                     |
| :---------------- | :----- | :---------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------- |
| Ticket type ID    | String | Yes         | The ID of the ticket type. See [find Intercom IDs](#find-intercom-ids).                                                                                                                                                                                     | `1234`                      |
| Contacts          | Text   | Conditional | The contact the ticket is about, as a FEEL list with one item: `{id: ...}`, `{external_id: ...}`, or `{email: ...}`. An email that Intercom doesn't know creates a contact. Required for Customer and Back-office tickets. Leave empty for Tracker tickets. | `=[{email: customerEmail}]` |
| Ticket attributes | Text   | No          | Ticket attributes as a FEEL context, keyed by attribute name. See [ticket attributes](#ticket-attributes).                                                                                                                                                  | See below.                  |

For example, where `orderId` and `reason` are process variables:

```feel
={"_default_title_": "Refund for order " + string(orderId), "_default_description_": reason}
```

### Get ticket

Returns a ticket, for example to branch on its state. Uses the Intercom API operation **Retrieve a ticket**.

The state is in `response.body.ticket_state`, for example `response.body.ticket_state.category`.

#### Input parameters

| Property  | Type   | Required | Description                                                                                                 | Example |
| :-------- | :----- | :------- | :---------------------------------------------------------------------------------------------------------- | :------ |
| Ticket ID | String | Yes      | The `id` of the ticket, as **Create ticket** returns it. Not the ticket number shown in the Intercom inbox. | `42`    |

### Update ticket

Changes the state, assignee, or attributes of a ticket. Uses the Intercom API operation **Update a ticket**.

Setting the state the ticket already has fails with HTTP `400`. Fields you leave empty keep their current values.

#### Input parameters

| Property          | Type   | Required | Description                                                                                                                                                               | Example                                   |
| :---------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------- |
| Ticket ID         | String | Yes      | The `id` of the ticket.                                                                                                                                                   | `42`                                      |
| Ticket state ID   | String | No       | The ID of the new state. The ticket type lists its states. See [find Intercom IDs](#find-intercom-ids).                                                                   | `7493`                                    |
| Ticket attributes | Text   | No       | The ticket attributes to change as a FEEL context. Attributes you leave out keep their values, and `null` clears one. See [ticket attributes](#ticket-attributes).        | `={"_default_title_": "Refund approved"}` |
| Assignee ID       | String | No       | The ID of an admin or a team: Intercom tells which from the ID. Assigning a team removes the assigned admin. Assigning an admin keeps the team. Use `0` to unassign both. | `814860`                                  |
| Admin ID          | String | No       | The ID of the admin who makes the change. Intercom runs workflows and records the change as this admin's.                                                                 | `991267459`                               |

### Ticket attributes

Ticket attributes are keyed by attribute name:

- Set the title and description as `_default_title_` and `_default_description_`.
- A list attribute takes the label or the ID of an option. Intercom ignores a value that matches neither, without an error.
- An attribute that isn't on the ticket type is rejected with HTTP `400`.

### Find Intercom IDs

The operations take Intercom's own IDs. To find them, call the Intercom API, for example with the [REST connector](/components/connectors/protocol/rest.md) and the same access token:

| ID                        | Where to find it                                                                                                                                                                                            |
| :------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin ID                  | [List all admins](https://developers.intercom.com/docs/references/rest-api/api.intercom.io/admins/listadmins) (`GET /admins`). The admin the token belongs to is returned by `GET /me`.                     |
| Team ID                   | [List all teams](https://developers.intercom.com/docs/references/rest-api/api.intercom.io/teams/listteams) (`GET /teams`).                                                                                  |
| Ticket type and state IDs | [List all ticket types](https://developers.intercom.com/docs/references/rest-api/api.intercom.io/ticket-types/listtickettypes) (`GET /ticket_types`). Each ticket type lists its states in `ticket_states`. |

### Names and emails in responses

Intercom stores names and emails as you send them, but returns them HTML-escaped by default, for example `Smith & Sons` as `Smith &amp; Sons`. If you send an escaped value back, Intercom stores the escaped text.

- **Search contacts** returns names and emails as stored by default. Set **Names and emails** to **HTML-escaped** to put a name into an HTML message body.
- **Create contact**, **Update contact**, and **Get ticket** always return them HTML-escaped. Don't send these values back to Intercom. To read a contact as stored, use **Search contacts** with its `id`.

## Output

The Intercom connector is built on top of the REST connector, so the response is the HTTP response of the Intercom API call. In the **Result expression**, you can use `response.status`, `response.headers`, and `response.body`. Read the [REST connector response](/components/connectors/protocol/rest.md#response) for details.

The results of **Search contacts** are in `response.body.data`, and those of **Search conversations** in `response.body.conversations`. FEEL lists start at index `1`.

The following result expressions show common mappings:

| Operation            | Result expression                                      |
| :------------------- | :----------------------------------------------------- |
| Create contact       | `={contactId: response.body.id}`                       |
| Search contacts      | `={contactId: response.body.data[1].id}`               |
| Get conversation     | `={question: response.body.source.body}`               |
| Search conversations | `={conversationId: response.body.conversations[1].id}` |
| Create ticket        | `={ticketId: response.body.id}`                        |
| Get ticket           | `={ticketState: response.body.ticket_state.category}`  |

## Example: open a ticket for a customer request

The following process finds a customer, opens a ticket, and moves it on:

1. A **Search contacts** task with the query `={field: "email", operator: "=", value: customerEmail}` and the result expression `={contactId: response.body.data[1].id}`.
2. A **Create ticket** task with **Contacts** `=[{id: contactId}]`, the ticket attributes `={"_default_title_": "Refund for order " + string(orderId)}`, and the result expression `={ticketId: response.body.id}`.
3. An **Update ticket** task with **Ticket ID** `=ticketId` and the **Ticket state ID** of the in-progress state.
4. An **Add contact note** task with **Contact ID** `=contactId` and the note `="Refund requested for order " + string(orderId)`.

<ErrorHandling />

## Further resources

- [Intercom REST API reference](https://developers.intercom.com/docs/references/rest-api/api.intercom.io)
- [Intercom authentication](https://developers.intercom.com/docs/build-an-integration/learn-more/authentication)
