---
name: connector-docs-verify-properties
description: Use to compare the properties documented on a connector docs page with the real element templates, per docs version, and report missing, stale and version-specific properties. Read-only.
user-invocable: true
argument-hint: "<docs page path or connector name>"
---

# /connector-docs-verify-properties — docs vs element templates

Read-only audit. Run `/connector-docs-find-templates` first, or let this skill do it.

## 1. Run the comparison for every docs version

```bash
S=.claude/skills/connector-docs-find-templates/scripts/template_props.py
$S compare <connector> docs/components/connectors/out-of-the-box-connectors/<page>.md --filter <outbound|inbound>
$S compare <connector> versioned_docs/version-8.9/components/connectors/out-of-the-box-connectors/<page>.md --filter <...> --versions 8.9
```

Use the file of each docs version for its own version; the default run compares one file against all versions.

Output per version and template id: `missing_in_docs` (template property labels not found in the page tables) and `not_in_template` (page table rows not matching any template label).

## 2. Interpret the result, do not copy it

The script compares normalized labels, so it produces false positives:

- Wording differs ("Max emails to read" vs "Maximum number of emails to be read"). Match these by meaning using the template `id`, `description` and `tooltip`; they are label fixes, not add/remove.
- Properties shared by all connectors and covered by the shared sections (Result variable, Result expression, Error expression, Retries, Retry backoff, Output mapping) are expected to be missing from the page after the rework. Do not report these.
- Conditional properties: a property with `condition` only shows for certain selections. Check the page documents it under the matching operation or authentication option.
- Dropdown options: compare `choices` with the options listed on the page.

## 3. Classify each finding

- **Missing** — in the template for this version, not documented.
- **Stale** — documented, no longer in the template for this version (removed or renamed).
- **Wrong label** — same property, different wording.
- **Wrong detail** — type, required (`optional` absent means required unless a constraint says otherwise), choices, or condition differ.
- **Version-specific** — present in some docs versions only. Record which.

## Output

A table per docs version: finding type, property, template file and template version, docs location, and proposed action. State what you could not verify (for example behavior described in prose). Do not edit files; hand the findings to `/connector-docs-sync-properties`.
