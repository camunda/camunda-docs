---
name: connector-docs-sync-properties
description: Use to update a connector docs page so its properties match the element templates for each docs version - add missing properties, remove no longer existing ones, fix labels, types and options.
user-invocable: true
argument-hint: "<docs page path> [findings from /connector-docs-verify-properties]"
---

# /connector-docs-sync-properties — make the docs match the templates

Input: the findings of `/connector-docs-verify-properties`. Run that first if you have none.

## Rules

- **Per docs version.** Edit `docs/` (next) and each `versioned_docs/version-<N>/` file with the findings of that version. A property added in a template with minimum `^8.10` goes only into `docs/`, not into 8.9. If a feature is not in a version's template, remove it there.
- **Source of truth is the template**, not the old page text. Take label, type, required state, choices and condition from the template JSON. Take description text from the template `description` or `tooltip` and rewrite it to the docs style; do not copy it blindly.
- **Missing:** add a table row in the section matching the template `group` (and `condition`, which tells under which operation or authentication option it appears). For new operations, add a full operation subsection following `/connector-docs-apply-template`.
- **Stale:** remove the row and any prose that depends on it. Search the page for other mentions (examples, screenshots, FEEL snippets, admonitions) and report what you could not update, such as outdated screenshots.
- **Renamed:** use the new label. Keep old anchors only if other pages link to them.
- **Version-specific in prose:** when a property exists only from a given version, say so once, for example in the Description column: "Available from 8.10." Do this only in versions where it differs, and use the form the repo already uses (check `content.instructions.md` and similar pages).
- **Hybrid-only or Self-Managed-only properties:** keep the existing "hybrid/Self-Managed only" notes. Do not infer them.
- **Unknowns:** types the templates express as `Dropdown`, `Boolean`, `String`, `Text`, `Number`. Leave Example cells empty rather than inventing values, and list them in the report.

## After editing

1. Re-run `/connector-docs-verify-properties` and confirm the remaining findings are only the expected false positives.
2. Run the formatter for the changed files.
3. Report: per version, rows added, removed, relabeled; items left open.

Do not create the PR here; use `/create-pr`.
