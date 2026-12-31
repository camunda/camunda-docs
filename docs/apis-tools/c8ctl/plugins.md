---
id: plugins
title: "Extend the Camunda 8 CLI with plugins"
sidebar_label: "Plugins"
description: "Scaffold, install, and manage plugins to add custom commands to the Camunda 8 CLI (c8ctl)."
---

<!-- This page is maintained in the c8ctl repository (https://github.com/camunda/c8ctl, in docs/) and
     is synced to camunda-docs automatically. Do not edit it in camunda-docs — changes will be
     overwritten. Edit the source in the c8ctl repo instead. -->

The Camunda 8 CLI (`c8ctl`) supports a global plugin system that lets you add custom commands. Plugins are installed globally to a user-specific directory and tracked in a registry file (`plugins.json`).

## Plugin storage locations

| Platform | Plugins directory                                          | Registry file                                      |
| :------- | :--------------------------------------------------------- | :------------------------------------------------- |
| Linux    | `~/.config/c8ctl/plugins/node_modules`                     | `~/.config/c8ctl/plugins.json`                     |
| macOS    | `~/Library/Application Support/c8ctl/plugins/node_modules` | `~/Library/Application Support/c8ctl/plugins.json` |
| Windows  | `%APPDATA%\c8ctl\plugins\node_modules`                     | `%APPDATA%\c8ctl\plugins.json`                     |

You can override the data directory with the `C8CTL_DATA_DIR` environment variable.

## Scaffold a new plugin

Generate a new plugin project from a TypeScript template:

```bash
c8 init plugin my-plugin
```

Add `--js` for a JavaScript plugin with no build step (`// @ts-check`):

```bash
c8 init plugin my-plugin --js
```

This creates a project directory with all necessary files, build configuration, and an `AGENTS.md` guide for autonomous plugin implementation. The project pins `@camunda8/cli` and `engines.c8ctl` to the c8ctl that created it, and `npm run typecheck` checks your SDK calls against the SDK that c8ctl ships.

## Install a plugin

### From the npm registry

```bash
c8 load plugin my-custom-plugin
```

### From a URL

```bash
c8 load plugin --from https://github.com/user/my-plugin
c8 load plugin --from file:///path/to/local/plugin
c8 load plugin --from git://github.com/user/plugin.git
```

A local path given in place of a name (`c8 load plugin ./my-plugin`) is loaded like `--from file://…`: the plugin is registered under the name in its `package.json`, with the absolute `file://` URL as its source, and a package that is not a c8ctl plugin is refused and removed from the plugin store.

After loading, plugin commands are immediately available.

## Manage plugins

### List installed plugins

```bash
c8 list plugins
```

Output shows version and sync status for each plugin:

- `✓ Installed` — plugin is in the registry and installed.
- `⚠ Not installed` — plugin is in the registry but missing from disk (run `sync`).
- `⚠ Not a c8ctl plugin` — the registered package is on disk but is not a c8ctl plugin (no `c8ctl-plugin.js` — a `c8ctl-plugin.ts` counts only for a plugin loaded from a directory — or no `c8ctl` or `c8ctl-plugin` keyword in its `package.json`). `sync` cannot fix it and reports it as failed; remove it with `c8ctl unload plugin <name>`. `load plugin` refuses such a package and does not register it.
- `⚠ Not in registry (limbo)` — plugin is installed in the plugin store and loads, but is not tracked in the registry. `upgrade`, `downgrade` and `sync` adopt it: they register it with its npm package name as source and print `Adopted unregistered plugin <name> into the registry`. A limbo plugin that the store installed from a file, tarball, URL or git source (its spec in `<dataDir>/plugins/package.json`) is not adopted, so it is never replaced by an npm package of the same name; register it again by running `c8ctl unload plugin <name> --force` first (the store guard blocks `load --from` while the unregistered plugin is in the store), then `c8ctl load plugin --from <source>`.

#### Store guard

`load`, `unload`, `upgrade`, `downgrade` and `sync` run npm on the shared plugin store (`<dataDir>/plugins`), and npm may prune or replace packages it does not need. So c8ctl refuses to modify the store (`Not modifying the plugin store: …`) while it holds any unregistered (limbo) plugin other than the one the command acts on, and lists the plugins that block it. A plugin package that a registered plugin depends on (directly, or through the packages npm installed for it, nested ones included) does not block: npm keeps it. This does not hold for a plugin loaded from a directory (`--from file:///path/to/dir`): npm links it and keeps none of its dependencies, so they still block. The same holds for any dependency whose source c8ctl cannot positively classify as the npm registry or an archive (a `.tgz`/`.tar` file or URL): a directory, Git or unrecognised source is treated as unregistered and blocks. Only these destructive store changes are gated; loading plugins at startup is not. A source that does not name its package (`--from <url>`, or a path, tarball or Git shorthand given in place of a name) may replace any registered plugin, so then no dependency is exempt. To unblock it, register each one (`c8ctl load plugin <name>` or `c8ctl load plugin --from <source>`), or remove it with `c8ctl unload plugin <name> --force` (this only deletes its directory, so other plugins are untouched; it refuses when another package in the store depends on it, since deleting it would break that package). Pass `--force` to go ahead anyway; npm may then remove or replace the unregistered plugins.

### Upgrade a plugin

```bash
# Upgrade to latest
c8 upgrade plugin my-custom-plugin

# Upgrade to a specific version
c8 upgrade plugin my-custom-plugin 1.2.3
```

### Downgrade a plugin

```bash
c8 downgrade plugin my-custom-plugin 1.0.0
```

Upgrade and downgrade behavior depends on the plugin source:

| Source      | Behavior                                                                                                    |
| :---------- | :---------------------------------------------------------------------------------------------------------- |
| npm package | Installs `<name>@<version>`.                                                                                |
| URL/git     | Installs `<source>#<version>`.                                                                              |
| `file://`   | Version-based upgrade/downgrade is not supported. Use `load plugin --from` with the desired local checkout. |

### Unload a plugin

```bash
c8 unload plugin my-custom-plugin
```

### Synchronize plugins

Synchronize all plugins from the registry. First adopts any limbo plugin (installed but not registered) into the registry, then rebuilds installed plugins and reinstalls any that are missing:

```bash
c8 sync plugins
```

### Diagnose plugin issues

Use `doctor plugin` to inspect the plugin loading state and surface any command collisions (for example, when two plugins register the same command) or version incompatibilities. The report always exits `0` — it describes state rather than failing.

```bash
# Human-readable summary of loaded plugins, their requirements, and any problems
c8 doctor plugin

# Machine-readable output for scripts and agents
c8 doctor plugin --json
```

Built-in commands always take precedence over plugin commands, and the first plugin to register a given command wins, with one exception: a plugin disabled by its declared `engines.c8ctl` (see below) yields the command name to a compatible plugin regardless of load order, because its own copy could only ever refuse to run. `doctor plugin` shows which registrations were kept and which were shadowed, plus each plugin's declared requirement and whether the installed CLI version satisfies it.

## The CLI version a plugin needs

The plugin runtime grows over time. For example, `c8ctl.npm()` does not exist in every published CLI version. A plugin that uses a newer runtime API declares the floor it needs in its own `package.json`:

```json
{
  "name": "c8ctl-plugin-example",
  "engines": {
    "c8ctl": ">=4.0.0-alpha.1"
  }
}
```

The field is optional. A plugin that declares nothing is treated exactly as it was before. When it _is_ declared and the installed CLI version does not satisfy it:

- `c8 load plugin`, `c8 upgrade plugin`, and `c8 downgrade plugin` **fail** instead of reporting success. The plugin is still installed; what you don't get is a green exit code on an install that cannot work. (Pinning an older release is the likeliest way to land on one built for an older CLI version, so `downgrade` matters most here.)
- The plugin still loads and still appears in `c8 help`, but every one of its commands refuses to run and prints which CLI version it needs. A visible command that explains itself beats a missing one that reads as a typo.
- `c8 doctor plugin` lists it under incompatible plugins, in text and in `--json`.

Range evaluation is npm's own `semver` — the same library `npm install` uses for `engines` fields — so the full range grammar is supported: comparators (`>=`, `>`, `<=`, `<`, `^`, `~`, an exact version, `*`), set unions (`"^3 || ^4"`), hyphen ranges (`"3.3.0 - 4.0.0"`), and partial or wildcard versions (`"4"`, `"4.x"`). Prereleases order as semver specifies, so `>=4.0.0` is _not_ satisfied by `4.0.0-alpha.1` — declare `>=4.0.0-alpha.1` when an alpha is enough — and `^`/`~` exclude prereleases of the version they bound (`^4.1.0` does not admit `5.0.0-alpha.1`).

**Prereleases count.** Unlike `npm install`, which excludes prerelease versions from a range unless you opt in, this check treats them as ordinary versions: a host on `4.1.0-alpha.3` satisfies `>=4.0.0-alpha.1`. That is deliberate. The CLI publishes alphas, and refusing to run a plugin on the very channel its requirement was written for would disable working setups. One consequence to know: `^`/`~` still desugar the way npm does, to an upper bound that excludes prereleases (`^4.1.0` means `>=4.1.0 <5.0.0-0`), while a hand-written `<5.0.0` means exactly what it says and does admit `5.0.0-alpha.1`. Spell the bound explicitly if that distinction matters to your plugin.

Two cases deliberately disable nothing, because the CLI could not evaluate the requirement rather than having found it unmet:

- The CLI running from an unpublished development build, whose version says nothing about its API surface.
- A range the CLI cannot parse (`"latest"`, `">=four"`), which is reported as a warning pointing at npm's semver range syntax.

To resolve a genuine incompatibility, either upgrade the CLI (`npm install -g @camunda8/cli@latest`) or install a plugin release that supports your CLI version.

## Plugin structure

A plugin is a regular Node.js module with a `c8ctl-plugin.js` (or `c8ctl-plugin.ts`) file in the root directory. The file must export a `commands` object and optionally a `metadata` object.

A `c8ctl-plugin.ts` manifest works only for a plugin loaded from a directory (`c8ctl load plugin --from file:///path/to/dir`), which the plugin store links to rather than copies. A plugin installed from npm, a tarball, a URL or git is copied into the store's `node_modules`, where Node.js does not strip TypeScript types, so it must ship a `c8ctl-plugin.js`: `load plugin` refuses a package that has only a `c8ctl-plugin.ts` there, and `list plugins` shows it as `⚠ Not a c8ctl plugin`.

### Minimal example

```typescript
// c8ctl-plugin.ts
export const metadata = {
  name: "my-plugin",
  description: "My custom c8ctl plugin",
  commands: {
    analyze: {
      description: "Analyze BPMN processes for best practices",
    },
    optimize: {
      description: "Optimize process definitions",
    },
  },
};

export const commands = {
  analyze: async (args: string[]) => {
    console.log("Analyzing...", args);
  },
  optimize: async (args: string[]) => {
    console.log("Optimizing...");
  },
};
```

## Plugin runtime API

At runtime, the CLI injects a global object via `globalThis.c8ctl` that plugins can use to interact with the Camunda cluster and the CLI environment.

| Method/field                         | Description                                                                                                                 |
| :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| `createClient(profile?, sdkConfig?)` | Create a Camunda SDK client. Without a profile, uses the invocation's `--profile`, then the session profile, then env vars. |
| `resolveTenantId(profile?)`          | Resolve the active tenant ID using the same fallback logic as built-in commands.                                            |
| `getLogger()`                        | Get the CLI logger instance (respects the current output mode).                                                             |
| `getUserDataDir()`                   | Absolute path of the CLI user data directory (honors `C8CTL_DATA_DIR`).                                                     |
| `getModelerDataDir()`                | Absolute path of the Camunda Desktop Modeler user data directory (honors `C8CTL_MODELER_DIR`).                              |
| `npm({ args, stdout?, stdio? })`     | Run npm the way the CLI does, portably. See [Running npm from a plugin](#running-npm-from-a-plugin).                        |
| `version`                            | CLI version string.                                                                                                         |
| `nodeVersion`                        | Node.js version.                                                                                                            |
| `platform`                           | Operating system (`linux`, `darwin`, `win32`).                                                                              |
| `arch`                               | CPU architecture.                                                                                                           |
| `cwd`                                | Current working directory.                                                                                                  |
| `outputMode`                         | Current output mode (`text` or `json`).                                                                                     |
| `activeProfile`                      | Name of the active profile.                                                                                                 |
| `activeTenant`                       | Active tenant ID.                                                                                                           |

### Logger output

`logger.info(message)` formats messages for the current output mode: plain text on stdout in text mode, or `{"status":"info","message":"..."}` on stderr in JSON mode. For a message that is the command's primary result, use `logger.info(message, { stream: "stdout" })`. Use `{ stream: "stderr" }` to keep a diagnostic on stderr in either mode. The override affects only that call, preserves formatting, and does not apply `--fields` filtering.

With `--quiet`, `logger.info` and `logger.success` print nothing, except that `logger.success(message, key)` still prints the bare key on stdout in text mode, and its success record in JSON mode. In JSON mode, a record with a key goes to stdout and one without a key to stderr. `--fields` filters the record on stdout; if it names none of the record's fields (`status`, `message`, `key`), the whole record is printed, so the key is not lost. If it names some of them but not `key` (for example `--fields status`), the key is left out, with or without `--quiet`. Records on stderr are not filtered. If your command also prints its result with `logger.json` or `logger.table`, call `logger.success(message, key, { dataFollows: true })`: the record then goes to stderr in JSON mode, and stdout stays one JSON document. Pass `{ essential: true }` to `logger.info` when the message is the command's answer or explains a warning or error, so it still prints. Data written with `logger.output`, `logger.json` or `logger.table`, warnings and errors are never hidden.

`logger.output(content)` writes raw content to stdout without formatting it, while `logger.json(data)` writes structured data with `--fields` filtering.

### Running npm from a plugin

Spawning npm directly is not portable. On Windows npm is a `npm.cmd` shim: a bare `npm` spawn fails with `ENOENT`, and `npm.cmd` alone fails with `EINVAL` under the CVE-2024-27980 hardening in Node 18.20.2 / 20.12.2 / 21.7.3 and later. `c8ctl.npm()` is the same helper the CLI uses for its own plugin installs — it routes the call through `cmd.exe` with every argument quoted (plugin paths routinely contain spaces) and rejects arguments that cannot be passed safely: an embedded `"`, a line break, or a `%VAR%` reference.

```typescript
import type { C8ctlPluginRuntime } from "@camunda8/cli/runtime";

const c8ctl: C8ctlPluginRuntime | undefined = globalThis.c8ctl;
if (!c8ctl) throw new Error("c8ctl runtime is not available");
// Capture stdout
const { stdout } = c8ctl.npm({
  args: ["view", "c8ctl-plugin-foo", "version"],
  stdout: true,
});

// Stream to the terminal instead
c8ctl.npm({ args: ["install", "c8ctl-plugin-foo"], stdio: "inherit" });
```

`stdout: true` returns `{ stdout: string }`; omitting it returns `undefined`. A non-zero npm exit throws.

#### Installing into a directory with `--prefix`

`npm install --prefix <dir>` with no package spec misbehaves on Windows: npm applies the CLI `--prefix` to the global prefix too, and because the Windows global install root is `<prefix>\node_modules` (rather than `<prefix>/lib/node_modules` as on POSIX) npm decides the install is global, rewrites the empty argument list to `.`, and resolves that against the process cwd — so it reads the wrong `package.json` ([#526](https://github.com/camunda/c8ctl/issues/526)). `c8ctl.npm()` detects this exact shape on Windows and instead runs npm with its cwd set to the prefix directory, which is equivalent and correct. Plugins do not need to change their cwd or use an npm-specific option form, and POSIX invocations are untouched. The re-scope is bounded (`--workspaces=false`) so npm resolves exactly that directory rather than promoting the install to a workspace root above it, and a prefix that is itself a workspace root is left untouched.

```typescript
// Works the same on Linux, macOS and Windows
c8ctl.npm({ args: ["install", "--prefix", projectDir], stdout: true });
```

### TypeScript autocomplete

For TypeScript autocomplete in your plugin, import the runtime type:

```typescript
import type { C8ctlPluginRuntime } from "@camunda8/cli/runtime";

const c8ctl = globalThis.c8ctl as C8ctlPluginRuntime;
const tenantId = c8ctl.resolveTenantId();
const logger = c8ctl.getLogger();
logger.info(`Tenant: ${tenantId}`);
```

### Use the SDK client from a plugin

```typescript
import type { C8ctlPluginRuntime } from "@camunda8/cli/runtime";

const c8ctl = globalThis.c8ctl as C8ctlPluginRuntime;

export const commands = {
  "list-active": async (args: string[]) => {
    const client = c8ctl.createClient();
    const logger = c8ctl.getLogger();
    // Use the client to query the Orchestration Cluster API
    logger.info("Client ready");
  },
};
```

### Receive jobs over Falcon (Nano push transport)

The client from `createClient()` can stream jobs over Falcon, the WebSocket push transport of [Nano](https://github.com/jwulf/nano-sdk-js) servers, with any profile, including Basic auth and profiles with custom headers (they are sent on the Falcon connection as on REST requests). Falcon is off unless you select it:

| Variable                            | Meaning                                                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `CAMUNDA_WORKER_TRANSPORT`          | `rest` (default), `auto` (Falcon when the server advertises it, else REST) or `falcon` (always Falcon) |
| `CAMUNDA_FALCON_CONNECT_TIMEOUT_MS` | Bound on one connect + handshake attempt (default `30000`)                                             |

Set them in the environment before the client is created (don't pass `config` in `sdkConfig`: it replaces the profile's connection settings instead of extending them):

```typescript
process.env.CAMUNDA_WORKER_TRANSPORT ??= "auto";
const client = c8ctl.createClient();
const worker = client.createJobWorker({ jobType: "my-job" /* … */ });
// worker.transport: 'pending', then 'rest' or 'falcon'

// Or schedule capacity across job types yourself:
const stream = await client.openJobStream();
if (stream.transport === "unavailable") {
  // no Falcon: fall back to your own activateJobs loop
}
```

A profile's client ignores every `CAMUNDA_*` variable of the shell except `CAMUNDA_SDK_LOG_LEVEL`, `CAMUNDA_WORKER_TRANSPORT` and `CAMUNDA_FALCON_CONNECT_TIMEOUT_MS`. Two SDK settings make the SDK skip Falcon:

- **Response validation.** c8ctl leaves `CAMUNDA_SDK_VALIDATION` at the SDK default (`none`), and a profile's client never reads it from the shell. Don't pass a `res:` mode other than `none` in `sdkConfig` for a client that streams jobs.
- **Custom TLS without `ws`.** c8ctl does not ship the optional `ws` package. Under a connection from `CAMUNDA_*` env vars with mTLS or a custom CA, Falcon needs `ws` installed (`npm install ws` next to c8ctl); otherwise workers use REST (`auto`) or fail to start (`falcon`).

## Help integration

When plugins export a `metadata.commands` object with descriptions, those commands appear in the `c8 help` output under a **Plugin Commands** section:

```text
c8ctl - Camunda 8 CLI v2.2.0

Commands:
  list      <resource>       List resources (pi, ut, inc, jobs, profiles)
  get       <resource> <key> Get resource by key (pi, topology)
  ...

Plugin Commands:
  analyze                 Analyze BPMN processes for best practices
  optimize                Optimize process definitions
```

Plugins without a `metadata` export still work — their commands appear in the help output without descriptions.

### Context-dependent commands

To answer `c8ctl help` and `c8ctl completion <shell>` quickly, c8ctl caches the commands every plugin exported in a plugin command manifest and reuses it until c8ctl, the installed plugins, the profile and tenant names or the `CAMUNDA_*`/`ZEEBE_*` environment variables change. It does not watch a profile's stored settings or the working directory.

If your plugin builds its command set from such context (for example, from a profile's settings or from files in the current directory), declare it in your metadata:

```typescript
export const metadata = {
  dynamicCommands: true,
  commands: {/* ... */},
};
```

Help and completion then load your plugin on every run instead of listing it from the cache; the other plugins stay cached. Keep loading such a plugin fast, as it now runs for every help and completion request.

## Command precedence

Built-in commands take precedence over plugin commands. If a plugin exports a command with the same name as a built-in command (for example, `list` or `deploy`), the built-in command runs.

Use descriptive and unique names for plugin commands.

Recommended:

- `analyze-process`
- `export-data`
- `sync-resources`

Avoid:

- `list`
- `get`
- `create`
- `deploy`

## Find plugins

Plugins are distributed as regular npm packages. There are two main ways to discover available plugins:

### Search the Camunda GitHub organization

Browse the [Camunda GitHub organization](https://github.com/camunda) and search for repositories with `c8ctl` in the name. By convention, plugin repositories are named `c8ctl-plugin-<name>` (for example, `c8ctl-plugin-analyze`), but this is not a hard requirement — any npm package with a `c8ctl-plugin.js` entry point works as a plugin.

### Search the npm registry

Search for `c8ctl` or `c8ctl-plugin` on [npmjs.com](https://www.npmjs.com/search?q=c8ctl-plugin):

```bash
npm search c8ctl-plugin
```

Once you find a plugin, install it with:

```bash
c8 load plugin <package-name>
```

## Best practices

- Use unique command names to avoid conflicts with built-in commands.
- Provide descriptions in `metadata.commands` so users discover your commands in `c8 help`.
- Keep descriptions concise and aim for a single line under 60 characters, starting with an imperative verb.
- Transpile TypeScript to JavaScript before publishing. The `c8ctl-plugin.js` entry point in `node_modules` must be JavaScript, because Node.js does not support type stripping in `node_modules`.
- Use `createClient()` from the runtime API to create SDK clients rather than importing the SDK directly. This ensures credentials and tenant resolution follow CLI conventions.
