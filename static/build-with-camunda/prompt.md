# Set up Camunda for the user

You are an AI coding agent. Follow these instructions to set up a local Camunda 8 development environment for the user. Work step by step, and tell the user what you are doing before each command that installs software or changes their machine.

Source of truth: https://docs.camunda.io/build-with-camunda/

## 1. Check prerequisites

- Node.js 22.18 or later: run `node --version`. If Node.js is missing or too old, stop and ask the user to install it from https://nodejs.org/en/download. If they can't use Node.js, point them to the manual setup section at https://docs.camunda.io/build-with-camunda/#manual-setup.
- GitHub CLI 2.95 or later: run `gh --version`. `c8ctl skills install` uses it, and a failed skills step makes setup skip the final deploy. If it is missing or older, ask the user to install or upgrade it from https://cli.github.com.
- About 1.2 GB of free disk space. The first setup run downloads Camunda 8 Run (about 0.94 GB), which unpacks to about 1.2 GB. Camunda 8 Run bundles its own Java runtime, so Java is not a prerequisite.

## 2. Install the Camunda CLI (c8ctl)

```bash
npm install -g @camunda8/cli
c8ctl --version
```

## 3. Run guided setup

Preview the plan, show it to the user, and get their go-ahead:

```bash
c8ctl setup --json
```

Then run setup without prompts:

```bash
c8ctl setup --yes
```

`--yes` selects **Local cluster**, **Desktop Modeler**, **Example project**, **AI assistant skills**, and **Cluster MCP server**. It leaves the Docs MCP server off. Ask the user whether they want the Docs MCP server, and add `--docs-mcp` if they do. Add `--no-modeler` if they don't want Desktop Modeler.

Don't run plain `c8ctl setup` from your shell tool. Without a terminal it installs nothing and still exits with code 0, so it looks as if it succeeded. If the user wants to choose options in the interactive wizard, ask them to run `c8ctl setup` in their own terminal and wait until they confirm it finished.

Setup starts a local cluster, creates a `rocket-launch` example project in the current directory, deploys it, and starts a process instance.

If a step fails, setup skips the final deploy. Fix the cause, then re-run `c8ctl setup --yes`, or deploy and start the example by hand from the folder that contains `rocket-launch`:

```bash
c8ctl deploy rocket-launch
c8ctl create pi --id=rocket-launch --variables='{"missionName":"Odyssey","fuelLevel":95}'
```

Without the variables, the instance takes the "Mission scrubbed" path.

## 4. Connect yourself to Camunda (only what setup skipped)

Setup installs the skills and the Cluster MCP server when they are selected. Run these only if setup didn't, or if the user asked for the Docs MCP server and you didn't pass `--docs-mcp`. Both commands are safe to re-run.

```bash
c8ctl skills install
c8ctl mcp install --docs --orchestration
```

- `c8ctl skills install` detects Claude Code and GitHub Copilot CLI automatically. For Cursor or Codex, add `--harness cursor` or `--harness codex`.
- `c8ctl mcp install` supports Claude Code, GitHub Copilot, Cursor, VS Code, and Claude Desktop. It does not support Codex, so configure the MCP servers for Codex manually. See https://docs.camunda.io/docs/apis-tools/orchestration-cluster-api-mcp/orchestration-cluster-api-mcp-overview/.
- The Docs MCP server asks the user to sign in on first use.

Restart your session afterward so the new skills and MCP servers load.

## 5. Verify and report back

- Inspect from the terminal: `c8ctl search pi --id=rocket-launch`. This also lists completed instances.
- Operate: http://localhost:8080/operate. Sign in with `demo` / `demo`. The example completes within seconds, and Operate lists only running instances by default, so select **Completed** in the filters to see it.

Summarize for the user what was installed, where the `rocket-launch` folder is, and the Operate URL. Then ask what they want to build.

## Troubleshooting

- Behind a corporate proxy, set `NODE_USE_ENV_PROXY=1` and retry.
- Hello World guide: https://docs.camunda.io/docs/guides/getting-started-hello-world/
- Camunda 8 Run troubleshooting: https://docs.camunda.io/docs/self-managed/quickstart/developer-quickstart/c8run-troubleshooting/
- Camunda CLI docs: https://docs.camunda.io/docs/apis-tools/c8ctl/getting-started/
