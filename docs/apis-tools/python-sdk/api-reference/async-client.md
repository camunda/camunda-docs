---
title: CamundaAsyncClient
sidebar_label: CamundaAsyncClient
sidebar_position: 3
mdx:
  format: md
---

# CamundaAsyncClient

## CamundaAsyncClient

```python
class CamundaAsyncClient(configuration=None, auth_provider=None, logger=None, clock=None, random=None, **kwargs)
```

Bases: `object`

**Parameters:**

| Parameter       | Type                                                                                                                   | Description |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------- |
| `configuration` | [CamundaSdkConfiguration](runtime.md#camunda_orchestration_sdk.runtime.configuration_resolver.CamundaSdkConfiguration) |             |
| `auth_provider` | [AuthProvider](runtime.md#camunda_orchestration_sdk.runtime.auth.AuthProvider)                                         |             |
| `logger`        | [CamundaLogger](runtime.md#camunda_orchestration_sdk.runtime.logging.CamundaLogger) \| `None`                          |             |
| `clock`         | `Clock` \| `None`                                                                                                      |             |
| `random`        | `RandomSource` \| `None`                                                                                               |             |
| `kwargs`        | `Any`                                                                                                                  |             |

### aclose()

```python
async def aclose()
```

Close underlying HTTP clients.

This closes both the API client’s async httpx client and, when available,
the auth provider’s token client.

- **Return type:**
  None

### activate_ad_hoc_sub_process_activities()

```python
async def activate_ad_hoc_sub_process_activities(ad_hoc_sub_process_instance_key, *, data, **kwargs)
```

Activate activities within an ad-hoc sub-process

> Activates selected activities within an ad-hoc sub-process identified by element ID.
>
> The provided element IDs must exist within the ad-hoc sub-process instance identified by the
> provided adHocSubProcessInstanceKey.

**Parameters:**

| Parameter                         | Type                                           | Description                                                             |
| --------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------- |
| `ad_hoc_sub_process_instance_key` | `str`                                          | System-generated key for a element instance. Example: 2251799813686789. |
| `data`                            | `AdHocSubProcessActivateActivitiesInstruction` |                                                                         |
| `kwargs`                          | `Any`                                          |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The ad-hoc sub-process instance is not found or the provided key does not identify an ad-hoc sub-process.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Activate ad-hoc sub-process activities:**

```python
def activate_ad_hoc_sub_process_activities_example(element_id: ElementId) -> None:
    client = CamundaClient()

    client.activate_ad_hoc_sub_process_activities(
        ad_hoc_sub_process_instance_key="123456",
        data=AdHocSubProcessActivateActivitiesInstruction(
            elements=[
                AdHocSubProcessActivateActivityReference(element_id=element_id),
                AdHocSubProcessActivateActivityReference(element_id=element_id),
            ],
        ),
    )
```

### activate_jobs()

```python
async def activate_jobs(*, data, **kwargs)
```

Activate jobs

> Iterate through all known partitions and activate jobs up to the requested maximum.

**Parameters:**

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `data`    | `JobActivationRequest` |             |
| `kwargs`  | `Any`                  |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  JobActivationResult
- **Return type:**
  JobActivationResult

#### Examples

**Activate and process jobs:**

```python
async def activate_jobs_example() -> None:
    async with CamundaAsyncClient() as client:
        result = await client.activate_jobs(
            data=JobActivationRequest(
                type_="payment-processing",
                timeout=30000,
                max_jobs_to_activate=5,
            )
        )

        for job in result.jobs:
            print(f"Job {job.job_key}: {job.type_}")
```

### activate_probes()

```python
async def activate_probes(*, data, **kwargs)
```

Activate probes (alpha)

> Collects probes of the given probe IDs for a worker, up to the requested maximum.
>
> Like job activation, the request goes to every partition. When no probe is waiting, it is
> held until a probe of one of these probe IDs is created or until requestTimeout. Probe
> IDs on which the caller lacks the ANSWER permission are skipped. The worker answers each
> probe with POST /v2/probes/{probeKey}/answer before the probe’s deadline.
>
> This endpoint is an alpha feature and may be subject to change
> in future releases.

**Parameters:**

| Parameter | Type                     | Description |
| --------- | ------------------------ | ----------- |
| `data`    | `ProbeActivationRequest` |             |
| `kwargs`  | `Any`                    |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProbeActivationResult
- **Return type:**
  ProbeActivationResult

#### Examples

**Activate probes:**

```python
def activate_probes_example() -> None:
    client = CamundaClient()

    # Held for up to 5 seconds, then returns with no probes if none was created.
    result = client.activate_probes(
        data=ProbeActivationRequest(
            probe_ids=["validate-configuration/io.camunda:aws-credential:1"],
            max_probes_to_activate=10,
            worker="connectors-runtime",
            request_timeout=5000,
        )
    )

    # The activated input holds resolved secret values, so log identifiers only.
    for probe in result.probes:
        print(f"Probe {probe.probe_key} for {probe.probe_id}")
```

### add_clock()

```python
async def add_clock(*, data, **kwargs)
```

Add time to internal clock

> Moves the Zeebe engine’s internal clock forward or backward by the given offset.
>
> Unlike pinning, the clock keeps ticking in real time after the offset is added. If the
> clock is pinned, it stays pinned and moves to the pinned time plus the offset.
>
> Each request adds to the time of the clock, so adding PT1H twice moves the clock two
> hours ahead. Use POST /v2/clock/reset to remove all added time and return the clock to
> the system time.
>
> The response contains the new time of the clock. The change reaches all partitions
> shortly after it is accepted, so a request sent right after it may still use the previous
> time.

**Parameters:**

| Parameter | Type              | Description |
| --------- | ----------------- | ----------- |
| `data`    | `ClockAddRequest` |             |
| `kwargs`  | `Any`             |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClockResult
- **Return type:**
  ClockResult

#### Examples

**Add time to the cluster clock:**

```python
def add_clock_example() -> None:
    client = CamundaClient()

    result = client.add_clock(
        data=ClockAddRequest(
            offset="PT1H",
        ),
    )

    print(f"Engine time: {result.timestamp.isoformat()}")
```

### answer_probe()

```python
async def answer_probe(probe_key, *, data, **kwargs)
```

Answer probe (alpha)

> Sends a worker’s answer to a probe it collected, which ends the probe.
>
> The body is one of three shapes, chosen by outcome: OK with the result in data,
> UNSUPPORTED, or ERROR with a message. The client that created the probe gets this
> answer with the name of the worker that collected the probe.
>
> This endpoint is an alpha feature and may be subject to change
> in future releases.

**Parameters:**

| Parameter   | Type                                                              | Description                                                      |
| ----------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| `probe_key` | `str`                                                             | System-generated key for a probe. Example: 2251799813685464.     |
| `data`      | `ErrorProbeAnswer` \| `OKProbeAnswer` \| `UnsupportedProbeAnswer` | The answer of the worker, one of three shapes chosen by outcome. |
| `kwargs`    | `Any`                                                             |                                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The probe with the given key is not found: it ended already, its deadline passed, or it belongs to a tenant the caller is not assigned to.
  - **errors.ConflictError** – If the response status code is 409. The probe with the given key is not activated: no worker collected it, or it waits for the values of its secrets.
  - **errors.PayloadTooLargeError** – If the response status code is 413. The answer is too large to be written to the log. The title is PAYLOAD_TOO_LARGE. Answer with a short ERROR instead, so that the client does not wait for the deadline.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Answer a probe:**

```python
def answer_probe_example(probe_key: ProbeKey) -> None:
    client = CamundaClient()

    client.answer_probe(
        probe_key=probe_key,
        data=OKProbeAnswer(
            outcome="OK",
            data=ProbeOkResultData.from_dict({"valid": True}),
        ),
    )
```

### assign_client_to_group()

```python
async def assign_client_to_group(group_id, client_id, **kwargs)
```

Assign a client to a group

> Assigns a client to a group, making it a member of the group.
>
> Members of the group inherit the group authorizations, roles, and tenant assignments.

**Parameters:**

| Parameter   | Type   | Description                                             |
| ----------- | ------ | ------------------------------------------------------- |
| `group_id`  | `str`  | The unique identifier of a group. Example: engineering. |
| `client_id` | str) – |                                                         |

    The unique identifier of an OAuth client.
    Minted outside the Camunda REST API: in SaaS by Console, in Self-Managed
    with OIDC by the external identity provider (e.g. EntraID, Keycloak,
    Okta). In Self-Managed with Basic authentication, machine-to-machine
    applications are modelled as users instead — see the user identifier.
    > Example: my-application.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group with the given ID was not found.
  - **errors.ConflictError** – If the response status code is 409. The client with the given ID is already assigned to the group.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a client to a group:**

```python
def assign_client_to_group_example(group_id: GroupId, client_id: ClientId) -> None:
    client = CamundaClient()

    client.assign_client_to_group(
        group_id=group_id,
        client_id=client_id,
    )
```

### assign_client_to_tenant()

```python
async def assign_client_to_tenant(tenant_id, client_id, **kwargs)
```

Assign a client to a tenant

> Assign the client to the specified tenant.
>
> The client can then access tenant data and perform authorized actions.

**Parameters:**

| Parameter   | Type   | Description                                                     |
| ----------- | ------ | --------------------------------------------------------------- |
| `tenant_id` | `str`  | The unique identifier of the tenant. Example: customer-service. |
| `client_id` | str) – |                                                                 |

    The unique identifier of an OAuth client.
    Minted outside the Camunda REST API: in SaaS by Console, in Self-Managed
    with OIDC by the external identity provider (e.g. EntraID, Keycloak,
    Okta). In Self-Managed with Basic authentication, machine-to-machine
    applications are modelled as users instead — see the user identifier.
    > Example: my-application.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The tenant was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a client to a tenant:**

```python
def assign_client_to_tenant_example(tenant_id: TenantId, client_id: ClientId) -> None:
    client = CamundaClient()

    client.assign_client_to_tenant(
        tenant_id=tenant_id,
        client_id=client_id,
    )
```

### assign_group_to_tenant()

```python
async def assign_group_to_tenant(tenant_id, group_id, **kwargs)
```

Assign a group to a tenant

> Assigns a group to a specified tenant.
>
> Group members (users, clients) can then access tenant data and perform authorized actions.

**Parameters:**

| Parameter   | Type  | Description                                                     |
| ----------- | ----- | --------------------------------------------------------------- |
| `tenant_id` | `str` | The unique identifier of the tenant. Example: customer-service. |
| `group_id`  | `str` | The unique identifier of a group. Example: engineering.         |
| `kwargs`    | `Any` |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant or group was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a group to a tenant:**

```python
def assign_group_to_tenant_example(tenant_id: TenantId, group_id: GroupId) -> None:
    client = CamundaClient()

    client.assign_group_to_tenant(
        tenant_id=tenant_id,
        group_id=group_id,
    )
```

### assign_mapping_rule_to_group()

```python
async def assign_mapping_rule_to_group(group_id, mapping_rule_id, **kwargs)
```

Assign a mapping rule to a group

> Assigns a mapping rule to a group.

**Parameters:**

| Parameter         | Type  | Description                                                        |
| ----------------- | ----- | ------------------------------------------------------------------ |
| `group_id`        | `str` | The unique identifier of a group. Example: engineering.            |
| `mapping_rule_id` | `str` | The unique identifier of a mapping rule. Example: my-mapping-rule. |
| `kwargs`          | `Any` |                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group or mapping rule with the given ID was not found.
  - **errors.ConflictError** – If the response status code is 409. The mapping rule with the given ID is already assigned to the group.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a mapping rule to a group:**

```python
def assign_mapping_rule_to_group_example(group_id: GroupId, mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    client.assign_mapping_rule_to_group(
        group_id=group_id,
        mapping_rule_id=mapping_rule_id,
    )
```

### assign_mapping_rule_to_tenant()

```python
async def assign_mapping_rule_to_tenant(tenant_id, mapping_rule_id, **kwargs)
```

Assign a mapping rule to a tenant

> Assign a single mapping rule to a specified tenant.

**Parameters:**

| Parameter         | Type  | Description                                                        |
| ----------------- | ----- | ------------------------------------------------------------------ |
| `tenant_id`       | `str` | The unique identifier of the tenant. Example: customer-service.    |
| `mapping_rule_id` | `str` | The unique identifier of a mapping rule. Example: my-mapping-rule. |
| `kwargs`          | `Any` |                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant or mapping rule was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a mapping rule to a tenant:**

```python
def assign_mapping_rule_to_tenant_example(tenant_id: TenantId, mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    client.assign_mapping_rule_to_tenant(
        tenant_id=tenant_id,
        mapping_rule_id=mapping_rule_id,
    )
```

### assign_process_instance_business_id()

```python
async def assign_process_instance_business_id(process_instance_key, *, data, **kwargs)
```

Assign business id to process instance

> Assigns a business id to an already-running process instance that currently has none.
>
> The assignment is single and irreversible: only artifacts created after the assignment
> (for example future jobs, user tasks, decision instances, and message subscriptions) carry
> the business id, while existing artifacts are not retroactively enriched. Re-sending the
> same business id succeeds as a no-op. This endpoint is only useful while business id
> uniqueness enforcement is disabled; when it is enabled, the request is rejected with a 409
> response.

**Parameters:**

| Parameter              | Type                                             | Description                                                                         |
| ---------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `process_instance_key` | `str`                                            | System-generated key for a process instance. Example: 2251799813690746.             |
| `data`                 | `ProcessInstanceBusinessIdAssignmentInstruction` | The instruction describing the business id to assign to a running process instance. |
| `kwargs`               | `Any`                                            |                                                                                     |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The process instance is not found.
  - **errors.ConflictError** – If the response status code is 409. The business id assignment failed because the process instance is not eligible, for example it already has a different business id, it is a call-activity child, or business id uniqueness enforcement is enabled. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a business id to a process instance:**

```python
def assign_process_instance_business_id_example(process_instance_key: ProcessInstanceKey) -> None:
    client = CamundaClient()

    client.assign_process_instance_business_id(
        process_instance_key=process_instance_key,
        data=ProcessInstanceBusinessIdAssignmentInstruction(
            business_id=BusinessId("order-12345"),
        ),
    )
```

### assign_role_to_client()

```python
async def assign_role_to_client(role_id, client_id, **kwargs)
```

Assign a role to a client

> Assigns the specified role to the client. The client will inherit the authorizations associated with
> this role.

**Parameters:**

| Parameter   | Type   | Description                                      |
| ----------- | ------ | ------------------------------------------------ |
| `role_id`   | `str`  | The unique identifier of a role. Example: admin. |
| `client_id` | str) – |                                                  |

    The unique identifier of an OAuth client.
    Minted outside the Camunda REST API: in SaaS by Console, in Self-Managed
    with OIDC by the external identity provider (e.g. EntraID, Keycloak,
    Okta). In Self-Managed with Basic authentication, machine-to-machine
    applications are modelled as users instead — see the user identifier.
    > Example: my-application.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role with the given ID was not found.
  - **errors.ConflictError** – If the response status code is 409. The role was already assigned to the client with the given ID.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a role to a client:**

```python
def assign_role_to_client_example(role_id: RoleId, client_id: ClientId) -> None:
    client = CamundaClient()

    client.assign_role_to_client(
        role_id=role_id,
        client_id=client_id,
    )
```

### assign_role_to_group()

```python
async def assign_role_to_group(role_id, group_id, **kwargs)
```

Assign a role to a group

> Assigns the specified role to the group. Every member of the group (user or client) will inherit the
> authorizations associated with this role.

**Parameters:**

| Parameter  | Type  | Description                                             |
| ---------- | ----- | ------------------------------------------------------- |
| `role_id`  | `str` | The unique identifier of a role. Example: admin.        |
| `group_id` | `str` | The unique identifier of a group. Example: engineering. |
| `kwargs`   | `Any` |                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role or group with the given ID was not found.
  - **errors.ConflictError** – If the response status code is 409. The role is already assigned to the group with the given ID.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a role to a group:**

```python
def assign_role_to_group_example(role_id: RoleId, group_id: GroupId) -> None:
    client = CamundaClient()

    client.assign_role_to_group(
        role_id=role_id,
        group_id=group_id,
    )
```

### assign_role_to_mapping_rule()

```python
async def assign_role_to_mapping_rule(role_id, mapping_rule_id, **kwargs)
```

Assign a role to a mapping rule

> Assigns a role to a mapping rule.

**Parameters:**

| Parameter         | Type  | Description                                                        |
| ----------------- | ----- | ------------------------------------------------------------------ |
| `role_id`         | `str` | The unique identifier of a role. Example: admin.                   |
| `mapping_rule_id` | `str` | The unique identifier of a mapping rule. Example: my-mapping-rule. |
| `kwargs`          | `Any` |                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role or mapping rule with the given ID was not found.
  - **errors.ConflictError** – If the response status code is 409. The role is already assigned to the mapping rule with the given ID.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a role to a mapping rule:**

```python
def assign_role_to_mapping_rule_example(role_id: RoleId, mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    client.assign_role_to_mapping_rule(
        role_id=role_id,
        mapping_rule_id=mapping_rule_id,
    )
```

### assign_role_to_tenant()

```python
async def assign_role_to_tenant(tenant_id, role_id, **kwargs)
```

Assign a role to a tenant

> Assigns a role to a specified tenant.
>
> Users, Clients or Groups, that have the role assigned, will get access to the tenant’s data and can
> perform actions according to their authorizations.

**Parameters:**

| Parameter   | Type  | Description                                                     |
| ----------- | ----- | --------------------------------------------------------------- |
| `tenant_id` | `str` | The unique identifier of the tenant. Example: customer-service. |
| `role_id`   | `str` | The unique identifier of a role. Example: admin.                |
| `kwargs`    | `Any` |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant or role was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a role to a tenant:**

```python
def assign_role_to_tenant_example(tenant_id: TenantId, role_id: RoleId) -> None:
    client = CamundaClient()

    client.assign_role_to_tenant(
        tenant_id=tenant_id,
        role_id=role_id,
    )
```

### assign_role_to_user()

```python
async def assign_role_to_user(role_id, username, **kwargs)
```

Assign a role to a user

> Assigns the specified role to the user. The user will inherit the authorizations associated with
> this role.

**Parameters:**

| Parameter  | Type  | Description                                      |
| ---------- | ----- | ------------------------------------------------ |
| `role_id`  | `str` | The unique identifier of a role. Example: admin. |
| `username` | `str` | The unique name of a user. Example: swillis.     |
| `kwargs`   | `Any` |                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role or user with the given ID or username was not found.
  - **errors.ConflictError** – If the response status code is 409. The role is already assigned to the user with the given ID.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a role to a user:**

```python
def assign_role_to_user_example(role_id: RoleId, username: Username) -> None:
    client = CamundaClient()

    client.assign_role_to_user(
        role_id=role_id,
        username=username,
    )
```

### assign_user_task()

```python
async def assign_user_task(user_task_key, *, data, **kwargs)
```

Assign user task

> Assigns a user task with the given key to the given assignee. Assignment waits for blocking task
> listeners on this lifecycle transition. If listener processing is delayed beyond the request
> timeout, this endpoint can return 504. Other gateway timeout causes are also possible. Retry with
> backoff and inspect listener worker availability and logs when this repeats.

**Parameters:**

| Parameter       | Type                        | Description                           |
| --------------- | --------------------------- | ------------------------------------- |
| `user_task_key` | `str`                       | System-generated key for a user task. |
| `data`          | `UserTaskAssignmentRequest` |                                       |
| `kwargs`        | `Any`                       |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The user task with the given key was not found.
  - **errors.ConflictError** – If the response status code is 409. The user task with the given key is in the wrong state currently. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request timed out between the gateway and the broker. For these endpoints, this often happens when user task listeners are configured and the corresponding listener job is not completed within the request timeout. Common causes include no available job workers for the listener type, busy or crashed job workers, or delayed job completion. As with any gateway timeout, general timeout causes (for example transient network issues) can also result in a 504 response. Troubleshooting: - verify that job workers for the listener type are running and healthy - check worker logs for crashes, retries, and completion failures - check network connectivity between workers, gateway, and broker - retry with backoff after transient failures - fail without retries if a problem persists
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a user task:**

```python
def assign_user_task_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    client.assign_user_task(
        user_task_key=user_task_key,
        data=UserTaskAssignmentRequest(
            assignee="user@example.com",
        ),
    )
```

### assign_user_to_group()

```python
async def assign_user_to_group(group_id, username, **kwargs)
```

Assign a user to a group

> Assigns a user to a group, making the user a member of the group.
>
> Group members inherit the group authorizations, roles, and tenant assignments.

**Parameters:**

| Parameter  | Type  | Description                                             |
| ---------- | ----- | ------------------------------------------------------- |
| `group_id` | `str` | The unique identifier of a group. Example: engineering. |
| `username` | `str` | The unique name of a user. Example: swillis.            |
| `kwargs`   | `Any` |                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group or user with the given ID or username was not found.
  - **errors.ConflictError** – If the response status code is 409. The user with the given ID is already assigned to the group.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a user to a group:**

```python
def assign_user_to_group_example(group_id: GroupId, username: Username) -> None:
    client = CamundaClient()

    client.assign_user_to_group(
        group_id=group_id,
        username=username,
    )
```

### assign_user_to_tenant()

```python
async def assign_user_to_tenant(tenant_id, username, **kwargs)
```

Assign a user to a tenant

> Assign a single user to a specified tenant. The user can then access tenant data and perform
> authorized actions.

**Parameters:**

| Parameter   | Type  | Description                                                     |
| ----------- | ----- | --------------------------------------------------------------- |
| `tenant_id` | `str` | The unique identifier of the tenant. Example: customer-service. |
| `username`  | `str` | The unique name of a user. Example: swillis.                    |
| `kwargs`    | `Any` |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant or user was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Assign a user to a tenant:**

```python
def assign_user_to_tenant_example(tenant_id: TenantId, username: Username) -> None:
    client = CamundaClient()

    client.assign_user_to_tenant(
        tenant_id=tenant_id,
        username=username,
    )
```

### auth_provider

```python
auth_provider: [AuthProvider](runtime.md#camunda_orchestration_sdk.runtime.auth.AuthProvider)
```

### broadcast_signal()

```python
async def broadcast_signal(*, data, **kwargs)
```

Broadcast signal

> Broadcasts a signal.

**Parameters:**

| Parameter | Type                     | Description |
| --------- | ------------------------ | ----------- |
| `data`    | `SignalBroadcastRequest` |             |
| `kwargs`  | `Any`                    |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The signal is not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  SignalBroadcastResult
- **Return type:**
  SignalBroadcastResult

#### Examples

**Broadcast a signal:**

```python
def broadcast_signal_example() -> None:
    client = CamundaClient()

    result = client.broadcast_signal(
        data=SignalBroadcastRequest(
            signal_name="order-cancelled",
        )
    )

    print(f"Signal key: {result.signal_key}")
```

### cancel_batch_operation()

```python
async def cancel_batch_operation(batch_operation_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Cancel Batch operation

> Cancels a running batch operation.
>
> This is done asynchronously, the progress can be tracked using the batch operation status endpoint
> (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter             | Type             | Description                                                             |
| --------------------- | ---------------- | ----------------------------------------------------------------------- |
| `batch_operation_key` | `str`            | System-generated key for an batch operation. Example: 2251799813684321. |
| `data`                | `Any` \| `Unset` |                                                                         |
| `kwargs`              | `Any`            |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The batch operation was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Cancel a batch operation:**

```python
def cancel_batch_operation_example(batch_operation_key: BatchOperationKey) -> None:
    client = CamundaClient()

    client.cancel_batch_operation(
        batch_operation_key=batch_operation_key,
    )
```

### cancel_cluster_rebalance()

```python
async def cancel_cluster_rebalance(**kwargs)
```

Stop the running rebalance

> Asks the running rebalance to stop once the transfer in flight has finished. Partitions already
> transferred keep their new leaders, and those the rebalance had not yet reached keep their current
> ones.
>
> Cancellation requests are idempotent and always accepted. The wasRunning response field can be
> used to distinguish a cancellation that found a running rebalance from one that did not.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.BadGatewayError** – If the response status code is 502. The coordinator was reached, but its response was absent or unusable.
  - **errors.ServiceUnavailableError** – If the response status code is 503. No coordinator is currently available or reachable.
  - **errors.GatewayTimeoutError** – If the response status code is 504. The coordinator did not answer before the request timeout.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RebalanceCancellationResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  RebalanceCancellationResponse

#### Examples

**Cancel the running cluster rebalance:**

```python
def cancel_cluster_rebalance_example() -> None:
    client = CamundaClient()

    # Asks the running rebalance to stop after the in-flight transfer finishes.
    # Partitions already rebalanced keep their new leaders.
    result = client.cancel_cluster_rebalance()

    if result.was_running:
        print("Rebalance was running and has been asked to stop.")
    else:
        print("No rebalance was running.")
