---
id: agentic-ai-aiagent-documents
sidebar_label: Document support
title: AI Agent document support
description: How the AI Agent connector passes documents to the LLM, hands documents to tools, and returns documents from the agent.
---

The AI Agent connector works with [Camunda documents](/self-managed/concepts/document-handling/overview.md) in three directions:

- **Into the agent:** documents arrive in the [user prompt](./agentic-ai-aiagent-subprocess.md#user-prompt), in [tool call results](./agentic-ai-aiagent-tool-definitions.md#tool-call-responses), and in event payloads from event sub-processes.
- **To tools:** the agent passes a document it knows to a tool that declares a [document parameter](#pass-documents-to-tools).
- **Out of the agent:** the agent returns documents with its final response as [response documents](#return-documents-from-the-agent).

By default, the model sees a short _reference_ to each document instead of its content, and loads the content only when it needs it. To learn how this works from the model's point of view, see [how documents flow through an AI agent](./agentic-ai-aiagent-document-flow.md).

Agents that use the [legacy element templates](./agentic-ai-aiagent-upgrade.md) always pass the content of every document to the model and don't support document parameters or response documents.

## Supported document types

Because file type support varies by LLM provider and model, you must test your document use case with the provider you are using.

When the model receives the content of a document, the connector converts it as follows:

| File type         | Supported | Description                                                                                                                                                                        |
| :---------------- | :-------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Text              | Yes       | Text files (MIME types matching `text/*`, `application/xml`, `application/json`, or `application/yaml`) are passed as plain text content blocks.                                   |
| PDF               | Yes       | PDF files (MIME types matching `application/pdf`) are passed as base64 encoded content blocks.                                                                                     |
| Image             | Yes       | Image files (MIME types matching `image/jpeg`, `image/png`, `image/gif`, or `image/webp`) are passed as base64 encoded content blocks.                                             |
| Audio/video/other | No        | Audio and video files are not currently supported, and will result in an error if passed. All other unsupported file types not listed here will also result in an error if passed. |

An agent with document references checks the file type only when the content reaches the model. A document of an unsupported type can still be passed to a tool by reference, because the tool receives the document itself and not its content.

:::info
To learn more about storing, tracking, and managing documents in Camunda 8, see [document handling](/components/document-handling/getting-started.md).
:::

## Configure document handling

The **Documents** group of the AI Agent Sub-process and AI Agent Task element templates controls how the agent gives documents to the model.

| Field                       | Default   | Description                                                                                                                                                                                                                                                                                                               |
| :-------------------------- | :-------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Use document references** | Selected  | The model gets a short reference for each document instead of its content. It loads a document with the `c8__load_document` tool, passes it to tools, and returns it with the `c8__return_document` tool. When cleared, the model gets the full content of every document, and tools cannot take documents as parameters. |
| **User prompt delivery**    | Reference | Visible only when **Use document references** is selected. **Reference**: the model loads the content of a document of the user prompt only when it needs it. **Content**: the model gets the full content of every document with the prompt, which uses more tokens.                                                     |

Consider the following when you choose a setting:

- **Keep document references selected** when the model reads only some of the documents, when documents are large or numerous, or when the agent passes documents to tools without reading them. For example, an agent can accept a large CSV export and hand it to a processing tool without loading the CSV into the model's context window.
- **Clear document references** when you know the model must read the content of every document. This saves the extra model call that each load needs.
- **Set the user prompt delivery to Content** when the user prompt always contains documents the model must read, but you still want tools and response documents. The documents of tool call results and events are always delivered as references.

An agent reads these fields when it creates a new agent instance. Changing a field affects only agent instances that start afterward. A running agent instance keeps the document handling it started with.

:::note
When you update an element from a template version that predates document references, the update clears **Use document references** so the agent behaves as before. Select the checkbox to use the features on this page.
:::

## Documents in the user prompt

Use the [user prompt](./agentic-ai-aiagent-subprocess.md#user-prompt) **Documents** field to add a list of document references the agent can interact with. What the model receives depends on the **User prompt delivery** setting:

| Setting                                    | What the model receives                                                                                                       |
| :----------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| **Use document references**, **Reference** | A reference for each document, with its file name and type. The model calls `c8__load_document` to read the content it needs. |
| **Use document references**, **Content**   | A reference for each document, immediately followed by its content, if the document type is supported.                        |
| Document references cleared                | The content of each document, if the document type is supported.                                                              |

With **Use document references** selected, a document that appears more than once in the **Documents** list is added to the conversation only once.

When the model receives content, LLM APIs accept the user prompt as a list of content blocks. Each supported document is resolved to a corresponding content block and passed as part of the user message. For examples of how LLM providers accept document content blocks, refer to the [Anthropic](https://docs.anthropic.com/en/docs/build-with-claude/vision#base64-encoded-image-example) and [OpenAI](https://platform.openai.com/docs/guides/images-vision#giving-a-model-images-as-input) documentation.

## Documents in tool call results

[Tool call responses](./agentic-ai-aiagent-tool-definitions.md#tool-call-responses) can contain document references nested anywhere within the result structure. Event payloads of event sub-processes work the same way.

For example, a tool can return a document for the agent to work with:

- A [REST connector](/components/connectors/protocol/rest.md) tool with the **Store response** option enabled downloads a PDF document.
- A user task tool with a [Filepicker](/components/modeler/forms/form-element-library/forms-element-library-filepicker.md) form lets a person upload a document as part of a human-in-the-loop workflow.

How the model sees the documents depends on the **Use document references** setting:

- **Selected:** the tool call result shows each document as a reference, and the model can load its content or pass it to another tool.
- **Cleared:** the tool call result keeps a lightweight document reference. The resolved content of supported documents is delivered in a separate follow-up user message immediately after the tool result, allowing the model to correlate each reference with its content.

### Supported document references

An agent with document references accepts only Camunda documents. A tool call result, a user prompt, or an event that contains an external document (a URL) or an inline document (content embedded in the reference) fails with the error code [`UNSUPPORTED_DOCUMENT_REFERENCE`](#unsupported_document_reference). An agent without document references accepts all kinds of document references.

## Pass documents to tools

A tool can receive a document the agent knows. To declare a document parameter, use the [`fromAi`](../../modeler/feel/builtin-functions/feel-built-in-functions-ai-agent.md#fromaivalue-description-type) function with the type `document`:

```feel
fromAi(toolCall.report, "The report to upload.", "document")
```

For example, the following input mapping of a REST connector tool uploads the document the agent selects as multipart form data:

```feel
={
  file: fromAi(toolCall.document, "The document to upload.", "document"),
  label: "from-agent"
}
```

### What the model passes and what the tool receives

The model chooses from the documents it knows. It passes the reference it read in the conversation, a small object with the document's `type` and `id`:

```json
{
  "report": {
    "type": "camunda.agenticai.documentHandle",
    "id": "doc_0123456789ab"
  }
}
```

The connector replaces this reference with the Camunda document before the tool runs. The tool receives the document itself, the same value as a document from a start form or a connector result. You can use it wherever a Camunda document is accepted, such as in the body of a REST connector.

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
- Tools defined by gateway tool definitions, such as MCP Client and A2A Client elements, don't support document parameters, because the remote side defines their input schema.
- A running agent instance cannot start using document parameters. Start a new process instance after you change the configuration.

### What happens when the model passes an invalid value

When the model passes anything other than the reference of a known document, the agent doesn't run the tool. It answers the tool call with an error message that tells the model what to correct, so the model can try again. The error text never reaches your process as an incident.

| What the model passed                                     | Message the model receives                                                                                                                                                                                                                   |
| :-------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A document when the agent knows no documents yet          | `Parameter 'docs[1]' takes a document, but the conversation has no documents. Do not pass a document.`                                                                                                                                       |
| A reference with an id the agent doesn't know             | `Parameter 'docs[1]' has the id 'doc_000000000000', but the conversation has no document with this id. Pass the handle of a document from the conversation: a JSON object such as {"type":"camunda.agenticai.documentHandle","id":"doc_…"}.` |
| A bare id, other text, or a number instead of a reference | `Parameter 'docs[1]' must be the handle of a document from the conversation: a JSON object such as {"type":"camunda.agenticai.documentHandle","id":"doc_…"}.`                                                                                |
| A value of the wrong structure around the document        | `Parameter 'message' must be an object.` or `Parameter 'message.attachments' must be an array.`                                                                                                                                              |

The agent also accepts the reference as a JSON string, because some models send nested objects as strings.

## Return documents from the agent

An agent can return documents with its final response. This lets an agent create or process a document during its run, such as a chart generated from a large CSV file, and hand the result back to your process.

The agent returns a document with the built-in tool `c8__return_document`. The model sees this tool only when **Use document references** is selected.

| Parameter     | Required | Description                                                                                                                               |
| :------------ | :------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `key`         | Yes      | The key of the document in the response. It must start with a letter or underscore, followed by letters, digits, underscores, or hyphens. |
| `document`    | Yes      | The reference of a document the agent knows.                                                                                              |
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
        "storeId": "in-memory",
        "documentId": "350b2577-93ac-4517-b326-83d9a8d20111",
        "contentHash": "f626b523cd55f0513fa94e060584efd6ec5eb0718b15afc2040d419b7884b42a",
        "metadata": {
          "contentType": "image/png",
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

## Load documents on demand

The model reads the content of a document it knows with the built-in tool `c8__load_document`. The model sees this tool only when **Use document references** is selected.

| Parameter | Required | Description                            |
| :-------- | :------- | :------------------------------------- |
| `id`      | Yes      | The reference of the document to load. |

The tool returns the text `The content of the document follows.` together with the reference of the document. After the tool results, the agent adds a message that starts with `Content of the documents from the tool results above (added by the system):` and holds the reference and the content of each loaded document. Supported file types arrive as content blocks (see [supported document types](#supported-document-types)).

The agent adds this content to every later request for as long as the result of the `c8__load_document` call stays in the memory window.

The agent doesn't check the file type or the size of a loaded document. If the model provider can't read the document, or the document exceeds the limits of the provider, the model call fails.

:::note
The tool names `c8__load_document` and `c8__return_document` are reserved. A tool of your process with the same name fails the job with the error code `RUNTIME_TOOL_NAME_CONFLICT`.
:::

Each agent instance with document references offers both built-in tools to the model, and their definitions count as input tokens in every model call. If the agent doesn't need to load, pass, or return documents, clear **Use document references**.

## Review documents in the conversation history

The [conversation history](/components/agentic-orchestration/evaluate-agents/monitor-ai-agents.md#step-4-review-the-conversation-history) of an agent with document references shows what the model read. Each document appears as its reference, followed by the document itself. Content that the model loaded with `c8__load_document` appears as a separate entry after the tool results.

## Troubleshoot document errors

The following errors fail the job with an incident. To handle them in your process, see [error handling](./agentic-ai-aiagent-subprocess.md#error-handling). Match these errors by their error code. For `UNSUPPORTED_DOCUMENT_REFERENCE` and `DOCUMENT_ID_COLLISION`, the `error.type` of the incident names an internal exception class, which can change between versions.

### DOCUMENT_PARAMETER_NOT_SUPPORTED

**What you see:** the job fails with `DOCUMENT_PARAMETER_NOT_SUPPORTED` and a message like `Invalid tool 'Upload_A_File'. Parameter 'document' takes a document, which requires an agent instance with document reference support.`

**Why it happens:** a tool of the process uses the type `document` in `fromAi`, but the agent instance doesn't track documents. This is the case when **Use document references** is cleared, when the element uses a legacy template, or when the agent instance started before document references existed.

**How to fix it:** select **Use document references** and start a new process instance. A running agent instance keeps its document handling, so it can't use document parameters. Alternatively, remove the type `document` from the tool.

### DOCUMENT_PARAMETER_SCHEMA_INVALID

**What you see:** the job fails with `DOCUMENT_PARAMETER_SCHEMA_INVALID`. The message names the tool.

**Why it happens:** the schema of a tool uses the type `document` where no document parameter can sit, such as in an `anyOf` alternative or in a type array.

**How to fix it:** declare the document as its own parameter, the `items` of an array, or a property of an object. To accept text or a document, declare two optional parameters.

### UNSUPPORTED_DOCUMENT_REFERENCE

**What you see:** the job fails with `UNSUPPORTED_DOCUMENT_REFERENCE` and a message like `Only Camunda documents can be passed to the AI Agent, but the result of the tool 'Fetch_Report' contains an external document.` The message names the kind of document and where it entered the conversation, but never a file name or URL.

**Why it happens:** an agent instance with document references accepts only Camunda documents. The user prompt, a tool call result, or an event contained an external or inline document.

**How to fix it:** pass a Camunda document instead. For a tool that returns a file, store the file as a Camunda document, for example with the **Store response** option of the REST connector. The incident repeats on every retry until the process passes a Camunda document.

### DOCUMENT_ID_COLLISION

**What you see:** the job fails with `DOCUMENT_ID_COLLISION` and a message like `The document id 'doc_0123456789ab' is shared by two different documents, so the document cannot be told apart from the one the agent already knows.`

**Why it happens:** two different documents received the same reference id in one agent instance. This is not expected to happen in practice.

**How to fix it:** contact Camunda support if you see this error.
