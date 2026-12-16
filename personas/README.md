# Personas (proof of concept)

Modular reader personas for Self-Managed docs. Each persona is a bundle of prerequisite knowledge, such as "Kubernetes" or "AWS". A page lists the personas it is written for, so readers know what the page assumes and a separate gap-finding tool can check whether the page covers what those readers don't know.

Assessing pages for gaps is not part of this directory. This directory holds the persona data and keeps the pages that use it consistent.

## Pieces

1. `personas.yaml` defines the personas. Each lists what the reader `knows` and what they `does_not_know`.
2. A doc declares its audience in frontmatter:

   ```yaml
   target-personas:
     - kubernetes
     - helm
   ```

   The reader is expected to know the union of the listed personas.

3. `sections.js` generates a "Who this page is for" section at the top of each page that has `target-personas`. It lists each persona the page is written for with a one-line summary. The section sits between `<!-- personas:start -->` and `<!-- personas:end -->` markers. Don't edit inside the markers.
4. `validate.js` checks that `personas.yaml` is well formed and that every `target-personas` entry refers to a defined persona.
5. `lib.js` has the shared loaders (`loadPersonas`, `findTaggedDocs`).

## Commands

```shell
npm run personas:validate          # check personas.yaml and all target-personas lists
npm run personas:sync              # write or refresh the generated section in every tagged doc
node personas/sections.js --check  # fail if any generated section is missing or stale
```

## Adding a persona

Add an entry to `personas.yaml` with `id`, `name`, `summary`, `knows`, and `does_not_know` (and optionally `related`), then run `npm run personas:validate`. Keep `knows` items concrete and testable. After changing a persona or a page's `target-personas`, run `npm run personas:sync`.

## Scope

Only `docs/` (Next) is scanned. Versioned docs are ignored. The scripts use `js-yaml` and `gray-matter`, which are already installed as Docusaurus dependencies.
