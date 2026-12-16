# Personas (proof of concept)

Modular reader personas for Self-Managed docs. Each persona is a bundle of prerequisite knowledge, such as "Kubernetes" or "AWS". A page lists the personas it is written for, so readers know what the page assumes and a separate gap-finding tool can check whether the page covers what those readers don't know.

Assessing pages for gaps is not part of this directory. This directory holds the persona data.

## Pieces

1. `personas.yaml` defines the personas. Each lists what the reader `knows` and what they `does_not_know`.
2. A doc declares its audience in frontmatter:

   ```yaml
   target-personas:
     - kubernetes
     - helm
   ```

   The reader is expected to know the union of the listed personas.

3. The `<TargetPersonas />` component (`src/components/TargetPersonas`) renders a "Who this page is for" box from the page's `target-personas` frontmatter. It lists each persona with a one-line summary. Place `<TargetPersonas />` in the page body, usually right before the first `##` heading. The `static/plugins/personas` plugin passes the catalog from `personas.yaml` to the component at build time.
4. `validate.js` checks that `personas.yaml` is well formed and that every `target-personas` entry refers to a defined persona.
5. `lib.js` has the shared loaders (`loadPersonas`, `findTaggedDocs`).

## Commands

```shell
npm run personas:validate  # check personas.yaml and all target-personas lists
```

## Adding a persona

Add an entry to `personas.yaml` with `id`, `name`, `summary`, `knows`, and `does_not_know` (and optionally `related`), then run `npm run personas:validate`. Keep `knows` items concrete and testable.

## Scope

Only `docs/` (Next) is scanned. Versioned docs are ignored. The scripts use `js-yaml` and `gray-matter`, which are already installed as Docusaurus dependencies.
