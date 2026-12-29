//! Compilable usage examples that appear in `README.md`.
//!
//! The region-tagged snippets below are injected into `README.md` by
//! `scripts/sync-readme-snippets.py`. They are type-checked by
//! `cargo build --examples` (and CI) so the README cannot drift from the real API.
//!
//! Region tags use `// region <Name>` ... `// endregion <Name>`. Only the lines
//! *between* the markers appear in the README; the wrapper functions do not. Each
//! region includes its own `use` statements so the README snippet is self-contained.
//!
//! Run nothing here — these functions exist purely to be compiled.
#![allow(dead_code, unused_variables, unused_imports)]

async fn quick_start() -> Result<(), Box<dyn std::error::Error>> {
    // region QuickStart
    use camunda_orchestration_sdk::CamundaClient;

    // Reads CAMUNDA_REST_ADDRESS, CAMUNDA_AUTH_STRATEGY, CAMUNDA_CLIENT_ID, ... from the env.
    let client = CamundaClient::from_env()?;

    let topology = client.topology().await?;
    println!("Gateway version: {}", topology.gateway_version);
    // endregion QuickStart
    Ok(())
}

fn programmatic_overrides() -> Result<(), Box<dyn std::error::Error>> {
    // region Overrides
    use camunda_orchestration_sdk::{CamundaClient, CamundaOptions};

    let client = CamundaClient::new(
        CamundaOptions::new()
            .with("CAMUNDA_REST_ADDRESS", "https://my-cluster.camunda.io")
            .with("CAMUNDA_AUTH_STRATEGY", "OAUTH")
            .with("CAMUNDA_CLIENT_ID", "my-client-id")
            .with("CAMUNDA_CLIENT_SECRET", "my-secret")
            .with(
                "CAMUNDA_OAUTH_URL",
                "https://login.cloud.camunda.io/oauth/token",
            )
            .with("CAMUNDA_TOKEN_AUDIENCE", "zeebe.camunda.io"),
    )?;
    // endregion Overrides
    let _ = client;
    Ok(())
}

fn remote_nano_bearer() -> Result<(), Box<dyn std::error::Error>> {
    // region RemoteNano
    use camunda_orchestration_sdk::{CamundaClient, CamundaOptions};

    // The same value the server was started with as NANOBPM_API_TOKEN.
    let token = std::env::var("CAMUNDA_BEARER_TOKEN")?;
    let client = CamundaClient::new(
        CamundaOptions::new()
            .with("CAMUNDA_REST_ADDRESS", "http://nano.internal:8080")
            .with("CAMUNDA_AUTH_STRATEGY", "BEARER")
            .with("CAMUNDA_BEARER_TOKEN", token),
    )?;
    // endregion RemoteNano
    let _ = client;
    Ok(())
}

async fn job_worker() -> Result<(), Box<dyn std::error::Error>> {
    use camunda_orchestration_sdk::CamundaClient;
    let client = CamundaClient::from_env()?;
    // region JobWorker
    use camunda_orchestration_sdk::{JobAction, JobWorkerConfig};

    let worker = client.create_job_worker(
        JobWorkerConfig::new("payment-service")
            .max_jobs_to_activate(20)
            .worker_name("payment-worker"),
    );

    worker
        .run(|job| async move {
            println!("handling job {}", job.key());
            JobAction::complete_with(serde_json::json!({ "paid": true }))
        })
        .await?;
    // endregion JobWorker
    Ok(())
}

async fn job_action_options() -> Result<(), Box<dyn std::error::Error>> {
    use camunda_orchestration_sdk::CamundaClient;
    let client = CamundaClient::from_env()?;
    // region JobActionOptions
    use camunda_orchestration_sdk::{JobBpmnError, JobCompletion, JobFailure, JobWorkerConfig};

    let worker = client.create_job_worker(JobWorkerConfig::new("payment-service"));
    worker
        .run(|job| async move {
            match job.variables().get("amount").and_then(|a| a.as_i64()) {
                // Throw a BPMN error carrying variables for the catching scope.
                Some(amount) if amount > 10_000 => JobBpmnError::new("LIMIT_EXCEEDED")
                    .error_message("amount over limit")
                    .variables(serde_json::json!({ "limit": 10_000 }))
                    .into(),
                // Complete with output variables and a business id.
                Some(_) => JobCompletion::new()
                    .variables(serde_json::json!({ "paid": true }))
                    .business_id("order-4711")
                    .into(),
                // Fail with explicit retries, a retry back-off and variables.
                None => JobFailure::new("missing amount")
                    .retries(2)
                    .retry_backoff_ms(30_000)
                    .variables(serde_json::json!({ "lastError": "missing amount" }))
                    .into(),
            }
        })
        .await?;
    // endregion JobActionOptions
    Ok(())
}

