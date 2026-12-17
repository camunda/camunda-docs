// @ts-check
/**
 * The downloads of Find your architecture over the real docs manifest of the
 * pinned reference release, as `release.js fetch` writes it for the build:
 * every choice set that the graph allows, for every platform, gets the
 * manifest's bundle or its refusal; every graph reference of a platform with
 * bundles is covered; the agent result contract says the same; every bundle
 * that a choice set reaches has the release asset of its name, or none while
 * no release is pinned; and the golden choice sets get the bundle and the zip
 * sha256 of the reference generators.
 *
 * Without a written manifest the tests are skipped, unless
 * GUIDED_REQUIRE_RELEASE_MANIFEST is set: run
 * `node src/components/GuidedDeployment/release.js fetch [--from <docs-manifest.json>]` first.
 */

const fs = require("fs");
const path = require("path");
const manifestLib = require("./manifest");
const download = require("./download");
const release = require("./release");
const engine = require("./engine");
const graph = require("./graph");
const model = require("./model");
const { exported, agentDownloads } = require("./markdownExport");

const pin = release.readPin();
const present = fs.existsSync(
  path.join(release.STATIC_DIR, pin.name, "manifest.json")
);
if (!present && process.env.GUIDED_REQUIRE_RELEASE_MANIFEST) {
  throw new Error(
    `${release.STATIC_DIR}: no docs manifest of ${pin.name}, run release.js fetch`
  );
}
const maybe = present ? describe : describe.skip;

/**
 * Golden choice sets, as graph answers, and the bundle each one gets from
 * the pinned manifest: its name and the sha256 of the zip that the reference
 * generator writes (aws/containers/ecs-guided/bundle/bundle.py,
 * generic/kubernetes/production-bundles/tools/bundle.py). A new pin changes
 * them; the engineer report of the change lists the comparison.
 *
 * @type {{ id: string, answers: Record<string, string>, options?: Record<string, unknown>, bundle: string, sha256: string }[]}
 */
const GOLDEN = require("./release-golden.json");

/**
 * Every combination of the options of some questions.
 *
 * @param {string[]} ids
 * @returns {Record<string, string>[]}
 */
function combinations(ids) {
  /** @type {Record<string, string>[]} */
  let all = [{}];
  for (const id of ids) {
    const options = model.questionsById[id].options.map(
      (/** @type {{ id: string }} */ o) => o.id
    );
    all = all.flatMap((c) => options.map((o) => ({ ...c, [id]: o })));
  }
  return all;
}

/**
 * The choice sets on some questions that the graph keeps as they are: the
 * engine resolves them without replacing or dropping an answer, with the
 * provider and the operations model that lead to the platform. One set of
 * answers for each distinct choice set.
 *
 * @param {string[]} ids
 */
function allowed(ids) {
  /** @type {Map<string, Record<string, string>>} */
  const found = new Map();
  for (const choices of combinations(["provider", "operations", ...ids])) {
    const { values } = engine.resolve(choices);
    if (!ids.every((id) => values[id] === choices[id])) continue;
    const key = JSON.stringify(ids.map((id) => values[id]));
    if (!found.has(key)) found.set(key, values);
  }
  return [...found.values()];
}

