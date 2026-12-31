# Feature folder structure template

> **Status: draft proposal.** Every new feature gets the same folder tree, so readers, writers, and AI agents can predict where content lives.

## Principles

- **One folder per feature.** The folder name is the feature name in kebab-case.
- **One landing page per feature**, named after the folder, as the sidebar category link.
- **About is a folder** with its own landing page, and it is mandatory for every feature. The About page holds the definition of the feature, which is the minimum a new feature must document. Concept pages are optional and are added only when the feature has concepts to explain. A concept that groups several sub-concepts and pages can live in a subfolder within About.
- **How-tos are not a folder.** How-to pages sit in the feature folder and are grouped as "How-tos" in the sidebar.
- **Troubleshooting is a page, or a folder when there is more than one page.** A single troubleshoot page sits in the feature folder as a how-to. With more than one, the pages move into a `troubleshooting/` folder with its own landing page, like About. See the troubleshoot template.
- **Reference is a folder** for reference pages. There is no reference page template.
- **Optional Get started page** at the root of the feature folder. Write it with the how-to guide template.
- Omit a folder if it would be empty. Do not create folders with a single page unless more are planned. The About folder is the exception: it exists for every feature, even if it holds only the About page.
- **Install and Troubleshoot have their own templates** (`install.md`, `troubleshoot.md`), which are how-to variants. Install applies to installation guides, which today exist for Self-Managed. Get started pages are not changed.
- **One page, one type**, named by the title pattern for its content type in the framework proposal ([#568](https://github.com/camunda/documentation-team/issues/568)).
- **Co-located assets**: images and diagrams live in `img/` beside the pages that use them (see the [repo instructions](../../../.github/instructions/repo.instructions.md)). See [Components and assets](#components-and-assets).
- **Kebab-case file names** that match the page title. See [Page naming](#page-naming).

## Page naming

These rules keep the page title, the `id`, and the URL in sync ([#486](https://github.com/camunda/documentation-team/issues/486)). They apply to new pages and to existing pages when they get a substantial edit. Existing pages are not renamed in bulk, so published URLs stay stable.

- **File name, `id`, and last URL segment are identical**, in kebab-case, and derived from the full page title. For example, the title "Install Modeler" gives `install-modeler.md`, `id: install-modeler`, and a URL ending in `/install-modeler`.
- **Always set `id` in front matter**, equal to the file name. If a file is renamed later, the `id` keeps the URL stable.
- **`title` is the full, descriptive page title.** Use `sidebar_label` only when the title is too long for the sidebar. The short label never drives the URL, and it must still follow the title pattern for its content type. For example, a how-to keeps its leading action verb: shorten "Deploy Camunda 8 to Amazon EKS" to "Deploy to Amazon EKS", not "EKS deployment".
- **Get started page**: keep `get-started-with-<feature>` as the file name, `id`, and title, because the full name helps search and gives AI agents context. Set `sidebar_label: Get started` so the sidebar stays short.
- **No numeric prefixes** (such as `01-`) in file names or ids. The sidebar defines the order.
- **Use `slug` only for exceptions**, such as preserving a legacy URL.
- **Enforcement**: this convention is documented here and in the agent instructions ([#571](https://github.com/camunda/documentation-team/issues/571)) so agents follow it. A lint check may be added later.

## Components and assets

These rules say where React components and images live ([#8340](https://github.com/camunda/camunda-docs/issues/8340)). Like the page naming rules, they apply to new files and to pages that get a substantial edit. Nothing moves in bulk.

- **Shared components** go in `src/components/<PascalCase>/`, one folder per component, and are imported through `@site/src/components`. A component is shared when more than one feature area, or the site itself, uses it. Shared components are generic and take their content through props.
- **A feature's `react-components/` folder** holds what is specific to that feature: its data files, small page-specific components, and their CSS, as `_kebab-case` files. The leading underscore keeps Docusaurus from publishing them as pages. When a second feature area needs one of its components, move that component to `src/components/`. Data files stay with the feature that owns the content.
- **Images and diagrams** go in the feature's `img/` folder, so they version together with the docs. Excalidraw sources and PDFs live there too. Use descriptive kebab-case names, and search for an existing image before adding one.
- **Version-independent shared assets**, such as logos and generic diagrams, go in `static/img/`.
- **Legacy locations**: do not add files to `assets/` or `docs/images/`. Move existing images to `img/`, and React or CSS files in `assets/` to `react-components/`, feature by feature, whenever a page is edited.

## Tree

```text
docs/<area>/<feature>/
├── <feature>.md                         # Landing page (landing-page.md template)
├── get-started-with-<feature>.md        # Get started, optional (how-to-guide.md template)
├── about/                               # About: a folder with its own landing page
│   ├── about-<feature>.md               # About landing page: the definition of the feature (required)
│   ├── <concept-name>.md                # Concept, optional (concept.md template)
│   ├── <concept-name>.md                # One page per concept
│   └── <concept-group>/                 # Optional subfolder for a concept with sub-concepts
│       ├── <concept-name>.md            # The concept that groups the others
│       └── <sub-concept-name>.md        # Sub-concepts and related pages
├── install-<feature>.md                 # How-to: install, if the feature has an install guide (install.md template)
├── configure-<feature>.md               # How-to: configure
├── <verb>-<object>.md                   # How-to: one file per user task
├── troubleshoot-<feature>.md            # How-to: diagnose and fix common problems (troubleshoot.md template). Use this or the folder below
├── troubleshooting/                     # Optional: replaces the single page when there is more than one troubleshoot page
│   ├── troubleshoot-<feature>.md        # Landing page of the folder: the "Find your symptom" table
│   └── troubleshoot-<problem>.md        # One page per problem (troubleshoot.md template)
├── reference/                           # Reference pages, no template
│   └── <name>.md                        # Properties, options, limits
├── img/                                 # Screenshots and diagrams
└── react-components/                    # Feature data, small components, CSS (_name.js)
```

## Page inventory (minimum viable feature docs)

| Page                                               | Type         | Template     | Required?                                             | Notes                                                 |
| -------------------------------------------------- | ------------ | ------------ | ----------------------------------------------------- | ----------------------------------------------------- |
| `<feature>.md`                                     | Landing page | landing-page | Yes                                                   | Entry point and sidebar category link                 |
| `about/about-<feature>.md`                         | Landing page | landing-page | Yes                                                   | Defines the feature. Landing page of the About folder |
| `about/<concept-name>.md`                          | Concept      | concept      | Optional. Only if the feature has concepts to explain | Shared explanation. Link from everywhere              |
| `about/<concept-group>/*`                          | Concept      | concept      | Optional                                              | Subfolder for a concept with sub-concepts             |
| `get-started-with-*.md`                            | How-to       | how-to-guide | Optional                                              | Skip if trivial. Sidebar label: "Get started"         |
| `install-<feature>.md`                             | How-to       | install      | If the feature has an install guide (Self-Managed)    | Install variant of the how-to guide                   |
| `troubleshoot-<feature>.md` or `troubleshooting/*` | How-to       | troubleshoot | Optional. Recommended once there are known problems   | Folder when there is more than one page               |
| `<verb>-<object>.md`                               | How-to       | how-to-guide | Yes                                                   | At least one per primary user goal                    |
| `reference/<name>.md`                              | Reference    | None         | If the feature has options, limits, or properties     | Follows the reference rules in the proposal           |

## Sidebar mapping

Mirror the structure in `sidebars.js` (and the versioned sidebars when releasing):

```js
{
  type: "category",
  label: "<Feature>",
  link: { type: "doc", id: "<area>/<feature>/<feature>" },
  items: [
    "<area>/<feature>/get-started-with-<feature>",
    {
      type: "category",
      label: "About",
      link: { type: "doc", id: "<area>/<feature>/about/about-<feature>" },
      items: [
        "<area>/<feature>/about/<concept-name>",
        {
          type: "category",
          label: "<Concept group>",
          items: [
            "<area>/<feature>/about/<concept-group>/<concept-name>",
            "<area>/<feature>/about/<concept-group>/<sub-concept-name>",
          ],
        },
      ],
    },
    {
      type: "category",
      label: "How-tos",
      items: [
        "<area>/<feature>/install-<feature>",
        "<area>/<feature>/configure-<feature>",
        // One troubleshoot page:
        "<area>/<feature>/troubleshoot-<feature>",
        // Or, with more than one troubleshoot page, a category instead:
        {
          type: "category",
          label: "Troubleshooting",
          link: {
            type: "doc",
            id: "<area>/<feature>/troubleshooting/troubleshoot-<feature>",
          },
          items: ["<area>/<feature>/troubleshooting/troubleshoot-<problem>"],
        },
      ],
    },
    {
      type: "category",
      label: "Reference",
      items: ["<area>/<feature>/reference/<name>"],
    },
  ],
}
```

## Applying to existing features

Do not restructure existing features as part of adopting templates. When an existing feature is next substantially edited:

1. Classify each page by type using the decision guide in the framework proposal ([#568](https://github.com/camunda/documentation-team/issues/568)).
2. Split mixed-type pages.
3. Move pages into the tree and add [redirects](../../../.github/instructions/repo.instructions.md) to `static/.htaccess`.

## Example: mapping the agentic orchestration docs

Current content is a flat folder. Under this proposal it would map as follows (illustrative only):

| Current page                        | Proposed location                                     | Type      |
| ----------------------------------- | ----------------------------------------------------- | --------- |
| `agentic-orchestration-overview.md` | `about/about-agentic-orchestration.md`                | Landing   |
| `ai-agents.md`                      | `about/ai-agents.md`                                  | Concept   |
| `build-agents.md`                   | `build-ai-agents.md`                                  | How-to    |
| `add-tool-to-ai-agent.md`           | `add-tool-to-ai-agent.md`                             | How-to    |
| `model-recommendations-agentic.md`  | `reference/model-recommendations.md`                  | Reference |
| `agent-states-and-metrics.md`       | `reference/agent-states-and-metrics.md` (or `about/`) | Reference |
