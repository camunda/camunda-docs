---
name: connector-docs-rework
description: Use when reworking the docs page of one connector end to end, or when asked to continue the connector docs rework (team-connectors#1115). Orchestrates the smaller connector-docs-* skills in order.
user-invocable: true
argument-hint: "<connector name or docs page path>"
---

# /connector-docs-rework — rework one connector's docs

Runs the connector-docs-* skills for one connector. Work on **one connector per branch and PR**. Read `.github/instructions/content.instructions.md` and `repo.instructions.md` first.

Background: the rework came from the Connectors Documentation Marathon (Nov 2025). Tracking issue: camunda/team-connectors#1115. Template: `docs/components/connectors/_template-page.md`.

## Steps

1. **Pick the connector.** If none is given, take the next "Not started" row in the table of #1115. Skip agentic AI pages; they have their own structure.
2. **Sync with `origin/main` first** (`git fetch`, branch from `origin/main`). Versions, links and page content move quickly; an old checkout can list the wrong versions. Then **`/connector-docs-find-templates`** — locate the element templates in `~/Documents/connectors` and the docs page(s) for each docs version.
3. **`/connector-docs-split-inbound-outbound`** — only if the page mixes inbound and outbound in tabs. It splits every docs version that has the page, without asking.
4. **`/connector-docs-dedupe-generic-sections`** — remove copy-pasted generic sections.
5. **`/connector-docs-apply-template`** — restructure the page to the template.
6. **`/connector-docs-verify-properties`** — diff the page against the templates for every docs version.
7. **`/connector-docs-sync-properties`** — add missing, remove stale, and mark version-specific properties.
8. Validate (see `AGENTS.md` and `howtos/setup.md`, "Scoped builds"):
   - Format only the changed files: `ASDF_NODEJS_VERSION=<installed version> node_modules/.bin/prettier --write <files>`. `npx prettier` can fail silently through the asdf shim when the version in `.tool-versions` is not installed; set `ASDF_NODEJS_VERSION` to an installed one (`asdf list nodejs`).
   - When the trigger conditions in `repo.instructions.md` apply (for example you added or changed links), run a scoped build for the versions you touched. Never run the full build locally:
     `DOCS_BUILD_VERSIONS=next,8.10 DOCS_SKIP_GENERATED_REFERENCES=true DOCS_SKIP_LLMS_TXT=true DOCUSAURUS_NO_PERSISTENT_CACHE=true DOCUSAURUS_SSG_WORKER_THREAD_COUNT=4 npm run build`
     Scoped builds do not check root-relative links, so also verify each new link target exists in that version's folder.
9. **`/connector-docs-final-check`** — independent, read-only check of every touched version, run in a fresh subagent. Give it the connector, the branch, and the result of the scoped build from step 8 (with the commit it ran on); the subagent does not build. Fix the findings in the main thread and run it again until the verdict is "ready". Do not open the PR before that.
10. **Open a draft PR with `/create-pr`.** Commit only the connector's docs files (not `.claude/`), with `docs(connectors): rework <connector> ...` as the message. If the pre-commit hook fails on the node version, set `ASDF_NODEJS_VERSION` instead of skipping hooks. In the PR description, list per docs version what changed, the template versions used, anything unverified, and link camunda/team-connectors#1115. Use the labels `component:docs`, `component:connectors`, `epic:connectors-restructure`, and `low prio` unless the user says otherwise. Do not run `/backport` on top of this flow, because step 7 already works per docs version.
11. **Update the tracking issue with `/connector-docs-update-status`** right after the PR is open: mark the connector as in progress with a link to the PR, and mark it reworked after merge. Show the user the new table before editing the issue.

## One subagent per docs version

After step 2, handle each docs version in its own subagent (`general-purpose`), started in parallel: `next` (`docs/`, the unreleased version, one above the newest entry in `versions.json`), then each `versioned_docs/version-<N>/`. Each subagent runs steps 3–7 for its version only, against the template version that applies to it, and does not commit.

- Brief each subagent with: the connector, its docs file for that version, the element template file and version for that docs version (from step 2: the newest template in `versioned/` whose `engines.camunda` minimum fits that version), the finished `docs/` page as the structure reference, and the rules below.
- Docs versions differ in more than properties: link targets (for example `/components/console/...` versus `/components/hub/...`), available shared partials, and component paths. Subagents keep version-specific links and do not copy them from `docs/`.
- Older versions may lack the shared partials (`_connector-outbound-basics.md`, `_connector-error-handling.md`) in `react-components/`. Keep the existing `connector-task.md` component there; do not create new shared partials in versioned folders.
- Do not apply new-version features to an older version. Add only what that version's template contains.
- Subagents edit only their own version's file. The main thread reviews each result, runs the formatter, and does steps 8–11.

## Running several connectors in parallel (worktree agents)

To rework several connectors at once, start one `general-purpose` agent per connector with `isolation: "worktree"`. Brief each one with the following. These come from a run where six of ten agents failed at setup.

- **Git form.** The global RTK hook rewrites `git ...` to `rtk git ...`, and the worktree-isolation guard refuses that form because it cannot tell which worktree it targets. Tell every agent to call git as `/usr/bin/git` with plain arguments (`/usr/bin/git fetch origin`, `/usr/bin/git checkout -b <branch> origin/main`, `/usr/bin/git commit ...`), run from its own worktree. No `git -C`, no `rtk git`, no `cd ... && git`. If the guard still refuses, the agent stops and reports. It does not look for other ways around the guard.
- **Skills in the worktree.** The `connector-docs-*` skills are tracked, so a worktree branched from a recent `origin/main` contains them under `.claude/skills/`. If a worktree predates them, point agents at the main checkout's `.claude/skills/` directory.
- **No `node_modules` in the worktree.** Format with the main checkout's `node_modules/.bin/prettier` and `ASDF_NODEJS_VERSION` set. The scoped build cannot run there. Agents report it as skipped, and the main thread runs it later in a checkout that has `node_modules`.
- **Agents cannot start sub-agents.** Each agent handles all docs versions of its connector one after another, and does the final check inline. Run an independent `/connector-docs-final-check` from the main thread before any PR.
- **Shared scratchpad.** Parallel agents share one scratchpad. Use file names that start with the connector name, for example `google-drive-props.json`.
- **Stop before outward-facing steps.** Agents commit locally but do not push, open a PR or edit the tracking issue. The main thread does steps 10 and 11 after the user confirms.

## Rules

- A subagent that finds the version or file it was given missing, or something unclear, stops and reports instead of guessing or creating files. The main thread decides.

- Do not change behavior descriptions you cannot confirm from the templates or the connector source in `~/Documents/connectors`. Ask the user instead of guessing.
- Keep the PR to one connector. Report anything out of scope (wrong content on other pages) at the end instead of fixing it.