```

### cancel_process_instance()

```python
async def cancel_process_instance(process_instance_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Cancel process instance

> Cancels a running process instance. As a cancellation includes more than just the removal of the
> process instance resource, the cancellation resource must be posted. Cancellation can wait on
> listener-related processing; when that processing does not complete in time, this endpoint can
> return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener
> worker availability and logs when this repeats.

**Parameters:**

| Parameter              | Type                                                | Description                                                             |
| ---------------------- | --------------------------------------------------- | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                                               | System-generated key for a process instance. Example: 2251799813690746. |
| `data`                 | `CancelProcessInstanceRequest` \| `None` \| `Unset` |                                                                         |
| `kwargs`               | `Any`                                               |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The process instance is not found.
  - **errors.ConflictError** – If the response status code is 409. The process instance cannot be canceled, for example because it is already being terminated or because it is a child process instance. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request timed out between the gateway and the broker. For these endpoints, this often happens when user task listeners are configured and the corresponding listener job is not completed within the request timeout. Common causes include no available job workers for the listener type, busy or crashed job workers, or delayed job completion. As with any gateway timeout, general timeout causes (for example transient network issues) can also result in a 504 response. Troubleshooting: - verify that job workers for the listener type are running and healthy - check worker logs for crashes, retries, and completion failures - check network connectivity between workers, gateway, and broker - retry with backoff after transient failures - fail without retries if a problem persists
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Cancel a process instance:**

```python
def cancel_process_instance_example(process_definition_id: ProcessDefinitionId) -> None:
    client = CamundaClient()

    # Create a process instance and get its key from the response
    created = client.create_process_instance(
        data=ProcessCreationById(process_definition_id=process_definition_id)
    )

    # Cancel it using the key from the creation response
    client.cancel_process_instance(
        process_instance_key=created.process_instance_key,
    )
```

### cancel_process_instances_batch_operation()

```python
async def cancel_process_instances_batch_operation(*, data, **kwargs)
```

Cancel process instances (batch)

> Cancels multiple active or suspended process instances.
>
> Only ACTIVE and SUSPENDED root instances are cancelled; child instances are cancelled
> together with their root instance. The given filter only narrows the batch, so a filter on
> parentProcessInstanceKey matches no instances. Other state operators ($neq, $notIn,
> $exists, $like) are applied as given and are not validated.
> This is done asynchronously, the progress can be tracked using the batchOperationKey from the
> response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter | Type                                               | Description                                                                          |
| --------- | -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `data`    | `ProcessInstanceCancellationBatchOperationRequest` | The process instance filter that defines which process instances should be canceled. |
| `kwargs`  | `Any`                                              |                                                                                      |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The process instance batch operation failed, for example because the filter requests a top-level state other than ACTIVE or SUSPENDED through $eq or $in. States inside $or branches are not validated. More details are provided in the response body.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Cancel process instances in batch:**

```python
def cancel_process_instances_batch_operation_example() -> None:
    client = CamundaClient()

    result = client.cancel_process_instances_batch_operation(
        data=ProcessInstanceCancellationBatchOperationRequest(
            filter_=ProcessInstanceCancellationBatchOperationRequestFilter(),
        ),
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### change_cluster_mode()

```python
async def change_cluster_mode(*, mode, dry_run=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Change cluster mode

> Transitions the cluster between processing and recovery mode. This is a non-blocking operation: the
> request is acknowledged once the change has been accepted, before the transition itself has
> completed. Entering recovery mode deactivates all partitions so that only a restricted set of read-
> only operations remains available; exiting recovery mode returns the cluster to normal processing.
> Returns the planned cluster change so its progress can be monitored via the topology.

**Parameters:**

| Parameter | Type              | Description                                   |
| --------- | ----------------- | --------------------------------------------- |
| `mode`    | `Mode`            | The operating mode of a cluster’s partitions. |
| `dry_run` | `bool` \| `Unset` |                                               |
| `kwargs`  | `Any`             |                                               |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterModeChangeResponse
- **Return type:**
  ClusterModeChangeResponse

#### Examples

**Change cluster mode:**

```python
def change_cluster_mode_example() -> None:
    client = CamundaClient()

    # Pass dry_run=True to validate the request and inspect the resulting plan
    # without applying it. Omit it (or set it to False) to trigger the transition.
    result = client.change_cluster_mode(
        mode=Mode.RECOVERING,
        dry_run=True,
    )

    # Operations are grouped by physical tenant; a null tenant means the operation
    # is not scoped to one, such as a broker lifecycle operation.
    print(f"Cluster change {result.change_id}:")
    for group in result.planned_changes:
        print(f"  {group.physical_tenant_id or 'cluster-wide'}:")
        for operation in group.operations:
            mode = getattr(operation, "mode", None)
            suffix = f" -> {mode}" if mode else ""
            print(f"    {operation.operation}{suffix}")
```

### change_cluster_mode_as_cluster_admin()

```python
async def change_cluster_mode_as_cluster_admin(*, mode, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, dry_run=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Change the cluster mode of one or every physical tenant

> Transitions physical tenants between processing and recovery mode.
>
> If the physicalTenantId parameter is not provided, all available physical tenants are transitioned
> individually.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here.

**Parameters:**

| Parameter            | Type              | Description                                   |
| -------------------- | ----------------- | --------------------------------------------- |
| `mode`               | `Mode`            | The operating mode of a cluster’s partitions. |
| `physical_tenant_id` | `str` \| `Unset`  | Example: default.                             |
| `dry_run`            | `bool` \| `Unset` |                                               |
| `kwargs`             | `Any`             |                                               |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster.
  - **errors.ConflictError** – If the response status code is 409. The mode change conflicts with the cluster state, for example because another configuration change is in progress.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterModeChangeResponse
- **Return type:**
  ClusterModeChangeResponse

#### Examples

**Change cluster mode as cluster admin:**

```python
def change_cluster_mode_as_cluster_admin_example() -> None:
    client = CamundaClient()

    # The cluster-admin variant can target a single physical tenant. Omit
    # physical_tenant_id to apply the change to every physical tenant.
    result = client.change_cluster_mode_as_cluster_admin(
        mode=Mode.RECOVERING,
        physical_tenant_id="default",
        dry_run=True,
    )

    print(f"Cluster change {result.change_id}:")
    for group in result.planned_changes:
        print(f"  {group.physical_tenant_id or 'cluster-wide'}:")
        for operation in group.operations:
            mode = getattr(operation, "mode", None)
            suffix = f" -> {mode}" if mode else ""
            print(f"    {operation.operation}{suffix}")
```

### client

```python
client: [Client](configuration.md#camunda_orchestration_sdk.Client) | [AuthenticatedClient](configuration.md#camunda_orchestration_sdk.AuthenticatedClient)
```

### _property_ clock _: Clock_

the injected one when supplied, else the live clock.

- **Type:**
  Clock backing SDK cadence

### complete_job()

```python
async def complete_job(job_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Complete job

> Complete a job with the given payload, which allows completing the associated service task.

**Parameters:**

| Parameter | Type                              | Description                                                |
| --------- | --------------------------------- | ---------------------------------------------------------- |
| `job_key` | `str`                             | System-generated key for a job. Example: 2251799813653498. |
| `data`    | `JobCompletionRequest` \| `Unset` |                                                            |
| `kwargs`  | `Any`                             |                                                            |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The job with the given key was not found.
  - **errors.ConflictError** – If the response status code is 409. The job with the given key is in the wrong state currently. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Complete a job:**

```python
def complete_job_example(job_key: JobKey) -> None:
    client = CamundaClient()

    client.complete_job(
        job_key=job_key,
        data=JobCompletionRequest(
            variables=JobCompletionRequestVariables.from_dict(
                {"paymentId": "PAY-123", "status": "completed"}
            )
        ),
    )
```

### complete_user_task()

```python
async def complete_user_task(user_task_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Complete user task

> Completes a user task with the given key. Completion waits for blocking task listeners on this
> lifecycle transition. If listener processing is delayed beyond the request timeout, this endpoint
> can return 504. Other gateway timeout causes are also possible. Retry with backoff and inspect
> listener worker availability and logs when this repeats.

**Parameters:**

| Parameter       | Type                                   | Description                           |
| --------------- | -------------------------------------- | ------------------------------------- |
| `user_task_key` | `str`                                  | System-generated key for a user task. |
| `data`          | `UserTaskCompletionRequest` \| `Unset` |                                       |
| `kwargs`        | `Any`                                  |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The user task with the given key was not found.
  - **errors.ConflictError** – If the response status code is 409. The user task with the given key is in the wrong state currently. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request timed out between the gateway and the broker. For these endpoints, this often happens when user task listeners are configured and the corresponding listener job is not completed within the request timeout. Common causes include no available job workers for the listener type, busy or crashed job workers, or delayed job completion. As with any gateway timeout, general timeout causes (for example transient network issues) can also result in a 504 response. Troubleshooting: - verify that job workers for the listener type are running and healthy - check worker logs for crashes, retries, and completion failures - check network connectivity between workers, gateway, and broker - retry with backoff after transient failures - fail without retries if a problem persists
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Complete a user task:**

```python
def complete_user_task_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    variables = UserTaskCompletionRequestVariables()
    variables["approved"] = True

    client.complete_user_task(
        user_task_key=user_task_key,
        data=UserTaskCompletionRequest(
            variables=variables,
        ),
    )
```

### configuration

```python
configuration: [CamundaSdkConfiguration](runtime.md#camunda_orchestration_sdk.runtime.configuration_resolver.CamundaSdkConfiguration)
```

### correlate_message()

```python
async def correlate_message(*, data, **kwargs)
```

Correlate message

> Publishes a message and correlates it to a subscription.
>
> If correlation is successful it will return the first process instance key the message correlated
> with.
> The message is not buffered.
> Use the publish message endpoint to send messages that can be buffered.

**Parameters:**

| Parameter | Type                        | Description |
| --------- | --------------------------- | ----------- |
| `data`    | `MessageCorrelationRequest` |             |
| `kwargs`  | `Any`                       |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  MessageCorrelationResult
- **Return type:**
  MessageCorrelationResult

#### Examples

**Correlate a message:**

```python
def correlate_message_example() -> None:
    client = CamundaClient()

    result = client.correlate_message(
        data=MessageCorrelationRequest(
            name="payment-received",
            correlation_key="order-12345",
        )
    )

    print(f"Message key: {result.message_key}")
```

### create_admin_user()

```python
async def create_admin_user(*, data, **kwargs)
```

Create admin user

> Creates a new user and assigns the admin role to it. This endpoint is only usable when users are
> managed in the Orchestration Cluster and while no user is assigned to the admin role.

**Parameters:**

| Parameter | Type          | Description |
| --------- | ------------- | ----------- |
| `data`    | `UserRequest` |             |
| `kwargs`  | `Any`         |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.ConflictError** – If the response status code is 409. A user with this username already exists.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  UserCreateResult
- **Return type:**
  UserCreateResult

#### Examples

**Create an admin user:**

```python
def create_admin_user_example(username: Username) -> None:
    client = CamundaClient()

    result = client.create_admin_user(
        data=UserRequest(
            username=username,
            name="Admin User",
            email="admin@example.com",
            password="admin-password",
        ),
    )

    print(f"Admin user: {result.username}")
```

### create_agent_instance()

```python
async def create_agent_instance(*, data, **kwargs)
```

Create agent instance

> Creates a new agent instance. The returned key identifies the instance and must
> be used in subsequent update and query calls.

**Parameters:**

| Parameter | Type                           | Description                             |
| --------- | ------------------------------ | --------------------------------------- |
| `data`    | `AgentInstanceCreationRequest` | Request to create a new agent instance. |
| `kwargs`  | `Any`                          |                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The elementInstanceKey does not correspond to an active element instance. More details are provided in the response body.
  - **errors.ConflictError** – If the response status code is 409. An agent instance already exists for the given element instance.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AgentInstanceCreationResult
- **Return type:**
  AgentInstanceCreationResult

#### Examples

**Create an agent instance:**

```python
def create_agent_instance_example(
    element_instance_key: ElementInstanceKey,
    job_key: JobKey,
    # Engine-minted: take the token from the job activation response, never build one.
    job_lease_token: JobLeaseToken,
) -> None:
    client = CamundaClient()

    result = client.create_agent_instance(
        data=AgentInstanceCreationRequest(
            element_instance_key=element_instance_key,
            job_key=job_key,
            job_lease_token=job_lease_token,
            history=[
                # A CONFIGURATION item is mandatory on creation; it carries the model,
                # provider and system prompt in role-specific fields, not in content.
                AgentInstanceHistoryItem(
                    history_item_id=HistoryItemId("configuration-1"),
                    loop_iteration=1,
                    role=AgentInstanceHistoryItemRole.CONFIGURATION,
                    content=[],
                    produced_at=datetime.datetime.now(datetime.timezone.utc),
                    model="gpt-4o",
                    provider="openai",
                    system_prompt=[
                        TextContent(content_type="TEXT", text="You are a helpful assistant."),
                    ],
                    limits=AgentInstanceHistoryItemLimits(
                        max_model_calls=10,
                        max_tool_calls=20,
                        max_tokens=100_000,
                    ),
                ),
            ],
        ),
    )

    print(f"Created agent instance: {result.agent_instance_key}")
```

### create_authorization()

```python
async def create_authorization(*, data, **kwargs)
```

Create authorization

> Create the authorization.

**Parameters:**

| Parameter | Type                                                                 | Description |
| --------- | -------------------------------------------------------------------- | ----------- |
| `data`    | `AuthorizationIdBasedRequest` \| `AuthorizationPropertyBasedRequest` |             |
| `kwargs`  | `Any`                                                                |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The owner was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AuthorizationCreateResult
- **Return type:**
  AuthorizationCreateResult

#### Examples

**Create an authorization:**

```python
def create_authorization_example() -> None:
    client = CamundaClient()

    result = client.create_authorization(
        data=AuthorizationIdBasedRequest(
            resource_type=AuthorizationIdBasedRequestResourceType.PROCESS_DEFINITION,
            permission_types=[
                AuthorizationIdBasedRequestPermissionTypesItem.READ,
                AuthorizationIdBasedRequestPermissionTypesItem.UPDATE,
            ],
            resource_id="my-process",
            owner_type=OwnerTypeEnum.USER,
            owner_id="user@example.com",
        ),
    )

    print(f"Authorization key: {result.authorization_key}")
```

### create_deployment()

```python
async def create_deployment(*, data, **kwargs)
```

Deploy resources

> Deploys one or more resources, including BPMN processes, DMN decision models, forms, RPA resources,
> and generic files.
> A deployment can contain any file type. Files that are not interpreted as BPMN, DMN, form, or RPA
> resources are stored as deployable generic resources in the engine.
> This is an atomic call, i.e. either all resources are deployed or none of them are.

**Parameters:**

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `data`    | `CreateDeploymentData` |             |
| `kwargs`  | `Any`                  |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DeploymentResult
- **Return type:**
  DeploymentResult

#### Examples

**From files:**

```python
def deploy_resources_example() -> None:
    client = CamundaClient()

    result = client.deploy_resources_from_files(
        ["order-process.bpmn", "decision.dmn"]
    )

    print(f"Deployment key: {result.deployment_key}")
    for process in result.processes:
        print(
            f"  Process: {process.process_definition_id} v{process.process_definition_version}"
        )
    for decision in result.decisions:
        print(f"  Decision: {decision.decision_definition_id}")
```

**With tenant ID:**

```python
def deploy_resources_with_tenant_example() -> None:
    client = CamundaClient()

    result = client.deploy_resources_from_files(
        ["order-process.bpmn"],
        tenant_id="my-tenant",
    )

    print(f"Deployment key: {result.deployment_key}")
    print(f"Tenant: {result.tenant_id}")
```

### create_document()

```python
async def create_document(*, data, store_id=<camunda_orchestration_sdk.types.Unset object>, document_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Upload document

> Upload a document to the Camunda 8 cluster.
>
> Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-
> production), local (non-production)

**Parameters:**

| Parameter     | Type                 | Description                                      |
| ------------- | -------------------- | ------------------------------------------------ |
| `store_id`    | `str` \| `Unset`     |                                                  |
| `document_id` | `str` \| `Unset`     | Document Id that uniquely identifies a document. |
| `data`        | `CreateDocumentData` |                                                  |
| `kwargs`      | `Any`                |                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnsupportedMediaTypeError** – If the response status code is 415. The server cannot process the request because the media type (Content-Type) of the request payload is not supported by the server for the requested resource and method.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DocumentReference
- **Return type:**
  DocumentReference

#### Examples

**Create a document:**

```python
def create_document_example() -> None:
    import io

    client = CamundaClient()

    result = client.create_document(
        data=CreateDocumentData(
            file=File(payload=io.BytesIO(b"hello world"), file_name="example.txt"),
        ),
    )

    print(f"Document ID: {result.document_id}")
```

### create_document_link()

```python
async def create_document_link(document_id, *, data, store_id=<camunda_orchestration_sdk.types.Unset object>, content_hash=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Create document link

> Create a link to a document in the Camunda 8 cluster.
>
> Note that this is currently supported for document stores of type: AWS, Azure, GCP

**Parameters:**

| Parameter      | Type                  | Description                                      |
| -------------- | --------------------- | ------------------------------------------------ |
| `document_id`  | `str`                 | Document Id that uniquely identifies a document. |
| `store_id`     | `str` \| `Unset`      |                                                  |
| `content_hash` | `str` \| `Unset`      |                                                  |
| `data`         | `DocumentLinkRequest` |                                                  |
| `kwargs`       | `Any`                 |                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DocumentLink
- **Return type:**
  DocumentLink

#### Examples

**Create a document link:**

```python
def create_document_link_example(document_id: DocumentId) -> None:
    client = CamundaClient()

    result = client.create_document_link(
        document_id=document_id,
        data=DocumentLinkRequest(),
    )

    print(f"Document link: {result.url}")
```

### create_documents()

```python
async def create_documents(*, data, store_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Upload multiple documents

> Upload multiple documents to the Camunda 8 cluster.
>
> The caller must provide a file name for each document, which will be used in case of a multi-status
> response
> to identify which documents failed to upload. The file name can be provided in the Content-
> Disposition header
> of the file part or in the fileName field of the metadata. You can add a parallel array of
> metadata objects. These
> are matched with the files based on index, and must have the same length as the files array.
> To pass homogenous metadata for all files, spread the metadata over the metadata array.
> A filename value provided explicitly via the metadata array in the request overrides the Content-
> Disposition header
> of the file part.
>
> In case of a multi-status response, the response body will contain a list of
> DocumentBatchProblemDetail objects,
> each of which contains the file name of the document that failed to upload and the reason for the
> failure.
> The client can choose to retry the whole batch or individual documents based on the response.
>
> Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-
> production), local (non-production)

**Parameters:**

| Parameter  | Type                  | Description |
| ---------- | --------------------- | ----------- |
| `store_id` | `str` \| `Unset`      |             |
| `data`     | `CreateDocumentsData` |             |
| `kwargs`   | `Any`                 |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnsupportedMediaTypeError** – If the response status code is 415. The server cannot process the request because the media type (Content-Type) of the request payload is not supported by the server for the requested resource and method.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DocumentCreationBatchResponse
- **Return type:**
  DocumentCreationBatchResponse

#### Examples

**Create documents:**

```python
def create_documents_example() -> None:
    import io

    client = CamundaClient()

    result = client.create_documents(
        data=CreateDocumentsData(
            files=[
                File(payload=io.BytesIO(b"file one"), file_name="one.txt"),
                File(payload=io.BytesIO(b"file two"), file_name="two.txt"),
            ],
        ),
    )

    if not isinstance(result.created_documents, Unset):
        for doc in result.created_documents:
            print(f"Created document: {doc.document_id}")
```

### create_element_instance_variables()

```python
async def create_element_instance_variables(element_instance_key, *, data, **kwargs)
```

Update element instance variables

> Updates all the variables of a particular scope (for example, process instance, element instance)
> with the given variable data.
> Specify the element instance in the elementInstanceKey parameter.
> Variable updates can be delayed by listener-related processing; if processing exceeds the
> request timeout, this endpoint can return 504. Other gateway timeout causes are also
> possible. Retry with backoff and inspect listener worker availability and logs when this
> repeats.

**Parameters:**

| Parameter              | Type                 | Description                                                             |
| ---------------------- | -------------------- | ----------------------------------------------------------------------- |
| `element_instance_key` | `str`                | System-generated key for a element instance. Example: 2251799813686789. |
| `data`                 | `SetVariableRequest` |                                                                         |
| `kwargs`               | `Any`                |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request timed out between the gateway and the broker. For these endpoints, this often happens when user task listeners are configured and the corresponding listener job is not completed within the request timeout. Common causes include no available job workers for the listener type, busy or crashed job workers, or delayed job completion. As with any gateway timeout, general timeout causes (for example transient network issues) can also result in a 504 response. Troubleshooting: - verify that job workers for the listener type are running and healthy - check worker logs for crashes, retries, and completion failures - check network connectivity between workers, gateway, and broker - retry with backoff after transient failures - fail without retries if a problem persists
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Create element instance variables:**

```python
def create_element_instance_variables_example(
    element_instance_key: ElementInstanceKey,
) -> None:
    client = CamundaClient()

    variables = SetVariableRequestVariables.from_dict({"myVar": "myValue"})
    client.create_element_instance_variables(
        element_instance_key=element_instance_key,
        data=SetVariableRequest(
            variables=variables,
        ),
    )
```

### create_global_cluster_variable()

```python
async def create_global_cluster_variable(*, data, **kwargs)
```

Create a global-scoped cluster variable

> Create a global-scoped cluster variable.

**Parameters:**

| Parameter | Type                           | Description |
| --------- | ------------------------------ | ----------- |
| `data`    | `CreateClusterVariableRequest` |             |
| `kwargs`  | `Any`                          |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.ConflictError** – If the response status code is 409. A cluster variable with this name already exists.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterVariableResult
- **Return type:**
  ClusterVariableResult

#### Examples

**Create a global cluster variable:**

```python
def create_global_cluster_variable_example(name: ClusterVariableName) -> None:
    client = CamundaClient()

    result = client.create_global_cluster_variable(
        data=CreateClusterVariableRequest(
            name=name,
            value={"key": "my-value"},
        ),
    )

    print(f"Created variable: {result.name}")
```

### create_global_task_listener()

```python
async def create_global_task_listener(*, data, **kwargs)
```

Create global user task listener

> Create a new global user task listener.

**Parameters:**

| Parameter | Type                              | Description |
| --------- | --------------------------------- | ----------- |
| `data`    | `CreateGlobalTaskListenerRequest` |             |
| `kwargs`  | `Any`                             |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.ConflictError** – If the response status code is 409. A global listener with this id already exists.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GlobalTaskListenerResult
- **Return type:**
  GlobalTaskListenerResult

#### Examples

**Create a global task listener:**

```python
def create_global_task_listener_example() -> None:
    client = CamundaClient()

    result = client.create_global_task_listener(
        data=CreateGlobalTaskListenerRequest(
            id=GlobalListenerId("audit-log-listener"),
            event_types=[GlobalTaskListenerEventTypeEnum.COMPLETING],
            type_="my-task-listener",
        ),
    )

    print(f"Task listener: {result.id}")
```

### create_group()

```python
async def create_group(*, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Create group

> Create a new group.
>
> The supplied groupId is validated against \`\` ^[a-zA-Z0-9_~@.+-]+$ \`\`
> (max 256 characters) by IdentifierValidator.validateId in the
> runtime. This strict validation applies wherever the Groups API
> is available: in OIDC deployments that set
> camunda.security.authentication.oidc.groupsClaim the Groups
> API (including this endpoint) is disabled entirely, so group
> CRUD never sees externally-minted IdP IDs. The BYOG relaxation
> only loosens validation when a group is referenced _as a member_
> of a role or tenant (assignRoleToGroup,
> assignGroupToTenant); group CRUD itself always uses the strict
> default-id regex. The constraint is not advertised on the
> GroupId schema so that the same schema can be reused at
> member-reference sites without falsely rejecting
> externally-minted IdP group IDs there.

**Parameters:**

| Parameter | Type                            | Description |
| --------- | ------------------------------- | ----------- |
| `data`    | `GroupCreateRequest` \| `Unset` |             |
| `kwargs`  | `Any`                           |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.ConflictError** – If the response status code is 409. Group with this id already exists.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GroupCreateResult
- **Return type:**
  GroupCreateResult

#### Examples

**Create a group:**

```python
def create_group_example(group_id: GroupId) -> None:
    client = CamundaClient()

    result = client.create_group(
        data=GroupCreateRequest(group_id=group_id, name="Engineering"),
    )

    print(f"Group: {result.group_id}")
```

### create_job_worker(config: [WorkerConfig](runtime.md#camunda_orchestration_sdk.runtime.job_worker.WorkerConfig), callback: Callable[[[ConnectedJobContext](runtime.md#camunda_orchestration_sdk.runtime.job_worker.ConnectedJobContext)], Coroutine[Any, Any, dict[str, Any] | JobCompletionRequest | None]] | Callable[[[SyncJobContext](runtime.md#camunda_orchestration_sdk.runtime.job_worker.SyncJobContext)], dict[str, Any] | JobCompletionRequest | None], auto_start: bool = True, , execution_strategy: Literal['auto', 'async', 'thread'] = 'auto', startup_jitter_max_seconds: float | None = None) → [JobWorker](runtime.md#camunda_orchestration_sdk.runtime.job_worker.JobWorker)

### create_job_worker(config: [WorkerConfig](runtime.md#camunda_orchestration_sdk.runtime.job_worker.WorkerConfig), callback: Callable[[[JobContext](runtime.md#camunda_orchestration_sdk.runtime.job_worker.JobContext)], Coroutine[Any, Any, dict[str, Any] | JobCompletionRequest | None]] | Callable[[[JobContext](runtime.md#camunda_orchestration_sdk.runtime.job_worker.JobContext)], dict[str, Any] | JobCompletionRequest | None], auto_start: bool = True, , execution_strategy: Literal['process'], startup_jitter_max_seconds: float | None = None) → [JobWorker](runtime.md#camunda_orchestration_sdk.runtime.job_worker.JobWorker)

**Parameters:**

| Parameter                    | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Description |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `config`                     | [WorkerConfig](runtime.md#camunda_orchestration_sdk.runtime.job_worker.WorkerConfig)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |             |
| `callback`                   | Callable [ [[ConnectedJobContext](runtime.md#camunda_orchestration_sdk.runtime.job_worker.ConnectedJobContext) ] , Coroutine [Any , Any , dict [str , Any ] \| `JobCompletionRequest` \| None ] ] \| Callable [ [[SyncJobContext](runtime.md#camunda_orchestration_sdk.runtime.job_worker.SyncJobContext) ] , dict [str , Any ] \| `JobCompletionRequest` \| None ] \| Callable [ [[JobContext](runtime.md#camunda_orchestration_sdk.runtime.job_worker.JobContext) ] , Coroutine [Any , Any , dict [str , Any ] \| `JobCompletionRequest` \| None ] ] \| Callable [ [[JobContext](runtime.md#camunda_orchestration_sdk.runtime.job_worker.JobContext) ] , dict [str , Any ] \| `JobCompletionRequest` \| None ] |             |
| `auto_start`                 | `bool`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |             |
| `execution_strategy`         | Literal [ 'auto' , 'async' , 'thread' , 'process' ]                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |             |
| `startup_jitter_max_seconds` | `float` \| `None`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |             |

- **Return type:**
  [_JobWorker_](runtime.md#camunda_orchestration_sdk.runtime.job_worker.JobWorker)

### create_mapping_rule()

```python
async def create_mapping_rule(*, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Create mapping rule

> Create a new mapping rule

**Parameters:**

| Parameter | Type                                  | Description |
| --------- | ------------------------------------- | ----------- |
| `data`    | `MappingRuleCreateRequest` \| `Unset` |             |
| `kwargs`  | `Any`                                 |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. The request to create a mapping rule was denied. More details are provided in the response body.
  - **errors.NotFoundError** – If the response status code is 404. The request to create a mapping rule was denied.
  - **errors.ConflictError** – If the response status code is 409. Mapping rule with this id already exists.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  MappingRuleCreateResult
- **Return type:**
  MappingRuleCreateResult

#### Examples

**Create a mapping rule:**

```python
def create_mapping_rule_example(mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    result = client.create_mapping_rule(
        data=MappingRuleCreateRequest(
            mapping_rule_id=mapping_rule_id,
            claim_name="groups",
            claim_value="engineering",
            name="Engineering Group Mapping",
        ),
    )

    print(f"Mapping rule: {result.mapping_rule_id}")
```

### create_probe()

```python
async def create_probe(*, data, **kwargs)
```

Create probe (alpha)

> Asks a worker a short question and waits for its answer in the same request.
>
> The probe is routed on probeId: a worker that polls for this probe ID with
> POST /v2/probes/activation collects it and answers with
> POST /v2/probes/{probeKey}/answer. The engine evaluates input when the probe is
> created and injects the values of the secrets it references before a worker collects it.
>
> The probe ends at its deadline, requestTimeout after the gateway received the request.
> Wait at least requestTimeout plus one second for the HTTP response, so that you get the
> reason the probe ended instead of a client-side timeout. With requestTimeout absent or
> 0, the deadline uses the cluster’s request timeout, capped at 30 seconds.
>
> This endpoint is an alpha feature and may be subject to change
> in future releases.

**Parameters:**

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `data`    | `ProbeCreationRequest` |             |
| `kwargs`  | `Any`                  |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The request is invalid, or the probe ended because of its secrets. The title of the problem tells the two apart: - INVALID_ARGUMENT: the body is invalid, for example a blank input, a probe ID that is not valid, a requestTimeout out of range, or an input that is not a valid expression or does not evaluate to a context. - SECRET_RESOLUTION_ERROR: a secret that the input references could not be resolved, or its value could not be injected into the input.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. No worker collected the probe before its deadline: no worker polls this probe ID, or the workers that poll it lack the ANSWER permission on it. The title is NO_WORKER.
  - **errors.PayloadTooLargeError** – If the response status code is 413. The request is too large to be written to the log. The title is PAYLOAD_TOO_LARGE.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The probe got no answer in time. The title of the problem tells why: - WORKER_DID_NOT_ANSWER: a worker collected the probe but did not answer before its deadline. - SECRET_RESOLUTION_TIMEOUT: the probe still waited for the values of its secrets at its deadline. - DEADLINE_EXCEEDED: the gateway timed out before the engine answered, for example after a leader change.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ErrorProbeResult | OKProbeResult | UnsupportedProbeResult
- **Return type:**
  ErrorProbeResult | OKProbeResult | UnsupportedProbeResult

#### Examples

**Create a probe:**

```python
def create_probe_example() -> None:
    client = CamundaClient()

    # The request is held until a worker polling this probe ID answers, or the
    # request times out.
    result = client.create_probe(
        data=ProbeCreationRequest(
            probe_id=ProbeId("validate-configuration/io.camunda:aws-credential:1"),
            input_='={region: "eu-west-1"}',
            request_timeout=10000,
        )
    )

    if isinstance(result, OKProbeResult):
        print(f"{result.worker} answered: {result.data.to_dict()}")
    elif isinstance(result, ErrorProbeResult):
        print(f"{result.worker} failed: {result.message}")
    else:
        print(f"{result.worker} does not support this probe")
```

### create_process_instance()

```python
async def create_process_instance(*, data, **kwargs)
```

Create process instance

> Creates and starts an instance of the specified process.
>
> The process definition to use to create the instance can be specified either using its unique key
> (as returned by Deploy resources), or using the BPMN process id and either a version or a version
> tag.
> If only the process definition id is given, the latest ACTIVE version is used.
> If no ACTIVE version exists, the request is rejected as not found.
>
> Waits for the completion of the process instance before returning a result
> when awaitCompletion is enabled.

**Parameters:**

| Parameter | Type                                                                             | Description                                                                                                                           |
| --------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `data`    | `ProcessCreationById` \| `ProcessCreationByKey` \| `ProcessCreationByVersionTag` | Instructions for creating a process instance. The process definition can be specified either by id, by id and version tag, or by key. |
| `kwargs`  | `Any`                                                                            |                                                                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ConflictError** – If the response status code is 409. The process instance creation was rejected due to a business ID uniqueness conflict. This can happen only when Business ID Uniqueness Control is enabled and an active root process instance with the provided business ID already exists for the same process definition and tenant.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The process instance creation request timed out in the gateway. This can happen if the awaitCompletion request parameter is set to true and the created process instance did not complete within the defined request timeout. This often happens when the created instance is not fully automated or contains wait states.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  CreateProcessInstanceResult
- **Return type:**
  CreateProcessInstanceResult

#### Examples

**By key:**

```python
def create_process_instance_by_key_example() -> None:
    client = CamundaClient()

    # Deploy a process and obtain the typed key from the response
    deployment = client.deploy_resources_from_files(["order-process.bpmn"])
    process_key = deployment.processes[0].process_definition_key

    # Use the typed key directly — no manual string lifting needed
    result = client.create_process_instance(
        data=ProcessCreationByKey(
            process_definition_key=process_key,
        )
    )

    print(f"Process instance key: {result.process_instance_key}")
```

**By stored key:**

```python
def create_process_instance_by_key_from_storage_example() -> None:
    client = CamundaClient()

    # When restoring a key from a database or message queue,
    # wrap the raw string with the semantic type constructor:
    stored_key = "2251799813685249"  # e.g. from a DB row
    result = client.create_process_instance(
        data=ProcessCreationByKey(
            process_definition_key=ProcessDefinitionKey(stored_key),
        )
    )

    print(f"Process instance key: {result.process_instance_key}")
```

**By ID:**

```python
def create_process_instance_by_id_example(process_definition_id: ProcessDefinitionId) -> None:
    client = CamundaClient()

    result = client.create_process_instance(
        data=ProcessCreationById(
            process_definition_id=process_definition_id,
        )
    )

    print(f"Process instance key: {result.process_instance_key}")
```

### create_role()

```python
async def create_role(*, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Create role

> Create a new role.

**Parameters:**

| Parameter | Type                           | Description |
| --------- | ------------------------------ | ----------- |
| `data`    | `RoleCreateRequest` \| `Unset` |             |
| `kwargs`  | `Any`                          |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.ConflictError** – If the response status code is 409. Role with this id already exists.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RoleCreateResult
- **Return type:**
  RoleCreateResult

#### Examples

**Create a role:**

```python
def create_role_example(role_id: RoleId) -> None:
    client = CamundaClient()

    result = client.create_role(
        data=RoleCreateRequest(role_id=role_id, name="Developer"),
    )

    print(f"Role: {result.role_id}")
```

### create_tenant()

```python
async def create_tenant(*, data, **kwargs)
```

Create tenant

> Creates a new tenant.

**Parameters:**

| Parameter | Type                  | Description |
| --------- | --------------------- | ----------- |
| `data`    | `TenantCreateRequest` |             |
| `kwargs`  | `Any`                 |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The resource was not found.
  - **errors.ConflictError** – If the response status code is 409. Tenant with this id already exists.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TenantCreateResult
- **Return type:**
  TenantCreateResult

#### Examples

**Create a tenant:**

```python
def create_tenant_example(tenant_id: TenantId) -> None:
    client = CamundaClient()

    result = client.create_tenant(
        data=TenantCreateRequest(
            tenant_id=tenant_id,
            name="Acme Corporation",
        ),
    )

    print(f"Tenant: {result.tenant_id}")
```

### create_tenant_cluster_variable()

```python
async def create_tenant_cluster_variable(tenant_id, *, data, **kwargs)
```

Create a tenant-scoped cluster variable

> Create a new cluster variable for the given tenant.

**Parameters:**

| Parameter   | Type                           | Description                                                     |
| ----------- | ------------------------------ | --------------------------------------------------------------- |
| `tenant_id` | `str`                          | The unique identifier of the tenant. Example: customer-service. |
| `data`      | `CreateClusterVariableRequest` |                                                                 |
| `kwargs`    | `Any`                          |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The tenant with the given ID was not found.
  - **errors.ConflictError** – If the response status code is 409. A cluster variable with this name already exists for the given tenant.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterVariableResult
- **Return type:**
  ClusterVariableResult

#### Examples

**Create a tenant cluster variable:**

```python
def create_tenant_cluster_variable_example(tenant_id: TenantId, name: ClusterVariableName) -> None:
    client = CamundaClient()

    result = client.create_tenant_cluster_variable(
        tenant_id=tenant_id,
        data=CreateClusterVariableRequest(
            name=name,
            value={"key": "tenant-value"},
        ),
    )

    print(f"Created variable: {result.name}")
```

### create_user()

```python
async def create_user(*, data, **kwargs)
```

Create user

> Create a new user.

**Parameters:**

| Parameter | Type          | Description |
| --------- | ------------- | ----------- |
| `data`    | `UserRequest` |             |
| `kwargs`  | `Any`         |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.ConflictError** – If the response status code is 409. A user with this username already exists.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  UserCreateResult
- **Return type:**
  UserCreateResult

#### Examples

**Create a user:**

```python
def create_user_example(username: Username) -> None:
    client = CamundaClient()

    result = client.create_user(
        data=UserRequest(
            username=username,
            name="Jane Doe",
            email="jdoe@example.com",
            password="secure-password",
        ),
    )

    print(f"Created user: {result.username}")
```

### delete_authorization()

```python
async def delete_authorization(authorization_key, **kwargs)
```

Delete authorization

> Deletes the authorization with the given key.

**Parameters:**

| Parameter           | Type  | Description                                                           |
| ------------------- | ----- | --------------------------------------------------------------------- |
| `authorization_key` | `str` | System-generated key for an authorization. Example: 2251799813684332. |
| `kwargs`            | `Any` |                                                                       |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The authorization with the authorizationKey was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete an authorization:**

```python
def delete_authorization_example(authorization_key: AuthorizationKey) -> None:
    client = CamundaClient()

    client.delete_authorization(
        authorization_key=authorization_key,
    )
```

### delete_decision_instance()

```python
async def delete_decision_instance(decision_evaluation_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Delete decision instance

> Delete all associated decision evaluations based on provided key.

**Parameters:**

| Parameter                 | Type                                                 | Description                                                                |
| ------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| `decision_evaluation_key` | `str`                                                | System-generated key for a decision evaluation. Example: 2251792362345323. |
| `data`                    | `DeleteDecisionInstanceRequest` \| `None` \| `Unset` |                                                                            |
| `kwargs`                  | `Any`                                                |                                                                            |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The decision instance is not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a decision instance:**

```python
def delete_decision_instance_example(decision_evaluation_key: DecisionEvaluationKey) -> None:
    client = CamundaClient()

    client.delete_decision_instance(
        decision_evaluation_key=decision_evaluation_key,
    )
```

### delete_decision_instances_batch_operation()

```python
async def delete_decision_instances_batch_operation(*, data, **kwargs)
```

Delete decision instances (batch)

> Delete multiple decision instances. This will delete the historic data from secondary storage.
>
> This is done asynchronously, the progress can be tracked using the batchOperationKey from the
> response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter | Type                                            | Description                                                                           |
| --------- | ----------------------------------------------- | ------------------------------------------------------------------------------------- |
| `data`    | `DecisionInstanceDeletionBatchOperationRequest` | The decision instance filter that defines which decision instances should be deleted. |
| `kwargs`  | `Any`                                           |                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The decision instance batch operation failed. More details are provided in the response body.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Delete decision instances in batch:**

```python
def delete_decision_instances_batch_operation_example() -> None:
    client = CamundaClient()

    result = client.delete_decision_instances_batch_operation(
        data=DecisionInstanceDeletionBatchOperationRequest(
            filter_=DecisionInstanceDeletionBatchOperationRequestFilter(),
        ),
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### delete_document()

```python
async def delete_document(document_id, *, store_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Delete document

> Delete a document from the Camunda 8 cluster.
>
> Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-
> production), local (non-production)

**Parameters:**

| Parameter     | Type             | Description                                      |
| ------------- | ---------------- | ------------------------------------------------ |
| `document_id` | `str`            | Document Id that uniquely identifies a document. |
| `store_id`    | `str` \| `Unset` |                                                  |
| `kwargs`      | `Any`            |                                                  |

- **Raises:**
  - **errors.NotFoundError** – If the response status code is 404. The document with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a document:**

```python
def delete_document_example(document_id: DocumentId) -> None:
    client = CamundaClient()

    client.delete_document(document_id=document_id)
```

### delete_global_cluster_variable()

```python
async def delete_global_cluster_variable(name, **kwargs)
```

Delete a global-scoped cluster variable

> Delete a global-scoped cluster variable.

**Parameters:**

| Parameter | Type  | Description                                                                                                           |
| --------- | ----- | --------------------------------------------------------------------------------------------------------------------- |
| `name`    | `str` | The name of a cluster variable. Unique within its scope (global or tenant- specific). Example: feature-flag-checkout. |
| `kwargs`  | `Any` |                                                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Cluster variable not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a global cluster variable:**

```python
def delete_global_cluster_variable_example(name: ClusterVariableName) -> None:
    client = CamundaClient()

    client.delete_global_cluster_variable(name=name)
```

### delete_global_task_listener()

```python
async def delete_global_task_listener(id, **kwargs)
```

Delete global user task listener

> Deletes a global user task listener.

**Parameters:**

| Parameter | Type  | Description                                                            |
| --------- | ----- | ---------------------------------------------------------------------- |
| `id`      | `str` | The user-defined id for the global listener Example: GlobalListener_1. |
| `kwargs`  | `Any` |                                                                        |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The global user task listener was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a global task listener:**

```python
def delete_global_task_listener_example(listener_id: GlobalListenerId) -> None:
    client = CamundaClient()

    client.delete_global_task_listener(id=listener_id)
```

### delete_group()

```python
async def delete_group(group_id, **kwargs)
```

Delete group

> Deletes the group with the given ID.

**Parameters:**

| Parameter  | Type  | Description                                             |
| ---------- | ----- | ------------------------------------------------------- |
| `group_id` | `str` | The unique identifier of a group. Example: engineering. |
| `kwargs`   | `Any` |                                                         |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The group with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a group:**

```python
def delete_group_example(group_id: GroupId) -> None:
    client = CamundaClient()

    client.delete_group(group_id=group_id)
```

### delete_history_backup()

```python
async def delete_history_backup(backup_id, **kwargs)
```

Delete history backup

> Deletes the history backup with the given id, by deleting every snapshot that makes it
> up.
>
> Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

**Parameters:**

| Parameter   | Type   | Description |
| ----------- | ------ | ----------- |
| `backup_id` | int) – |             |

    The id of the backup. Must be a positive numerical value. As backups are
    logically
    ordered by their ids (ascending), each successive backup must use a higher id than the
    previous one.
    > Example: 1.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. The request is forbidden for one of three reasons: the authenticated caller lacks the required BACKUP permission; the cluster’s secondary storage is neither Elasticsearch nor OpenSearch and therefore cannot serve history backups; or the physical tenant’s snapshot repository is absent from the store — configured under a name the store does not have, or not configured at all. The problem detail says which applies. The latter two are deployment faults the caller cannot correct by changing its request.
  - **errors.NotFoundError** – If the response status code is 404. A backup with the given id does not exist.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a history backup:**

```python
def delete_history_backup_example(backup_id: int) -> None:
    client = CamundaClient()

    client.delete_history_backup(backup_id=backup_id)
```

### delete_history_backup_as_cluster_admin()

```python
async def delete_history_backup_as_cluster_admin(backup_id, *, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Delete a history backup across physical tenants

> Deletes the history backup with the given id from every physical tenant of the cluster, or from the
> one named by physicalTenantId. A tenant that does not hold the backup has already reached the
> requested end state, so it counts as deleted rather than as a failure.
>
> The request is all-or-nothing: a physical tenant the backup cannot be deleted from fails the whole
> request, and the deletions that already succeeded on other tenants are not undone. Narrow the
> request with physicalTenantId to delete from the tenants that can still be reached.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Only available on clusters
> whose secondary storage is Elasticsearch or OpenSearch. Use DELETE /v2/backups/history/{backupId}
> to act as a single physical tenant.

**Parameters:**

| Parameter   | Type   | Description |
| ----------- | ------ | ----------- |
| `backup_id` | int) – |             |

    The id of the backup. Must be a positive numerical value. As backups are
    logically
    ordered by their ids (ascending), each successive backup must use a higher id than the
    previous one.
    > Example: 1.

- **physical_tenant_id** (_str_ _|_ _Unset_) – Example: default.
- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. The cluster’s secondary storage cannot serve history backups, or a targeted physical tenant’s snapshot repository is absent from the store. Unlike the per-physical-tenant backup endpoints, the cluster-admin surface performs no fine-grained authorization, so a missing BACKUP permission is never the reason. Deletion fans out with no preceding check, so an absent repository is found only once that tenant is reached, by which time the backup may already be deleted from the others; those deletions are not undone. Narrow the request with physicalTenantId to work with the tenants whose repository is usable.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster, or every targeted physical tenant was reached and none of them holds a backup with the given id.
  - **errors.InternalServerErrorError** – If the response status code is 500. The backup could not be deleted from every targeted physical tenant, because one of them hit an internal error, so it may still exist on some of them. The deletions that already succeeded are not undone, so a retry has only the remaining tenants left to reach.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a history backup across physical tenants:**

```python
def delete_history_backup_as_cluster_admin_example(backup_id: int) -> None:
    client = CamundaClient()

    # Deletes the backup from every physical tenant. A tenant that does not hold
    # it already counts as deleted, so this is idempotent when all tenants are
    # reachable. Use `physical_tenant_id` to narrow to a single tenant.
    client.delete_history_backup_as_cluster_admin(backup_id=backup_id)
```

### delete_mapping_rule()

```python
async def delete_mapping_rule(mapping_rule_id, **kwargs)
```

Delete a mapping rule

> Deletes the mapping rule with the given ID.

**Parameters:**

| Parameter         | Type  | Description                                                        |
| ----------------- | ----- | ------------------------------------------------------------------ |
| `mapping_rule_id` | `str` | The unique identifier of a mapping rule. Example: my-mapping-rule. |
| `kwargs`          | `Any` |                                                                    |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The mapping rule with the mappingRuleId was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a mapping rule:**

```python
def delete_mapping_rule_example(mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    client.delete_mapping_rule(mapping_rule_id=mapping_rule_id)
```

### delete_process_instance()

```python
async def delete_process_instance(process_instance_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Delete process instance

> Deletes a process instance. Only instances that are completed or terminated can be deleted.

**Parameters:**

| Parameter              | Type                                                | Description                                                             |
| ---------------------- | --------------------------------------------------- | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                                               | System-generated key for a process instance. Example: 2251799813690746. |
| `data`                 | `DeleteProcessInstanceRequest` \| `None` \| `Unset` |                                                                         |
| `kwargs`               | `Any`                                               |                                                                         |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The process instance is not found.
  - **errors.ConflictError** – If the response status code is 409. The process instance is not in a completed or terminated state and cannot be deleted.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a process instance:**

```python
def delete_process_instance_example(process_instance_key: ProcessInstanceKey) -> None:
    client = CamundaClient()

    client.delete_process_instance(
        process_instance_key=process_instance_key,
    )
```

### delete_process_instances_batch_operation()

```python
async def delete_process_instances_batch_operation(*, data, **kwargs)
```

Delete process instances (batch)

> Delete multiple process instances. This will delete the historic data from secondary storage.
>
> Only process instances in a final state (COMPLETED or TERMINATED) can be deleted.
> This is done asynchronously, the progress can be tracked using the batchOperationKey from the
> response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter | Type                                           | Description                                                                         |
| --------- | ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| `data`    | `ProcessInstanceDeletionBatchOperationRequest` | The process instance filter that defines which process instances should be deleted. |
| `kwargs`  | `Any`                                          |                                                                                     |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The process instance batch operation failed. More details are provided in the response body.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Delete process instances in batch:**

```python
def delete_process_instances_batch_operation_example() -> None:
    client = CamundaClient()

    result = client.delete_process_instances_batch_operation(
        data=ProcessInstanceDeletionBatchOperationRequest(
            filter_=ProcessInstanceCancellationBatchOperationRequestFilter(),
        ),
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### delete_resource()

```python
async def delete_resource(resource_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Delete resource

> Deletes a deployed resource. This can be a process definition, decision requirements
> definition, or form definition deployed using the deploy resources endpoint. Specify the
> resource you want to delete in the resourceKey parameter.
>
> Once a resource has been deleted it cannot be recovered. If the resource needs to be
> available again, a new deployment of the resource is required.
>
> By default, only the resource itself is deleted from the runtime state. To also delete the
> historic data associated with a resource, set the deleteHistory flag in the request body
> to true. History deletion is supported for process definitions and decision requirements
> definitions; for other resource types (forms, generic resources) the flag is ignored and no
> history is deleted.
>
> Deleting a process definition that is already draining is accepted again and changes
> nothing: the definition stays DRAINING until its running instances finish. The one repeated
> deletion that is rejected is one with deleteHistory set to true, because the history
> cannot be deleted before the drain finishes.
>
> The two supported types differ in how the history is removed. For a decision requirements
> definition the history is deleted asynchronously via a batch operation whose details are
> returned in the batchOperation field of the response. For a process definition that still
> exists in the runtime state, the definition first drains its running instances and its
> history is deleted asynchronously once the definition is fully removed cluster-wide; no batch
> operation is returned in the response. If the process definition has already been removed
> from the runtime state and the deletion is later re-triggered with deleteHistory set to
> true, a batch operation is created immediately and returned in the batchOperation field.

**Parameters:**

| Parameter      | Type                                         | Description                                |
| -------------- | -------------------------------------------- | ------------------------------------------ |
| `resource_key` | `str`                                        | The system-assigned key for this resource. |
| `data`         | `DeleteResourceRequest` \| `None` \| `Unset` |                                            |
| `kwargs`       | `Any`                                        |                                            |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The resource is not found.
  - **errors.ConflictError** – If the response status code is 409. The process definition is still draining, so its history cannot be deleted yet. Retry with deleteHistory set to true once the definition is fully deleted; the batch operation is then created immediately.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DeleteResourceResponse
- **Return type:**
  DeleteResourceResponse

#### Examples

**Delete a resource:**

```python
def delete_resource_example() -> None:
    client = CamundaClient()

    # Use a resource key from a previous deployment response
    client.delete_resource(resource_key="2251799813685249")
```

### delete_role()

```python
async def delete_role(role_id, **kwargs)
```

Delete role

> Deletes the role with the given ID.

**Parameters:**

| Parameter | Type  | Description                                      |
| --------- | ----- | ------------------------------------------------ |
| `role_id` | `str` | The unique identifier of a role. Example: admin. |
| `kwargs`  | `Any` |                                                  |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The role with the ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a role:**

```python
def delete_role_example(role_id: RoleId) -> None:
    client = CamundaClient()

    client.delete_role(role_id=role_id)
```

### delete_runtime_backup()

```python
async def delete_runtime_backup(backup_id, **kwargs)
```

Delete runtime backup

> Deletes the runtime backup with the given id.

**Parameters:**

| Parameter   | Type   | Description |
| ----------- | ------ | ----------- |
| `backup_id` | int) – |             |

    The id of the backup. Must be a positive numerical value. As backups are
    logically
    ordered by their ids (ascending), each successive backup must use a higher id than the
    previous one.
    > Example: 1.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a runtime backup:**

```python
def delete_runtime_backup_example(backup_id: int) -> None:
    client = CamundaClient()

    client.delete_runtime_backup(backup_id=backup_id)
```

### delete_runtime_backup_as_cluster_admin()

```python
async def delete_runtime_backup_as_cluster_admin(backup_id, *, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Delete a runtime backup across physical tenants

> Deletes the runtime backup with the given id from every physical tenant of the cluster, or from the
> one named by physicalTenantId. A tenant that does not hold the backup has already reached the
> requested end state, so it counts as deleted rather than as a failure — the same as deleting an
> unknown backup id through the per-physical-tenant endpoint.
>
> The request is all-or-nothing: a physical tenant the backup cannot be deleted from fails the whole
> request, and the deletions that already succeeded on other tenants are not undone. Narrow the
> request with physicalTenantId to delete from the tenants that can still be reached.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Use DELETE
> /v2/backups/runtime/{backupId} to act as a single physical tenant.

**Parameters:**

| Parameter   | Type   | Description |
| ----------- | ------ | ----------- |
| `backup_id` | int) – |             |

    The id of the backup. Must be a positive numerical value. As backups are
    logically
    ordered by their ids (ascending), each successive backup must use a higher id than the
    previous one.
    > Example: 1.

- **physical_tenant_id** (_str_ _|_ _Unset_) – Example: default.
- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster.
  - **errors.InternalServerErrorError** – If the response status code is 500. The backup could not be deleted from every targeted physical tenant, so it may still exist on some of them. The deletions that already succeeded are not undone, so a retry has only the remaining tenants left to reach.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a runtime backup across physical tenants:**

```python
def delete_runtime_backup_as_cluster_admin_example(backup_id: int) -> None:
    client = CamundaClient()

    # Deletes the backup from every physical tenant. A tenant that does not hold
    # it already counts as deleted, so this is idempotent when all tenants are
    # reachable. Use `physical_tenant_id` to narrow to a single tenant.
    client.delete_runtime_backup_as_cluster_admin(backup_id=backup_id)
```

### delete_runtime_backup_state()

```python
async def delete_runtime_backup_state(**kwargs)
```

Delete runtime backup state

> Resets the runtime backup state of every partition of the physical tenant, clearing
> all checkpoint info, backup info, checkpoint metadata, and backup ranges. Used when
> switching backup stores.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  None

#### Examples

**Delete the runtime backup state:**

```python
def delete_runtime_backup_state_example() -> None:
    client = CamundaClient()

    # Clears all checkpoint info, backup info, checkpoint metadata, and backup
    # ranges of every partition. Used when switching backup stores.
    client.delete_runtime_backup_state()
```

### delete_runtime_backup_state_as_cluster_admin()

```python
async def delete_runtime_backup_state_as_cluster_admin(*, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Delete runtime backup state across physical tenants

> Resets the runtime backup state of every partition of every physical tenant of the cluster, or of
> the one named by physicalTenantId, clearing all checkpoint info, backup info, checkpoint metadata,
> and backup ranges. Used when switching backup stores.
>
> The request is all-or-nothing: a physical tenant whose state cannot be reset fails the whole
> request, and the resets that already succeeded on other tenants are not undone. Narrow the request
> with physicalTenantId to reset the tenants that can still be reached.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Use DELETE
> /v2/backups/runtime/state to act as a single physical tenant.

**Parameters:**

| Parameter            | Type             | Description       |
| -------------------- | ---------------- | ----------------- |
| `physical_tenant_id` | `str` \| `Unset` | Example: default. |
| `kwargs`             | `Any`            |                   |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster.
  - **errors.InternalServerErrorError** – If the response status code is 500. The state could not be reset on every targeted physical tenant, so it may still be set on some of them. The resets that already succeeded are not undone, so a retry has only the remaining tenants left to reach.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete runtime backup state across physical tenants:**

```python
def delete_runtime_backup_state_as_cluster_admin_example() -> None:
    client = CamundaClient()

    # Clears all checkpoint info, backup info, checkpoint metadata, and backup
    # ranges of every partition of every physical tenant. Used when switching
    # backup stores. Use `physical_tenant_id` to narrow to a single tenant.
    client.delete_runtime_backup_state_as_cluster_admin()
```

### delete_tenant()

```python
async def delete_tenant(tenant_id, **kwargs)
```

Delete tenant

> Deletes an existing tenant.

**Parameters:**

| Parameter   | Type  | Description                                                     |
| ----------- | ----- | --------------------------------------------------------------- |
| `tenant_id` | `str` | The unique identifier of the tenant. Example: customer-service. |
| `kwargs`    | `Any` |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a tenant:**

```python
def delete_tenant_example(tenant_id: TenantId) -> None:
    client = CamundaClient()

    client.delete_tenant(tenant_id=tenant_id)
```

### delete_tenant_cluster_variable()

```python
async def delete_tenant_cluster_variable(tenant_id, name, **kwargs)
```

Delete a tenant-scoped cluster variable

> Delete a tenant-scoped cluster variable.

**Parameters:**

| Parameter   | Type  | Description                                                                                                           |
| ----------- | ----- | --------------------------------------------------------------------------------------------------------------------- |
| `tenant_id` | `str` | The unique identifier of the tenant. Example: customer-service.                                                       |
| `name`      | `str` | The name of a cluster variable. Unique within its scope (global or tenant- specific). Example: feature-flag-checkout. |
| `kwargs`    | `Any` |                                                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Cluster variable not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a tenant cluster variable:**

```python
def delete_tenant_cluster_variable_example(tenant_id: TenantId, name: ClusterVariableName) -> None:
    client = CamundaClient()

    client.delete_tenant_cluster_variable(
        tenant_id=tenant_id,
        name=name,
    )
```

### delete_user()

```python
async def delete_user(username, **kwargs)
```

Delete user

> Deletes a user.

**Parameters:**

| Parameter  | Type  | Description                                  |
| ---------- | ----- | -------------------------------------------- |
| `username` | `str` | The unique name of a user. Example: swillis. |
| `kwargs`   | `Any` |                                              |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The user is not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Delete a user:**

```python
def delete_user_example(username: Username) -> None:
    client = CamundaClient()

    client.delete_user(username=username)
```

### deploy_resources_from_files()

```python
async def deploy_resources_from_files(files, tenant_id=None)
```

Deploy BPMN/DMN/Form resources from local files.

Async variant of [`CamundaClient.deploy_resources_from_files()`](client.md#camunda_orchestration_sdk.CamundaClient.deploy_resources_from_files).

This reads each file path in `files` as bytes, wraps them into
`camunda_orchestration_sdk.types.File`, calls [`create_deployment()`](#create_deployment), and returns
an `ExtendedDeploymentResult`.

Note: file reads are currently performed using blocking I/O (`open(...).read()`). If you
need fully non-blocking file access, load the bytes yourself and call [`create_deployment()`](#create_deployment).

**Parameters:**

| Parameter   | Type                | Description                                                              |
| ----------- | ------------------- | ------------------------------------------------------------------------ |
| `files`     | list [str \| Path ] | File paths (`str` or `Path`) to deploy.                                  |
| `tenant_id` | `str` \| `None`     | Optional tenant identifier. If not provided, the default tenant is used. |

- **Returns:**
  The deployment result with extracted resource lists.
- **Return type:**
  ExtendedDeploymentResult
- **Raises:**
  - **FileNotFoundError** – If any file path does not exist.
  - **PermissionError** – If any file path cannot be read.
  - **IsADirectoryError** – If any file path is a directory.
  - **OSError** – For other I/O failures while reading files.
  - **Exception** – Propagates any exception raised by [`create_deployment()`](#create_deployment) (including
    typed API errors in `camunda_orchestration_sdk.errors` and `httpx.TimeoutException`).

### evaluate_conditionals()

```python
async def evaluate_conditionals(*, data, **kwargs)
```

Evaluate root level conditional start events

> Evaluates root-level conditional start events for process definitions.
>
> If the evaluation is successful, it will return the keys of all created process instances, along
> with their associated process definition key.
> Multiple root-level conditional start events of the same process definition can trigger if their
> conditions evaluate to true.

**Parameters:**

| Parameter | Type                               | Description |
| --------- | ---------------------------------- | ----------- |
| `data`    | `ConditionalEvaluationInstruction` |             |
| `kwargs`  | `Any`                              |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. The client is not authorized to start process instances for the specified process definition. If a processDefinitionKey is not provided, this indicates that the client is not authorized to start process instances for at least one of the matched process definitions.
  - **errors.NotFoundError** – If the response status code is 404. The process definition was not found for the given processDefinitionKey.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  EvaluateConditionalResult
- **Return type:**
  EvaluateConditionalResult

#### Examples

**Evaluate conditionals:**

```python
def evaluate_conditionals_example() -> None:
    client = CamundaClient()

    result = client.evaluate_conditionals(
        data=ConditionalEvaluationInstruction(
            variables=ConditionalEvaluationInstructionVariables.from_dict({"orderReady": True}),
        ),
    )

    print(f"Result: {result}")
```

### evaluate_decision()

```python
async def evaluate_decision(*, data, **kwargs)
```

Evaluate decision

> Evaluates a decision.
>
> You specify the decision to evaluate either by using its unique key (as returned by
> DeployResource), or using the decision ID. When using the decision ID, the latest deployed
> version of the decision is used.

**Parameters:**

| Parameter | Type                                                  | Description |
| --------- | ----------------------------------------------------- | ----------- |
| `data`    | `DecisionEvaluationByID` \| `DecisionEvaluationByKey` |             |
| `kwargs`  | `Any`                                                 |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The decision is not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  EvaluateDecisionResult
- **Return type:**
  EvaluateDecisionResult

#### Examples

**By key:**

```python
def evaluate_decision_by_key_example(decision_definition_key: DecisionDefinitionKey) -> None:
    client = CamundaClient()

    result = client.evaluate_decision(
        data=DecisionEvaluationByKey(
            decision_definition_key=decision_definition_key,
        )
    )

    print(f"Decision key: {result.decision_definition_key}")
```

**By ID:**

```python
def evaluate_decision_by_id_example(decision_definition_id: DecisionDefinitionId) -> None:
    client = CamundaClient()

    result = client.evaluate_decision(
        data=DecisionEvaluationByID(
            decision_definition_id=decision_definition_id,
        )
    )

    print(f"Decision key: {result.decision_definition_key}")
```

### evaluate_expression()

```python
async def evaluate_expression(*, data, **kwargs)
```

Evaluate an expression

> Evaluates a FEEL expression and returns the result. Supports references to tenant scoped
> cluster variables when a tenant ID is provided. Optionally, provide a scopeKey to make the
> variables of a specific process instance or element instance visible while evaluating the
> expression.

**Parameters:**

| Parameter | Type                          | Description |
| --------- | ----------------------------- | ----------- |
| `data`    | `ExpressionEvaluationRequest` |             |
| `kwargs`  | `Any`                         |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ExpressionEvaluationResult
- **Return type:**
  ExpressionEvaluationResult

#### Examples

**Evaluate an expression:**

```python
def evaluate_expression_example() -> None:
    client = CamundaClient()

    result = client.evaluate_expression(
        data=ExpressionEvaluationRequest(
            expression="= 1 + 2",
        ),
    )

    print(f"Result: {result.result}")
```

### fail_job()

```python
async def fail_job(job_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Fail job

> Mark the job as failed.

**Parameters:**

| Parameter | Type                        | Description                                                |
| --------- | --------------------------- | ---------------------------------------------------------- |
| `job_key` | `str`                       | System-generated key for a job. Example: 2251799813653498. |
| `data`    | `JobFailRequest` \| `Unset` |                                                            |
| `kwargs`  | `Any`                       |                                                            |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The job with the given jobKey is not found. It was completed by another worker, or the process instance itself was canceled.
  - **errors.ConflictError** – If the response status code is 409. The job with the given key is in the wrong state (i.e: not ACTIVATED or ACTIVATABLE). The job was failed by another worker with retries = 0, and the process is now in an incident state.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Fail a job with retry:**

```python
def fail_job_example(job_key: JobKey) -> None:
    client = CamundaClient()

    client.fail_job(
        job_key=job_key,
        data=JobFailRequest(
            retries=2,
            error_message="Payment gateway timeout",
            retry_back_off=5000,
        ),
    )
```

### get_agent_definition()

```python
async def get_agent_definition(agent_definition_key, *, consistency=None, **kwargs)
```

Get agent definition

> Returns an agent definition by key.

**Parameters:**

| Parameter              | Type                           | Description                                                              |
| ---------------------- | ------------------------------ | ------------------------------------------------------------------------ |
| `agent_definition_key` | `str`                          | System-generated key for an agent definition. Example: 2251799813691958. |
| `consistency`          | `ConsistencyOptions` \| `None` |                                                                          |
| `kwargs`               | `Any`                          |                                                                          |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The agent definition with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AgentDefinitionResult
- **Return type:**
  AgentDefinitionResult

#### Examples

**Get an agent definition:**

```python
def get_agent_definition_example(agent_definition_key: AgentDefinitionKey) -> None:
    client = CamundaClient()

    agent_definition = client.get_agent_definition(
        agent_definition_key=agent_definition_key
    )

    print(f"Agent definition name: {agent_definition.name}")
```

### get_agent_instance()

```python
async def get_agent_instance(agent_instance_key, *, consistency=None, **kwargs)
```

Get agent instance

> Returns agent instance as JSON.

**Parameters:**

| Parameter            | Type                           | Description                                                            |
| -------------------- | ------------------------------ | ---------------------------------------------------------------------- |
| `agent_instance_key` | `str`                          | System-generated key for an agent instance. Example: 4503599627370496. |
| `consistency`        | `ConsistencyOptions` \| `None` |                                                                        |
| `kwargs`             | `Any`                          |                                                                        |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The agent instance with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AgentInstanceResult
- **Return type:**
  AgentInstanceResult

#### Examples

**Get an agent instance:**

```python
def get_agent_instance_example(agent_instance_key: AgentInstanceKey) -> None:
    client = CamundaClient()

    agent_instance = client.get_agent_instance(agent_instance_key=agent_instance_key)

    print(f"Agent instance status: {agent_instance.status}")
```

### get_audit_log()

```python
async def get_audit_log(audit_log_key, *, consistency=None, **kwargs)
```

Get audit log

> Get an audit log entry by auditLogKey.

**Parameters:**

| Parameter       | Type                           | Description                                                              |
| --------------- | ------------------------------ | ------------------------------------------------------------------------ |
| `audit_log_key` | `str`                          | System-generated key for an audit log entry. Example: 22517998136843567. |
| `consistency`   | `ConsistencyOptions` \| `None` |                                                                          |
| `kwargs`        | `Any`                          |                                                                          |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The audit log with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AuditLogResult
- **Return type:**
  AuditLogResult

#### Examples

**Get an audit log entry:**

```python
def get_audit_log_example(audit_log_key: AuditLogKey) -> None:
    client = CamundaClient()

    result = client.get_audit_log(audit_log_key=audit_log_key)

    print(f"Audit log: {result.audit_log_key}")
```

### get_authentication()

```python
async def get_authentication(**kwargs)
```

Get current user

> Retrieves the current authenticated user. On an unprotected API
> (camunda.security.authentication.unprotected-api=true) a caller without an identity gets a result
> with isAnonymous set to true instead of a 401, because no credentials can authenticate it
> there.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  CamundaUserResult
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  CamundaUserResult

#### Examples

**Get authentication info:**

```python
def get_authentication_example() -> None:
    client = CamundaClient()

    result = client.get_authentication()

    print(f"Authenticated user: {result.username}")
```

### get_authorization()

```python
async def get_authorization(authorization_key, *, consistency=None, **kwargs)
```

Get authorization

> Get authorization by the given key.

**Parameters:**

| Parameter           | Type                           | Description                                                           |
| ------------------- | ------------------------------ | --------------------------------------------------------------------- |
| `authorization_key` | `str`                          | System-generated key for an authorization. Example: 2251799813684332. |
| `consistency`       | `ConsistencyOptions` \| `None` |                                                                       |
| `kwargs`            | `Any`                          |                                                                       |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The authorization with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AuthorizationResult
- **Return type:**
  AuthorizationResult

#### Examples

**Get an authorization:**

```python
def get_authorization_example(authorization_key: AuthorizationKey) -> None:
    client = CamundaClient()

    result = client.get_authorization(
        authorization_key=authorization_key,
    )

    print(f"Resource type: {result.resource_type}")
```

### get_batch_operation()

```python
async def get_batch_operation(batch_operation_key, *, consistency=None, **kwargs)
```

Get batch operation

> Get batch operation by key.

**Parameters:**

| Parameter             | Type                           | Description                                                             |
| --------------------- | ------------------------------ | ----------------------------------------------------------------------- |
| `batch_operation_key` | `str`                          | System-generated key for an batch operation. Example: 2251799813684321. |
| `consistency`         | `ConsistencyOptions` \| `None` |                                                                         |
| `kwargs`              | `Any`                          |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The batch operation is not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationResponse
- **Return type:**
  BatchOperationResponse

#### Examples

**Get a batch operation:**

```python
def get_batch_operation_example(batch_operation_key: BatchOperationKey) -> None:
    client = CamundaClient()

    result = client.get_batch_operation(
        batch_operation_key=batch_operation_key,
    )

    print(f"Batch operation: {result.batch_operation_key}")
```

### get_case()

```python
async def get_case(case_key, *, consistency=None, **kwargs)
```

Get case

> Returns the case with its stages and stage graph.

**Parameters:**

| Parameter     | Type                           | Description                                                 |
| ------------- | ------------------------------ | ----------------------------------------------------------- |
| `case_key`    | `str`                          | System-generated key for a case. Example: 2251799813690746. |
| `consistency` | `ConsistencyOptions` \| `None` |                                                             |
| `kwargs`      | `Any`                          |                                                             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The case with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  CaseResult
- **Return type:**
  CaseResult

#### Examples

**Get a case:**

```python
def get_case_example(case_key: CaseKey) -> None:
    client = CamundaClient()

    case = client.get_case(case_key=case_key)

    print(f"{case.case_key}: {case.title} ({case.state})")
    for stage in case.stages:
        print(f"  Stage {stage.element_id}: {stage.state}")
```

### get_clock()

```python
async def get_clock(**kwargs)
```

Get internal clock

> Returns the current time of the Zeebe engine’s internal clock.
>
> If the clock is pinned, this is the pinned time. Otherwise, the clock ticks in real time
> and this is the engine’s current time.
>
> Use this endpoint to check the time that the engine uses, for example after pinning the
> clock with PUT /v2/clock, adding time with POST /v2/clock/add, or resetting it with
> POST /v2/clock/reset. A pin, add, or reset reaches all partitions shortly after it is
> accepted, so a request sent right after it may still return the previous time.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClockResult
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  ClockResult

#### Examples

**Get the cluster clock:**

```python
def get_clock_example() -> None:
    client = CamundaClient()

    result = client.get_clock()

    print(f"Engine time: {result.timestamp.isoformat()}")
```

### get_cluster_exporting_status()

```python
async def get_cluster_exporting_status(**kwargs)
```

Get exporting status of the whole cluster

> Returns the exporting status of the whole cluster, folded over the exporting status of every
> physical tenant. Only PAUSED and SOFT_PAUSED confirm that exporting is paused cluster-wide;
> every other value means at least one physical tenant is not paused, so callers should keep polling.
> A physical tenant that itself reports MIXED makes the whole cluster MIXED.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ExportingStatusResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  ExportingStatusResponse

#### Examples

**Get exporting status for the whole cluster:**

```python
def get_cluster_exporting_status_example() -> None:
    client = CamundaClient()

    # Requires the cluster-admin security chain — not the Orchestration Cluster
    # user credentials. Only `PAUSED` and `SOFT_PAUSED` confirm a cluster-wide
    # pause; any other value means at least one physical tenant is still active.
    result = client.get_cluster_exporting_status()

    print(f"Cluster exporting status: {result.status}")
```

### get_cluster_rebalance()

```python
async def get_cluster_rebalance(**kwargs)
```

Report the cluster’s current leadership balance

> Reports whether the cluster is currently balanced, the current leadership state of every partition,
> and what became of the last rebalance to finish. The last completed rebalance is held in memory by
> the coordinating broker, so none will be reported if the coordinator has moved or restarted since
> the last rebalance.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.BadGatewayError** – If the response status code is 502. The coordinator was reached, but its response was absent or unusable.
  - **errors.ServiceUnavailableError** – If the response status code is 503. No coordinator is currently available or reachable.
  - **errors.GatewayTimeoutError** – If the response status code is 504. The coordinator did not answer before the request timeout.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterBalanceResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  ClusterBalanceResponse

#### Examples

**Get the current cluster rebalance status:**

```python
def get_cluster_rebalance_example() -> None:
    client = CamundaClient()

    # Poll this endpoint after triggering a rebalance to monitor progress.
    result: ClusterBalanceResponse = client.get_cluster_rebalance()

    print(f"Cluster balance state: {result.state}")
    if result.running_rebalance is not None:
        print(f"Running rebalance in progress: {result.running_rebalance}")
    if result.last_completed_rebalance is not None:
        print(f"Last completed rebalance: {result.last_completed_rebalance}")
    for partition in result.partitions:
        print(f"  Partition {partition.partition_id}: {partition.state}")
```

### get_cluster_status()

```python
async def get_cluster_status(**kwargs)
```

Get the status of the whole cluster

> Checks the health status of the whole cluster, aggregated over all physical tenants. Returns
> HEALTHY when every physical tenant is healthy, DOWN when no physical tenant can process work,
> and DEGRADED in every other case. No per-tenant detail is reported; use GET /cluster/v2/topology
> for that.
>
> This endpoint is public and requires no authentication, unlike PATCH /cluster/v2/mode below, which
> needs cluster-admin credentials.

- **Raises:**
  - **errors.ServiceUnavailableError** – If the response status code is 503. The cluster is DOWN because no physical tenant can process work.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterStatusResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  ClusterStatusResponse

#### Examples

**Get cluster status:**

```python
def get_cluster_status_example() -> None:
    client = CamundaClient()

    result = client.get_cluster_status()

    print(f"Cluster status: {result.status}")
```

### get_cluster_topology()

```python
async def get_cluster_topology(**kwargs)
```

Get the topology of the whole cluster

> Obtains the topology of the whole cluster, aggregated over all physical tenants. Cluster-level
> information is reported once; partition layout, replication and per-partition role, health and state
> are reported per physical tenant.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Use GET /v2/topology for
> the topology of a single physical tenant.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterTopologyResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  ClusterTopologyResponse

#### Examples

**Get cluster topology (cluster admin):**

```python
def get_cluster_topology_example() -> None:
    client = CamundaClient()

    # Returns cluster-wide topology aggregated over all physical tenants.
    # Use GET /v2/topology for the topology of a single physical tenant.
    result = client.get_cluster_topology()

    print(f"Cluster {result.cluster_id or 'unknown'}: {result.cluster_size} brokers")
    print(f"Gateway version: {result.gateway_version}")

    for tenant in result.physical_tenants:
        print(f"  Physical tenant: {tenant.physical_tenant_id}")
```

### get_cluster_upgrade_status()

```python
async def get_cluster_upgrade_status(**kwargs)
```

Get the upgrade-readiness status of the whole cluster

> Reports one overall upgrade-readiness status for the whole cluster, folded over every physical
> tenant and condition. MIGRATED only once every known condition has migrated for every known
> physical tenant; MIGRATION_IN_PROGRESS when at least one is confirmed not yet migrated; UNKNOWN
> otherwise (including before anything has been reported yet). No per-tenant or per-condition detail
> is reported here; see the upgradeReadiness actuator endpoint for that.

- **Raises:**
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterUpgradeStatusResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  ClusterUpgradeStatusResponse

#### Examples

**Get cluster upgrade readiness status:**

```python
def get_cluster_upgrade_status_example() -> None:
    client = CamundaClient()

    result = client.get_cluster_upgrade_status()

    print(f"Cluster upgrade readiness: {result.status.value}")
```

### get_decision_definition()

```python
async def get_decision_definition(decision_definition_key, *, consistency=None, **kwargs)
```

Get decision definition

> Returns a decision definition by key.

**Parameters:**

| Parameter                 | Type                           | Description                                                                |
| ------------------------- | ------------------------------ | -------------------------------------------------------------------------- |
| `decision_definition_key` | `str`                          | System-generated key for a decision definition. Example: 2251799813326547. |
| `consistency`             | `ConsistencyOptions` \| `None` |                                                                            |
| `kwargs`                  | `Any`                          |                                                                            |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The decision definition with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DecisionDefinitionResult
- **Return type:**
  DecisionDefinitionResult

#### Examples

**Get a decision definition:**

```python
def get_decision_definition_example(decision_definition_key: DecisionDefinitionKey) -> None:
    client = CamundaClient()

    definition = client.get_decision_definition(
        decision_definition_key=decision_definition_key,
    )

    print(f"Decision: {definition.decision_definition_id}")
```

### get_decision_definition_xml()

```python
async def get_decision_definition_xml(decision_definition_key, *, consistency=None, **kwargs)
```

Get decision definition XML

> Returns decision definition as XML.

**Parameters:**

| Parameter                 | Type                           | Description                                                                |
| ------------------------- | ------------------------------ | -------------------------------------------------------------------------- |
| `decision_definition_key` | `str`                          | System-generated key for a decision definition. Example: 2251799813326547. |
| `consistency`             | `ConsistencyOptions` \| `None` |                                                                            |
| `kwargs`                  | `Any`                          |                                                                            |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The decision definition with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  str
- **Return type:**
  str

#### Examples

**Get decision definition XML:**

```python
def get_decision_definition_xml_example(decision_definition_key: DecisionDefinitionKey) -> None:
    client = CamundaClient()

    xml = client.get_decision_definition_xml(
        decision_definition_key=decision_definition_key,
    )

    print(f"XML length: {len(xml)}")
```

### get_decision_instance()

```python
async def get_decision_instance(decision_evaluation_instance_key, *, consistency=None, **kwargs)
```

Get decision instance

> Returns a decision instance.

**Parameters:**

| Parameter                          | Type   | Description |
| ---------------------------------- | ------ | ----------- |
| `decision_evaluation_instance_key` | str) – |             |

    System-generated identifier for a decision
    evaluation instance. It is composed of the
    parent decision evaluation key and the 1-based index of the evaluated decision within
    that evaluation, joined by a hyphen (format: <decisionEvaluationKey>-<index>).
    > Example: 2251799813684367-1.

- **consistency** (_ConsistencyOptions_ _|_ _None_)
- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The decision instance with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DecisionInstanceGetQueryResult
- **Return type:**
  DecisionInstanceGetQueryResult

#### Examples

**Get a decision instance:**

```python
def get_decision_instance_example(decision_evaluation_instance_key: DecisionEvaluationInstanceKey) -> None:
    client = CamundaClient()

    result = client.get_decision_instance(
        decision_evaluation_instance_key=decision_evaluation_instance_key,
    )

    print(f"Decision instance: {result.decision_definition_id}")
```

### get_decision_requirements()

```python
async def get_decision_requirements(decision_requirements_key, *, consistency=None, **kwargs)
```

Get decision requirements

> Returns Decision Requirements as JSON.

**Parameters:**

| Parameter                   | Type                           | Description                                                                                      |
| --------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------ |
| `decision_requirements_key` | `str`                          | System-generated key for a deployed decision requirements definition. Example: 2251799813683346. |
| `consistency`               | `ConsistencyOptions` \| `None` |                                                                                                  |
| `kwargs`                    | `Any`                          |                                                                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The decision requirements with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DecisionRequirementsResult
- **Return type:**
  DecisionRequirementsResult

#### Examples

**Get decision requirements:**

```python
def get_decision_requirements_example(decision_requirements_key: DecisionRequirementsKey) -> None:
    client = CamundaClient()

    result = client.get_decision_requirements(
        decision_requirements_key=decision_requirements_key,
    )

    print(f"DRD: {result.decision_requirements_name}")
```

### get_decision_requirements_xml()

```python
async def get_decision_requirements_xml(decision_requirements_key, *, consistency=None, **kwargs)
```

Get decision requirements XML

> Returns decision requirements as XML.

**Parameters:**

| Parameter                   | Type                           | Description                                                                                      |
| --------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------ |
| `decision_requirements_key` | `str`                          | System-generated key for a deployed decision requirements definition. Example: 2251799813683346. |
| `consistency`               | `ConsistencyOptions` \| `None` |                                                                                                  |
| `kwargs`                    | `Any`                          |                                                                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The decision requirements with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  str
- **Return type:**
  str

#### Examples

**Get decision requirements XML:**

```python
def get_decision_requirements_xml_example(decision_requirements_key: DecisionRequirementsKey) -> None:
    client = CamundaClient()

    xml = client.get_decision_requirements_xml(
        decision_requirements_key=decision_requirements_key,
    )

    print(f"XML length: {len(xml)}")
```

### get_document()

```python
async def get_document(document_id, *, store_id=<camunda_orchestration_sdk.types.Unset object>, content_hash=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Download document

> Download a document from the Camunda 8 cluster.
>
> Note that this is currently supported for document stores of type: AWS, Azure, GCP, in-memory (non-
> production), local (non-production)

**Parameters:**

| Parameter      | Type             | Description                                      |
| -------------- | ---------------- | ------------------------------------------------ |
| `document_id`  | `str`            | Document Id that uniquely identifies a document. |
| `store_id`     | `str` \| `Unset` |                                                  |
| `content_hash` | `str` \| `Unset` |                                                  |
| `kwargs`       | `Any`            |                                                  |

- **Raises:**
  - **errors.NotFoundError** – If the response status code is 404. The document with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  File
- **Return type:**
  File

#### Examples

**Get a document:**

```python
def get_document_example(document_id: DocumentId) -> None:
    client = CamundaClient()

    result = client.get_document(document_id=document_id)

    print(f"File name: {result.file_name}")
```

### get_element_instance()

```python
async def get_element_instance(element_instance_key, *, consistency=None, **kwargs)
```

Get element instance

> Returns element instance as JSON.

**Parameters:**

| Parameter              | Type                           | Description                                                             |
| ---------------------- | ------------------------------ | ----------------------------------------------------------------------- |
| `element_instance_key` | `str`                          | System-generated key for a element instance. Example: 2251799813686789. |
| `consistency`          | `ConsistencyOptions` \| `None` |                                                                         |
| `kwargs`               | `Any`                          |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The element instance with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ElementInstanceResult
- **Return type:**
  ElementInstanceResult

#### Examples

**Get an element instance:**

```python
def get_element_instance_example(element_instance_key: ElementInstanceKey) -> None:
    client = CamundaClient()

    result = client.get_element_instance(
        element_instance_key=element_instance_key,
    )

    print(f"Element: {result.element_id}")
```

### get_exporting_status()

```python
async def get_exporting_status(**kwargs)
```

Get exporting status

> Returns the exporting status of the physical tenant, aggregated over every replica of
> every one of its partitions.
>
> Because pause and resume are applied to all replicas, the status is only a single phase
> if every replica reports that phase; otherwise it is MIXED, which means a pause or
> resume is still in flight or was only partially applied. Backup tooling should treat
> only PAUSED and SOFT_PAUSED as confirmation that exporting is paused.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ExportingStatusResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  ExportingStatusResponse

#### Examples

**Get exporting status:**

```python
def get_exporting_status_example() -> None:
    client = CamundaClient()

    result = client.get_exporting_status()

    # The status is aggregated over every replica of every partition, so `MIXED`
    # means a pause or resume is still in flight or was only partially applied.
    # Only `PAUSED` and `SOFT_PAUSED` confirm that exporting has stopped.
    print(f"Status: {result.status}")
```

### get_form_by_key()

```python
async def get_form_by_key(form_key, *, consistency=None, **kwargs)
```

Get form by key

> Get a form by its unique form key.

**Parameters:**

| Parameter     | Type                           | Description                                                          |
| ------------- | ------------------------------ | -------------------------------------------------------------------- |
| `form_key`    | `str`                          | System-generated key for a deployed form. Example: 2251799813684365. |
| `consistency` | `ConsistencyOptions` \| `None` |                                                                      |
| `kwargs`      | `Any`                          |                                                                      |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The form with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  FormResult
- **Return type:**
  FormResult

#### Examples

**Get a form by key:**

```python
def get_form_by_key_example(form_key: FormKey) -> None:
    client = CamundaClient()

    result = client.get_form_by_key(form_key=form_key)

    print(f"Form: {result.form_id}")
```

### get_global_cluster_variable()

```python
async def get_global_cluster_variable(name, *, consistency=None, **kwargs)
```

Get a global-scoped cluster variable

> Get a global-scoped cluster variable.

**Parameters:**

| Parameter     | Type                           | Description                                                                                                           |
| ------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `name`        | `str`                          | The name of a cluster variable. Unique within its scope (global or tenant- specific). Example: feature-flag-checkout. |
| `consistency` | `ConsistencyOptions` \| `None` |                                                                                                                       |
| `kwargs`      | `Any`                          |                                                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Cluster variable not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterVariableResult
- **Return type:**
  ClusterVariableResult

#### Examples

**Get a global cluster variable:**

```python
def get_global_cluster_variable_example(name: ClusterVariableName) -> None:
    client = CamundaClient()

    result = client.get_global_cluster_variable(name=name)

    print(f"Variable: {result.name} = {result.value}")
```

### get_global_job_statistics()

```python
async def get_global_job_statistics(*, from_, to, job_type=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Global job statistics

> Returns global aggregated counts for jobs. Filter by the creation time window (required) and
> optionally by jobType.

**Parameters:**

| Parameter     | Type                           | Description |
| ------------- | ------------------------------ | ----------- |
| `from`        | `datetime.datetime`            |             |
| `to`          | `datetime.datetime`            |             |
| `job_type`    | `str` \| `Unset`               |             |
| `from_`       | `datetime.datetime`            |             |
| `consistency` | `ConsistencyOptions` \| `None` |             |
| `kwargs`      | `Any`                          |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GlobalJobStatisticsQueryResult
- **Return type:**
  GlobalJobStatisticsQueryResult

#### Examples

**Get global job statistics:**

```python
def get_global_job_statistics_example() -> None:
    client = CamundaClient()

    result = client.get_global_job_statistics(
        from_=datetime.datetime(2024, 1, 1),
        to=datetime.datetime(2024, 12, 31),
    )

    print(f"Global job stats: {result}")
```

### get_global_task_listener()

```python
async def get_global_task_listener(id, *, consistency=None, **kwargs)
```

Get global user task listener

> Get a global user task listener by its id.

**Parameters:**

| Parameter     | Type                           | Description                                                            |
| ------------- | ------------------------------ | ---------------------------------------------------------------------- |
| `id`          | `str`                          | The user-defined id for the global listener Example: GlobalListener_1. |
| `consistency` | `ConsistencyOptions` \| `None` |                                                                        |
| `kwargs`      | `Any`                          |                                                                        |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The global user task listener with the given id was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GlobalTaskListenerResult
- **Return type:**
  GlobalTaskListenerResult

#### Examples

**Get a global task listener:**

```python
def get_global_task_listener_example(listener_id: GlobalListenerId) -> None:
    client = CamundaClient()

    result = client.get_global_task_listener(id=listener_id)

    print(f"Task listener: {result.event_types}")
```

### get_group()

```python
async def get_group(group_id, *, consistency=None, **kwargs)
```

Get group

> Get a group by its ID.

**Parameters:**

| Parameter     | Type                           | Description                                             |
| ------------- | ------------------------------ | ------------------------------------------------------- |
| `group_id`    | `str`                          | The unique identifier of a group. Example: engineering. |
| `consistency` | `ConsistencyOptions` \| `None` |                                                         |
| `kwargs`      | `Any`                          |                                                         |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GroupResult
- **Return type:**
  GroupResult

#### Examples

**Get a group:**

```python
def get_group_example(group_id: GroupId) -> None:
    client = CamundaClient()

    result = client.get_group(group_id=group_id)

    print(f"Group: {result.name}")
```

### get_history_backup()

```python
async def get_history_backup(backup_id, **kwargs)
```

Get history backup

> Returns detailed status of the history backup with the given id.
>
> Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

**Parameters:**

| Parameter   | Type   | Description |
| ----------- | ------ | ----------- |
| `backup_id` | int) – |             |

    The id of the backup. Must be a positive numerical value. As backups are
    logically
    ordered by their ids (ascending), each successive backup must use a higher id than the
    previous one.
    > Example: 1.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. The request is forbidden for one of three reasons: the authenticated caller lacks the required BACKUP permission; the cluster’s secondary storage is neither Elasticsearch nor OpenSearch and therefore cannot serve history backups; or the physical tenant’s snapshot repository is absent from the store — configured under a name the store does not have, or not configured at all. The problem detail says which applies. The latter two are deployment faults the caller cannot correct by changing its request.
  - **errors.NotFoundError** – If the response status code is 404. A backup with the given id does not exist.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  HistoryBackupInfo
- **Return type:**
  HistoryBackupInfo

#### Examples

**Get a history backup:**

```python
def get_history_backup_example(backup_id: int) -> None:
    client = CamundaClient()

    result = client.get_history_backup(backup_id=backup_id)

    # The aggregated state is derived from the state of every expected snapshot.
    print(f"History backup {result.backup_id} is {result.state.value}")
```

### get_history_backup_as_cluster_admin()

```python
async def get_history_backup_as_cluster_admin(backup_id, *, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Get a history backup across physical tenants

> Reports what every physical tenant of the cluster, or the one named by physicalTenantId, holds for
> the given backup id. There is no aggregated cluster-level state: a tenant that was reached and does
> not hold this backup reports NOT_FOUND, which is a successful observation rather than a failure.
>
> The request is all-or-nothing: a physical tenant whose state cannot be read fails the whole request.
> Narrow the request with physicalTenantId to read the tenants that can still be reached.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Only available on clusters
> whose secondary storage is Elasticsearch or OpenSearch. Use GET /v2/backups/history/{backupId} to
> act as a single physical tenant.

**Parameters:**

| Parameter   | Type   | Description |
| ----------- | ------ | ----------- |
| `backup_id` | int) – |             |

    The id of the backup. Must be a positive numerical value. As backups are
    logically
    ordered by their ids (ascending), each successive backup must use a higher id than the
    previous one.
    > Example: 1.

- **physical_tenant_id** (_str_ _|_ _Unset_) – Example: default.
- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. The cluster’s secondary storage is neither Elasticsearch nor OpenSearch and therefore cannot serve history backups, or a targeted physical tenant’s snapshot repository is absent from the store — configured under a name the store does not have, or not configured at all. Both are deployment faults the caller cannot correct by changing its request; narrow the request with physicalTenantId to work with the tenants whose repository is usable. Unlike the per-physical-tenant backup endpoints, the cluster-admin surface performs no fine-grained authorization, so a missing BACKUP permission is never the reason.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster, or every targeted physical tenant was read and none of them holds a backup with the given id.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterHistoryBackupInfo
- **Return type:**
  ClusterHistoryBackupInfo

#### Examples

**Get a history backup across physical tenants:**

```python
def get_history_backup_as_cluster_admin_example(backup_id: int) -> None:
    client = CamundaClient()

    # Returns what each physical tenant reports for the given backup id.
    # A tenant reporting `NOT_FOUND` is a successful observation, not an error.
    result = client.get_history_backup_as_cluster_admin(backup_id=backup_id)

    print(f"Cluster history backup {result.backup_id}")

    for tenant in result.physical_tenants:
        print(f"  physical tenant {tenant.physical_tenant_id}: {tenant.state.value}")
```

### get_incident()

```python
async def get_incident(incident_key, *, consistency=None, **kwargs)
```

Get incident

> Returns incident as JSON.

**Parameters:**

| Parameter      | Type                           | Description                                                     |
| -------------- | ------------------------------ | --------------------------------------------------------------- |
| `incident_key` | `str`                          | System-generated key for a incident. Example: 2251799813689432. |
| `consistency`  | `ConsistencyOptions` \| `None` |                                                                 |
| `kwargs`       | `Any`                          |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The incident with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  IncidentResult
- **Return type:**
  IncidentResult

#### Examples

**Get an incident:**

```python
def get_incident_example(incident_key: IncidentKey) -> None:
    client = CamundaClient()

    incident = client.get_incident(incident_key=incident_key)

    print(f"Incident error type: {incident.error_type}")
```

### get_job_error_statistics()

```python
async def get_job_error_statistics(*, data, consistency=None, **kwargs)
```

Get error metrics for a job type

> Returns aggregated metrics per error for the given jobType.

**Parameters:**

| Parameter     | Type                           | Description                 |
| ------------- | ------------------------------ | --------------------------- |
| `data`        | `JobErrorStatisticsQuery`      | Job error statistics query. |
| `consistency` | `ConsistencyOptions` \| `None` |                             |
| `kwargs`      | `Any`                          |                             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  JobErrorStatisticsQueryResult
- **Return type:**
  JobErrorStatisticsQueryResult

#### Examples

**Get job error statistics:**

```python
def get_job_error_statistics_example() -> None:
    client = CamundaClient()

    result = client.get_job_error_statistics(
        data=JobErrorStatisticsQuery(
            filter_=JobErrorStatisticsFilter(
                from_=datetime.datetime(2024, 1, 1),
                to=datetime.datetime(2024, 12, 31),
                job_type="payment-processing",
            ),
        ),
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Error: {stat.error_code}")
```

### get_job_time_series_statistics()

```python
async def get_job_time_series_statistics(*, data, consistency=None, **kwargs)
```

Get time-series metrics for a job type

> Returns a list of time-bucketed metrics ordered ascending by time.
>
> The from and to fields select the time window of interest.
> Each item in the response corresponds to one time bucket of the requested resolution.

**Parameters:**

| Parameter     | Type                           | Description                       |
| ------------- | ------------------------------ | --------------------------------- |
| `data`        | `JobTimeSeriesStatisticsQuery` | Job time-series statistics query. |
| `consistency` | `ConsistencyOptions` \| `None` |                                   |
| `kwargs`      | `Any`                          |                                   |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  JobTimeSeriesStatisticsQueryResult
- **Return type:**
  JobTimeSeriesStatisticsQueryResult

#### Examples

**Get job time series statistics:**

```python
def get_job_time_series_statistics_example() -> None:
    client = CamundaClient()

    result = client.get_job_time_series_statistics(
        data=JobTimeSeriesStatisticsQuery(
            filter_=JobTimeSeriesStatisticsFilter(
                from_=datetime.datetime(2024, 1, 1),
                to=datetime.datetime(2024, 12, 31),
                job_type="payment-processing",
            ),
        ),
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Time series: {stat}")
```

### get_job_type_statistics()

```python
async def get_job_type_statistics(*, data, consistency=None, **kwargs)
```

Get job statistics by type

> Get statistics about jobs, grouped by job type.

**Parameters:**

| Parameter     | Type                           | Description                |
| ------------- | ------------------------------ | -------------------------- |
| `data`        | `JobTypeStatisticsQuery`       | Job type statistics query. |
| `consistency` | `ConsistencyOptions` \| `None` |                            |
| `kwargs`      | `Any`                          |                            |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  JobTypeStatisticsQueryResult
- **Return type:**
  JobTypeStatisticsQueryResult

#### Examples

**Get job type statistics:**

```python
def get_job_type_statistics_example() -> None:
    client = CamundaClient()

    result = client.get_job_type_statistics(
        data=JobTypeStatisticsQuery(),
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Job type: {stat.job_type}")
```

### get_job_worker_statistics()

```python
async def get_job_worker_statistics(*, data, consistency=None, **kwargs)
```

Get job statistics by worker

> Get statistics about jobs, grouped by worker, for a given job type.

**Parameters:**

| Parameter     | Type                           | Description                  |
| ------------- | ------------------------------ | ---------------------------- |
| `data`        | `JobWorkerStatisticsQuery`     | Job worker statistics query. |
| `consistency` | `ConsistencyOptions` \| `None` |                              |
| `kwargs`      | `Any`                          |                              |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  JobWorkerStatisticsQueryResult
- **Return type:**
  JobWorkerStatisticsQueryResult

#### Examples

**Get job worker statistics:**

```python
def get_job_worker_statistics_example() -> None:
    client = CamundaClient()

    result = client.get_job_worker_statistics(
        data=JobWorkerStatisticsQuery(
            filter_=JobWorkerStatisticsFilter(
                from_=datetime.datetime(2024, 1, 1),
                to=datetime.datetime(2024, 12, 31),
                job_type="payment-processing",
            ),
        ),
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Worker: {stat.worker}")
```

### get_license()

```python
async def get_license(**kwargs)
```

Get license status

> Obtains the status of the current Camunda license.

- **Raises:**
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  LicenseResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  LicenseResponse

#### Examples

**Get license information:**

```python
def get_license_example() -> None:
    client = CamundaClient()

    result = client.get_license()

    print(f"License type: {result.license_type}")
```

### get_mapping_rule()

```python
async def get_mapping_rule(mapping_rule_id, *, consistency=None, **kwargs)
```

Get a mapping rule

> Gets the mapping rule with the given ID.

**Parameters:**

| Parameter         | Type                           | Description                                                        |
| ----------------- | ------------------------------ | ------------------------------------------------------------------ |
| `mapping_rule_id` | `str`                          | The unique identifier of a mapping rule. Example: my-mapping-rule. |
| `consistency`     | `ConsistencyOptions` \| `None` |                                                                    |
| `kwargs`          | `Any`                          |                                                                    |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The mapping rule with the mappingRuleId was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  MappingRuleResult
- **Return type:**
  MappingRuleResult

#### Examples

**Get a mapping rule:**

```python
def get_mapping_rule_example(mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    result = client.get_mapping_rule(mapping_rule_id=mapping_rule_id)

    print(f"Mapping rule: {result.name}")
```

### get_process_definition()

```python
async def get_process_definition(process_definition_key, *, consistency=None, **kwargs)
```

Get process definition

> Returns process definition as JSON.

**Parameters:**

| Parameter                | Type                           | Description                                                                        |
| ------------------------ | ------------------------------ | ---------------------------------------------------------------------------------- |
| `process_definition_key` | `str`                          | System-generated key for a deployed process definition. Example: 2251799813686749. |
| `consistency`            | `ConsistencyOptions` \| `None` |                                                                                    |
| `kwargs`                 | `Any`                          |                                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The process definition with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessDefinitionResult
- **Return type:**
  ProcessDefinitionResult

#### Examples

**Get a process definition:**

```python
def get_process_definition_example(
    process_definition_key: ProcessDefinitionKey,
) -> None:
    client = CamundaClient()

    result = client.get_process_definition(
        process_definition_key=process_definition_key,
    )

    print(f"Process definition: {result.name}")
```

### get_process_definition_instance_statistics()

```python
async def get_process_definition_instance_statistics(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Get process instance statistics

> Get statistics about process instances, grouped by process definition and tenant.

**Parameters:**

| Parameter     | Type                                                  | Description |
| ------------- | ----------------------------------------------------- | ----------- |
| `data`        | `ProcessDefinitionInstanceStatisticsQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`                        |             |
| `kwargs`      | `Any`                                                 |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessDefinitionInstanceStatisticsQueryResult
- **Return type:**
  ProcessDefinitionInstanceStatisticsQueryResult

#### Examples

**Get process definition instance statistics:**

```python
def get_process_definition_instance_statistics_example() -> None:
    client = CamundaClient()

    result = client.get_process_definition_instance_statistics(
        data=ProcessDefinitionInstanceStatisticsQuery(),
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Definition: {stat.process_definition_id}")
```

### get_process_definition_instance_version_statistics()

```python
async def get_process_definition_instance_version_statistics(*, data, consistency=None, **kwargs)
```

Get process instance statistics by version

> Get statistics about process instances, grouped by version for a given process definition.
>
> The process definition ID must be provided as a required field in the request body filter.

**Parameters:**

| Parameter     | Type                                              | Description |
| ------------- | ------------------------------------------------- | ----------- |
| `data`        | `ProcessDefinitionInstanceVersionStatisticsQuery` |             |
| `consistency` | `ConsistencyOptions` \| `None`                    |             |
| `kwargs`      | `Any`                                             |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessDefinitionInstanceVersionStatisticsQueryResult
- **Return type:**
  ProcessDefinitionInstanceVersionStatisticsQueryResult

#### Examples

**Get version statistics:**

```python
def get_process_definition_instance_version_statistics_example(
    process_definition_id: ProcessDefinitionId,
) -> None:
    client = CamundaClient()

    result = client.get_process_definition_instance_version_statistics(
        data=ProcessDefinitionInstanceVersionStatisticsQuery(
            filter_=ProcessDefinitionInstanceVersionStatisticsQueryFilter(
                process_definition_id=process_definition_id,
            ),
        ),
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Version: {stat.process_definition_version}")
```

### get_process_definition_message_subscription_statistics()

```python
async def get_process_definition_message_subscription_statistics(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Get message subscription statistics

> Get message subscription statistics, grouped by process definition.

**Parameters:**

| Parameter     | Type                                                             | Description |
| ------------- | ---------------------------------------------------------------- | ----------- |
| `data`        | `ProcessDefinitionMessageSubscriptionStatisticsQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`                                   |             |
| `kwargs`      | `Any`                                                            |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessDefinitionMessageSubscriptionStatisticsQueryResult
- **Return type:**
  ProcessDefinitionMessageSubscriptionStatisticsQueryResult

#### Examples

**Get message subscription statistics:**

```python
def get_process_definition_message_subscription_statistics_example() -> None:
    client = CamundaClient()

    result = client.get_process_definition_message_subscription_statistics(
        data=ProcessDefinitionMessageSubscriptionStatisticsQuery(),
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(
                f"Definition: {stat.process_definition_id}, subscriptions: {stat.active_subscriptions}"
            )
```

### get_process_definition_statistics()

```python
async def get_process_definition_statistics(process_definition_key, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Get process definition statistics

> Get statistics about elements in currently running process instances by process definition key and
> search filter.

**Parameters:**

| Parameter                | Type                                                 | Description                                                                        |
| ------------------------ | ---------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `process_definition_key` | `str`                                                | System-generated key for a deployed process definition. Example: 2251799813686749. |
| `data`                   | `ProcessDefinitionElementStatisticsQuery` \| `Unset` | Process definition element statistics request.                                     |
| `consistency`            | `ConsistencyOptions` \| `None`                       |                                                                                    |
| `kwargs`                 | `Any`                                                |                                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessDefinitionElementStatisticsQueryResult
- **Return type:**
  ProcessDefinitionElementStatisticsQueryResult

#### Examples

**Get process definition element statistics:**

```python
def get_process_definition_statistics_example(
    process_definition_key: ProcessDefinitionKey,
) -> None:
    client = CamundaClient()

    result = client.get_process_definition_statistics(
        process_definition_key=process_definition_key,
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Element: {stat.element_id}")
```

### get_process_definition_xml()

```python
async def get_process_definition_xml(process_definition_key, *, consistency=None, **kwargs)
```

Get process definition XML

> Returns process definition as XML.

**Parameters:**

| Parameter                | Type                           | Description                                                                        |
| ------------------------ | ------------------------------ | ---------------------------------------------------------------------------------- |
| `process_definition_key` | `str`                          | System-generated key for a deployed process definition. Example: 2251799813686749. |
| `consistency`            | `ConsistencyOptions` \| `None` |                                                                                    |
| `kwargs`                 | `Any`                          |                                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The process definition with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  str
- **Return type:**
  str

#### Examples

**Get process definition XML:**

```python
def get_process_definition_xml_example(
    process_definition_key: ProcessDefinitionKey,
) -> None:
    client = CamundaClient()

    xml = client.get_process_definition_xml(
        process_definition_key=process_definition_key,
    )

    print(f"XML length: {len(xml)}")
```

### get_process_instance()

```python
async def get_process_instance(process_instance_key, *, consistency=None, **kwargs)
```

Get process instance

> Get the process instance by the process instance key.

**Parameters:**

| Parameter              | Type                           | Description                                                             |
| ---------------------- | ------------------------------ | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                          | System-generated key for a process instance. Example: 2251799813690746. |
| `consistency`          | `ConsistencyOptions` \| `None` |                                                                         |
| `kwargs`               | `Any`                          |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The process instance with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessInstanceResult
- **Return type:**
  ProcessInstanceResult

#### Examples

**Get a process instance:**

```python
def get_process_instance_example(process_instance_key: ProcessInstanceKey) -> None:
    client = CamundaClient()

    result = client.get_process_instance(
        process_instance_key=process_instance_key,
    )

    print(f"Process instance: {result.process_definition_id}")
```

### get_process_instance_call_hierarchy()

```python
async def get_process_instance_call_hierarchy(process_instance_key, *, consistency=None, **kwargs)
```

Get call hierarchy

> Returns the call hierarchy for a given process instance, showing its ancestry up to the root
> instance.

**Parameters:**

| Parameter              | Type                           | Description                                                             |
| ---------------------- | ------------------------------ | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                          | System-generated key for a process instance. Example: 2251799813690746. |
| `consistency`          | `ConsistencyOptions` \| `None` |                                                                         |
| `kwargs`               | `Any`                          |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The process instance is not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  list[Any]
- **Return type:**
  list[Any]

#### Examples

**Get process instance call hierarchy:**

```python
def get_process_instance_call_hierarchy_example(
    process_instance_key: ProcessInstanceKey,
) -> None:
    client = CamundaClient()

    result = client.get_process_instance_call_hierarchy(
        process_instance_key=process_instance_key,
    )

    for entry in result:
        print(f"Call hierarchy entry: {entry}")
```

### get_process_instance_sequence_flows()

```python
async def get_process_instance_sequence_flows(process_instance_key, *, consistency=None, **kwargs)
```

Get sequence flows

> Get sequence flows taken by the process instance.

**Parameters:**

| Parameter              | Type                           | Description                                                             |
| ---------------------- | ------------------------------ | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                          | System-generated key for a process instance. Example: 2251799813690746. |
| `consistency`          | `ConsistencyOptions` \| `None` |                                                                         |
| `kwargs`               | `Any`                          |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessInstanceSequenceFlowsQueryResult
- **Return type:**
  ProcessInstanceSequenceFlowsQueryResult

#### Examples

**Get process instance sequence flows:**

```python
def get_process_instance_sequence_flows_example(
    process_instance_key: ProcessInstanceKey,
) -> None:
    client = CamundaClient()

    result = client.get_process_instance_sequence_flows(
        process_instance_key=process_instance_key,
    )

    if not isinstance(result.items, Unset):
        for flow in result.items:
            print(f"Sequence flow: {flow}")
```

### get_process_instance_statistics()

```python
async def get_process_instance_statistics(process_instance_key, *, consistency=None, **kwargs)
```

Get element instance statistics

> Get statistics about elements by the process instance key.

**Parameters:**

| Parameter              | Type                           | Description                                                             |
| ---------------------- | ------------------------------ | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                          | System-generated key for a process instance. Example: 2251799813690746. |
| `consistency`          | `ConsistencyOptions` \| `None` |                                                                         |
| `kwargs`               | `Any`                          |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessInstanceElementStatisticsQueryResult
- **Return type:**
  ProcessInstanceElementStatisticsQueryResult

#### Examples

**Get process instance statistics:**

```python
def get_process_instance_statistics_example(
    process_instance_key: ProcessInstanceKey,
) -> None:
    client = CamundaClient()

    result = client.get_process_instance_statistics(
        process_instance_key=process_instance_key,
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Element: {stat.element_id}, Active: {stat.active}")
```

### get_process_instance_statistics_by_definition()

```python
async def get_process_instance_statistics_by_definition(*, data, consistency=None, **kwargs)
```

Get process instance statistics by definition

> Returns statistics for active process instances with incidents, grouped by process
> definition. The result set is scoped to a specific incident error hash code, which must be
> provided as a filter in the request body.

**Parameters:**

| Parameter     | Type                                                 | Description |
| ------------- | ---------------------------------------------------- | ----------- |
| `data`        | `IncidentProcessInstanceStatisticsByDefinitionQuery` |             |
| `consistency` | `ConsistencyOptions` \| `None`                       |             |
| `kwargs`      | `Any`                                                |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  IncidentProcessInstanceStatisticsByDefinitionQueryResult
- **Return type:**
  IncidentProcessInstanceStatisticsByDefinitionQueryResult

#### Examples

**Get instance statistics by definition:**

```python
def get_process_instance_statistics_by_definition_example() -> None:
    client = CamundaClient()

    result = client.get_process_instance_statistics_by_definition(
        data=IncidentProcessInstanceStatisticsByDefinitionQuery(
            filter_=IncidentProcessInstanceStatisticsByDefinitionQueryFilter(
                error_hash_code=12345,
            ),
        ),
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Definition: {stat.process_definition_key}")
```

### get_process_instance_statistics_by_error()

```python
async def get_process_instance_statistics_by_error(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Get process instance statistics by error

> Returns statistics for active process instances that currently have active incidents,
> grouped by incident error hash code.

**Parameters:**

| Parameter     | Type                                                       | Description |
| ------------- | ---------------------------------------------------------- | ----------- |
| `data`        | `IncidentProcessInstanceStatisticsByErrorQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`                             |             |
| `kwargs`      | `Any`                                                      |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  IncidentProcessInstanceStatisticsByErrorQueryResult
- **Return type:**
  IncidentProcessInstanceStatisticsByErrorQueryResult

#### Examples

**Get instance statistics by error:**

```python
def get_process_instance_statistics_by_error_example() -> None:
    client = CamundaClient()

    result = client.get_process_instance_statistics_by_error(
        data=IncidentProcessInstanceStatisticsByErrorQuery(),
    )

    if not isinstance(result.items, Unset):
        for stat in result.items:
            print(f"Error: {stat.error_message}")
```

### get_process_instance_wait_state_statistics()

```python
async def get_process_instance_wait_state_statistics(process_instance_key, *, consistency=None, **kwargs)
```

Get wait state statistics

> Get statistics about waiting element instances by the process instance key, grouped by element id.

**Parameters:**

| Parameter              | Type                           | Description                                                             |
| ---------------------- | ------------------------------ | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                          | System-generated key for a process instance. Example: 2251799813690746. |
| `consistency`          | `ConsistencyOptions` \| `None` |                                                                         |
| `kwargs`               | `Any`                          |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessInstanceWaitStateStatisticsQueryResult
- **Return type:**
  ProcessInstanceWaitStateStatisticsQueryResult

#### Examples

**Get process instance wait state statistics:**

```python
def get_process_instance_wait_state_statistics_example(
    process_instance_key: ProcessInstanceKey,
) -> None:
    client = CamundaClient()

    result = client.get_process_instance_wait_state_statistics(
        process_instance_key=process_instance_key,
    )

    for stat in result.items:
        print(f"Element: {stat.element_id}, Waiting: {stat.waiting_count}")
```

### get_resource()

```python
async def get_resource(resource_key, *, consistency=None, **kwargs)
```

Get resource

> Returns a deployed resource.

:::info
This endpoint does not return BPMN process definitions, DMN decision definitions, or form
resources. To query BPMN process definitions or DMN decision definitions, use their
respective APIs.
:::

- **resource_key**: The system-assigned key for this resource.

````

* **Raises:**
  * **errors.NotFoundError** – If the response status code is 404. A resource with the given key was not found.
  * **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  * **errors.UnexpectedStatus** – If the response status code is not documented.
  * **httpx.TimeoutException** – If the request takes longer than Client.timeout.
* **Returns:**
  ResourceResult
**Parameters:**

| Parameter | Type | Description |
| --- | --- | --- |
| `resource_key` | `str` |  |
| `consistency` | `ConsistencyOptions` \| `None` |  |
| `kwargs` | `Any` |  |

* **Return type:**
  ResourceResult

#### Examples

**Get a resource:**

```python
def get_resource_example() -> None:
    client = CamundaClient()

    result = client.get_resource(resource_key="123456")

    print(f"Resource: {result.resource_name}")
````

### get_resource_content()

```python
async def get_resource_content(resource_key, *, consistency=None, **kwargs)
```

Get RPA resource content (deprecated)

> **Deprecated** — use /resources/{resourceKey}/content/binary instead, which supports all
> resource types and returns content as binary (octet-stream).
>
> Returns the content of a deployed RPA resource as JSON.

:::info
This endpoint only supports RPA resources. For generic resource content in binary format,
use the /resources/{resourceKey}/content/binary endpoint.
:::

- **resource_key**: The system-assigned key for this resource.

````

* **Raises:**
  * **errors.NotFoundError** – If the response status code is 404. A resource with the given key was not found.
  * **errors.NotAcceptableError** – If the response status code is 406. The resource exists but is not an RPA resource.
  * **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  * **errors.UnexpectedStatus** – If the response status code is not documented.
  * **httpx.TimeoutException** – If the request takes longer than Client.timeout.
* **Returns:**
  GetResourceContentResponse200
**Parameters:**

| Parameter | Type | Description |
| --- | --- | --- |
| `resource_key` | `str` |  |
| `consistency` | `ConsistencyOptions` \| `None` |  |
| `kwargs` | `Any` |  |

* **Return type:**
  GetResourceContentResponse200

#### Examples

**Get resource content:**

```python
def get_resource_content_example() -> None:
    client = CamundaClient()

    content = client.get_resource_content(resource_key="123456")

    print(f"Content: {content}")
````

### get_resource_content_binary()

```python
async def get_resource_content_binary(resource_key, *, consistency=None, **kwargs)
```

Get resource content as binary

> Returns the content of a deployed resource in binary format (octet-stream).

:::info
This endpoint does not return BPMN process definitions, DMN decision definitions, or form
resources. To query BPMN process definitions or DMN decision definitions, use their
respective APIs.
:::

- **resource_key**: The system-assigned key for this resource.

````

* **Raises:**
  * **errors.NotFoundError** – If the response status code is 404. A resource with the given key was not found.
  * **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  * **errors.UnexpectedStatus** – If the response status code is not documented.
  * **httpx.TimeoutException** – If the request takes longer than Client.timeout.
* **Returns:**
  File
**Parameters:**

| Parameter | Type | Description |
| --- | --- | --- |
| `resource_key` | `str` |  |
| `consistency` | `ConsistencyOptions` \| `None` |  |
| `kwargs` | `Any` |  |

* **Return type:**
  File

#### Examples

**Get resource content as binary:**

```python
def get_resource_content_binary_example() -> None:
    client = CamundaClient()

    content = client.get_resource_content_binary(resource_key="123456")

    print(f"Binary content size: {len(content.payload.read())}")
````

### get_restore_status()

```python
async def get_restore_status(**kwargs)
```

Get the status of the restore that is currently in progress

> Returns the status of the restore that is currently in progress, reported per broker and per
> partition. There is at most one restore in flight at any time. Once the restore has finished this
> endpoint returns 404; the per-partition detail is not retained after completion.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. No restore is currently in progress.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RestoreStatusResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  RestoreStatusResponse

#### Examples

**Get restore status:**

```python
def get_restore_status_example() -> None:
    client = CamundaClient()

    result = client.get_restore_status()

    print(f"Restore status: {result.status}")
```

### get_role()

```python
async def get_role(role_id, *, consistency=None, **kwargs)
```

Get role

> Get a role by its ID.

**Parameters:**

| Parameter     | Type                           | Description                                      |
| ------------- | ------------------------------ | ------------------------------------------------ |
| `role_id`     | `str`                          | The unique identifier of a role. Example: admin. |
| `consistency` | `ConsistencyOptions` \| `None` |                                                  |
| `kwargs`      | `Any`                          |                                                  |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RoleResult
- **Return type:**
  RoleResult

#### Examples

**Get a role:**

```python
def get_role_example(role_id: RoleId) -> None:
    client = CamundaClient()

    result = client.get_role(role_id=role_id)

    print(f"Role: {result.name}")
```

### get_runtime_backup()

```python
async def get_runtime_backup(backup_id, **kwargs)
```

Get runtime backup

> Returns detailed status of the runtime backup with the given id.

**Parameters:**

| Parameter   | Type   | Description |
| ----------- | ------ | ----------- |
| `backup_id` | int) – |             |

    The id of the backup. Must be a positive numerical value. As backups are
    logically
    ordered by their ids (ascending), each successive backup must use a higher id than the
    previous one.
    > Example: 1.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. A backup with the given id does not exist.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BackupInfo
- **Return type:**
  BackupInfo

#### Examples

**Get a runtime backup:**

```python
def get_runtime_backup_example(backup_id: int) -> None:
    client = CamundaClient()

    result = client.get_runtime_backup(backup_id=backup_id)

    print(f"Backup {result.backup_id} is {result.state.value}")

    for partition in result.details:
        print(f"  partition {partition.partition_id}: {partition.state.value}")
```

### get_runtime_backup_as_cluster_admin()

```python
async def get_runtime_backup_as_cluster_admin(backup_id, *, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Get a runtime backup across physical tenants

> Reports what every physical tenant of the cluster, or the one named by physicalTenantId, holds for
> the given backup id, plus the state aggregated over all of them. A tenant that was reached and does
> not hold this backup reports DOES_NOT_EXIST, which is a successful observation rather than a
> failure — so a backup only some tenants hold aggregates to INCOMPLETE, the same way a backup only
> some partitions hold does within one tenant.
>
> The request is all-or-nothing: a physical tenant whose state cannot be read fails the whole request.
> Narrow the request with physicalTenantId to read the tenants that can still be reached.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Use GET
> /v2/backups/runtime/{backupId} to act as a single physical tenant.

**Parameters:**

| Parameter   | Type   | Description |
| ----------- | ------ | ----------- |
| `backup_id` | int) – |             |

    The id of the backup. Must be a positive numerical value. As backups are
    logically
    ordered by their ids (ascending), each successive backup must use a higher id than the
    previous one.
    > Example: 1.

- **physical_tenant_id** (_str_ _|_ _Unset_) – Example: default.
- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster, or every targeted physical tenant was read and none of them holds a backup with the given id.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterRuntimeBackupInfo
- **Return type:**
  ClusterRuntimeBackupInfo

#### Examples

**Get a runtime backup across physical tenants:**

```python
def get_runtime_backup_as_cluster_admin_example(backup_id: int) -> None:
    client = CamundaClient()

    # Returns what each physical tenant reports for the given backup id.
    # A tenant reporting `DOES_NOT_EXIST` is a successful observation, not an error.
    result = client.get_runtime_backup_as_cluster_admin(backup_id=backup_id)

    print(f"Cluster runtime backup {result.backup_id} is {result.state.value}")

    for tenant in result.physical_tenants:
        print(f"  physical tenant {tenant.physical_tenant_id}: {tenant.state.value}")
```

### get_runtime_backup_state()

```python
async def get_runtime_backup_state(**kwargs)
```

Get runtime backup state

> Returns the current checkpoint and backup state of every partition of the physical
> tenant. Unlike the backupRuntime actuator, this fails the whole request if the
> checkpoint state or the backup ranges cannot be retrieved from any partition, instead
> of silently returning an empty section.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RuntimeBackupState
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  RuntimeBackupState

#### Examples

**Get the runtime backup state:**

```python
def get_runtime_backup_state_example() -> None:
    client = CamundaClient()

    result = client.get_runtime_backup_state()

    for checkpoint in result.checkpoint_states:
        print(
            f"Partition {checkpoint.partition_id} checkpoint {checkpoint.checkpoint_id}"
            f" at position {checkpoint.checkpoint_position}"
        )

    for backup_range in result.ranges:
        print(
            f"Partition {backup_range.partition_id} range:"
            f" {backup_range.start} - {backup_range.end}"
        )
```

### get_runtime_backup_state_as_cluster_admin()

```python
async def get_runtime_backup_state_as_cluster_admin(*, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Get runtime backup state across physical tenants

> Reports the checkpoint and backup state of every partition of every physical tenant of the cluster,
> or of the one named by physicalTenantId, grouped by physical tenant. Checkpoint ids and log
> positions only mean anything within one physical tenant’s partitions, so nothing is aggregated
> across tenants.
>
> The request is all-or-nothing: a physical tenant whose state cannot be read fails the whole request
> rather than contributing an empty section, which an operator making a delete or restore decision
> could not tell apart from “nothing to report yet”. Narrow the request with physicalTenantId to
> read the tenants that can still be reached.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Use GET
> /v2/backups/runtime/state to act as a single physical tenant.

**Parameters:**

| Parameter            | Type             | Description       |
| -------------------- | ---------------- | ----------------- |
| `physical_tenant_id` | `str` \| `Unset` | Example: default. |
| `kwargs`             | `Any`            |                   |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterRuntimeBackupState
- **Return type:**
  ClusterRuntimeBackupState

#### Examples

**Get runtime backup state across physical tenants:**

```python
def get_runtime_backup_state_as_cluster_admin_example() -> None:
    client = CamundaClient()

    # Reports the checkpoint and backup state of every partition of every
    # physical tenant. Use `physical_tenant_id` to narrow to a single tenant.
    result = client.get_runtime_backup_state_as_cluster_admin()

    for tenant in result.physical_tenants:
        print(f"Physical tenant {tenant.physical_tenant_id}:")
        for checkpoint in tenant.state.checkpoint_states:
            print(
                f"  partition {checkpoint.partition_id} checkpoint"
                f" {checkpoint.checkpoint_id}"
            )
```

### get_start_process_form()

```python
async def get_start_process_form(process_definition_key, *, consistency=None, **kwargs)
```

Get process start form

> Get the start form of a process.
>
> Note that this endpoint will only return linked forms. This endpoint does not support embedded
> forms.

**Parameters:**

| Parameter                | Type                           | Description                                                                        |
| ------------------------ | ------------------------------ | ---------------------------------------------------------------------------------- |
| `process_definition_key` | `str`                          | System-generated key for a deployed process definition. Example: 2251799813686749. |
| `consistency`            | `ConsistencyOptions` \| `None` |                                                                                    |
| `kwargs`                 | `Any`                          |                                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  FormResult
- **Return type:**
  FormResult

#### Examples

**Get start process form:**

```python
def get_start_process_form_example(
    process_definition_key: ProcessDefinitionKey,
) -> None:
    client = CamundaClient()

    result = client.get_start_process_form(
        process_definition_key=process_definition_key,
    )

    print(f"Form: {result.form_key}")
```

### get_status()

```python
async def get_status(**kwargs)
```

Get physical tenant status

- **Raises:**
  - **errors.ServiceUnavailableError** – If the response status code is 503.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  None

#### Examples

**Check cluster status:**

```python
def get_status_example() -> None:
    client = CamundaClient()

    client.get_status()

    print("Cluster is healthy")
```

### get_system_configuration()

```python
async def get_system_configuration(**kwargs)
```

System configuration (alpha)

> Returns the current system configuration. The response is an envelope
> that groups settings by feature area.
>
> This endpoint is an alpha feature and may be subject to change
> in future releases.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  SystemConfigurationResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  SystemConfigurationResponse

#### Examples

**Get system configuration:**

```python
def get_system_configuration_example() -> None:
    client = CamundaClient()

    result = client.get_system_configuration()

    print(f"System config: {result}")
```

### get_tenant()

```python
async def get_tenant(tenant_id, *, consistency=None, **kwargs)
```

Get tenant

> Retrieves a single tenant by tenant ID.

**Parameters:**

| Parameter     | Type                           | Description                                                     |
| ------------- | ------------------------------ | --------------------------------------------------------------- |
| `tenant_id`   | `str`                          | The unique identifier of the tenant. Example: customer-service. |
| `consistency` | `ConsistencyOptions` \| `None` |                                                                 |
| `kwargs`      | `Any`                          |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Tenant not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TenantResult
- **Return type:**
  TenantResult

#### Examples

**Get a tenant:**

```python
def get_tenant_example(tenant_id: TenantId) -> None:
    client = CamundaClient()

    result = client.get_tenant(tenant_id=tenant_id)

    print(f"Tenant: {result.name}")
```

### get_tenant_cluster_variable()

```python
async def get_tenant_cluster_variable(tenant_id, name, *, consistency=None, **kwargs)
```

Get a tenant-scoped cluster variable

> Get a tenant-scoped cluster variable.

**Parameters:**

| Parameter     | Type                           | Description                                                                                                           |
| ------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `tenant_id`   | `str`                          | The unique identifier of the tenant. Example: customer-service.                                                       |
| `name`        | `str`                          | The name of a cluster variable. Unique within its scope (global or tenant- specific). Example: feature-flag-checkout. |
| `consistency` | `ConsistencyOptions` \| `None` |                                                                                                                       |
| `kwargs`      | `Any`                          |                                                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Cluster variable not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterVariableResult
- **Return type:**
  ClusterVariableResult

#### Examples

**Get a tenant cluster variable:**

```python
def get_tenant_cluster_variable_example(tenant_id: TenantId, name: ClusterVariableName) -> None:
    client = CamundaClient()

    result = client.get_tenant_cluster_variable(
        tenant_id=tenant_id,
        name=name,
    )

    print(f"Variable: {result.name} = {result.value}")
```

### get_topology()

```python
async def get_topology(**kwargs)
```

Get cluster topology

> Obtains the current topology of the cluster the gateway is part of.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TopologyResponse
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  TopologyResponse

#### Examples

**Get cluster topology:**

```python
def get_topology_example() -> None:
    client = CamundaClient()

    result = client.get_topology()

    print(f"Topology: {result}")
```

### get_usage_metrics()

```python
async def get_usage_metrics(*, start_time, end_time, tenant_id=<camunda_orchestration_sdk.types.Unset object>, with_tenants=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Get usage metrics

> Retrieve the usage metrics based on given criteria.

**Parameters:**

| Parameter      | Type                           | Description                                                     |
| -------------- | ------------------------------ | --------------------------------------------------------------- |
| `start_time`   | `datetime.datetime`            | Example: 2025-06-07T13:14:15Z.                                  |
| `end_time`     | `datetime.datetime`            | Example: 2025-06-07T13:14:15Z.                                  |
| `tenant_id`    | `str` \| `Unset`               | The unique identifier of the tenant. Example: customer-service. |
| `with_tenants` | `bool` \| `Unset`              |                                                                 |
| `consistency`  | `ConsistencyOptions` \| `None` |                                                                 |
| `kwargs`       | `Any`                          |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  UsageMetricsResponse
- **Return type:**
  UsageMetricsResponse

#### Examples

**Get usage metrics:**

```python
def get_usage_metrics_example() -> None:
    client = CamundaClient()

    result = client.get_usage_metrics(
        start_time=datetime.datetime(2024, 1, 1),
        end_time=datetime.datetime(2024, 12, 31),
    )

    print(f"Metrics: {result}")
```

### get_user()

```python
async def get_user(username, *, consistency=None, **kwargs)
```

Get user

> Get a user by its username.

**Parameters:**

| Parameter     | Type                           | Description                                  |
| ------------- | ------------------------------ | -------------------------------------------- |
| `username`    | `str`                          | The unique name of a user. Example: swillis. |
| `consistency` | `ConsistencyOptions` \| `None` |                                              |
| `kwargs`      | `Any`                          |                                              |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The user with the given username was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  UserResult
- **Return type:**
  UserResult

#### Examples

**Get a user:**

```python
def get_user_example(username: Username) -> None:
    client = CamundaClient()

    result = client.get_user(username=username)

    print(f"User: {result.username}")
```

### get_user_task()

```python
async def get_user_task(user_task_key, *, consistency=None, **kwargs)
```

Get user task

> Get the user task by the user task key.

**Parameters:**

| Parameter       | Type                           | Description                           |
| --------------- | ------------------------------ | ------------------------------------- |
| `user_task_key` | `str`                          | System-generated key for a user task. |
| `consistency`   | `ConsistencyOptions` \| `None` |                                       |
| `kwargs`        | `Any`                          |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The user task with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  UserTaskResult
- **Return type:**
  UserTaskResult

#### Examples

**Get a user task:**

```python
def get_user_task_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    task = client.get_user_task(user_task_key=user_task_key)

    print(f"Task: {task.user_task_key}")
```

### get_user_task_form()

```python
async def get_user_task_form(user_task_key, *, consistency=None, **kwargs)
```

Get user task form

> Get the form of a user task.
>
> Note that this endpoint will only return linked forms. This endpoint does not support embedded
> forms.

**Parameters:**

| Parameter       | Type                           | Description                           |
| --------------- | ------------------------------ | ------------------------------------- |
| `user_task_key` | `str`                          | System-generated key for a user task. |
| `consistency`   | `ConsistencyOptions` \| `None` |                                       |
| `kwargs`        | `Any`                          |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  FormResult
- **Return type:**
  FormResult

#### Examples

**Get a user task form:**

```python
def get_user_task_form_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    result = client.get_user_task_form(
        user_task_key=user_task_key,
    )

    print(f"Form: {result.form_key}")
```

### get_variable()

```python
async def get_variable(variable_key, *, consistency=None, **kwargs)
```

Get variable

> Get a variable by its key.
>
> This endpoint returns both process-level and local (element-scoped) variables.
> The variable’s scopeKey indicates whether it’s a process-level variable or scoped to a
> specific element instance.

**Parameters:**

| Parameter      | Type                           | Description                                                     |
| -------------- | ------------------------------ | --------------------------------------------------------------- |
| `variable_key` | `str`                          | System-generated key for a variable. Example: 2251799813683287. |
| `consistency`  | `ConsistencyOptions` \| `None` |                                                                 |
| `kwargs`       | `Any`                          |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  VariableResult
- **Return type:**
  VariableResult

#### Examples

**Get a variable:**

```python
def get_variable_example(variable_key: VariableKey) -> None:
    client = CamundaClient()

    result = client.get_variable(
        variable_key=variable_key,
    )

    print(f"Variable: {result.name} = {result.value}")
```

### get_variable_history_item()

```python
async def get_variable_history_item(variable_history_item_key, *, consistency=None, **kwargs)
```

Get variable history item

> Get a variable history item by its key.
>
> A variable history item records one change of a variable. Unlike the variable history
> search, this endpoint returns the full value of the variable after the change and doesn’t
> truncate it.

**Parameters:**

| Parameter                   | Type                           | Description                                                                  |
| --------------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| `variable_history_item_key` | `str`                          | System-generated key for a variable history item. Example: 2251799813683999. |
| `consistency`               | `ConsistencyOptions` \| `None` |                                                                              |
| `kwargs`                    | `Any`                          |                                                                              |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The variable history item with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  VariableHistoryItemResult
- **Return type:**
  VariableHistoryItemResult

#### Examples

**Get a variable history item:**

```python
def get_variable_history_item_example(
    variable_history_item_key: VariableHistoryItemKey,
) -> None:
    client = CamundaClient()

    result = client.get_variable_history_item(
        variable_history_item_key=variable_history_item_key,
    )

    print(f"{result.timestamp}: {result.name} = {result.value}")
```

### list_history_backups()

```python
async def list_history_backups(*, prefix=<camunda_orchestration_sdk.types.Unset object>, verbose=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

List history backups

> Returns a list of all available history backups of the physical tenant, with their state
> and additional info, most recent first by snapshot start time.
>
> Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

**Parameters:**

| Parameter | Type              | Description |
| --------- | ----------------- | ----------- |
| `prefix`  | `str` \| Unset) – |             |

    A prefix of a backup id, followed by a single ‘\*’ as a wildcard,
    matching any backup id
    starting with the given prefix.
    > Example: 17567\*.

- **verbose** (_bool_ _|_ _Unset_)
- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. The request is forbidden for one of three reasons: the authenticated caller lacks the required BACKUP permission; the cluster’s secondary storage is neither Elasticsearch nor OpenSearch and therefore cannot serve history backups; or the physical tenant’s snapshot repository is absent from the store — configured under a name the store does not have, or not configured at all. The problem detail says which applies. The latter two are deployment faults the caller cannot correct by changing its request.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  list[Any]
- **Return type:**
  list[_Any_]

#### Examples

**List history backups:**

```python
def list_history_backups_example() -> None:
    client = CamundaClient()

    # `prefix` is a backup id prefix followed by a single `*` wildcard.
    result = client.list_history_backups(prefix="17567*")

    for backup in result:
        print(f"History backup: {backup}")
```

### list_history_backups_as_cluster_admin()

```python
async def list_history_backups_as_cluster_admin(*, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, prefix=<camunda_orchestration_sdk.types.Unset object>, verbose=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

List history backups across physical tenants

> Lists the history backups of every physical tenant of the cluster, or of the one named by
> physicalTenantId, grouped by backup id. A backup id that only some physical tenants hold is a
> supported outcome rather than a degraded one, so only the tenants that hold it are listed under it.
>
> The request is all-or-nothing: a physical tenant whose backups cannot be read fails the whole
> request rather than silently dropping out of the listing. Narrow the request with physicalTenantId
> to list the backups of the tenants that can still be read.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Only available on clusters
> whose secondary storage is Elasticsearch or OpenSearch. Use GET /v2/backups/history to act as a
> single physical tenant.

**Parameters:**

| Parameter            | Type              | Description       |
| -------------------- | ----------------- | ----------------- |
| `physical_tenant_id` | `str` \| `Unset`  | Example: default. |
| `prefix`             | `str` \| Unset) – |                   |

    A prefix of a backup id, followed by a single ‘\*’ as a wildcard,
    matching any backup id
    starting with the given prefix.
    > Example: 17567\*.

- **verbose** (_bool_ _|_ _Unset_)
- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. The cluster’s secondary storage is neither Elasticsearch nor OpenSearch and therefore cannot serve history backups, or a targeted physical tenant’s snapshot repository is absent from the store — configured under a name the store does not have, or not configured at all. Both are deployment faults the caller cannot correct by changing its request; narrow the request with physicalTenantId to work with the tenants whose repository is usable. Unlike the per-physical-tenant backup endpoints, the cluster-admin surface performs no fine-grained authorization, so a missing BACKUP permission is never the reason.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  list[Any]
- **Return type:**
  list[_Any_]

#### Examples

**List history backups across physical tenants:**

```python
def list_history_backups_as_cluster_admin_example() -> None:
    client = CamundaClient()

    # Lists backups across every physical tenant. Pass `physical_tenant_id` to
    # restrict to one tenant. `prefix` filters to backup ids starting with the
    # given value (end with a `*` wildcard, e.g. "17567*").
    backups = client.list_history_backups_as_cluster_admin(prefix="17567*")

    for backup in backups:
        print(f"History backup: {backup}")
```

### list_runtime_backups()

```python
async def list_runtime_backups(*, prefix=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

List runtime backups

> Returns a list of all available runtime backups of the physical tenant, with their
> state and additional info, sorted in descending order of backupId.

**Parameters:**

| Parameter | Type              | Description |
| --------- | ----------------- | ----------- |
| `prefix`  | `str` \| Unset) – |             |

    A prefix of a backup id, followed by a single ‘\*’ as a wildcard,
    matching any backup id
    starting with the given prefix.
    > Example: 17567\*.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  list[Any]
- **Return type:**
  list[_Any_]

#### Examples

**List runtime backups:**

```python
def list_runtime_backups_example() -> None:
    client = CamundaClient()

    # `prefix` is a backup id prefix followed by a single `*` wildcard.
    result = client.list_runtime_backups(prefix="17567*")

    for backup in result:
        print(f"Runtime backup: {backup}")
```

### list_runtime_backups_as_cluster_admin()

```python
async def list_runtime_backups_as_cluster_admin(*, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, prefix=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

List runtime backups across physical tenants

> Lists the runtime backups of every physical tenant of the cluster, or of the one named by
> physicalTenantId, grouped by backup id. Every group reports every targeted tenant, including the
> ones holding nothing for that id, so a backup only some tenants hold aggregates to INCOMPLETE here
> exactly as it does when looked up directly — the state of a listed group can be trusted to say
> whether the cluster can be restored from it. A backup id that only some physical tenants hold is a
> supported outcome rather than a degraded one; tenants that generate their own backup ids never share
> one, so in that mode each backup forms its own group and the other tenants report DOES_NOT_EXIST
> under it.
>
> The request is all-or-nothing: a physical tenant whose backups cannot be read fails the whole
> request rather than silently dropping out of the listing. Narrow the request with physicalTenantId
> to list the backups of the tenants that can still be read.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Use GET
> /v2/backups/runtime to act as a single physical tenant.

**Parameters:**

| Parameter            | Type              | Description       |
| -------------------- | ----------------- | ----------------- |
| `physical_tenant_id` | `str` \| `Unset`  | Example: default. |
| `prefix`             | `str` \| Unset) – |                   |

    A prefix of a backup id, followed by a single ‘\*’ as a wildcard,
    matching any backup id
    starting with the given prefix.
    > Example: 17567\*.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  list[Any]
- **Return type:**
  list[_Any_]

#### Examples

**List runtime backups across physical tenants:**

```python
def list_runtime_backups_as_cluster_admin_example() -> None:
    client = CamundaClient()

    # Lists backups across every physical tenant. Pass `physical_tenant_id` to
    # restrict to one tenant. `prefix` filters to backup ids starting with the
    # given value (end with a `*` wildcard, e.g. "17567*").
    backups = client.list_runtime_backups_as_cluster_admin(prefix="17567*")

    for backup in backups:
        print(f"Runtime backup: {backup}")
```

### list_secrets()

```python
async def list_secrets(*, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

List secrets

> List the camunda.secrets.\* references known for the caller’s physical tenant.
>
> Only references the caller holds SECRET:READ on are returned. This endpoint never
> returns secret values, only the reference names.
>
> The references are read from the secret stores configured for the caller’s physical tenant.
> A store may hold names outside the reference name charset (for example one containing a
> dot); those are omitted, since /secrets/resolve would reject them and no permission can
> be granted on them.
>
> A returned reference is usable verbatim with /secrets/resolve, although a secret that its
> store does not report as ACTIVE may fail to resolve there. In a FEEL expression,
> however, a name that is not a bare identifier has to be backtick-escaped, since FEEL reads
> a bare dash as the minus operator: a listed camunda.secrets.db-password is written
> \`\` =camunda.secrets.\`db-password\` \`\` in a BPMN input mapping.
>
> Pass filter.status to list only the secrets in the matching states, either as a single
> status or with the advanced operators ($in, $neq, …). A store that does not report
> states reports every secret as ACTIVE, so a filter that excludes ACTIVE returns
> nothing from it. The status filter does not widen access: a reference the caller may not read is
> never returned, with or without a filter.

**Parameters:**

| Parameter | Type                           | Description                                                                                                                                 |
| --------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`    | `SecretListRequest` \| `Unset` | Options for listing secrets. The request body is optional: omitting it, or sending an empty object, lists every secret the caller may read. |
| `kwargs`  | `Any`                          |                                                                                                                                             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  SecretListResult
- **Return type:**
  SecretListResult

#### Examples

**List secrets:**

```python
def list_secrets_example() -> None:
    client = CamundaClient()

    # Lists the `camunda.secrets.*` references visible to the caller's physical
    # tenant. Only references the caller holds `SECRET:READ` on are returned, and
    # the response carries reference names only -- never the secret values.
    # The request body is optional; an empty one applies no filters.
    result = client.list_secrets(data=SecretListRequest())

    for reference in result.references:
        print(f"Known secret reference: {reference}")
```

### lookup_user_task()

```python
async def lookup_user_task(user_task_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Look up an active user task

> Returns an active user task together with the variables visible to it, read from the
> engine’s state instead of secondary storage. The task and its variables are read at the
> same point in processing, so they are consistent with each other and with any command the
> engine has already processed, for example the completion of a previous task.
>
> The response includes the task’s lifecycle state. Use it to interpret the returned
> values: while a change to the task is in progress, the task fields and variables are the
> ones from before the change, and state names the pending change. For example, with
> ASSIGNING the returned assignee is still the previous one, because task listeners can
> deny the new assignment; with COMPLETING the variables don’t include the ones sent with
> the completion yet.
>
> Only active tasks can be looked up. The lookup returns 404 when the task doesn’t exist,
> when it was already completed or canceled (use the user task search for those), or when it
> belongs to a tenant the caller isn’t assigned to. It returns 409 when the task’s process
> instance is banned: an instance that hit an unrecoverable error and can only be canceled.
>
> Each lookup is processed by the engine. Use it when a task is opened, not for polling.

**Parameters:**

| Parameter       | Type                               | Description                           |
| --------------- | ---------------------------------- | ------------------------------------- |
| `user_task_key` | `str`                              | System-generated key for a user task. |
| `data`          | `UserTaskLookupRequest` \| `Unset` |                                       |
| `kwargs`        | `Any`                              |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. No active user task with the given key is visible to the caller: the task doesn’t exist, was already completed or canceled, or belongs to a tenant the caller isn’t assigned to.
  - **errors.ConflictError** – If the response status code is 409. The user task can’t be looked up because its process instance is banned: it hit an unrecoverable error and can only be canceled. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  UserTaskLookupResult
- **Return type:**
  UserTaskLookupResult

#### Examples

**Look up an active user task:**

```python
def lookup_user_task_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    result = client.lookup_user_task(
        user_task_key=user_task_key,
        data=UserTaskLookupRequest(fetch_variables=["recommendation", "applicant"]),
    )

    print(f"Task {result.user_task_key} is {result.state}, assignee: {result.assignee}")
```

### migrate_process_instance()

```python
async def migrate_process_instance(process_instance_key, *, data, **kwargs)
```

Migrate process instance

> Migrates a process instance to a new process definition.
>
> This request can contain multiple mapping instructions to define mapping between the active
> process instance’s elements and target process definition elements.
>
> Use this to upgrade a process instance to a new version of a process or to
> a different process definition, e.g. to keep your running instances up-to-date with the
> latest process improvements.

**Parameters:**

| Parameter              | Type                                  | Description                                                                                                   |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `process_instance_key` | `str`                                 | System-generated key for a process instance. Example: 2251799813690746.                                       |
| `data`                 | `ProcessInstanceMigrationInstruction` | The migration instructions describe how to migrate a process instance from one process definition to another. |
| `kwargs`               | `Any`                                 |                                                                                                               |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The process instance is not found.
  - **errors.ConflictError** – If the response status code is 409. The process instance migration failed. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Migrate a process instance:**

```python
def migrate_process_instance_example(
    process_instance_key: ProcessInstanceKey,
    target_process_definition_key: ProcessDefinitionKey,
    source_element_id: ElementId,
    target_element_id: ElementId,
) -> None:
    client = CamundaClient()

    client.migrate_process_instance(
        process_instance_key=process_instance_key,
        data=ProcessInstanceMigrationInstruction(
            target_process_definition_key=target_process_definition_key,
            mapping_instructions=[
                MigrateProcessInstanceMappingInstruction(
                    source_element_id=source_element_id,
                    target_element_id=target_element_id,
                ),
            ],
        ),
    )
```

### migrate_process_instances_batch_operation()

```python
async def migrate_process_instances_batch_operation(*, data, **kwargs)
```

Migrate process instances (batch)

> Migrate multiple process instances.
>
> Only ACTIVE process instances are migrated. The given filter only narrows the batch.
> This is done asynchronously, the progress can be tracked using the batchOperationKey from the
> response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter | Type                                            | Description |
| --------- | ----------------------------------------------- | ----------- |
| `data`    | `ProcessInstanceMigrationBatchOperationRequest` |             |
| `kwargs`  | `Any`                                           |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The process instance batch operation failed, for example because the filter requests a top-level state other than ACTIVE through $eq or $in. States inside $or branches are not validated. More details are provided in the response body.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Migrate process instances in batch:**

```python
def migrate_process_instances_batch_operation_example(target_process_definition_key: ProcessDefinitionKey, source_element_id: ElementId, target_element_id: ElementId) -> None:
    client = CamundaClient()

    result = client.migrate_process_instances_batch_operation(
        data=ProcessInstanceMigrationBatchOperationRequest(
            filter_=ProcessInstanceCancellationBatchOperationRequestFilter(),
            migration_plan=ProcessInstanceMigrationBatchOperationRequestMigrationPlan(
                target_process_definition_key=target_process_definition_key,
                mapping_instructions=[
                    MigrateProcessInstanceMappingInstruction(
                        source_element_id=source_element_id,
                        target_element_id=target_element_id,
                    ),
                ],
            ),
        ),
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### modify_process_instance()

```python
async def modify_process_instance(process_instance_key, *, data, **kwargs)
```

Modify process instance

> Modifies a running process instance.
>
> This request can contain multiple instructions to activate an element of the process or
> to terminate an active instance of an element.
>
> Use this to repair a process instance that is stuck on an element or took an unintended path.
> For example, because an external system is not available or doesn’t respond as expected.

**Parameters:**

| Parameter              | Type                                     | Description                                                             |
| ---------------------- | ---------------------------------------- | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                                    | System-generated key for a process instance. Example: 2251799813690746. |
| `data`                 | `ProcessInstanceModificationInstruction` |                                                                         |
| `kwargs`               | `Any`                                    |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The process instance is not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Modify a process instance:**

```python
def modify_process_instance_example(process_instance_key: ProcessInstanceKey) -> None:
    client = CamundaClient()

    client.modify_process_instance(
        process_instance_key=process_instance_key,
        data=ProcessInstanceModificationInstruction(),
    )
```

### modify_process_instances_batch_operation()

```python
async def modify_process_instances_batch_operation(*, data, **kwargs)
```

Modify process instances (batch)

> Modify multiple process instances.
>
> Only ACTIVE process instances are modified. The given filter only narrows the batch.
> In contrast to single modification operation, it is not possible to add variable instructions or
> modify by element key.
> It is only possible to use the element id of the source and target.
> This is done asynchronously, the progress can be tracked using the batchOperationKey from the
> response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter | Type                                               | Description                                                                                                                                           |
| --------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`    | `ProcessInstanceModificationBatchOperationRequest` | The process instance filter to define on which process instances tokens should be moved, and new element instances should be activated or terminated. |
| `kwargs`  | `Any`                                              |                                                                                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The process instance batch operation failed, for example because the filter requests a top-level state other than ACTIVE through $eq or $in. States inside $or branches are not validated. More details are provided in the response body.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Modify process instances in batch:**

```python
def modify_process_instances_batch_operation_example(source_element_id: ElementId, target_element_id: ElementId) -> None:
    client = CamundaClient()

    result = client.modify_process_instances_batch_operation(
        data=ProcessInstanceModificationBatchOperationRequest(
            filter_=ProcessInstanceCancellationBatchOperationRequestFilter(),
            move_instructions=[
                ProcessInstanceModificationMoveBatchOperationInstruction(
                    source_element_id=source_element_id,
                    target_element_id=target_element_id,
                ),
            ],
        ),
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### pause_cluster_exporting()

```python
async def pause_cluster_exporting(*, soft=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Pause exporting across the whole cluster

> Pauses exporting on every physical tenant of the cluster in one call. With soft=true, every
> physical tenant is soft-paused instead.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here.

**Parameters:**

| Parameter | Type              | Description |
| --------- | ----------------- | ----------- |
| `soft`    | `bool` \| `Unset` |             |
| `kwargs`  | `Any`             |             |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Pause exporting across the whole cluster:**

```python
def pause_cluster_exporting_example() -> None:
    client = CamundaClient()

    # Pauses exporting on every physical tenant in one call.
    # With `soft=True` the position is not committed, so the log is not compacted,
    # which is the right mode for taking a consistent backup without stopping
    # real processing work.
    client.pause_cluster_exporting(soft=True)
```

### pause_exporting()

```python
async def pause_exporting(*, soft=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Pause exporting

> Pauses exporting on all partitions of the physical tenant. While paused, exported records
> are not committed, so the log is not compacted for the affected partitions.
>
> With soft=true, exporting continues to run but its position is not committed, so the
> state after resuming is identical to a hard pause; use this variant when exporting must
> keep progressing (e.g. to avoid falling behind) while still preventing log compaction,
> such as during a backup.

**Parameters:**

| Parameter | Type              | Description |
| --------- | ----------------- | ----------- |
| `soft`    | `bool` \| `Unset` |             |
| `kwargs`  | `Any`             |             |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Pause exporting:**

```python
def pause_exporting_example() -> None:
    client = CamundaClient()

    # With `soft=True` exporting keeps running but its position is not committed,
    # so the log is still not compacted. Use it when exporting must keep
    # progressing -- for example while a backup is taken.
    client.pause_exporting(soft=True)
```

### pin_clock()

```python
async def pin_clock(*, data, **kwargs)
```

Pin internal clock (alpha)

> Set a precise, static time for the Zeebe engine’s internal clock.
>
> When the clock is pinned, it remains at the specified time and does not advance.
> To change the time, the clock must be pinned again with a new timestamp.
> To move the clock without stopping it, use POST /v2/clock/add instead.
> Use GET /v2/clock to read the current time of the clock.
>
> This endpoint is an alpha feature and may be subject to change
> in future releases.

**Parameters:**

| Parameter | Type              | Description |
| --------- | ----------------- | ----------- |
| `data`    | `ClockPinRequest` |             |
| `kwargs`  | `Any`             |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Pin the cluster clock:**

```python
def pin_clock_example() -> None:
    client = CamundaClient()

    client.pin_clock(
        data=ClockPinRequest(
            timestamp=1700000000000,
        ),
    )
```

### publish_message()

```python
async def publish_message(*, data, **kwargs)
```

Publish message

> Publishes a single message.
>
> Messages are published to specific partitions computed from their correlation keys.
> Messages can be buffered.
> The endpoint does not wait for a correlation result.
> Use the message correlation endpoint for such use cases.

**Parameters:**

| Parameter | Type                        | Description |
| --------- | --------------------------- | ----------- |
| `data`    | `MessagePublicationRequest` |             |
| `kwargs`  | `Any`                       |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  MessagePublicationResult
- **Return type:**
  MessagePublicationResult

#### Examples

**Publish a message:**

```python
def publish_message_example() -> None:
    client = CamundaClient()

    result = client.publish_message(
        data=MessagePublicationRequest(
            name="order-created",
            correlation_key="order-12345",
            time_to_live=60000,
        )
    )

    print(f"Message key: {result.message_key}")
```

### _property_ random _: RandomSource_

the injected source when supplied, else the live one.

- **Type:**
  Randomness behind SDK jitter

### reset_clock()

```python
async def reset_clock(**kwargs)
```

Reset internal clock (alpha)

> Resets the Zeebe engine’s internal clock to the current system time, enabling it to tick in real-
> time.
> This operation is useful for returning the clock to
> normal behavior after it has been pinned to a specific time or moved with
> POST /v2/clock/add.
> Use GET /v2/clock to read the current time of the clock.
>
> This endpoint is an alpha feature and may be subject to change
> in future releases.

- **Raises:**
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  None

#### Examples

**Reset the cluster clock:**

```python
def reset_clock_example() -> None:
    client = CamundaClient()

    client.reset_clock()
```

### resolve_incident()

```python
async def resolve_incident(incident_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Resolve incident

> Marks the incident as resolved; most likely a call to Update job will be necessary
> to reset the job’s retries, followed by this call.

**Parameters:**

| Parameter      | Type                                   | Description                                                     |
| -------------- | -------------------------------------- | --------------------------------------------------------------- |
| `incident_key` | `str`                                  | System-generated key for a incident. Example: 2251799813689432. |
| `data`         | `IncidentResolutionRequest` \| `Unset` |                                                                 |
| `kwargs`       | `Any`                                  |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The incident with the incidentKey is not found.
  - **errors.ConflictError** – If the response status code is 409. The incident cannot be resolved due to an invalid state. For example, the associated job may have no retries left.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Resolve an incident:**

```python
def resolve_incident_example(incident_key: IncidentKey) -> None:
    client = CamundaClient()

    client.resolve_incident(incident_key=incident_key)
```

### resolve_incidents_batch_operation()

```python
async def resolve_incidents_batch_operation(*, data, **kwargs)
```

Resolve related incidents (batch)

> Resolves multiple instances of process instances.
>
> Only incidents of ACTIVE process instances are resolved. The given filter only narrows the batch.
> This is done asynchronously, the progress can be tracked using the batchOperationKey from the
> response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter | Type                                                     | Description                                                                                            |
| --------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `data`    | `ProcessInstanceIncidentResolutionBatchOperationRequest` | The process instance filter that defines which process instances should have their incidents resolved. |
| `kwargs`  | `Any`                                                    |                                                                                                        |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The process instance batch operation failed, for example because the filter requests a top-level state other than ACTIVE through $eq or $in. States inside $or branches are not validated. More details are provided in the response body.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Resolve incidents in batch:**

```python
def resolve_incidents_batch_operation_example() -> None:
    client = CamundaClient()

    result = client.resolve_incidents_batch_operation(
        data=ProcessInstanceIncidentResolutionBatchOperationRequest(
            filter_=ProcessInstanceCancellationBatchOperationRequestFilter(),
        ),
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### resolve_process_instance_incidents()

```python
async def resolve_process_instance_incidents(process_instance_key, **kwargs)
```

Resolve related incidents

> Creates a batch operation to resolve multiple incidents of a process instance.

**Parameters:**

| Parameter              | Type  | Description                                                             |
| ---------------------- | ----- | ----------------------------------------------------------------------- |
| `process_instance_key` | `str` | System-generated key for a process instance. Example: 2251799813690746. |
| `kwargs`               | `Any` |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The process instance is not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Resolve process instance incidents:**

```python
def resolve_process_instance_incidents_example(
    process_instance_key: ProcessInstanceKey,
) -> None:
    client = CamundaClient()

    result = client.resolve_process_instance_incidents(
        process_instance_key=process_instance_key,
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### resolve_secrets()

```python
async def resolve_secrets(*, data, **kwargs)
```

Resolve secrets

> Resolve a deduplicated batch of camunda.secrets.\* references for the caller’s
> physical tenant in a single round-trip.
>
> Each reference is authorized and resolved independently. For valid requests, the endpoint
> always responds with HTTP 200: successfully resolved references are returned in resolved,
> while references that could not be resolved (for example not found, malformed or over-long,
> or the caller lacks SECRET:REVEAL on that reference) are returned in errors. A failure of
> one reference never fails the others. Only structurally invalid requests are rejected with
> HTTP 400: a missing or non-array references field, more than 20 references, or a null entry.
>
> References are resolved against the secret stores configured for the caller’s physical
> tenant, served from the gateway’s secret cache when the value is already cached and read
> from the store otherwise.

**Parameters:**

| Parameter | Type                   | Description |
| --------- | ---------------------- | ----------- |
| `data`    | `SecretResolveRequest` |             |
| `kwargs`  | `Any`                  |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  SecretResolveResult
- **Return type:**
  SecretResolveResult

#### Examples

**Resolve secrets:**

```python
def resolve_secrets_example() -> None:
    client = CamundaClient()

    # Hands the resolved secret to whatever needs it (an HTTP client, a DB
    # driver, ...) without logging it.
    def use_secret(value: str) -> None: ...

    result = client.resolve_secrets(
        data=SecretResolveRequest(
            references=[
                "camunda.secrets.my_api_token",
                "camunda.secrets.db_password",
            ],
        )
    )

    # Successfully resolved references are returned in `resolved`; references that
    # could not be resolved are returned in `errors`, each with a typed error code.
    # Never log a resolved value -- it holds secret material. Pass it straight to
    # the consumer that needs it instead.
    for resolved in result.resolved:
        print(f"Resolved {resolved.reference} (value redacted)")
        use_secret(resolved.value)

    for error in result.errors:
        print(f"Failed to resolve {error.reference}: {error.code.value} - {error.message}")
```

### restore()

```python
async def restore(*, data, dry_run=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Restore from a backup

> Restores the cluster from a backup. The restore is described either by a single backup ID or by a
> time range (from/to) that selects the backups to restore. This endpoint is only accessible while
> the cluster is in recovery mode; requests are rejected otherwise. The request is validated and
> acknowledged, but the restore itself is performed asynchronously.

**Parameters:**

| Parameter | Type              | Description                                                                                                                                                     |
| --------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dry_run` | `bool` \| `Unset` |                                                                                                                                                                 |
| `data`    | `RestoreRequest`  | Describes a restore request. Provide either a list of backup IDs or a time range (from/to) that selects the backups to restore; the two are mutually exclusive. |
| `kwargs`  | `Any`             |                                                                                                                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. A requested backup has no completed backup on at least one partition, or the physical tenant does not exist. More details are provided in the response body.
  - **errors.ConflictError** – If the response status code is 409. The cluster is not in recovery mode, so the restore cannot be accepted.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterRestoreResponse
- **Return type:**
  ClusterRestoreResponse

#### Examples

**Restore from a backup:**

```python
def restore_example() -> None:
    client = CamundaClient()

    # The cluster must be in recovery mode before a restore is accepted. Provide
    # either a list of backup IDs (one per partition) or a time range (from/to)
    # that selects the backups to restore, but not both.
    result = client.restore(
        data=RestoreRequest(backup_ids=[100, 101]),
    )

    print(f"Cluster change {result.change_id}:")
    for group in result.planned_changes:
        print(f"  {group.physical_tenant_id or 'cluster-wide'}:")
        for operation in group.operations:
            mode = getattr(operation, "mode", None)
            suffix = f" -> {mode}" if mode else ""
            print(f"    {operation.operation}{suffix}")
```

### restore_as_cluster_admin()

```python
async def restore_as_cluster_admin(*, data, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, dry_run=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Restore one or every physical tenant from a backup

> Restores physical tenants from backups. The restore is described either by a list of backup IDs or
> by a time range (from/to) that selects the backups to restore. Restores are only accepted while
> the targeted physical tenants are in recovery mode; requests are rejected otherwise. The request is
> validated and acknowledged, but the restore itself is performed asynchronously.
>
> If the physicalTenantId parameter is provided, only that physical tenant is restored and
> overrides must be omitted.
>
> If it is not provided, every physical tenant of the cluster is restored: those named in overrides
> with their own backup selection, all others with the selection at the top level of the request body.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here.

**Parameters:**

| Parameter            | Type                    | Description                                                                                                                                                                      |
| -------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `physical_tenant_id` | `str` \| `Unset`        | Example: default.                                                                                                                                                                |
| `dry_run`            | `bool` \| `Unset`       |                                                                                                                                                                                  |
| `data`               | `ClusterRestoreRequest` | Describes a restore request issued by a cluster admin. The backup selection at the top level applies to every targeted physical tenant, except for the ones listed in overrides. |
| `kwargs`             | `Any`                   |                                                                                                                                                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId, or a physical tenant named in overrides, does not exist in this cluster.
  - **errors.ConflictError** – If the response status code is 409. A targeted physical tenant is not in recovery mode, so the restore cannot be accepted.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterRestoreResponse
- **Return type:**
  ClusterRestoreResponse

#### Examples

**Restore physical tenants from backup as cluster admin:**

```python
def restore_as_cluster_admin_example() -> None:
    client = CamundaClient()

    # The targeted physical tenants must be in recovery mode before a restore is
    # accepted. Provide either backup_ids (one per partition) or a time range
    # (from_/to), but not both.
    #
    # Omit physical_tenant_id to restore every physical tenant. Supply it to
    # scope the restore to a single tenant (overrides must then be omitted).
    result = client.restore_as_cluster_admin(
        data=ClusterRestoreRequest(
            backup_ids=[100, 101],
        ),
        dry_run=True,
    )

    print(f"Cluster change {result.change_id}:")
    for group in result.planned_changes:
        print(f"  {group.physical_tenant_id or 'cluster-wide'}:")
        for operation in group.operations:
            mode = getattr(operation, "mode", None)
            suffix = f" -> {mode}" if mode else ""
            print(f"    {operation.operation}{suffix}")
```

### resume_batch_operation()

```python
async def resume_batch_operation(batch_operation_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Resume Batch operation

> Resumes a suspended batch operation.
>
> This is done asynchronously, the progress can be tracked using the batch operation status endpoint
> (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter             | Type             | Description                                                             |
| --------------------- | ---------------- | ----------------------------------------------------------------------- |
| `batch_operation_key` | `str`            | System-generated key for an batch operation. Example: 2251799813684321. |
| `data`                | `Any` \| `Unset` |                                                                         |
| `kwargs`              | `Any`            |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The batch operation was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Resume a batch operation:**

```python
def resume_batch_operation_example(batch_operation_key: BatchOperationKey) -> None:
    client = CamundaClient()

    client.resume_batch_operation(
        batch_operation_key=batch_operation_key,
    )
```

### resume_cluster_exporting()

```python
async def resume_cluster_exporting(**kwargs)
```

Resume exporting across the whole cluster

> Resumes exporting on every physical tenant of the cluster in one call, after a pause or soft pause.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  None

#### Examples

**Resume exporting across the whole cluster:**

```python
def resume_cluster_exporting_example() -> None:
    client = CamundaClient()

    # Resumes exporting on every physical tenant after a pause or soft pause.
    client.resume_cluster_exporting()
```

### resume_exporting()

```python
async def resume_exporting(**kwargs)
```

Resume exporting

> Resumes exporting on all partitions of the physical tenant after a pause or soft pause.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  None

#### Examples

**Resume exporting:**

```python
def resume_exporting_example() -> None:
    client = CamundaClient()

    client.resume_exporting()
```

### resume_process_definitions()

```python
async def resume_process_definitions(*, data, **kwargs)
```

Resume process definitions

> Resumes suspended process definitions so that process instances can be created from them again.
>
> The definition is selected either by processDefinitionKey, which identifies exactly one
> version, or by processDefinitionId with an optional processDefinitionVersion and
> tenantId. Without a version, all versions of the process definition ID are resumed.
> Set includeProcessInstances to also resume the suspended process instances of the affected
> versions; the instances are changed by a batch operation, returned as batchOperationKey.

**Parameters:**

| Parameter | Type                                                                    | Description                                                                 |
| --------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `data`    | `ProcessDefinitionResumptionByID` \| `ProcessDefinitionResumptionByKey` | Instruction to resume process definitions, selected either by key or by ID. |
| `kwargs`  | `Any`                                                                   |                                                                             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. No process definition matches the request.
  - **errors.ConflictError** – If the response status code is 409. The request conflicts with the current state of the process definition, likely because the process definition is in a state that cannot be resumed. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessDefinitionResumptionResult
- **Return type:**
  ProcessDefinitionResumptionResult

#### Examples

**Resume process definitions:**

```python
def resume_process_definitions_example(
    process_definition_key: ProcessDefinitionKey,
) -> None:
    client = CamundaClient()

    result = client.resume_process_definitions(
        data=ProcessDefinitionResumptionByKey(
            process_definition_key=process_definition_key,
        ),
    )

    for pd in result.process_definitions:
        print(f"Version {pd.process_definition_version}: {pd.outcome}")
```

### resume_process_instance()

```python
async def resume_process_instance(process_instance_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Resume process instance

> Resumes a suspended process instance, returning it to the ACTIVE state and continuing processing.
>
> Only process instances in the SUSPENDED state can be resumed.
> A child process instance can be resumed independently of its parent or root process
> instance; resumption does not cascade to or from related instances.

**Parameters:**

| Parameter              | Type                                                | Description                                                             |
| ---------------------- | --------------------------------------------------- | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                                               | System-generated key for a process instance. Example: 2251799813690746. |
| `data`                 | `None` \| `ResumeProcessInstanceRequest` \| `Unset` |                                                                         |
| `kwargs`               | `Any`                                               |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The process instance is not found.
  - **errors.ConflictError** – If the response status code is 409. The process instance is not in the SUSPENDED state and cannot be resumed. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Resume a process instance:**

```python
def resume_process_instance_example(process_instance_key: ProcessInstanceKey) -> None:
    client = CamundaClient()

    client.resume_process_instance(
        process_instance_key=process_instance_key,
    )
```

### resume_process_instances_batch_operation()

```python
async def resume_process_instances_batch_operation(*, data, **kwargs)
```

Resume process instances (batch)

> Resumes multiple suspended process instances.
>
> Only SUSPENDED process instances are resumed. The given filter only narrows the batch.
> Other state operators ($neq, $notIn, $exists, $like) are applied as given and are
> not validated. Resumption does not cascade, so child instances are resumed independently of their
> parent
> or root instance.
> This is done asynchronously, the progress can be tracked using the batchOperationKey from the
> response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter | Type                                             | Description                                                                         |
| --------- | ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `data`    | `ProcessInstanceResumptionBatchOperationRequest` | The process instance filter that defines which process instances should be resumed. |
| `kwargs`  | `Any`                                            |                                                                                     |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The process instance batch operation failed, for example because the filter requests a top-level state other than SUSPENDED through $eq or $in. States inside $or branches are not validated. More details are provided in the response body.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Resume process instances in batch:**

```python
def resume_process_instances_batch_operation_example() -> None:
    client = CamundaClient()

    result = client.resume_process_instances_batch_operation(
        data=ProcessInstanceResumptionBatchOperationRequest(
            filter_=ProcessInstanceCancellationBatchOperationRequestFilter(),
        ),
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### run_workers()

```python
async def run_workers()
```

### search_agent_definitions()

```python
async def search_agent_definitions(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search agent definitions

> Search for agent definitions based on given criteria.

**Parameters:**

| Parameter     | Type                                    | Description                      |
| ------------- | --------------------------------------- | -------------------------------- |
| `data`        | `AgentDefinitionSearchQuery` \| `Unset` | Agent definition search request. |
| `consistency` | `ConsistencyOptions` \| `None`          |                                  |
| `kwargs`      | `Any`                                   |                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AgentDefinitionSearchQueryResult
- **Return type:**
  AgentDefinitionSearchQueryResult

#### Examples

**Search agent definitions:**

```python
def search_agent_definitions_example() -> None:
    client = CamundaClient()

    result = client.search_agent_definitions(data=AgentDefinitionSearchQuery())

    for agent_definition in result.items:
        print(f"Agent definition key: {agent_definition.agent_definition_key}")
```

### search_agent_instance_history()

```python
async def search_agent_instance_history(agent_instance_key, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search agent instance history

> Searches the conversation history of an agent instance. Committed items
> are returned by default.

**Parameters:**

| Parameter            | Type                                         | Description                                                            |
| -------------------- | -------------------------------------------- | ---------------------------------------------------------------------- |
| `agent_instance_key` | `str`                                        | System-generated key for an agent instance. Example: 4503599627370496. |
| `data`               | `AgentInstanceHistorySearchQuery` \| `Unset` | Agent instance history search request.                                 |
| `consistency`        | `ConsistencyOptions` \| `None`               |                                                                        |
| `kwargs`             | `Any`                                        |                                                                        |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The agent instance with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AgentInstanceHistorySearchQueryResult
- **Return type:**
  AgentInstanceHistorySearchQueryResult

#### Examples

**Search agent instance history:**

```python
def search_agent_instance_history_example(agent_instance_key: AgentInstanceKey) -> None:
    client = CamundaClient()

    result = client.search_agent_instance_history(
        agent_instance_key=agent_instance_key,
        data=AgentInstanceHistorySearchQuery(),
    )

    print(f"Found {len(result.items)} history items")
```

### search_agent_instances()

```python
async def search_agent_instances(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search agent instances

> Search for agent instances based on given criteria.

**Parameters:**

| Parameter     | Type                                  | Description                    |
| ------------- | ------------------------------------- | ------------------------------ |
| `data`        | `AgentInstanceSearchQuery` \| `Unset` | Agent instance search request. |
| `consistency` | `ConsistencyOptions` \| `None`        |                                |
| `kwargs`      | `Any`                                 |                                |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AgentInstanceSearchQueryResult
- **Return type:**
  AgentInstanceSearchQueryResult

#### Examples

**Search agent instances:**

```python
def search_agent_instances_example() -> None:
    client = CamundaClient()

    result = client.search_agent_instances(data=AgentInstanceSearchQuery())

    if not isinstance(result.items, Unset):
        for agent_instance in result.items:
            print(f"Agent instance key: {agent_instance.agent_instance_key}")
```

### search_audit_logs()

```python
async def search_audit_logs(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search audit logs

> Search for audit logs based on given criteria.

**Parameters:**

| Parameter     | Type                                    | Description               |
| ------------- | --------------------------------------- | ------------------------- |
| `data`        | `AuditLogSearchQueryRequest` \| `Unset` | Audit log search request. |
| `consistency` | `ConsistencyOptions` \| `None`          |                           |
| `kwargs`      | `Any`                                   |                           |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AuditLogSearchQueryResult
- **Return type:**
  AuditLogSearchQueryResult

#### Examples

**Search audit logs:**

```python
def search_audit_logs_example() -> None:
    client = CamundaClient()

    result = client.search_audit_logs(
        data=AuditLogSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for log in result.items:
            print(f"Audit log: {log.audit_log_key}")
```

### search_authorizations()

```python
async def search_authorizations(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search authorizations

> Search for authorizations based on given criteria.

**Parameters:**

| Parameter     | Type                                  | Description |
| ------------- | ------------------------------------- | ----------- |
| `data`        | `AuthorizationSearchQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`        |             |
| `kwargs`      | `Any`                                 |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AuthorizationSearchResult
- **Return type:**
  AuthorizationSearchResult

#### Examples

**Search authorizations:**

```python
def search_authorizations_example() -> None:
    client = CamundaClient()

    result = client.search_authorizations(
        data=AuthorizationSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for auth in result.items:
            print(f"Authorization: {auth.authorization_key}")
```

### search_batch_operation_items()

```python
async def search_batch_operation_items(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search batch operation items

> Search for batch operation items based on given criteria.

**Parameters:**

| Parameter     | Type                                       | Description                          |
| ------------- | ------------------------------------------ | ------------------------------------ |
| `data`        | `BatchOperationItemSearchQuery` \| `Unset` | Batch operation item search request. |
| `consistency` | `ConsistencyOptions` \| `None`             |                                      |
| `kwargs`      | `Any`                                      |                                      |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationItemSearchQueryResult
- **Return type:**
  BatchOperationItemSearchQueryResult

#### Examples

**Search batch operation items:**

```python
def search_batch_operation_items_example(batch_operation_key: BatchOperationKey) -> None:
    client = CamundaClient()

    result = client.search_batch_operation_items(
        batch_operation_key=batch_operation_key,
        data=BatchOperationItemSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for item in result.items:
            print(f"Item: {item.item_key}")
```

### search_batch_operations()

```python
async def search_batch_operations(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search batch operations

> Search for batch operations based on given criteria.

**Parameters:**

| Parameter     | Type                                   | Description                     |
| ------------- | -------------------------------------- | ------------------------------- |
| `data`        | `BatchOperationSearchQuery` \| `Unset` | Batch operation search request. |
| `consistency` | `ConsistencyOptions` \| `None`         |                                 |
| `kwargs`      | `Any`                                  |                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationSearchQueryResult
- **Return type:**
  BatchOperationSearchQueryResult

#### Examples

**Search batch operations:**

```python
def search_batch_operations_example() -> None:
    client = CamundaClient()

    result = client.search_batch_operations(
        data=BatchOperationSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for op in result.items:
            print(f"Batch operation: {op.batch_operation_key}")
```

### search_cases()

```python
async def search_cases(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search cases

> Search for cases based on given criteria. Each case is returned with its stages.

**Parameters:**

| Parameter     | Type                           | Description          |
| ------------- | ------------------------------ | -------------------- |
| `data`        | `CaseSearchQuery` \| `Unset`   | Case search request. |
| `consistency` | `ConsistencyOptions` \| `None` |                      |
| `kwargs`      | `Any`                          |                      |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  CaseSearchQueryResult
- **Return type:**
  CaseSearchQueryResult

#### Examples

**Search cases:**

```python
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
```

### search_clients_for_group()

```python
async def search_clients_for_group(group_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search group clients

> Search clients assigned to a group.

**Parameters:**

| Parameter     | Type                                       | Description                                             |
| ------------- | ------------------------------------------ | ------------------------------------------------------- |
| `group_id`    | `str`                                      | The unique identifier of a group. Example: engineering. |
| `data`        | `GroupClientSearchQueryRequest` \| `Unset` |                                                         |
| `consistency` | `ConsistencyOptions` \| `None`             |                                                         |
| `kwargs`      | `Any`                                      |                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GroupClientSearchResult
- **Return type:**
  GroupClientSearchResult

#### Examples

**Search clients in a group:**

```python
def search_clients_for_group_example(group_id: GroupId) -> None:
    client = CamundaClient()

    result = client.search_clients_for_group(
        group_id=group_id,
    )

    if not isinstance(result.items, Unset):
        for c in result.items:
            print(f"Client: {c.client_id}")
```

### search_clients_for_role()

```python
async def search_clients_for_role(role_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search role clients

> Search clients with assigned role.

**Parameters:**

| Parameter     | Type                                      | Description                                      |
| ------------- | ----------------------------------------- | ------------------------------------------------ |
| `role_id`     | `str`                                     | The unique identifier of a role. Example: admin. |
| `data`        | `RoleClientSearchQueryRequest` \| `Unset` |                                                  |
| `consistency` | `ConsistencyOptions` \| `None`            |                                                  |
| `kwargs`      | `Any`                                     |                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RoleClientSearchResult
- **Return type:**
  RoleClientSearchResult

#### Examples

**Search clients for a role:**

```python
def search_clients_for_role_example(role_id: RoleId) -> None:
    client = CamundaClient()

    result = client.search_clients_for_role(
        role_id=role_id,
    )

    if not isinstance(result.items, Unset):
        for c in result.items:
            print(f"Client: {c.client_id}")
```

### search_clients_for_tenant()

```python
async def search_clients_for_tenant(tenant_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search clients for tenant

> Retrieves a filtered and sorted list of clients for a specified tenant.

**Parameters:**

| Parameter     | Type                                        | Description                                                     |
| ------------- | ------------------------------------------- | --------------------------------------------------------------- |
| `tenant_id`   | `str`                                       | The unique identifier of the tenant. Example: customer-service. |
| `data`        | `TenantClientSearchQueryRequest` \| `Unset` |                                                                 |
| `consistency` | `ConsistencyOptions` \| `None`              |                                                                 |
| `kwargs`      | `Any`                                       |                                                                 |

- **Raises:**
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TenantClientSearchResult
- **Return type:**
  TenantClientSearchResult

#### Examples

**Search clients for a tenant:**

```python
def search_clients_for_tenant_example(tenant_id: TenantId) -> None:
    client = CamundaClient()

    result = client.search_clients_for_tenant(
        tenant_id=tenant_id,
    )

    if not isinstance(result.items, Unset):
        for c in result.items:
            print(f"Client: {c.client_id}")
```

### search_cluster_variables()

```python
async def search_cluster_variables(*, data=<camunda_orchestration_sdk.types.Unset object>, truncate_values=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search for cluster variables based on given criteria. By default, long variable values in the
response are truncated.

**Parameters:**

| Parameter         | Type                                           | Description                            |
| ----------------- | ---------------------------------------------- | -------------------------------------- |
| `truncate_values` | `bool` \| `Unset`                              |                                        |
| `data`            | `ClusterVariableSearchQueryRequest` \| `Unset` | Cluster variable search query request. |
| `consistency`     | `ConsistencyOptions` \| `None`                 |                                        |
| `kwargs`          | `Any`                                          |                                        |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterVariableSearchQueryResult
- **Return type:**
  ClusterVariableSearchQueryResult

#### Examples

**Search cluster variables:**

```python
def search_cluster_variables_example() -> None:
    client = CamundaClient()

    result = client.search_cluster_variables(
        data=ClusterVariableSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for var in result.items:
            print(f"Variable: {var.name}")
```

### search_correlated_message_subscriptions()

```python
async def search_correlated_message_subscriptions(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search correlated message subscriptions

> Search correlated message subscriptions based on given criteria.

**Parameters:**

| Parameter     | Type                                                  | Description |
| ------------- | ----------------------------------------------------- | ----------- |
| `data`        | `CorrelatedMessageSubscriptionSearchQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`                        |             |
| `kwargs`      | `Any`                                                 |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  CorrelatedMessageSubscriptionSearchQueryResult
- **Return type:**
  CorrelatedMessageSubscriptionSearchQueryResult

#### Examples

**Search correlated message subscriptions:**

```python
def search_correlated_message_subscriptions_example() -> None:
    client = CamundaClient()

    result = client.search_correlated_message_subscriptions(
        data=CorrelatedMessageSubscriptionSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for sub in result.items:
            print(f"Correlated subscription: {sub.message_name}")
```

### search_decision_definitions()

```python
async def search_decision_definitions(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search decision definitions

> Search for decision definitions based on given criteria.

**Parameters:**

| Parameter     | Type                                       | Description |
| ------------- | ------------------------------------------ | ----------- |
| `data`        | `DecisionDefinitionSearchQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`             |             |
| `kwargs`      | `Any`                                      |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DecisionDefinitionSearchQueryResult
- **Return type:**
  DecisionDefinitionSearchQueryResult

#### Examples

**Search decision definitions:**

```python
def search_decision_definitions_example() -> None:
    client = CamundaClient()

    result = client.search_decision_definitions(
        data=DecisionDefinitionSearchQuery()
    )

    if not isinstance(result.items, Unset):
        for definition in result.items:
            print(f"Decision: {definition.decision_definition_id}")
```

### search_decision_instances()

```python
async def search_decision_instances(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search decision instances

> Search for decision instances based on given criteria.

**Parameters:**

| Parameter     | Type                                     | Description |
| ------------- | ---------------------------------------- | ----------- |
| `data`        | `DecisionInstanceSearchQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`           |             |
| `kwargs`      | `Any`                                    |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DecisionInstanceSearchQueryResult
- **Return type:**
  DecisionInstanceSearchQueryResult

#### Examples

**Search decision instances:**

```python
def search_decision_instances_example() -> None:
    client = CamundaClient()

    result = client.search_decision_instances(
        data=DecisionInstanceSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for di in result.items:
            print(f"Decision instance: {di.decision_definition_id}")
```

### search_decision_requirements()

```python
async def search_decision_requirements(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search decision requirements

> Search for decision requirements based on given criteria.

**Parameters:**

| Parameter     | Type                                         | Description |
| ------------- | -------------------------------------------- | ----------- |
| `data`        | `DecisionRequirementsSearchQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`               |             |
| `kwargs`      | `Any`                                        |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  DecisionRequirementsSearchQueryResult
- **Return type:**
  DecisionRequirementsSearchQueryResult

#### Examples

**Search decision requirements:**

```python
def search_decision_requirements_example() -> None:
    client = CamundaClient()

    result = client.search_decision_requirements(
        data=DecisionRequirementsSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for drd in result.items:
            print(f"DRD: {drd.decision_requirements_name}")
```

### search_element_instance_incidents()

```python
async def search_element_instance_incidents(element_instance_key, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search for incidents of a specific element instance

> Search for incidents caused by the specified element instance, including incidents of any child
> instances created from this element instance.
>
> Although the elementInstanceKey is provided as a path parameter to indicate the root element
> instance,
> you may also include an elementInstanceKey within the filter object to narrow results to specific
> child element instances. This is useful, for example, if you want to isolate incidents associated
> with
> nested or subordinate elements within the given element instance while excluding incidents directly
> tied
> to the root element itself.

**Parameters:**

| Parameter              | Type                             | Description                                                             |
| ---------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| `element_instance_key` | `str`                            | System-generated key for a element instance. Example: 2251799813686789. |
| `data`                 | `IncidentSearchQuery` \| `Unset` |                                                                         |
| `consistency`          | `ConsistencyOptions` \| `None`   |                                                                         |
| `kwargs`               | `Any`                            |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The element instance with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  IncidentSearchQueryResult
- **Return type:**
  IncidentSearchQueryResult

#### Examples

**Search element instance incidents:**

```python
def search_element_instance_incidents_example(
    element_instance_key: ElementInstanceKey,
) -> None:
    client = CamundaClient()

    result = client.search_element_instance_incidents(
        element_instance_key=element_instance_key,
        data=IncidentSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for incident in result.items:
            print(f"Incident: {incident.incident_key}")
```

### search_element_instance_wait_states()

```python
async def search_element_instance_wait_states(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search element instance wait states

> Returns the wait states for element instances matching the given filter.

**Parameters:**

| Parameter     | Type                                       | Description                          |
| ------------- | ------------------------------------------ | ------------------------------------ |
| `data`        | `ElementInstanceWaitStateQuery` \| `Unset` | Element instance inspection request. |
| `consistency` | `ConsistencyOptions` \| `None`             |                                      |
| `kwargs`      | `Any`                                      |                                      |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ElementInstanceWaitStateQueryResult
- **Return type:**
  ElementInstanceWaitStateQueryResult

#### Examples

**Search element instance wait states:**

```python
def search_element_instance_wait_states_example() -> None:
    client = CamundaClient()

    result = client.search_element_instance_wait_states(
        data=ElementInstanceWaitStateQuery(),
    )

    for wait_state in result.items:
        details = wait_state.details
        if isinstance(details, JobWaitStateDetails):
            info = f"waiting on job '{details.job_type}'"
        elif isinstance(details, MessageWaitStateDetails):
            info = f"waiting for message '{details.message_name}'"
        else:
            info = f"waiting ({details.wait_state_type})"
        print(
            f"Element {wait_state.element_id} "
            f"(instance {wait_state.element_instance_key}) {info}"
        )
```

### search_element_instances()

```python
async def search_element_instances(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search element instances

> Search for element instances based on given criteria.

**Parameters:**

| Parameter     | Type                                    | Description                      |
| ------------- | --------------------------------------- | -------------------------------- |
| `data`        | `ElementInstanceSearchQuery` \| `Unset` | Element instance search request. |
| `consistency` | `ConsistencyOptions` \| `None`          |                                  |
| `kwargs`      | `Any`                                   |                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ElementInstanceSearchQueryResult
- **Return type:**
  ElementInstanceSearchQueryResult

#### Examples

**Search element instances:**

```python
def search_element_instances_example() -> None:
    client = CamundaClient()

    result = client.search_element_instances(
        data=ElementInstanceSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for ei in result.items:
            print(f"Element instance: {ei.element_instance_key}")
```

### search_global_task_listeners()

```python
async def search_global_task_listeners(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search global user task listeners

> Search for global user task listeners based on given criteria.

**Parameters:**

| Parameter     | Type                                              | Description                           |
| ------------- | ------------------------------------------------- | ------------------------------------- |
| `data`        | `GlobalTaskListenerSearchQueryRequest` \| `Unset` | Global listener search query request. |
| `consistency` | `ConsistencyOptions` \| `None`                    |                                       |
| `kwargs`      | `Any`                                             |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GlobalTaskListenerSearchQueryResult
- **Return type:**
  GlobalTaskListenerSearchQueryResult

#### Examples

**Search global task listeners:**

```python
def search_global_task_listeners_example() -> None:
    client = CamundaClient()

    result = client.search_global_task_listeners(
        data=GlobalTaskListenerSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for listener in result.items:
            print(f"Listener: {listener.id}")
```

### search_group_ids_for_tenant()

```python
async def search_group_ids_for_tenant(tenant_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search groups for tenant

> Retrieves a filtered and sorted list of groups for a specified tenant.

**Parameters:**

| Parameter     | Type                                       | Description                                                     |
| ------------- | ------------------------------------------ | --------------------------------------------------------------- |
| `tenant_id`   | `str`                                      | The unique identifier of the tenant. Example: customer-service. |
| `data`        | `TenantGroupSearchQueryRequest` \| `Unset` |                                                                 |
| `consistency` | `ConsistencyOptions` \| `None`             |                                                                 |
| `kwargs`      | `Any`                                      |                                                                 |

- **Raises:**
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TenantGroupSearchResult
- **Return type:**
  TenantGroupSearchResult

#### Examples

**Search groups for a tenant:**

```python
def search_group_ids_for_tenant_example(tenant_id: TenantId) -> None:
    client = CamundaClient()

    result = client.search_group_ids_for_tenant(
        tenant_id=tenant_id,
        data=TenantGroupSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for group in result.items:
            print(f"Group: {group.group_id}")
```

### search_groups()

```python
async def search_groups(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search groups

> Search for groups based on given criteria.

**Parameters:**

| Parameter     | Type                                 | Description           |
| ------------- | ------------------------------------ | --------------------- |
| `data`        | `GroupSearchQueryRequest` \| `Unset` | Group search request. |
| `consistency` | `ConsistencyOptions` \| `None`       |                       |
| `kwargs`      | `Any`                                |                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GroupSearchQueryResult
- **Return type:**
  GroupSearchQueryResult

#### Examples

**Search groups:**

```python
def search_groups_example() -> None:
    client = CamundaClient()

    result = client.search_groups(
        data=GroupSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for group in result.items:
            print(f"Group: {group.name}")
```

### search_groups_for_role()

```python
async def search_groups_for_role(role_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search role groups

> Search groups with assigned role.

**Parameters:**

| Parameter     | Type                                     | Description                                      |
| ------------- | ---------------------------------------- | ------------------------------------------------ |
| `role_id`     | `str`                                    | The unique identifier of a role. Example: admin. |
| `data`        | `RoleGroupSearchQueryRequest` \| `Unset` |                                                  |
| `consistency` | `ConsistencyOptions` \| `None`           |                                                  |
| `kwargs`      | `Any`                                    |                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RoleGroupSearchResult
- **Return type:**
  RoleGroupSearchResult

#### Examples

**Search groups for a role:**

```python
def search_groups_for_role_example(role_id: RoleId) -> None:
    client = CamundaClient()

    result = client.search_groups_for_role(
        role_id=role_id,
        data=RoleGroupSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for group in result.items:
            print(f"Group: {group.group_id}")
```

### search_incidents()

```python
async def search_incidents(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search incidents

> Search for incidents based on given criteria.

**Parameters:**

| Parameter     | Type                             | Description |
| ------------- | -------------------------------- | ----------- |
| `data`        | `IncidentSearchQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`   |             |
| `kwargs`      | `Any`                            |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  IncidentSearchQueryResult
- **Return type:**
  IncidentSearchQueryResult

#### Examples

**Search incidents:**

```python
def search_incidents_example() -> None:
    client = CamundaClient()

    result = client.search_incidents(
        data=IncidentSearchQuery()
    )

    if not isinstance(result.items, Unset):
        for incident in result.items:
            print(f"Incident key: {incident.incident_key}")
```

### search_jobs()

```python
async def search_jobs(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search jobs

> Search for jobs based on given criteria.

**Parameters:**

| Parameter     | Type                           | Description         |
| ------------- | ------------------------------ | ------------------- |
| `data`        | `JobSearchQuery` \| `Unset`    | Job search request. |
| `consistency` | `ConsistencyOptions` \| `None` |                     |
| `kwargs`      | `Any`                          |                     |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  JobSearchQueryResult
- **Return type:**
  JobSearchQueryResult

#### Examples

**Search jobs:**

```python
def search_jobs_example() -> None:
    client = CamundaClient()

    result = client.search_jobs(
        data=JobSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for job in result.items:
            print(f"Job: {job.job_key}")
```

### search_mapping_rule()

```python
async def search_mapping_rule(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search mapping rules

> Search for mapping rules based on given criteria.

**Parameters:**

| Parameter     | Type                                       | Description |
| ------------- | ------------------------------------------ | ----------- |
| `data`        | `MappingRuleSearchQueryRequest` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`             |             |
| `kwargs`      | `Any`                                      |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  MappingRuleSearchQueryResult
- **Return type:**
  MappingRuleSearchQueryResult

#### Examples

**Search mapping rules:**

```python
def search_mapping_rule_example() -> None:
    client = CamundaClient()

    result = client.search_mapping_rule(
        data=MappingRuleSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for rule in result.items:
            print(f"Mapping rule: {rule.name}")
```

### search_mapping_rules_for_group()

```python
async def search_mapping_rules_for_group(group_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search group mapping rules

> Search mapping rules assigned to a group.

**Parameters:**

| Parameter     | Type                                       | Description                                             |
| ------------- | ------------------------------------------ | ------------------------------------------------------- |
| `group_id`    | `str`                                      | The unique identifier of a group. Example: engineering. |
| `data`        | `MappingRuleSearchQueryRequest` \| `Unset` |                                                         |
| `consistency` | `ConsistencyOptions` \| `None`             |                                                         |
| `kwargs`      | `Any`                                      |                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GroupMappingRuleSearchResult
- **Return type:**
  GroupMappingRuleSearchResult

#### Examples

**Search mapping rules for a group:**

```python
def search_mapping_rules_for_group_example(group_id: GroupId) -> None:
    client = CamundaClient()

    result = client.search_mapping_rules_for_group(
        group_id=group_id,
        data=MappingRuleSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for rule in result.items:
            print(f"Mapping rule: {rule.mapping_rule_id}")
```

### search_mapping_rules_for_role()

```python
async def search_mapping_rules_for_role(role_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search role mapping rules

> Search mapping rules with assigned role.

**Parameters:**

| Parameter     | Type                                       | Description                                      |
| ------------- | ------------------------------------------ | ------------------------------------------------ |
| `role_id`     | `str`                                      | The unique identifier of a role. Example: admin. |
| `data`        | `MappingRuleSearchQueryRequest` \| `Unset` |                                                  |
| `consistency` | `ConsistencyOptions` \| `None`             |                                                  |
| `kwargs`      | `Any`                                      |                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RoleMappingRuleSearchResult
- **Return type:**
  RoleMappingRuleSearchResult

#### Examples

**Search mapping rules for a role:**

```python
def search_mapping_rules_for_role_example(role_id: RoleId) -> None:
    client = CamundaClient()

    result = client.search_mapping_rules_for_role(
        role_id=role_id,
        data=MappingRuleSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for rule in result.items:
            print(f"Mapping rule: {rule.mapping_rule_id}")
```

### search_mapping_rules_for_tenant()

```python
async def search_mapping_rules_for_tenant(tenant_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search mapping rules for tenant

> Retrieves a filtered and sorted list of MappingRules for a specified tenant.

**Parameters:**

| Parameter     | Type                                       | Description                                                     |
| ------------- | ------------------------------------------ | --------------------------------------------------------------- |
| `tenant_id`   | `str`                                      | The unique identifier of the tenant. Example: customer-service. |
| `data`        | `MappingRuleSearchQueryRequest` \| `Unset` |                                                                 |
| `consistency` | `ConsistencyOptions` \| `None`             |                                                                 |
| `kwargs`      | `Any`                                      |                                                                 |

- **Raises:**
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TenantMappingRuleSearchResult
- **Return type:**
  TenantMappingRuleSearchResult

#### Examples

**Search mapping rules for a tenant:**

```python
def search_mapping_rules_for_tenant_example(tenant_id: TenantId) -> None:
    client = CamundaClient()

    result = client.search_mapping_rules_for_tenant(
        tenant_id=tenant_id,
        data=MappingRuleSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for rule in result.items:
            print(f"Mapping rule: {rule.mapping_rule_id}")
```

### search_message_subscriptions()

```python
async def search_message_subscriptions(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search message subscriptions

> Search for message subscriptions based on given criteria.
>
> By default, both start and intermediate event subscriptions are returned. Use the
> messageSubscriptionType filter to restrict results to a single type.
>
> **Version notes:**

- Start event subscriptions are only captured for deployments made with 8.10 or later.
- The messageSubscriptionType field is only populated for data created

> with Camunda 8.10 or later. For pre-8.10 data, intermediate event entries have no
> messageSubscriptionType value stored. For convenience, the API returns PROCESS_EVENT
> as a default for such search results, though.

- Searching for intermediate event subscriptions **including legacy data** can be achieved
  by filtering for messageSubscriptionType not matching START_EVENT.

**Parameters:**

| Parameter     | Type                                        | Description |
| ------------- | ------------------------------------------- | ----------- |
| `data`        | `MessageSubscriptionSearchQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`              |             |
| `kwargs`      | `Any`                                       |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  MessageSubscriptionSearchQueryResult
- **Return type:**
  MessageSubscriptionSearchQueryResult

#### Examples

**Search message subscriptions:**

```python
def search_message_subscriptions_example() -> None:
    client = CamundaClient()

    result = client.search_message_subscriptions(
        data=MessageSubscriptionSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for sub in result.items:
            print(f"Subscription: {sub.message_name}")
```

### search_own_authorizations()

```python
async def search_own_authorizations(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search own authorizations

> Search for the current authenticated principal’s own authorization records — including
> authorizations granted directly to the user or client, as well as those granted via a group, role,
> or mapping rule the principal belongs to.

**Parameters:**

| Parameter     | Type                                  | Description |
| ------------- | ------------------------------------- | ----------- |
| `data`        | `AuthorizationSearchQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`        |             |
| `kwargs`      | `Any`                                 |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  OwnAuthorizationSearchResult
- **Return type:**
  OwnAuthorizationSearchResult

#### Examples

**Search own authorizations:**

```python
def search_own_authorizations_example() -> None:
    client = CamundaClient()

    result = client.search_own_authorizations(
        data=AuthorizationSearchQuery(
            filter_=AuthorizationSearchQueryFilter(
                resource_type=AuthorizationSearchQueryFilterResourceType.PROCESS_DEFINITION,
            ),
            page=LimitBasedPagination(limit=20),
        )
    )

    if not isinstance(result.items, Unset):
        for auth in result.items:
            print(f"Resource: {auth.resource_id}, permissions: {auth.permission_types}")
```

### search_process_definition_variable_names()

```python
async def search_process_definition_variable_names(process_definition_key, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search process definition variable names

> Search for distinct variable names defined on a process definition, optionally narrowed by the name
> filter.

**Parameters:**

| Parameter                | Type                                                  | Description                                                                        |
| ------------------------ | ----------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `process_definition_key` | `str`                                                 | System-generated key for a deployed process definition. Example: 2251799813686749. |
| `data`                   | `ProcessDefinitionVariableNameSearchQuery` \| `Unset` | Process definition variable name search query request.                             |
| `consistency`            | `ConsistencyOptions` \| `None`                        |                                                                                    |
| `kwargs`                 | `Any`                                                 |                                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessDefinitionVariableNameSearchQueryResult
- **Return type:**
  ProcessDefinitionVariableNameSearchQueryResult

#### Examples

**Search process definition variable names:**

```python
def search_process_definition_variable_names_example(
    process_definition_key: ProcessDefinitionKey,
) -> None:
    client = CamundaClient()

    result = client.search_process_definition_variable_names(
        process_definition_key=process_definition_key,
        data=ProcessDefinitionVariableNameSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for variable in result.items:
            print(f"Variable name: {variable.name}")
```

### search_process_definitions()

```python
async def search_process_definitions(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search process definitions

> Search for process definitions based on given criteria.

**Parameters:**

| Parameter     | Type                                      | Description |
| ------------- | ----------------------------------------- | ----------- |
| `data`        | `ProcessDefinitionSearchQuery` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`            |             |
| `kwargs`      | `Any`                                     |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessDefinitionSearchQueryResult
- **Return type:**
  ProcessDefinitionSearchQueryResult

#### Examples

**Search process definitions:**

```python
def search_process_definitions_example() -> None:
    client = CamundaClient()

    result = client.search_process_definitions(
        data=ProcessDefinitionSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for pd in result.items:
            print(f"Process definition: {pd.name}")
```

### search_process_instance_incidents()

```python
async def search_process_instance_incidents(process_instance_key, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search related incidents

> Search for incidents caused by the process instance or any of its called process or decision
> instances.
>
> Although the processInstanceKey is provided as a path parameter to indicate the root process
> instance,
> you may also include a processInstanceKey within the filter object to narrow results to specific
> child process instances. This is useful, for example, if you want to isolate incidents associated
> with
> subprocesses or called processes under the root instance while excluding incidents directly tied to
> the root.

**Parameters:**

| Parameter              | Type                             | Description                                                             |
| ---------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                            | System-generated key for a process instance. Example: 2251799813690746. |
| `data`                 | `IncidentSearchQuery` \| `Unset` |                                                                         |
| `consistency`          | `ConsistencyOptions` \| `None`   |                                                                         |
| `kwargs`               | `Any`                            |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The process instance with the given key was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  IncidentSearchQueryResult
- **Return type:**
  IncidentSearchQueryResult

#### Examples

**Search process instance incidents:**

```python
def search_process_instance_incidents_example(
    process_instance_key: ProcessInstanceKey,
) -> None:
    client = CamundaClient()

    result = client.search_process_instance_incidents(
        process_instance_key=process_instance_key,
        data=IncidentSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for incident in result.items:
            print(f"Incident: {incident.incident_key}")
```

### search_process_instances()

```python
async def search_process_instances(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search process instances

> Search for process instances based on given criteria.

**Parameters:**

| Parameter     | Type                                    | Description                      |
| ------------- | --------------------------------------- | -------------------------------- |
| `data`        | `ProcessInstanceSearchQuery` \| `Unset` | Process instance search request. |
| `consistency` | `ConsistencyOptions` \| `None`          |                                  |
| `kwargs`      | `Any`                                   |                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessInstanceSearchQueryResult
- **Return type:**
  ProcessInstanceSearchQueryResult

#### Examples

**Search process instances:**

```python
def search_process_instances_example() -> None:
    client = CamundaClient()

    result = client.search_process_instances(
        data=ProcessInstanceSearchQuery(
            filter_=ProcessInstanceSearchQueryFilter(
                process_definition_id="order-process",
            ),
            sort=[
                ProcessInstanceSearchQuerySortRequest(
                    field=ProcessInstanceSearchQuerySortRequestField.STARTDATE,
                    order=SortOrderEnum.DESC,
                )
            ],
            page=LimitBasedPagination(limit=10),
        )
    )

    for instance in result.items:
        print(f"{instance.process_instance_key}: {instance.state}")
    print(f"Total: {result.page.total_items}")
```

### search_resources()

```python
async def search_resources(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search resources

> Search for deployed resources based on given criteria.

:::info
This endpoint does not return BPMN process definitions, DMN decision definitions, or form
resources. To query BPMN process definitions or DMN decision definitions, use their
respective search APIs.
:::

- **data**: :type data: ResourceSearchQuery | Unset

````

* **Raises:**
  * **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  * **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  * **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  * **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  * **errors.UnexpectedStatus** – If the response status code is not documented.
  * **httpx.TimeoutException** – If the request takes longer than Client.timeout.
* **Returns:**
  ResourceSearchQueryResult
**Parameters:**

| Parameter | Type | Description |
| --- | --- | --- |
| `data` | `ResourceSearchQuery` \| `Unset` |  |
| `consistency` | `ConsistencyOptions` \| `None` |  |
| `kwargs` | `Any` |  |

* **Return type:**
  ResourceSearchQueryResult

#### Examples

**Search resources:**

```python
def search_resources_example() -> None:
    client = CamundaClient()

    result = client.search_resources(
        data=ResourceSearchQuery(),
    )

    if not isinstance(result.items, Unset):
        for resource in result.items:
            print(f"Resource: {resource.resource_name}")
````

### search_roles()

```python
async def search_roles(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search roles

> Search for roles based on given criteria.

**Parameters:**

| Parameter     | Type                                | Description          |
| ------------- | ----------------------------------- | -------------------- |
| `data`        | `RoleSearchQueryRequest` \| `Unset` | Role search request. |
| `consistency` | `ConsistencyOptions` \| `None`      |                      |
| `kwargs`      | `Any`                               |                      |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RoleSearchQueryResult
- **Return type:**
  RoleSearchQueryResult

#### Examples

**Search roles:**

```python
def search_roles_example() -> None:
    client = CamundaClient()

    result = client.search_roles(
        data=RoleSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for role in result.items:
            print(f"Role: {role.name}")
```

### search_roles_for_group()

```python
async def search_roles_for_group(group_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search group roles

> Search roles assigned to a group.

**Parameters:**

| Parameter     | Type                                | Description                                             |
| ------------- | ----------------------------------- | ------------------------------------------------------- |
| `group_id`    | `str`                               | The unique identifier of a group. Example: engineering. |
| `data`        | `RoleSearchQueryRequest` \| `Unset` | Role search request.                                    |
| `consistency` | `ConsistencyOptions` \| `None`      |                                                         |
| `kwargs`      | `Any`                               |                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GroupRoleSearchResult
- **Return type:**
  GroupRoleSearchResult

#### Examples

**Search roles for a group:**

```python
def search_roles_for_group_example(group_id: GroupId) -> None:
    client = CamundaClient()

    result = client.search_roles_for_group(
        group_id=group_id,
        data=RoleSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for role in result.items:
            print(f"Role: {role.name}")
```

### search_roles_for_tenant()

```python
async def search_roles_for_tenant(tenant_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search roles for tenant

> Retrieves a filtered and sorted list of roles for a specified tenant.

**Parameters:**

| Parameter     | Type                                | Description                                                     |
| ------------- | ----------------------------------- | --------------------------------------------------------------- |
| `tenant_id`   | `str`                               | The unique identifier of the tenant. Example: customer-service. |
| `data`        | `RoleSearchQueryRequest` \| `Unset` | Role search request.                                            |
| `consistency` | `ConsistencyOptions` \| `None`      |                                                                 |
| `kwargs`      | `Any`                               |                                                                 |

- **Raises:**
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TenantRoleSearchResult
- **Return type:**
  TenantRoleSearchResult

#### Examples

**Search roles for a tenant:**

```python
def search_roles_for_tenant_example(tenant_id: TenantId) -> None:
    client = CamundaClient()

    result = client.search_roles_for_tenant(
        tenant_id=tenant_id,
        data=RoleSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for role in result.items:
            print(f"Role: {role.name}")
```

### search_tenants()

```python
async def search_tenants(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search tenants

> Retrieves a filtered and sorted list of tenants.

**Parameters:**

| Parameter     | Type                                  | Description           |
| ------------- | ------------------------------------- | --------------------- |
| `data`        | `TenantSearchQueryRequest` \| `Unset` | Tenant search request |
| `consistency` | `ConsistencyOptions` \| `None`        |                       |
| `kwargs`      | `Any`                                 |                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TenantSearchQueryResult
- **Return type:**
  TenantSearchQueryResult

#### Examples

**Search tenants:**

```python
def search_tenants_example() -> None:
    client = CamundaClient()

    result = client.search_tenants(
        data=TenantSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for tenant in result.items:
            print(f"Tenant: {tenant.name}")
```

### search_user_task_audit_logs()

```python
async def search_user_task_audit_logs(user_task_key, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search user task audit logs

> Search for user task audit logs based on given criteria.

**Parameters:**

| Parameter       | Type                                            | Description                           |
| --------------- | ----------------------------------------------- | ------------------------------------- |
| `user_task_key` | `str`                                           | System-generated key for a user task. |
| `data`          | `UserTaskAuditLogSearchQueryRequest` \| `Unset` | User task search query request.       |
| `consistency`   | `ConsistencyOptions` \| `None`                  |                                       |
| `kwargs`        | `Any`                                           |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AuditLogSearchQueryResult
- **Return type:**
  AuditLogSearchQueryResult

#### Examples

**Search user task audit logs:**

```python
def search_user_task_audit_logs_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    result = client.search_user_task_audit_logs(
        user_task_key=user_task_key,
        data=UserTaskAuditLogSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for log in result.items:
            print(f"Audit log: {log.audit_log_key}")
```

### search_user_task_effective_variables()

```python
async def search_user_task_effective_variables(user_task_key, *, data=<camunda_orchestration_sdk.types.Unset object>, truncate_values=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search user task effective variables

> Search for the effective variables of a user task. This endpoint returns deduplicated
> variables where each variable name appears at most once. When the same variable name exists
> at multiple scope levels in the scope hierarchy, the value from the innermost scope (closest
> to the user task) takes precedence. This is useful for retrieving the actual runtime state
> of variables as seen by the user task. By default, long variable values in the response are
> truncated.

**Parameters:**

| Parameter         | Type                                                     | Description                                                                           |
| ----------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `user_task_key`   | `str`                                                    | System-generated key for a user task.                                                 |
| `truncate_values` | `bool` \| `Unset`                                        |                                                                                       |
| `data`            | `UserTaskEffectiveVariableSearchQueryRequest` \| `Unset` | User task effective variable search query request. Uses offset-based pagination only. |
| `consistency`     | `ConsistencyOptions` \| `None`                           |                                                                                       |
| `kwargs`          | `Any`                                                    |                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  VariableSearchQueryResult
- **Return type:**
  VariableSearchQueryResult

#### Examples

**Search user task effective variables:**

```python
def search_user_task_effective_variables_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    result = client.search_user_task_effective_variables(
        user_task_key=user_task_key,
    )

    if not isinstance(result.items, Unset):
        for var in result.items:
            print(f"Variable: {var.name}")
```

### search_user_task_variables()

```python
async def search_user_task_variables(user_task_key, *, data=<camunda_orchestration_sdk.types.Unset object>, truncate_values=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search user task variables

> Search for user task variables based on given criteria. This endpoint returns all variable
> documents visible from the user task’s scope, including variables from parent scopes in the
> scope hierarchy. If the same variable name exists at multiple scope levels, each scope’s
> variable is returned as a separate result. Use the
> /user-tasks/{userTaskKey}/effective-variables/search endpoint to get deduplicated variables
> where the innermost scope takes precedence. By default, long variable values in the response
> are truncated.

**Parameters:**

| Parameter         | Type                                            | Description                           |
| ----------------- | ----------------------------------------------- | ------------------------------------- |
| `user_task_key`   | `str`                                           | System-generated key for a user task. |
| `truncate_values` | `bool` \| `Unset`                               |                                       |
| `data`            | `UserTaskVariableSearchQueryRequest` \| `Unset` | User task search query request.       |
| `consistency`     | `ConsistencyOptions` \| `None`                  |                                       |
| `kwargs`          | `Any`                                           |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  VariableSearchQueryResult
- **Return type:**
  VariableSearchQueryResult

#### Examples

**Search user task variables:**

```python
def search_user_task_variables_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    result = client.search_user_task_variables(
        user_task_key=user_task_key,
    )

    if not isinstance(result.items, Unset):
        for var in result.items:
            print(f"Variable: {var.name}")
```

### search_user_tasks()

```python
async def search_user_tasks(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search user tasks

> Search for user tasks based on given criteria.

**Parameters:**

| Parameter     | Type                             | Description                     |
| ------------- | -------------------------------- | ------------------------------- |
| `data`        | `UserTaskSearchQuery` \| `Unset` | User task search query request. |
| `consistency` | `ConsistencyOptions` \| `None`   |                                 |
| `kwargs`      | `Any`                            |                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  UserTaskSearchQueryResult
- **Return type:**
  UserTaskSearchQueryResult

#### Examples

**Search user tasks:**

```python
def search_user_tasks_example() -> None:
    client = CamundaClient()

    result = client.search_user_tasks(
        data=UserTaskSearchQuery()
    )

    if not isinstance(result.items, Unset):
        for task in result.items:
            print(f"Task: {task.user_task_key}")
```

### search_users()

```python
async def search_users(*, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search users

> Search for users based on given criteria.

**Parameters:**

| Parameter     | Type                                | Description |
| ------------- | ----------------------------------- | ----------- |
| `data`        | `UserSearchQueryRequest` \| `Unset` |             |
| `consistency` | `ConsistencyOptions` \| `None`      |             |
| `kwargs`      | `Any`                               |             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  UserSearchResult
- **Return type:**
  UserSearchResult

#### Examples

**Search users:**

```python
def search_users_example() -> None:
    client = CamundaClient()

    result = client.search_users(
        data=UserSearchQueryRequest(),
    )

    if not isinstance(result.items, Unset):
        for user in result.items:
            print(f"User: {user.username}")
```

### search_users_for_group()

```python
async def search_users_for_group(group_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search group users

> Search users assigned to a group.

**Parameters:**

| Parameter     | Type                                     | Description                                             |
| ------------- | ---------------------------------------- | ------------------------------------------------------- |
| `group_id`    | `str`                                    | The unique identifier of a group. Example: engineering. |
| `data`        | `GroupUserSearchQueryRequest` \| `Unset` |                                                         |
| `consistency` | `ConsistencyOptions` \| `None`           |                                                         |
| `kwargs`      | `Any`                                    |                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GroupUserSearchResult
- **Return type:**
  GroupUserSearchResult

#### Examples

**Search users in a group:**

```python
def search_users_for_group_example(group_id: GroupId) -> None:
    client = CamundaClient()

    result = client.search_users_for_group(
        group_id=group_id,
    )

    if not isinstance(result.items, Unset):
        for user in result.items:
            print(f"User: {user.username}")
```

### search_users_for_role()

```python
async def search_users_for_role(role_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search role users

> Search users with assigned role.

**Parameters:**

| Parameter     | Type                                    | Description                                      |
| ------------- | --------------------------------------- | ------------------------------------------------ |
| `role_id`     | `str`                                   | The unique identifier of a role. Example: admin. |
| `data`        | `RoleUserSearchQueryRequest` \| `Unset` |                                                  |
| `consistency` | `ConsistencyOptions` \| `None`          |                                                  |
| `kwargs`      | `Any`                                   |                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RoleUserSearchResult
- **Return type:**
  RoleUserSearchResult

#### Examples

**Search users for a role:**

```python
def search_users_for_role_example(role_id: RoleId) -> None:
    client = CamundaClient()

    result = client.search_users_for_role(
        role_id=role_id,
    )

    if not isinstance(result.items, Unset):
        for user in result.items:
            print(f"User: {user.username}")
```

### search_users_for_tenant()

```python
async def search_users_for_tenant(tenant_id, *, data=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search users for tenant

> Retrieves a filtered and sorted list of users for a specified tenant.

**Parameters:**

| Parameter     | Type                                      | Description                                                     |
| ------------- | ----------------------------------------- | --------------------------------------------------------------- |
| `tenant_id`   | `str`                                     | The unique identifier of the tenant. Example: customer-service. |
| `data`        | `TenantUserSearchQueryRequest` \| `Unset` |                                                                 |
| `consistency` | `ConsistencyOptions` \| `None`            |                                                                 |
| `kwargs`      | `Any`                                     |                                                                 |

- **Raises:**
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TenantUserSearchResult
- **Return type:**
  TenantUserSearchResult

#### Examples

**Search users for a tenant:**

```python
def search_users_for_tenant_example(tenant_id: TenantId) -> None:
    client = CamundaClient()

    result = client.search_users_for_tenant(
        tenant_id=tenant_id,
    )

    if not isinstance(result.items, Unset):
        for user in result.items:
            print(f"User: {user.username}")
```

### search_variable_history()

```python
async def search_variable_history(*, data=<camunda_orchestration_sdk.types.Unset object>, truncate_values=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search variable history

> Search for variable history items, which record the changes made to a variable’s
> value over time. The audit log configuration decides which changes are recorded;
> by default, only changes made by users are.
>
> Results are sorted by variableHistoryItemKey ascending by default, which lists the
> changes of one variable from oldest to newest. Across partitions, the key says nothing
> about time: a search that spans partitions, for example by process definition, lists the
> changes of one partition after the other.
>
> By default, the endpoint truncates long variable values in the response. For the output
> collection of a multi-instance element or an ad-hoc sub-process, the endpoint cuts the
> value at the size limit regardless of the truncateValues parameter. The truncation
> size limit is configurable.

**Parameters:**

| Parameter         | Type                                        | Description                                 |
| ----------------- | ------------------------------------------- | ------------------------------------------- |
| `truncate_values` | `bool` \| `Unset`                           |                                             |
| `data`            | `VariableHistoryItemSearchQuery` \| `Unset` | Variable history item search query request. |
| `consistency`     | `ConsistencyOptions` \| `None`              |                                             |
| `kwargs`          | `Any`                                       |                                             |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  VariableHistoryItemSearchQueryResult
- **Return type:**
  VariableHistoryItemSearchQueryResult

#### Examples

**Search variable history:**

```python
def search_variable_history_example(
    process_instance_key: ProcessInstanceKey,
) -> None:
    client = CamundaClient()

    result = client.search_variable_history(
        data=VariableHistoryItemSearchQuery(
            filter_=VariableHistoryItemSearchQueryFilter(
                process_instance_key=process_instance_key,
            ),
            page=LimitBasedPagination(limit=20),
        ),
    )

    for item in result.items:
        print(f"{item.timestamp}: {item.name} = {item.value}")
```

### search_variables()

```python
async def search_variables(*, data=<camunda_orchestration_sdk.types.Unset object>, truncate_values=<camunda_orchestration_sdk.types.Unset object>, consistency=None, **kwargs)
```

Search variables

> Search for variables based on given criteria.
>
> This endpoint returns variables that exist directly at the specified scopes - it does not
> include variables from parent scopes that would be visible through the scope hierarchy.
>
> Variables can be process-level (scoped to the process instance) or local (scoped to specific
> BPMN elements like tasks, subprocesses, etc.).
>
> By default, long variable values in the response are truncated.

**Parameters:**

| Parameter         | Type                             | Description                    |
| ----------------- | -------------------------------- | ------------------------------ |
| `truncate_values` | `bool` \| `Unset`                |                                |
| `data`            | `VariableSearchQuery` \| `Unset` | Variable search query request. |
| `consistency`     | `ConsistencyOptions` \| `None`   |                                |
| `kwargs`          | `Any`                            |                                |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  VariableSearchQueryResult
- **Return type:**
  VariableSearchQueryResult

#### Examples

**Search variables:**

```python
def search_variables_example() -> None:
    client = CamundaClient()

    result = client.search_variables()

    if not isinstance(result.items, Unset):
        for var in result.items:
            print(f"Variable: {var.name}")
```

### search_variables_as_dto()

```python
async def search_variables_as_dto(dto, *, process_instance_key, scope_key=None, tenant_id=None, page_size=100, consistency=None)
```

Fetch the variables declared by a Pydantic model for a process instance.

Async variant of [`CamundaClient.search_variables_as_dto()`](client.md#camunda_orchestration_sdk.CamundaClient.search_variables_as_dto).

**Parameters:**

| Parameter              | Type                           | Description |
| ---------------------- | ------------------------------ | ----------- |
| `dto`                  | type [ \_VarDtoT ]             |             |
| `process_instance_key` | `str`                          |             |
| `scope_key`            | `str` \| `None`                |             |
| `tenant_id`            | `str` \| `None`                |             |
| `page_size`            | `int`                          |             |
| `consistency`          | `ConsistencyOptions` \| `None` |             |

- **Return type:**
  _VariableMap_[ _\_VarDtoT_]

### suspend_batch_operation()

```python
async def suspend_batch_operation(batch_operation_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Suspend Batch operation

> Suspends a running batch operation.
>
> This is done asynchronously, the progress can be tracked using the batch operation status endpoint
> (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter             | Type             | Description                                                             |
| --------------------- | ---------------- | ----------------------------------------------------------------------- |
| `batch_operation_key` | `str`            | System-generated key for an batch operation. Example: 2251799813684321. |
| `data`                | `Any` \| `Unset` |                                                                         |
| `kwargs`              | `Any`            |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The batch operation was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Suspend a batch operation:**

```python
def suspend_batch_operation_example(batch_operation_key: BatchOperationKey) -> None:
    client = CamundaClient()

    client.suspend_batch_operation(
        batch_operation_key=batch_operation_key,
    )
```

### suspend_process_definitions()

```python
async def suspend_process_definitions(*, data, **kwargs)
```

Suspend process definitions

> Suspends process definitions so that no new process instances can be created from them.
>
> The definition is selected either by processDefinitionKey, which identifies exactly one
> version, or by processDefinitionId with an optional processDefinitionVersion and
> tenantId. Without a version, all versions of the process definition ID are suspended.
> Set includeProcessInstances to also suspend the running process instances of the affected
> versions; the instances are changed by a batch operation, returned as batchOperationKey.

**Parameters:**

| Parameter | Type                                                                    | Description                                                                  |
| --------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `data`    | `ProcessDefinitionSuspensionByID` \| `ProcessDefinitionSuspensionByKey` | Instruction to suspend process definitions, selected either by key or by ID. |
| `kwargs`  | `Any`                                                                   |                                                                              |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. No process definition matches the request.
  - **errors.ConflictError** – If the response status code is 409. The request conflicts with the current state of the process definition, likely because the process definition is in a state that cannot be suspended. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ProcessDefinitionSuspensionResult
- **Return type:**
  ProcessDefinitionSuspensionResult

#### Examples

**Suspend process definitions:**

```python
def suspend_process_definitions_example(
    process_definition_id: ProcessDefinitionId,
) -> None:
    client = CamundaClient()

    result = client.suspend_process_definitions(
        data=ProcessDefinitionSuspensionByID(
            process_definition_id=process_definition_id,
            include_process_instances=True,
        ),
    )

    for pd in result.process_definitions:
        print(f"Version {pd.process_definition_version}: {pd.outcome}")
    if result.batch_operation_key is not None:
        print(f"Batch operation: {result.batch_operation_key}")
```

### suspend_process_instance()

```python
async def suspend_process_instance(process_instance_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Suspend process instance

> Suspends a running process instance, pausing further processing until it is resumed.
>
> Only process instances in the ACTIVE state can be suspended.
> A child process instance can be suspended independently of its parent or root process
> instance; suspension does not cascade to or from related instances.

**Parameters:**

| Parameter              | Type                                                 | Description                                                             |
| ---------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------- |
| `process_instance_key` | `str`                                                | System-generated key for a process instance. Example: 2251799813690746. |
| `data`                 | `None` \| `SuspendProcessInstanceRequest` \| `Unset` |                                                                         |
| `kwargs`               | `Any`                                                |                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The process instance is not found.
  - **errors.ConflictError** – If the response status code is 409. The process instance is not in the ACTIVE state and cannot be suspended. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Suspend a process instance:**

```python
def suspend_process_instance_example(process_instance_key: ProcessInstanceKey) -> None:
    client = CamundaClient()

    client.suspend_process_instance(
        process_instance_key=process_instance_key,
    )
```

### suspend_process_instances_batch_operation()

```python
async def suspend_process_instances_batch_operation(*, data, **kwargs)
```

Suspend process instances (batch)

> Suspends multiple running process instances.
>
> Only ACTIVE process instances are suspended. The given filter only narrows the batch.
> Other state operators ($neq, $notIn, $exists, $like) are applied as given and are
> not validated. Suspension does not cascade, so child instances are suspended independently of their
> parent
> or root instance.
> This is done asynchronously, the progress can be tracked using the batchOperationKey from the
> response and the batch operation status endpoint (/batch-operations/{batchOperationKey}).

**Parameters:**

| Parameter | Type                                             | Description                                                                           |
| --------- | ------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `data`    | `ProcessInstanceSuspensionBatchOperationRequest` | The process instance filter that defines which process instances should be suspended. |
| `kwargs`  | `Any`                                            |                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The process instance batch operation failed, for example because the filter requests a top-level state other than ACTIVE through $eq or $in. States inside $or branches are not validated. More details are provided in the response body.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Suspend process instances in batch:**

```python
def suspend_process_instances_batch_operation_example() -> None:
    client = CamundaClient()

    result = client.suspend_process_instances_batch_operation(
        data=ProcessInstanceSuspensionBatchOperationRequest(
            filter_=ProcessInstanceCancellationBatchOperationRequestFilter(),
        ),
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### sync_runtime_backup_state()

```python
async def sync_runtime_backup_state(**kwargs)
```

Force-write runtime backup state

> Force-writes the checkpoint and backup metadata of every partition of the physical
> tenant to the backup store, independent of any backup being taken or confirmed, and
> returns the updated state.

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request from gateway to broker timed out.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RuntimeBackupState
- **Parameters:**
  **kwargs** (_Any_)
- **Return type:**
  RuntimeBackupState

#### Examples

**Force-write the runtime backup state:**

```python
def sync_runtime_backup_state_example() -> None:
    client = CamundaClient()

    # Force-writes the checkpoint and backup metadata of every partition to the
    # backup store, independent of any backup being taken or confirmed.
    result = client.sync_runtime_backup_state()

    print(f"Synced {len(result.backup_states)} partition backup states")
```

### sync_runtime_backup_state_as_cluster_admin()

```python
async def sync_runtime_backup_state_as_cluster_admin(*, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Force-write runtime backup state across physical tenants

> Force-writes the checkpoint and backup metadata of every partition of every physical tenant of the
> cluster, or of the one named by physicalTenantId, to that tenant’s backup store, independent of
> any backup being taken or confirmed, and returns the updated state per physical tenant.
>
> The request is all-or-nothing: a physical tenant whose metadata cannot be written fails the whole
> request, and the writes that already succeeded on other tenants are not undone. The operation is
> idempotent, so retrying the same call is the correct remedy. Narrow the request with
> physicalTenantId to write the tenants that can still be reached.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Use POST
> /v2/backups/runtime/state/sync to act as a single physical tenant.

**Parameters:**

| Parameter            | Type             | Description       |
| -------------------- | ---------------- | ----------------- |
| `physical_tenant_id` | `str` \| `Unset` | Example: default. |
| `kwargs`             | `Any`            |                   |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request from gateway to broker timed out on at least one targeted physical tenant.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterRuntimeBackupState
- **Return type:**
  ClusterRuntimeBackupState

#### Examples

**Force-write runtime backup state across physical tenants:**

```python
def sync_runtime_backup_state_as_cluster_admin_example() -> None:
    client = CamundaClient()

    # Force-writes the checkpoint and backup metadata of every partition of
    # every physical tenant to the backup store, independent of any backup being
    # taken or confirmed. Use `physical_tenant_id` to narrow to a single tenant.
    result = client.sync_runtime_backup_state_as_cluster_admin()

    print(f"Synced {len(result.physical_tenants)} physical tenant backup states")
```

### take_history_backup()

```python
async def take_history_backup(*, data, **kwargs)
```

Take a history backup

> Triggers a backup of the physical tenant’s history, by scheduling a snapshot of every
> secondary storage index it owns.
>
> Unlike runtime backups, history backups have no generated-id mode: backupId is always
> required.
>
> Only available on clusters whose secondary storage is Elasticsearch or OpenSearch.

**Parameters:**

| Parameter | Type                       | Description                               |
| --------- | -------------------------- | ----------------------------------------- |
| `data`    | `TakeHistoryBackupRequest` | Request body for taking a history backup. |
| `kwargs`  | `Any`                      |                                           |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. The request is forbidden for one of three reasons: the authenticated caller lacks the required BACKUP permission; the cluster’s secondary storage is neither Elasticsearch nor OpenSearch and therefore cannot serve history backups; or the physical tenant’s snapshot repository is absent from the store — configured under a name the store does not have, or not configured at all. The problem detail says which applies. The latter two are deployment faults the caller cannot correct by changing its request.
  - **errors.ConflictError** – If the response status code is 409. A backup with the given id already exists, or another backup is already running. The “already running” check is best-effort and node-local: it only observes backups started by the gateway that serves the request. Two concurrent requests reaching different gateways are narrowed by the duplicate-id check alone.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TakeHistoryBackupResponse
- **Return type:**
  TakeHistoryBackupResponse

#### Examples

**Take a history backup:**

```python
def take_history_backup_example(backup_id: int) -> None:
    client = CamundaClient()

    # Backups are logically ordered by id, so each successive backup must use a
    # higher id than the previous one.
    result = client.take_history_backup(
        data=TakeHistoryBackupRequest(
            backup_id=backup_id,
        )
    )

    print(f"Scheduled history backup {result.backup_id}")

    for snapshot in result.scheduled_snapshots:
        print(f"  {snapshot}")
```

### take_history_backup_as_cluster_admin()

```python
async def take_history_backup_as_cluster_admin(*, data, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Take a history backup on one or every physical tenant

> Triggers a history backup on every physical tenant of the cluster, or on the one named by
> physicalTenantId. Every targeted tenant uses the same caller-supplied backupId, but the backups
> are independent: they are neither coordinated nor rolled back together.
>
> The request is all-or-nothing: the backupId is checked on every targeted tenant before any
> snapshot is scheduled, so a tenant that already holds this id, or that cannot be reached, fails the
> whole request and no backup is started anywhere. There is no aggregated cluster-level state in the
> response.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Only available on clusters
> whose secondary storage is Elasticsearch or OpenSearch. Use POST /v2/backups/history to act as a
> single physical tenant.

**Parameters:**

| Parameter            | Type                       | Description                               |
| -------------------- | -------------------------- | ----------------------------------------- |
| `physical_tenant_id` | `str` \| `Unset`           | Example: default.                         |
| `data`               | `TakeHistoryBackupRequest` | Request body for taking a history backup. |
| `kwargs`             | `Any`                      |                                           |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. The cluster’s secondary storage is neither Elasticsearch nor OpenSearch and therefore cannot serve history backups, or a targeted physical tenant’s snapshot repository is absent from the store — configured under a name the store does not have, or not configured at all. Both are deployment faults the caller cannot correct by changing its request; narrow the request with physicalTenantId to work with the tenants whose repository is usable. Unlike the per-physical-tenant backup endpoints, the cluster-admin surface performs no fine-grained authorization, so a missing BACKUP permission is never the reason.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster.
  - **errors.ConflictError** – If the response status code is 409. At least one targeted physical tenant already holds a backup with this id, or already has another backup running. The check that precedes the fan-out normally rejects the request before anything is scheduled; a tenant that takes the id in between rejects it during the fan-out instead, which can leave snapshots behind on the tenants already reached, so delete this backup id before retrying.
  - **errors.InternalServerErrorError** – If the response status code is 500. The backup could not be scheduled on every targeted physical tenant, because one of them hit an internal error. The check that precedes the fan-out rejects the request before anything is scheduled, but a failure during the fan-out itself can leave snapshots behind on the tenants already reached, so delete this backup id before retrying.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterTakeHistoryBackupResponse
- **Return type:**
  ClusterTakeHistoryBackupResponse

#### Examples

**Take a history backup on every physical tenant:**

```python
def take_history_backup_as_cluster_admin_example(backup_id: int) -> None:
    client = CamundaClient()

    # Requires the cluster-admin security chain. Triggers the backup on every
    # physical tenant; the backup id must be higher than any previously used id.
    # Use `physical_tenant_id` to target a single physical tenant instead.
    result = client.take_history_backup_as_cluster_admin(
        data=TakeHistoryBackupRequest(
            backup_id=backup_id,
        )
    )

    print(f"Scheduled history backup {result.backup_id}")

    for tenant in result.physical_tenants:
        print(f"  physical tenant {tenant.physical_tenant_id}: scheduled")
```

### take_runtime_backup()

```python
async def take_runtime_backup(*, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Take a runtime backup

> Triggers a backup of runtime data on all partitions of the physical tenant.
>
> The backupId must be omitted if continuous backups and/or a backup or checkpoint
> schedule is enabled for the physical tenant, as the id is generated automatically.
> Otherwise, backupId is required. Physical tenants with an Elasticsearch or OpenSearch
> secondary storage always require a backupId, even with continuous backups enabled.

**Parameters:**

| Parameter | Type                                  | Description                               |
| --------- | ------------------------------------- | ----------------------------------------- |
| `data`    | `TakeRuntimeBackupRequest` \| `Unset` | Request body for taking a runtime backup. |
| `kwargs`  | `Any`                                 |                                           |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.ConflictError** – If the response status code is 409. A backup with the same or a higher id already exists.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request from gateway to broker timed out.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TakeRuntimeBackupResponse
- **Return type:**
  TakeRuntimeBackupResponse

#### Examples

**Take a runtime backup:**

```python
def take_runtime_backup_example(backup_id: int) -> None:
    client = CamundaClient()

    # `backup_id` is optional: leave it unset when continuous backups or a
    # backup/checkpoint schedule is enabled and an id is generated for you.
    # Here it is supplied explicitly, which is what a one-off manual backup does.
    result = client.take_runtime_backup(
        data=TakeRuntimeBackupRequest(
            backup_id=backup_id,
        )
    )

    print(f"Scheduled backup {result.backup_id}")
```

### take_runtime_backup_as_cluster_admin()

```python
async def take_runtime_backup_as_cluster_admin(*, data=<camunda_orchestration_sdk.types.Unset object>, physical_tenant_id=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Take a runtime backup on one or every physical tenant

> Triggers a runtime backup on every physical tenant of the cluster, or on the one named by
> physicalTenantId. A cluster-wide backup is a set of independent per-tenant backups, not an atomic
> snapshot of the cluster: they are neither coordinated nor rolled back together, and each tenant
> stores its own, so the same backupId can be used for all of them.
>
> Every targeted physical tenant must be in the same backup-id mode. backupId must be omitted when
> every targeted tenant generates its own ids (because continuous backups and/or a backup or
> checkpoint schedule is enabled for it), and is required when none of them does. Tenants with an
> Elasticsearch or OpenSearch secondary storage never generate their own ids, even with continuous
> backups enabled. A cluster whose targeted tenants mix the two modes is rejected with 400 and has to
> be driven one tenant at a time through POST /v2/backups/runtime. In generated-id mode each tenant
> generates its own id, so the response reports an id per physical tenant rather than one for the
> cluster.
>
> The trigger is all-or-error, and never silent about a partial trigger: if any targeted tenant cannot
> be triggered the response carries an error status, but its body still lists every targeted tenant —
> which ones were triggered, under which backupId to monitor or delete them, and why the others
> failed. Nothing is rolled back, so the backups that were triggered keep running and have to be
> deleted explicitly. A request rejected before any tenant was triggered answers with a problem detail
> instead, and nothing is running.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here. Use POST
> /v2/backups/runtime to act as a single physical tenant.

**Parameters:**

| Parameter            | Type                                  | Description                               |
| -------------------- | ------------------------------------- | ----------------------------------------- |
| `physical_tenant_id` | `str` \| `Unset`                      | Example: default.                         |
| `data`               | `TakeRuntimeBackupRequest` \| `Unset` | Request body for taking a runtime backup. |
| `kwargs`             | `Any`                                 |                                           |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The request names a backupId while at least one targeted physical tenant generates its own ids, or omits it while at least one does not, or the id is not a positive number. No tenant was triggered. A targeted tenant that rejects the request as invalid during the fan-out answers with the same status but the cluster body, listing the tenants that were triggered.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The requested physicalTenantId does not exist in this cluster, so no tenant was triggered.
  - **errors.ConflictError** – If the response status code is 409. At least one targeted physical tenant already holds a backup with this id or a higher one. Backups are triggered without a preceding check, so the tenants that accepted the id are listed in the body and keep running; delete them before retrying.
  - **errors.InternalServerErrorError** – If the response status code is 500. At least one targeted physical tenant could not be triggered, and the failures do not agree on a single status. The body lists the tenants that were triggered and keep running.
  - **errors.BadGatewayError** – If the response status code is 502. The connection to the broker was cut mid-flight on at least one targeted physical tenant, which may or may not have accepted the request. Those tenants are reported as UNKNOWN with the id to check them under, and the tenants that were triggered keep running.
  - **errors.ServiceUnavailableError** – If the response status code is 503. At least one targeted physical tenant could not be reached. The body lists the tenants that were triggered and keep running.
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request from gateway to broker timed out on at least one targeted physical tenant, which may or may not have accepted it. Those tenants are reported as UNKNOWN with the id to check them under, and the tenants that were triggered keep running.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterTakeRuntimeBackupResponse
- **Return type:**
  ClusterTakeRuntimeBackupResponse

#### Examples

**Take a runtime backup across physical tenants:**

```python
def take_runtime_backup_as_cluster_admin_example(backup_id: int) -> None:
    client = CamundaClient()

    # Requires the cluster-admin security chain. Triggers the backup on every
    # physical tenant; the backup id must be higher than any previously used id.
    # Use `physical_tenant_id` to target a single physical tenant instead.
    result = client.take_runtime_backup_as_cluster_admin(
        data=TakeRuntimeBackupRequest(
            backup_id=backup_id,
        )
    )

    for tenant in result.physical_tenants:
        print(f"  physical tenant {tenant.physical_tenant_id}: backup {tenant.backup_id}")
```

### throw_job_error()

```python
async def throw_job_error(job_key, *, data, **kwargs)
```

Throw error for job

> Reports a business error (i.e. non-technical) that occurs while processing a job.

**Parameters:**

| Parameter | Type              | Description                                                |
| --------- | ----------------- | ---------------------------------------------------------- |
| `job_key` | `str`             | System-generated key for a job. Example: 2251799813653498. |
| `data`    | `JobErrorRequest` |                                                            |
| `kwargs`  | `Any`             |                                                            |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The job with the given key was not found or is not activated.
  - **errors.ConflictError** – If the response status code is 409. The job with the given key is in the wrong state currently. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Throw a job error:**

```python
def throw_job_error_example(job_key: JobKey) -> None:
    client = CamundaClient()

    client.throw_job_error(
        job_key=job_key,
        data=JobErrorRequest(
            error_code="VALIDATION_ERROR",
            error_message="Input validation failed",
        ),
    )
```

### trigger_cluster_rebalance()

```python
async def trigger_cluster_rebalance(*, data=<camunda_orchestration_sdk.types.Unset object>, dry_run=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Trigger a cluster-wide leadership rebalance

> Transfers leadership of every partition that is not led by its highest-priority replica towards that
> replica, one partition at a time. Returns as soon as the rebalance has been accepted (poll GET
> /cluster/v2/rebalance to monitor progress).
>
> Each rebalance can specify overrides for the configured rebalance settings (e.g. maximum replication
> lag to allow). An absent request body means “use the configured settings”.
>
> Requires the cluster-admin security chain. Although this operation lists bearerAuth / basicAuth
> like the rest of the Orchestration Cluster API, it does not accept an Orchestration Cluster user’s
> credentials — only the separate cluster-admin credentials are valid here.

**Parameters:**

| Parameter | Type                                 | Description                                                                                                                                                                             |
| --------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dry_run` | `bool` \| `Unset`                    |                                                                                                                                                                                         |
| `data`    | `ClusterRebalanceRequest` \| `Unset` | The settings to run a given rebalance with. Every setting is optional; an absent request body is equivalent to a body with every field absent, and means “use the configured settings”. |
| `kwargs`  | `Any`                                |                                                                                                                                                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ConflictError** – If the response status code is 409. A rebalance or cluster configuration change is already in progress, so there is no settled configuration to plan a rebalance against.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.BadGatewayError** – If the response status code is 502. The coordinator was reached, but its response was absent or unusable.
  - **errors.ServiceUnavailableError** – If the response status code is 503. No coordinator is currently available or reachable.
  - **errors.GatewayTimeoutError** – If the response status code is 504. The coordinator did not answer before the request timeout.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterBalanceResponse
- **Return type:**
  ClusterBalanceResponse

#### Examples

**Trigger a cluster-wide leadership rebalance:**

```python
def trigger_cluster_rebalance_example() -> None:
    client = CamundaClient()

    # Start a dry run first to inspect the plan without transferring any leadership.
    # Omit dry_run (or set it to False) to execute the rebalance for real.
    result: ClusterBalanceResponse = client.trigger_cluster_rebalance(
        data=ClusterRebalanceRequest(
            replication_lag_threshold=8388608,
            max_transfer_attempts=3,
        ),
        dry_run=True,
    )

    print(f"Cluster balance state: {result.state}")
    if result.running_rebalance is not None:
        print(f"Running rebalance: {result.running_rebalance}")
    for partition in result.partitions:
        print(f"  Partition {partition.partition_id}: {partition.state}")
```

### unassign_client_from_group()

```python
async def unassign_client_from_group(group_id, client_id, **kwargs)
```

Unassign a client from a group

> Unassigns a client from a group.
>
> The client is removed as a group member, with associated authorizations, roles, and tenant
> assignments no longer applied.

**Parameters:**

| Parameter   | Type   | Description                                             |
| ----------- | ------ | ------------------------------------------------------- |
| `group_id`  | `str`  | The unique identifier of a group. Example: engineering. |
| `client_id` | str) – |                                                         |

    The unique identifier of an OAuth client.
    Minted outside the Camunda REST API: in SaaS by Console, in Self-Managed
    with OIDC by the external identity provider (e.g. EntraID, Keycloak,
    Okta). In Self-Managed with Basic authentication, machine-to-machine
    applications are modelled as users instead — see the user identifier.
    > Example: my-application.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group with the given ID was not found, or the client is not assigned to this group.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a client from a group:**

```python
def unassign_client_from_group_example(group_id: GroupId, client_id: ClientId) -> None:
    client = CamundaClient()

    client.unassign_client_from_group(
        group_id=group_id,
        client_id=client_id,
    )
```

### unassign_client_from_tenant()

```python
async def unassign_client_from_tenant(tenant_id, client_id, **kwargs)
```

Unassign a client from a tenant

> Unassigns the client from the specified tenant.
>
> The client can no longer access tenant data.

**Parameters:**

| Parameter   | Type   | Description                                                     |
| ----------- | ------ | --------------------------------------------------------------- |
| `tenant_id` | `str`  | The unique identifier of the tenant. Example: customer-service. |
| `client_id` | str) – |                                                                 |

    The unique identifier of an OAuth client.
    Minted outside the Camunda REST API: in SaaS by Console, in Self-Managed
    with OIDC by the external identity provider (e.g. EntraID, Keycloak,
    Okta). In Self-Managed with Basic authentication, machine-to-machine
    applications are modelled as users instead — see the user identifier.
    > Example: my-application.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The tenant does not exist or the client was not assigned to it.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a client from a tenant:**

```python
def unassign_client_from_tenant_example(tenant_id: TenantId, client_id: ClientId) -> None:
    client = CamundaClient()

    client.unassign_client_from_tenant(
        tenant_id=tenant_id,
        client_id=client_id,
    )
```

### unassign_group_from_tenant()

```python
async def unassign_group_from_tenant(tenant_id, group_id, **kwargs)
```

Unassign a group from a tenant

> Unassigns a group from a specified tenant.
>
> Members of the group (users, clients) will no longer have access to the tenant’s data - except they
> are assigned directly to the tenant.

**Parameters:**

| Parameter   | Type  | Description                                                     |
| ----------- | ----- | --------------------------------------------------------------- |
| `tenant_id` | `str` | The unique identifier of the tenant. Example: customer-service. |
| `group_id`  | `str` | The unique identifier of a group. Example: engineering.         |
| `kwargs`    | `Any` |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant or group was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a group from a tenant:**

```python
def unassign_group_from_tenant_example(tenant_id: TenantId, group_id: GroupId) -> None:
    client = CamundaClient()

    client.unassign_group_from_tenant(
        tenant_id=tenant_id,
        group_id=group_id,
    )
```

### unassign_mapping_rule_from_group()

```python
async def unassign_mapping_rule_from_group(group_id, mapping_rule_id, **kwargs)
```

Unassign a mapping rule from a group

> Unassigns a mapping rule from a group.

**Parameters:**

| Parameter         | Type  | Description                                                        |
| ----------------- | ----- | ------------------------------------------------------------------ |
| `group_id`        | `str` | The unique identifier of a group. Example: engineering.            |
| `mapping_rule_id` | `str` | The unique identifier of a mapping rule. Example: my-mapping-rule. |
| `kwargs`          | `Any` |                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group or mapping rule with the given ID was not found, or the mapping rule is not assigned to this group.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a mapping rule from a group:**

```python
def unassign_mapping_rule_from_group_example(group_id: GroupId, mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    client.unassign_mapping_rule_from_group(
        group_id=group_id,
        mapping_rule_id=mapping_rule_id,
    )
```

### unassign_mapping_rule_from_tenant()

```python
async def unassign_mapping_rule_from_tenant(tenant_id, mapping_rule_id, **kwargs)
```

Unassign a mapping rule from a tenant

> Unassigns a single mapping rule from a specified tenant without deleting the rule.

**Parameters:**

| Parameter         | Type  | Description                                                        |
| ----------------- | ----- | ------------------------------------------------------------------ |
| `tenant_id`       | `str` | The unique identifier of the tenant. Example: customer-service.    |
| `mapping_rule_id` | `str` | The unique identifier of a mapping rule. Example: my-mapping-rule. |
| `kwargs`          | `Any` |                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant or mapping rule was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a mapping rule from a tenant:**

```python
def unassign_mapping_rule_from_tenant_example(tenant_id: TenantId, mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    client.unassign_mapping_rule_from_tenant(
        tenant_id=tenant_id,
        mapping_rule_id=mapping_rule_id,
    )
```

### unassign_role_from_client()

```python
async def unassign_role_from_client(role_id, client_id, **kwargs)
```

Unassign a role from a client

> Unassigns the specified role from the client. The client will no longer inherit the authorizations
> associated with this role.

**Parameters:**

| Parameter   | Type   | Description                                      |
| ----------- | ------ | ------------------------------------------------ |
| `role_id`   | `str`  | The unique identifier of a role. Example: admin. |
| `client_id` | str) – |                                                  |

    The unique identifier of an OAuth client.
    Minted outside the Camunda REST API: in SaaS by Console, in Self-Managed
    with OIDC by the external identity provider (e.g. EntraID, Keycloak,
    Okta). In Self-Managed with Basic authentication, machine-to-machine
    applications are modelled as users instead — see the user identifier.
    > Example: my-application.

- **kwargs** (_Any_)
- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role or client with the given ID or username was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a role from a client:**

```python
def unassign_role_from_client_example(role_id: RoleId, client_id: ClientId) -> None:
    client = CamundaClient()

    client.unassign_role_from_client(
        role_id=role_id,
        client_id=client_id,
    )
```

### unassign_role_from_group()

```python
async def unassign_role_from_group(role_id, group_id, **kwargs)
```

Unassign a role from a group

> Unassigns the specified role from the group. All group members (user or client) no longer inherit
> the authorizations associated with this role.

**Parameters:**

| Parameter  | Type  | Description                                             |
| ---------- | ----- | ------------------------------------------------------- |
| `role_id`  | `str` | The unique identifier of a role. Example: admin.        |
| `group_id` | `str` | The unique identifier of a group. Example: engineering. |
| `kwargs`   | `Any` |                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role or group with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a role from a group:**

```python
def unassign_role_from_group_example(role_id: RoleId, group_id: GroupId) -> None:
    client = CamundaClient()

    client.unassign_role_from_group(
        role_id=role_id,
        group_id=group_id,
    )
```

### unassign_role_from_mapping_rule()

```python
async def unassign_role_from_mapping_rule(role_id, mapping_rule_id, **kwargs)
```

Unassign a role from a mapping rule

> Unassigns a role from a mapping rule.

**Parameters:**

| Parameter         | Type  | Description                                                        |
| ----------------- | ----- | ------------------------------------------------------------------ |
| `role_id`         | `str` | The unique identifier of a role. Example: admin.                   |
| `mapping_rule_id` | `str` | The unique identifier of a mapping rule. Example: my-mapping-rule. |
| `kwargs`          | `Any` |                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role or mapping rule with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a role from a mapping rule:**

```python
def unassign_role_from_mapping_rule_example(role_id: RoleId, mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    client.unassign_role_from_mapping_rule(
        role_id=role_id,
        mapping_rule_id=mapping_rule_id,
    )
```

### unassign_role_from_tenant()

```python
async def unassign_role_from_tenant(tenant_id, role_id, **kwargs)
```

Unassign a role from a tenant

> Unassigns a role from a specified tenant.
>
> Users, Clients or Groups, that have the role assigned, will no longer have access to the
> tenant’s data - unless they are assigned directly to the tenant.

**Parameters:**

| Parameter   | Type  | Description                                                     |
| ----------- | ----- | --------------------------------------------------------------- |
| `tenant_id` | `str` | The unique identifier of the tenant. Example: customer-service. |
| `role_id`   | `str` | The unique identifier of a role. Example: admin.                |
| `kwargs`    | `Any` |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant or role was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a role from a tenant:**

```python
def unassign_role_from_tenant_example(tenant_id: TenantId, role_id: RoleId) -> None:
    client = CamundaClient()

    client.unassign_role_from_tenant(
        tenant_id=tenant_id,
        role_id=role_id,
    )
```

### unassign_role_from_user()

```python
async def unassign_role_from_user(role_id, username, **kwargs)
```

Unassign a role from a user

> Unassigns a role from a user. The user will no longer inherit the authorizations associated with
> this role.

**Parameters:**

| Parameter  | Type  | Description                                      |
| ---------- | ----- | ------------------------------------------------ |
| `role_id`  | `str` | The unique identifier of a role. Example: admin. |
| `username` | `str` | The unique name of a user. Example: swillis.     |
| `kwargs`   | `Any` |                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The role or user with the given ID or username was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a role from a user:**

```python
def unassign_role_from_user_example(role_id: RoleId, username: Username) -> None:
    client = CamundaClient()

    client.unassign_role_from_user(
        role_id=role_id,
        username=username,
    )
```

### unassign_user_from_group()

```python
async def unassign_user_from_group(group_id, username, **kwargs)
```

Unassign a user from a group

> Unassigns a user from a group.
>
> The user is removed as a group member, with associated authorizations, roles, and tenant assignments
> no longer applied.

**Parameters:**

| Parameter  | Type  | Description                                             |
| ---------- | ----- | ------------------------------------------------------- |
| `group_id` | `str` | The unique identifier of a group. Example: engineering. |
| `username` | `str` | The unique name of a user. Example: swillis.            |
| `kwargs`   | `Any` |                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The group or user with the given ID was not found, or the user is not assigned to this group.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a user from a group:**

```python
def unassign_user_from_group_example(group_id: GroupId, username: Username) -> None:
    client = CamundaClient()

    client.unassign_user_from_group(
        group_id=group_id,
        username=username,
    )
```

### unassign_user_from_tenant()

```python
async def unassign_user_from_tenant(tenant_id, username, **kwargs)
```

Unassign a user from a tenant

> Unassigns the user from the specified tenant.
>
> The user can no longer access tenant data.

**Parameters:**

| Parameter   | Type  | Description                                                     |
| ----------- | ----- | --------------------------------------------------------------- |
| `tenant_id` | `str` | The unique identifier of the tenant. Example: customer-service. |
| `username`  | `str` | The unique name of a user. Example: swillis.                    |
| `kwargs`    | `Any` |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant or user was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a user from a tenant:**

```python
def unassign_user_from_tenant_example(tenant_id: TenantId, username: Username) -> None:
    client = CamundaClient()

    client.unassign_user_from_tenant(
        tenant_id=tenant_id,
        username=username,
    )
```

### unassign_user_task()

```python
async def unassign_user_task(user_task_key, **kwargs)
```

Unassign user task

> Removes the assignee of a task with the given key. Unassignment waits for blocking task listeners on
> this lifecycle transition. If listener processing is delayed beyond the request timeout, this
> endpoint can return 504. Other gateway timeout causes are also possible. Retry with backoff and
> inspect listener worker availability and logs when this repeats.

**Parameters:**

| Parameter       | Type  | Description                           |
| --------------- | ----- | ------------------------------------- |
| `user_task_key` | `str` | System-generated key for a user task. |
| `kwargs`        | `Any` |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The user task with the given key was not found.
  - **errors.ConflictError** – If the response status code is 409. The user task with the given key is in the wrong state currently. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request timed out between the gateway and the broker. For these endpoints, this often happens when user task listeners are configured and the corresponding listener job is not completed within the request timeout. Common causes include no available job workers for the listener type, busy or crashed job workers, or delayed job completion. As with any gateway timeout, general timeout causes (for example transient network issues) can also result in a 504 response. Troubleshooting: - verify that job workers for the listener type are running and healthy - check worker logs for crashes, retries, and completion failures - check network connectivity between workers, gateway, and broker - retry with backoff after transient failures - fail without retries if a problem persists
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Unassign a user task:**

```python
def unassign_user_task_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    client.unassign_user_task(user_task_key=user_task_key)
```

### update_agent_instance()

```python
async def update_agent_instance(agent_instance_key, *, data, **kwargs)
```

Update agent instance

> Updates the status of an agent instance and appends a batch of history items
> to its conversation history. Each history item created for this request is
> echoed back in the response.

**Parameters:**

| Parameter            | Type                         | Description                                                            |
| -------------------- | ---------------------------- | ---------------------------------------------------------------------- |
| `agent_instance_key` | `str`                        | System-generated key for an agent instance. Example: 4503599627370496. |
| `data`               | `AgentInstanceUpdateRequest` | Request to update the mutable state of an agent instance.              |
| `kwargs`             | `Any`                        |                                                                        |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The agent instance with the given key was not found. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  AgentInstanceUpdateResult
- **Return type:**
  AgentInstanceUpdateResult

#### Examples

**Update an agent instance:**

```python
def update_agent_instance_example(
    agent_instance_key: AgentInstanceKey,
    element_instance_key: ElementInstanceKey,
    job_key: JobKey,
    # Engine-minted: take the token from the job activation response, never build one.
    job_lease_token: JobLeaseToken,
) -> None:
    client = CamundaClient()

    # Appending conversation history is part of an update; there is no separate
    # history-item endpoint.
    result = client.update_agent_instance(
        agent_instance_key=agent_instance_key,
        data=AgentInstanceUpdateRequest(
            element_instance_key=element_instance_key,
            job_key=job_key,
            job_lease_token=job_lease_token,
            status=AgentInstanceUpdateRequestStatus.THINKING,
            history=[
                AgentInstanceHistoryItem(
                    history_item_id=HistoryItemId("assistant-1"),
                    loop_iteration=1,
                    role=AgentInstanceHistoryItemRole.ASSISTANT,
                    content=[
                        TextContent(content_type="TEXT", text="How can I help you today?"),
                    ],
                    produced_at=datetime.datetime.now(datetime.timezone.utc),
                ),
            ],
        ),
    )

    for item in result.created_history:
        print(f"Appended history item {item.history_item_id}: {item.history_item_key}")
```

### update_authorization()

```python
async def update_authorization(authorization_key, *, data, **kwargs)
```

Update authorization

> Update the authorization with the given key.

**Parameters:**

| Parameter           | Type                                                                 | Description                                                           |
| ------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `authorization_key` | `str`                                                                | System-generated key for an authorization. Example: 2251799813684332. |
| `data`              | `AuthorizationIdBasedRequest` \| `AuthorizationPropertyBasedRequest` |                                                                       |
| `kwargs`            | `Any`                                                                |                                                                       |

- **Raises:**
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The authorization with the authorizationKey was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Update an authorization:**

```python
def update_authorization_example(authorization_key: AuthorizationKey) -> None:
    client = CamundaClient()

    client.update_authorization(
        authorization_key=authorization_key,
        data=AuthorizationIdBasedRequest(
            resource_type=AuthorizationIdBasedRequestResourceType.PROCESS_DEFINITION,
            permission_types=[
                AuthorizationIdBasedRequestPermissionTypesItem.READ,
                AuthorizationIdBasedRequestPermissionTypesItem.UPDATE,
                AuthorizationIdBasedRequestPermissionTypesItem.DELETE,
            ],
            resource_id="my-process",
            owner_type=OwnerTypeEnum.USER,
            owner_id="user@example.com",
        ),
    )
```

### update_global_cluster_variable()

```python
async def update_global_cluster_variable(name, *, data, **kwargs)
```

Update a global-scoped cluster variable

> Updates the value of an existing global cluster variable.
>
> The variable must exist, otherwise a 404 error is returned.

**Parameters:**

| Parameter | Type                           | Description                                                                                                           |
| --------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `name`    | `str`                          | The name of a cluster variable. Unique within its scope (global or tenant- specific). Example: feature-flag-checkout. |
| `data`    | `UpdateClusterVariableRequest` |                                                                                                                       |
| `kwargs`  | `Any`                          |                                                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Cluster variable not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterVariableResult
- **Return type:**
  ClusterVariableResult

#### Examples

**Update a global cluster variable:**

```python
def update_global_cluster_variable_example(name: ClusterVariableName) -> None:
    client = CamundaClient()

    result = client.update_global_cluster_variable(
        name=name,
        data=UpdateClusterVariableRequest(
            value={"key": "updated-value"},
        ),
    )

    print(f"Updated variable: {result.name}")
```

### update_global_task_listener()

```python
async def update_global_task_listener(id, *, data, **kwargs)
```

Update global user task listener

> Updates a global user task listener.

**Parameters:**

| Parameter | Type                              | Description                                                            |
| --------- | --------------------------------- | ---------------------------------------------------------------------- |
| `id`      | `str`                             | The user-defined id for the global listener Example: GlobalListener_1. |
| `data`    | `UpdateGlobalTaskListenerRequest` |                                                                        |
| `kwargs`  | `Any`                             |                                                                        |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The global user task listener was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GlobalTaskListenerResult
- **Return type:**
  GlobalTaskListenerResult

#### Examples

**Update a global task listener:**

```python
def update_global_task_listener_example(listener_id: GlobalListenerId) -> None:
    client = CamundaClient()

    result = client.update_global_task_listener(
        id=listener_id,
        data=UpdateGlobalTaskListenerRequest(
            event_types=[GlobalTaskListenerEventTypeEnum.COMPLETING],
            type_="updated-task-listener",
        ),
    )

    print(f"Updated listener: {result.id}")
```

### update_group()

```python
async def update_group(group_id, *, data, **kwargs)
```

Update group

> Update a group with the given ID.

**Parameters:**

| Parameter  | Type                 | Description                                             |
| ---------- | -------------------- | ------------------------------------------------------- |
| `group_id` | `str`                | The unique identifier of a group. Example: engineering. |
| `data`     | `GroupUpdateRequest` |                                                         |
| `kwargs`   | `Any`                |                                                         |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The group with the given ID was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  GroupUpdateResult
- **Return type:**
  GroupUpdateResult

#### Examples

**Update a group:**

```python
def update_group_example(group_id: GroupId) -> None:
    client = CamundaClient()

    client.update_group(
        group_id=group_id,
        data=GroupUpdateRequest(name="engineering-team"),
    )
```

### update_job()

```python
async def update_job(job_key, *, data, **kwargs)
```

Update job

> Update a job with the given key.

**Parameters:**

| Parameter | Type               | Description                                                |
| --------- | ------------------ | ---------------------------------------------------------- |
| `job_key` | `str`              | System-generated key for a job. Example: 2251799813653498. |
| `data`    | `JobUpdateRequest` |                                                            |
| `kwargs`  | `Any`              |                                                            |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The job with the jobKey is not found.
  - **errors.ConflictError** – If the response status code is 409. The job with the given key is in the wrong state currently. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Update a job:**

```python
def update_job_example(job_key: JobKey) -> None:
    client = CamundaClient()

    client.update_job(
        job_key=job_key,
        data=JobUpdateRequest(
            changeset=JobChangeset(
                retries=3,
            ),
        ),
    )
```

### update_jobs_batch_operation()

```python
async def update_jobs_batch_operation(*, data, **kwargs)
```

Update jobs (batch)

> Creates a batch operation to update jobs matching the given filter. At least one changeset field
> must be non-null. This is done asynchronously; the progress can be tracked using the
> batchOperationKey from the response and the batch operation status endpoint (/batch-
> operations/{batchOperationKey}).

**Parameters:**

| Parameter | Type                    | Description                                                                                                                                                                                |
| --------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `data`    | `JobBatchUpdateRequest` | The filter and changeset for a batch job update operation. The filter defines which jobs are updated; the changeset defines what to update. At least one changeset field must be non-null. |
| `kwargs`  | `Any`                   |                                                                                                                                                                                            |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The job batch update operation failed. More details are provided in the response body.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  BatchOperationCreatedResult
- **Return type:**
  BatchOperationCreatedResult

#### Examples

**Update jobs in batch:**

```python
def update_jobs_batch_operation_example() -> None:
    client = CamundaClient()

    result = client.update_jobs_batch_operation(
        data=JobBatchUpdateRequest(
            filter_=JobBatchUpdateRequestFilter(
                type_="my-job-type",
            ),
            changeset=JobBatchUpdateRequestChangeset(
                retries=3,
            ),
        ),
    )

    print(f"Batch operation key: {result.batch_operation_key}")
```

### update_mapping_rule()

```python
async def update_mapping_rule(mapping_rule_id, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Update mapping rule

> Update a mapping rule.

**Parameters:**

| Parameter         | Type                                  | Description                                                        |
| ----------------- | ------------------------------------- | ------------------------------------------------------------------ |
| `mapping_rule_id` | `str`                                 | The unique identifier of a mapping rule. Example: my-mapping-rule. |
| `data`            | `MappingRuleUpdateRequest` \| `Unset` |                                                                    |
| `kwargs`          | `Any`                                 |                                                                    |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. The request to update a mapping rule was denied. More details are provided in the response body.
  - **errors.NotFoundError** – If the response status code is 404. The request to update a mapping rule was denied.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  MappingRuleUpdateResult
- **Return type:**
  MappingRuleUpdateResult

#### Examples

**Update a mapping rule:**

```python
def update_mapping_rule_example(mapping_rule_id: MappingRuleId) -> None:
    client = CamundaClient()

    client.update_mapping_rule(
        mapping_rule_id=mapping_rule_id,
        data=MappingRuleUpdateRequest(
            claim_name="groups",
            claim_value="senior-engineering",
            name="Senior Engineering Mapping",
        ),
    )
```

### update_role()

```python
async def update_role(role_id, *, data, **kwargs)
```

Update role

> Update a role with the given ID.

**Parameters:**

| Parameter | Type                | Description                                      |
| --------- | ------------------- | ------------------------------------------------ |
| `role_id` | `str`               | The unique identifier of a role. Example: admin. |
| `data`    | `RoleUpdateRequest` |                                                  |
| `kwargs`  | `Any`               |                                                  |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.NotFoundError** – If the response status code is 404. The role with the ID is not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  RoleUpdateResult
- **Return type:**
  RoleUpdateResult

#### Examples

**Update a role:**

```python
def update_role_example(role_id: RoleId) -> None:
    client = CamundaClient()

    client.update_role(
        role_id=role_id,
        data=RoleUpdateRequest(name="senior-developer"),
    )
```

### update_tenant()

```python
async def update_tenant(tenant_id, *, data, **kwargs)
```

Update tenant

> Updates an existing tenant.

**Parameters:**

| Parameter   | Type                  | Description                                                     |
| ----------- | --------------------- | --------------------------------------------------------------- |
| `tenant_id` | `str`                 | The unique identifier of the tenant. Example: customer-service. |
| `data`      | `TenantUpdateRequest` |                                                                 |
| `kwargs`    | `Any`                 |                                                                 |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Not found. The tenant was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  TenantUpdateResult
- **Return type:**
  TenantUpdateResult

#### Examples

**Update a tenant:**

```python
def update_tenant_example(tenant_id: TenantId) -> None:
    client = CamundaClient()

    client.update_tenant(
        tenant_id=tenant_id,
        data=TenantUpdateRequest(name="Acme Corp International"),
    )
```

### update_tenant_cluster_variable()

```python
async def update_tenant_cluster_variable(tenant_id, name, *, data, **kwargs)
```

Update a tenant-scoped cluster variable

> Updates the value of an existing tenant-scoped cluster variable.
>
> The variable must exist, otherwise a 404 error is returned.

**Parameters:**

| Parameter   | Type                           | Description                                                                                                           |
| ----------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `tenant_id` | `str`                          | The unique identifier of the tenant. Example: customer-service.                                                       |
| `name`      | `str`                          | The name of a cluster variable. Unique within its scope (global or tenant- specific). Example: feature-flag-checkout. |
| `data`      | `UpdateClusterVariableRequest` |                                                                                                                       |
| `kwargs`    | `Any`                          |                                                                                                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.UnauthorizedError** – If the response status code is 401. The request lacks valid authentication credentials.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. Cluster variable not found
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  ClusterVariableResult
- **Return type:**
  ClusterVariableResult

#### Examples

**Update a tenant cluster variable:**

```python
def update_tenant_cluster_variable_example(tenant_id: TenantId, name: ClusterVariableName) -> None:
    client = CamundaClient()

    result = client.update_tenant_cluster_variable(
        tenant_id=tenant_id,
        name=name,
        data=UpdateClusterVariableRequest(
            value={"key": "updated-tenant-value"},
        ),
    )

    print(f"Updated variable: {result.name}")
```

### update_user()

```python
async def update_user(username, *, data, **kwargs)
```

Update user

> Updates a user.

**Parameters:**

| Parameter  | Type                | Description                                  |
| ---------- | ------------------- | -------------------------------------------- |
| `username` | `str`               | The unique name of a user. Example: swillis. |
| `data`     | `UserUpdateRequest` |                                              |
| `kwargs`   | `Any`               |                                              |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.ForbiddenError** – If the response status code is 403. Forbidden. The request is not allowed.
  - **errors.NotFoundError** – If the response status code is 404. The user was not found.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  UserUpdateResult
- **Return type:**
  UserUpdateResult

#### Examples

**Update a user:**

```python
def update_user_example(username: Username) -> None:
    client = CamundaClient()

    client.update_user(
        username=username,
        data=UserUpdateRequest(
            name="Jane Smith",
            email="jsmith@example.com",
        ),
    )
```

### update_user_task()

```python
async def update_user_task(user_task_key, *, data=<camunda_orchestration_sdk.types.Unset object>, **kwargs)
```

Update user task

> Update a user task with the given key. Updates wait for blocking task listeners on this lifecycle
> transition. If listener processing is delayed beyond the request timeout, this endpoint can return

504. Other gateway timeout causes are also possible. Retry with backoff and inspect listener worker
     availability and logs when this repeats.

**Parameters:**

| Parameter       | Type                               | Description                           |
| --------------- | ---------------------------------- | ------------------------------------- |
| `user_task_key` | `str`                              | System-generated key for a user task. |
| `data`          | `UserTaskUpdateRequest` \| `Unset` |                                       |
| `kwargs`        | `Any`                              |                                       |

- **Raises:**
  - **errors.BadRequestError** – If the response status code is 400. The provided data is not valid.
  - **errors.NotFoundError** – If the response status code is 404. The user task with the given key was not found.
  - **errors.ConflictError** – If the response status code is 409. The user task with the given key is in the wrong state currently. More details are provided in the response body.
  - **errors.InternalServerErrorError** – If the response status code is 500. An internal error occurred while processing the request.
  - **errors.ServiceUnavailableError** – If the response status code is 503. The service is currently unavailable. This may happen only on some requests where the system creates backpressure to prevent the server’s compute resources from being exhausted, avoiding more severe failures. In this case, the title of the error object contains RESOURCE_EXHAUSTED. Clients are recommended to eventually retry those requests after a backoff period. You can learn more about the backpressure mechanism here: [internal processing](../../../components/zeebe/technical-concepts/internal-processing.md#handling-backpressure) .
  - **errors.GatewayTimeoutError** – If the response status code is 504. The request timed out between the gateway and the broker. For these endpoints, this often happens when user task listeners are configured and the corresponding listener job is not completed within the request timeout. Common causes include no available job workers for the listener type, busy or crashed job workers, or delayed job completion. As with any gateway timeout, general timeout causes (for example transient network issues) can also result in a 504 response. Troubleshooting: - verify that job workers for the listener type are running and healthy - check worker logs for crashes, retries, and completion failures - check network connectivity between workers, gateway, and broker - retry with backoff after transient failures - fail without retries if a problem persists
  - **errors.UnexpectedStatus** – If the response status code is not documented.
  - **httpx.TimeoutException** – If the request takes longer than Client.timeout.
- **Returns:**
  None
- **Return type:**
  None

#### Examples

**Update a user task:**

```python
def update_user_task_example(user_task_key: UserTaskKey) -> None:
    client = CamundaClient()

    client.update_user_task(
        user_task_key=user_task_key,
        data=UserTaskUpdateRequest(
            changeset=Changeset(
                due_date=datetime.datetime(2025, 12, 31, 23, 59, 59),
            ),
        ),
    )
```
