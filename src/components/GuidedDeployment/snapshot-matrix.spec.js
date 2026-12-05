// @ts-check
/**
 * The downloads of Find your architecture over the real, pinned reference
 * snapshot, as `snapshot.js fetch` unpacks it into the build: every choice set
 * that the graph allows, for every platform, gets the manifest's bundle or its
 * refusal; every graph reference of a platform with bundles is covered; every
 * bundle that a choice set reaches is built twice to the same bytes, the bytes
 * the manifest records; and the golden bundles have the sha256 of the
 * reference generators.
 *
 * Without an unpacked snapshot the tests are skipped, unless
 * GUIDED_REQUIRE_SNAPSHOT is set: run
 * `node src/components/GuidedDeployment/snapshot.js fetch --from <zip>` first.
 */

const fs = require("fs");
const path = require("path");
const bundleLib = require("./bundle");
const download = require("./download");
const snapshot = require("./snapshot");
const engine = require("./engine");
const graph = require("./graph");
const model = require("./model");
const { exported } = require("./markdownExport");

const pin = snapshot.readPin();
const dir = path.join(snapshot.STATIC_DIR, pin.name);
const present = fs.existsSync(path.join(dir, "manifest.json"));
if (!present && process.env.GUIDED_REQUIRE_SNAPSHOT) {
  throw new Error(`${dir}: no unpacked snapshot, run snapshot.js fetch`);
}
const maybe = present ? describe : describe.skip;

/**
 * Golden choice sets, as graph answers, and the bundle each one gets from
 * the pinned snapshot: its name and the sha256 of the zip that the reference
 * generator writes (aws/containers/ecs-guided/bundle/bundle.py,
 * generic/kubernetes/production-bundles/tools/bundle.py). A new pin changes
 * them; the engineer report of the change lists the comparison.
 *
 * @type {{ id: string, answers: Record<string, string>, options?: Record<string, unknown>, bundle: string, sha256: string }[]}
 */
const GOLDEN = require("./snapshot-golden.json");

/** @param {string} digest */
const fetchBlob = async (digest) =>
  new Uint8Array(fs.readFileSync(path.join(dir, download.blobPath(digest))));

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

maybe("the pinned reference snapshot", () => {
  /** @type {any} */
  let manifest;
  beforeAll(async () => {
    manifest = await snapshot.verifyUnpacked(pin);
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
      const want = bundleLib.lookup(manifest, download.KUBERNETES, values);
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
            bundleLib.lookup(manifest, download.ECS, req.choices)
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

  test("names the bundle in the agent result contract for every choice set that the snapshot accepts", async () => {
    // What an agent reads: the download table of the result contract.
    const page = await exported("your-architecture");
    const result = page.slice(page.indexOf("#### Downloads"));
    const rows = result
      .split("\n")
      .filter((l) => l.startsWith("| `"))
      .map((l) =>
        l
          .slice(1, -1)
          .split("|")
          .map((c) => c.trim())
      );
    /** @param {Record<string, string>} values */
    const rowOf = (values) =>
      rows.find(
        (r) =>
          r[0] === `\`${values.platform}\`` &&
          [`\`${values.regions}\``, "Any"].includes(r[1]) &&
          [`\`${values.storage}\``, "Any"].includes(r[2])
      );
    const kube = manifest.families[download.KUBERNETES];
    const axes = [
      ...new Set([
        ...Object.keys(kube.choices).filter((a) => model.questionsById[a]),
        ...Object.values(download.ECS_CHOICES).map((c) => c.question),
      ]),
    ];
    const counts = { offered: 0, refusedByPage: 0, none: 0 };
    for (const values of allowed(axes)) {
      const row = rowOf(values);
      const got = download.resolveRequest(
        manifest,
        download.request(manifest, values)
      );
      if ("bundle" in got) {
        // Accepted: the row sends the user to the section, with the target.
        const target = manifest.bundles[got.bundle].target;
        expect([values, row?.[3]]).toEqual([values, `\`${target}\``]);
        counts.offered += 1;
      } else if (row?.[3] === "None") {
        // None in the contract: the snapshot refuses it too.
        expect(got.refused.length).toBeGreaterThan(0);
        counts.none += 1;
      } else {
        // A row with a bundle, and the page refuses the other choices.
        counts.refusedByPage += 1;
      }
    }
    console.log(
      `Agent download table: ${counts.offered} accepted choice sets with their bundle, ${counts.none} None, ${counts.refusedByPage} with a bundle row that the page refuses`
    );
  });

  test("builds every bundle twice to the bytes that the manifest records", async () => {
    const names = Object.keys(manifest.bundles).sort();
    for (const name of names) {
      const entry = manifest.bundles[name];
      const first = await bundleLib.bundle(entry.choices, manifest, {
        family: entry.family,
        fetchBlob,
      });
      const second = await bundleLib.bundle(
        JSON.parse(JSON.stringify(entry.choices)),
        manifest,
        { family: entry.family, fetchBlob }
      );
      if ("refused" in first || "refused" in second) {
        throw new Error(`${name}: refused`);
      }
      expect([name, first.sha256]).toEqual([name, entry.zip.sha256]);
      expect(Buffer.from(first.zip).equals(Buffer.from(second.zip))).toBe(true);
    }
    console.log(`${names.length} bundles rebuilt byte for byte`);
  }, 600000);

  test("gives the golden choice sets the reference generators' zips", async () => {
    for (const golden of GOLDEN) {
      const { values } = engine.resolve(golden.answers);
      const req = download.request(manifest, values, golden.options);
      const got = await bundleLib.bundle(req.choices, manifest, {
        family: req.family,
        fetchBlob,
      });
      expect({
        id: golden.id,
        got: "refused" in got ? got : [got.name, got.sha256],
      }).toEqual({
        id: golden.id,
        got: [golden.bundle, golden.sha256],
      });
    }
  });
});
