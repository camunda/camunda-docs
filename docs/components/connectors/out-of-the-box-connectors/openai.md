---
id: openai
title: OpenAI connector
sidebar_label: OpenAI
description: Send chat completion and moderation requests to OpenAI from your BPMN process using the OpenAI connector.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Use the OpenAI connector to generate chat completions with [ChatGPT](https://platform.openai.com/docs/guides/chat/chat-completions-beta) or classify text with the [Moderation API](https://platform.openai.com/docs/guides/moderation/moderation) from your BPMN process.

## About this connector

The **OpenAI connector** is an outbound connector that calls the OpenAI API. It supports two operations: **Chat** generates a response from a language model, and **Moderation** checks text for content that violates OpenAI policies. The connector reuses the base implementation of the [REST connector](/components/connectors/protocol/rest.md) with an element template that is preconfigured for OpenAI.

For example, use this connector to translate or summarize text in a process, or to check user input with the Moderation API before you process it further.

## Prerequisites

To use the **OpenAI connector**, create an OpenAI account and create an API key. Refer to the [OpenAI Platform](https://platform.openai.com/docs/quickstart) documentation for a detailed setup guide.

:::note
Use secrets to avoid exposing your sensitive data, such as your OpenAI API key, as plain text. Follow our documentation on [managing secrets](/components/saas/clusters/manage-secrets.md) to learn more.
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

Select a reusable OpenAI credential, or enter the API key on the element.

| Property                  | Type          | Required    | Description                                                                                                                                                                                                                                              | Example                      |
| :------------------------ | :------------ | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------- |
| Authentication credential | Configuration | No          | A reusable OpenAI credential. Available from Camunda 8.11. If you select a credential, it supplies the API key and the **OpenAI API key** property is hidden. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |                              |
| OpenAI API key            | String        | Conditional | Your OpenAI API key. Create a secret for the key to avoid exposing it in the BPMN XML. Required if you don't select an **Authentication credential**. See [create a connector secret](#create-a-connector-secret).                                       | `{{secrets.OPENAI_API_KEY}}` |
| Organization              | String        | No          | The identifier of your OpenAI organization. Use it if you are a member of multiple organizations. See the [OpenAI organization documentation](https://platform.openai.com/docs/api-reference/requesting-organization).                                   |                              |

#### Create a connector secret

Keep your **OpenAI API key** safe and avoid exposing it in the BPMN XML file by creating a secret:

1. Follow our [guide for creating secrets](/components/saas/clusters/manage-secrets.md).
2. Name your secret, for example `OPENAI_API_KEY`.
3. Set the **OpenAI API key** property to the secret, for example `{{secrets.OPENAI_API_KEY}}`.

### Advanced

| Property           | Type   | Required | Description                                                                                                                                        | Example |
| :----------------- | :----- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Connection timeout | String | No       | The time in seconds to wait to establish a connection, or `0` for an infinite timeout. The default is `30`. Supports FEEL expressions and secrets. | `30`    |

### Use a reusable credential

In Camunda 8.11 and later, you can select a reusable credential in the **Authentication credential** field instead of entering the API key on each element. When you select a credential, the **OpenAI API key** field is hidden, and the credential supplies it. Leave the field empty to configure authentication manually.

The **Organization** field is still set on the task.

For more information, see [using credentials](/components/connectors/use-connectors/index.md#using-credentials) and [credentials](/components/hub/organization/credentials/index.md).

## Operations

Select the operation in the **Operation** dropdown list: **Chat** or **Moderation**. The default is **Chat**.

### Chat

Send a prompt to an OpenAI chat model and return the generated response.

#### Input parameters

| Property             | Type     | Required                        | Description                                                                                                                                                                                                                                                               | Example                                    |
| :------------------- | :------- | :------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------- |
| Model                | Dropdown | Yes                             | The model to use: **GPT-3.5-turbo**, **GPT-4**, **GPT-4-turbo**, **GPT-4o**, or **Custom**. The default is **GPT-3.5-turbo**. See the [OpenAI models](https://platform.openai.com/docs/models) documentation.                                                             |                                            |
| Custom model version | Text     | Yes, if **Model** is **Custom** | The name of the model version to invoke. Use it for models that are not listed in the **Model** dropdown list.                                                                                                                                                            |                                            |
| Temperature          | Text     | Yes                             | Controls the randomness of the model output. Lower values make the output more focused and deterministic, higher values make it more random. Enter a value from `0` to `2` with up to two decimal places. Add a leading `0` for values less than `1`. The default is `1`. | `0.7`                                      |
| System message       | Text     | No                              | Initial instructions for the model that set the behavior of the assistant. Supports [FEEL](/components/modeler/feel/what-is-feel.md) expressions.                                                                                                                         | `You are a translator bot.`                |
| Chat history         | String   | No                              | A [FEEL](/components/modeler/feel/what-is-feel.md) expression that returns the previous messages or examples of the desired model behavior. See [chat history](#chat-history).                                                                                            | `= [{"role": "user", "content": "Hello"}]` |
| Prompt               | Text     | Yes                             | The input that triggers the model output. Supports [FEEL](/components/modeler/feel/what-is-feel.md) expressions.                                                                                                                                                          | `Where was it played?`                     |
| Choices to generate  | String   | Yes                             | The number of alternative answers the model returns in the API response. Enter a positive integer. The default is `1`.                                                                                                                                                    | `1`                                        |

:::note
The available models depend on your OpenAI account privileges. A model such as GPT-4 can appear as non-existing if your account has no access to it, although it is defined in the element template.
:::

##### System message

Use the **System message** to tell the model how to behave. For example, to translate the prompt instead of answering the question in it, set the **System message** to:

```text
You are a translator bot. You provide literal translation of inputs from English into German. You do not interpret the input.
```

##### Chat history

The OpenAI API doesn't store message history for ChatGPT, so you decide in your process if and how to retain the chat history. The **Chat history** property can contain the previous messages or examples of the desired behavior. For the translation example above, you can provide translation examples to make the expectations clearer.

The chat history follows the chat format described in the [OpenAI documentation](https://platform.openai.com/docs/guides/chat/introduction).

##### Example: system message, chat history, and prompt

The **System message** and **Chat history** properties are optional and give the model additional context. The **Prompt** is the actual input.

**System message**

```text
You are a helpful assistant.
```

**Chat history**

```feel
= [
{"role": "user", "content": "Who won the world series in 2020?"},
{"role": "assistant", "content": "The Los Angeles Dodgers won the World Series in 2020."}
]
```

**Prompt**

```text
Where was it played?
```

In this example, the chat history provides the context of a user asking who won the World Series in 2020 and the assistant answering that the Los Angeles Dodgers won. The prompt is the follow-up question about where the World Series took place in 2020.

Find more complex examples of prompt engineering and real-life use cases on the OpenAI [examples](https://platform.openai.com/examples) page.

#### Output

The connector returns the HTTP response of the OpenAI API with the `status`, `headers`, and `body` fields. The generated messages are in `body.choices`:

```json
{
  "status": 200,
  "headers": {
    "...": "response headers"
  },
  "body": {
    "id": "chatcmpl-6ws27w7nADFLWp7KD3dhjiUmP0kfu",
    "object": "chat.completion",
    "created": 1679488747,
    "model": "gpt-3.5-turbo-0301",
    "usage": {
      "prompt_tokens": 16,
      "completion_tokens": 79,
      "total_tokens": 95
    },
    "choices": [
      {
        "message": {
          "role": "assistant",
          "content": "ChatGPT has gained significant attention in recent years, especially with the development and advancement of Natural Language Processing (NLP) tools used in chatbots and virtual assistants."
        },
        "finish_reason": "stop",
        "index": 0
      }
    ]
  }
}
```

The **Result expression** is pre-filled with `={openAiResponse: response.body}`, which stores the response body in an `openAiResponse` process variable. To use the generated text in your process, set **Result variable** to store the whole response, or change the **Result expression** to map other fields from the response. For example, the following expression stores the text of the first choice in the `generatedText` process variable:

```feel
= {
  "generatedText": response.body.choices[1].message.content
}
```

### Moderation

Check text for content that violates OpenAI policies. Use the Moderation API to sanitize the inputs and outputs of the language model, so you can prevent policy violations and avoid displaying potentially unsafe content in your system.

#### Input parameters

| Property         | Type | Required | Description                                                                                                          | Example |
| :--------------- | :--- | :------- | :------------------------------------------------------------------------------------------------------------------- | :------ |
| Evaluation input | Text | Yes      | The text to classify with the Moderation API. Supports [FEEL](/components/modeler/feel/what-is-feel.md) expressions. |         |

#### Output

The connector returns the HTTP response of the OpenAI API with the `status`, `headers`, and `body` fields. The `body.results` list contains the evaluation result broken down by violation categories. To learn more about the Moderation output, see the [OpenAI documentation](https://platform.openai.com/docs/guides/moderation/moderation).

```json
{
  "status": 200,
  "headers": {
    "...": "response headers"
  },
  "body": {
    "id": "modr-6wtH8E1f2W533qdQAzq8dUpmKRVCV",
    "model": "text-moderation-004",
    "results": [
      {
        "flagged": false,
        "categories": {
          "sexual": false,
          "hate": false,
          "violence": false,
          "self-harm": false,
          "sexual/minors": false,
          "hate/threatening": false,
          "violence/graphic": false
        },
        "category_scores": {
          "sexual": 1.0084246241603978e-5,
          "hate": 5.5422344303224236e-5,
          "violence": 8.184280159184709e-5,
          "self-harm": 1.3117542607687938e-7,
          "sexual/minors": 4.457491709075612e-9,
          "hate/threatening": 9.144552337581047e-10,
          "violence/graphic": 1.770446012017146e-8
        }
      }
    ]
  }
}
```

The **Result expression** is pre-filled with `={openAiResponse: response.body}`, which stores the response body in an `openAiResponse` process variable. To store only whether the input was flagged, use the following **Result expression**:

```feel
= {
  "flagged": response.body.results[1].flagged
}
```

<ErrorHandling />

## Further resources

- [OpenAI Platform documentation](https://platform.openai.com/docs/quickstart)
- [OpenAI models](https://platform.openai.com/docs/models)
