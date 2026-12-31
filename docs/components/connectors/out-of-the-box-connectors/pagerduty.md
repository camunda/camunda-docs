---
id: pagerduty
title: PagerDuty connector
sidebar_label: PagerDuty
description: Create, find, and update PagerDuty incidents, request responders, and find who is on call from your BPMN process. Learn how to configure the PagerDuty connector and get started.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Connect your BPMN process with [PagerDuty](https://www.pagerduty.com/) to manage incidents and find who is on call.

## About this connector

The PagerDuty connector is an outbound connector that calls the [PagerDuty REST API v2](https://developer.pagerduty.com/api-reference/). You select an operation and fill in its fields instead of building the HTTP request yourself.

For example, use this connector to:

- Open an incident when a process step fails, and resolve it when the process recovers.
- Log process steps on an incident as notes, and keep stakeholders informed with status updates.
- Find who is on call before you assign work or ask for more responders.

The connector doesn't support the PagerDuty Events API v2, which uses a routing key for each service instead of a REST API key.

## Prerequisites

To use the PagerDuty connector, you need:

| Prerequisite           | Description                                                                                                                                                                                               |
| :--------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Camunda 8.11 or later  | The connector template requires Camunda 8.11 or later.                                                                                                                                                    |
| PagerDuty REST API key | A [general access key or a user token](https://support.pagerduty.com/main/docs/api-access-keys), stored as a [connector secret](/components/saas/clusters/manage-secrets.md) or in a reusable credential. |
| Service region         | The region that hosts your PagerDuty account, US or EU. Accounts in the EU service region sign in on a `.eu.pagerduty.com` address.                                                                       |
| PagerDuty user         | The email address of a user on the account, for the operations with a **From** field. PagerDuty records the change as made by this user.                                                                  |

A read-only general access key works for **Get incident**, **List incidents**, and **List on-calls**. The other operations require write access. A user token is limited to the permissions of the user who created it.

<OutboundConnectorBasics />

## Configuration

### Operation

Select the operation to run in the **Operation** dropdown. Each operation is described in [operations](#operations).

| Property  | Type     | Required | Description                                                                                                                                                                         | Example         |
| :-------- | :------- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------- |
| Operation | Dropdown | Yes      | One of **Create incident**, **Get incident**, **List incidents**, **Update incident**, **Add incident note**, **Post status update**, **Request responders**, or **List on-calls**. | Create incident |

### Authentication

Choose a reusable **PagerDuty API Key** credential, or enter the API key and service region in the task.

| Property             | Type          | Required    | Description                                                                                                                                                                                                                                                                       | Example                              |
| :------------------- | :------------ | :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------- |
| PagerDuty credential | Configuration | No          | A reusable **PagerDuty API Key** credential, which holds the API key and the service region. If you select a credential, the **API key** and **Service region** properties are hidden. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |                                      |
| API key              | String        | Conditional | A PagerDuty REST API key. Required if you don't select a **PagerDuty credential**. Enter only the key, because the connector adds the `Token token=` prefix that PagerDuty expects. Use a secret to avoid exposing the key.                                                       | `=camunda.secrets.PAGERDUTY_API_KEY` |
| Service region       | Dropdown      | Conditional | The region that hosts your PagerDuty account: **US** or **EU**. Defaults to **US**.                                                                                                                                                                                               | US                                   |

The **PagerDuty API Key** credential has the same two properties. In the credential, reference a secret as `camunda.secrets.NAME`, without the leading `=`.

### Retries

**Retries** defaults to `3`, with a **Retry backoff** of 30 seconds (`PT30S`).

Some operations aren't safe to repeat. If PagerDuty returns a server error (HTTP `5xx`), or the request times out or loses its connection, PagerDuty may already have applied the request. The connector handles this case as follows:

| Operation                                                    | Retried after a server error, timeout, or lost connection                                        |
| :----------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| Get incident, List incidents, Update incident, List on-calls | Yes                                                                                              |
| Create incident with an **Incident key**                     | Yes. While an incident with the same key is open on the service, PagerDuty rejects a second one. |
| Create incident without an **Incident key**                  | No                                                                                               |
| Add incident note, Post status update, Request responders    | No                                                                                               |

If the connector doesn't retry and you haven't handled the error, Camunda raises an incident. Check whether PagerDuty applied the request before you retry the job. For **Create incident**, use **List incidents** with the same **Incident key** to find the original incident: a duplicate-key rejection doesn't return a successful create result.

## Operations

Fields you leave empty aren't sent to PagerDuty.

PagerDuty IDs contain only letters and digits, for example `PWIXJZS`. Every **Incident ID** field accepts the ID of the incident or its number. Fields that take several values, such as **Assignees**, require a FEEL list.

### Create incident

Opens an incident on a PagerDuty service.

| Property             | Type     | Required | Description                                                                                                                                                                  | Example                       |
| :------------------- | :------- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------- |
| From                 | String   | Yes      | The email address of a PagerDuty user on the account.                                                                                                                        | `oncall-bot@example.com`      |
| Service ID           | String   | Yes      | The ID of the PagerDuty service the incident is for. It's the last part of the service's URL in PagerDuty.                                                                   | `PWIXJZS`                     |
| Title                | String   | Yes      | A short description of the incident. Responders see it in notifications.                                                                                                     | `Order processing is failing` |
| Urgency              | Dropdown | Yes      | **Service default**, **High**, or **Low**. High urgency notifies responders right away. Defaults to **Service default**, which uses the urgency rules of the service.        | High                          |
| Details              | Text     | No       | Details for responders, shown in the incident's description.                                                                                                                 |                               |
| Incident key         | String   | No       | A key that identifies the incident. While an incident with the same key is open on the service, PagerDuty rejects a new one, so a repeated request doesn't open a duplicate. | `order-4711`                  |
| Priority ID          | String   | No       | The ID of a priority, if priorities are enabled for the account. Enter the ID, not the priority name, such as P1.                                                            | `P53ZZH5`                     |
| Escalation policy ID | String   | No       | The escalation policy to assign instead of the service's own. Leave empty if you set **Assignees**.                                                                          | `PT20YPA`                     |
| Assignees            | FEEL     | No       | A list of user IDs to assign the incident to. Leave empty if you set **Escalation policy ID**.                                                                               | `["PXPGF42"]`                 |

### Get incident

Reads an incident, for example to branch on its status.

| Property    | Type   | Required | Description                       | Example          |
| :---------- | :----- | :------- | :-------------------------------- | :--------------- |
| Incident ID | String | Yes      | The ID or number of the incident. | `Q2LMA8KXL3DEQ5` |

### List incidents

Finds incidents by status, service, team, or incident key.

By default, PagerDuty returns only incidents created in the last month. To also find older incidents that are still open, set **Date range** to **All dates**.

| Property     | Type     | Required | Description                                                                                                                                                       | Example                         |
| :----------- | :------- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------ |
| Statuses     | FEEL     | No       | A list of the statuses to return: `triggered`, `acknowledged`, and `resolved`. Leave empty for all statuses.                                                      | `["triggered", "acknowledged"]` |
| Service IDs  | FEEL     | No       | A list of the IDs of the services whose incidents to return.                                                                                                      | `["PWIXJZS"]`                   |
| Team IDs     | FEEL     | No       | A list of the IDs of the teams whose incidents to return.                                                                                                         | `["PQ9K7I8"]`                   |
| Incident key | String   | No       | Finds the incident that **Create incident** opened with this key.                                                                                                 | `order-4711`                    |
| Date range   | Dropdown | Yes      | **Since and until** or **All dates**. Defaults to **Since and until**.                                                                                            | All dates                       |
| Since        | String   | No       | The start of the date range as an ISO 8601 date and time, at most six months before **Until**. Defaults to one month before **Until**. Ignored for **All dates**. | `2026-12-01T09:00:00Z`          |
| Until        | String   | No       | The end of the date range as an ISO 8601 date and time. Defaults to now. Ignored for **All dates**.                                                               | `2026-12-08T09:00:00Z`          |
| Limit        | Number   | No       | The number of results per page, from 1 to 100. Defaults to 25.                                                                                                    | `50`                            |
| Offset       | Number   | No       | The number of results to skip. To get the next page, add the limit to the offset while `more` in the response is `true`.                                          | `50`                            |

### Update incident

Acknowledges, resolves, or reassigns an incident.

| Property                      | Type     | Required | Description                                                                                                                                                                                                                                                       | Example                  |
| :---------------------------- | :------- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------- |
| Incident ID                   | String   | Yes      | The ID or number of the incident.                                                                                                                                                                                                                                 | `Q2LMA8KXL3DEQ5`         |
| From                          | String   | Yes      | The email address of a PagerDuty user on the account.                                                                                                                                                                                                             | `oncall-bot@example.com` |
| Status                        | Dropdown | Yes      | **Unchanged**, **Acknowledged**, or **Resolved**. Defaults to **Unchanged**. **Acknowledged** stops the escalation and reopens a resolved incident. The service's acknowledgement timeout can return the incident to triggered. **Resolved** closes the incident. | Resolved                 |
| Resolution                    | Text     | No       | A resolution note, added to the incident's log when the incident is resolved.                                                                                                                                                                                     |                          |
| Reassign to users             | FEEL     | No       | A list of user IDs to reassign the incident to. Leave empty to keep the assignees.                                                                                                                                                                                | `["PXPGF42"]`            |
| Reassign to escalation policy | String   | No       | The ID of an escalation policy to reassign the incident to.                                                                                                                                                                                                       | `PT20YPA`                |

### Add incident note

Adds a note to an incident's timeline.

| Property    | Type   | Required | Description                                           | Example                  |
| :---------- | :----- | :------- | :---------------------------------------------------- | :----------------------- |
| Incident ID | String | Yes      | The ID or number of the incident.                     | `Q2LMA8KXL3DEQ5`         |
| From        | String | Yes      | The email address of a PagerDuty user on the account. | `oncall-bot@example.com` |
| Note        | Text   | Yes      | The note to add.                                      | `Rollback started`       |

### Post status update

Sends a status update to the incident's subscribers. Your PagerDuty plan must include [stakeholder communications](https://docs.pagerduty.com/incident-management/communicate/communicate-with-stakeholders).

| Property      | Type   | Required | Description                                                                                  | Example                  |
| :------------ | :----- | :------- | :------------------------------------------------------------------------------------------- | :----------------------- |
| Incident ID   | String | Yes      | The ID or number of the incident.                                                            | `Q2LMA8KXL3DEQ5`         |
| From          | String | Yes      | The email address of a PagerDuty user on the account.                                        | `oncall-bot@example.com` |
| Message       | Text   | Yes      | The status update.                                                                           | `Rollback in progress`   |
| Email subject | String | No       | The subject of a custom HTML email. Set it together with **HTML message**.                   |                          |
| HTML message  | Text   | No       | The HTML body of a custom email to the stakeholders. Set it together with **Email subject**. |                          |

### Request responders

Asks more users or escalation policies to join an incident. Set **Users**, **Escalation policies**, or both.

If PagerDuty returns `402` (Payment Required), the account doesn't have the `coordinated_responding` ability. Use an account with access to [responder requests](https://support.pagerduty.com/main/docs/add-responders).

| Property            | Type   | Required    | Description                                                                               | Example                  |
| :------------------ | :----- | :---------- | :---------------------------------------------------------------------------------------- | :----------------------- |
| Incident ID         | String | Yes         | The ID or number of the incident.                                                         | `Q2LMA8KXL3DEQ5`         |
| Requester ID        | String | Yes         | The ID of the PagerDuty user who asks for help. PagerDuty shows the request as theirs.    | `PL1JMK5`                |
| Message             | Text   | Yes         | The message the responders receive, for example where to join.                            | `Join the incident call` |
| Users               | FEEL   | Conditional | A list of the IDs of the users to ask. Required if you don't set **Escalation policies**. | `["PJ25ZYX"]`            |
| Escalation policies | FEEL   | Conditional | A list of the IDs of the escalation policies to ask. Required if you don't set **Users**. | `["PT20YPA"]`            |

### List on-calls

Finds who is on call for a schedule, an escalation policy, or a user. To find who is on call now, leave **Since** and **Until** empty. PagerDuty returns shifts up to 90 days in the future.

| Property              | Type    | Required | Description                                                                                                                                                              | Example                |
| :-------------------- | :------ | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------- |
| Schedule IDs          | FEEL    | No       | A list of the IDs of the schedules whose on-calls to return. Add `null` to the list to also return on-calls that escalation rules target directly, outside any schedule. | `["PI7DH85"]`          |
| Escalation policy IDs | FEEL    | No       | A list of the IDs of the escalation policies whose on-calls to return.                                                                                                   | `["PT20YPA"]`          |
| User IDs              | FEEL    | No       | A list of the IDs of the users whose on-calls to return.                                                                                                                 | `["PXPGF42"]`          |
| Since                 | String  | No       | The start of the time range as an ISO 8601 date and time. Defaults to now. If you set a time in the future, also set **Until**.                                          | `2026-12-01T09:00:00Z` |
| Until                 | String  | No       | The end of the time range as an ISO 8601 date and time. Defaults to now. PagerDuty rejects a value before **Since**.                                                     | `2026-12-08T09:00:00Z` |
| Earliest only         | Boolean | No       | Returns only the earliest on-call of each user for each escalation policy and level in the time range. Defaults to `false`.                                              | `true`                 |
| Limit                 | Number  | No       | The number of results per page, from 1 to 100. Defaults to 25.                                                                                                           | `50`                   |
| Offset                | Number  | No       | The number of results to skip. To get the next page, add the limit to the offset while `more` in the response is `true`.                                                 | `50`                   |

## Output

The connector returns the JSON response of the PagerDuty API. Use the **Result variable** to store the whole response, or the **Result expression** to map specific fields into process variables. FEEL lists start at index `1`.

The following result expressions show common mappings:

| Operation          | Result expression                           |
| :----------------- | :------------------------------------------ |
| Create incident    | `={incidentId: incident.id}`                |
| Get incident       | `={status: incident.status}`                |
| List incidents     | `={incidentId: incidents[1].id}`            |
| Update incident    | `={updatedIncidentStatus: incident.status}` |
| Request responders | `={requested: responder_request.message}`   |
| List on-calls      | `={onCall: oncalls[1].user.summary}`        |

## Example: open and resolve an incident

Configure authentication on each task and set **From** to the email address of a PagerDuty user on the account. In this example, `orderId` is a string process variable.

1. When order processing fails, use **Create incident**. Set **Service ID** to your PagerDuty service ID, **Title** to `="Order " + orderId + " failed"`, and **Incident key** to `="order-" + orderId`. Set **Result expression** to `={incidentId: incident.id}` so later tasks can reference the incident.
2. When rollback starts, use **Add incident note** with **Incident ID** `=incidentId` and **Note** `Rollback started`.
3. After recovery, use **Update incident** with **Incident ID** `=incidentId` and **Status** set to **Resolved**.

<ErrorHandling />

### Error codes

If a request fails, the connector uses the HTTP status as the error code, for example `404`, or `408` if the request times out. If PagerDuty returns error details, the error message contains them, for example `PagerDuty returned 404: Not Found`. The PagerDuty response is available in `error.variables.response`.

Use the error code in the **Error expression** to handle specific errors. For example, to throw a BPMN error if an incident doesn't exist:

```feel
= if error.code = "404" then bpmnError("INCIDENT_NOT_FOUND", error.message) else null
```

If a response isn't valid JSON, the connector uses the `INVALID_RESPONSE` error code and doesn't retry the job.

## Further resources

- [PagerDuty REST API reference](https://developer.pagerduty.com/api-reference/)
- [PagerDuty API access keys](https://support.pagerduty.com/main/docs/api-access-keys)
