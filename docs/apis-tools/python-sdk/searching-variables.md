---
id: searching-variables
title: Searching Variables
sidebar_label: Searching Variables
sidebar_position: 12
mdx:
  format: md
---

# Searching Variables

`search_variables` returns a list of items, each with a name and a JSON-encoded value. Call `to_variable_dict()` on the result to get a `dict[str, Any]` of variable name to decoded value. It works the same on `CamundaClient` and `CamundaAsyncClient`:

<!-- snippet-source: examples/readme.py | regions: ReadmeVariableDict -->

```python
from camunda_orchestration_sdk import (
    CamundaClient,
    VariableSearchQuery,
    VariableSearchQueryFilter,
)

with CamundaClient() as client:
    result = client.search_variables(
        data=VariableSearchQuery(
            filter_=VariableSearchQueryFilter(
                process_instance_key=process_instance_key,
                # Process-level variables only: their scope is the process instance.
                scope_key=process_instance_key,
            )
        ),
        # Long values are truncated by default; request them in full.
        truncate_values=False,
    )

    variables = result.to_variable_dict()
    print(variables.get("orderId"))
```

The dictionary covers only the page of results that was returned, not every match of the search. It raises an error rather than return a wrong or partial value (import these from `camunda_orchestration_sdk.runtime`):

| Error                          | Cause                                                      | What to do                                 |
| ------------------------------ | ---------------------------------------------------------- | ------------------------------------------ |
| `VariableScopeCollisionError`  | The page has the same variable name in more than one scope | Set `scope_key` in the search filter       |
| `VariableTruncatedError`       | The server truncated the value                             | Pass `truncate_values=False` to the search |
| `VariableDeserializationError` | The value is not valid JSON                                | Read the raw value from `result.items`     |

For typed access, use `search_variables_as_dto`. You give it a Pydantic model; it fetches only the variables the model declares, across all pages, and `.validate()` returns an instance of the model.
