---
name: connector-docs-dedupe-generic-sections
description: Use to remove copy-pasted generic sections (activation condition, correlation, deduplication, response mapping, error handling, "how to add a connector") from a connector docs page and link to the shared how-to pages instead.
user-invocable: true
argument-hint: "<docs page path>"
---

# /connector-docs-dedupe-generic-sections — remove copy-pasted content

Generic modeling content belongs in shared pages, not on each connector page:

- Inbound basics, outbound basics, error handling: `docs/components/react-components/_connector-inbound-basics.md`, `_connector-outbound-basics.md`, `_connector-error-handling.md`.
- Use an inbound / outbound connector pages in `docs/components/connectors/use-connectors/`.

## Steps

1. Find candidates: headings or paragraphs about activation condition, correlation (key, message ID, TTL, message name), deduplication, result variable/expression, error expression, retries, applying/choosing the element template.
2. Compare each with the shared source. If the connector page says the same, delete it and rely on the shared component or a link.
3. If the connector page says something **different or more specific** (for example a default correlation behavior of that connector, or a message ID that differs), keep it, trim it to the connector-specific part, and link to the shared page for the general explanation.
4. If the shared pages are missing something you found on several connector pages, do not add it to the connector page. Report it so the shared content can be improved (see the to-dos in team-connectors#1115, for example the "handle secrets securely" warning).
5. Check links: `grep -rn "#<removed-anchor>" docs versioned_docs` and fix or redirect anything that pointed to a removed heading.

Keep the change reviewable: the PR should show what was deleted and where the content now lives. List removed sections in the PR description.
