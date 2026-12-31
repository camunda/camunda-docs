---
name: connector-docs-apply-template
description: Use to restructure a connector docs page to the standard connector page template (about, prerequisites, shared basics, configuration tables, operations, troubleshooting).
user-invocable: true
argument-hint: "<docs page path>"
---

# /connector-docs-apply-template — apply the connector page template

Template: `docs/components/connectors/_template-page.md`. Finished examples: `amazon-textract.md`, `email-outbound.md`, `email-inbound.md` in `docs/components/connectors/out-of-the-box-connectors/`. Follow them, and the style rules in `.github/instructions/content.instructions.md`.

## Structure, in order

1. One-sentence intro starting with a verb.
2. `## About this connector` — what it does, when to use it, marketplace tip if applicable.
3. `## Prerequisites` — external accounts, permissions, tokens.
4. `<OutboundConnectorBasics />` or `<InboundConnectorBasics />` (imports from `docs/components/react-components/`). Check the import path depth matches the file location.
5. `## Configuration` — tables grouped by area (Authentication, Payload, Advanced). Columns: Property, Type, Required, Description, Example. Use the **label shown in the Modeler**, which is the template `label`.
6. `## Operations` — one subsection per operation: `### <Action-oriented name>`, a one-sentence description, `#### Input parameters` table, `#### Output` (reference or code block, plus a FEEL example for the most useful field).
7. `<ErrorHandling />`, plus connector-specific errors. The partial renders the `## Troubleshooting` heading itself: do not add your own `## Troubleshooting` heading above it (it would be duplicated). Put connector-specific errors as `###` subsections after the component, or before it under a different heading. Check each version's `_connector-error-handling.md` for the heading before adding one.
8. At least one short end-to-end example for business connectors, where one exists or is easy to confirm.

## Rules

- Keep existing correct content, including images, admonitions and links. Move it; do not rewrite it.
- Replace "how to add a connector to a BPMN element" steps with the shared basics component.
- Convert bullet-based parameter lists to tables. Do not invent types, defaults or examples: take them from the element template (`/connector-docs-find-templates`) or leave the cell empty and report it.
- Headings: sentence case, action oriented. Keep existing anchors where other pages link to them (`grep` for `#anchor` across `docs/`), and add a redirect or keep the heading if you must rename.
- Each docs version is reworked by its own subagent (see `/connector-docs-rework`). In versions without the shared partials, keep the existing `connector-task.md` component instead of `<OutboundConnectorBasics />`.

Validate: run the formatter for the changed files.
