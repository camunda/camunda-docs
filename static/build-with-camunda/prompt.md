# Set up Camunda for the user

You are an AI coding agent. Follow these instructions to set up a local Camunda 8 development environment for the user. Work step by step, and tell the user what you are doing before each command that installs software or changes their machine.

Source of truth: https://docs.camunda.io/build-with-camunda/

## 1. Check prerequisites

- Node.js 22.18 or later: run `node --version`. If Node.js is missing or too old, stop and ask the user to install it from https://nodejs.org/en/download. If they can't use Node.js, point them to the manual setup section at https://docs.camunda.io/build-with-camunda/#manual-setup.
- About 1 GB of free disk space. The first setup run downloads Camunda 8 Run.

## 2. Install the Camunda CLI (c8ctl)

```bash
npm install -g @camunda8/cli
c8ctl --version
```

## 3. Run guided setup

```bash
c8ctl setup
```

Recommended selections: **Local cluster**, **Desktop Modeler**, **Example project**, **AI assistant skills**, and **Cluster MCP server**.

Setup is interactive. If you can't answer its prompts, ask the user to run `c8ctl setup` in their own terminal and wait until they confirm it finished.

Setup starts a local cluster, creates a `rocket-launch` example project in the current directory, deploys it, and starts a process instance.

## 4. Connect yourself to Camunda (if setup skipped it)

```bash
c8ctl skills install
c8ctl mcp install --docs --orchestration
```

The Docs MCP server asks the user to sign in on first use. Restart your session afterward so the new skills and MCP servers load.

## 5. Verify and report back

- Operate: http://localhost:8080/operate. Sign in with `demo` / `demo`, and confirm a `rocket-launch` process instance exists.
- Inspect from the terminal: `c8ctl search pi --id=rocket-launch`

Summarize for the user what was installed, where the `rocket-launch` folder is, and the Operate URL. Then ask what they want to build.

## Troubleshooting

- Hello World guide: https://docs.camunda.io/docs/guides/getting-started-hello-world/
- Camunda 8 Run troubleshooting: https://docs.camunda.io/docs/self-managed/quickstart/developer-quickstart/c8run-troubleshooting/
- Camunda CLI docs: https://docs.camunda.io/docs/apis-tools/c8ctl/getting-started/
