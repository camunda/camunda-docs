---
id: agentic-ai-aiagent-documents
sidebar_label: Document support
title: AI Agent document support
description: How documents flow through an AI agent, and how the AI Agent connector passes documents to the LLM, hands documents to tools, and returns documents from the agent.
---

The AI Agent connector works with [Camunda documents](/self-managed/concepts/document-handling/overview.md) in three directions:

- **Into the agent:** documents arrive in the [user prompt](./agentic-ai-aiagent-subprocess.md#user-prompt), in [tool call results](./agentic-ai-aiagent-tool-definitions.md#tool-call-responses), and in event payloads from event sub-processes.
- **To tools:** the agent passes a document it knows to a tool that declares a [document parameter](#pass-documents-to-tools).
- **Out of the agent:** the agent returns documents with its final response as [response documents](#return-documents-from-the-agent).

Agents that use the [legacy element templates](./agentic-ai-aiagent-upgrade.md#legacy-and-new-element-templates) always pass the content of every document to the model and don't support document parameters or response documents.

## How documents flow

An AI agent works with documents the way a person works with a folder of files: it knows each file by its name and type, opens a file only when it needs to read it, hands files to colleagues who can process them, and returns the files that belong in the final result.

### The model sees a reference, not the file

A large PDF or CSV export can fill the context window of the model on its own, which leaves less room for the rest of the conversation.

The model doesn't receive the bytes of a document. Instead, it receives a reference to the document: a short [document handle](#document-handles) with the file name, the file type, and the size of the document. A handle takes a few dozen tokens, no matter how large the document is, so an agent can keep track of many documents at once.

The model can do four things with a handle:

1. **Read the document.** The agent automatically adds the built-in tool `c8__load_document` to its tools. The model calls this tool when it decides it needs the content of a document.
2. **Pass the document to a tool.** The model hands the handle to a tool that declares a document parameter with the [`fromAi`](#pass-documents-to-tools) type `document`, and the tool receives the actual document.
3. **Return the document.** The model calls the built-in tool `c8__return_document` to add the document to the final response of the agent.
4. **Refer to the document later.** The agent remembers every document it has seen for as long as the agent runs, even after the conversation memory drops the message where the document first appeared.

An agent can orchestrate a workflow that involves documents without ever reading them. This saves time and tokens, and keeps the context window focused on the task.

### Where documents come from

A document becomes known to the agent when it enters the conversation in one of these places:

- **The user prompt.** Documents you add to the **Documents** field of the prompt.
- **A tool result.** A tool, such as a connector that downloads a file or a user task with a file picker, returns a document.
- **An event.** An event sub-process delivers a document in its payload.

In every case, the agent registers the document and the model sees its handle. For the user prompt, you can choose to send the content right away instead. See [documents in the user prompt](#documents-in-the-user-prompt).

With document references, the agent supports only Camunda documents. See [supported documents](#supported-documents).

### Example: analyze a large export

Consider an agent that handles a monthly sales export. A user starts the process and attaches a 5 MB CSV file.

1. **The model receives a handle.** It sees the file name, the type `text/csv`, and the size. It doesn't see the 5 MB of data.
2. **The model decides what to do.** It doesn't need to read the file to know that a dedicated tool can process it.
3. **The model passes the document to a tool.** A tool of the agent aggregates sales by region. The tool declares its file parameter with `fromAi(toolCall.export, "The sales export to aggregate.", "document")`. The model calls the tool with the handle, and the tool receives the actual file and does the heavy lifting in your process.
4. **The tool returns a new document.** The tool generates a chart and returns it. The agent registers the chart, and the model sees its handle.
5. **The model returns the chart.** It calls `c8__return_document` to add the chart to its final response, together with a short description.
6. **Your process receives the result.** The chart is available in the `responseDocuments` of the agent response.

The following diagram shows the example. Only handles reach the model. The documents themselves pass between your process, the agent, and the tool.

```mermaid
sequenceDiagram
    participant Process
    participant Agent as AI Agent
    participant Model
    participant Tool as Aggregate tool

    Process->>Agent: User prompt with the 5 MB CSV file
    Agent->>Model: Handle of the CSV file<br/>(file name, type, size)
    Model->>Agent: Call the aggregate tool<br/>with the handle
    Agent->>Tool: The CSV file
    Tool-->>Agent: Chart document
    Agent->>Model: Handle of the chart
    Model->>Agent: Call c8__return_document<br/>with the handle of the chart
    Agent-->>Process: Chart in responseDocuments
```

If the model needs to read some of a document, for example to check the first rows of the CSV, it calls `c8__load_document`. The content then arrives right after the tool results, and the model can continue.

## Document types the model can read

Because file type support varies by LLM provider and model, you must test your document use case with the provider you are using.

When the model receives the content of a document, the connector converts it as follows:

| File type         | Supported | Description                                                                                                                                                                        |
| :---------------- | :-------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Text              | Yes       | Text files (MIME types matching `text/*`, `application/xml`, `application/json`, or `application/yaml`) are passed as plain text content blocks.                                   |
| PDF               | Yes       | PDF files (MIME types matching `application/pdf`) are passed as base64 encoded content blocks.                                                                                     |
| Image             | Yes       | Image files (MIME types matching `image/jpeg`, `image/png`, `image/gif`, or `image/webp`) are passed as base64 encoded content blocks.                                             |
| Audio/video/other | No        | Audio and video files are not currently supported, and will result in an error if passed. All other unsupported file types not listed here will also result in an error if passed. |

Amazon Bedrock also supports CSV, Word, Excel, HTML, and Markdown documents.

The agent checks the file type only when the content reaches the model. A document of an unsupported type can still be passed to a tool as a handle, because the tool receives the document itself and not its content.

:::info
To learn more about storing, tracking, and managing documents in Camunda 8, see [document handling](/components/document-handling/getting-started.md).
:::

## Document handles

With document references, the model knows each document by its document handle: a small JSON object that the agent writes into the conversation in place of the document.

```json
{
  "type": "camunda.agenticai.documentHandle",
  "id": "doc_0123456789ab",
  "fileName": "sales_export.csv",
  "contentType": "text/csv",
  "size": 5242880
}
```

| Field         | Description                                  |
| :------------ | :------------------------------------------- |
| `type`        | Always `camunda.agenticai.documentHandle`.   |
| `id`          | The id of the document within the agent.     |
| `fileName`    | The file name of the document, if known.     |
| `contentType` | The MIME type of the document, if known.     |
| `size`        | The size of the document in bytes, if known. |

The `id` is specific to the AI Agent. It differs from the `documentId` of the Camunda document, and you can't use it to access the document in the document store.

The agent keeps the references of the documents it knows in the [agent context](./agentic-ai-aiagent-execution-model.md#agent-context), independent of the memory storage type and the conversation memory window. The content of the documents stays in the document store. The agent context grows with every new document reference, because the agent doesn't remove references while it runs.

To pass a document to a tool, the model uses only the `type` and the `id`. The other fields help the model decide what to do with the document without reading it.

The [conversation history](/components/agentic-orchestration/evaluate-agents/monitor-ai-agents.md#step-4-review-the-conversation-history) of an agent shows the documents of the conversation and the handles the model works with.

## Configure document handling

The AI Agent Sub-process and AI Agent Task element templates always enable document references. The model gets a [document handle](#document-handles) for each document instead of its content. It loads a document with the `c8__load_document` tool, passes it to tools, and returns it with the `c8__return_document` tool. The agent offers both built-in tools to the model, and their definitions count as input tokens in every model call. Only Camunda documents are supported, see [supported documents](#supported-documents).

:::note
The tool names `c8__load_document` and `c8__return_document` are reserved. A tool of your process with the same name fails the job with the error code `RUNTIME_TOOL_NAME_CONFLICT`.
:::

The **Document delivery** field in the **User prompt** group, below the **Documents** field, controls how the documents of the user prompt reach the model:

| Value                   | Description                                                                                                                             |
| :---------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **Reference** (default) | The documents are passed by reference. The model gets the document handle of each document and loads the content only when it needs it. |
| **Content**             | The model gets the full content of each document with the prompt, which uses more tokens.                                               |

A running agent instance keeps the document handling setting it started with. Changing the document delivery or updating the element template affects only agent instances that start afterward.

An element on an earlier version of the [new element templates](./agentic-ai-aiagent-upgrade.md#legacy-and-new-element-templates) has document references disabled until you update it. After the update, documents reach the model as handles instead of content, and the model loads the content when it needs it. See [choose the document delivery](#choose-the-document-delivery) for documents of the user prompt, and [documents in tool call results](#documents-in-tool-call-results) for documents from tools.

### Choose the document delivery

Use **Content** for an agent that analyzes every document a user attaches to the prompt. Use **Reference** for an agent that sorts incoming documents and passes each one to the right tool.

| Use **Reference** when...                                             | Use **Content** when...                                |
| :-------------------------------------------------------------------- | :----------------------------------------------------- |
| Documents are large or numerous.                                      | The model must read every document of the user prompt. |
| The model only passes the documents to tools or returns them.         | You want to save the model call that each load needs.  |
| The model provider can't read the file type of some of the documents. |                                                        |

### Supported documents

With document references, the agent supports only Camunda documents. An external or inline document in the user prompt, a tool call result, or an event fails with the error code `UNSUPPORTED_DOCUMENT_REFERENCE`. If an agent needs external or inline documents, [disable document references](#disable-document-references).

## Documents in the user prompt

Use the [user prompt](./agentic-ai-aiagent-subprocess.md#user-prompt) **Documents** field to add a list of documents the agent can interact with. What the model receives depends on the **Document delivery** setting:

| Setting                 | What the model receives                                                                              |
| :---------------------- | :--------------------------------------------------------------------------------------------------- |
| **Reference** (default) | The handle of each document. The model calls `c8__load_document` to read the content it needs.       |
| **Content**             | The handle of each document, immediately followed by its content, if the document type is supported. |

A document that appears more than once in the **Documents** list is added to the conversation only once.

When the model receives content, LLM APIs accept the user prompt as a list of content blocks. Each supported document is resolved to a corresponding content block and passed as part of the user message. For examples of how LLM providers accept document content blocks, refer to the [Anthropic](https://docs.anthropic.com/en/docs/build-with-claude/vision#base64-encoded-image-example) and [OpenAI](https://platform.openai.com/docs/guides/images-vision#giving-a-model-images-as-input) documentation.

## Documents in tool call results

[Tool call responses](./agentic-ai-aiagent-tool-definitions.md#tool-call-responses) can contain Camunda documents nested anywhere within the result structure. Event payloads of event sub-processes work the same way.

For example, a tool can return a document for the agent to work with:

- A [REST connector](/components/connectors/protocol/rest.md) tool with the **Response format** set to **Document reference** downloads a PDF document.
- A user task tool with a [Filepicker](/components/modeler/forms/form-element-library/forms-element-library-filepicker.md) form lets a person upload a document as part of a human-in-the-loop workflow.

The tool call result shows each document as its handle, and the model can load its content or pass it to another tool.

The model decides whether it needs the content of a document. If an agent must read every document that a tool returns, say so in the system prompt, for example: "Read the documents that tools return before you answer."

## Pass documents to tools

A tool can receive a document the agent knows. To declare a document parameter, use the [`fromAi`](../../modeler/feel/builtin-functions/feel-built-in-functions-ai-agent.md#fromaivalue-description-type) function with the type `document`.

For example, an [Email connector](./email-outbound.md#send-email) tool can attach a document the agent selects to an email. Select a Camunda document as the source of the **Attachment** field and use the following expression:

```feel
=fromAi(toolCall.attachment, "The document to attach to the email.", "document")
```

To let the agent attach several documents, select **Multiple** and declare an array of documents:

```feel
=fromAi(toolCall.attachments, "The documents to attach to the email.", "array", {items: {type: "document"}})
```

### What the model passes and what the tool receives

The model chooses from the documents it knows. It passes the `type` and the `id` of the [document handle](#document-handles) it read in the conversation:

```json
{
  "attachment": {
    "type": "camunda.agenticai.documentHandle",
    "id": "doc_0123456789ab"
  }
}
```

The connector replaces this handle with the Camunda document before the tool runs. The tool receives the document itself, the same value as a document from a start form or a connector result. You can use it wherever a Camunda document is accepted.

A document parameter can be the parameter itself, the `items` of an array, or a property of an object, at any depth:

```feel
fromAi(
  value: toolCall.message,
  description: "The message.",
  schema: {
    "type": "object",
    "properties": {
      "attachments": {"type": "array", "items": {"type": "document"}},
      "caption": {"type": "string"}
    }
  }
)
```

To make a document parameter optional, use the `options` parameter of `fromAi` as for any other parameter. A missing or `null` argument reaches the tool unchanged.

### Limitations of document parameters

- The type `document` works only in a parameter, in the `items` of an array, or in a property of an object. It is not supported in a union such as `anyOf`, `oneOf`, or a type array like `["string", "document"]`. To accept text or a document, declare two optional parameters. To accept several documents, declare an array.
- A running agent instance cannot start using document parameters. Start a new process instance after you change the configuration.

### What happens when the model passes an invalid value

When the model passes anything other than the handle of a known document, the agent doesn't run the tool. Instead, the agent sends an error message back to the model as the result of the tool call. No incident is raised.

The message names the parameter, explains what is wrong, and shows what a valid handle looks like. For example, the model learns that it passed an `id` the conversation doesn't contain, text instead of a handle, or a value of the wrong structure. The model can then fix the call and try again.

## Load documents on demand

The model decides on its own when it needs the content of a document. It then calls the built-in tool `c8__load_document`, which the agent adds to its tools automatically. You don't configure or call this tool.

| Parameter  | Required | Description                         |
| :--------- | :------- | :---------------------------------- |
| `document` | Yes      | The handle of the document to load. |

The tool result says that the content follows, together with the handle of the document. Not all model providers support documents in tool call results, so the agent adds the content of each loaded document in a separate message right after the tool results. Supported file types arrive as content blocks (see [document types the model can read](#document-types-the-model-can-read)).

The agent adds this content to every later request for as long as the result of the `c8__load_document` call stays in the memory window, and the content counts as input tokens in each of these requests. After the result leaves the window, the model no longer sees the content. To read the document again, the model loads it again.

## Return documents from the agent

An agent can return documents with the final response. This lets an agent create or process a document during its run, such as a chart generated from a large CSV file, and hand the result back to your process.

The model decides which documents to return and under which key. To get documents back, instruct the agent in the system prompt or the user prompt, for example: "Return the chart you create as a document with the key `sales_chart`."

The agent returns a document with the built-in tool `c8__return_document`.

| Parameter     | Required | Description                                                                                                                               |
| :------------ | :------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `key`         | Yes      | The key of the document in the response. It must start with a letter or underscore, followed by letters, digits, underscores, or hyphens. |
| `document`    | Yes      | The handle of a document the agent knows.                                                                                                 |
| `description` | No       | A short description of the document.                                                                                                      |

The model calls the tool once for each document. The agent keeps the selections for the lifetime of the agent instance:

- A call with a key that is already in use replaces the document under that key.
- A selection can't be removed.
- Every final response of the agent instance contains all documents returned so far.

### Read response documents in your process

The final response of the agent contains the field `responseDocuments`: a map from each key to the document and its optional description. Assuming the result variable is named `agent`:

```json
{
  "responseText": "I created the chart you asked for.",
  "responseDocuments": {
    "sales_chart": {
      "document": {
        "storeId": "gcp",
        "documentId": "example-document-id",
        "contentHash": "fwkhkj34843rfhfwho3297ufdsj0df09",
        "metadata": {
          "contentType": "image/png",
          "size": 48213,
          "fileName": "sales_chart.png"
        },
        "camunda.document.type": "camunda"
      },
      "description": "Sales per region, Q3"
    }
  }
}
```

Access a document with a FEEL expression, for example `agent.responseDocuments.sales_chart.document`. The field is omitted when the agent returned no documents, and an agent response with tool calls doesn't contain it. The order of the entries is not specified.

The AI Agent Task returns `responseDocuments` in the same way as part of its result variable.

## Disable document references

The provided element templates have no option to disable document references. If an agent needs the earlier document handling, do one of the following:

- Keep the element on its earlier element template version.
- Use a [custom element template](/components/connectors/custom-built-connectors/connector-templates.md) that sets the input `data.documents.references` to `false` and `data.documents.userPromptDelivery` to `content`.

Without document references, the agent works with documents as in earlier versions:

- The model gets the full content of every supported document of the user prompt. A document that appears more than once in the **Documents** list is added each time.
- The tool call result keeps the Camunda document. The content of supported documents arrives in a separate user message right after the tool results, so the model can match each document with its content.
- The agent doesn't offer the built-in tools `c8__load_document` and `c8__return_document`, and its response contains no `responseDocuments`.
- Tools can't take documents as parameters. A tool that uses the `fromAi` type `document` fails with `DOCUMENT_PARAMETER_NOT_SUPPORTED`.
- The agent can read external and inline documents.
- The document delivery must be **Content**. With **Reference**, the agent fails with the message `The document delivery "Reference" requires document references.`

## Errors

When the model passes an invalid value to a document parameter, the agent doesn't raise an incident. The model receives a message and can try again. See [what happens when the model passes an invalid value](#what-happens-when-the-model-passes-an-invalid-value).

Other document errors fail the job with an incident. See the [error codes](./agentic-ai-aiagent-subprocess.md#error-handling) of the AI Agent connector.
