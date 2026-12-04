---
id: agentic-ai-aiagent-document-flow
sidebar_label: How documents flow
title: How documents flow through an AI agent
description: Understand how an AI agent works with documents by reference, loads their content on demand, passes them to tools, and returns them.
---

When document references are used, an AI agent works with documents the way a person works with a folder of files: it knows each file by its name and type, opens a file only when it needs to read it, hands files to colleagues who can process them, and returns the files that belong in the final result.

This page explains what the agent does at each step. To configure the behavior, see [AI Agent document support](./agentic-ai-aiagent-documents.md).

## The model sees a reference, not the file

A language model has a limited context window, and every token in it costs time and money. A large PDF or CSV export can fill the window on its own.

With document references, the model doesn't receive the bytes of a document. Instead, it receives a reference: a handle that holds the file name, the file type, and the size of the document. A reference is short, so an agent can keep track of many documents at once.

The model can do four things with a reference:

1. **Read the document.** The model asks for the content when it decides it needs it.
2. **Pass the document to a tool.** The model hands the reference to a tool, and the tool receives the actual document.
3. **Return the document.** The model adds the document to the final response of the agent.
4. **Refer to the document later.** The agent remembers every document it has seen for as long as the agent runs, even after the conversation memory drops the message where the document first appeared.

## Where documents come from

A document becomes known to the agent when it enters the conversation in one of these places:

- **The user prompt.** Documents you add to the **Documents** field of the prompt.
- **A tool result.** A tool, such as a connector that downloads a file or a user task with a file picker, returns a document.
- **An event.** An event sub-process delivers a document in its payload.

In every case, the agent registers the document and the model sees its reference. For the user prompt, you can choose to send the content right away instead. See [documents in the user prompt](./agentic-ai-aiagent-documents.md#documents-in-the-user-prompt).

Only documents stored in Camunda can be used with document references. A document that is only a link to an external location, or that is embedded directly in a value, causes an incident.

## An example: analyze a large export

Consider an agent that handles a monthly sales export. A user starts the process and attaches a 40 MB CSV file.

1. **The agent receives a reference.** The model sees the file name, the type `text/csv`, and the size. It doesn't see the 40 MB of data.
2. **The model decides what to do.** It doesn't need to read the file to know that a dedicated tool can process it.
3. **The model passes the document to a tool.** It calls a tool that aggregates sales by region and gives it the reference. The tool receives the actual file and does the heavy lifting in your process.
4. **The tool returns a new document.** The tool generates a chart and returns it. The agent registers the chart, and the model sees its reference.
5. **The model returns the chart.** It adds the chart to its final response, together with a short description.
6. **Your process receives the result.** The chart is available in the response of the agent. The model never read a single row of the CSV file.

If the model needs to read some of a document, for example to check the first rows of the CSV, it loads the content on demand. The content then arrives right after the tool results, and the model can continue.

## When the model reads the content

The agent gives the model the content of a document in two cases:

- **The model asks for it.** The model loads the document when it decides it needs to read it.
- **You configured it.** If you know the model must always read the documents of the user prompt, set the user prompt delivery to **Content**. The model then receives the content together with the prompt, which saves one round trip for each document.

The model keeps the content as long as the message that asked for it, either the user prompt or the load request, stays in the memory window. If the model needs the content again later, it can load the document again.

## What can go wrong

The agent protects the process from invalid document use:

- **The model passes something that isn't a document.** If the model passes an unknown reference or an arbitrary value to a tool that expects a document, the tool doesn't run. The model receives a message that explains the problem and can try again.
- **The model can't read a file type.** The content of a document is not checked before it reaches the model provider. If the provider can't read the file type or the file is too large, the model call fails. Pass such documents to tools by reference instead of loading them.
- **A document isn't stored in Camunda.** The agent stops with an incident, because it can only keep track of Camunda documents.

For error codes and fixes, see [troubleshoot document errors](./agentic-ai-aiagent-documents.md#troubleshoot-document-errors).

## Choose between references and content

| Use document references when...                          | Clear document references when...                                    |
| :------------------------------------------------------- | :------------------------------------------------------------------- |
| Documents are large or numerous.                         | The model must read every document anyway.                           |
| The model reads only some of the documents.              | The agent has no tools that take documents and returns no documents. |
| Tools process documents and the model only orchestrates. | You want the simplest setup with the least model calls.              |
| The agent returns documents with its final response.     |                                                                      |
