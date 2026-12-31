# Compilable usage examples for case operations.
# These examples are type-checked during build to guard against API regressions.
from __future__ import annotations

from camunda_orchestration_sdk import (
    CamundaClient,
    CaseKey,
    CaseSearchQuery,
    CaseSearchQueryFilter,
    LimitBasedPagination,
)


# region SearchCases
def search_cases_example() -> None:
    client = CamundaClient()

    result = client.search_cases(
        data=CaseSearchQuery(
            filter_=CaseSearchQueryFilter(
                process_definition_id="customer-onboarding",
            ),
            page=LimitBasedPagination(limit=10),
        )
    )

    for case in result.items:
        print(f"{case.case_key}: {case.title} ({case.state})")
        for stage in case.stages:
            print(f"  Stage {stage.element_id}: {stage.state}")
    print(f"Total: {result.page.total_items}")
# endregion SearchCases


# region GetCase
def get_case_example(case_key: CaseKey) -> None:
    client = CamundaClient()

    case = client.get_case(case_key=case_key)

    print(f"{case.case_key}: {case.title} ({case.state})")
    for stage in case.stages:
        print(f"  Stage {stage.element_id}: {stage.state}")
# endregion GetCase
