---
name: connector-docs-split-inbound-outbound
description: Use when a connector docs page combines inbound and outbound variants in tabs and should be split into separate pages, following the Email connector docs as the reference.
user-invocable: true
argument-hint: "<docs page path>"
---

# /connector-docs-split-inbound-outbound — one page per connector type

Reference: `email-inbound.md` and `email-outbound.md` (split in camunda-docs#8525, `chore(connectors): Split up email connector docs in two files`). Look at that change with `git show` before starting.

Applies only to pages with inbound and outbound content in tabs, for example Kafka, RabbitMQ, SQS, SNS, EventBridge, Slack, GitHub, Twilio.

## Steps

1. Confirm the split with the element templates (`/connector-docs-find-templates`): an inbound template exists (start event, intermediate, boundary, message start) and an outbound one. If only one exists, there is nothing to split.
2. Create `<name>-inbound.md` and `<name>-outbound.md` next to the original. Reuse the original `id`s where possible; set unique `id`, `title` and `sidebar_label`.
3. Move each tab's content into its page. Content shared by both (prerequisites, authentication) goes into a partial in `docs/components/connectors/out-of-the-box-connectors/_partials/` imported by both, or is repeated only if it is short.
4. Remove the `Tabs` wrapper, and delete the original page only after the next step.
5. Update everything that points to the old page:
   - `sidebars.js` (and `versioned_sidebars/` if you also split versioned pages),
   - links in other docs (`grep -rn "<old-slug>" docs versioned_docs`),
   - `static/.htaccess` redirect from the old URL to the outbound page, or to a short landing choice if both are common,
   - the `documentationRef` in the element templates points to the old URL. Do not edit the connectors repo; list the templates that need a new link in the PR description for the Connectors team.
6. Apply the rest of the rework with `/connector-docs-apply-template` and `/connector-docs-dedupe-generic-sections` on each new page.

## Versions

Split the page in **every docs version** that has it (`docs/` and each `versioned_docs/version-<N>/`) where the connector exists with both variants, without asking. Decided by the user after the SNS, EventBridge and SQS reworks (#10550, #10551, #10553): all versions get the same file names so redirects, sidebars and links stay consistent. Check each version's templates (`/connector-docs-find-templates`) and skip a version only if its templates lack one of the two variants.

For every version also update:

- that version's sidebar (`sidebars.js` for `docs/`, `versioned_sidebars/version-<N>-sidebars.json`): both pages go under **one** sidebar entry, a nested category named like the sidebar label of the other connectors in that parent category (for example `AWS SQS`), never as two flat items. Replace the old single item in place, keeping its position. Reference: the Email category and the `AWS SNS` category:

  ```js
  {
    "AWS SQS": [
      "components/connectors/out-of-the-box-connectors/amazon-sqs-inbound",
      "components/connectors/out-of-the-box-connectors/amazon-sqs-outbound",
    ],
  },
  ```

  In `versioned_sidebars/*.json` use the same shape without trailing commas (JSON); check the file parses. Check the result in the dev server: the side pane must show one collapsible entry with two pages,

- the connector links in that version's `react-components/_connectors-table.js` (and `_connectors-card-data.js` if it lists the page),
- `static/.htaccess`: redirect the old slug to the outbound page, or to the inbound page when the old URL's query has the old tab parameter (for example `?amazonsns=inbound`), for the unprefixed path and each versioned prefix (`next/`, `8.9/`, ...). Retarget existing legacy rules (`aws-<name>`, `aws-<name>-inbound`) to the new pages,
- the template to use per version: `/connector-docs-find-templates` per variant, since inbound and outbound template versions differ.

Versions without the shared partials (for example 8.8) keep `connector-task.md` and one manual `## Troubleshooting` heading; do not add the partials there.