async fn graceful_shutdown() -> Result<(), Box<dyn std::error::Error>> {
    use camunda_orchestration_sdk::{CamundaClient, JobAction};
    let client = CamundaClient::from_env()?;
    // region GracefulShutdown
    // Spawn managed workers; the client retains them in its registry.
    client.spawn_worker(client.worker_config("payment-service"), |job| async move {
        JobAction::complete_with(serde_json::json!({ "paid": true }))
    });

    // ... later, on shutdown: drain in-flight jobs and stop every worker gracefully.
    client.stop_all_workers().await?;
    // endregion GracefulShutdown
    Ok(())
}

async fn job_corrections() -> Result<(), Box<dyn std::error::Error>> {
    use camunda_orchestration_sdk::CamundaClient;
    let client = CamundaClient::from_env()?;
    // region JobCorrections
    use camunda_orchestration_sdk::{
        JobAction, JobWorkerConfig, UserTaskCorrections, UserTaskResult,
    };

    client
        .create_job_worker(JobWorkerConfig::new("io.camunda:userTaskListener"))
        .run(|_job| async move {
            JobAction::complete_with_variables_and_result(
                serde_json::json!({ "reviewed": true }),
                UserTaskResult::new().corrections(
                    UserTaskCorrections::new()
                        .assignee("corrected-user")
                        .candidate_groups(["managers"])
                        .clear_follow_up_date()
                        .priority(80),
                ),
            )
        })
        .await?;
    // endregion JobCorrections
    Ok(())
}

fn job_corrections_denied() -> camunda_orchestration_sdk::JobAction {
    // region JobCorrectionsDenied
    use camunda_orchestration_sdk::{JobAction, UserTaskResult};

    JobAction::complete_with_result(UserTaskResult::deny("Insufficient documentation"))
    // endregion JobCorrectionsDenied
}

fn ad_hoc_sub_process_result() -> camunda_orchestration_sdk::JobAction {
    // region AdHocSubProcessResult
    use camunda_orchestration_sdk::{AdHocSubProcessResult, JobAction};

    JobAction::complete_with_result(
        AdHocSubProcessResult::new()
            .activate_element("collect-documents")
            .activate_element_with("review", serde_json::json!({ "reviewer": "alice" }))
            .completion_condition_fulfilled(false)
            .cancel_remaining_instances(false),
    )
    // endregion AdHocSubProcessResult
}

async fn update_user_task_dates() -> Result<(), Box<dyn std::error::Error>> {
    use camunda_orchestration_sdk::CamundaClient;
    let client = CamundaClient::from_env()?;
    let user_task_key = String::from("2251799813685249");
    // region UpdateUserTaskDates
    use camunda_orchestration_sdk::apis::user_task_api::UpdateUserTaskParams;
    use camunda_orchestration_sdk::models::{Changeset, UserTaskUpdateRequest};

    let mut changeset = Changeset::new();
    changeset.clear_due_date(); // sent as "dueDate": ""
    changeset.follow_up_date = Some(Some("2026-12-01T09:00:00+01:00".parse()?));

    client
        .update_user_task(UpdateUserTaskParams {
            user_task_key,
            user_task_update_request: Some(UserTaskUpdateRequest {
                changeset: Some(Some(changeset)),
                ..UserTaskUpdateRequest::new()
            }),
        })
        .await?;
    // endregion UpdateUserTaskDates
    Ok(())
}

