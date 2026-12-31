# Bundle downloads of Find your architecture

The **Download your bundle** section of Your architecture links the bundle of the reader's
choices: a zip that a release of
[camunda-deployment-references](https://github.com/camunda/camunda-deployment-references) builds,
attests, and publishes as a release asset. The docs host no bundle, download no bundle in their
build, and assemble none in the browser. They read one file of the release, its docs manifest
(`docs-manifest.json`), which maps every choice set of every bundle family to a bundle or to the
reasons it's refused. The docs hold no resolution rule: they map the graph answers to a family's
choices, look the choice set up, and link the bundle's asset.

| File                     | What                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `manifest.js`            | `loadManifest`, `validate` (fails closed on anything outside the pinned release), `lookup`, `assetUrl`. Browser and Node |
| `download.js`            | Family of a platform, the ECS answer mapping, the compatibility checks, the pin, the offer of a bundle and its checks    |
| `release.js`             | Build time: verify the pinned docs manifest and write it to `static/guided-deployment/release/<name>/` (not committed)   |
| `release.pin.json`       | The pin: release tag, reference commit, manifest URL, sha256 and size, rules of each family, coverage of each target     |
| `BundleDownload.tsx`     | The section on the page                                                                                                  |
| `release-golden.json`    | Golden choice sets, the bundle each gets, and the zip sha256 that the reference generators write for it                  |
| `download.spec.js`       | Unit tests over a manifest built in the test, with and without a release, and tampered copies of it                      |
| `release-matrix.spec.js` | Tests over the real manifest: every graph-allowed choice set, coverage, the agent contract, every asset URL, the goldens |

## The docs manifest

`camunda-reference-docs-manifest/v1`, written by the reference release next to the zips:

- `name`, `reference` (`repository`, `commit`, `tag`, `camundaMinor`, `channel`), `reasons`, and
  `families`: their rules, support statement, choices, selector and targets with every entry.
- `release`: `null` for a build of a commit without a release, else `tag` and `attestation`
  (`repository`, `signerWorkflow`, `sourceRef` = `refs/tags/<tag>`, `sourceDigest` = the
  reference commit, `predicateType`, `certOidcIssuer` = `https://token.actions.githubusercontent.com`).
- `bundles`: for each bundle, its family, target, choices, support status, `zip` (`sha256`,
  `size`), and `asset`: `null` without a release, else
  `https://github.com/camunda/camunda-deployment-references/releases/download/<tag>/<bundle>.zip`.

`validate()` refuses a manifest with any other repository or host, `/releases/latest` or a branch,
an asset of another tag or bundle, an accepted bundle without an asset in a release, an asset
without a release, an attestation of another repository, workflow, ref, commit or OIDC issuer, a
sha256 that isn't
hex, or an entry that names a bundle or reason that isn't there. The browser and the build run it.

## How a build gets the manifest

`npm run build` runs `release.js fetch` first (`prebuild`). It takes the manifest from
`REFERENCE_DOCS_MANIFEST`, or from the release asset that the pin names. It checks the manifest's
sha256 and size, `validate()`, the compatibility with this graph, and that the pin records what the
manifest holds. Anything that doesn't match stops the build. Without a pinned release and without
`REFERENCE_DOCS_MANIFEST`, the build serves no manifest, and the page says that it offers no
download. It downloads only that URL: no zip, Terraform, or module.

In the browser, the page fetches the manifest and checks its size, sha256, `validate()` and this
graph again. A manifest that fails offers no download and shows the reason. The download is a plain
link to the release asset: the page shows its SHA-256 and size, and the commands to check the zip
after the download:

```shell
sha256sum <bundle>.zip
gh attestation verify <bundle>.zip \
  --repo camunda/camunda-deployment-references \
  --signer-workflow <signerWorkflow of the manifest> \
  --source-ref refs/tags/<tag> \
  --source-digest <commit of the tag> \
  --predicate-type https://slsa.dev/provenance/v1 \
  --cert-oidc-issuer https://token.actions.githubusercontent.com \
  --deny-self-hosted-runners
```

## Move to a newer release

`next` pins a weekly tag that a maintainer approved; the docs of a released minor pin the fixed
tag of that version. Never `latest` or a branch.

1. Download the manifest of the tag and verify its attestation. This is the docs' trust anchor:
   after it, the build trusts the pinned sha256 only. Take the commit from the tag, not from the
   manifest, and verify with every constraint the reference release attests:

   ```shell
   gh release download <tag> -R camunda/camunda-deployment-references -p docs-manifest.json
   commit=$(gh api repos/camunda/camunda-deployment-references/commits/<tag> --jq .sha)
   gh attestation verify docs-manifest.json \
     --repo camunda/camunda-deployment-references \
     --signer-workflow camunda/camunda-deployment-references/.github/workflows/internal_global_reference_snapshot_release.yml \
     --source-ref refs/tags/<tag> \
     --source-digest "$commit" \
     --predicate-type https://slsa.dev/provenance/v1 \
     --cert-oidc-issuer https://token.actions.githubusercontent.com \
     --deny-self-hosted-runners
   ```

   `release.js pin` then refuses a manifest whose `reference.commit` and attestation
   `sourceDigest` differ, or whose signer workflow isn't the reference repository's.

2. `node src/components/GuidedDeployment/release.js pin --from docs-manifest.json`. It verifies
   the manifest and rewrites the pin. Review its diff: the tag, the catalog and contract versions,
   the graph version, the coverage of every target, and its refusals.
3. `node src/components/GuidedDeployment/release.js fetch`, then
   `node src/components/GuidedDeployment/generate.js` for the coverage partial.
4. Update `release-golden.json` when the reference generators give the golden choice sets new zips.
5. `GUIDED_REQUIRE_RELEASE_MANIFEST=1 npx jest src/components/GuidedDeployment`.

A manifest whose Kubernetes family maps another graph version, or whose target names a graph
reference that this graph doesn't have, fails the checks: update the graph or wait for a release of
the new graph version.

## The Markdown export and AI agents

The coverage partial (`_generated/_downloads.md`) is plain Markdown: the release, the versions, and
for every platform, region count, and secondary storage the bundle or the reason there is none. An
agent reads it without parsing JSON or running the page.

The Markdown interview's result contract (`agent.js`, part 12 and **Downloads**) gives the agent the
same selector as a table in option IDs, with a row for each region count of Amazon ECS, and then the
refusals of each bundle. The pin records them (`refusalsOf` in `download.js`) from the manifest's
entries, with its reasons. A row with a bundle and no refusal that holds sends the user to the
**Download your bundle** section, which gives the exact asset URL and SHA-256 of their choices. A
row without a bundle, a platform without a row, or a refusal that holds is **None** with the
reasons. While no release is pinned, the contract says that the section offers no download for any
choice set. The contract forbids linking a branch, `/releases/latest`, or another release.

`release-matrix.spec.js` checks the contract against the manifest for every choice set that the
graph allows. `agent.spec.js` checks the contract against the pin for random choices.

## Limits

- No release with per-bundle assets exists yet (camunda-deployment-references #4308): the pin has
  no release, docs.camunda.io offers no download, and the test builds serve an unreleased manifest
  through `REFERENCE_DOCS_MANIFEST`. A real download, its SHA-256 and `gh attestation verify` are
  still to be checked once a release is published.
- The browser can't check a zip it doesn't download itself: the reader runs the commands above.
- Web Crypto, which checks the manifest, exists only on HTTPS pages and `localhost`.
- The bundles are validated offline (Terraform `validate`, mocked plans for ECS, Helm lint and
  render for Kubernetes). None has been applied or installed by CI.
