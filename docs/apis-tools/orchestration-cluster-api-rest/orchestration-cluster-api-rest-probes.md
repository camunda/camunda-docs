---
id: orchestration-cluster-api-rest-probes
title: "Probes"
description: "Learn about the request, timeout, and response contract of the probe endpoints: create, activate, and answer probes."
---

With the probe endpoints, you can send a short request, called a [probe](/reference/glossary.md#probe), to a worker through the Orchestration Cluster and wait for its answer in the same HTTP request.

:::note
The probe endpoints are an [alpha feature](/components/early-access/alpha/alpha-features.md) in Camunda 8.11 and may change in future releases.
:::

For what a probe is, how probe IDs, permissions, and secrets work, see [Probes](/components/concepts/probes.md). For the complete schema of each endpoint, see [Create probe](./specifications/create-probe.api.mdx), [Activate probes](./specifications/activate-probes.api.mdx), and [Answer probe](./specifications/answer-probe.api.mdx). For Java client usage, see [Probes in the Java client](../java-client/probes.md).

## Probe endpoints

| Endpoint                            | Caller | Permission                                                                                                  |
| :---------------------------------- | :----- | :---------------------------------------------------------------------------------------------------------- |
| `POST /v2/probes`                   | Client | `PROBE:CREATE` on the probe ID, `SECRET:READ` on each referenced secret, as `camunda.secrets.<name>` or `*` |
| `POST /v2/probes/activation`        | Worker | `PROBE:ANSWER` on each probe ID it collects                                                                 |
| `POST /v2/probes/{probeKey}/answer` | Worker | `PROBE:ANSWER` on the probe ID                                                                              |

Each endpoint is also served under `/physical-tenants/{physicalTenantId}/v2/...`. A path without this prefix goes to the default physical tenant. A probe stays in its physical tenant: only polls to that physical tenant collect it.

## Create a probe

`POST /v2/probes` creates a probe and returns the worker's answer, or the reason no answer came.

```json
{
  "probeId": "validate-configuration/io.camunda:aws-credential:1",
  "input": "={region: \"eu-west-1\", accessKey: camunda.secrets.awsKey, secretKey: camunda.secrets.awsSecret}",
  "requestTimeout": 10000
}
```

| Field            | Required           | Description                                                                                                                            |
| :--------------- | :----------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| `probeId`        | Yes                | The probe ID a worker polls for: 1 to 256 characters, no whitespace, not `*`.                                                          |
| `input`          | Yes                | A FEEL expression that evaluates to a context. The worker of the probe ID defines its shape.                                           |
| `tenantId`       | With multi-tenancy | The tenant of the probe.                                                                                                               |
| `requestTimeout` | No                 | How long to wait for an answer, in milliseconds, from 0 to 30000. `0` or absent: the cluster's request timeout, 15 seconds by default. |

### Wait long enough for the response

The probe's deadline is `requestTimeout` after the gateway receives the request, and the gateway waits for the cluster a little longer than that. Set your HTTP client's response timeout to at least `requestTimeout` plus one second. With `requestTimeout` absent or `0`, your client can't know the cluster's request timeout, so wait at least 31 seconds, the 30-second maximum plus one second.

If your HTTP client gives up earlier, you get a client-side timeout instead of the reason the probe ended. When no worker polls the probe ID, you learn it only at the deadline, with `404 NO_WORKER`.

### Read the answer

A `200` response holds the worker's answer, in one of three shapes chosen by `outcome`:

```json
{
  "outcome": "OK",
  "worker": "connectors-runtime",
  "data": {
    "status": "FAILURE",
    "code": "UNAUTHORIZED",
    "message": "AWS rejected the credential."
  }
}
```

```json
{ "outcome": "UNSUPPORTED", "worker": "connectors-runtime" }
```

```json
{
  "outcome": "ERROR",
  "worker": "connectors-runtime",
  "message": "Validation could not be completed."
}
```

`worker` is the name of the worker that collected the probe. The shape of `data` is defined by the worker of the probe ID.

### Handle errors

Every error is an `application/problem+json` response. When a status code has several causes, the `title` tells them apart.

| HTTP status | Title                       | Cause                                                                                                                                                                                                                         | What to do                                                                                         |
| :---------- | :-------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| 400         | `INVALID_ARGUMENT`          | The body is invalid: a blank input, a probe ID that isn't valid, a `requestTimeout` out of range, an input that isn't valid FEEL or doesn't evaluate to a context, or a secret reference the cluster can't place at one leaf. | Fix the request.                                                                                   |
| 400         | `SECRET_RESOLUTION_ERROR`   | A secret the input references could not be resolved, or its value could not be injected into the input.                                                                                                                       | Check that the secret exists in the cluster's secret store and that its name is spelled correctly. |
| 401         | `UNAUTHORIZED`              | The request isn't authenticated.                                                                                                                                                                                              | Authenticate the request.                                                                          |
| 403         | `FORBIDDEN`                 | The caller lacks `PROBE:CREATE` on the probe ID or `SECRET:READ` on a secret the input references, or isn't assigned to the tenant.                                                                                           | Grant the missing permission.                                                                      |
| 404         | `NO_WORKER`                 | No worker collected the probe before its deadline: no worker polls this probe ID, or the workers that poll it lack `PROBE:ANSWER` on it.                                                                                      | Start a worker for the probe ID, or grant it `PROBE:ANSWER`.                                       |
| 413         | `PAYLOAD_TOO_LARGE`         | The request is too large to be written to the log.                                                                                                                                                                            | Shorten the input.                                                                                 |
| 503         | `RESOURCE_EXHAUSTED`        | Backpressure on the partition.                                                                                                                                                                                                | Retry later.                                                                                       |
| 504         | `WORKER_DID_NOT_ANSWER`     | A worker collected the probe but didn't answer before the deadline.                                                                                                                                                           | Check the worker's logs.                                                                           |
| 504         | `SECRET_RESOLUTION_TIMEOUT` | The probe still waited for its secret values at the deadline.                                                                                                                                                                 | Retry, or check the secret store.                                                                  |
| 504         | `DEADLINE_EXCEEDED`         | The gateway stopped waiting before the cluster answered, for example after a leader change.                                                                                                                                   | Retry.                                                                                             |

A `NO_WORKER` problem names both causes in its detail, for example:

```text
No worker for 'validate-configuration/io.camunda:aws-credential:1' collected the probe within 10000 ms. Check that a worker polls this probe ID and holds PROBE:ANSWER on it, then retry.
```

A `NO_WORKER` problem can also mean the cluster processed the probe only after its deadline, for example under heavy load. Its detail then says so:

```text
The probe for 'validate-configuration/io.camunda:aws-credential:1' reached the engine after its deadline, so no worker could collect it. The cluster may be under heavy load; retry later.
```

## Activate probes

`POST /v2/probes/activation` collects probes for a worker by long polling, as [job activation](./specifications/activate-jobs.api.mdx) does. One request lists every probe ID the worker answers.

```json
{
  "probeIds": [
    "validate-configuration/io.camunda:aws-credential:1",
    "validate-configuration/io.camunda:slack:1"
  ],
  "worker": "connectors-runtime",
  "maxProbesToActivate": 10,
  "requestTimeout": 0
}
```

| Field                       | Required | Description                                                                             |
| :-------------------------- | :------- | :-------------------------------------------------------------------------------------- |
| `probeIds`                  | Yes      | 1 to 100 distinct probe IDs. Probe IDs the caller lacks `PROBE:ANSWER` on are skipped.  |
| `worker`                    | No       | The worker name, returned to the client in the answer.                                  |
| `maxProbesToActivate`       | Yes      | The most probes this request returns, across all probe IDs.                             |
| `requestTimeout`            | No       | How long the gateway holds the request when no probe is waiting, as for job activation. |
| `tenantIds`, `tenantFilter` | No       | The tenants to collect probes for, as for job activation.                               |

The response lists the collected probes, and is empty when the request timed out:

```json
{
  "probes": [
    {
      "probeKey": "2251799813685464",
      "probeId": "validate-configuration/io.camunda:aws-credential:1",
      "worker": "connectors-runtime",
      "deadline": 1794232249291,
      "tenantId": "<default>",
      "physicalTenantId": "default",
      "input": { "region": "eu-west-1", "accessKey": "<secret value>" },
      "secretPointers": ["/accessKey"]
    }
  ]
}
```

| Field            | Description                                                                                                                      |
| :--------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| `probeKey`       | The key to answer the probe with.                                                                                                |
| `probeId`        | The probe ID, so a worker that polls several probe IDs can choose the handler.                                                   |
| `deadline`       | The probe's deadline, in epoch milliseconds. An answer after it gets `404`.                                                      |
| `input`          | The evaluated input, with the secret values injected.                                                                            |
| `secretPointers` | The JSON pointers of the `input` leaves that hold an injected secret value. Keep these values out of logs and out of the answer. |

A `403` means the worker asked for a tenant it isn't assigned to. A cluster without probes answers `404`: retry with backoff.

## Answer a probe

`POST /v2/probes/{probeKey}/answer` sends the worker's answer and ends the probe. The body is one of three shapes, chosen by `outcome`:

| `outcome`     | Body                                     | Rules                                                        |
| :------------ | :--------------------------------------- | :----------------------------------------------------------- |
| `OK`          | `{"outcome": "OK", "data": {...}}`       | `data` is required, a JSON object the cluster doesn't check. |
| `UNSUPPORTED` | `{"outcome": "UNSUPPORTED"}`             | No other field.                                              |
| `ERROR`       | `{"outcome": "ERROR", "message": "..."}` | `message` is required, at most 500 characters.               |

The body has no worker name: the cluster uses the worker name of the poll that collected the probe.

| HTTP status | Cause                                                                                                                                                                                 | What to do                                                                  |
| :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------- |
| 204         | The answer is accepted.                                                                                                                                                               | Nothing.                                                                    |
| 400         | The body is invalid: an unknown outcome, a field that doesn't fit the outcome, or a message that is too long.                                                                         | Fix the answer.                                                             |
| 403         | The caller lacks `PROBE:ANSWER` on the probe ID.                                                                                                                                      | Grant the permission.                                                       |
| 404         | The probe ended already, its deadline passed, or it belongs to a tenant the caller isn't assigned to. An answer after the deadline gets `404` even if the probe hasn't timed out yet. | Drop the answer: the client already got its response or will get a timeout. |
| 409         | The probe isn't activated: no worker collected it, or it waits for its secret values.                                                                                                 | Answer only probes your worker collected.                                   |
| 413         | The answer is too large to be written to the log.                                                                                                                                     | Send a short `ERROR` answer, so the client doesn't wait for the deadline.   |
| 503         | Backpressure on the partition.                                                                                                                                                        | Retry with backoff until the probe's deadline.                              |

Don't put injected secret values into `data` or `message`. The cluster writes the answer to its log as the worker sends it.
