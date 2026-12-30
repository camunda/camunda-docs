---
name: connector-docs-final-check
description: Use as the last step before opening a connector docs rework PR, to independently check every touched docs version for property accuracy, structure, links, examples against the connector source, formatting, build, and scope. Read-only; reports findings, edits nothing.
user-invocable: true
argument-hint: "<connector name> [branch]"
---

# /connector-docs-final-check — independent check before the PR

Read-only. Run it in a **fresh subagent** (`general-purpose`) that gets only the connector name, the branch, and this skill, not the author's reasoning, so the check is independent. The main thread fixes the findings and runs the check again until it has none left.

## Inputs

- Connector (for example `AWS S3`) and the branch with the changes.
- Derive the rest yourself: changed files with `git diff --name-only origin/main...HEAD`, docs versions from the paths (`docs/` is next, `versioned_docs/version-<N>/`), connector directory with `/connector-docs-find-templates`.

Run `git -C ~/Documents/connectors fetch` first so the connectors repo refs are current. Templates always come from the `versioned/` folder on `main` (see `/connector-docs-find-templates`), never from `stable/<N>` branches: templates on stable branches are never released. Java source is different: it ships from the stable branches, so check output and response examples against `origin/stable/<N>`.

## Checks, for each touched docs version

1. **Scope.** The diff contains only the connector's docs pages (and shared pages the change needed, for example `use-connectors/`). No `.claude/`, build output, `package-lock.json`, or unrelated pages. Versions touched match the expectation: `docs/`, plus released versions where the connector exists and is maintained (`versions.json`). Flag any version that has the page but was skipped, without a reason.
2. **Properties.** Run `.claude/skills/connector-docs-find-templates/scripts/template_props.py compare` for the page and that version. Every finding must be a known false positive (shared-section properties, wording differences you can confirm by meaning). The script picks, per template id, the newest template in the root and `versioned/` folders whose `engines.camunda` minimum fits that docs version. Check required state, choices and conditions in the tables against the template JSON, not only the labels.
3. **Version leakage.** Properties and features of a newer template do not appear in an older version's page, and no feature present in that version's template is missing.
4. **Structure.** The page follows `docs/components/connectors/_template-page.md`: about, prerequisites, shared basics, configuration tables, operations with Input parameters and Output, error handling (`<ErrorHandling />` once, with no extra `## Troubleshooting` heading above it, because the partial renders that heading; check there is exactly one `Troubleshooting` heading per page in every version). No copy-pasted activation condition, correlation, deduplication, or "how to add a connector" content. Versions without the shared partials keep `connector-task.md`. If the page was split into inbound and outbound pages, every touched sidebar (`sidebars.js` and each `versioned_sidebars/version-<N>-sidebars.json`) lists them under one nested category, not as two flat items, and the old slug is gone from all sidebars.
5. **Links and imports.** Every internal link and import target exists in that version's folder, including cross-version differences (for example secrets and credentials pages). Anchors that other pages or element templates link to still exist. Search for the page slug with an anchor and for each removed or renamed heading: `grep -rnE "<page-slug>(\.md)?#" docs versioned_docs`, `grep -rn "<old heading text>" docs versioned_docs`, and check the `documentationRef` values in the element templates (they point at the page slug). The scoped build does not check root-relative links, so do this check by hand.
6. **Examples and output.** Response examples and output descriptions match the connector source on the branch of that version (`origin/stable/<N>`, `origin/main` for next), because the Java source ships from the stable branches while the docs only describe the input properties from the element templates: the response model, executor and tests. Read the response model, the executor, and the tests first (for example `*Response.java`, `Element.java`, `*Executor.java`, and `*Test.java` in `connectors/<connector>/src`). If the JSON shape depends on serialization, reproduce it rather than assume. Recipe: copy the response records into a small `T.java` that prints `new ObjectMapper().writeValueAsString(...)`, then run it with the Jackson 2 jars from `~/.m2/repository/com/fasterxml/jackson/core/` (databind, core, annotations, same version, not the `-sources` jars or `tools/jackson`): `java -cp <databind>:<core>:<annotations> T.java`. Example values must be plausible and consistent (types match: a key is a string, not `true`).
7. **Style.** Spot check against `.github/instructions/content.instructions.md`: sentence-case headings, American English, second person, descriptive link text, Oxford comma, no invented examples or defaults.
8. **Format and build.** Prettier clean on the changed files (`ASDF_NODEJS_VERSION=<installed> node_modules/.bin/prettier --check <files>`). The main thread runs the scoped build (see `/connector-docs-rework` step 8) and passes the result and the commit it ran on into your brief. You do not start servers or builds. If the brief has no build result for the current commit and the changes touched links or structure, report "build not verified" as a should-fix.
9. **PR text** (when a PR exists). The description lists the versions, template versions used, and open points, links team-connectors#1115, and the template checkboxes match the change.

## Report

Per docs version, one line per finding: `file:line — severity (blocker, should-fix, note) — problem — proposed fix`. Then a short list of what you could not verify. End with a verdict: **ready** (no blockers, no should-fix) or **not ready**. Do not edit files, commit, or push.
