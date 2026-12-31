---
id: cluster-api-and-hub
title: "Generated API commands"
sidebar_label: "Generated API commands"
description: "Use the c8ctl cluster-api, hub and console commands to call any Camunda 8 Orchestration Cluster API, Camunda Hub Public API or Camunda Console API operation from the terminal."
---

<!-- This page is maintained in the c8ctl repository (https://github.com/camunda/c8ctl, in docs/) and
     is synced to camunda-docs automatically. Do not edit it in camunda-docs — changes will be
     overwritten. Edit the source in the c8ctl repo instead. -->

Besides the curated commands such as `c8 list process-instances`, `c8ctl` generates one command for every operation of three REST APIs:

| Command             | API                                       | Generated from                                                                                                               | Connection                                                                           |
| ------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `c8ctl cluster-api` | Orchestration Cluster API                 | `specMetadata` of [`@camunda8/orchestration-cluster-api`](https://www.npmjs.com/package/@camunda8/orchestration-cluster-api) | Active profile, session, and `CAMUNDA_*` environment (as for every cluster command)  |
| `c8ctl hub`         | Camunda Hub Public API                    | `specMetadata` of [`@camunda8/hub-api`](https://www.npmjs.com/package/@camunda8/hub-api)                                     | `CAMUNDA_HUB_ADDRESS` and API client credentials from the environment                |
| `c8ctl console`     | Camunda Console API (SaaS administration) | the operation catalogue and `specMetadata` of [`@camunda8/console-api`](https://www.npmjs.com/package/@camunda8/console-api) | `CAMUNDA_CONSOLE_CLIENT_ID` and `CAMUNDA_CONSOLE_CLIENT_SECRET` from the environment |

The commands are built at runtime from the SDK catalogues, so an SDK upgrade adds new operations without a `c8ctl` code change. `hub-api` is the name of the SDK package; the command is `c8ctl hub`.

Use a curated command when one exists: it has friendlier flags, output tables, and validation. Use `cluster-api`, `hub` or `console` for everything else.

## Command shape

```text
c8ctl cluster-api <resource> <verb> [positionals] [flags]
c8ctl hub         <resource> <verb> [positionals] [flags]
```

- The resource is the noun the operation acts on, for example `process-instance` or `process-instances`. By convention, searches are on the plural (`process-instances search`) and operations on one item by key are on the singular (`process-instance get <key>`); check `--help` for the exact name.
- Path parameters are positionals, in path order.
- Query parameters are flags with the parameter's name, for example `--truncateValues`. A query parameter whose name collides with a c8ctl flag gets a `query-` prefix: `history-backups list --query-verbose true` sets the `verbose` query parameter, while `--verbose` turns on c8ctl's diagnostics.
- `--body` takes the request body as a JSON object, or `@<file>` to read it from a file.
- Multipart operations take files from flags: `--file` for `cluster-api` (repeatable for `deployment create` and `documents create`; `document create` takes exactly one `--file`), and repeatable `--readme` and `--template` for `hub catalog-assets ingest`.
- `--dry-run` prints the request instead of sending it. Its `url` shows only the scheme, host and path: the user info, the query, path parameters (`;name=value`) and the fragment are left out, names and values alike, so the preview cannot print a credential. A URL that cannot be split into those parts is shown as `<URL not shown>`. The request sent keeps the full URL.

## Discover operations

```bash
c8ctl cluster-api --help                          # every command, one line each
c8ctl cluster-api process-instance --help         # the verbs of one resource, each with HTTP method, path and minimum Camunda version
c8ctl cluster-api process-instance get --help     # usage, HTTP method and path, operation ID, minimum Camunda version, parameters
c8ctl cluster-api catalog                         # the whole catalog as JSON
```

`hub` works the same way: `c8ctl hub --help`, `c8ctl hub workspace --help`, `c8ctl hub catalog`.

`--help` for one command prints its usage line, the HTTP method and path, the SDK operation ID, and the Camunda version that introduced it:

```text
c8ctl cluster-api process-instance get <processInstanceKey>

  Get process instance
  GET /process-instances/{processInstanceKey}  (operation getProcessInstance)
  Available from Camunda 8.8
```

`--help --json` (or `--help` in JSON output mode) prints the same information as JSON. For one command, its entry also has `parameters`, `bodyFields` and, when known, `response` (the response field tree).

The SDKs' spec metadata carries the request and response schemas and the parameter descriptions, so `--help` shows each parameter's description and example and, when known, the response field tree. Each top-level field of a JSON request body is also a flag: `--<field>`: a string, number or boolean field takes its value, an object or array field takes JSON; a field named like a `c8ctl` flag or a query parameter gets a `body-` prefix. The field flags are merged into the request body; when you also pass `--body`, a field set in `--body` wins over the same field flag. Extensions, which are read from a full OpenAPI document, work the same way (see [Extensions](extensions.md)).

When the spec states the Camunda version that added a request body field (`x-properties-added-in-version`) or a parameter (`x-added-in-version`), `--help` shows it beside the field, for example `--jobLeaseToken <string>  string  (Camunda 8.10+)`, and `--help --json` has it as `addedInVersion` on the entry of `parameters` and `bodyFields`. A nested field is listed under its body field by dotted path, for example `changeset.priority  (Camunda 8.10+)`, when it is newer than its operation and than the nearest enclosing field that states a version. `--help --json` of an operation lists them as `nestedBodyFieldsAddedInVersion` (dotted field path to version). In `catalog`, each command has `bodyFieldsAddedInVersion` (dotted field path to version, nested fields included), and each query flag its `addedInVersion`. When a `cluster-api` command uses a field (nested fields and array items included) or query parameter (as a flag or a positional) that is newer than the cluster (its `gatewayVersion` from `/topology`, read only when such a field is used), c8ctl warns before it sends the request, for example `body field 'jobLeaseToken' needs Camunda 8.10 or later; the cluster runs 8.9.0. It may reject or ignore it.`

`catalog` prints a JSON object with the keys `command`, `commands`, and `excluded`. Each entry of `commands` has `command`, `aliases`, `operationId`, `method`, `path`, `summary`, `positionals`, `flags`, `audience`, and `addedInVersion`:

```bash
c8ctl cluster-api catalog | jq -r '.commands[] | select(.operationId == "searchIncidents") | [.command, .method, .path] | @tsv'
```

```text
cluster-api incidents search	POST	/incidents/search
```

The catalog is the machine-readable source for scripts and agents, and it matches the catalog c8ctl uses: the installed SDK's, or a refreshed one (see below). The [command reference](command-reference.md) lists every generated command of the installed SDKs in a table, and is generated from the same catalogs.

## Refresh the catalog from a newer API spec

A Camunda release can add API operations before c8ctl ships an SDK that knows them. `refresh` rebuilds the catalog from a newer spec, so the new operations become commands without upgrading c8ctl:

```bash
c8ctl cluster-api refresh                             # camunda/camunda at main
c8ctl cluster-api refresh --ref stable/8.10           # a branch, tag or commit
c8ctl cluster-api refresh --spec ./rest-api.yaml      # a spec file or http(s) URL
c8ctl cluster-api refresh --from-cluster              # the Orchestration Cluster API spec the connected cluster serves (/v3/api-docs/Orchestration Cluster API)
c8ctl hub refresh --spec https://example.com/hub.json # Hub: a spec file or URL
c8ctl cluster-api refresh --reset                     # use the SDK catalog again
```

`--from-cluster` looks for the spec under the path of the REST address first (for `https://host/core/v2`, under `https://host/core/v3/api-docs/…`), then at the root of the host. Any failure under the path (404, 401, 403, 5xx, or a document that is not the API group) moves on to the root; the path's error is reported only when the root fails too.

`--ref` clones the spec directory of camunda/camunda (`--repo` for another repository) and needs `git`. c8ctl builds the catalog with the same naming rules as the SDKs and caches it in its data directory (`catalogs/<namespace>/catalog.json`). A refresh replaces the cache atomically: a failed refresh leaves the previous catalog in place. If the cache is unreadable, c8ctl warns and uses the SDK catalog.

`--help` shows where the catalog comes from, and marks the commands that the installed SDK does not know with `(new)`; `catalog` reports the same in its `catalog` key and with `"inSdk": false`. c8ctl still sends every operation the SDK knows through the SDK. A new operation goes out as a plain HTTP request to the profile's REST address, with the profile's credentials, custom headers and `exactBaseUrl` setting and the active tenant as the default, and `--dry-run` previews it. A query parameter of a new operation named like a `refresh` flag (`spec`, `reset`, `ref`, `repo`, `from-cluster`) gets a `query-` prefix too. Refresh and reset regenerate installed shell completions. A refreshed catalog carries the request fields and their minimum Camunda versions too, so the field-level versions below cover new fields as well.

## Examples

Preview a request without a cluster; every example below also works without `--dry-run` against a reachable cluster:

```bash
c8ctl cluster-api process-instance get 2251799813685249 --dry-run
```

```json
{
  "dryRun": true,
  "command": "cluster-api process-instance get",
  "method": "GET",
  "url": "http://localhost:8080/v2/process-instances/2251799813685249"
}
```

Search with a request body, inline or from a file:

```bash
c8ctl cluster-api process-instances search --body '{"filter":{"state":"ACTIVE"},"page":{"limit":5}}'
c8ctl cluster-api process-instances search --body @query.json
```

Pass query parameters as flags (the preview leaves the query out; the request sent carries `truncateValues=true`):

```bash
c8ctl cluster-api variables search --body '{}' --truncateValues true --dry-run
```

```json
{
  "dryRun": true,
  "command": "cluster-api variables search",
  "method": "POST",
  "url": "http://localhost:8080/v2/variables/search",
  "body": {}
}
```

Upload files to a multipart operation:

```bash
c8ctl cluster-api deployment create --file order.bpmn --file order.dmn
```

Call Camunda Hub:

```bash
export CAMUNDA_HUB_ADDRESS=https://hub.camunda.io
# The organization API client block from Console (Organization management > API):
export CAMUNDA_CONSOLE_CLIENT_ID=<client id>
export CAMUNDA_CONSOLE_CLIENT_SECRET=<client secret>
export CAMUNDA_OAUTH_URL=https://login.cloud.camunda.io/oauth/token
export CAMUNDA_CONSOLE_OAUTH_AUDIENCE=api.cloud.camunda.io
c8ctl hub workspaces search --body '{}'
c8ctl hub workspace get <workspaceKey>
```

## Output

A response with a JSON body prints as JSON. XML and text responses, such as `cluster-api process-definition-xml get`, print raw. Binary responses, such as `cluster-api document get`, are written as bytes to standard output, so redirect them to a file. An operation without a response body prints a success message.

Because the shape of a response is the API's own, it is not reshaped into tables. Pipe it to `jq` or another JSON tool, or select fields with `--fields`: a dotted path keeps the nesting and applies to each element of an array on its way, and when every path selects inside a list response's `items`, the other top-level fields (such as `page`) are kept:

```bash
c8ctl cluster-api process-instances search --body '{}' --fields=items.processInstanceKey,items.state
```

With `--dry-run`, `--fields` selects from the preview only when it names a preview field (`method`, `url`, `body`, …); fields meant for the response leave the preview whole.

## Connection and authentication

### `cluster-api`

`cluster-api` resolves the cluster like every other cluster command: `--profile`, then the active profile (`c8 use profile`), then `CAMUNDA_*` environment variables, then the default `local` profile (`http://localhost:8080/v2`). See [Credential resolution](getting-started.md#credential-resolution) and [Profile management](getting-started.md#profile-management).

```bash
c8ctl --profile prod cluster-api authentication get
```

The tenant resolves as described in [Tenant resolution](getting-started.md#tenant-resolution). When the operation takes a `tenantId` in its body, `c8ctl` fills it in from the resolved tenant unless you set it in `--body`. For example, with the default tenant `t1`, `cluster-api process-instance create --body '{"processDefinitionId":"order-process"}' --dry-run` previews a body of `{"processDefinitionId":"order-process","tenantId":"t1"}`.

### `hub`

`hub` does not use profiles or the session. It reads the Hub SDK's environment variables. Hub's SaaS Public API needs an **organization API client**. Create one in Console under Organization management > API and export the block Console shows. Plain `NAME=value` assignments stay in the shell and are not seen by `c8ctl`: use `export` (as below) or prefix a single command (`CAMUNDA_HUB_ADDRESS=https://hub.camunda.io ... c8ctl hub ...`). When `CAMUNDA_HUB_ADDRESS` is not set, `hub` prints the address it falls back to on stderr:

```bash
export CAMUNDA_HUB_ADDRESS=https://hub.camunda.io
export CAMUNDA_CONSOLE_CLIENT_ID=<client id>
export CAMUNDA_CONSOLE_CLIENT_SECRET=<client secret>
export CAMUNDA_OAUTH_URL=https://login.cloud.camunda.io/oauth/token
export CAMUNDA_CONSOLE_BASE_URL=https://api.cloud.camunda.io   # the Console API, not Hub; ignored
export CAMUNDA_CONSOLE_OAUTH_AUDIENCE=api.cloud.camunda.io
```

| Variable                                                     | Purpose                                                                                                        |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `CAMUNDA_HUB_ADDRESS`                                        | Hub address; `/api/v2` is appended. Defaults to `http://localhost:8088`. SaaS Hub is `https://hub.camunda.io`. |
| `CAMUNDA_HUB_ADDRESS_EXACT`                                  | Set to `true` to use the address as given, without appending `/api/v2`.                                        |
| `CAMUNDA_CONSOLE_CLIENT_ID`, `CAMUNDA_CONSOLE_CLIENT_SECRET` | Organization API client from Console. Used in preference to `CAMUNDA_CLIENT_*`.                                |
| `CAMUNDA_CONSOLE_OAUTH_AUDIENCE`                             | Token audience for the Console client (an explicit `CAMUNDA_HUB_TOKEN_AUDIENCE` wins).                         |
| `CAMUNDA_CLIENT_ID`, `CAMUNDA_CLIENT_SECRET`                 | Fallback API client credentials, used when no Console client is set (for example on Self-Managed).             |
| `CAMUNDA_OAUTH_URL`                                          | Token endpoint.                                                                                                |
| `CAMUNDA_HUB_TOKEN_AUDIENCE`                                 | Token audience.                                                                                                |

The Hub SDK chooses the credential set as a whole: with both `CAMUNDA_CONSOLE_CLIENT_ID` and `CAMUNDA_CONSOLE_CLIENT_SECRET` set it uses the Console client; with neither it uses `CAMUNDA_CLIENT_*` as before. Setting only one of the Console pair is a configuration error. Cluster commands read only `CAMUNDA_CLIENT_*` and ignore the Console set, so one shell can hold a cluster client and an organization client at the same time. `--verbose` names the set `hub` used, never its values; with `CAMUNDA_AUTH_STRATEGY=NONE` it says that no authentication is used, as the SDK sends no credentials then.

`CAMUNDA_CONSOLE_BASE_URL` is the Console API and is never used as the Hub address: when it is set and `CAMUNDA_HUB_ADDRESS` is not, `hub` fails and says so.

A `401` response means Hub did not accept the credentials; on SaaS, a cluster API client does not work for Hub. A `403` means the API client lacks access.

### `console`

`console` does not use profiles or the session, and profiles have no Console section. It reads a Console API client from the environment. Create one in Console under Organization > Administration API:

```bash
export CAMUNDA_CONSOLE_CLIENT_ID=<client id>
export CAMUNDA_CONSOLE_CLIENT_SECRET=<client secret>
c8ctl console clusters get
```

| Variable                                                     | Purpose                                                                   |
| ------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `CAMUNDA_CONSOLE_CLIENT_ID`, `CAMUNDA_CONSOLE_CLIENT_SECRET` | Console API client. Required.                                             |
| `CAMUNDA_CONSOLE_OAUTH_AUDIENCE`                             | Token audience. Defaults to `api.cloud.camunda.io`.                       |
| `CAMUNDA_CONSOLE_OAUTH_URL` (or `CAMUNDA_OAUTH_URL`)         | Token endpoint. Defaults to `https://login.cloud.camunda.io/oauth/token`. |
| `CAMUNDA_CONSOLE_BASE_URL`                                   | Console API address. Defaults to `https://api.cloud.camunda.io`.          |

`--dry-run` previews the request without credentials. It does not validate the input: the live call checks the request body against the Console API schema before sending it, so it may reject a request the preview showed. A `401` response means Console did not accept the credentials; a `403` means the API client lacks the scope for the operation.

## Errors

Invalid input fails before any request is sent and exits with code `1`:

- `Unknown cluster-api command: <words>. Run 'c8ctl cluster-api --help' for the list.`
- `Missing <processInstanceKey> for 'cluster-api process-instance get'. Usage: ...`
- `'<command>' does not take --<flag>`: the flag is a query parameter of a different operation.
- `--body is not valid JSON: ...` or `--body must be a JSON object`.

Requests that fail at the connection or server print `Failed to cluster-api` (or `hub`) followed by the cause, for example `fetch failed (https://zeebe.example.com/)`, and exit with code `1`. Run with `--verbose` for details.

## Next steps

- [Command reference](command-reference.md): every generated command and its operation ID.
- [Cluster inspection and process management](cluster-inspection.md): curated commands for common tasks.
- [Getting started](getting-started.md): profiles, credentials, and output modes.
