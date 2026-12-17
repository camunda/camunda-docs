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
c8ctl extension add <name> --spec <url|file|/root-relative> [--base-url URL] [--profile NAME] [--operator] [--force]
```

`--spec` is one of:

- an **http(s) URL**: the spec is downloaded; the API is the spec's `servers[0].url`, resolved against the spec URL. A server on another host than the spec is rejected unless you name it with `--base-url`, so a downloaded spec cannot send your credentials elsewhere.
- a **file**: the spec is read from disk; its `servers[0].url` must be absolute (or pass `--base-url`).
- a **root-relative path** (`/v2/openapi.json`): the spec is served by the host of a profile. Requests go to that host too, so the extension follows the profile you select (`--profile`, else the active profile, else the profile it was added with).

`--base-url` overrides where requests go. `--profile` makes requests carry that profile's credentials (OAuth, basic or bearer); without it, requests carry no credentials, except for a root-relative spec, which uses the selected profile. `--profile` on any extension command overrides the profile for that call. A URL or file extension never picks up the active profile: `list --check` and `update` use the profile it was added with.

Operations whose command words, positionals or query parameter names are not plain words (letters, digits, `.`, `_`, `-`) get no command, so a spec cannot inject shell code into the completion scripts.

Operations whose `x-cli` block marks them `audience: operator` are hidden unless you add the extension with `--operator`. `x-cli: { exclude: true }` removes an operation.

The name must be lowercase letters, digits and dashes, and cannot be a `c8ctl` command (for example `list`, `deploy`, `hub`), a plugin command, or an existing extension (pass `--force` to replace it).

## List, check and update

```bash
c8ctl extension list            # installed extensions
c8ctl extension list --check    # also ask each spec source whether it changed
c8ctl extension update billing  # fetch the spec again and regenerate the commands
c8ctl extension update --all
```

`--check` reports `current`, `changed`, or `error` per extension; with `--dry-run` it downloads nothing. `update` keeps the old commands when the new spec is invalid.

## Remove an extension

```bash
c8ctl extension remove billing
```

This deletes the cached spec and removes the extension's commands from help and shell completion.

## Storage

Extensions are cached under `extensions/<name>/` in the c8ctl data directory (see [Configuration Files](https://github.com/camunda/c8ctl#configuration-files)). Commands run from the cache, without fetching the spec. Updates are written to a new directory and switched atomically, so a running command never sees a half-written extension.
