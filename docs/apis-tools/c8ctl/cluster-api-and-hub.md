---
id: cluster-api-and-hub
title: "Generated API commands"
sidebar_label: "Generated API commands"
description: "Use the c8ctl cluster-api and hub commands to call any Camunda 8 Orchestration Cluster API or Camunda Hub Public API operation from the terminal."
---

<!-- This page is maintained in the c8ctl repository (https://github.com/camunda/c8ctl, in docs/) and
     is synced to camunda-docs automatically. Do not edit it in camunda-docs — changes will be
     overwritten. Edit the source in the c8ctl repo instead. -->

Besides the curated commands such as `c8 list process-instances`, `c8ctl` generates one command for every operation of two REST APIs:

| Command             | API                       | Generated from                                                                                                               | Connection                                                                          |
| ------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `c8ctl cluster-api` | Orchestration Cluster API | `specMetadata` of [`@camunda8/orchestration-cluster-api`](https://www.npmjs.com/package/@camunda8/orchestration-cluster-api) | Active profile, session, and `CAMUNDA_*` environment (as for every cluster command) |
| `c8ctl hub`         | Camunda Hub Public API    | `specMetadata` of [`@camunda8/hub-api`](https://www.npmjs.com/package/@camunda8/hub-api)                                     | `CAMUNDA_HUB_ADDRESS` and API client credentials from the environment               |

The commands are built at runtime from the SDK catalogues, so an SDK upgrade adds new operations without a `c8ctl` code change. `hub-api` is the name of the SDK package; the command is `c8ctl hub`.

Use a curated command when one exists: it has friendlier flags, output tables, and validation. Use `cluster-api` or `hub` for everything else.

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
- `--dry-run` prints the request instead of sending it.

## Discover operations

```bash
c8ctl cluster-api --help                          # every command, one line each
c8ctl cluster-api process-instance --help         # the verbs of one resource
c8ctl cluster-api process-instance get --help     # usage, HTTP method and path, operation ID, minimum Camunda version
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
c8ctl cluster-api refresh --from-cluster              # the spec the connected cluster serves (/v3/api-docs)
c8ctl hub refresh --spec https://example.com/hub.json # Hub: a spec file or URL
c8ctl cluster-api refresh --reset                     # use the SDK catalog again
```

`--ref` clones the spec directory of camunda/camunda (`--repo` for another repository) and needs `git`. c8ctl builds the catalog with the same naming rules as the SDKs and caches it in its data directory (`catalogs/<namespace>/catalog.json`). A refresh replaces the cache atomically: a failed refresh leaves the previous catalog in place. If the cache is unreadable, c8ctl warns and uses the SDK catalog.

`--help` shows where the catalog comes from, and marks the commands that the installed SDK does not know with `(new)`; `catalog` reports the same in its `catalog` key and with `"inSdk": false`. c8ctl still sends every operation the SDK knows through the SDK. A new operation goes out as a plain HTTP request to the profile's REST address, with the profile's credentials, custom headers and `exactBaseUrl` setting and the active tenant as the default, and `--dry-run` previews it. A query parameter of a new operation named like a `refresh` flag (`spec`, `reset`, `ref`, `repo`, `from-cluster`) gets a `query-` prefix too. Refresh and reset regenerate installed shell completions. Commands use the operation-level metadata only: the minimum Camunda version of a new field is not shown yet.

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

Pass query parameters as flags:

```bash
c8ctl cluster-api variables search --body '{}' --truncateValues true --dry-run
```

```json
{
  "dryRun": true,
  "command": "cluster-api variables search",
  "method": "POST",
  "url": "http://localhost:8080/v2/variables/search?truncateValues=true",
  "body": {}
}
```

Upload files to a multipart operation:

```bash
c8ctl cluster-api deployment create --file order.bpmn --file order.dmn
```

Call Camunda Hub:

```bash
export CAMUNDA_HUB_ADDRESS=https://hub.example.com
c8ctl hub workspaces search --body '{}'
c8ctl hub workspace get <workspaceKey>
```

## Output

A response with a JSON body prints as JSON. XML and text responses, such as `cluster-api process-definition-xml get`, print raw. Binary responses, such as `cluster-api document get`, are written as bytes to standard output, so redirect them to a file. An operation without a response body prints a success message.

Because the shape of a response is the API's own, it is not reshaped into tables. Pipe it to `jq` or another JSON tool.

## Connection and authentication

### `cluster-api`

`cluster-api` resolves the cluster like every other cluster command: `--profile`, then the active profile (`c8 use profile`), then `CAMUNDA_*` environment variables, then the default `local` profile (`http://localhost:8080/v2`). See [Credential resolution](getting-started.md#credential-resolution) and [Profile management](getting-started.md#profile-management).

```bash
c8ctl --profile prod cluster-api authentication get
```

The tenant resolves as described in [Tenant resolution](getting-started.md#tenant-resolution). When the operation takes a `tenantId` in its body, `c8ctl` fills it in from the resolved tenant unless you set it in `--body`. For example, with the default tenant `t1`, `cluster-api process-instance create --body '{"processDefinitionId":"order-process"}' --dry-run` previews a body of `{"processDefinitionId":"order-process","tenantId":"t1"}`.

### `hub`

`hub` does not use profiles or the session. It reads the Hub SDK's environment variables:

| Variable                                     | Purpose                                                                  |
| -------------------------------------------- | ------------------------------------------------------------------------ |
| `CAMUNDA_HUB_ADDRESS`                        | Hub address; `/api/v2` is appended. Defaults to `http://localhost:8088`. |
| `CAMUNDA_HUB_ADDRESS_EXACT`                  | Set to `true` to use the address as given, without appending `/api/v2`.  |
| `CAMUNDA_CLIENT_ID`, `CAMUNDA_CLIENT_SECRET` | API client credentials (OAuth client credentials grant).                 |
| `CAMUNDA_OAUTH_URL`                          | Token endpoint.                                                          |
| `CAMUNDA_HUB_TOKEN_AUDIENCE`                 | Token audience.                                                          |

A `401` response means Hub did not accept the credentials. A `403` means the API client lacks access.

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
