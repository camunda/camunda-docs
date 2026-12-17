### Output mapping

Specify the process variables that you want to map and export the AI Agent connector response into.

| Field           | Required | Description                                                                                                     |
| :-------------- | :------- | :-------------------------------------------------------------------------------------------------------------- |
| Result variable | Yes      | The process variable that holds the result of the agent. See [result variable fields](#result-variable-fields). |

Use a different result variable for every agent in your process, so that agents don't overwrite each other's results.

#### Result variable fields

The agent sets the result variable once it exits the [agent loop](/components/agentic-orchestration/ai-agents.md#how-the-agent-loop-works) with its final response. The fields of the result depend on how the [response](#response) is configured.

| Field               | Description                                                                                                                                                                           | Set when                                                                                             |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------- |
| `context`           | The updated **agent context**.                                                                                                                                                        | The **Include agent context** option is enabled.                                                     |
| `responseText`      | The last response text of the LLM.                                                                                                                                                    | The **Response Format** is `Text`.                                                                   |
| `responseJson`      | The last response text of the LLM, parsed as a JSON object. With **Parse text as JSON**, the field isn't set if the text isn't valid JSON.                                            | The **Response Format** is `JSON`, or it is `Text` and the **Parse text as JSON** option is enabled. |
| `responseMessage`   | The last assistant message of the LLM.                                                                                                                                                | The **Include assistant message** option is enabled.                                                 |
| `responseDocuments` | The documents the agent returned with `c8__return_document`, by key. See [return documents from the agent](../../../agentic-ai-aiagent-documents.md#return-documents-from-the-agent). | Document references are enabled and the agent returned at least one document.                        |
