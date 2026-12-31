---
name: connector-docs-update-status
description: Use to refresh the connector docs rework status table in the tracking issue (camunda/team-connectors#1115) from the current docs on main.
user-invocable: true
argument-hint: "[connector names to mark as reworked]"
---

# /connector-docs-update-status — update the tracking table

Tracking issue: camunda/team-connectors#1115. It holds a table of connector pages with a status and three check columns (template and shared sections, parameter tables, no copy-pasted generic sections).

## Steps

1. Read the issue body: `gh issue view 1115 --repo camunda/team-connectors --json body --jq .body`.
2. On an up-to-date `main` (`git fetch` first; do not trust a stale local branch), recompute each row from `docs/components/connectors/`:
   - Template and shared sections: the page imports `_connector-inbound-basics`, `_connector-outbound-basics` or `_connector-error-handling`.
   - Parameter tables: tables with a `Required` column.
   - No copy-pasted sections: no headings for activation condition, correlation or deduplication.
   - Status: ✅ Reworked (template used), 🟡 Partly, ⬜ Not started, 🔄 In progress (a draft or open rework PR exists; put the PR link in the row and keep this until it is merged).
3. Add rows for new connector pages, and mark removed pages. Update the counts in the issue.
4. A ✅ from these checks is a heuristic. For pages the user says were reworked, also check `/connector-docs-verify-properties` had no open findings. If it did, keep 🟡 and note why.
5. **Show the user the new table and the diff before editing the issue**, then `gh issue edit 1115 --repo camunda/team-connectors --body-file <file>`. Editing the issue is visible to the whole team, so ask for confirmation each time.

Add the PR link next to the row of each connector reworked, so the history is traceable.
