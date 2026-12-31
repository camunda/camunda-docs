//! Compilable usage examples for case operations.
//!
//! Region-tagged snippets are surfaced in the Camunda REST API documentation via
//! `examples/operation-map.json`, and are type-checked by `cargo build --examples`.
#![allow(dead_code, unused_variables, unused_imports)]

use camunda_orchestration_sdk::apis::case_api::{GetCaseParams, SearchCasesParams};
use camunda_orchestration_sdk::models::CaseFilter;
use camunda_orchestration_sdk::models::CaseSearchQuery;
use camunda_orchestration_sdk::models::CaseStateEnum;
use camunda_orchestration_sdk::models::CaseStateExactMatch;
use camunda_orchestration_sdk::models::CaseStateFilterProperty;
use camunda_orchestration_sdk::models::LimitPagination;
use camunda_orchestration_sdk::models::SearchQueryPageRequest;
use camunda_orchestration_sdk::CamundaClient;

// region GetCase
async fn get_case(case_key: String) -> Result<(), Box<dyn std::error::Error>> {
    let client = CamundaClient::from_env()?;

    let case = client.get_case(GetCaseParams { case_key }).await?;
    println!(
        "{}: {} ({})",
        case.case_key,
        case.title.as_deref().unwrap_or("untitled"),
        case.state
    );
    for stage in case.stages {
        println!("{}: {} ({})", stage.element_id, stage.name, stage.state);
        for next_stage_id in stage.next_stage_ids {
            println!("  next: {next_stage_id}");
        }
    }

    Ok(())
}
// endregion GetCase

// region SearchCases
async fn search_cases() -> Result<(), Box<dyn std::error::Error>> {
    let client = CamundaClient::from_env()?;

    let result = client
        .search_cases(SearchCasesParams {
            case_search_query: Some(CaseSearchQuery {
                page: Some(Box::new(SearchQueryPageRequest::LimitPagination(Box::new(
                    LimitPagination { limit: Some(20) },
                )))),
                filter: Some(Box::new(CaseFilter {
                    state: Some(Box::new(CaseStateFilterProperty::CaseStateExactMatch(
                        Box::new(CaseStateExactMatch::new(CaseStateEnum::Active)),
                    ))),
                    ..Default::default()
                })),
                ..Default::default()
            }),
        })
        .await?;

    for case in result.items {
        println!(
            "{}: {} ({}, {} stages)",
            case.case_key,
            case.title.as_deref().unwrap_or("untitled"),
            case.state,
            case.stages.len()
        );
    }

    Ok(())
}
// endregion SearchCases

fn main() {
    // Examples above are compiled, not executed.
}
