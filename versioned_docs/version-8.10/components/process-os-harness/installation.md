---
id: installation
title: Install ProcessOS Harness and configure a project
sidebar_label: Installation
description: "Install ProcessOS Harness into your AI coding agent with the Camunda 8 CLI (c8ctl), and configure your first project with process-scope.md and run.config.yaml."
keywords: ["ProcessOS Harness", "install", "Camunda 8 CLI", "c8ctl"]
---

Install ProcessOS Harness for your AI coding agent with the Camunda 8 CLI, configure a version-controlled project, and start the governed development journey.

:::note Before you begin
Camunda recommends completing the [organizational setup](setup/project-setup.md) and checking the [system requirements](setup/system-requirements.md) before installing ProcessOS Harness. Make sure the tools listed under [builder client](setup/system-requirements.md#builder-client) are installed on your computer.
:::

## Install ProcessOS Harness

:::note For Camunda Enterprise customers and active partners
ProcessOS Harness is available to Camunda Enterprise customers and Camunda partners with a signed Camunda partner agreement. To download it, you need access to the [Camunda Download Center (Enterprise Releases)](https://downloads.camunda.cloud/enterprise-release/) with your Camunda Enterprise credentials. If you don't have credentials, contact your Customer Success Manager or Partner Manager.
:::

### Choose a target

ProcessOS Harness ships one bundle per AI coding agent. Every bundle carries the same skills, rules, and hooks, generated into the layout that agent expects. A `<target>` is the label of the bundle that matches your AI coding agent. Use it in the `c8 os install` command and as the name of the `.zip` file you download, because an agent only discovers skills in its own directory.

| AI coding agent    | Target       | Skills directory    |
| ------------------ | ------------ | ------------------- |
| Claude Code CLI    | `claudecode` | `.claude/skills/`   |
| GitHub Copilot CLI | `copilotcli` | `.github/skills/`   |
| OpenCode           | `opencode`   | `.opencode/skills/` |

Only one bundle can be installed at a time. To move to a different agent, run `c8 os switch <target> --zip <file.zip>`, which removes the current bundle before installing the new one.

### Once per computer

Do these steps once on each computer where you install ProcessOS Harness. Repeat the download and bundle install steps when a new bundle is released.

1. Download the ProcessOS Harness bundle for your AI coding agent from the [Camunda Download Center (Enterprise Releases)](https://downloads.camunda.cloud/enterprise-release/). There is one bundle per target, named after the target, for example `claudecode.zip` for Claude Code or `copilotcli.zip` for GitHub Copilot CLI, as listed in the [target table](#choose-a-target).

1. Install or update the Camunda 8 CLI (`c8ctl`):

   ```bash
   npm install -g @camunda8/cli@latest
   ```

   This installs both `c8ctl` and its shorter alias `c8`. The commands on this page use `c8`. If another `c8` command, such as the `c8` code coverage tool, takes precedence in your `PATH`, use `c8ctl` instead.

1. Load the ProcessOS Harness plugin:

   ```bash
   c8 load plugin @camunda8/c8ctl-plugin-process-os
   ```

### For each new project

Do these steps once for each new project.

1. **Optional**: Create profiles for the governance and deployment cluster. See [add a profile](/apis-tools/c8ctl/getting-started.md#add-a-profile).

   :::tip
   If one cluster serves both governance and deployment roles, use one profile for that cluster. If they are separate, keep distinct profiles and select the intended profile for each cluster-touching operation.
   :::

1. Create a project folder:

   ```bash
   mkdir <my-project>
   ```

1. Enter the folder:

   ```bash
   cd <my-project>
   ```

1. Install ProcessOS Harness from the bundle:

   ```bash
   c8 os install <target> --zip /path/to/<target>.zip
   ```

   Replace `<target>` with the label of your AI coding agent from the [target table](#choose-a-target).

1. Initialize a version-controlled project:

   ```bash
   git init && git add . && git commit -m "chore(job) commit process-os-harness setup"
   ```

1. Launch your AI coding agent and select a smart model, for example Opus or a similar model.

1. Start the journey:

   ```text
   /process-os-governance-start
   ```

   The agent asks for the type of the governance cluster, connects to it with the `c8ctl` profile you created, and starts the governance process. If other builders join the project later, share the process instance key of the governance process with them.

### Keep an installation up to date

To install a newer bundle, download it from the Camunda Download Center (Enterprise Releases) and run `c8 os switch`. The `c8 os install` command doesn't run while a bundle is installed. To see what changed in each release, read the [changelog](changelog.md).

| Command                                  | What it does                                                    |
| ---------------------------------------- | --------------------------------------------------------------- |
| `c8 os switch <target> --zip <file.zip>` | Remove the current installation, then install the given bundle. |
| `c8 os uninstall`                        | Remove the bundle, and restore the files it replaced.           |

## Next steps

- If several builders work on one project, [use ProcessOS as a team](setup/project-setup.md#use-processos-as-a-team).
- Learn how the [governance process](build/governance-process.md) guides you between milestones.
- Learn how [review cycles](build/review-cycle.md) bring SMEs into each phase.
- Start the first phase, described in [discover the as-is process](build/phases/1-discovery.md).