maybe("the docs manifest of the pinned reference release", () => {
  /** @type {any} */
  let manifest;
  beforeAll(async () => {
    manifest = await release.verifyWritten(pin);
  });

  test("is compatible with this graph", () => {
    expect(download.compatibility(manifest, pin)).toEqual([]);
  });

  test("covers every graph reference of a platform it serves, or says why not", () => {
    const covered = new Set(
      Object.values(manifest.families).flatMap((family) =>
        Object.values(/** @type {any} */ (family).targets).flatMap(
          (/** @type {any} */ t) => t.graphReferences
        )
      )
    );
    const kube = manifest.families[download.KUBERNETES];
    for (const reference of graph.references) {
      if (covered.has(reference.id)) continue;
      // A reference without a target is refused at the platform, for each
      // of its region counts and storages, with a reason.
      for (const regions of reference.regions) {
        for (const storage of reference.storage) {
          const key = JSON.stringify([reference.platform, regions, storage]);
          const entry = kube.selector.entries[key];
          expect({ key, entry }).toEqual({
            key,
            entry: { refused: expect.any(Array) },
          });
        }
      }
    }
    // The platforms with Kubernetes and ECS targets today.
    const platforms = new Set(
      Object.values(kube.selector.entries)
        .filter((e) => /** @type {any} */ (e).target)
        .map((e) => kube.targets[/** @type {any} */ (e).target].entries)
        .flatMap((entries) => Object.keys(entries).map((k) => JSON.parse(k)[0]))
    );
    expect([...platforms].sort()).toEqual(["aks", "eks", "gke", "rosa"]);
    expect(Object.keys(manifest.families[download.ECS].targets)).toEqual([
      "ecs-single-region",
    ]);
  });

  test("gives every Kubernetes choice set that the graph allows its bundle or its refusal", () => {
    const kube = manifest.families[download.KUBERNETES];
    const axes = Object.keys(kube.choices).filter(
      (a) => model.questionsById[a]
    );
    const sets = allowed(axes);
    const counts = { supported: 0, refused: 0 };
    /** @type {Record<string, number>} */
    const byTarget = {};
    for (const values of sets) {
      const req = download.request(manifest, values);
      expect(req.family).toBe(
        values.platform === "ecs" ? download.ECS : download.KUBERNETES
      );
      if (req.family !== download.KUBERNETES) continue;
      const got = download.resolveRequest(manifest, req);
      const want = manifestLib.lookup(manifest, download.KUBERNETES, values);
      expect(got).toEqual(want);
      if ("bundle" in got) {
        counts.supported += 1;
        const entry = manifest.bundles[got.bundle];
        byTarget[entry.target] = (byTarget[entry.target] ?? 0) + 1;
        for (const [axis, value] of Object.entries(entry.choices)) {
          expect([axis, values[axis]]).toEqual([axis, value]);
        }
      } else {
        counts.refused += 1;
        expect(got.refused.length).toBeGreaterThan(0);
        for (const reason of got.refused) expect(reason).not.toBe("");
      }
    }
    // Recorded in the engineer report: the docs matrix of this pin.
    console.log(
      `Kubernetes: ${sets.length} graph-allowed choice sets, ${counts.supported} with a bundle, ${counts.refused} refused; by target ${JSON.stringify(byTarget)}`
    );
    for (const target of [
      "eks-single-region",
      "aks-single-region",
      "rosa-single-region",
      "gke-single-region",
    ]) {
      expect(byTarget[target]).toBeGreaterThan(0);
    }
  });

  test("never refuses a resolved answer set for a gap in the mapping", () => {
    // Every answer set the engine can produce on the axes of both families,
    // without skipping the ones where it replaces or drops an answer.
    const kube = manifest.families[download.KUBERNETES];
    const ids = [
      ...new Set([
        ...Object.keys(kube.choices).filter((a) => model.questionsById[a]),
        ...Object.values(download.ECS_CHOICES).map((c) => c.question),
      ]),
    ];
    const seen = new Set();
    let checked = 0;
    for (const choices of combinations(["provider", "operations", ...ids])) {
      const { values } = engine.resolve(choices);
      const key = JSON.stringify(values);
      if (seen.has(key)) continue;
      seen.add(key);
      const req = download.request(manifest, values);
      expect(req.unmapped).toEqual([]);
      const got = download.resolveRequest(manifest, req);
      if ("refused" in got) {
        for (const reason of got.refused) {
          expect(reason).not.toMatch(/^missing choice|^no entry|is not one of/);
        }
      }
      checked += 1;
    }
    console.log(
      `${checked} distinct resolved answer sets, none refused for a mapping gap`
    );
  });

  test("gives every ECS choice set that the graph allows its bundle or its refusal", () => {
    const ecs = manifest.families[download.ECS];
    const questions = [
      "platform",
      ...new Set(Object.values(download.ECS_CHOICES).map((c) => c.question)),
    ];
    const sets = allowed(questions).filter((v) => v.platform === "ecs");
    const target = ecs.targets["ecs-single-region"];
    const extra = target.axes.filter(
      (/** @type {string} */ a) => !(a in download.ECS_CHOICES)
    );
    const counts = { supported: 0, refused: 0 };
    for (const values of sets) {
      /** @type {Record<string, unknown>[]} */
      let picks = [{}];
      for (const axis of extra) {
        picks = picks.flatMap((p) =>
          ecs.choices[axis].values.map((/** @type {unknown} */ v) => ({
            ...p,
            [axis]: v,
          }))
        );
      }
      for (const options of picks) {
        const req = download.request(manifest, values, options);
        expect(req.options.map((o) => o.axis)).toEqual(extra);
        const got = download.resolveRequest(manifest, req);
        if (req.unmapped.length > 0) {
          expect(got).toEqual({ refused: req.unmapped });
        } else {
          expect(got).toEqual(
            manifestLib.lookup(manifest, download.ECS, req.choices)
          );
        }
        if ("bundle" in got) {
          counts.supported += 1;
          expect(manifest.bundles[got.bundle].choices).toEqual(req.choices);
        } else counts.refused += 1;
      }
    }
    console.log(
      `ECS: ${sets.length} graph-allowed answer sets x ${extra.join(", ")}: ${counts.supported} with a bundle, ${counts.refused} refused`
    );
    expect(counts.supported).toBeGreaterThan(0);
  });

  test("gives in the agent result contract the bundle of every choice set that the manifest accepts, and none for the others", async () => {
    // What an agent reads: the download table and the refusals of the
    // result contract.
    const contract = agentDownloads(await exported("your-architecture"));
    const kube = manifest.families[download.KUBERNETES];
    const axes = [
      ...new Set([
        ...Object.keys(kube.choices).filter((a) => model.questionsById[a]),
        ...Object.values(download.ECS_CHOICES).map((c) => c.question),
      ]),
    ];
    const counts = { offered: 0, none: 0 };
    for (const values of allowed(axes)) {
      const got = download.resolveRequest(
        manifest,
        download.request(manifest, values)
      );
      const said = contract.of(values);
      if ("bundle" in got) {
        const target = manifest.bundles[got.bundle].target;
        expect([values, said]).toEqual([values, { bundle: target }]);
        counts.offered += 1;
      } else {
        expect([values, said]).toEqual([values, { none: expect.any(String) }]);
        counts.none += 1;
      }
    }
    console.log(
      `Agent result contract: ${counts.offered} accepted choice sets with their bundle, ${counts.none} with none, as the manifest`
    );
  });

  test("links every bundle to its release asset, or to none without a release", () => {
    const names = Object.keys(manifest.bundles).sort();
    for (const name of names) {
      const offer = download.offerOf(manifest, name);
      if (pin.release) {
        expect([name, offer.url]).toEqual([
          name,
          manifestLib.assetUrl(pin.release.tag, `${name}.zip`),
        ]);
        expect(offer.verify).toHaveLength(2);
      } else {
        expect([name, offer.url, offer.verify]).toEqual([name, null, []]);
      }
      expect(offer.sha256).toMatch(/^[0-9a-f]{64}$/);
    }
    console.log(
      `${names.length} bundles, ${pin.release ? `assets of ${pin.release.tag}` : "no release: no download"}`
    );
  });

  // Every path that keeps the defaults ends in a download: no answer changed,
  // then the defaults after each platform and each region count it offers,
  // as the reader leaves them by clicking Next on every page.
  // Skipped until the follow-up in camunda-deployment-references adds the
  // missing bundles and a release with them is pinned (Marcel's decision):
  // signIn=builtin with managementPlane=none on single-region Kubernetes
  // (EKS, AKS, GKE, ROSA), and connect=no on EKS and ROSA dual-region and
  // EKS three regions. Amazon EC2 and Amazon ECS dual-region are expected
  // exceptions: they link their guide (`download.guideOnly`) until their
  // bundle families exist.
  test.skip("gives every path that keeps the defaults a bundle", () => {
    const paths = [
      {},
      { provider: "aws", platform: "eks" },
      { provider: "azure", platform: "aks" },
      { provider: "gcp", platform: "gke" },
      { provider: "aws", platform: "rosa" },
      { provider: "aws", platform: "ecs" },
      { provider: "aws", platform: "ec2" },
    ];
    /** @type {string[]} */
    const refused = [];
    /** @type {string[]} */
    const guides = [];
    let checked = 0;
    for (const path of paths) {
      const base = engine.withImplied(path);
      const offered = engine
        .resolve(base)
        .questions.regions.options.filter((o) => o.enabled)
        .map((o) => o.option.id);
      for (const regions of [undefined, ...offered]) {
        const choices = regions ? { ...base, regions } : base;
        const { values } = engine.resolve(choices);
        checked += 1;
        if (download.guideOnly(values)) {
          guides.push(`${values.platform} ${values.regions}`);
          continue;
        }
        const got = download.resolveRequest(
          manifest,
          download.request(manifest, values)
        );
        if ("refused" in got) {
          refused.push(`${JSON.stringify(choices)}: ${got.refused.join(" ")}`);
        }
      }
    }
    expect(checked).toBeGreaterThan(paths.length);
    expect(refused).toEqual([]);
    expect([...new Set(guides)].sort()).toEqual(["ec2 1", "ecs 2"]);
  });

  test("gives the golden choice sets the bundle and zip sha256 of the reference generators", () => {
    for (const golden of GOLDEN) {
      const { values } = engine.resolve(golden.answers);
      const req = download.request(manifest, values, golden.options);
      const got = download.resolveRequest(manifest, req);
      expect({
        id: golden.id,
        got:
          "refused" in got
            ? got
            : [got.bundle, manifest.bundles[got.bundle].zip.sha256],
      }).toEqual({
        id: golden.id,
        got: [golden.bundle, golden.sha256],
      });
    }
  });
});
