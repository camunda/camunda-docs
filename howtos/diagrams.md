# Create and maintain architecture diagrams

Use this guide for Excalidraw-authored Self-Managed reference architecture diagrams. It defines a shared visual style and a source-to-export workflow. Mermaid diagrams, screenshots, and product UI designs are outside its scope.

These conventions build on the diagram workflow proposed in [#10011](https://github.com/camunda/camunda-docs/pull/10011) and the visual review of [#10384](https://github.com/camunda/camunda-docs/pull/10384#issuecomment-6263981463). Apply them when creating or revising a diagram; existing diagrams can adopt them incrementally.

## Keep editable sources with their exports

Store `name.excalidraw` and `name.svg` together in the consuming page's `img/` or `assets/` directory. Embed the SVG and add a source pointer beside it:

```markdown
<!-- Editable source: ./img/example.excalidraw -->

![Describe the components and relationships shown.](./img/example.svg)
```

Change the source first, regenerate the SVG, and commit both together. Regenerate a PDF companion if the page links to one. Versioned sources are independent: update only the releases in scope, and check for architectural differences before copying a diagram across versions.

## Establish the meaning before choosing the style

- Decide what each box represents: a browser, deployed application, internal function, or infrastructure dependency. Use labels that make that distinction clear.
- Check component responsibilities and protocols against the docs. For example, Optimize imports records from Elasticsearch/OpenSearch; the exporters run in Zeebe brokers.
- Distinguish Identity API calls from OIDC protocol requests. A permission lookup is not an OIDC request merely because it involves an identity service.
- Distinguish request direction from data movement. An application can request records from storage even though the returned data moves toward the application.
- Show deployment alternatives as alternatives, with a caption such as "Choose one Identity configuration" beside the branch. Name the configurations and state their conditions.

## Use a consistent layout

- Use straight, square-cornered rectangles with solid outlines. Set Excalidraw **Sloppiness** to **Architect** (`roughness: 0`) and **Fill** to **Solid**.
- Use stroke width `2` for boxes, connection lines, and legend samples. Check their visibility after the image is scaled into the page.
- Align related boxes and use consistent internal padding. Start with 24 canvas units for application cards.
- Center short titles and subtitles within a shared content area. Center short explanatory text in alternative-configuration cards, and use deliberate line breaks. Avoid positioning every line independently.
- Place the main request path in a clear reading order, usually top to bottom. Keep supporting services beside or below it.
- Use offset cards to depict replicas. Give rear cards a Spacecraft fill (`#F7F7F7`) and the same outline color as the front card. Avoid saturated rear-card fills. State a replica count separately if a specific number matters.
- Prefer labels over icons. Add a symbol only when it communicates information that the label and grouping do not already convey.

## Define connection types and direction

Use filled triangle arrowheads. Bind endpoints to their intended shapes, keep lines clear of text, and use bends when needed to reach the correct component.

In request-oriented diagrams, arrows point from the caller to the service it calls. Do not add a reverse arrowhead merely because the service returns a response. Put this note in the legend:

> Arrows show request direction. Responses return on the same connection.

For diagrams that instead show data flow, topology, or dependencies, define that meaning explicitly. Deployment topology diagrams use solid neutral-gray (`#434343`) arrows labeled `Deployment relationship`, with the note "Arrows show deployment relationships, not network requests." These arrows do not specify a network protocol. Do not mix meanings without labeling the distinction.

| Connection category              | Color             | Pattern | Legend wording                                             |
| -------------------------------- | ----------------- | ------- | ---------------------------------------------------------- |
| HTTP or HTTPS                    | Black (`#000000`) | Solid   | `HTTP(S)`                                                  |
| gRPC                             | Navy (`#1F2A44`)  | Dashed  | `gRPC`                                                     |
| Identity or authentication calls | Pink (`#C629CD`)  | Dotted  | `Identity API (HTTP(S))` or `OIDC requests`, as applicable |

Use dotted pink for Identity API and OIDC requests even though they use HTTP(S). Keep labels specific to the request type: an Identity API permission lookup is not an OIDC request. Ordinary browser or ingress HTTP(S) traffic uses solid black, including requests to the Management Identity web UI.

Use solid black for database connections too, and retain accurate protocol labels. If a storage box represents several backend families, identify the connection accordingly, for example `HTTP(S) / database protocol`. Do not label Optimize's Elasticsearch/OpenSearch connection as a separate generic TCP interface: it uses HTTP(S).

Place a separate legend in unused space, preferably at the top right, with a bold **Connections** heading. Match each sample's color, pattern, width, and arrowhead to its connections. Include only categories present in that diagram. Leave enough space that samples cannot be mistaken for connections from a nearby box, without widening the canvas unnecessarily.

## Apply the brand palette by role

Follow [Camunda Brand Guidelines v3.5](https://docs.google.com/presentation/d/1tJBLBW0jQdWwN1kjKvWXLhZ_mksT9Nj62WskQivtjrs) and the contrast grid linked from its **Color Guidance** slide. Use black text on a white background for these text-heavy diagrams. Backgrounds should primarily be white, black, or neutrals. The roles below are conventions for this diagram set, not official product color assignments.

| Role                                      | Brand color    | Hex       |
| ----------------------------------------- | -------------- | --------- |
| Orchestration Cluster                     | Orangemunda    | `#FC5D0D` |
| Optimize                                  | Greenmunda     | `#26D07C` |
| Management Identity                       | Bernd's Hoodie | `#0072CE` |
| Connectors                                | Sardinia       | `#A2191F` |
| Infrastructure and neutral internal boxes | Heat Shield    | `#434343` |
| HTTP(S) and database connections          | Black          | `#000000` |
| gRPC connections                          | Look Up        | `#1F2A44` |
| Identity and authentication connections   | Purple Wool    | `#C629CD` |
| Deployment relationships                  | Heat Shield    | `#434343` |
| Replica-card fill                         | Spacecraft     | `#F7F7F7` |
| Text                                      | Black          | `#000000` |
| Canvas and front-card fill                | White          | `#FFFFFF` |

Keep role colors consistent across related diagrams. Connection patterns and labels must convey meaning without relying on color alone. Avoid adding a new color for every internal function.

### Optional and reserved v3.5 colors

These additional colors are optional, not replacements for existing semantic categories.

| Color          | Hex       |
| -------------- | --------- |
| Neptune        | `#002D9C` |
| Industry       | `#0043CE` |
| True Blue      | `#0F62FE` |
| Advance        | `#78A9FF` |
| Oasis          | `#82CFFF` |
| Agentic Purple | `#6967FF` |
| Wave           | `#280892` |
| Freundly       | `#FFF56F` |

Do not use optional colors for protocol meanings or assign them to a component type without documenting a stable semantic role. Reserve Agentic Purple for an explicitly agentic component or workflow if such a role is introduced; it must not replace Purple Wool for Identity API or OIDC connections. Before using any optional color for meaningful text, boundaries, or connectors, validate the actual foreground/background combination against the v3.5 contrast grid and the WCAG requirements below.

### Check contrast separately from brand membership

A brand color is not automatically accessible in every use. Follow [WCAG text contrast](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html), [non-text contrast](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html), and [use of color](https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html):

- Use at least 4.5:1 contrast for ordinary text against its background.
- Use at least 3:1 contrast against adjacent colors for graphical parts required to understand the diagram.
- Check the actual background, including tinted replica cards. Ratios measured against white do not establish contrast against other backgrounds.
- Review thin lines at rendered size. Scaling and antialiasing can weaken their appearance even when the source color passes a numerical check.

The reviewed palette retains one known limitation on white: Greenmunda is approximately **2.02:1**. Its selection during visual review does not establish WCAG conformance. Patterns and labels address color-only distinctions, but do not increase contrast ratios. Solid black HTTP(S) connections replace the previously reviewed Icemunda connections, which were below the 3:1 graphical contrast target.

Use Greenmunda as a decorative accent alongside a sufficiently contrasting boundary when that boundary carries meaning. Review these choices with the author before changing an established diagram's palette. Track unresolved contrast limitations in the PR rather than describing the whole set as WCAG compliant.

## Make text readable at page width

Use a consistent sans-serif font. The reviewed diagrams use Excalidraw's Helvetica family (`fontFamily: 2`), with this starting scale:

| Use                                               | Canvas font size | Weight                                      |
| ------------------------------------------------- | ---------------- | ------------------------------------------- |
| Main component title                              | `26`             | Bold                                        |
| Legend heading                                    | `24`             | Bold                                        |
| Subtitle, connection label, or internal component | `20`             | Regular; bold for internal component titles |
| Explanatory note                                  | `18`             | Regular                                     |

These are canvas sizes, not guaranteed reading sizes. Estimate the rendered size as `canvas font size × rendered image width / exported SVG width`. Review the actual docs page; aim for body-sized labels where practical. Split an overcrowded diagram rather than shrinking all its text. An enlarged view can supplement the inline image, but essential information must also appear in prose.

### Preserve bold titles during export

Excalidraw 0.18.0 does not have a native font-weight property. The reviewed sources record intended bold text using this custom metadata on text elements:

```json
{
  "customData": {
    "svgFontWeight": 700
  }
}
```

This metadata does not make text bold in the standard editor. A plain export loses the visual weight unless you reapply it to the SVG. Keep the metadata in the source and use the following post-export step for the simple, unframed text diagrams in this set. It checks the source/export text sequence before modifying the file, so repeated labels do not accidentally inherit another element's weight.

After exporting the SVG, run this from the repository root, substituting the source and SVG paths:

```bash
python3 - path/to/name.excalidraw path/to/name.svg <<'PY'
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

source_path, svg_path = map(Path, sys.argv[1:])
scene = json.loads(source_path.read_text())
tree = ET.parse(svg_path)
namespace = "http://www.w3.org/2000/svg"
ET.register_namespace("", namespace)
ET.register_namespace("xlink", "http://www.w3.org/1999/xlink")
expected = [
    (line, element.get("customData", {}).get("svgFontWeight"))
    for element in scene["elements"]
    if element["type"] == "text" and not element.get("isDeleted", False)
    for line in element["text"].split("\n")
]
nodes = list(tree.getroot().iter(f"{{{namespace}}}text"))
actual = ["".join(node.itertext()) for node in nodes]
if actual != [line for line, _ in expected]:
    raise SystemExit("Source/export text mismatch; re-export and inspect before applying weights.")
for node, (_, weight) in zip(nodes, expected):
    if weight == 700:
        node.set("font-weight", "700")
tree.write(svg_path, encoding="unicode")
PY
```

Review the result for clipping and overlap: bold text can be wider than the editor's regular-weight measurements. If a different exporter changes text order, stop and adapt the mapping rather than applying weights by label alone.

## Review locally before publishing

1. Open the repository's `.excalidraw` file in Excalidraw and save edits back to that file. Browser-only drafts are not visible to an agent reading the repository.
1. Export SVG with **Background** enabled, dark-mode export disabled, and **Embed scene** disabled. Preserve the white background and apply the font-weight step if the source contains that metadata.
1. Preview one diagram at a time in the docs page. Check desktop and narrow-screen rendering, image loading, overflow, labels, arrow targets, and legend separation. Use the [local setup instructions](./setup.md#local-development); bind the server to localhost.
1. Reopen the source after agent edits. Do not overwrite newer repository changes with a stale browser draft. If using a custom editor, key saved drafts by diagram and source revision.
1. Check that the source and export agree, including labels, colors, patterns, and bold-title metadata. Format only changed files and run `git diff --check`. Follow the [repository validation instructions](../.github/instructions/repo.instructions.md#5-build-and-validation) for build triggers.
1. Stop local preview/editor servers when the review session ends. Keep them running while the author is actively validating changes.

Give every diagram descriptive alt text. Explain essential architecture, configuration conditions, and actionable values in surrounding prose so they are available without interpreting the image. Avoid duplicating a legend's wording in the prose when it adds no information.

## Infrastructure diagram style tokens

The sections above cover the reference architecture diagrams. The infrastructure diagrams (AWS, ROSA, OpenShift, Kubernetes, dual-region) use a second, token-based style that was checked against WCAG 2.1 AA. Each diagram set keeps its own palette, so don't mix the two. Load `howtos/camunda-diagrams.excalidrawlib` through **Library > Load from file** to start from the shared building blocks.

### Change an existing diagram

1. Open [excalidraw.com](https://excalidraw.com) and use **Open** to load the `.excalidraw` file.
1. Make your change.
1. Export to SVG with **Export image**, with **Background** on and **Embed scene** off. Save over the existing `.svg`.
1. If a `.pdf` sits next to the diagram, regenerate it too. The page links to it, so a stale PDF shows the old drawing.
1. Commit the `.excalidraw` and the `.svg` together, plus the `.pdf` if there is one. A source that disagrees with its export is worse than no source at all.

### Add a new diagram

Load `howtos/camunda-diagrams.excalidrawlib` into Excalidraw once, through **Library > Load from file**. It holds the building blocks the existing diagrams are made of, already carrying the correct colors, stroke weights, and type sizes:

- Region, network, and availability zone shells
- Public and private subnets
- The Orchestration Cluster card and its component chips
- The Elasticsearch database box and the worker nodes band
- Failure markers and security group shields
- The user and client/worker actors

Drag what you need onto the canvas instead of drawing it yourself. That's the point of the library: a diagram built from these blocks matches the rest of the set without anyone having to check it.

Vendor icons for AWS, Kubernetes, and OpenShift aren't in the library, because an Excalidraw library can't carry embedded images. Copy the one you need from a diagram that already uses it.

### Style tokens

Stay on these values. They're what the existing diagrams use, and drifting off them is what makes a set of diagrams look unrelated.

#### Color

An accent color needs a different contrast ratio depending on what it draws. [WCAG 2.1](https://www.w3.org/TR/WCAG21/) asks 4.5:1 of text against its background, and only 3:1 of a shape that carries meaning. That's why several accents have a darker text variant: the shell outline stays bright, and the label drawn in the same accent goes darker so it stays readable.

Every ratio below is measured against the white export background. A tinted panel such as `#fbfbfb` or `#f7f7f7` lowers every ratio, and a text color that clears 4.5:1 on white by a small margin can drop under it there. Re-measure any label or meaningful shape you place on a tinted panel. Several shape tokens clear 3:1 on white by a small margin.

| Token                | Shape     | Ratio  | Text      | Ratio  | Use                                               |
| -------------------- | --------- | ------ | --------- | ------ | ------------------------------------------------- |
| Ink                  | `#1a1a1a` | 17.4:1 | `#1a1a1a` | 17.4:1 | Text, shape outlines, arrows                      |
| Muted                | `#5a5a5a` | 6.9:1  | `#5a5a5a` | 6.9:1  | Secondary text such as CIDR ranges                |
| Camunda orange       | `#fc5d0d` | 3.1:1  | `#b75d14` | 4.6:1  | Orchestration Cluster and Camunda components      |
| Component green      | `#1d9e4b` | 3.5:1  | `#17803d` | 5.0:1  | Component chips such as Zeebe, Operate, Tasklist  |
| Region teal          | `#00a19b` | 3.2:1  | `#00847f` | 4.6:1  | Cloud region and availability zone shells         |
| Network purple       | `#7e3ff2` | 5.4:1  | `#7e3ff2` | 5.4:1  | VPC, private network, routers, and load balancers |
| Subnet olive         | `#7a8b1e` | 3.8:1  | `#66741a` | 5.2:1  | Public subnets                                    |
| Kubernetes blue      | `#1e88e5` | 3.7:1  | `#1a79cb` | 4.5:1  | Kubernetes resources and security groups          |
| Cluster orange       | `#e57419` | 3.1:1  | `#b75d14` | 4.6:1  | Worker node bands and managed cluster icons       |
| Stretch cluster blue | `#5999d2` | 3.0:1  | `#43749f` | 5.0:1  | Zeebe stretch cluster shells                      |
| HTTP connector amber | `#a67c00` | 3.8:1  | n/a       |        | HTTP and generic TCP connectors                   |
| Network path green   | `#558b2f` | 4.1:1  | n/a       |        | Routed network paths in infrastructure diagrams   |
| Failure violet       | `#9b7ede` | 3.3:1  | `#1a1a1a` | 17.4:1 | Failure and interruption markers                  |

Camunda orange is `#fc5d0d`, the `orange-munda` value the site's own theme is built from in `src/css/custom.css`. Use that one rather than picking a near neighbor.

Vendor product colors, such as Amazon Aurora magenta or Docker blue, sit outside this list on purpose. Match the vendor, not the palette.

Decorative detail is exempt from the 3:1 rule, and deliberately so: the drop shadow behind the Orchestration Cluster card and the pale interior fills inside small glyphs carry no meaning on their own. Anything a reader has to distinguish to follow the diagram is not decorative.

#### Stroke width

| Width | Use                                                  |
| ----- | ---------------------------------------------------- |
| `1`   | Icon detail                                          |
| `2`   | Default outlines, arrows, dashed bands               |
| `3`   | Container shells and emphasis                        |
| `4`   | The Orchestration Cluster card border                |
| `6`   | Main request flow arrows in the 8.7 cluster diagrams |
| `8`   | The cluster divider in the 8.7 orchestration diagram |
| `11`  | Region bands in the dual-region procedure diagrams   |

#### Type scale

Use `11`, `13`, `15`, `18`, `20`, `22`, `26`, or `30`, and `34` or `42` only for a diagram title on a large canvas. Picking sizes in between is what produced 23 different text sizes across the set before it was normalized.

#### Canvas width decides whether anyone can read it

A docs page renders an image into a column about 820px wide, and an SVG is scaled to fit. The font size you set is not the size a reader sees. The size a reader sees is `font size x (820 / canvas width)`.

That multiplier is unforgiving on a wide diagram:

| Canvas width | Scale | `11px` text renders at | Readable inline |
| ------------ | ----- | ---------------------- | --------------- |
| 900px        | 0.91x | 10.0px                 | Yes             |
| 1900px       | 0.43x | 4.7px                  | Barely          |
| 4100px       | 0.20x | 2.2px                  | No              |

Keep a diagram under about 2000px wide if the reader is meant to read it on the page. Past that, no font size rescues it: getting `11px` up to a legible `9px` on a 4100px canvas means setting it to `45px`, which wrecks the layout instead.

When a diagram genuinely needs that much width, such as two regions side by side, give it a PDF companion and link the image to it:

```markdown
[![Dual-region deployment](./assets/foo.svg)](./assets/foo.pdf)
```

The inline SVG then works as a map of the shape of the thing, and the PDF is where the detail is legible. Say what the diagram shows in the surrounding prose too, so a reader who never opens the PDF still gets the point.

#### Sloppiness and fill

Set **Sloppiness** to architect, the leftmost option, and **Fill** to solid. Use dashed strokes for logical groupings such as a stretch cluster, and dotted strokes for network paths.

#### Never let a line run through a label

A connector drawn straight through its own caption is the fastest way to make a diagram unreadable, and it happens constantly because the caption belongs near the line it describes.

Give the label an opaque patch so the line reads as passing behind it: draw a rectangle the size of the text plus a few pixels, fill it with whatever is behind the label, set its stroke to transparent, then send it just behind the text and bring both to the front. This is what every diagramming tool does with edge labels.

Fill the patch with the color actually behind the label, not white by reflex. A white label sitting on a filled banner needs a patch in the banner's color, or it disappears.

#### Land arrows on what they point at

An arrow that stops in open space, or that drifts past its target onto whatever happens to sit nearby, makes a reader guess. Anchor the head on the shape you mean, even when that costs a dogleg. A bend that arrives in the right place reads better than a straight line that arrives in the wrong one.

### Build failures to expect

#### An SVG imported into Markdown is a component, not a URL

The Docusaurus SVGR plugin matches `.md` as well as `.mdx`, so `import Foo from './foo.svg'` hands you a React component. Passing it to `<img src={Foo}>` breaks the build. Embed it as plain Markdown:

```markdown
![Dual-region deployment with an active and a standby region](./img/foo.svg)
```

If you need to pass props, render the component instead:

```jsx
import Foo from "./img/foo.svg";

<Foo role="img" title="Dual-region deployment" width="800" />;
```

Keep `role="img"`. The component renders an inline `<svg>`, and without the role some screen readers walk into it and read every label in the drawing instead of the title.

#### A stale cache reports a file you already replaced

After you swap a raster for an SVG and delete the raster, the build can still fail with `Module not found: ./foo.jpg`, because the compiled MDX in `.docusaurus` still holds the old reference. Clear it and rebuild:

```bash
rm -rf .docusaurus node_modules/.cache build && npm run build
```

### Versioned diagrams

The same diagram often appears in `docs/` and in one or more `versioned_docs/version-*/` directories. Those copies are independent, so changing one doesn't change the others.

Check whether the versions actually differ before you copy a change across. Several diagrams here diverge on purpose, showing components that only exist in that release. Backporting is the PR author's decision, so only update the versions your change applies to.

### Accessibility

Give every diagram alt text that says what it shows, not what it is. `![Dual-region Kubernetes deployment with an active and a standby region](./img/foo.svg)` is useful, and `![Architecture diagram](./img/foo.svg)` isn't.

Never leave critical information available only inside a diagram. Any value a reader has to act on, such as a port number or a setting name, belongs in the surrounding text as well.

Staying on the color tokens keeps a diagram at WCAG 2.1 AA without you having to think about it, because the ratios are already checked. If you reach for a color that isn't in the table, measure it first with any contrast checker: 4.5:1 for text, and 3:1 for a shape a reader has to be able to tell apart.

Don't let color be the only thing carrying a distinction. The diagrams pair it with shape and label, so a dashed shell reads as a logical grouping and a dotted line reads as a network path whether or not the reader can separate teal from purple.