async fn eventual_consistency() -> Result<(), Box<dyn std::error::Error>> {
    use camunda_orchestration_sdk::CamundaClient;
    let client = CamundaClient::from_env()?;
    let process_instance_key = "2251799813685249".to_string();
    // region EventualConsistency
    use camunda_orchestration_sdk::ConsistencyOptions;

    // Reads are eventually consistent: poll until the instance is visible, retrying 404s.
    let instance = client
        .eventual(ConsistencyOptions::default(), || {
            let client = client.clone();
            let key = process_instance_key.clone();
            async move { client.get_process_instance(&key).await }
        })
        .await?;
    // endregion EventualConsistency
    let _ = instance;
    Ok(())
}

fn semantic_keys() -> Result<(), Box<dyn std::error::Error>> {
    // region SemanticKeys
    use camunda_orchestration_sdk::models::{CamundaKey, JobKey};

    let key = JobKey::try_new("2251799813653498")?; // validates pattern & length
    assert_eq!(key.value(), "2251799813653498");
    // Side-load without validation:
    let loose = JobKey::assume_exists("123");
    // endregion SemanticKeys
    let _ = loose;
    Ok(())
}

async fn full_surface() -> Result<(), Box<dyn std::error::Error>> {
    use camunda_orchestration_sdk::CamundaClient;
    let client = CamundaClient::from_env()?;
    // region FullSurface
    // Every REST operation has a flat, ergonomic method on the client. Parameter types
    // are imported from `camunda_orchestration_sdk::apis::<area>_api`.
    use camunda_orchestration_sdk::apis::process_instance_api::SearchProcessInstancesParams;

    let page = client
        .search_process_instances(SearchProcessInstancesParams {
            process_instance_search_query: None,
        })
        .await?;
    println!("found {} process instance(s)", page.items.len());
    // endregion FullSurface
    Ok(())
}

async fn escape_hatch() -> Result<(), Box<dyn std::error::Error>> {
    // region EscapeHatch
    use camunda_orchestration_sdk::client::apis::authentication_api;
    use camunda_orchestration_sdk::CamundaClient;

    let client = CamundaClient::from_env()?;
    let cfg = client.configuration().await?; // base URL + auth applied
    let me = authentication_api::get_authentication(&cfg).await?;
    // endregion EscapeHatch
    let _ = me;
    Ok(())
}

async fn handler_wait() -> Result<(), Box<dyn std::error::Error>> {
    // region HandlerWait
    use camunda_orchestration_sdk::{CamundaClient, JobAction, JobWorkerConfig};
    use std::time::Duration;

    let client = CamundaClient::from_env()?;
    client
        .create_job_worker(JobWorkerConfig::new("payment"))
        .run(|job| async move {
            // Short coordination only -- a business wait belongs in the process
            // as a BPMN timer event.
            job.clock().sleep(Duration::from_millis(500)).await;
            JobAction::complete()
        })
        .await?;
    // endregion HandlerWait
    Ok(())
}

async fn engine_clock() -> Result<(), Box<dyn std::error::Error>> {
    // region EngineClockSetup
    use camunda_orchestration_sdk::{CamundaClient, CamundaOptions, Clock, EngineClock};
    use std::sync::Arc;

    // The control client issues the pin requests, and keeps real time itself.
    let control = CamundaClient::from_env()?;
    let clock: Arc<dyn Clock> = Arc::new(EngineClock::new(Arc::new(control)));

    // Anything this client waits on now advances the engine instead of real time.
    let client = CamundaClient::new(CamundaOptions::new().with_clock(clock))?;
    // endregion EngineClockSetup
    let _ = client;
    Ok(())
}

fn reproducible_jitter() -> Result<(), Box<dyn std::error::Error>> {
    // region ReproducibleJitter
    use camunda_orchestration_sdk::{CamundaClient, CamundaOptions, SeededRandom};
    use std::sync::Arc;

    // Seeds from CAMUNDA_TEST_SEED when it is set, otherwise from a fresh seed.
    let random = Arc::new(SeededRandom::from_env()?);
    // Log the source: it names the seed and how to replay this run.
    println!("{random}"); // SeededRandom(seed=...; replay with CAMUNDA_TEST_SEED=...)

    let client = CamundaClient::new(CamundaOptions::new().with_random(random))?;
    // endregion ReproducibleJitter
    let _ = client;
    Ok(())
}
fn main() {
    // The examples above are compiled but not executed; they document the README.
}
