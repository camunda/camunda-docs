---
id: hugging-face
title: Hugging Face connector
sidebar_label: Hugging Face
description: Interact with Hugging Face models from your BPMN process.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the Hugging Face connector to send chat messages to Hugging Face models from your BPMN process and use the generated response in your process.

## About this connector

The **Hugging Face connector** is an outbound connector that sends a chat completion request to a model available through [Hugging Face Inference Providers](https://huggingface.co/docs/inference-providers/index). For example, use this connector to summarize a text, classify a customer message, or draft a reply.

The connector is a protocol connector built on top of the **HTTP REST connector**. It sends the request to the Hugging Face router endpoint `https://router.huggingface.co/v1/chat/completions`.

## Prerequisites

To use the **Hugging Face connector**, you need:

- A Hugging Face [API key](https://huggingface.co/settings/tokens).
- A model available through [Hugging Face Inference Providers](https://huggingface.co/docs/inference-providers/index).

:::note
Use secrets to store your API key and avoid exposing it in the BPMN XML file.
See [managing secrets](/components/saas/clusters/manage-secrets.md).
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

Select a reusable Hugging Face credential, or enter an API key on the element.

| Property                  | Type          | Required                                             | Description                                                                                                                                                                                                                                                          | Example                           |
| :------------------------ | :------------ | :--------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------- |
| Authentication credential | Configuration | No                                                   | A reusable Hugging Face credential. Available from Camunda 8.11. If you select a credential, it supplies the API key and the **Hugging Face API key** property is hidden. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |                                   |
| Hugging Face API key      | String        | Yes, if no **Authentication credential** is selected | The Hugging Face API key. Create one on the [Hugging Face API tokens](https://huggingface.co/settings/tokens) page.                                                                                                                                                  | `{{secrets.HUGGING_FACE_SECRET}}` |

### Payload

| Property | Type   | Required | Description                                                                                                                                                                                                                                | Example                            |
| :------- | :----- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------- |
| Model ID | String | Yes      | The full model repository ID. Browse models on [Hugging Face](https://huggingface.co/models).                                                                                                                                              | `meta-llama/Llama-3.2-3B-Instruct` |
| Messages | Text   | Yes      | A [FEEL](/components/modeler/feel/what-is-feel.md) expression that returns the chat messages array, in the format `[{"role": "user", "content": "Your message"}]`. Use the `system` role for instructions and the `user` role for queries. |                                    |

### Advanced

| Property           | Type   | Required | Description                                                                                              | Example |
| :----------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------- | :------ |
| Connection timeout | String | No       | Timeout in seconds to establish a connection, or `0` for an infinite timeout. The default is 30 seconds. | `30`    |

## Operations

### Run inference

Send the chat messages to the model and return the generated response.

#### Input parameters

Enter the **Model ID** and **Messages** as described in [payload](#payload).

#### Output

The connector is built on top of the **HTTP REST connector**, so the response has the same structure as described in the [REST connector response](/components/connectors/protocol/rest.md#response). The generated text is in `response.body.choices[1].message.content`.

To store only the generated text, use the following **Result expression**:

```feel
={summary: response.body.choices[1].message.content}
```

## Usage example

Assume you want to summarize a text with the `meta-llama/Llama-3.2-3B-Instruct` model, and you created the `HUGGING_FACE_SECRET` secret containing your Hugging Face API key.

Consider the following input:

- **Hugging Face API key**: `{{secrets.HUGGING_FACE_SECRET}}`
- **Model ID**: `meta-llama/Llama-3.2-3B-Instruct`
- **Messages**, where `inputText` is a process variable that holds the text to summarize:

```feel
=[
  {"role": "system", "content": "Summarize the text in one sentence."},
  {"role": "user", "content": inputText}
]
```

- **Result variable**: `myHuggingFaceResponse`

The connector stores the whole HTTP response in `myHuggingFaceResponse`. To store only the generated text, use the **Result expression** shown in [output](#output).

<ErrorHandling />
