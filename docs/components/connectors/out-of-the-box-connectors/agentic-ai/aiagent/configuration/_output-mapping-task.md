### Output mapping

Specify the process variables that you want to map and export the AI Agent connector response into.

| Field             | Required | Description                                                                                                                                                                                                   |
| :---------------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Result variable   | Yes      | The process variable that holds the result of the agent. See [result variable fields](#result-variable-fields).                                                                                               |
| Result expression | No       | In addition, you can choose to unpack the content of the response into multiple process variables using the **Result expression** field, as a [FEEL Context Expression](/components/concepts/expressions.md). |

#### Result variable fields

The fields of the result depend on how the [Response](#response) is configured.

| Field               | Description                                                                                                                                                                           | Set when                                                                                             |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------- |
| `context`           | The updated **Agent Context**. Map it to a process variable and pass it back in the **Agent Context** input field if your AI agent is part of an agent loop.                          | Always.                                                                                              |
| `toolCalls`         | The tool calls of the LLM to route to the ad-hoc sub-process. An empty list in a final response.                                                                                      | Always.                                                                                              |
| `responseText`      | The last response text of the LLM.                                                                                                                                                    | The **Response Format** is `Text`.                                                                   |
| `responseJson`      | The last response text of the LLM, parsed as a JSON object. With **Parse text as JSON**, the field isn't set if the text isn't valid JSON.                                            | The **Response Format** is `JSON`, or it is `Text` and the **Parse text as JSON** option is enabled. |
| `responseMessage`   | The last assistant message of the LLM.                                                                                                                                                | The **Include assistant message** option is enabled.                                                 |
| `responseDocuments` | The documents the agent returned with `c8__return_document`, by key. See [return documents from the agent](../../../agentic-ai-aiagent-documents.md#return-documents-from-the-agent). | A final response, when document references are enabled and the agent returned at least one document. |

:::tip
To model your first AI Agent, you can use the default result variable (`agent`) and
configure the **Agent Context** as `agent.context`.

When adding a second AI Agent connector, use a
different variable name (such as `mySecondAgent`) and align the context variable accordingly (for example, `mySecondAgent.context`) to avoid interference and
unexpected results between different agents.
:::

:::info
To learn more about output mapping, see [variable/response mapping](/components/connectors/use-connectors/index.md#variable-and-response-mapping).
:::
