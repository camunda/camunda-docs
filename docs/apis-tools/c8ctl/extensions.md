---
id: extensions
title: "Extend c8ctl with OpenAPI extensions"
sidebar_label: "Extensions"
description: "Point c8ctl at an OpenAPI spec to get a command namespace for any HTTP API, without writing a plugin."
---

<!-- This page is maintained in the c8ctl repository (https://github.com/camunda/c8ctl, in docs/) and
     is synced to camunda-docs automatically. Do not edit it in camunda-docs — changes will be
     overwritten. Edit the source in the c8ctl repo instead. -->

An extension turns an OpenAPI 3 spec (JSON or YAML) into a `c8ctl` command namespace at runtime. Each operation becomes `c8ctl <name> <resource> <verb>`, named by the same rules as the `cluster-api` and `hub` commands: path parameters are positionals, query parameters are flags, and `--body` takes the request body as JSON (or `@file`).

```bash
c8ctl extension add billing --spec https://billing.example.com/openapi.json
c8ctl billing --help
c8ctl billing invoices search --status open
c8ctl billing invoice get 42
c8ctl billing invoice create --body '{"amount": 3}' --dry-run
```

## Add an extension

```bash
c8ctl extension add <name> --spec <url|file|/root-relative> [--base-url URL] [--profile NAME] [--force]
```

`--spec` is one of:

- an **http(s) URL**: the spec is downloaded; the API is the spec's `servers[0].url`, resolved against the spec URL. A server on another host than the spec is rejected unless you name it with `--base-url`, so a downloaded spec cannot send your credentials elsewhere.
- a **file**: the spec is read from disk; its `servers[0].url` must be absolute (or pass `--base-url`).
- a **root-relative path** (`/v2/openapi.json`): the spec is served by the host of a profile. Requests go to that host too, so the extension follows the profile you select (`--profile`, else the active profile, else the profile it was added with).

`--base-url` overrides where requests go. `--profile` makes requests carry that profile's credentials (OAuth, basic or bearer); without it, requests carry no credentials, except for a root-relative spec, which uses the selected profile. `--profile` on any extension command overrides the profile for that call. A URL or file extension never picks up the active profile: `list --check` and `update` use the profile it was added with.

A spec may name request-body fields as positionals with `x-cli.positional`. Ending the last entry in `...` (for example `positional: [issues...]`, ADR 0068 of the x-cli projection) makes it variadic: it takes all remaining arguments and sends them as a JSON array in that body field, so `c8ctl <name> start batch o/r#1 o/r#2` sends `{"issues": ["o/r#1", "o/r#2"]}`. Help shows it as `<issues>...`; at least one argument is required unless the field's own flag (`--issues '["o/r#1"]'`) is given, and that flag wins over the arguments. The field must be a request-body array, and only the last positional may carry the marker; otherwise `extension add` rejects the spec. `--dry-run` keeps its meaning: print the request, send nothing.

Operations whose command words, positionals or query parameter names are not plain words (letters, digits, `.`, `_`, `-`) get no command, so a spec cannot inject shell code into the completion scripts.

Operator operations follow d8ctl's rule: an operation whose `x-cli` block marks it `audience: operator`, or one excluded from MCP (`x-mcp: { exclude: true }`) without an `x-cli` block, is hidden from help, completion and `c8ctl catalog`, and refused unless you pass `--operator`. `--operator` is a boolean switch on every extension command: with it, `c8ctl <name> --help --operator` and `c8ctl catalog --operator` list these operations marked `[operator]`, and `c8ctl <name> <resource> <verb> --operator` runs one. It is a deliberate-intent gate, not authorization: the server still authorizes the call. (`extension add --operator` is no longer needed and has no effect.) `x-cli: { exclude: true }` removes an operation.

An extension command sends its request body as a JSON object (`--body`, sent as `application/json`). Operations whose request body it cannot build get no command: a body offered only as another media type (multipart, form, XML, binary, text, or a vendor JSON type such as `application/merge-patch+json`), or a JSON body whose schema accepts no object (such as an array, a string, an `enum`/`const` without an object value, a `not` that excludes every object, or an `allOf`/`anyOf`/`oneOf` no branch of which allows an object, a `oneOf` with two branches that each accept every object, a required property that is forbidden — set to `false`, or missing from `properties` when `additionalProperties` is `false` — or `minProperties`/`maxProperties` no object can meet). An operation that also accepts a JSON object body, including through a media range such as `application/*` or `*/*`, keeps its command. When the content map has several matching keys, an exact `application/json` key decides, then `application/json` with parameters, then `application/*`, then `*/*`; the order of the keys does not matter.

`--help` on an extension command shows the parameters (with description and example), the top-level request body fields, and the response field tree, all read from the spec (`$ref`s resolved; a recursive schema stops where it repeats, also through an inline `allOf`/`oneOf`/`anyOf`; a field tree holds at most 8 levels and 500 fields). Each top-level body field is also a flag, `--<field>`: a string, number or boolean field takes its value, an object or array field takes JSON. The flags are merged into the request body, and a field also set in `--body` takes the `--body` value. A field named like a `c8ctl` flag or a query parameter gets a `body-` prefix (`--body-help`). An integer beyond ±9007199254740991 (`Number.MAX_SAFE_INTEGER`), given in a flag or in `--body`, is refused rather than rounded when it has more than 15 significant digits once trailing zeroes are dropped (such as `9007199254740992` or `9007199254740993`); ±9007199254740991 itself is sent exactly. The bound is `Number.MAX_SAFE_INTEGER`, not the int64 range: send a larger exact integer (such as an int64 key) as a string. A literal with at most 15 (such as `10000000000000000` or `1e20`) is accepted and sent as the nearest number, printed in JSON's own form (`1e20` goes out as `100000000000000000000`). A literal too large to be a finite number (`1e400`) is refused. An extension added before this release gets them when it is added again (`c8ctl extension add <name> --spec <spec> --force`) or updated after its spec changes.

```bash
c8ctl billing invoice create --amount 3 --lines '[{"sku":"a"}]' --dry-run
```

The name must be lowercase letters, digits and dashes, and cannot be a `c8ctl` command (for example `list`, `deploy`, `hub`), a plugin command, or an existing extension (pass `--force` to replace it).

## Per-profile endpoints

An extension's API need not share the engine profile's host or credentials. A profile can carry its own endpoint, and optionally its own credentials, for each extension, so switching profiles moves the engine and every extension together:

```bash
# prod reaches nwf on its own host, as its own OAuth client
c8ctl extension set-endpoint nwf --profile prod --base-url https://nwf.example.com/app/api \
  --clientId nwf-cli --clientSecret … --oAuthUrl https://login.example.com/token --audience nwf
# prod-tunnel reaches it under the engine's host
c8ctl extension set-endpoint nwf --profile prod-tunnel --base-url /console/app-view/Workforce/app/api
c8ctl extension unset-endpoint nwf --profile prod   # back to the extension's own endpoint
```

`--base-url` is an http(s) URL or a root-relative path on the profile's host; without it the entry keeps the extension's own endpoint and only changes credentials. Credential flags (`--clientId`, `--clientSecret`, `--audience`, `--oAuthUrl`, `--scope`, `--username`, `--password`, `--header`, or `--no-auth` for none) replace the profile's credentials for that extension; without them the entry inherits the profile's. Without `--profile`, the active profile is changed. The entries are stored in `profiles.json` under the profile's `extensions` key.

A call resolves its profile and endpoint in this order:

1. the selected profile (`--profile`, else the active profile), when it has an entry for the extension;
2. otherwise, for a root-relative spec, the selected profile's host (else the profile the extension was added with), with that profile's credentials;
3. otherwise, for a URL or file spec, the extension's own API, with the credentials of `--profile`, else of the profile it was added with.

A relative endpoint on a profile without a usable REST address fails with "profile X has no endpoint for extension Y" and sends nothing. So does a malformed entry (e.g. a hand-edited `profiles.json` with a non-string `baseUrl`): c8ctl never falls back to another endpoint; replace the entry with `set-endpoint` or remove it with `unset-endpoint`. `extension list` shows the profile an extension was added with (`Added with`) and, for the selected profile, the effective profile and endpoint; `--all-profiles` also lists every profile's entry (without secrets), marking a malformed one. The spec cache stays global, keyed by name; `extension list --check` compares the cached spec with its source.

## List, check and update

```bash
c8ctl extension list            # installed extensions
c8ctl extension list --check    # also ask each spec source whether it changed
c8ctl extension update billing  # fetch the spec again and regenerate the commands
c8ctl extension update --all
```

`--check` reports `current`, `changed`, or `error` per extension; with `--dry-run` it downloads nothing. `update` keeps the old commands when the new spec is invalid. A spec counts as `changed` when its bytes change, or when the same bytes now resolve to another API base URL (for example a relative server behind a redirect that now goes elsewhere); a redirect to a URL whose query rotates, such as a signed download link, does not change it.

## Remove an extension

```bash
c8ctl extension remove billing
```

This deletes the cached spec and removes the extension's commands from help and shell completion.

## Storage

Extensions are cached under `extensions/<name>/` in the c8ctl data directory (see [Configuration Files](https://github.com/camunda/c8ctl#configuration-files)). Commands run from the cache, without fetching the spec. Updates are written to a new directory and switched atomically, so a running command never sees a half-written extension.
