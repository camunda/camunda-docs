# Prior knowledge (proof of concept)

Modular prior-knowledge topics for Self-Managed docs. Each topic is a skill set or body of prerequisite knowledge, such as "Kubernetes" or "AWS". A page lists the topics it assumes, so readers know what the page expects and a separate gap-finding tool can check whether the page covers what those readers don't know. The union of a page's topics defines the reader persona for that page.

Assessing pages for gaps is not part of this directory. This directory holds the prior-knowledge data.

## Pieces

1. `prior-knowledge.yaml` defines the topics. Each lists what the reader `knows` and what they `does_not_know`.
2. A doc declares its audience in frontmatter:

   ```yaml
   prior-knowledge:
     - kubernetes
     - helm
   ```

   The reader is expected to know the union of the listed topics.

3. The `<PriorKnowledge />` component (`src/components/PriorKnowledge`) renders a "Who this page is for" box from the page's `prior-knowledge` frontmatter. It lists each topic with a one-line summary. Place `<PriorKnowledge />` in the page body, usually right before the first `##` heading. The `static/plugins/prior-knowledge` plugin passes the catalog from `prior-knowledge.yaml` to the component at build time.
4. `validate.js` checks that `prior-knowledge.yaml` is well formed and that every `prior-knowledge` entry refers to a defined topic.
5. `lib.js` has the shared loaders (`loadTopics`, `findTaggedDocs`).

## Commands

```shell
npm run prior-knowledge:validate  # check prior-knowledge.yaml and all prior-knowledge lists
```

## Adding a topic

Add an entry to `prior-knowledge.yaml` with `id`, `name`, `summary`, `knows`, and `does_not_know` (and optionally `related`), then run `npm run prior-knowledge:validate`. Keep `knows` items concrete and testable.

## Scope

Only `docs/` (Next) is scanned. Versioned docs are ignored. The scripts use `js-yaml` and `gray-matter`, which are already installed as Docusaurus dependencies.
