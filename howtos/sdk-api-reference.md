# SDK API Reference Documentation

The docs include generated API reference documentation for the Camunda SDKs. Unlike the [interactive API explorers](./interactive-api-explorers.md) (which render an OpenAPI spec as a Swagger-style explorer), the SDK API references are generated from the SDK source code using language-specific documentation tools and synced into this repo as Markdown.

## Overview

| SDK        | Source repo                                                                                     | Doc tool                                           | Workflow                                                                    |
| ---------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------- |
| TypeScript | [orchestration-cluster-api-js](https://github.com/camunda/orchestration-cluster-api-js)         | TypeDoc + typedoc-plugin-markdown                  | [sync-ts-sdk-docs.yaml](../.github/workflows/sync-ts-sdk-docs.yaml)         |
| Python     | [orchestration-cluster-api-python](https://github.com/camunda/orchestration-cluster-api-python) | README splitter + Sphinx + sphinx-markdown-builder | [sync-python-sdk-docs.yaml](../.github/workflows/sync-python-sdk-docs.yaml) |

## How it works

Each SDK repo has its own doc generation pipeline that produces Markdown files compatible with Docusaurus. A GitHub Actions workflow in this repo (camunda-docs) checks out the SDK, generates the docs, copies them into the appropriate location, and opens a PR.

### Automatic synchronization (next version)

The sync workflows run on a weekly schedule (Thursdays at 4 PM UTC). They pull from the SDK's `main` branch and update the docs in the `docs/` directory (the "next" version).

If you've made changes to an SDK's `main` branch but do not require urgent documentation updates, wait for the scheduled workflow.

If you require urgent updates, trigger the workflow manually from the Actions tab with no `docs_version` input (or leave it empty).

### Automatic synchronization (released versions, Python only)

The scheduled run of the [Python workflow](../.github/workflows/sync-python-sdk-docs.yaml) also updates the released versions that have a matching stable branch in the SDK repo:

| Docs version | SDK branch  | Docs directory                 |
| ------------ | ----------- | ------------------------------ |
| Next         | `main`      | `docs/`                        |
| 8.10         | `stable/10` | `versioned_docs/version-8.10/` |
| 8.9          | `stable/9`  | `versioned_docs/version-8.9/`  |

Each version runs as a separate job and opens its own PR, only if its docs changed. There is no Python SDK branch for 8.8.

The other SDK workflows update released versions only when you run them manually.

### Update the synced versions for a new release

When you release a new docs version (for example, 8.11), add it to the Python workflow's schedule:

1. Confirm the SDK repo has the matching stable branch (for example, `stable/11`).
2. Confirm `versioned_docs/version-8.11/` exists.
3. Add the version to the `matrix.version` list in [sync-python-sdk-docs.yaml](../.github/workflows/sync-python-sdk-docs.yaml).
4. Update the table of synced versions in this guide.
5. Run the workflow manually with `docs_version` set to the new version and `dry_run` enabled to confirm the branch builds.

When you archive a docs version, remove it from the list and the table.

### Updating a released version (backport)

To update the API reference for a released docs version (e.g. 8.10):

1. Go to the Actions tab and select the SDK sync workflow.
2. Click **Run workflow**.
3. Enter the version number in the `docs_version` field (e.g. `8.10`).
4. The workflow will:
   - Check out the SDK's `stable/10` branch.
   - Generate the docs.
   - Copy them into `versioned_docs/version-8.10/apis-tools/...` (not `docs/`).
   - Open a PR against `main`.

The PR branch is version-scoped (e.g. `update-ts-sdk-docs-8.10`), so a backport sync and a next-version sync can coexist without conflicts.

> **Note:** The `sdk_ref` input is available for advanced use (e.g. testing from a feature branch) but is ignored when `docs_version` is set, since the SDK branch is derived from the version (`stable/<minor>`).

## Where the docs live

### Next version (`docs/`)

| SDK        | Content                     | Location                                    |
| ---------- | --------------------------- | ------------------------------------------- |
| TypeScript | Landing page                | — (uses existing `typescript-sdk.md`)       |
| TypeScript | API reference               | `docs/apis-tools/typescript/api-reference/` |
| Python     | Landing page                | `docs/apis-tools/python-sdk.md`             |
| Python     | Section pages (from README) | `docs/apis-tools/python-sdk/*.md`           |
| Python     | API reference               | `docs/apis-tools/python-sdk/api-reference/` |

### Released versions (`versioned_docs/`)

Same paths, under `versioned_docs/version-X.Y/` instead of `docs/`.

## Sidebar configuration

The TypeScript SDK API reference uses a Docusaurus [autogenerated sidebar](https://docusaurus.io/docs/sidebar/autogenerated). This is configured in `sidebars.js` and relies on `_category_.json` files and `sidebar_position` frontmatter in the generated Markdown to control ordering.

The Python SDK uses an autogenerated sidebar, controlled by `sidebar_position` frontmatter in each page and a `_category_.json` in `api-reference/`. The Python SDK's `README.md` is split into individual pages (one per H2 section) by `scripts/generate_landing_page.py` in the SDK repo; these section pages sit alongside the `api-reference/` directory under `apis-tools/python-sdk/`.

## Relationship to the REST API sync

The [REST API sync workflow](../.github/workflows/sync-rest-api-docs.yaml) documented in [interactive-api-explorers.md](./interactive-api-explorers.md) syncs the OpenAPI specification for the interactive API explorer. The SDK sync workflows documented here are separate — they sync generated SDK reference documentation (classes, methods, types) produced by the SDK repos.

## Adding a new SDK

To add a sync workflow for a new SDK:

1. Create a workflow file in `.github/workflows/sync-<name>-sdk-docs.yaml` following the pattern of the existing workflows.
2. Add a sidebar entry in `sidebars.js` for the new SDK's docs location.
3. Ensure the SDK repo has a doc generation command that produces Docusaurus-compatible Markdown (with `mdx: { format: md }` frontmatter).

## Testing locally

You can test the Python integration using `act`:

```bash
act workflow_dispatch \
  -W .github/workflows/sync-python-sdk-docs.yaml \
  --input dry_run=true \
  --input sdk_ref=main \
  --bind
```

You need to move the content, as the files are output to a different directory when run locally:

```bash
rm -rf docs/apis-tools/python-sdk && mv docs/docs/apis-tools/python-sdk docs/apis-tools/python-sdk && rm -rf docs/docs/apis-tools
```
