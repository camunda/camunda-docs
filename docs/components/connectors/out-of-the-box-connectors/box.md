---
id: box
sidebar_label: Box
title: Box connector
description: Create, move, upload, download, delete, and search folders and files in Box from your BPMN process.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Create folders, upload, download, move, and delete files, and search the items in your Box account from your BPMN process.

## About this connector

The Box connector is an outbound connector that integrates your process with the [Box](https://box.com/) storage API. Use it to create and delete folders, upload files from the Camunda document store, inline content, or a URL, download files, move and delete files, and search for items.

## Prerequisites

To use the Box connector, you need:

- A Box account. You can use an [enterprise account](https://www.box.com/) or create a [developer account](https://developer.box.com/).
- A [custom app](https://developer.box.com/guides/applications/app-types/custom-apps/) in your Box account. All authentication types require one, so the connector can authenticate without manual user interaction.
- The custom app authorized in the **Platform Apps Manager** section of your Box account.

Camunda recommends enabling **Generate user access tokens** under **Advanced Features** in your app configuration. This allows the connector to log in as an [app user](https://github.com/box/box-java-sdk/blob/v4.13.1/doc/authentication.md#obtaining-user-token). You can use the **User ID** shown on the overview page of your Box app console.

<OutboundConnectorBasics />

## Configuration

### Authentication

Choose a reusable **Box credential**, or select an **Authentication** type and enter the authentication details in the task.

In Camunda 8.11 and later, you can select a reusable credential in the **Box credential** field instead of entering the authentication details on each element. When you select a credential, the **Authentication** fields are hidden and the credential supplies them. A Box credential can hold **Client Credentials Enterprise**, **Client Credentials User**, or **JWT JSON Config** authentication. To use a developer token, leave the field empty and configure it on the task. For more information, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials) and [credentials](/components/hub/organization/credentials/index.md).

| Property       | Type          | Required                                  | Description                                                                                                                                                                                                                                                                                                          |
| :------------- | :------------ | :---------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Box credential | Configuration | No                                        | A reusable Box credential. If you select a credential, you don't need to configure the authentication fields in the task.                                                                                                                                                                                            |
| Authentication | Dropdown      | Yes, if no **Box credential** is selected | The authentication type: **Client Credentials Enterprise**, **Client Credentials User**, **Developer token**, or **JWT JSON Config**. The default is **Developer token**. The other fields in this section depend on the type. See the [Box authentication guide](https://developer.box.com/guides/authentication/). |

#### Client Credentials Enterprise

Authenticate with the credentials of your custom app and an enterprise ID. You must have an enterprise account with Box.

| Property      | Type   | Required | Description                                |
| :------------ | :----- | :------- | :----------------------------------------- |
| Client id     | String | Yes      | Client ID of your Box custom app.          |
| Client secret | String | Yes      | Client secret of your Box custom app.      |
| Enterprise ID | String | Yes      | The enterprise ID to authenticate against. |

#### Client Credentials User

Authenticate with the credentials of your custom app and a user ID.

| Property      | Type   | Required | Description                                         |
| :------------ | :----- | :------- | :-------------------------------------------------- |
| Client id     | String | Yes      | Client ID of your Box custom app.                   |
| Client secret | String | Yes      | Client secret of your Box custom app.               |
| User ID       | String | Yes      | The user ID of the account to authenticate against. |

#### Developer token

Authenticate with a developer token. Box developer tokens are usually valid for only 60 minutes, so use them for testing only.

| Property   | Type   | Required | Description                        |
| :--------- | :----- | :------- | :--------------------------------- |
| Access key | String | Yes      | The access key or developer token. |

#### JWT JSON Config

Authenticate with the JSON configuration file that you download from the configuration page of your Box app.

| Property    | Type   | Required | Description                                       |
| :---------- | :----- | :------- | :------------------------------------------------ |
| JSON config | String | Yes      | The content of the JSON config file, as a string. |

### Operation

| Property  | Type     | Required | Description                                                                                                                                                                                                                                                                                                                |
| :-------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operation | Dropdown | Yes      | The operation to run: [Create a folder](#create-a-folder), [Delete a folder](#delete-a-folder), [Upload a file](#upload-a-file), [Download a file](#download-a-file), [Move a file](#move-a-file), [Delete a file](#delete-a-file), or [Search](#search). The default is **Create Folder**. The other inputs depend on it. |

### Locating items in Box

Properties that take a file or folder path support two ways to locate an item:

- The **item ID**, which you find in the Box URL when you browse your items.
- The item names separated by slashes (`/`). A path that consists of only a single `/` denotes the root folder. For example, `/my-folder` points to the `my-folder` folder in the root folder, `/my/image.png` points to a file, and `/my/sub/folder` points to a folder.

## Operations

### Create a folder

Creates a new folder in your Box account.

#### Input parameters

| Property    | Type   | Required | Description                                                                          | Example                          |
| :---------- | :----- | :------- | :----------------------------------------------------------------------------------- | :------------------------------- |
| Folder name | String | Yes      | Name of the new folder.                                                              | `my-folder`                      |
| Parent path | String | Yes      | Path of the folder to create the new folder in. The default is `/`, the root folder. | `/`, `/my/parent/folders`, `123` |

:::note
This operation fails if a folder with the same name already exists, because Box only supports unique names.
:::

#### Output

The result contains the ID and type of the created folder:

```json
{ "item": { "id": "1734104173434", "type": "folder" } }
```

To get the ID of the folder, use the following **Result expression**:

```feel
={folderId: response.item.id}
```

### Delete a folder

Deletes an existing folder, optionally with all its items and subfolders.

#### Input parameters

| Property    | Type    | Required | Description                                                     | Example      |
| :---------- | :------ | :------- | :-------------------------------------------------------------- | :----------- |
| Folder path | String  | Yes      | Path of the folder to delete.                                   | `/my-folder` |
| Recursive   | Boolean | No       | Deletes all items contained by the folder. Selected by default. |              |

#### Output

The result contains the ID and type of the deleted folder, in the same format as the [Create a folder](#create-a-folder) output.

### Upload a file

Uploads a file to your Box account and creates a new file item.

#### Input parameters

| Property         | Type     | Required                      | Description                                                                                                                                                                                                                                    | Example          |
| :--------------- | :------- | :---------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- |
| Folder path      | String   | Yes                           | Path of the folder to upload the file to.                                                                                                                                                                                                      | `/upload/folder` |
| Document source  | Dropdown | Yes                           | Where the file content comes from: **Camunda Document**, **Inline Content**, or **From URL**. The default is **Camunda Document**. See [document sources](/components/document-handling/send-document-to-external-system.md#document-sources). |                  |
| Camunda document | String   | Yes, for **Camunda Document** | Reference to the Camunda document to upload.                                                                                                                                                                                                   |                  |
| Content          | String   | Yes, for **Inline Content**   | The content of the file to upload, for example built from process data.                                                                                                                                                                        |                  |
| Content type     | String   | No                            | Content type of the inline content. Shown for **Inline Content**.                                                                                                                                                                              | `text/plain`     |
| URL              | String   | Yes, for **From URL**         | URL of the file to upload.                                                                                                                                                                                                                     |                  |
| File name        | String   | No                            | Name of the uploaded file. Shown for each document source. For **Camunda Document**, the connector uses the file name of the Camunda document if you leave it empty. For the other sources, set it if the content has no file name of its own. | `my-file.png`    |

#### Output

The result contains the ID and type of the uploaded file in `item`:

```json
{ "item": { "id": "1734104173434", "type": "file" } }
```

### Download a file

Downloads a file and returns its content in the [return format](/components/document-handling/send-document-to-external-system.md#return-formats) you choose.

#### Input parameters

| Property        | Type     | Required | Description                                                                                                                       | Example        |
| :-------------- | :------- | :------- | :-------------------------------------------------------------------------------------------------------------------------------- | :------------- |
| File path       | String   | Yes      | Path of the file to download.                                                                                                     | `/my-file.png` |
| Response format | Dropdown | Yes      | How to return the downloaded content: **Document reference**, **as text**, or **as JSON**. The default is **Document reference**. |                |
| Encoding        | String   | No       | Character set to decode the content. Shown for **as text**. The default is `UTF-8`.                                               | `UTF-8`        |

Select a response format for the downloaded content:

- **Document reference**: A reference to a document created in the Camunda document store is returned in `document`.
- **as text**: The content is decoded to a string and returned in `content`.
- **as JSON**: The content is parsed as JSON and returned in `content`.

:::note
**as text** and **as JSON** return the content directly in a process variable and are subject to a size guard of approximately 1.5 MiB. Use **Document reference** for large files. **as JSON** fails the job when the content is not valid JSON.
:::

#### Output

The result contains the ID and type of the file in `item`, and the content in `document` or `content`, depending on the response format. With **Document reference**, you can reference the downloaded file using the following **Result expression**:

```feel
={download: response.document}
```

### Move a file

Moves a file into another folder.

#### Input parameters

| Property           | Type   | Required | Description                       | Example           |
| :----------------- | :----- | :------- | :-------------------------------- | :---------------- |
| File path          | String | Yes      | Path of the file to move.         | `/my-file.png`    |
| Target folder path | String | Yes      | Path of the folder to move it to. | `/another/folder` |

#### Output

The result contains the ID and type of the moved file, in the same format as the [Upload a file](#upload-a-file) output.

### Delete a file

Deletes a single file.

#### Input parameters

| Property  | Type   | Required | Description                 | Example        |
| :-------- | :----- | :------- | :-------------------------- | :------------- |
| File path | String | Yes      | Path of the file to delete. | `/my-file.png` |

#### Output

The result contains the ID and type of the deleted file, in the same format as the [Upload a file](#upload-a-file) output.

### Search

Searches the items in your Box account.

#### Input parameters

| Property              | Type     | Required | Description                                                                                                                                                                                                                | Example       |
| :-------------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ |
| Search query          | String   | Yes      | The text to search for.                                                                                                                                                                                                    | `inci`        |
| Search sort column    | String   | Yes      | The column to sort the results by. The default is `modified_at`.                                                                                                                                                           | `modified_at` |
| Search sort direction | Dropdown | No       | The sort order: **ASC** (ascending) or **DESC** (descending). The default is **DESC**.                                                                                                                                     |               |
| Search offset         | Number   | No       | The number of results to skip. The default is `0`.                                                                                                                                                                         | `10`          |
| Search limit          | Number   | No       | The maximum number of results to return, from 1 to 200. The default is `30`. If a request does not include this field, for example when it is not built from the element template, the connector returns up to 50 results. | `50`          |

#### Output

The result contains the ID and type of each matching item in `items`:

```json
{ "items": [{ "id": "1733978444906", "type": "file" }] }
```

To get the IDs of all matching items, use the following **Result expression**:

```feel
={itemIds: response.items.id}
```

<ErrorHandling />

### Box API errors

If Box rejects a request, the connector fails the job with the Box error code, or `BOX_API_ERROR` if Box returns no code. The error message contains the HTTP status and the Box request ID. To handle these errors in your process, use an [error expression](/components/connectors/use-connectors/index.md#bpmn-errors).
