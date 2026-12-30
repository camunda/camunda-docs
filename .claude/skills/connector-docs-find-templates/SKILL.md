---
name: connector-docs-find-templates
description: Use to locate the element templates in the connectors repo for a connector docs page and map them to docs versions (next and each version in `versions.json`). First step before verifying or syncing properties.
user-invocable: true
argument-hint: "<connector name or docs page path>"
---

# /connector-docs-find-templates — map a docs page to its element templates

Source of truth for connector properties is `~/Documents/connectors` (override with `--repo`). Read-only; do not edit that repo.

## 1. Find the connector directory

Templates live in `~/Documents/connectors/connectors/<connector>/element-templates/`:

- `*.json` in the folder root: the latest template, for the current development version (docs `next`).
- `versioned/<name>-<N>.json`: older template versions, kept because deployed processes still use them.
- `hybrid/`: hybrid-mode variants of the same templates. Ignore for property tables unless the page documents hybrid mode.

Find the connector for a docs page by its published URL:

```bash
grep -rl "out-of-the-box-connectors/<slug>/" ~/Documents/connectors/connectors/*/element-templates/*.json ~/Documents/connectors/connectors/*/*/element-templates/*.json
```

(`documentationRef` points at the docs page.) Some connectors have several templates (for example outbound plus inbound start, intermediate and boundary variants) that share one docs page.

## 2. Map templates to docs versions

Each template has `version` and `engines.camunda` (for example `^8.9`), the **minimum** Camunda version it applies to. A docs version V shows, per template `id`, the highest template `version` whose minimum is at most V.

Docs versions come from `versions.json` plus `next` (`docs/`). `next` is the number above the newest entry in `versions.json`: when `versions.json` lists `8.10`, `docs/` is 8.11 and `versioned_docs/version-8.10/` is a released version. The two can be identical for a connector, but both must be checked. In `--versions`, write `next` for the unreleased version. Do not guess which Camunda version a template change shipped in, and do not look at the connectors repo's `stable/8.x` branches: the `engines.camunda` minimum in the root and `versioned/` templates on `main` is the only source. Templates without a `version` field are legacy and lose to any versioned template. Run `git -C ~/Documents/connectors fetch` and make sure `main` is current first.

The script accepts the connector as a directory below `connectors/` (`aws/aws-s3`) or as a loose name (`AWS S3`, `s3`). It stops with the candidates when the name is ambiguous. List all directories with templates:

```bash
ls -d ~/Documents/connectors/connectors/*/element-templates ~/Documents/connectors/connectors/*/*/element-templates
```

## 3. Get the properties per docs version

```bash
.claude/skills/connector-docs-find-templates/scripts/template_props.py props <connector> [--filter outbound]
```

Prints JSON: docs version → template id → template version, file, and visible properties (label, type, group, id, optional, condition, tooltip, choices). Hidden properties and properties without a label are skipped because users never see them.

## 4. Find the docs files per version

- `next`: `docs/components/connectors/...`
- released: `versioned_docs/version-<N>/components/connectors/...`

The path or file name can differ between versions. Check each one exists; use the page title or a distinctive heading if not, as described in `/backport`.

## Output

Report: connector directory, template ids with their file names, a docs-version table (version, template version, docs file, or "page missing"), and anything unclear. Hand this to the next skill.
