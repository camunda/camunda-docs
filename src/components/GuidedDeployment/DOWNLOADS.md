# Bundle downloads of Find your architecture

The **Download your bundle** section of Your architecture offers the bundle of the reader's
choices: a zip that the browser assembles from a reference snapshot of
[camunda-deployment-references](https://github.com/camunda/camunda-deployment-references)
(`scripts/reference-snapshot`). The snapshot resolves every choice set of every bundle family
when it's built, with the family's own generator. The docs hold no resolution rule: they map
the graph answers to a family's choices, look the choice set up, and write the zip.

| File                      | What                                                                                                                               |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `bundle.js`               | `loadManifest`, `lookup`, `bundle(choices, manifest, { family, fetchBlob })`, the zip writer. Browser and Node, no dependency      |
| `download.js`             | Family of a platform, the ECS answer mapping, the compatibility checks, the pin, lock description and comparison                   |
| `snapshot.js`             | Build time: verify the pinned snapshot and unpack its manifest and files into `static/guided-deployment/snapshot/` (not committed) |
| `snapshot.pin.json`       | The pin: snapshot name, reference commit, zip and manifest sha256, rules of each family, coverage of each target                   |
| `BundleDownload.tsx`      | The section on the page                                                                                                            |
| `snapshot-golden.json`    | Golden choice sets and the zip sha256 that the reference generators write for them                                                 |
| `download.spec.js`        | Unit tests over a snapshot built in the test                                                                                       |
| `snapshot-matrix.spec.js` | Tests over the real snapshot: every graph-allowed choice set, coverage, every bundle rebuilt, the goldens                          |

## How a build gets the snapshot

`npm run build` runs `snapshot.js fetch` first (`prebuild`). It takes the snapshot zip from
`REFERENCE_SNAPSHOT_ZIP`, or from the URL of the pin. It checks the zip's sha256 and size, the
manifest's sha256, every file, every bundle's zip, the compatibility with this graph, and that
the pin records what the snapshot holds. Anything that doesn't match stops the build. Without a
source, the build serves no snapshot, and the page says that it offers no download.

The site serves each file as `blobs/<sha256>.bin`: without an extension, static servers such as
`docusaurus serve` take the name for a folder and redirect it to a trailing slash.

In the browser, the page fetches the manifest and checks it against the pinned sha256 and this
graph again, then every file of a bundle and the zip against the manifest. A failed check
saves nothing and shows the reason.

## Move to a newer snapshot

1. Build and validate the snapshot in camunda-deployment-references
   (`scripts/reference-snapshot/README.md`): `snapshot.py build OUT`, then `validate.sh`.
2. `node src/components/GuidedDeployment/snapshot.js pin --from OUT [--url <release asset URL>]`.
   It verifies the snapshot and rewrites the pin. Review its diff: the catalog and contract
   versions, the graph version, the coverage of every target, and its refusals.
3. `node src/components/GuidedDeployment/snapshot.js fetch --from OUT`, then
   `node src/components/GuidedDeployment/generate.js` for the coverage partial.
4. Record the new goldens in `snapshot-golden.json`: run the reference generators for the same
   choice sets and compare their zips with the docs' zips byte for byte.
5. `GUIDED_REQUIRE_SNAPSHOT=1 npx jest src/components/GuidedDeployment`.

A snapshot whose Kubernetes family maps another graph version, or whose target names a graph
reference that this graph doesn't have, fails the checks: update the graph or wait for a
snapshot of the new graph version. A platform of the graph without a target is refused by the
snapshot at the platform, with a reason; the matrix test checks that.

## The Markdown export and AI agents

The coverage partial (`_generated/_downloads.md`) is plain Markdown: the snapshot, the versions, and
for every platform, region count, and secondary storage the bundle or the reason there is none. An
agent reads it without parsing JSON or running the page.

The Markdown interview's result contract (`agent.js`, part 12 and **Downloads**) gives the agent the
same selector as a table in option IDs, with a row for each region count of Amazon ECS, and then the
refusals of each bundle. The pin records them (`refusalsOf` in `download.js`): from the snapshot's
entries, every single choice and every pair of choices that a target refuses whatever the other
choices are, with the snapshot's reasons. It decides nothing itself, and `snapshot.js fetch` checks
it with the rest of the pin. A row with a bundle and no refusal that holds sends the user to the
**Download your bundle** section through the link of the choices. A row without a bundle, a platform
without a row, or a refusal that holds is **None** with the reasons. While the pin has no URL, the
contract also says that docs.camunda.io offers no download for any choice set.

`snapshot-matrix.spec.js` checks the contract against the snapshot for every choice set that the
graph allows: the bundle of every accepted set, and None for every refused set. A new pin whose
refusals need three choices fails that test. `agent.spec.js` checks the contract against the pin for
random choices.

## Limits

- No snapshot is published yet: the pin has no URL, and builds without `REFERENCE_SNAPSHOT_ZIP`
  serve no download. Publishing a tagged snapshot, with a release asset and an attestation, is
  for camunda-deployment-references.
- Web Crypto, which checks the files, exists only on HTTPS pages and `localhost`.
- The bundles are validated offline (Terraform `validate`, mocked plans for ECS, Helm lint and
  render for Kubernetes). None has been applied or installed by CI.
