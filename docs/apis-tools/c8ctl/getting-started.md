---
id: getting-started
title: "Camunda 8 CLI"
description: "Use the Camunda 8 CLI (c8ctl) to inspect your Camunda 8 clusters, deploy resources, and manage process automation from the terminal."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";
import PageDescription from '@site/src/components/PageDescription';

<!-- This page is maintained in the c8ctl repository (https://github.com/camunda/c8ctl, in docs/) and
     is synced to camunda-docs automatically. Do not edit it in camunda-docs — changes will be
     overwritten. Edit the source in the c8ctl repo instead. -->

<PageDescription />

## About

The Camunda 8 CLI (`c8ctl`) is a minimal-dependency command-line tool for Camunda 8. It is built on top of the [`@camunda8/orchestration-cluster-api`](https://www.npmjs.com/package/@camunda8/orchestration-cluster-api) TypeScript SDK and provides two equivalent bin aliases: `c8ctl` and `c8`.

The CLI is designed for developers who need fast, scriptable access to a Camunda 8 cluster during development and testing. It supports both Camunda 8 SaaS and Self-Managed environments.

Use the CLI to:

- Inspect running clusters — list process instances, user tasks, incidents, and jobs.
- Deploy BPMN, DMN, and form resources, optionally watching for file changes.
- Manage profiles for multiple clusters, including profiles imported from Camunda Modeler.
- Extend the CLI with custom plugins.

## Prerequisites

- **Node.js 22.20.0+ (Node 22) or 24.5.0+** (required for native TypeScript support and post-quantum TLS key exchange)

## Install

Install the CLI globally from npm:

```bash
npm install @camunda8/cli -g
```

After installation, both `c8ctl` and `c8` are available as commands in your terminal. The two commands are equivalent, and the examples in these docs use `c8`. If another `c8` command takes precedence in your `PATH`, such as the `c8` code coverage tool, use `c8ctl` instead.

## Guided setup

`c8 setup` runs a wizard that sets up a complete local development environment in one pass: it starts a local [Camunda 8 Run](/self-managed/quickstart/developer-quickstart/c8run.md) cluster (downloading it on first run), installs [Camunda Desktop Modeler](/components/modeler/desktop-modeler/install-the-modeler.md), scaffolds the Rocket Launch example, deploys and runs it, and configures AI assistant tooling (MCP connections and Camunda skills). Nothing is installed without your say.

```bash
c8 setup          # interactive wizard
c8 setup --yes    # set up the defaults, without prompting
```

Before it asks what to set up, the wizard lists what is already on the machine: downloaded Camunda 8 Run versions, whether a local cluster is running, a c8ctl-installed Desktop Modeler, and detected AI tools. A healthy cluster on the default ports (also one c8ctl did not start) and an installed Modeler are reused, not installed again, and their steps end in `[REUSED]`.

Each step announces its title and ends in `[SUCCESS]`, `[REUSED]`, `[WARNING]`, `[ERROR]`, or `[SKIPPED]`. Skipped steps include a reason and a command to complete them later; for example, setup reports `c8ctl skills install` when no supported AI coding harness is detected, and `c8ctl mcp install --profile local` or `c8ctl mcp install --docs` when no MCP client is detected. Warnings and skips are non-fatal; only errors make setup exit nonzero. The final summary reports completed, skipped, warning, and failed steps, and “What’s next” includes skipped work. The blueprint project and the cluster MCP connection need the local cluster — deselect the cluster and both options are disabled. A browser window opens when the local cluster reports healthy; the docs MCP connection asks you to sign in in a browser on first use.

Before the first step, setup checks what the selected components need: writable directories (the c8ctl data directory, the Camunda 8 Run cache, the blueprint project, and the MCP and skills configuration directories), the download and GitHub hosts, and GitHub CLI 2.95.0 or later for the skills. Each problem is printed with a fix, such as `C8RUN_CACHE_DIR`, `HTTPS_PROXY` with `NODE_USE_ENV_PROXY=1`, or `NODE_EXTRA_CA_CERTS`. The wizard asks whether to continue; `--yes` continues. Without a suitable GitHub CLI, only the skills step is skipped. The checks work the same on Windows, where they create a test directory to detect ACL restrictions.

A run without a selection (piped output, CI) installs nothing unless you pass `--yes`. Setup always uses the Rocket Launch example; it does not ask you to choose a blueprint. `--json` prints the plan without executing it, and `--dry-run` previews it. A re-run reuses finished work where possible; the deploy, process start, and skills install repeat by design. The exit code is `0` when selected steps succeed, are skipped with follow-up instructions, or complete with warnings (or nothing was installed for lack of a go-ahead). It is `1` when arguments fail validation or a step fails — unrelated steps still run, while their dependents and the deploy finale are skipped. Ctrl+C ends the wizard by signal (`130` on POSIX shells).

### Re-running and recovery

Re-run `c8ctl setup` after a failure or an interruption: finished work is reused. A failed step prints the command that retries it alone, and Ctrl+C during a step prints the same for the interrupted step:

- `c8ctl cluster start` — the local cluster
- `c8ctl modeler install` — Desktop Modeler
- `c8ctl skills install` — AI assistant skills
- `c8ctl mcp install --profile local` or `c8ctl mcp install --docs` — MCP servers

Use `--modeler` / `--no-modeler` to force or skip the Desktop Modeler step regardless of the selection, and `--docs-mcp` to include the docs MCP connection (off unless selected or flagged).

### Remove what setup installed

`--remove` shows the setup-managed MCP entries, Camunda skills, a CLI-managed Desktop Modeler installation, the marker-listed blueprint files, and the local cluster before removing them:

```bash
c8 setup --remove                        # preview what would be removed
c8 setup --remove --yes                  # remove without prompting
```

Confirm in the interactive prompt or pass `--yes` in non-interactive use; `--json` and `--dry-run` print only the removal preview. `--remove` cannot be combined with `--modeler`, `--no-modeler`, or `--docs-mcp`. Removal delegates to the owning commands — `c8ctl cluster stop --purge` followed by `c8ctl cluster purge`/`delete` per installed version (the cluster is stopped, and its runtime data and downloaded binaries are deleted — setup-deployed process state goes with the runtime data), `c8ctl mcp uninstall`, `c8ctl skills uninstall`, and `c8ctl modeler uninstall`. Local edits in skill folders and listed blueprint files are removed; untracked blueprint files are kept. The cluster step removes every cached Camunda 8 Run installation — including versions downloaded before or outside setup — together with their runtime data. Removal exits `0` when every requested action succeeds and `1` if any action fails; the other removal actions still run.

## Manage Camunda Desktop Modeler

`c8 modeler` installs, updates, and removes [Camunda Desktop Modeler](/components/modeler/desktop-modeler/install-the-modeler.md) on macOS, Windows, and Linux:

```bash
c8 modeler install             # install the latest stable release
c8 modeler update              # update to the latest stable release
c8 modeler uninstall --dry-run # preview removal
```

On macOS, the installer uses Homebrew when available and otherwise downloads the Camunda-signed release into `/Applications` (or `~/Applications` when `/Applications` is not writable). On Windows, it uses winget and registers file types and a Start Menu shortcut. On Linux (x64), it installs into `/usr/bin` as root and registers file types with Modeler's bundled support scripts. `update` reuses the same installation method, and `uninstall` removes a c8ctl-managed installation (`modeler remove` remains a compatibility alias).

## Quick start with a local cluster

The CLI includes a built-in `cluster` command that downloads and manages a local [Camunda 8 Run](/self-managed/quickstart/developer-quickstart/c8run.md) instance. This is the fastest way to get a cluster running for development.

### Start a cluster

```bash
# Start with the latest stable version (default)
c8 cluster start

# Start with a specific version
c8 cluster start 8.9.0-alpha5

# Start using a version alias
c8 cluster start stable
c8 cluster start alpha

# Start with a major.minor version (rolling release)
c8 cluster start 8.8
```

The CLI automatically downloads the correct binary for your platform, caches it locally, launches the cluster in the background, and waits for it to become healthy.

### Stop the cluster

```bash
c8 cluster stop
```

### Check cluster status

```bash
c8 cluster status
```

Reports whether a cluster is running, including connection details.

If `cluster start` exits nonzero while Camunda or connector processes survive,
status reports **`running after failed startup`**. Review the startup error or
c8run logs, then run `c8 cluster stop` before retrying. A responding shared health
endpoint does not mean every physical tenant is ready. The original startup exit
code is preserved; stopping clears the failure record, and a successful restart
replaces any stale failure state.
This includes readiness timeouts after c8run itself exits successfully, which
make `cluster start` exit 1. A retry while processes survive without an active
marker also exits 1; stop those processes before starting again.

**`running (untracked)`** means processes are alive without an active CLI
marker and the startup outcome is unknown. Use `c8 cluster stop` to recover,
including when an installation directory was replaced or deleted while running.
For an untracked cluster, `c8 cluster stop` runs Camunda 8 Run's own stop.
c8ctl does not signal processes that it cannot prove it started. If any
survive, the command exits 1 and prints their PIDs with a `kill` (or `taskkill`
on Windows) command to stop them manually.
JSON status (`c8 cluster status --json`) includes the same `status` and `recovery`
guidance.

### View cluster logs

```bash
c8 cluster logs
```

Streams log output from the running cluster.

### Manage cached versions

```bash
# List locally cached versions and available aliases
c8 cluster list

# List all versions available on the remote download server
c8 cluster list-remote

# Download a version without starting it
c8 cluster install 8.8

# Remove a locally cached version
c8 cluster delete 8.8

# Delete a version's runtime data but keep the binary (the next start is fresh)
c8 cluster purge 8.8

# Or stop the running cluster and purge its runtime data in one step
c8 cluster stop --purge
```

### Manage secrets

`c8 cluster secrets` forwards to the `secrets` command of the c8run binary that the CLI already downloads and manages. The CLI adds no storage of its own and never sees a secret value: `set` prompts for the value without echoing it (or reads exactly one value from stdin with `--stdin`), and the store is c8run's, shared across versions and projects for the current OS user.

```bash
# Store a secret — prompts, no-echo
c8 cluster secrets set OPENAI_API_KEY

# List secret names (values are never shown)
c8 cluster secrets list

# Import multiple secrets from a dotenv file
c8 cluster secrets import .env.secrets

# Delete a secret without an interactive prompt
c8 cluster secrets delete OPENAI_API_KEY --yes

# Target a specific installed version instead of the running/highest one
c8 cluster secrets --c8-version 8.10 list
```

Everything after `secrets` is passed to c8run unchanged, so any verb or flag c8run supports works here too, including ones added after this was written. Run `c8 cluster secrets help` for c8run's own help. The CLI handles `--help` itself, so `--help` does not show c8run's help. This requires a c8run build that includes the `secrets` command; older cached versions print a hint if it is missing. Until then, or as an ephemeral alternative for a single run, pass secrets as environment variables when starting instead:

```bash
SECRET_OPENAI_API_KEY=sk-... c8 cluster start
```

### Local physical tenants

Physical tenants are isolated engines inside one local Camunda process, each with its own data, users, secrets, and Connectors runtime. Use Camunda 8 Run 8.10.5+ for the physical tenant selection and listing behavior described here. `cluster install 8.10` downloads the latest 8.10 distribution; `cluster start` reuses the cached installation. Run `c8 cluster physical-tenants help` to inspect the available options.

```bash
# Install a supporting distribution, then save physical tenants without starting Java
c8 cluster install 8.10
c8 cluster physical-tenants --c8-version 8.10 add sales
c8 cluster physical-tenants --c8-version 8.10 add hr --username alice
# c8run prompts for alice's password; automation can use --password-stdin

# Start default plus all saved physical tenants
c8 cluster start 8.10
c8 cluster physical-tenants list

# One start only: overrides the saved physical tenant selection without changing it
c8 cluster stop
c8 cluster start 8.10 --physical-tenants sales,hr

# Manage a physical tenant's own secrets
c8 cluster secrets --physical-tenant sales set OPENAI_API_KEY
c8 cluster secrets --physical-tenant sales import .env.secrets
c8 cluster secrets --physical-tenant sales delete OPENAI_API_KEY --yes

# Removing a physical tenant keeps its data; restart to apply the change
c8 cluster physical-tenants remove sales --yes
c8 cluster physical-tenants path
c8 cluster physical-tenants help

# Stop default and all physical tenants
c8 cluster stop
```

`cluster physical-tenants` delegates to c8run, which owns physical tenant validation, password prompting, persistence, configuration, and readiness checks. It also supports `reset --yes` and `add <id> --no-connectors`. `remove` and `reset` ask for confirmation; non-interactive use requires `--yes`. `--physical-tenants` is start-only, accepts comma-separated IDs, and can be repeated. The startup output includes per-physical-tenant endpoints and readiness. A failed physical tenant can leave healthy engines running; the command returns a failure and `c8 cluster stop` stops the surviving processes.

Selecting saved physical tenants preserves their dedicated credentials and `--no-connectors` settings. Unsaved IDs use the startup login and Connectors defaults. `--disable-connectors` disables all connector runtimes. Selection leaves the saved configuration unchanged; unreadable or invalid saved configuration prevents locally managed startup.

`c8 cluster physical-tenants list` shows effective startup settings for active physical tenants and saved settings for stopped or pending physical tenants. Active IDs absent from the saved configuration appear as `active (not saved)`. Login and Connectors settings are `unknown` if legacy startup metadata doesn't record them.

Management commands select an explicit leading `--c8-version`, otherwise the running cluster's version, otherwise the highest locally installed version. They never download a distribution automatically. Keep the same version selected when configuring and starting a cluster. Both secrets and physical-tenant commands preserve c8run's output and exit status; `--json` does not convert that output to JSON. Use the `help` subcommand for c8run help, because `--help` belongs to the CLI. `--dry-run` previews these delegated calls and cluster starts without launching c8run or reading stdin.

`C8RUN_TENANTS_FILE` selects the saved physical tenants file; `C8RUN_SECRETS_DIR` selects the default secrets directory. Relative values and secret import filenames are resolved against the caller's working directory, including on startup. Without overrides, c8run's per-OS-user defaults apply. Each physical tenant's secret directory is a sibling under `tenant-secrets/<id>`. Both `--physical-tenant <id>` and `--physical-tenant=<id>` are supported. The CLI adds no physical tenant or secret store of its own.

Physical tenant IDs contain lowercase letters and digits. With the bundled H2 or other RDBMS storage, IDs are limited to eight characters. Removing and re-adding an ID restores its data, including its existing users. Each enabled physical tenant's Connectors runtime uses another JVM and port. See the [physical-tenant documentation](/self-managed/concepts/physical-tenants/index.md) for prerequisites and limitations.

#### Inspect a physical tenant with a profile

Physical tenants use a distinct REST base path. For a physical tenant using the default `demo` login:

```bash
c8 add profile local-sales \
  --baseUrl=http://localhost:8080/physical-tenants/sales/v2 \
  --username=demo --password=demo \
  --exactBaseUrl
c8 --profile local-sales list process-definitions
```

Configure the profile's authentication to match a dedicated physical tenant login when used. Existing `create tenant`, `list tenants`, and `use tenant` commands manage or select **logical tenants inside an engine**; they do not create or select physical engines. Profiles select the physical tenant's API endpoint. No profiles are created or switched automatically by `cluster physical-tenants`.

### Version aliases

The `stable` and `alpha` aliases are resolved from the [Camunda Download Center](https://downloads.camunda.cloud/release/camunda/c8run/) and cached locally:

| Alias    | Resolves to                                              |
| :------- | :------------------------------------------------------- |
| `stable` | Highest minor release that is GA (for example, 8.10)     |
| `alpha`  | Highest minor release overall (for example, 8.10-alpha0) |

When no version is specified, `c8 cluster start` defaults to `stable`.

`c8 cluster start` uses the cached alias mapping; `c8 cluster install <alias>` refreshes it from the download server. When a background check finds that the alias's newer target is already installed (for example after `c8 cluster install 8.10`), it advances the cached mapping, so the next `start` uses that version without downloading anything.

`stable` never launches a prerelease build. If the install for its version still holds an alpha build (for example an `8.11` install made through `alpha` before 8.11 went GA), `start` and `install` download the GA build and replace it; if the download fails, the alpha build is kept. A prerelease build that has cluster data is never replaced automatically — run `c8 cluster purge <version>` first.

A `<major>.<minor>` version like `8.8` is treated as a rolling release — the download server directory is updated in-place with new patch releases. `c8 cluster start` uses the local version if available, while `c8 cluster install` always checks for a newer version.

### Debug output

Stream raw c8run logs during startup:

```bash
c8 cluster start --debug
```

### Custom HTTP port

If port 8080 is already in use, start the cluster on another port:

```bash
c8 cluster start --port 9091
```

`--port` moves only the main Camunda HTTP port (Operate, Tasklist and the REST API). The gRPC port (26500) and the health port (9600) stay fixed, so you still cannot run two local clusters side by side. The bundled Connectors runtime is pointed at the custom port automatically. `cluster status` reports the URLs for the port the cluster was started with.

The built-in `local` profile keeps targeting port 8080, so point the CLI at the cluster yourself — the start output prints the commands:

```bash
c8 add profile local-9091 --baseUrl=http://localhost:9091/v2 --username=demo --password=demo
c8 use profile local-9091
```

Set the port with `--port`, not the `SERVER_PORT` environment variable: c8run would pass `SERVER_PORT` to Connectors too, so the CLI removes it before launching c8run.

### Run without the bundled Connectors runtime

To run your own Connectors runtime against the local cluster, start the cluster without the bundled one:

```bash
c8 cluster start --disable-connectors
```

`--disable-connectors` is start-only and requires Camunda 8 Run 8.10+. With an older version, `cluster start` stops before it downloads or launches anything.

### Supported platforms

- macOS (x86_64, aarch64)
- Linux (x86_64)
- Windows (x86_64)

These are the platforms the Camunda Download Center publishes Camunda 8 Run for. On any other platform, such as Linux or Windows on arm64, `c8 cluster install` and `c8 cluster start` stop with an explanation instead of downloading. To use your own build, set `C8CTL_C8RUN_DOWNLOAD_URL` to a mirror with the same layout that hosts it.

Cache locations:

| Platform | Path                          |
| :------- | :---------------------------- |
| macOS    | `~/Library/Caches/c8run/`     |
| Linux    | `~/.cache/c8run/`             |
| Windows  | `%LOCALAPPDATA%\c8run\cache\` |

Override the cache directory with the `C8RUN_CACHE_DIR` environment variable.

### Download interruptions

The c8run archive is several hundred MB. If the connection drops, `c8 cluster start` and `c8 cluster install` retry up to three times and resume from where the download stopped when the server supports it. An attempt that receives no data for 60 seconds is aborted and retried. If the download still fails, the error names the cause and suggests what to try:

- Behind a proxy, set `HTTPS_PROXY` together with `NODE_USE_ENV_PROXY=1` (Node.js 22.21+ or 24.5+).
- Set `C8CTL_C8RUN_DOWNLOAD_URL` to download from a mirror with the same layout as the Camunda Download Center.
- Add `--verbose` to print HTTP details for each download attempt: request and response headers, timing, throughput, and the full error cause chain.

## Credential resolution

The CLI resolves credentials in the following order:

1. **`--profile` flag** — one-off override for a single command.
2. **Active profile** — set with `c8 use profile <name>`.
3. **Environment variables** — standard `CAMUNDA_*` variables (take precedence over the default profile).
4. **Default `local` profile** — `http://localhost:8080/v2`.

When no profile has been explicitly set, the CLI defaults to a built-in `local` profile that points to `http://localhost:8080/v2`. This means you can start a local cluster with `c8 cluster start` and immediately run commands without any configuration. If the connection fails, the CLI shows a hint with the URL it tried to connect to.

On first run, c8ctl writes the `local` profile to `profiles.json`. If you remove it with `c8 remove profile local`, the removal sticks: c8ctl records it in its own state file (`state.json` in the data directory, not in `profiles.json`) and does not recreate the profile. Commands without a profile then still fall back to the built-in `http://localhost:8080/v2` default in memory, without writing it back. Running `c8 add profile local ...` clears that record. If `state.json` cannot be read (for example it is malformed), c8ctl warns and does not recreate `local`; `c8 setup` then uses the built-in default to start its process instance and skips the MCP step, which needs a saved profile; its follow-up commands name `c8 add profile local` as their prerequisite.

### Use environment variables

```bash
export CAMUNDA_BASE_URL=https://camunda.example.com
export CAMUNDA_CLIENT_ID=your-client-id
export CAMUNDA_CLIENT_SECRET=your-client-secret
c8 list pi
```

`CAMUNDA_REST_ADDRESS` — the variable name the Camunda SDKs use — is accepted as an alias for `CAMUNDA_BASE_URL`; when both are set, `CAMUNDA_BASE_URL` wins. `CAMUNDA_AUTH_STRATEGY` (`NONE`, `BASIC`, or `OAUTH`) is honored the same way the SDK honors it, so an SDK project's `.env` works unchanged:

```bash
export CAMUNDA_REST_ADDRESS=http://localhost:8088
export CAMUNDA_AUTH_STRATEGY=NONE
c8 get topology
```

When credential variables are set without a cluster address variable, the CLI falls back to the default `local` profile and warns which variables are being ignored.

### Use a profile

```bash
c8 add profile prod \
  --baseUrl=https://camunda.example.com \
  --clientId=your-client-id \
  --clientSecret=your-client-secret

c8 use profile prod
c8 list pi
```

### Override the profile for a single command

Pass `--profile` to any command to use a different profile without changing the active session:

```bash
c8 list pi --profile=staging
c8 deploy ./process.bpmn --profile=prod
c8 list ut --all --assignee=jane --profile=dev
```

The `--profile` flag works with both CLI profiles and Camunda Modeler profiles (prefixed with `modeler:`):

```bash
c8 list pi --profile=modeler:Cloud Cluster
c8 deploy ./process.bpmn --profile=modeler:Local Dev
```

## Tenant resolution

Tenants are resolved in the following order:

1. **Active tenant** — set with `c8 use tenant <id>`.
2. **Default tenant** from the active profile.
3. **`CAMUNDA_DEFAULT_TENANT_ID`** environment variable.
4. **`<default>`** tenant.

```bash
c8 use tenant my-tenant-id
c8 list pi   # uses my-tenant-id
```

## Profile management

The CLI supports two types of profiles:

1. CLI profiles, managed directly with CLI commands.
2. Camunda Modeler profiles, automatically imported from Camunda Modeler (read-only, prefixed with `modeler:`).

### Add a profile

```bash
# Minimal local profile (defaults to http://localhost:8080/v2)
c8 add profile local

# OAuth-secured cluster
c8 add profile prod \
  --baseUrl=https://camunda.example.com \
  --clientId=your-client-id \
  --clientSecret=your-client-secret

# With explicit OAuth endpoint, audience, and scope
c8 add profile prod \
  --baseUrl=https://camunda.example.com \
  --clientId=your-client-id \
  --clientSecret=your-client-secret \
  --audience=camunda-api \
  --oAuthUrl=https://auth.example.com/oauth/token \
  --scope="my-oauth-scope"

# With a default tenant
c8 add profile dev \
  --baseUrl=https://dev.example.com \
  --clientId=dev-client \
  --clientSecret=dev-secret \
  --defaultTenantId=dev-tenant

# Import settings from a .env file
c8 add profile staging --from-file .env.staging

# Import settings from the current CAMUNDA_* environment variables
source .env.prod
c8 add profile prod --from-env
```

### Gateway-fronted clusters

For a cluster reached through an API gateway or reverse proxy, a profile can attach a custom header to every request and target `--baseUrl` exactly, without the CLI's automatic `/v2` suffixing:

```bash
# Attach a header (e.g. an API key) to every REST request made under this profile.
# Repeat --header to attach more than one.
c8 add profile gateway \
  --baseUrl=https://gateway.example.com/camunda-api \
  --header "X-Api-Key: your-api-key" \
  --header "X-Correlation-Id: your-correlation-id"

# --exactBaseUrl: use --baseUrl as the exact request path instead of
# appending /v2 (the default for self-managed profiles).
c8 add profile gateway-exact \
  --baseUrl=https://gateway.example.com/camunda-api \
  --exactBaseUrl
```

Both flags are optional and independent of each other. A profile that sets neither behaves exactly as before.

### List profiles

```bash
c8 list profiles
```

Lists both CLI and Modeler profiles. Modeler profiles appear with a `modeler:` prefix.

### Switch the active profile

```bash
c8 use profile prod
c8 use profile "modeler:Local Dev"
```

All subsequent commands use the active profile until you switch again or pass `--profile`.

The active profile is remembered by its id, so it stays active when it's renamed, for example in Desktop Modeler. The next command prints the new name once. A profile without an id, or a session saved by an older `c8ctl`, is found by name.

### Show the current profile

```bash
c8 which profile
```

### Remove a profile

```bash
c8 remove profile prod
c8 rm profile prod   # alias
```

:::note
Modeler profiles are read-only. They cannot be modified or removed through the CLI. Manage them in Camunda Modeler.
:::

### Camunda Modeler integration

The CLI automatically reads the connections saved in Camunda Modeler's `settings.json` file. These profiles are:

- **Read-only**: cannot be modified or deleted via the CLI.
- **Prefixed**: always displayed with a `modeler:` prefix (for example, `modeler:Local Dev`).
- **Dynamic**: loaded fresh on each command execution.

Platform-specific locations:

| Platform | Path                                                          |
| :------- | :------------------------------------------------------------ |
| Linux    | `~/.config/camunda-modeler/settings.json`                     |
| macOS    | `~/Library/Application Support/camunda-modeler/settings.json` |
| Windows  | `%APPDATA%\camunda-modeler\settings.json`                     |

```bash
# Use a Modeler profile as the active session profile
c8 use profile "modeler:Local Dev"

# Use a Modeler profile for a single command
c8 list pi --profile=modeler:Cloud Cluster
```

## Get help

```bash
c8 help                   # general help
c8 help list              # help for the list command
c8 help deploy            # help for the deploy command
c8 help profiles          # help for profile management
c8 --version              # print version
```

Run any verb without a resource to see what resources are available:

```bash
c8 list                   # shows: pi, pd, ut, inc, jobs, profiles, plugins, users, roles, groups, tenants, auth, mr
c8 search                 # shows: pi, pd, ut, inc, jobs, variables, users, roles, groups, tenants, auth, mr
```

## Send feedback

```bash
c8 feedback
```

Opens the GitHub issues page in your browser to report bugs or request features.

## Update notifications

The CLI checks for newer versions at most once an hour, in a detached background process, so an unreachable or blocked npm registry never delays a command. When that check finds an update, the next command displays a one-time notification. The check is suppressed in CI environments and development versions; the notification is also suppressed in JSON output mode.

## Shell completion

The recommended way to set up shell completion is with the `install` subcommand:

```bash
c8 completion install
```

This auto-detects your shell, writes the completion file, and wires it into your shell configuration. To specify a shell explicitly:

```bash
c8 completion install --shell zsh
```

Completions auto-refresh when the CLI is upgraded.

Alternatively, generate the completion script manually:

<Tabs>
  <TabItem value="bash" label="Bash">

```bash
c8 completion bash > ~/.c8ctl-completion.bash
echo 'source ~/.c8ctl-completion.bash' >> ~/.bashrc
source ~/.bashrc
```

</TabItem>

<TabItem value="zsh" label="Zsh">

```bash
c8 completion zsh > ~/.c8ctl-completion.zsh
echo 'source ~/.c8ctl-completion.zsh' >> ~/.zshrc
source ~/.zshrc
```

</TabItem>

<TabItem value="fish" label="Fish">

```bash
c8 completion fish > ~/.config/fish/completions/c8ctl.fish
c8 completion fish > ~/.config/fish/completions/c8.fish
```

Fish loads completions by command name, so save the script under both names to complete `c8ctl` and `c8`. Fish loads them automatically on the next shell start.

</TabItem>
</Tabs>

## Output modes

Switch between human-readable text and machine-readable JSON:

```bash
c8 output json    # all commands output JSON
c8 output text    # back to formatted tables (default)
```

These commands save the output preference. Use `--json` to select JSON for one invocation without changing the saved preference.

For scripts that invoke multiple commands, set `C8CTL_OUTPUT_MODE=json` in their environment rather than adding `--json` to every invocation. `C8CTL_OUTPUT_MODE=text` also allows a temporary text override when the saved preference is JSON, without changing session state. An explicit `--json` flag takes precedence over the environment override, which takes precedence over the saved preference.

In JSON mode, data goes to stdout; messages, warnings and errors go to stderr. The key of a created resource is data, so `create pi` and `run` write their success record to stdout:

```bash
c8 create pi --id=order-process --json
# {"status":"success","message":"Process instance created","key":"2251799813685249"}

c8 create pi --id=order-process --json --fields key
# {"key":"2251799813685249"}
```

If `--fields` names no field of this record, c8ctl prints the whole record, so the key is not lost.

Commands that print a result of their own, such as `deploy`, `await pi` and `create pi --awaitCompletion`, write only that result to stdout and their success record to stderr. A success record without a key (for example from `complete ut`) goes to stderr.

### Version output

`c8 --version` (or `c8 -v`) always writes its result to stdout and exits `0`:

| Effective output mode | stdout                                           |
| :-------------------- | :----------------------------------------------- |
| Text                  | `c8ctl v<version>`                               |
| JSON                  | `{"status":"info","message":"c8ctl v<version>"}` |

This applies whether JSON mode comes from `--json`, `C8CTL_OUTPUT_MODE`, or the saved preference. The version is primary command output, not a diagnostic, despite the JSON envelope's `status: "info"`. Diagnostics remain on stderr in JSON mode. The version payload is not filtered by `--fields`, and requesting the version does not change the saved preference.

## Environment variables

| Variable                    | Description                                                                                          |
| :-------------------------- | :--------------------------------------------------------------------------------------------------- |
| `CAMUNDA_BASE_URL`          | Cluster base URL                                                                                     |
| `CAMUNDA_REST_ADDRESS`      | SDK-standard alias for `CAMUNDA_BASE_URL` (`CAMUNDA_BASE_URL` wins when both are set)                |
| `CAMUNDA_AUTH_STRATEGY`     | Authentication strategy: `NONE`, `BASIC`, or `OAUTH` (default: derived from the credentials present) |
| `CAMUNDA_CLIENT_ID`         | OAuth client ID                                                                                      |
| `CAMUNDA_CLIENT_SECRET`     | OAuth client secret                                                                                  |
| `CAMUNDA_TOKEN_AUDIENCE`    | OAuth token audience                                                                                 |
| `CAMUNDA_OAUTH_URL`         | OAuth token endpoint                                                                                 |
| `CAMUNDA_OAUTH_SCOPE`       | OAuth scope (space-separated)                                                                        |
| `CAMUNDA_USERNAME`          | Basic authentication username                                                                        |
| `CAMUNDA_PASSWORD`          | Basic authentication password (alias: `CAMUNDA_BASIC_AUTH_PASSWORD`)                                 |
| `CAMUNDA_DEFAULT_TENANT_ID` | Default tenant ID                                                                                    |

Environment variable conventions follow the [`@camunda8/orchestration-cluster-api`](https://www.npmjs.com/package/@camunda8/orchestration-cluster-api) module.

## Debug mode

Enable debug logging to see detailed internal information such as plugin loading and credential resolution:

```bash
DEBUG=1 c8 list pi
# or
C8CTL_DEBUG=true c8 list pi
```

Debug output is written to stderr and does not interfere with normal command output.

## Next steps

- [Cluster inspection and process management](cluster-inspection.md): list, search, and manage process instances, user tasks, incidents, and jobs.
- [Development workflows](development-workflows.md): deploy, run, watch, and configure profiles and MCP proxy.
- [Generated API commands](cluster-api-and-hub.md): call any Orchestration Cluster API or Camunda Hub API operation with `cluster-api` and `hub`.
- [Extend the CLI with plugins](plugins.md): scaffold, install, and manage custom CLI plugins.
