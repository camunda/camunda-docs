import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## Secrets

Configure the secret stores and cache used to resolve `camunda.secrets.<name>` references in process variables.

See [Secret resolution](/components/concepts/secret-resolution.md) for the reference syntax and how references are resolved.

:::note
This secret store configuration applies only to Self-Managed. In SaaS, the secret store is provisioned and managed for you, so you don't configure a store type, path, or credentials. Manage secret values on the cluster's **Cluster secrets** tab and reference them as `camunda.secrets.<key>`. See [manage cluster secrets](/components/saas/clusters/manage-secrets.md#reference-connector-secrets-as-camundasecretsname).
:::

`camunda.secrets.*` sets the defaults inherited by every Physical Tenant. Override them per Physical Tenant under `camunda.physical-tenants.<tenant-key>.secrets.*`. See [Validation and constraints](/self-managed/concepts/physical-tenants/configuration-reference.md#validation-and-constraints) in the Physical Tenants configuration reference.

`<id>` is the store identifier and must be `default`. Each Physical Tenant supports exactly one secret store across all store types. For example, configuring both a file store and an AWS store counts as two stores.

Camunda validates this constraint against the merged configuration for each tenant. If a tenant inherits a store, you cannot add another store under a different ID to override it. To override an inherited store, reuse the `default` ID.

A secret name must match `[\p{Alnum}_-]+` and be at most 240 characters to be listed and resolved through `/v2/secrets` (the reference `camunda.secrets.<name>` is capped at 256 characters, and the `camunda.secrets.` prefix takes 16 of those). A period (`.`), such as the one used in a file extension, falls outside the allowed character set. Camunda stores a secret whose name fails either check, but omits it from list results and cannot resolve it by reference.

### File store

The default path below only takes effect once a file store is declared somewhere in the merged configuration. If you don't declare a file store, the Physical Tenant uses a no-op store: it cannot resolve secrets and does not read a directory.

<Tabs>
  <TabItem value="secrets-file-yaml" label="Application properties">

| Property                                | Description                                                                                                                                                                                             | Default value          | Overridable per Physical Tenant |
| :-------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------- | :------------------------------ |
| `camunda.secrets.stores.file.<id>.path` | Path to the directory backing this file-based secret store, once the store is declared. Each file in the directory is one secret: the file name is the secret name and the file contents are the value. | `/etc/camunda/secrets` | Yes                             |

  </TabItem>
  <TabItem value="secrets-file-env" label="Environment variables">

| Property                                | Description                                                                                                                                                                                             | Default value          | Overridable per Physical Tenant |
| :-------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------- | :------------------------------ |
| `CAMUNDA_SECRETS_STORES_FILE_<id>_PATH` | Path to the directory backing this file-based secret store, once the store is declared. Each file in the directory is one secret: the file name is the secret name and the file contents are the value. | `/etc/camunda/secrets` | Yes                             |

  </TabItem>
</Tabs>

### Environment variable store

The environment variable store resolves `camunda.secrets.<name>` references from environment variables with a required prefix. Use it for local, CI, and lightweight setups, as well as Helm installations that pass Kubernetes Secrets as environment variables. With this store, you get centralized secret resolution without an external vault.

At startup, the store reads the node's environment and keeps only variables with the required prefix, stripping the prefix from each name. To change a value, restart the application. A running JVM can't see later changes to its environment, and Kubernetes doesn't update a running container's environment.

Because the store already holds every value in memory, Camunda doesn't put a [secret cache](#secret-cache) in front of it. `camunda.secrets.cache.ttl` and `camunda.secrets.cache.max-size` have no effect on this store. However, Camunda still validates these settings at startup and refuses to start if either value is invalid.

<Tabs>
  <TabItem value="secrets-env-yaml" label="Application properties">

| Property                                 | Description                                                                                                                                                                                                                                                                                                             | Default value | Overridable per Physical Tenant |
| :--------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `camunda.secrets.stores.env.<id>.prefix` | Prefix every secret variable carries: the secret `name` is read from the variable `<prefix><name>`. Mandatory. It must start with a letter, contain only letters, digits, and underscores, and end with an underscore (for example, `APP_SECRET_`). Camunda refuses to start when it's missing, malformed, or reserved. | `-`           | Yes                             |

  </TabItem>
  <TabItem value="secrets-env-env" label="Environment variables">

| Property                                 | Description                                                                                                                                                                                                                                                                                                             | Default value | Overridable per Physical Tenant |
| :--------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `CAMUNDA_SECRETS_STORES_ENV_<id>_PREFIX` | Prefix every secret variable carries: the secret `name` is read from the variable `<prefix><name>`. Mandatory. It must start with a letter, contain only letters, digits, and underscores, and end with an underscore (for example, `APP_SECRET_`). Camunda refuses to start when it's missing, malformed, or reserved. | `-`           | Yes                             |

  </TabItem>
</Tabs>

Use a prefix dedicated to secrets. Any variable that starts with the prefix can be resolved as a secret, so a broad prefix such as `DB_` would also expose unrelated variables such as `DB_PASSWORD`. Reserved prefixes protect only the platform's own settings and credentials.

The trailing underscore ensures the prefix matches only whole name segments. For example, `SECRET_` does not match `SECRETARY_*`. A prefix that stops short of a reserved prefix, such as `CAMUNDA` or `C`, is rejected as malformed.

Camunda refuses to start if the prefix starts with a reserved prefix, ignoring case. The reserved prefixes are:

- `CAMUNDA_`, `ZEEBE_`, `OPERATE_`, `TASKLIST_`, `OPTIMIZE_`, and `IDENTITY_`
- `ELASTICSEARCH_`, `OPENSEARCH_`, and `KEYCLOAK_`
- `SPRING_`, `SERVER_`, `MANAGEMENT_`, and `LOGGING_`
- `JAVA_` and `JDK_`
- `AWS_`, `AZURE_`, `GOOGLE_`, and `KUBERNETES_`

When the prefix is invalid, the startup error starts with `Environment-variable store '<id>' for physical tenant '<tenant-key>' has an invalid <property>.prefix:`, where `<property>` is the store's property path. The rest of the message names the cause:

| Cause                    | Message                                                                                                                                        | Fix                                                                     |
| :----------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| No prefix configured     | `The prefix is missing; it is required so that a secret reference cannot read every environment variable of the node`                          | Set the `prefix` property for the store.                                |
| Prefix format is invalid | `The prefix '<prefix>' is malformed; it must start with a letter, contain only letters, digits and underscores, and end with an underscore`    | Use only letters, digits, and underscores, and end the prefix with `_`. |
| Prefix is reserved       | `The prefix '<prefix>' overlaps the reserved prefix '<reserved>', so a secret reference could read the platform's own settings or credentials` | Choose a prefix that doesn't start with a reserved prefix.              |

The store resolves and lists secrets as follows:

| Behavior                   | Description                                                                                                                                                                                                                                                                                                    |
| :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exact name matching        | A reference resolves only to a variable whose name matches exactly, case included, on every operating system. For example, with the prefix `APP_SECRET_`, `camunda.secrets.API_KEY` resolves `APP_SECRET_API_KEY`, but `APP_SECRET_api_key` doesn't resolve `API_KEY`.                                         |
| Empty values aren't found  | A prefixed variable set to an empty string is treated as not found, not as an empty secret.                                                                                                                                                                                                                    |
| Reference charset          | A name outside the [secret name character set](#secrets), such as `tls.crt`, is an invalid reference and returns no value, even through a backtick-escaped reference in a job. The file store, by contrast, can serve such a name to a job.                                                                    |
| Dashed names               | A dashed name resolves when it's backtick-escaped in the FEEL reference. With the prefix `APP_SECRET_`, `` camunda.secrets.`db-password` `` resolves `APP_SECRET_db-password`.                                                                                                                                 |
| Listing                    | The store lists prefixed variables that have a non-empty value, sorted and without values. `POST /v2/secrets/list` returns each one as a reference without the store prefix, so `APP_SECRET_API_KEY` is listed as `camunda.secrets.API_KEY`. Names that break the [secret naming rules](#secrets) are omitted. |
| Values pass through as set | Multi-line values, such as a PEM certificate, and JSON values resolve exactly as set, including any trailing newline. The file store, by contrast, strips a single trailing newline from each file.                                                                                                            |

:::warning
A secret name containing a dash resolves only if its variable reaches Camunda. The Camunda launch script, `bin/camunda`, runs using the host's `sh`. When `sh` is `dash`, as on Debian and Ubuntu, the shell silently drops variables whose names contain a dash. This affects the distribution, [Camunda 8 Run](/self-managed/quickstart/developer-quickstart/c8run/configuration.md#use-secrets-from-environment-variables) on Linux, and custom images based on Debian or Ubuntu. The official Docker image and Helm chart retain names containing dashes.

A dropped variable is absent from `POST /v2/secrets/list`, and references to it resolve as not found. To avoid this, use only letters, digits, and underscores in secret names. Alternatively, use the [file store](#file-store). Each Physical Tenant supports only one secret store, so switching stores applies to all of the tenant's secrets.
:::

With multiple Physical Tenants, give each tenant its own prefix using `camunda.physical-tenants.<tenant-key>.secrets.stores.env.default.prefix`. If two tenants configure different prefixes and both define `<prefixA>API_KEY` and `<prefixB>API_KEY`, each tenant resolves `API_KEY` only to the value of its own prefixed variable.

Camunda refuses to start if two Physical Tenants configure overlapping prefixes, that is, if one tenant's prefix starts with another's. For example, if one tenant uses `SECRET_` and another uses `SECRET_PT1_`, the first tenant would otherwise resolve the second tenant's `SECRET_PT1_API_KEY` as its own `PT1_API_KEY` secret.

A tenant that inherits the root store has the same prefix as the `default` tenant, which counts as an overlap. Camunda refuses to start unless you override the prefix for each additional tenant. For the exact error message, see [startup error message formats](/self-managed/concepts/physical-tenants/configuration-reference.md#startup-error-message-formats).

The environment is the source of truth: the store resolves and lists secrets but never writes or deletes them. Manage values in the environment, for example with Kubernetes Secrets, systemd, or Docker, and restart to pick up changes. To change a value without downtime, see [rotate environment variable secrets](#rotate-environment-variable-secrets).

As with every store, resolved values stay out of records, runtime state, exported records, and broker logs, but job workers receive them in plaintext. Learn more about [what a job worker receives](/components/concepts/secret-resolution-and-job-activation.md#understand-what-a-job-worker-receives).

#### Configure the environment variable store

Set the prefix and the prefixed secret variables on the Orchestration Cluster process, because the broker resolves secret references. In a multi-node cluster, set the same variables on every node, including nodes that run in `gateway` mode only. Nodes that disagree serve different values, as described in [rotate environment variable secrets](#rotate-environment-variable-secrets). Each example below resolves `camunda.secrets.API_KEY` to the value of `APP_SECRET_API_KEY`.

<Tabs groupId="secrets-env-deployment">
  <TabItem value="secrets-env-jar" label="Manual (JAR)" default>

Declare the store in your `application.yaml`:

```yaml
camunda:
  secrets:
    stores:
      env:
        default:
          prefix: APP_SECRET_
```

Export the secret variables in the shell, service unit, or process manager that starts Camunda, then start it:

```bash
export APP_SECRET_API_KEY="<api-key>"
./bin/camunda
```

To configure the store without editing `application.yaml`, also export `CAMUNDA_SECRETS_STORES_ENV_DEFAULT_PREFIX=APP_SECRET_`.

  </TabItem>
  <TabItem value="secrets-env-docker" label="Docker">

```bash
docker run \
  -e CAMUNDA_SECRETS_STORES_ENV_DEFAULT_PREFIX=APP_SECRET_ \
  -e APP_SECRET_API_KEY="<api-key>" \
  camunda/camunda:<tag>
```

To keep values out of your shell history, pass them with `--env-file` instead.

  </TabItem>
  <TabItem value="secrets-env-compose" label="Docker Compose">

Add the variables to the Orchestration Cluster service:

```yaml
services:
  orchestration:
    image: camunda/camunda:<tag>
    environment:
      CAMUNDA_SECRETS_STORES_ENV_DEFAULT_PREFIX: APP_SECRET_
      APP_SECRET_API_KEY: ${APP_SECRET_API_KEY}
```

Docker Compose substitutes `${APP_SECRET_API_KEY}` from your shell or from a `.env` file next to the Compose file, so the value stays out of the Compose file itself.

  </TabItem>
  <TabItem value="secrets-env-helm" label="Helm">

Pass each value from a Kubernetes Secret as a prefixed environment variable through the `orchestration.env` list:

```yaml
orchestration:
  env:
    - name: CAMUNDA_SECRETS_STORES_ENV_DEFAULT_PREFIX
      value: "APP_SECRET_"
    - name: APP_SECRET_API_KEY
      valueFrom:
        secretKeyRef:
          name: my-app-secrets
          key: api-key
```

This resolves `camunda.secrets.API_KEY` to the `api-key` entry of the `my-app-secrets` Kubernetes Secret.

The chart's `orchestration.secretStore` key configures only the file, AWS, and GCP stores. Don't also configure a store there, because each Physical Tenant supports exactly one store.

  </TabItem>
</Tabs>

With Physical Tenants, set each tenant's prefix with its environment variable form, `CAMUNDA_PHYSICALTENANTS_<TENANT_KEY>_SECRETS_STORES_ENV_DEFAULT_PREFIX`, where `<TENANT_KEY>` is the tenant key in uppercase:

```bash
CAMUNDA_SECRETS_STORES_ENV_DEFAULT_PREFIX=APP_SECRET_DEFAULT_
CAMUNDA_PHYSICALTENANTS_RISKPROD_SECRETS_STORES_ENV_DEFAULT_PREFIX=APP_SECRET_RISKPROD_
APP_SECRET_DEFAULT_API_KEY=<default-tenant-api-key>
APP_SECRET_RISKPROD_API_KEY=<riskprod-api-key>
```

To check which secrets the store loaded, call [`POST /v2/secrets/list`](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-secrets.md#list-secrets). It returns references such as `camunda.secrets.API_KEY`, without the store prefix (`APP_SECRET_`), and never returns values.

#### Rotate environment variable secrets

To rotate a secret in the environment variable store, update its variable on every node, then restart the nodes one at a time. Each node reads its environment only at startup. The broker leading a partition resolves secrets for that partition's jobs from its own environment.

Until every node restarts with the same variables, nodes disagree on a secret's value:

| Node state                       | Effect                                                                                                                                                                                                                                                                          |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Not yet restarted                | Jobs on partitions this broker leads receive the old value.                                                                                                                                                                                                                     |
| Missing the variable             | Jobs on partitions this broker leads fail with a [secret resolution error incident](/components/concepts/secret-resolution-incidents.md#resolve-secret-lookup-failures), because a missing secret is a permanent failure. Jobs on other partitions resolve the secret normally. |
| Runs in `gateway` mode only      | `POST /v2/secrets/list` and `POST /v2/secrets/resolve` answer from this node's environment, so their results don't match what jobs receive.                                                                                                                                     |
| Leadership moves during restarts | Jobs on a partition switch between the old and new value as its leader changes.                                                                                                                                                                                                 |

To rotate a secret without downtime:

1. Issue the new credential in the target system, and keep the old credential valid.
1. Update the prefixed variable on every node, including nodes that run in `gateway` mode only. With Helm, update the Kubernetes Secret referenced in `orchestration.env`.
1. Restart the nodes one at a time, and wait for each node to become healthy before restarting the next.
1. After every node has restarted, revoke the old credential in the target system.

To add or rename a secret, add the new variable to every node and finish the rolling restart before you deploy a process model that references it. Remove the old variable only after no running process instance references it. If a job raised an incident while nodes disagreed, resolve the incident after the restart to retry resolution.

### AWS Secrets Manager store

Configuration for a secret store backed by AWS Secrets Manager. Authentication is always identity-based, via the AWS SDK's default credentials provider chain. No static credentials are accepted at all. Secrets are always read at the `AWSCURRENT` version stage; pinning to a different stage is not supported.

<Tabs>
  <TabItem value="secrets-aws-yaml" label="Application properties">

| Property                                              | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Default value | Overridable per Physical Tenant |
| :---------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `camunda.secrets.stores.aws.<id>.region`              | AWS region for this store. Optional: when omitted, the SDK resolves it from the environment (`AWS_REGION`) or instance metadata.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `-`           | Yes                             |
| `camunda.secrets.stores.aws.<id>.path-prefix`         | Prefix prepended, with no separator inserted, to every reference name to form the AWS secret ID (for example, prefix `camunda/` plus reference `db-password` resolves to secret ID `camunda/db-password`; include the trailing separator here if one is wanted). When omitted, references map to bare secret names. Also applies to `container-secret-id`, since that is itself resolved as an AWS secret ID. Without `container-secret-id`, this prefix also filters what `/v2/secrets` lists: only secrets whose ID starts with it are returned, with the prefix stripped from the listed name. With `container-secret-id` set, listing returns the container secret's own JSON keys instead, unaffected by this prefix. | `-`           | Yes                             |
| `camunda.secrets.stores.aws.<id>.batch-enabled`       | Resolve secrets via AWS's `BatchGetSecretValue` (fewer round-trips) instead of one `GetSecretValue` call per reference. Requires the `secretsmanager:BatchGetSecretValue` IAM action in addition to `GetSecretValue`. Mutually exclusive with `container-secret-id`: configuring both is rejected at startup.                                                                                                                                                                                                                                                                                                                                                                                                              | `false`       | Yes                             |
| `camunda.secrets.stores.aws.<id>.batch-size`          | Maximum number of secret IDs per `BatchGetSecretValue` call; only has an effect when `batch-enabled` is set. Must be between `1` and `20`, which is the AWS limit. Camunda validates this range at startup even when batching is disabled.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `20`          | Yes                             |
| `camunda.secrets.stores.aws.<id>.container-secret-id` | Instead of one AWS secret per reference, treat every reference as a JSON key inside this one named secret. Mutually exclusive with `batch-enabled`: batching fetches several distinct secrets in one call, while a container secret ID means only one secret is ever fetched.                                                                                                                                                                                                                                                                                                                                                                                                                                              | `-`           | Yes                             |

  </TabItem>
  <TabItem value="secrets-aws-env" label="Environment variables">

| Property                                            | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Default value | Overridable per Physical Tenant |
| :-------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `CAMUNDA_SECRETS_STORES_AWS_<id>_REGION`            | AWS region for this store. Optional: when omitted, the SDK resolves it from the environment (`AWS_REGION`) or instance metadata.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_AWS_<id>_PATHPREFIX`        | Prefix prepended, with no separator inserted, to every reference name to form the AWS secret ID (for example, prefix `camunda/` plus reference `db-password` resolves to secret ID `camunda/db-password`; include the trailing separator here if one is wanted). When omitted, references map to bare secret names. Also applies to `container-secret-id`, since that is itself resolved as an AWS secret ID. Without `container-secret-id`, this prefix also filters what `/v2/secrets` lists: only secrets whose ID starts with it are returned, with the prefix stripped from the listed name. With `container-secret-id` set, listing returns the container secret's own JSON keys instead, unaffected by this prefix. | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_AWS_<id>_BATCHENABLED`      | Resolve secrets via AWS's `BatchGetSecretValue` (fewer round-trips) instead of one `GetSecretValue` call per reference. Requires the `secretsmanager:BatchGetSecretValue` IAM action in addition to `GetSecretValue`. Mutually exclusive with `container-secret-id`: configuring both is rejected at startup.                                                                                                                                                                                                                                                                                                                                                                                                              | `false`       | Yes                             |
| `CAMUNDA_SECRETS_STORES_AWS_<id>_BATCHSIZE`         | Maximum number of secret IDs per `BatchGetSecretValue` call; only has an effect when `batch-enabled` is set. Must be between `1` and `20`, which is the AWS limit. Camunda validates this range at startup even when batching is disabled.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `20`          | Yes                             |
| `CAMUNDA_SECRETS_STORES_AWS_<id>_CONTAINERSECRETID` | Instead of one AWS secret per reference, treat every reference as a JSON key inside this one named secret. Mutually exclusive with `batch-enabled`: batching fetches several distinct secrets in one call, while a container secret ID means only one secret is ever fetched.                                                                                                                                                                                                                                                                                                                                                                                                                                              | `-`           | Yes                             |

  </TabItem>
</Tabs>

Without `container-secret-id`, listing and the startup connectivity check use `secretsmanager:ListSecrets`, and resolving uses `GetSecretValue` (plus `BatchGetSecretValue` when `batch-enabled`). With `container-secret-id`, both listing and resolving read only the one container secret via `GetSecretValue`; `ListSecrets` is not needed.

An invalid `batch-size`, configuring both `batch-enabled` and `container-secret-id`, or a client build failure causes startup to fail.

An invalid region, unreachable endpoint, or invalid credentials instead produces a warning at startup. Camunda still creates the store, and the configuration error surfaces on the first resolve or list request. A secret whose value lives only in `secretBinary` (no string value) cannot be resolved and fails with an invalid-reference error.

In container-secret mode, the named secret's value must be a flat JSON object mapping each reference name to a JSON string value, for example `{"db-password": "s3cr3t"}`. Nested objects and arrays are not supported. If the value is invalid JSON or is not a JSON object, every reference fails to resolve and the list request fails.

If a key is missing or has a JSON `null` value, only that reference fails as not found. If a key exists but its value is not a string, only that reference fails as invalid.

### GCP Secret Manager store

Configuration for a secret store backed by GCP Secret Manager. Authentication uses the GCP Application Default Credentials chain. Secrets are always read at the `latest` version; pinning to a specific version is not supported.

<Tabs>
  <TabItem value="secrets-gcp-yaml" label="Application properties">

| Property                                              | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Default value | Overridable per Physical Tenant |
| :---------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `camunda.secrets.stores.gcp.<id>.project-id`          | ID of the GCP project that owns the secrets. Optional when a default project can be resolved from the environment (`GOOGLE_CLOUD_PROJECT`), gcloud's default project, or the compute metadata server, via the Application Default Credentials chain. If none of these sources provides a project ID, startup fails. A missing project ID is a configuration error, not a transient connectivity problem.                                                                                                                                                                                                                                                                                                                                                                                                                          | `-`           | Yes                             |
| `camunda.secrets.stores.gcp.<id>.path-prefix`         | Prefix prepended to every reference name to form the GCP secret ID. Camunda does not insert a separator. For example, the prefix `camunda-` and reference `db-password` resolve to the secret ID `camunda-db-password`. Include a trailing separator in the prefix if needed. When omitted, references map to bare secret IDs. Also applies to `container-secret-id`, since that is itself resolved as a GCP secret ID. Must contain only `[a-zA-Z0-9_-]`; a prefix with any other character is rejected at startup. Without `container-secret-id`, this prefix also filters what `/v2/secrets` lists: only secrets whose ID starts with it are returned, with the prefix stripped from the listed name. With `container-secret-id` set, listing returns the container secret's own JSON keys instead, unaffected by this prefix. | `-`           | Yes                             |
| `camunda.secrets.stores.gcp.<id>.endpoint`            | Secret Manager endpoint override, for example a regional endpoint such as `secretmanager.europe-west1.rep.googleapis.com:443`, or a Private Service Connect endpoint. There is no equivalent property for the AWS store: the AWS SDK picks up an endpoint override from its own environment variables, so none is exposed here, while the GCP client libraries do not, which is why this property exists. When omitted, the default global endpoint is used.                                                                                                                                                                                                                                                                                                                                                                      | `-`           | Yes                             |
| `camunda.secrets.stores.gcp.<id>.container-secret-id` | Instead of one GCP secret per reference, treat every reference as a JSON key inside this one named secret. Must contain only `[a-zA-Z0-9_-]`, the same as `path-prefix`. When set, the combined length of `path-prefix` plus `container-secret-id` must not exceed 255 characters; exceeding it is rejected at startup.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `-`           | Yes                             |

  </TabItem>
  <TabItem value="secrets-gcp-env" label="Environment variables">

| Property                                            | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Default value | Overridable per Physical Tenant |
| :-------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `CAMUNDA_SECRETS_STORES_GCP_<id>_PROJECTID`         | ID of the GCP project that owns the secrets. Optional when a default project can be resolved from the environment (`GOOGLE_CLOUD_PROJECT`), gcloud's default project, or the compute metadata server, via the Application Default Credentials chain. If none of those resolve one either, startup fails outright: a missing project ID is a configuration error, not a transient connectivity problem.                                                                                                                                                                                                                                                                                                                                                                                                               | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_GCP_<id>_PATHPREFIX`        | Prefix prepended, with no separator inserted, to every reference name to form the GCP secret ID (for example, prefix `camunda-` plus reference `db-password` resolves to secret ID `camunda-db-password`; include the trailing separator here if one is wanted). When omitted, references map to bare secret IDs. Also applies to `container-secret-id`, since that is itself resolved as a GCP secret ID. Must contain only `[a-zA-Z0-9_-]`; a prefix with any other character is rejected at startup. Without `container-secret-id`, this prefix also filters what `/v2/secrets` lists: only secrets whose ID starts with it are returned, with the prefix stripped from the listed name. With `container-secret-id` set, listing returns the container secret's own JSON keys instead, unaffected by this prefix. | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_GCP_<id>_ENDPOINT`          | Secret Manager endpoint override, for example a regional endpoint such as `secretmanager.europe-west1.rep.googleapis.com:443`, or a Private Service Connect endpoint. There is no equivalent property for the AWS store: the AWS SDK picks up an endpoint override from its own environment variables, so none is exposed here, while the GCP client libraries do not, which is why this property exists. When omitted, the default global endpoint is used.                                                                                                                                                                                                                                                                                                                                                         | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_GCP_<id>_CONTAINERSECRETID` | Instead of one GCP secret per reference, treat every reference as a JSON key inside this one named secret. Must contain only `[a-zA-Z0-9_-]`, the same as `path-prefix`. When set, the combined length of `path-prefix` plus `container-secret-id` must not exceed 255 characters; exceeding it is rejected at startup.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `-`           | Yes                             |

  </TabItem>
</Tabs>

A missing project ID (above) and a client that fails to build both fail startup outright. An invalid project, unreachable endpoint, or invalid credentials instead causes the connectivity check to log a warning at startup. Camunda still creates the store, and the configuration error surfaces on the first resolve or list request.

GCP secret IDs allow only `[a-zA-Z0-9_-]` and are capped at 255 characters. Both `path-prefix` and `container-secret-id` contribute to secret IDs. An AWS-style `camunda/` prefix contains a slash and therefore produces invalid IDs. For GCP, use a prefix such as `camunda-` instead.

Camunda performs the combined-length check only when `container-secret-id` is set. It does not validate the length of per-reference IDs in flat mode at startup, so an overlong prefix is detected only during resolution.

In container-secret mode, the named secret's value must be a flat JSON object mapping each reference name to a JSON string value, for example `{"db-password": "s3cr3t"}`. Nested objects and arrays are not supported: if the value is not valid JSON, or is JSON but not an object, every reference fails to resolve and listing fails outright rather than returning an empty list. If a key is absent, or present with a JSON `null` value, only that one reference fails, as not found; if a key's value is present but not a string, only that one reference fails, as invalid.

### Azure Key Vault store

The Azure Key Vault store resolves `camunda.secrets.<name>` references from secrets in one Azure Key Vault, so you can keep secret values in Azure instead of copying them into Camunda. It's available only in Self-Managed.

Choose how references map to Azure Key Vault secrets:

| Mode                                           | Use when                                                                                               |
| :--------------------------------------------- | :----------------------------------------------------------------------------------------------------- |
| [One-by-one](#azure-one-by-one-mode) (default) | Each reference is its own Azure Key Vault secret, and the names use only letters, digits, and hyphens. |
| [Container](#azure-container-mode)             | You want fewer Azure Key Vault calls, or names such as `API_KEY` that Azure Key Vault doesn't accept.  |

The store has no setting for a credential. It signs in with an Azure identity instead: a managed identity, AKS workload identity, or a service principal supplied through the standard `AZURE_*` environment variables. Choose a [sign-in method](#sign-in-to-azure-key-vault) before you configure the store. On AKS, use [workload identity](#set-up-azure-workload-identity-on-aks). Secrets are always read at their latest version, and pinning to a specific version isn't supported.

<Tabs>
  <TabItem value="secrets-azure-yaml" label="Application properties">

| Property                                                       | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Default value | Overridable per Physical Tenant |
| :------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `camunda.secrets.stores.azure.<id>.vault-url`                  | URL of the vault that holds the secrets, for example `https://my-vault.vault.azure.net`. Required. Must be an absolute `https://` URL with only a host and an optional port. Any host name is accepted, so private endpoints and sovereign clouds work.                                                                                                                                                                                                                                                                              | `-`           | Yes                             |
| `camunda.secrets.stores.azure.<id>.path-prefix`                | Prefix prepended, with no separator inserted, to every reference name to form the Key Vault secret name. For example, the prefix `camunda-` and the reference `db-password` read the secret `camunda-db-password`. Also applies to `container-secret-id`. Key Vault secret names allow only `[0-9A-Za-z-]`, so use a prefix such as `camunda-` rather than `camunda/`. At most 126 characters. When omitted, references map to bare secret names. In one-by-one mode, this prefix also filters what `POST /v2/secrets/list` returns. | `-`           | Yes                             |
| `camunda.secrets.stores.azure.<id>.container-secret-id`        | Switches the store to [container mode](#azure-container-mode): instead of one Key Vault secret per reference, every reference is a field of this one JSON secret, for example `app-config`. Must contain only `[0-9A-Za-z-]`, and `path-prefix` plus `container-secret-id` must not exceed 127 characters.                                                                                                                                                                                                                           | `-`           | Yes                             |
| `camunda.secrets.stores.azure.<id>.managed-identity-client-id` | Client ID of the user-assigned managed identity to sign in with, for managed identity and workload identity. Set it per Physical Tenant to give each tenant its own identity. When omitted, the store uses the system-assigned identity or the identity the environment provides.                                                                                                                                                                                                                                                    | `-`           | Yes                             |
| `camunda.secrets.stores.azure.<id>.authority-host`             | Microsoft Entra authority host to sign in against, for sovereign clouds, for example `https://login.microsoftonline.us`. Must be an absolute `https://` URL with only a host and an optional port. Applies to service principal and workload identity sign-in. When omitted, the public cloud is used.                                                                                                                                                                                                                               | `-`           | Yes                             |
| `camunda.secrets.stores.azure.<id>.max-retries`                | How many times a throttled or transient request to the vault is retried. Must not be negative.                                                                                                                                                                                                                                                                                                                                                                                                                                       | `3`           | Yes                             |
| `camunda.secrets.stores.azure.<id>.call-timeout`               | Upper bound on one read of the vault, retries and sign-in included. A listing is bounded as a whole, every page included, so listing a large vault can time out. Must be positive.                                                                                                                                                                                                                                                                                                                                                   | `5s`          | Yes                             |
| `camunda.secrets.stores.azure.<id>.attempt-timeout`            | Upper bound on a single HTTP attempt within a read, and on connecting to Microsoft Entra ID or the managed identity endpoint. Must be positive and not longer than `call-timeout`. When omitted, `2s`, or `call-timeout` if that is shorter.                                                                                                                                                                                                                                                                                         | `2s`          | Yes                             |

  </TabItem>
  <TabItem value="secrets-azure-env" label="Environment variables">

| Property                                                    | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Default value | Overridable per Physical Tenant |
| :---------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `CAMUNDA_SECRETS_STORES_AZURE_<id>_VAULTURL`                | URL of the vault that holds the secrets, for example `https://my-vault.vault.azure.net`. Required. Must be an absolute `https://` URL with only a host and an optional port. Any host name is accepted, so private endpoints and sovereign clouds work.                                                                                                                                                                                                                                                                              | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_AZURE_<id>_PATHPREFIX`              | Prefix prepended, with no separator inserted, to every reference name to form the Key Vault secret name. For example, the prefix `camunda-` and the reference `db-password` read the secret `camunda-db-password`. Also applies to `container-secret-id`. Key Vault secret names allow only `[0-9A-Za-z-]`, so use a prefix such as `camunda-` rather than `camunda/`. At most 126 characters. When omitted, references map to bare secret names. In one-by-one mode, this prefix also filters what `POST /v2/secrets/list` returns. | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_AZURE_<id>_CONTAINERSECRETID`       | Switches the store to [container mode](#azure-container-mode): instead of one Key Vault secret per reference, every reference is a field of this one JSON secret, for example `app-config`. Must contain only `[0-9A-Za-z-]`, and `path-prefix` plus `container-secret-id` must not exceed 127 characters.                                                                                                                                                                                                                           | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_AZURE_<id>_MANAGEDIDENTITYCLIENTID` | Client ID of the user-assigned managed identity to sign in with, for managed identity and workload identity. Set it per Physical Tenant to give each tenant its own identity. When omitted, the store uses the system-assigned identity or the identity the environment provides.                                                                                                                                                                                                                                                    | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_AZURE_<id>_AUTHORITYHOST`           | Microsoft Entra authority host to sign in against, for sovereign clouds, for example `https://login.microsoftonline.us`. Must be an absolute `https://` URL with only a host and an optional port. Applies to service principal and workload identity sign-in. When omitted, the public cloud is used.                                                                                                                                                                                                                               | `-`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_AZURE_<id>_MAXRETRIES`              | How many times a throttled or transient request to the vault is retried. Must not be negative.                                                                                                                                                                                                                                                                                                                                                                                                                                       | `3`           | Yes                             |
| `CAMUNDA_SECRETS_STORES_AZURE_<id>_CALLTIMEOUT`             | Upper bound on one read of the vault, retries and sign-in included. A listing is bounded as a whole, every page included, so listing a large vault can time out. Must be positive.                                                                                                                                                                                                                                                                                                                                                   | `5s`          | Yes                             |
| `CAMUNDA_SECRETS_STORES_AZURE_<id>_ATTEMPTTIMEOUT`          | Upper bound on a single HTTP attempt within a read, and on connecting to Microsoft Entra ID or the managed identity endpoint. Must be positive and not longer than `call-timeout`. When omitted, `2s`, or `call-timeout` if that is shorter.                                                                                                                                                                                                                                                                                         | `2s`          | Yes                             |

  </TabItem>
</Tabs>

A missing `vault-url` or any setting that can never work refuses startup with a message naming the property, for example a URL that isn't `https://`, a `path-prefix` or `container-secret-id` with a character outside `[0-9A-Za-z-]`, a name longer than Key Vault allows, a negative `max-retries`, or an `attempt-timeout` longer than `call-timeout`. Camunda makes no call to Azure to validate these settings.

For example, the following configuration reads the secret `camunda-db-password` for the reference `camunda.secrets.db-password`, and lets a second Physical Tenant sign in as its own user-assigned identity against its own vault:

```yaml
camunda:
  secrets:
    stores:
      azure:
        default:
          vault-url: https://camunda-secrets.vault.azure.net
          path-prefix: camunda-
  physical-tenants:
    riskprod:
      secrets:
        stores:
          azure:
            default:
              vault-url: https://riskprod-secrets.vault.azure.net
              managed-identity-client-id: 00000000-0000-0000-0000-000000000000
```

#### Sign in to Azure Key Vault

The store signs in through Microsoft Entra ID with the first of these methods that's available in the environment, in this order:

| Order | Method            | Used when                                                                                                                                                                                                                                                                          |
| :---- | :---------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Service principal | `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, and either `AZURE_CLIENT_SECRET` or `AZURE_CLIENT_CERTIFICATE_PATH` are set. `AZURE_USERNAME` and `AZURE_PASSWORD` are ignored, as they sign in as a person.                                                                                 |
| 2     | Workload identity | `AZURE_TENANT_ID`, `AZURE_FEDERATED_TOKEN_FILE`, and a client ID (`managed-identity-client-id` or `AZURE_CLIENT_ID`) are set. AKS sets these in pods labeled `azure.workload.identity/use: "true"`. See [set up workload identity on AKS](#set-up-azure-workload-identity-on-aks). |
| 3     | Managed identity  | Otherwise. Uses the VM's or pod's system-assigned identity, or the user-assigned identity named by `managed-identity-client-id`.                                                                                                                                                   |

The store falls through to the next method only when a method isn't configured in the environment. A method that is configured but fails, such as a service principal with a wrong secret, fails sign-in instead of signing in as another identity. If a client secret or certificate path is set but `AZURE_TENANT_ID` or `AZURE_CLIENT_ID` is missing, the store logs a warning and ignores the service principal.

The store doesn't use the `DefaultAzureCredential` developer logins: Azure CLI, Azure Developer CLI, Azure PowerShell, and IDE sign-ins are never tried. This prevents a cluster from silently signing in as the person logged in on its host. If none of the three methods is available, sign-in fails.

A service principal is read from the process environment, so every Physical Tenant in the process shares it. To give each tenant its own identity, use workload identity or managed identity and set `managed-identity-client-id` per tenant.

The following examples show what each sign-in method needs. For workload identity, follow [set up Azure workload identity on AKS](#set-up-azure-workload-identity-on-aks).

<Tabs>
  <TabItem value="secrets-azure-signin-sp" label="Service principal">

Set the service principal's credentials as environment variables of the Orchestration Cluster process. To sign in with a certificate instead of a client secret, set `AZURE_CLIENT_CERTIFICATE_PATH` instead of `AZURE_CLIENT_SECRET`.

```bash
AZURE_TENANT_ID=<tenant-id>
AZURE_CLIENT_ID=<application-client-id>
AZURE_CLIENT_SECRET=<client-secret>
CAMUNDA_SECRETS_STORES_AZURE_DEFAULT_VAULTURL=https://camunda-secrets.vault.azure.net
```

  </TabItem>
  <TabItem value="secrets-azure-signin-system-mi" label="System-assigned managed identity">

Enable the system-assigned identity of the Azure resource that runs Camunda, such as a VM or VM scale set, and grant it a [role on the vault](#sign-in-to-azure-key-vault). Configure only the vault, and leave the service principal and workload identity variables unset:

```yaml
camunda:
  secrets:
    stores:
      azure:
        default:
          vault-url: https://camunda-secrets.vault.azure.net
```

  </TabItem>
  <TabItem value="secrets-azure-signin-user-mi" label="User-assigned managed identity">

Assign the user-assigned identity to the Azure resource that runs Camunda, such as a VM or VM scale set, grant it a [role on the vault](#sign-in-to-azure-key-vault), and set its client ID:

```yaml
camunda:
  secrets:
    stores:
      azure:
        default:
          vault-url: https://camunda-secrets.vault.azure.net
          managed-identity-client-id: 00000000-0000-0000-0000-000000000000
```

  </TabItem>
</Tabs>

The identity needs to read the vault's secrets:

| Mode                              | Azure RBAC role                                                  | Access policy secret permissions |
| :-------------------------------- | :--------------------------------------------------------------- | :------------------------------- |
| One-by-one (default)              | `Key Vault Secrets User` on the vault                            | `get` and `list`                 |
| Container (`container-secret-id`) | `Key Vault Secrets User` on the vault or on the container secret | `get`                            |

The store logs one INFO line naming the method when it first signs in, one WARN line naming the method and the reason when sign-in starts failing, and one INFO line when sign-in recovers. Every failed token request, including a background token refresh, increments the [`camunda.secret.store.signin.failures`](/self-managed/operational-guides/monitoring/metrics.md#secret-store-sign-in-metrics) counter. Alert on a sustained increase, as a failing refresh warns you before resolutions start failing. Logs and the metric never contain a token, client secret, or certificate.

When the store is built, it checks once that it can reach the vault, sign in, and read what its mode needs: list the secrets in one-by-one mode, or read the container secret in container mode. The check waits at most `call-timeout`. It logs one INFO line on success or one WARN line naming the cause, such as a wrong vault URL, a firewall rule, or a missing role. The cluster starts either way, and the failure surfaces again on the first resolve or list request.

#### Azure one-by-one mode

By default, each reference is its own Key Vault secret, named `path-prefix` plus the reference name. Each resolved reference reads the latest version of its secret.

| Behavior                   | Description                                                                                                                                                                                                                                                                                                                                                                                                 |
| :------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name mapping               | The name is passed as written, with no case change and no mapping of `_` to `-`. Key Vault names ignore case, so `camunda.secrets.DB-PASSWORD` and `` camunda.secrets.`db-password` `` read the same secret.                                                                                                                                                                                                |
| Key Vault naming limits    | Key Vault secret names allow only letters, digits, and hyphens, up to 127 characters including `path-prefix`. A reference such as `camunda.secrets.API_KEY` can't map to a Key Vault secret and fails as an invalid reference without calling the vault, with a hint to use [container mode](#azure-container-mode).                                                                                        |
| Dashed names               | Key Vault names commonly contain hyphens. Backtick-escape such a name in a FEEL reference, for example `` camunda.secrets.`db-password` ``.                                                                                                                                                                                                                                                                 |
| Empty values aren't found  | A secret with an empty value is reported as not found.                                                                                                                                                                                                                                                                                                                                                      |
| Values pass through as set | A value is returned unchanged.                                                                                                                                                                                                                                                                                                                                                                              |
| Listing                    | `POST /v2/secrets/list` returns every secret whose name starts with `path-prefix`, matched case-insensitively, with the prefix stripped. Listing reads no secret values. Disabled, expired, and not-yet-active secrets are listed too, and so are the secrets that back Key Vault certificates. You can filter references by [status](#azure-secret-state), but the response contains only reference names. |

#### Azure container mode

When you set `container-secret-id`, every reference is a top-level field of one Key Vault secret, named `path-prefix` plus `container-secret-id`. The secret's value must be a flat JSON object of string values, for example:

```json
{ "API_KEY": "<api-key>", "db-password": "<password>" }
```

```yaml
camunda:
  secrets:
    stores:
      azure:
        default:
          vault-url: https://camunda-secrets.vault.azure.net
          container-secret-id: camunda-app-config
```

With this configuration, `camunda.secrets.API_KEY` resolves the `API_KEY` field of the `camunda-app-config` secret.

Use container mode to:

- **Reduce Key Vault calls and cost**: a single read of the container secret serves every reference in a resolution call, instead of one read per reference. Key Vault bills and throttles per operation.
- **Work around Key Vault naming limits**: field names aren't limited by Key Vault's naming rules, so names with underscores, such as `API_KEY`, resolve.

| Situation                                                           | Result                                                                                 |
| :------------------------------------------------------------------ | :------------------------------------------------------------------------------------- |
| The value is not valid JSON or not a JSON object                    | Every reference fails as an invalid reference, and listing fails as store unavailable. |
| A field is missing or `null`                                        | Only that reference fails as not found.                                                |
| A field's value is not a string                                     | Only that reference fails as an invalid reference.                                     |
| The container secret is disabled, expired, not yet active, or empty | Every reference is refused as not found, as in one-by-one mode.                        |
| The container secret is missing                                     | Every reference fails as not found, and listing fails as store unavailable.            |

Listing reads the container secret once and returns its top-level field names. A disabled or empty container secret lists no fields. Error messages name the container secret, never its content.

Azure Key Vault limits a secret value to [25 KB](https://learn.microsoft.com/en-us/azure/key-vault/secrets/about-secrets), so the whole JSON object, with every field, must fit in 25 KB. Azure Key Vault rejects a larger value when you write it, so an oversized container secret never reaches Camunda. If your values don't fit, use one-by-one mode, where the limit applies to each secret separately.

#### Azure secret state

Key Vault itself refuses to return a disabled secret. It treats a secret's expiry and activation dates as informational, and still returns an expired or not-yet-active secret, so the store enforces those dates. The store refuses to resolve a secret that is:

- **Disabled** in Key Vault.
- **Expired**: its expiry date is at or before the current time.
- **Not yet active**: its activation date is in the future.

A refused secret fails as not found, and the store's log message names the reason. Dates are compared with the clock of the node reading the vault. A value that was cached before its secret expired or was disabled can still be served until the cache entry expires, at the latest after [`camunda.secrets.cache.ttl`](#secret-cache).

You can filter references by status with the [status filter](/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-secrets.md#filter-by-status) of `POST /v2/secrets/list`, but the response contains only reference names. The Azure Key Vault store is the only store that reports states. Listing and resolution apply the same rules, with these caveats:

- `ACTIVE` means the store doesn't report the secret as disabled, expired, or not yet active. It doesn't guarantee that the value resolves: an empty value, or a container field that isn't a string, is listed as `ACTIVE` and still fails to resolve.
- In container mode, Key Vault refuses to return a disabled secret's value, so a disabled container secret lists no fields at all, and a `DISABLED` filter returns an empty list. An empty result there doesn't mean that nothing is disabled.

#### Rotate Azure Key Vault secrets

To rotate a secret, add a new version of it in Azure Key Vault. The store always reads the latest version, so you don't need to restart Camunda or change its configuration. In container mode, the new version of the container secret must contain the whole JSON object, including the fields you don't change.

Each node caches resolved values in its own memory, so nodes pick up the new version independently of each other. A node keeps serving the previous value until its cache entry expires, at the latest [`camunda.secrets.cache.ttl`](#secret-cache) after the value was cached. Keep the previous credential valid in the system it grants access to for at least that long before you revoke it.

Disabling an earlier version has no effect on resolution, as the store never reads it. Disabling the latest version makes the whole secret resolve as not found, with no fallback to an earlier version.

#### Azure errors and retries

The store maps Key Vault's answers to the same error codes as every other store:

| Key Vault answer                                                                                                                  | Result                                                                                                                                                                                                                         |
| :-------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Secret not found, empty, disabled, expired, or not yet active                                                                     | Not found.                                                                                                                                                                                                                     |
| `403 Forbidden`                                                                                                                   | Access denied. The store logs one WARN line naming the role the identity may lack. In `POST /v2/secrets/resolve`, this is reported as `UNREADABLE`, since `ACCESS_DENIED` there always means the caller lacks `SECRET:REVEAL`. |
| `400 Bad Request`, or a name Key Vault can't hold                                                                                 | Invalid reference.                                                                                                                                                                                                             |
| A 403 from the vault's firewall or private endpoint rules, a failed sign-in, any other answer, or no answer within `call-timeout` | Store unavailable. The broker [retries the store with backoff](/components/concepts/secret-resolution-and-job-activation.md), and `POST /v2/secrets/resolve` and `POST /v2/secrets/list` fail the whole request.               |

Only transient failures are retried: throttling (`408`, `429`), server errors (`500`, `502`, `503`, `504`), network errors, and timeouts. They're retried at most `max-retries` times with a jittered backoff that honors `Retry-After`. The waits between retries must fit in half of `call-timeout`; otherwise, the vault's answer is reported instead of waited out. A rejected sign-in, and answers such as `403` or `404`, are never retried.

Like every store, the Azure Key Vault store keeps resolved values out of Camunda's stored data: records, runtime state, exported records, and broker logs contain only the `camunda.secrets.<name>` placeholder, which is also what Operate shows. Error messages and logs never contain a secret value. A job worker receives resolved values in plaintext. Learn more about [what a job worker receives](/components/concepts/secret-resolution-and-job-activation.md#understand-what-a-job-worker-receives).

#### Set up Azure workload identity on AKS

This guide configures the Azure Key Vault store on Azure Kubernetes Service (AKS) with [Microsoft Entra Workload ID](https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview), so no credential is stored in the cluster. The Orchestration Cluster's Kubernetes service account is federated with a user-assigned managed identity that can read the vault.

Prerequisites:

- An AKS cluster and the Azure CLI, signed in with permissions to update the cluster, create identities, and assign roles on the vault.
- A Key Vault that uses Azure RBAC for its permission model.
- The Camunda Helm chart, with `orchestration.secretStore` left unset.

1. Set the variables used in the following steps:

   ```bash
   export RESOURCE_GROUP="<resource-group>"
   export AKS_CLUSTER="<aks-cluster>"
   export KEY_VAULT="<key-vault-name>"
   export IDENTITY_NAME="camunda-secrets"
   export NAMESPACE="camunda"
   export SERVICE_ACCOUNT="camunda-orchestration"
   ```

1. Enable the OIDC issuer and workload identity on the cluster, and read the issuer URL:

   ```bash
   az aks update --resource-group "$RESOURCE_GROUP" --name "$AKS_CLUSTER" \
     --enable-oidc-issuer --enable-workload-identity

   export OIDC_ISSUER="$(az aks show --resource-group "$RESOURCE_GROUP" --name "$AKS_CLUSTER" \
     --query oidcIssuerProfile.issuerUrl --output tsv)"
   ```

1. Create a user-assigned managed identity:

   ```bash
   az identity create --resource-group "$RESOURCE_GROUP" --name "$IDENTITY_NAME"

   export IDENTITY_CLIENT_ID="$(az identity show --resource-group "$RESOURCE_GROUP" \
     --name "$IDENTITY_NAME" --query clientId --output tsv)"
   export IDENTITY_PRINCIPAL_ID="$(az identity show --resource-group "$RESOURCE_GROUP" \
     --name "$IDENTITY_NAME" --query principalId --output tsv)"
   ```

1. Grant the identity the `Key Vault Secrets User` role on the vault:

   ```bash
   az role assignment create --role "Key Vault Secrets User" \
     --assignee-object-id "$IDENTITY_PRINCIPAL_ID" --assignee-principal-type ServicePrincipal \
     --scope "$(az keyvault show --name "$KEY_VAULT" --query id --output tsv)"
   ```

1. Federate the identity with the Orchestration Cluster's service account:

   ```bash
   az identity federated-credential create --name camunda-orchestration \
     --identity-name "$IDENTITY_NAME" --resource-group "$RESOURCE_GROUP" \
     --issuer "$OIDC_ISSUER" \
     --subject "system:serviceaccount:${NAMESPACE}:${SERVICE_ACCOUNT}" \
     --audience api://AzureADTokenExchange
   ```

1. Configure the Helm chart to use the service account, label the pods for workload identity, and declare the store:

   ```yaml
   orchestration:
     serviceAccount:
       enabled: true
       name: camunda-orchestration
       annotations:
         azure.workload.identity/client-id: "<identity-client-id>"
     podLabels:
       azure.workload.identity/use: "true"
     extraConfiguration:
       - file: secret-store.yaml
         content: |
           camunda:
             secrets:
               stores:
                 azure:
                   default:
                     vault-url: https://<key-vault-name>.vault.azure.net
   ```

   Replace `<identity-client-id>` with the value of `$IDENTITY_CLIENT_ID`, and `<key-vault-name>` with the value of `$KEY_VAULT`. The service account name must match the `--subject` of the federated credential.

1. Install or upgrade the release, then check the Orchestration Cluster logs for the sign-in and startup check lines:

   ```text
   Azure Key Vault store 'default' of physical tenant 'default' for 'https://<key-vault-name>.vault.azure.net' signed in with WorkloadIdentityCredential (workload identity, client ID <identity-client-id>)
   Azure Key Vault store 'default' of physical tenant 'default' can list its secrets at 'https://<key-vault-name>.vault.azure.net'
   ```

To give another Physical Tenant its own identity, repeat steps 3 to 5 for a new identity and vault, using the same service account as the subject, and set `managed-identity-client-id` for that tenant as shown in the [example above](#azure-key-vault-store).

### Secret cache

One cache is created per configured store. The [environment variable store](#environment-variable-store) is the exception: it holds its values in memory, so these settings don't apply to it.

<Tabs>
  <TabItem value="secrets-cache-yaml" label="Application properties">

| Property                         | Description                                                                                                                                                                                                                                                                                                                                                          | Default value | Overridable per Physical Tenant |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `camunda.secrets.cache.ttl`      | How long a resolved secret is served from the cache before it is fetched from the store again, so a secret rotated in the store is picked up without a restart. Must be at least `1m` and a whole number of minutes; a shorter or fractional value is rejected at startup.                                                                                           | `20m`         | Yes                             |
| `camunda.secrets.cache.max-size` | Maximum number of secrets held in each store's cache. Once reached, caching another secret evicts one already held; which one is the cache implementation's choice. This limit applies to each cache independently. The maximum number of cached secret entries across all stores is the number of configured stores multiplied by this value. Must be at least `1`. | `1000`        | Yes                             |

  </TabItem>
  <TabItem value="secrets-cache-env" label="Environment variables">

| Property                        | Description                                                                                                                                                                                                                                                                                                                                                                             | Default value | Overridable per Physical Tenant |
| :------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ | :------------------------------ |
| `CAMUNDA_SECRETS_CACHE_TTL`     | How long a resolved secret is served from the cache before it is fetched from the store again, so a secret rotated in the store is picked up without a restart. Must be at least `1m` and a whole number of minutes; a shorter or fractional value is rejected at startup.                                                                                                              | `20m`         | Yes                             |
| `CAMUNDA_SECRETS_CACHE_MAXSIZE` | Maximum number of secrets held in each store's cache. When the cache reaches this limit, caching another secret evicts an existing entry. The cache implementation determines which entry to evict. This is a per-cache limit, not a budget shared across stores, so the worst-case memory footprint is the number of configured stores multiplied by this value. Must be at least `1`. | `1000`        | Yes                             |

  </TabItem>
</Tabs>

### Concurrency

Applies only to a store whose cost scales with the number of names requested (for example, AWS Secrets Manager without `batch-enabled`, which issues one `GetSecretValue` call per name, or the Azure Key Vault store in one-by-one mode, which reads one secret per name). A store that resolves a whole request in a single call, such as the file store, the environment variable store, or a store using `container-secret-id`, takes no permit and isn't limited by it.

<Tabs>
  <TabItem value="secrets-concurrency-yaml" label="Application properties">

| Property                          | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Default value                      | Overridable per Physical Tenant |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------- | :------------------------------ |
| `camunda.secrets.max-concurrency` | Maximum number of concurrent backend calls in flight for such a store, shared by every such store this Physical Tenant configures. Lower it to help stay within a provider's rate limit (for example, an AWS Secrets Manager or GCP Secret Manager API quota); the bound approximates rather than guarantees this, since a request that resolves in a single call takes no permit and isn't counted. Raising the value above what a single request can use has no further effect. Must be at least `1`. | `max(8, 2 × available processors)` | Yes                             |

  </TabItem>
  <TabItem value="secrets-concurrency-env" label="Environment variables">

| Property                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Default value                      | Overridable per Physical Tenant |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------- | :------------------------------ |
| `CAMUNDA_SECRETS_MAXCONCURRENCY` | Maximum number of concurrent backend calls in flight for such a store, shared by every such store this Physical Tenant configures. Lower it to help stay within a provider's rate limit (for example, an AWS Secrets Manager or GCP Secret Manager API quota); the bound approximates rather than guarantees this, since a request that resolves in a single call takes no permit and isn't counted. Raising the value above what a single request can use has no further effect. Must be at least `1`. | `max(8, 2 × available processors)` | Yes                             |

  </TabItem>
</Tabs>
