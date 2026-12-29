---
id: probes
title: "Probes"
description: "Send a short request to a worker through the Orchestration Cluster and wait for its answer, for example to validate a connector credential."
keywords:
  [
    "probe",
    "probes",
    "connection validation",
    "credential validation",
    "probe ID",
  ]
---

import PageDescription from '@site/src/components/PageDescription';

<PageDescription />

:::note
Probes are an [alpha feature](/components/early-access/alpha/alpha-features.md) in Camunda 8.11. The endpoints and the Java client API may change in future releases.
:::

## About probes

A probe is a short request from a client to a worker that the client waits for in the same HTTP request. A probe has no process instance and is not a job.

The first use of probes is credential validation: Camunda Hub asks a connector runtime whether a credential's configuration works, for example whether AWS accepts an access key. Hub runs this check on the [**Credentials** page](/components/hub/organization/credentials/index.md#validate-a-credential) and in the [modeling interface](/components/hub/organization/credentials/modeling-interface.md#check-whether-a-credential-works), on the credential selected on a connector task and in the credential dialog. The client sends the probe to the Orchestration Cluster, and a worker collects it the same way a [job worker](job-workers.md) collects jobs: by long polling. The cluster never connects to a worker, so workers keep connecting out to the cluster, including hybrid and outbound-only connector runtimes.

Probes are available in SaaS and Self-Managed from 8.11.0-alpha3, with no feature flag. During a rolling update, a probe or a poll that reaches a broker on the previous version is rejected until every broker runs the new version.

## How a probe works

A probe goes through these steps:

1. A client sends `POST /v2/probes` with a probe ID, an input expression, and an optional request timeout.
1. The cluster checks the client's permissions, evaluates the input, and waits for a worker that polls for this probe ID.
1. A worker polls with `POST /v2/probes/activation`, listing every probe ID it answers. The cluster injects the values of the secrets the input references and hands the probe to the worker.
1. The worker runs its handler and answers with `POST /v2/probes/{probeKey}/answer`.
1. The cluster returns the answer to the client as the response to its `POST /v2/probes` request.

If no worker answers before the probe's deadline, the client gets an error instead of an answer. See [set the request timeout](#set-the-request-timeout).

For the request and response contract of each endpoint, see [Probes in the Orchestration Cluster REST API](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-probes.md). To answer probes from Java, see [Probes in the Java client](/apis-tools/java-client/probes.md).

## Choose a probe ID

A probe ID is the routing key of a probe: a worker polls for it as a job worker polls for a job type. The cluster matches it by exact string equality and never interprets it, so any worker can register any probe ID.

Camunda workers name probe IDs `<operation>/<template>`. For example, a connector runtime answers credential validation for the AWS credential type with the probe ID `validate-configuration/io.camunda:aws-credential:1`. The convention isn't enforced.

A probe ID has 1 to 256 characters, contains no whitespace, and can't be `*`, which is the authorization wildcard.

## Write the probe input

The input of a probe is one FEEL expression that evaluates to a context. The worker that registered the probe ID defines the shape of this context. The input can mix literal values with `camunda.secrets.<name>` and `camunda.vars.<scope>.<name>` references:

```json
{
  "probeId": "validate-configuration/io.camunda:aws-credential:1",
  "input": "={region: \"eu-west-1\", accessKey: camunda.secrets.awsKey, secretKey: camunda.secrets.awsSecret}"
}
```

To validate a credential that is saved as a cluster variable, reference the variable: `"input": "=camunda.vars.env.awsProd"`.

