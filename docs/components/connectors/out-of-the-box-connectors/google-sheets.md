---
id: google-sheets
title: Google Sheets connector
sidebar_label: Google Sheets
description: Use the Google Sheets connector to connect your BPMN service with Google Sheets.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the Google Sheets connector to create and read spreadsheets, worksheets, rows, and columns on Google Drive from your BPMN process.

## About this connector

The **Google Sheets connector** is an outbound connector that allows you to work with an existing or new spreadsheet on [Google Drive](https://drive.google.com/) from your BPMN process. For example, use this connector to append a row with order data to a spreadsheet, or to read the data of a worksheet into a process variable.

The connector supports the following operations:

- [Add values to spreadsheet](#add-values-to-spreadsheet)
- [Create empty column or row](#create-empty-column-or-row)
- [Create row](#create-row)
- [Create spreadsheet](#create-spreadsheet)
- [Create worksheet](#create-worksheet)
- [Delete column](#delete-column)
- [Delete worksheet](#delete-worksheet)
- [Get row by index](#get-row-by-index)
- [Get spreadsheet details](#get-spreadsheet-details)
- [Get worksheet data](#get-worksheet-data)

## Prerequisites

To use the **Google Sheets connector**, you need:

- Credentials that have permission to read, write, and create files on the Google Drive you want to use. See [Google authentication types](#google-authentication-types).
- The _Google Sheets API_ and _Google Drive API_ enabled for every client that uses the connector. You can do this in the [Google Cloud API Library](https://console.cloud.google.com/apis/library).

:::note
Use secrets to store credentials and avoid exposing sensitive information from the process.
See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

Select a reusable Google credential, or choose an authentication type and enter the authentication details on the element.

| Property                   | Type          | Required                                    | Description                                                                                                                                                                                                                                                                                                        |
| :------------------------- | :------------ | :------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Google credential          | Configuration | No                                          | A reusable Google credential. Available from Camunda 8.11. If you select a credential, it supplies the authentication details, and the **Type** property and the properties below are hidden. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials).                           |
| Type                       | Dropdown      | Conditional                                 | The authentication type: **Bearer token**, **Refresh token**, **Service account key**, or **Application default credentials (Hybrid/Self-Managed only)**. The default is **Refresh token**. Required if you don't select a **Google credential**. See [Google authentication types](#google-authentication-types). |
| Bearer token               | String        | Yes, if **Type** is **Bearer token**        | A short-lived JWT bearer token with access to Google Drive and Google Sheets.                                                                                                                                                                                                                                      |
| Client ID                  | String        | Yes, if **Type** is **Refresh token**       | The client ID of your OAuth client.                                                                                                                                                                                                                                                                                |
| Client secret              | String        | Yes, if **Type** is **Refresh token**       | The client secret of your OAuth client.                                                                                                                                                                                                                                                                            |
| Refresh token              | String        | Yes, if **Type** is **Refresh token**       | The refresh token of your OAuth client.                                                                                                                                                                                                                                                                            |
| Service account key (JSON) | String        | Yes, if **Type** is **Service account key** | The JSON key of a Google service account. Share the files or folders the connector uses with the email address of the service account. Domain-wide delegation is not supported.                                                                                                                                    |

#### Google authentication types

The **Google Sheets connector** supports four methods for authentication and authorization:

- A short-lived JWT bearer token.
- A refresh token.
- A service account key. Available from Camunda 8.11.
- Application default credentials, on a hybrid or Self-Managed connector runtime only. Available from Camunda 8.11.0-alpha3.

To authenticate with a service account key, take the following steps:

1. In the [Google Cloud Console](https://console.cloud.google.com/), create a service account and a JSON key for it. Refer to the [Google documentation](https://cloud.google.com/iam/docs/keys-create-delete) to find out more.
2. Store the full content of the JSON key as a secret in your cluster. For example, `GSHEETS_SERVICE_ACCOUNT_KEY`.
3. Share each spreadsheet the connector must access with the email address of the service account (the `client_email` value in the key file). Use the **Editor** role for operations that change the spreadsheet.
4. In the **Authentication** section, set **Type** to **Service account key**, and set **Service account key (JSON)** to the secret. For example, `{{secrets.GSHEETS_SERVICE_ACCOUNT_KEY}}`.

The connector requests the access scope it needs and renews its access token automatically. You can also select **Service account key** in a reusable Google credential.

Google supports multiple ways to obtain a bearer token and a refresh token. Refer to the [official Google OAuth documentation](https://developers.google.com/identity/protocols/oauth2) for current instructions, or see the following examples.

##### Example 1: Obtain a JWT bearer token with a service account

Use this approach only if you need a bearer token. To authenticate with a service account directly, use a service account key instead.

:::danger
The following code snippet is for demonstration purposes only and must not be used for real production systems due to
security concerns.
For production usage, follow
the [official Google guidelines](https://developers.google.com/identity/protocols/oauth2/service-account).
:::

Assuming you have created a service account and downloaded a JSON file with keys, run the following Python 3 snippet
that prints the JWT token in the terminal:

```python
import google.auth
import google.auth.transport.requests
from google.oauth2 import service_account
# Scope required by the connector
SCOPES = ['https://www.googleapis.com/auth/drive']
# File with keys
SERVICE_ACCOUNT_FILE = 'google-service-account-creds.json'
credentials = service_account.Credentials.from_service_account_file(SERVICE_ACCOUNT_FILE, scopes=SCOPES)
auth_req = google.auth.transport.requests.Request()
credentials.refresh(auth_req)
# Print token
print(credentials.token)
```

##### Example 2: Obtain bearer and refresh tokens with an OAuth client

:::danger
The following code snippet is for demonstration purposes only and must not be used for real production systems due to
security concerns.
For production usage, follow
the [official Google guidelines](https://developers.google.com/identity/protocols/oauth2/web-server).
:::

Assuming you have created an OAuth client, you can download key files from the
Google [Console](https://console.cloud.google.com/apis/credentials). Run the following Python 3 snippet that prints the
refresh token in the terminal:

```python
from google_auth_oauthlib.flow import InstalledAppFlow
import pprint

SCOPES = ['https://www.googleapis.com/auth/drive', 'https://www.googleapis.com/auth/spreadsheets']
OAUTH_KEYS = './oauth-keys.json' # path to your file with OAuth credentials

def main():
    flow = InstalledAppFlow.from_client_secrets_file(OAUTH_KEYS, SCOPES)
    creds = flow.run_local_server(port=54948)
    pprint.pprint(vars(creds))

if __name__ == "__main__":
    main()
```

##### Application default credentials

Starting from version 8.11.0-alpha3, a connector runtime that you run in a hybrid or Self-Managed setup can authenticate with Google [application default credentials](https://docs.cloud.google.com/docs/authentication/application-default-credentials). The connector uses the Google identity of the environment the connector runtime runs in, such as a [Google Kubernetes Engine (GKE)](https://cloud.google.com/kubernetes-engine) workload, so no secret is configured on the task. Where the runtime finds the credentials depends on that environment. Refer to the Google documentation to find out more.

1. Configure application default credentials in the environment of your connector runtime.
2. Share each spreadsheet the connector must access with the identity that the credentials belong to.
3. In the **Authentication** section, set **Type** to **Application default credentials (Hybrid/Self-Managed only)**.

You can also select this type in a reusable Google credential. Application default credentials are not available in SaaS: the connector refuses them when it runs on a Camunda-hosted runtime.

### Operation

| Property | Type     | Required | Description                                                                                                                   |
| :------- | :------- | :------- | :---------------------------------------------------------------------------------------------------------------------------- |
| Input    | Dropdown | Yes      | The operation to run. The default is **Create spreadsheet**. The properties in **Operation details** depend on the operation. |

## Operations

All operations return a result that you can store with the **Result variable** or **Result expression**, except [Create spreadsheet](#create-spreadsheet), [Create worksheet](#create-worksheet), and [Get spreadsheet details](#get-spreadsheet-details), which return a different shape as described in each section. Unless noted, the result contains these fields:

| Field      | Description                                                          |
| :--------- | :------------------------------------------------------------------- |
| `action`   | The action performed, for example **Delete column**.                 |
| `status`   | The status of the operation. It is `OK` when the operation succeeds. |
| `response` | The response of the operation. It is `null` unless noted otherwise.  |

### Add values to spreadsheet

Sets the value of a single cell in a worksheet.

#### Input parameters

| Property       | Type   | Required | Description                                                                                                    | Example |
| :------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------- | :------ |
| Spreadsheet ID | String | Yes      | The spreadsheet to add the value to. See [Where do I get a spreadsheet ID?](#where-do-i-get-a-spreadsheet-id). |         |
| Worksheet name | String | Yes      | The worksheet to add the value to.                                                                             |         |
| Cell ID        | String | Yes      | The target cell in ColumnRow format.                                                                           | `A1`    |
| Value          | String | Yes      | The value to add to the cell.                                                                                  |         |

#### Output

The `action` is **Add values to spreadsheet**, and the `response` is `null`.

### Create empty column or row

Adds an empty column or row to a worksheet.

#### Input parameters

| Property       | Type     | Required | Description                                                                                                                                                         |
| :------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Spreadsheet ID | String   | Yes      | The spreadsheet to add the column or row to. See [Where do I get a spreadsheet ID?](#where-do-i-get-a-spreadsheet-id).                                              |
| Worksheet ID   | Number   | Yes      | The worksheet to add the column or row to. See [Where do I get a worksheet ID?](#where-do-i-get-a-worksheet-id).                                                    |
| Dimension      | Dropdown | Yes      | What to add: **ROWS** or **COLUMNS**.                                                                                                                               |
| Start index    | Number   | No       | Where to start adding. Count starts from 0. Set both **Start index** and **End index**, or leave both empty to add a new column or row at the end of the worksheet. |
| End index      | Number   | No       | Where to stop adding. Count starts from 0. Set both **Start index** and **End index**, or leave both empty to add a new column or row at the end of the worksheet.  |

#### Output

The `action` is **Create empty column or row**, and the `response` is `null`.

### Create row

Adds a row of values to a worksheet.

#### Input parameters

| Property       | Type   | Required | Description                                                                                                                                                                                                                                   |
| :------------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spreadsheet ID | String | Yes      | The spreadsheet to add the row to. See [Where do I get a spreadsheet ID?](#where-do-i-get-a-spreadsheet-id).                                                                                                                                  |
| Worksheet name | String | Yes      | The worksheet to add the row to.                                                                                                                                                                                                              |
| Row index      | Number | No       | The row to write the values to. If you set it, the values overwrite the existing values in that row, starting from the first column. If you leave it empty, the row is appended to the end. See [What is a row index?](#what-is-a-row-index). |
| Enter values   | String | Yes      | The list of cell values to add as a new row. This property requires a [FEEL expression](../../../components/modeler/feel/language-guide/feel-expressions-introduction.md).                                                                    |

#### Output

The `action` is **Create row**, and the `response` is `null`.

### Create spreadsheet

Creates a new spreadsheet on Google Drive.

#### Input parameters

| Property         | Type   | Required | Description                                                                                                                                          |
| :--------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spreadsheet name | String | Yes      | The name of the new spreadsheet.                                                                                                                     |
| Parent folder ID | String | No       | The folder to create the spreadsheet in. If you leave it empty, the spreadsheet is created in the Google Drive root folder of the OAuth token owner. |

#### Output

The result contains the following fields:

| Field            | Description                                    |
| :--------------- | :--------------------------------------------- |
| `spreadsheetId`  | The ID of the new spreadsheet.                 |
| `spreadsheetUrl` | The human-readable URL of the new spreadsheet. |

The **Create spreadsheet** operation does not work with a service account key. Google rejects the request with `403 The caller does not have permission`. Use a bearer token or refresh token for this operation, or create the spreadsheet yourself and share it with the service account.

### Create worksheet

Creates a new worksheet in a spreadsheet.

#### Input parameters

| Property        | Type   | Required | Description                                                                                                                                                                     |
| :-------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Spreadsheet ID  | String | Yes      | The spreadsheet to create the worksheet in. See [Where do I get a spreadsheet ID?](#where-do-i-get-a-spreadsheet-id).                                                           |
| Worksheet name  | String | Yes      | The name of the new worksheet.                                                                                                                                                  |
| Worksheet index | Number | No       | The position of the new worksheet. Count starts from 0. If you leave it empty, the worksheet is added to the end. See [What is a worksheet index?](#what-is-a-worksheet-index). |

#### Output

The result contains the properties of the new worksheet, as defined by the Google [SheetProperties](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/sheets#sheetproperties) resource, for example `sheetId`, `title`, and `index`.

### Delete column

Deletes a column from a worksheet.

#### Input parameters

| Property             | Type     | Required                                | Description                                                                                                                                                                                 |
| :------------------- | :------- | :-------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Spreadsheet ID       | String   | Yes                                     | The spreadsheet to delete the column from. See [Where do I get a spreadsheet ID?](#where-do-i-get-a-spreadsheet-id).                                                                        |
| Worksheet ID         | Number   | Yes                                     | The worksheet to delete the column from. See [Where do I get a worksheet ID?](#where-do-i-get-a-worksheet-id).                                                                              |
| Index format         | Dropdown | Yes                                     | How the column is identified: **Numbers** or **Letters**. The default is **Numbers**. See [How can I define which column will be deleted?](#how-can-i-define-which-column-will-be-deleted). |
| Column numeric index | Number   | Yes, if **Index format** is **Numbers** | The numeric position of the column. Count starts from 0, so column A is 0 and column B is 1.                                                                                                |
| Column letter index  | String   | Yes, if **Index format** is **Letters** | The letter of the column, as shown at the top of the column.                                                                                                                                |

#### Output

The `action` is **Delete column**, and the `response` is `null`.

### Delete worksheet

Deletes a worksheet from a spreadsheet.

#### Input parameters

| Property       | Type   | Required | Description                                                                                                             |
| :------------- | :----- | :------- | :---------------------------------------------------------------------------------------------------------------------- |
| Spreadsheet ID | String | Yes      | The spreadsheet to delete the worksheet from. See [Where do I get a spreadsheet ID?](#where-do-i-get-a-spreadsheet-id). |
| Worksheet ID   | Number | Yes      | The worksheet to delete. See [Where do I get a worksheet ID?](#where-do-i-get-a-worksheet-id).                          |

#### Output

The `action` is **Delete worksheet**, and the `response` is `null`.

### Get row by index

Retrieves a row from a worksheet.

#### Input parameters

| Property       | Type   | Required | Description                                                                                                                           |
| :------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| Spreadsheet ID | String | Yes      | The spreadsheet to get the row from. See [Where do I get a spreadsheet ID?](#where-do-i-get-a-spreadsheet-id).                        |
| Worksheet name | String | No       | The worksheet to get the row from. If you leave it empty, the row is retrieved from the first available worksheet in the spreadsheet. |
| Row index      | Number | Yes      | The position of the row to retrieve. See [What is a row index?](#what-is-a-row-index).                                                |

#### Output

The `action` is **Get row by index**. The `response` is an array of the cell values of the row, or `null` if the row is empty.

For example, if you set the **Result variable** to `row`, the following FEEL expression returns the first cell of the row:

```feel
= row.response[1]
```

### Get spreadsheet details

Retrieves the properties of a spreadsheet.

#### Input parameters

| Property       | Type   | Required | Description                                                                                                      |
| :------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------- |
| Spreadsheet ID | String | Yes      | The spreadsheet to get the details of. See [Where do I get a spreadsheet ID?](#where-do-i-get-a-spreadsheet-id). |

#### Output

The result contains the spreadsheet properties. For details, refer to the [official Google documentation](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets#spreadsheetproperties).

### Get worksheet data

Retrieves all rows of a worksheet.

#### Input parameters

| Property       | Type   | Required | Description                                                                                                     |
| :------------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------- |
| Spreadsheet ID | String | Yes      | The spreadsheet to get the data from. See [Where do I get a spreadsheet ID?](#where-do-i-get-a-spreadsheet-id). |
| Worksheet name | String | Yes      | The worksheet to get the data from.                                                                             |

#### Output

The `action` is **Get worksheet data**. The `response` is an array of rows, where each row is an array of cell values, or `null` if the worksheet is empty.

For example, if you set the **Result variable** to `sheet`, the following FEEL expression returns the first row of the worksheet:

```feel
= sheet.response[1]
```

## Find IDs and indexes

### Where do I get a spreadsheet ID?

The spreadsheet ID is located within the URL of the Google Sheets document. Here's how to find it:

For example, if the URL looks like this:

```
https://docs.google.com/spreadsheets/d/1xhNL0a6WjZtYRHF2522FrCYUYxHve9ju-DHNkaTm9Sk/edit#gid=0
```

The spreadsheet ID is the alphanumeric string between `d/` and `/edit`, which in this case is `1xhNL0a6WjZtYRHF2522FrCYUYxHve9ju-DHNkaTm9Sk`.

### Where do I get a worksheet ID?

The Worksheet ID (also known as the gid) can be found in the same URL. Here's how to find it:

For example, if the URL looks like this:

```
https://docs.google.com/spreadsheets/d/1xhNL0a6WjZtYRHF2522FrCYUYxHve9ju-DHNkaTm9Sk/edit#gid=0
```

The worksheet ID is the number after `#gid=`, which in this case is `0`.

### What is a worksheet index?

You can define the place where a new worksheet will be created. By default, the new worksheet will be created at the end
of the worksheet. Keep in mind, **count starts from 0**. For instance, to create a new worksheet on the second
place, worksheet index should be set as **1**.

### What is a row index?

The row index is the row number shown to the left of each row in Google Sheets. Unlike the worksheet index, the start and end indexes, and the column numeric index, the row index starts from **1**, so the first row of the worksheet is row 1. Use it to read a row with **Get row by index** or to write to a row with **Create row**.

### How can I define which column will be deleted?

There are two ways to define which column to delete: by letter or by number. Set **Index format** to **Letters** and enter the letter shown at the top of the column, for example `A`. Or set **Index format** to **Numbers** and enter the numeric position of the column. Keep in mind that **count starts from 0**, so column A is 0 and column B is 1.

<ErrorHandling />

### Start and end indexes

**Error:** `Only both of the start and end indexes can be empty`

You set only one of **Start index** and **End index** for the **Create empty column or row** operation. Set both properties, or leave both empty to add a new column or row at the end of the worksheet. See [Create empty column or row](#create-empty-column-or-row).

## Further resources

- [Google OAuth documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Sheets API reference](https://developers.google.com/sheets/api/reference/rest)