The cluster finds secret references the same way it does in [input mappings](/components/concepts/variables.md#secret-references-in-input-mappings), including secrets reached through a credential stored as a cluster variable. It rejects a reference it can't place at one leaf of the input, such as a reference inside a list literal, with `400 INVALID_ARGUMENT`.

## Set the request timeout

The `requestTimeout` of a probe, in milliseconds, bounds everything that happens to the probe: waiting for a worker to poll, waiting for secrets, and the worker's own work.

| `requestTimeout`       | Deadline                                                                                                                                                                                  |
| :--------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Absent or `0`          | The gateway's [cluster `requestTimeout`](/self-managed/components/orchestration-cluster/zeebe/configuration/gateway.md#zeebegatewaycluster), 15 seconds by default, capped at 30 seconds. |
| 1 to 30000             | The value you send.                                                                                                                                                                       |
| Below 0 or above 30000 | Rejected with `400 INVALID_ARGUMENT`.                                                                                                                                                     |

The gateway sets the probe's deadline when it receives the request. When the deadline passes, the cluster ends the probe and answers the client with the reason. So that the reason reaches your client, wait for the HTTP response at least `requestTimeout` plus one second. If your HTTP client gives up earlier, you get a client-side timeout instead of the cluster's answer.

When no worker polls for the probe ID, the cluster can't know whether one will poll before the deadline. The client then learns that no worker answered only when the deadline passes, with `404 NO_WORKER`. A short request timeout, such as 10 seconds, keeps that wait short.

## Understand probe results

A worker's answer has an `outcome` and the name of the `worker` that answered:

| Outcome       | Meaning                                                                                                           |
| :------------ | :---------------------------------------------------------------------------------------------------------------- |
| `OK`          | The worker produced an answer. `data` holds it, in the shape the worker of the probe ID defines.                  |
| `UNSUPPORTED` | The worker collected the probe but can't answer this input. The cluster doesn't hand the probe to another worker. |
| `ERROR`       | The worker failed to produce an answer. `message` explains why, in at most 500 characters.                        |

For credential validation, `data` holds the result of the connector's validator, so a credential that AWS rejects is an `OK` answer whose `data` says the validation failed.

A probe that ends without an answer gets an HTTP error instead:

| HTTP status | Title                       | What happened                                                                                                                            |
| :---------- | :-------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| 400         | `SECRET_RESOLUTION_ERROR`   | A secret the input references could not be resolved, or its value could not be injected into the input.                                  |
| 404         | `NO_WORKER`                 | No worker collected the probe before its deadline: no worker polls this probe ID, or the workers that poll it lack `PROBE:ANSWER` on it. |
| 504         | `WORKER_DID_NOT_ANSWER`     | A worker collected the probe but didn't answer before the deadline.                                                                      |
| 504         | `SECRET_RESOLUTION_TIMEOUT` | The probe still waited for its secret values at the deadline.                                                                            |
| 504         | `DEADLINE_EXCEEDED`         | The gateway stopped waiting before the cluster answered, for example after a leader change.                                              |

For every status code, see [Probes in the Orchestration Cluster REST API](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-probes.md#create-a-probe).

## Authorize probes

Probes use the `PROBE` resource type. Its resource ID is the probe ID, or `*` for every probe ID. Only an exact probe ID or `*` matches: you can't grant a permission on a prefix such as `validate-configuration/`.

| Permission | Who needs it                    | What it allows                                                                     |
| :--------- | :------------------------------ | :--------------------------------------------------------------------------------- |
| `CREATE`   | The client that sends the probe | Send `POST /v2/probes` for this probe ID.                                          |
| `ANSWER`   | The worker                      | Collect probes of this probe ID with `POST /v2/probes/activation` and answer them. |

The client also needs `SECRET:READ` on each secret its input references, directly or through a cluster variable. The resource ID is the full reference or `*`: for `camunda.secrets.awsKey` in the input, grant `SECRET:READ` on `camunda.secrets.awsKey`. The cluster checks `PROBE:CREATE` before it evaluates the input, and `SECRET:READ` on every secret it finds, so a client without these permissions gets `403` and the probe isn't created.

A worker needs no secret permission: the cluster injects the secret values for it, as it does for jobs. So `ANSWER` means receiving the secret values of every probe sent to that probe ID.

:::warning
Grant `PROBE:ANSWER` only to the workers that serve a probe ID. A worker with `PROBE:ANSWER` on `*` receives the secret values of every probe sent to the cluster.
:::

A poll silently skips the probe IDs the worker has no `ANSWER` permission on. Clients of such a probe then get `404 NO_WORKER` at the deadline.

The built-in `connectors` role has `PROBE:ANSWER` on `*`, and the `admin` role has `CREATE` and `ANSWER` on `*`. No other built-in role has `PROBE:CREATE`, so grant it to the users who validate credentials. See [authorizations](/components/concepts/access-control/authorizations.md).

## Secrets in probes

The cluster handles a probe's secrets as it handles a job's. See [secret resolution and job activation](secret-resolution-and-job-activation.md).

- The probe's records carry the secret references and their JSON pointers, never a value. The cluster injects the values only into the response of the poll that collects the probe.
- If a secret isn't cached when a worker polls, the cluster requests its resolution and hands the probe to the next poll once the secret is resolved. A probe still waiting at its deadline ends with `504 SECRET_RESOLUTION_TIMEOUT`.
- If a secret can't be resolved, the probe ends with `400 SECRET_RESOLUTION_ERROR`. The probe gets no incident, because it has no process instance.
- A secret value can be up to 20 minutes stale. The cluster caches resolved values for `camunda.secrets.cache.ttl`, so after you change a secret in its store, a probe can still use the previous value until the cache entry expires.
- The worker gets the JSON pointers of the input leaves that hold an injected value, so it can keep them out of logs and messages. A worker must not put injected values into its answer: the cluster writes the answer to its log as the worker sends it.

A probe resolves no legacy `{{secrets.NAME}}` reference. A connector runtime passes such a reference to the validator as plain text.

## Run several workers for the same probe ID

When several workers poll the same probe ID, the first poll that reaches the probe's partition collects the probe, as for jobs. Replicas of one connector runtime are equivalent, so this doesn't matter for them.

A SaaS connector runtime and a hybrid connector runtime that both register the same probe ID compete. Both get the same secret values, because the cluster injects them, but they may not reach the same networks. For example, only the hybrid runtime may reach an on-premises database. The answer can then depend on which runtime polled first. A hybrid runtime that must answer alone registers its own probe ID.

## Expect a probe to run more than once

A worker can receive the same probe more than once. For example, the gateway retries a probe on another partition after a lost response, or it hands a probe back when it can't deliver the poll response and another poll collects it. Probes have no idempotency key, so write probe handlers that only read and change nothing.

## Audit and export probes

The audit log records probes in the `ADMIN` category, with the entity type `PROBE` and the probe ID as the entity description:

| Probe event                                | Operation type | Result                                              |
| :----------------------------------------- | :------------- | :-------------------------------------------------- |
| Created                                    | Create         | Success                                             |
| Answered                                   | Complete       | Fail when the outcome is `ERROR`, success otherwise |
| Timed out, or canceled by a secret failure | Cancel         | Fail                                                |

Each entry belongs to the actor of the command that wrote it, not to the probe's creator:

- The answer belongs to the worker, which is usually a client.
- A timeout at the deadline is written by the cluster and has an unknown actor.
- A probe that reaches the cluster after its deadline times out at once, and that entry belongs to the creator.

With the [default audit log configuration](/self-managed/concepts/audit-log/configure.md), which records only user operations, a probe that a user creates gets one entry, for its creation. To also record answers and probes that clients create, add `ADMIN` to `camunda.data.audit-log.client.categories`. To record timeouts at the deadline, add `ADMIN` to `camunda.data.audit-log.unknown.categories`.

The Elasticsearch and OpenSearch exporters don't export probe records. Custom exporters receive the raw `PROBE` and `PROBE_BATCH` records, as for jobs. The `PROBE` creation record holds the evaluated input with secret placeholders, never secret values.

## Limitations

- A probe's answer must fit in one log batch, which `maxMessageSize` bounds (4 MB by default). A larger request or answer gets `413 PAYLOAD_TOO_LARGE`.
- Probes add no metrics of their own. The `http.server.requests` metrics on `POST /v2/probes` show the latency and how probes end, by HTTP status.
- When no worker polls a probe ID, the client waits for its whole request timeout before it gets `404 NO_WORKER`.
