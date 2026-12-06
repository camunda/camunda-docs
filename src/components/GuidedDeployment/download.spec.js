// @ts-check
/**
 * The download path of Find your architecture over a small snapshot built in
 * the test: the zip writer against Python's zipfile, the lookup, the mapping
 * of graph answers to each family, the checks that fail closed (pin, graph
 * version, rules, a corrupted manifest, a missing or altered file), the pin,
 * and the lock comparison. `snapshot-matrix.spec.js` runs the same code over
 * the real snapshot.
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const bundleLib = require("./bundle");
const download = require("./download");
const snapshot = require("./snapshot");
const graph = require("./graph");
const engine = require("./engine");
const model = require("./model");

const enc = new TextEncoder();

// Written by Python 3.11 with the snapshot's zip_bytes() for these entries
// (scripts/reference-snapshot/snapshot.py of camunda-deployment-references).
const PYTHON_ZIP =
  "UEsDBBQAAAAAAAAAIQAvOtrpEgAAABIAAAALAAAAZGVtby9hL3guc2gjIS9iaW4vc2gKZWNobyBoaQpQSwMEFAAAAAAAAAAhACAwOjYGAAAABgAAAAoAAABkZW1vL2IudHh0aGVsbG8KUEsDBBQAAAgAAAAAIQAxzuDlCAAAAAgAAAANAAAAZGVtby9jYWbDqS5tZCMgY2Fmw6kKUEsBAhQDFAAAAAAAAAAhAC862ukSAAAAEgAAAAsAAAAAAAAAAAAAAO2BAAAAAGRlbW8vYS94LnNoUEsBAhQDFAAAAAAAAAAhACAwOjYGAAAABgAAAAoAAAAAAAAAAAAAAKSBOwAAAGRlbW8vYi50eHRQSwECFAMUAAAIAAAAACEAMc7g5QgAAAAIAAAADQAAAAAAAAAAAAAApIFpAAAAZGVtby9jYWbDqS5tZFBLBQYAAAAAAwADAKwAAACcAAAAAAA=";

/**
 * A snapshot with an ECS family of two choices and a Kubernetes family with
 * one target, built with the code under test: its zip, manifest and blobs.
 */
async function fixture() {
  /** @type {Map<string, Uint8Array>} */
  const blobs = new Map();
  const blob = async (/** @type {string | Uint8Array} */ content) => {
    const data = typeof content === "string" ? enc.encode(content) : content;
    const digest = await bundleLib.sha256Hex(data);
    blobs.set(digest, data);
    return digest;
  };
  const reasons = [
    "Two or more regions are a runbook, not a bundle.",
    "no reference architecture matches platform=aks, regions=2, storage=search",
    "signIn=builtin on eks-single-region: not configured by the reference.",
  ];
  /** @type {Record<string, any>} */
  const bundles = {};
  const sharedSet = [
    ["reference/main.tf", "0644", await blob("terraform {}\n")],
    ["reference/deploy.sh", "0755", await blob("#!/bin/sh\n")],
  ];
  const addBundle = async (
    /** @type {string} */ name,
    /** @type {string} */ family,
    /** @type {string} */ target,
    /** @type {Record<string, unknown>} */ choices,
    /** @type {string} */ status,
    /** @type {any} */ lock
  ) => {
    const files = [
      ["README.md", "0644", await blob(`# ${name}\n`)],
      [
        "camunda-bundle.lock.json",
        "0644",
        await blob(`${JSON.stringify({ ...lock, name }, null, 2)}\n`),
      ],
    ];
    const all = [...files, ...sharedSet].map(([p, m, d]) => ({
      path: p,
      mode: parseInt(m, 8),
      data: /** @type {Uint8Array} */ (blobs.get(d)),
    }));
    const archive = bundleLib.zip(name, all);
    bundles[name] = {
      family,
      target,
      choices,
      status,
      zip: { sha256: await bundleLib.sha256Hex(archive), size: archive.length },
      files,
      sets: ["s1"],
      patches: [],
    };
  };
  const ecsLock = (/** @type {Record<string, unknown>} */ choices) => ({
    schema: "camunda-terraform-bundle/v1",
    choices,
    support: {
      status: "preview",
      statement: "Reference, not production-ready.",
    },
    placeholders: [{ name: "allowed_cidr", description: "CIDR" }],
    warnings: ["Read before deploying."],
    reference: { ref: "c0ffee" },
    contract: { schema: "camunda-ecs-guided-contract/v1", sha256: "ab" },
    camunda: { images: { orchestration_cluster: "camunda/camunda:8.11.0" } },
    providers: { "registry.terraform.io/hashicorp/aws": ["6.75.0"] },
    third_party: [],
    files: [{ path: "README.md", sha256: "1" }],
  });
  const ecsChoices = {
    regions: 1,
    vpc: "create",
    database: "burstable",
    backup: "create",
    tls: "http",
    internal_load_balancer: true,
    identity: "basic",
    management_plane: "none",
  };
  await addBundle(
    "camunda-8.11-aws-ecs-cluster-aaaa",
    download.ECS,
    "ecs-single-region",
    ecsChoices,
    "preview",
    ecsLock(ecsChoices)
  );
  const ecsServerless = { ...ecsChoices, database: "serverless" };
  await addBundle(
    "camunda-8.11-aws-ecs-cluster-bbbb",
    download.ECS,
    "ecs-single-region",
    ecsServerless,
    "preview",
    ecsLock(ecsServerless)
  );
  const kubeChoices = {
    platform: "eks",
    regions: "1",
    storage: "search",
    signIn: "oidc",
  };
  const kubeLock = {
    kind: "BundleLock",
    choices: kubeChoices,
    graph: { version: graph.version.graph },
    generator: { catalogVersion: "0.2.0" },
    support: { status: "product", notes: ["n"], securityNotes: ["s"] },
    placeholders: [{ name: "CAMUNDA_DOMAIN", description: "domain" }],
    secrets: [{ name: "db", keys: ["password"], createdBy: "create.sh" }],
    reference: { commit: "c0ffee" },
    chart: {
      name: "camunda-platform",
      version: "15.0.0",
      source: { repository: "camunda/camunda-platform-helm", commit: "abc" },
    },
    images: [
      {
        valuesPath: "orchestration.image",
        repository: "camunda/camunda",
        digest: "sha256:1",
      },
    ],
    thirdParty: [
      { source: "terraform-aws-modules/eks/aws", version: "21.30.2" },
    ],
    files: { "README.md": "1", "helm/camunda.values.yml": "2" },
  };
  await addBundle(
    "camunda-8.11-eks-single-region-cccc",
    download.KUBERNETES,
    "eks-single-region",
    kubeChoices,
    "product",
    kubeLock
  );
  const ecsEntries = {};
  for (const regions of [1, 2]) {
    for (const database of ["burstable", "serverless"]) {
      const c = { ...ecsChoices, regions, database };
      const key = bundleLib.choiceKey(Object.keys(ecsChoices), c);
      /** @type {Record<string, any>} */ (ecsEntries)[key] =
        regions === 2
          ? { refused: [0] }
          : {
              bundle:
                database === "burstable"
                  ? "camunda-8.11-aws-ecs-cluster-aaaa"
                  : "camunda-8.11-aws-ecs-cluster-bbbb",
            };
    }
  }
  const ecsRules = await blob('{"schema":"camunda-ecs-guided-contract/v1"}\n');
  const kubeRules = await blob("catalogVersion: 0.2.0\n");
  const manifest = {
    schema: bundleLib.SCHEMA,
    name: "camunda-reference-8.11-test",
    reference: {
      repository: "https://github.com/camunda/camunda-deployment-references",
      commit: "c0ffee",
      tag: null,
      publishable: false,
      camundaMinor: "8.11",
      channel: "next",
    },
    reasons,
    families: {
      [download.ECS]: {
        kind: "terraform",
        title: "Amazon ECS on Fargate, guided stages (Terraform)",
        rules: {
          schema: "camunda-ecs-guided-contract/v1",
          sha256: ecsRules,
          format: "json",
        },
        support: {
          status: "preview",
          statement: "Reference, not production-ready.",
        },
        choices: {
          regions: { values: [1, 2, 3], description: "Regions" },
          vpc: { values: ["create", "existing"], description: "VPC" },
          database: {
            values: ["burstable", "provisioned", "serverless"],
            description: "Aurora PostgreSQL capacity",
          },
          backup: { values: ["create", "none"], description: "Backup" },
          tls: { values: ["http", "https"], description: "TLS" },
          internal_load_balancer: {
            values: [true, false],
            description: "Internal load balancer",
          },
          identity: {
            values: ["basic", "oidc", "management-plane"],
            description: "Identity",
          },
          management_plane: {
            values: ["none", "deploy"],
            description: "Management plane",
          },
        },
        selector: {
          axes: [],
          entries: { "[]": { target: "ecs-single-region" } },
        },
        targets: {
          "ecs-single-region": {
            title: "Amazon ECS on Fargate, one region",
            graphReferences: ["aws-ecs-single-region"],
            axes: Object.keys(ecsChoices),
            entries: ecsEntries,
          },
        },
      },
      [download.KUBERNETES]: {
        kind: "helm",
        title: "Kubernetes production bundles",
        rules: {
          catalogVersion: "0.2.0",
          graphVersion: graph.version.graph,
          schema: "production-bundles.camunda.io/v1alpha1",
          sha256: kubeRules,
          format: "json",
        },
        choices: {
          platform: { values: ["eks", "aks", "gke"] },
          regions: { values: ["1", "2"] },
          storage: { values: ["search", "rdbms"] },
          signIn: { values: ["builtin", "oidc"] },
          connect: { values: ["yes", "no"] },
        },
        selector: {
          axes: ["platform", "regions", "storage"],
          entries: {
            '["eks","1","search"]': { target: "eks-single-region" },
            '["aks","2","search"]': { refused: [1] },
          },
        },
        targets: {
          "eks-single-region": {
            title: "Amazon EKS, single region",
            graphReferences: ["aws-eks-single-region"],
            status: "reference",
            axes: ["platform", "regions", "storage", "signIn"],
            entries: {
              '["eks","1","search","oidc"]': {
                bundle: "camunda-8.11-eks-single-region-cccc",
              },
              '["eks","1","search","builtin"]': { refused: [2] },
            },
          },
        },
      },
    },
    bundles,
    sets: { s1: sharedSet },
  };
  const manifestBytes = enc.encode(`${JSON.stringify(manifest, null, 1)}\n`);
  const manifestSha256 = await bundleLib.sha256Hex(manifestBytes);
  const entries = [
    { path: "manifest.json", mode: 0o644, data: manifestBytes },
    { path: "snapshot.json", mode: 0o644, data: enc.encode("{}\n") },
    ...[...blobs].map(([d, data]) => ({
      path: `blobs/${d}`,
      mode: 0o644,
      data,
    })),
  ];
  const archive = bundleLib.zip(manifest.name, entries);
  const pin = download.pinOf(
    /** @type {any} */ (manifest),
    {
      url: null,
      sha256: await bundleLib.sha256Hex(archive),
      size: archive.length,
    },
    manifestSha256
  );
  return {
    manifest: /** @type {any} */ (manifest),
    manifestBytes,
    manifestSha256,
    blobs,
    archive,
    pin,
  };
}

/** @param {Map<string, Uint8Array>} blobs */
const fetcher = (blobs) => async (/** @type {string} */ d) => {
  const data = blobs.get(d);
  if (!data) throw new Error(`file ${d} is missing`);
  return data;
};

/** A fresh copy of a manifest, through JSON. @param {any} m */
const copy = (m) => JSON.parse(JSON.stringify(m));

describe("the zip writer", () => {
  test("writes the bytes that Python's zipfile writes", () => {
    const archive = bundleLib.zip("demo", [
      { path: "b.txt", mode: 0o644, data: enc.encode("hello\n") },
      { path: "café.md", mode: 0o644, data: enc.encode("# café\n") },
      { path: "a/x.sh", mode: 0o755, data: enc.encode("#!/bin/sh\necho hi\n") },
    ]);
    expect(Buffer.from(archive).toString("base64")).toBe(PYTHON_ZIP);
  });

  test("reads back what it writes, with the modes", () => {
    const entries = bundleLib.unzip(
      new Uint8Array(Buffer.from(PYTHON_ZIP, "base64"))
    );
    expect(entries.map((e) => [e.name, e.mode.toString(8)])).toEqual([
      ["demo/a/x.sh", "755"],
      ["demo/b.txt", "644"],
      ["demo/café.md", "644"],
    ]);
    expect(new TextDecoder().decode(entries[1].data)).toBe("hello\n");
  });

  test("refuses a compressed entry", () => {
    const archive = new Uint8Array(Buffer.from(PYTHON_ZIP, "base64"));
    const view = new DataView(archive.buffer);
    const central = view.getUint32(archive.length - 22 + 16, true);
    view.setUint16(central + 10, 8, true);
    expect(() => bundleLib.unzip(archive)).toThrow(/compressed or encrypted/);
  });
});

describe("bundle()", () => {
  test("builds the zip the manifest records, the same bytes every time", async () => {
    const { manifest, blobs } = await fixture();
    const choices = {
      regions: 1,
      vpc: "create",
      database: "serverless",
      backup: "create",
      tls: "http",
      internal_load_balancer: true,
      identity: "basic",
      management_plane: "none",
      unrelated: "ignored",
    };
    const options = { family: download.ECS, fetchBlob: fetcher(blobs) };
    const first = await bundleLib.bundle(choices, manifest, options);
    const second = await bundleLib.bundle({ ...choices }, manifest, options);
    if ("refused" in first || "refused" in second) throw new Error("refused");
    expect(first.name).toBe("camunda-8.11-aws-ecs-cluster-bbbb");
    expect(first.sha256).toBe(manifest.bundles[first.name].zip.sha256);
    expect(Buffer.from(first.zip).equals(Buffer.from(second.zip))).toBe(true);
    expect(first.status).toBe("preview");
  });

  test("refuses with the snapshot's reasons, and never builds a zip", async () => {
    const { manifest, blobs } = await fixture();
    const fetchBlob = jest.fn(fetcher(blobs));
    const refused = await bundleLib.bundle(
      { platform: "eks", regions: "1", storage: "search", signIn: "builtin" },
      manifest,
      { family: download.KUBERNETES, fetchBlob }
    );
    expect(refused).toEqual({
      refused: [
        "signIn=builtin on eks-single-region: not configured by the reference.",
      ],
    });
    const platform = await bundleLib.bundle(
      { platform: "aks", regions: "2", storage: "search" },
      manifest,
      { family: download.KUBERNETES, fetchBlob }
    );
    expect(platform).toEqual({
      refused: [
        "no reference architecture matches platform=aks, regions=2, storage=search",
      ],
    });
    expect(fetchBlob).not.toHaveBeenCalled();
  });

  test("refuses a value of the wrong type or outside the family", async () => {
    const { manifest } = await fixture();
    expect(
      bundleLib.lookup(manifest, download.KUBERNETES, {
        platform: "eks",
        regions: 1,
        storage: "search",
      }).refused?.[0]
    ).toMatch(/^regions = 1 is not one of/);
    expect(bundleLib.lookup(manifest, "nope", {})).toEqual({
      refused: ["unknown family nope"],
    });
    expect(
      bundleLib.lookup(manifest, download.KUBERNETES, {
        platform: "eks",
        regions: "1",
        storage: "search",
      })
    ).toEqual({ refused: ["missing choices: signIn"] });
  });

  test("throws, and saves nothing, when a file is altered or missing", async () => {
    const { manifest, blobs } = await fixture();
    const choices = {
      platform: "eks",
      regions: "1",
      storage: "search",
      signIn: "oidc",
    };
    const altered = new Map(blobs);
    const [digest] = manifest.sets.s1[0].slice(2);
    altered.set(digest, enc.encode("terraform { }\n"));
    await expect(
      bundleLib.bundle(choices, manifest, {
        family: download.KUBERNETES,
        fetchBlob: fetcher(altered),
      })
    ).rejects.toThrow(/reference\/main.tf does not match its sha256/);
    const missing = new Map(blobs);
    missing.delete(digest);
    await expect(
      bundleLib.bundle(choices, manifest, {
        family: download.KUBERNETES,
        fetchBlob: fetcher(missing),
      })
    ).rejects.toThrow(/is missing/);
  });

  test("throws when the manifest records another zip", async () => {
    const { manifest, blobs } = await fixture();
    const changed = copy(manifest);
    changed.bundles["camunda-8.11-eks-single-region-cccc"].zip.size += 1;
    await expect(
      bundleLib.bundle(
        { platform: "eks", regions: "1", storage: "search", signIn: "oidc" },
        changed,
        { family: download.KUBERNETES, fetchBlob: fetcher(blobs) }
      )
    ).rejects.toThrow(/the zip is .*, the manifest says/);
  });
});

describe("loadManifest()", () => {
  test("refuses a manifest that doesn't match the pinned sha256", async () => {
    const { manifestBytes, manifestSha256 } = await fixture();
    const corrupted = new Uint8Array(manifestBytes);
    corrupted[10] ^= 1;
    await expect(
      bundleLib.loadManifest(corrupted, manifestSha256)
    ).rejects.toThrow(/manifest.json is [0-9a-f]{64}, expected/);
    await expect(
      bundleLib.loadManifest(manifestBytes, manifestSha256)
    ).resolves.toMatchObject({
      name: "camunda-reference-8.11-test",
    });
  });

  test("refuses another schema", async () => {
    const bytes = enc.encode('{"schema":"camunda-reference-snapshot/v2"}');
    await expect(
      bundleLib.loadManifest(bytes, await bundleLib.sha256Hex(bytes))
    ).rejects.toThrow(/this code reads camunda-reference-snapshot\/v1/);
  });
});

describe("the mapping of graph answers", () => {
  test("Kubernetes reads the graph answers as they are", async () => {
    const { manifest } = await fixture();
    const values = engine.resolve({
      platform: "eks",
      signIn: "oidc",
      storage: "search",
      regions: "1",
    }).values;
    const req = download.request(manifest, values);
    expect(req.family).toBe(download.KUBERNETES);
    expect(req.options).toEqual([]);
    expect(download.resolveRequest(manifest, req)).toEqual({
      bundle: "camunda-8.11-eks-single-region-cccc",
    });
  });

  test("ECS renames the answers, and the reader picks the choices no step asks", async () => {
    const { manifest } = await fixture();
    const values = {
      platform: "ecs",
      regions: "1",
      network: "create",
      backup: "create",
      tls: "http",
      signIn: "builtin",
      managementPlane: "none",
    };
    const req = download.request(manifest, values);
    expect(req.choices).toEqual({
      regions: 1,
      vpc: "create",
      backup: "create",
      tls: "http",
      identity: "basic",
      management_plane: "none",
      database: "burstable",
      internal_load_balancer: true,
    });
    expect(req.options.map((o) => o.axis)).toEqual([
      "database",
      "internal_load_balancer",
    ]);
    expect(download.resolveRequest(manifest, req)).toEqual({
      bundle: "camunda-8.11-aws-ecs-cluster-aaaa",
    });
    const picked = download.request(manifest, values, {
      database: "serverless",
    });
    expect(download.resolveRequest(manifest, picked)).toEqual({
      bundle: "camunda-8.11-aws-ecs-cluster-bbbb",
    });
    // A pick outside the family's values falls back to the first value.
    expect(
      download.request(manifest, values, { database: "huge" }).choices.database
    ).toBe("burstable");
    expect(
      download.resolveRequest(
        manifest,
        download.request(manifest, { ...values, regions: "2" })
      )
    ).toEqual({
      refused: ["Two or more regions are a runbook, not a bundle."],
    });
  });

  test("ECS lists the answers its bundles deploy the same whatever they are", async () => {
    const { manifest } = await fixture();
    const req = download.request(manifest, {
      platform: "ecs",
      regions: "1",
      signIn: "builtin",
      connect: "no",
    });
    const connect = model.questionsById.connect;
    expect(req.unread).toEqual([
      {
        question: "connect",
        label: connect.label,
        answer: connect.options.find(
          (/** @type {{ id: string }} */ o) => o.id === "no"
        ).label,
      },
    ]);
    // Kubernetes reads every one of its axes.
    expect(
      download.request(manifest, { platform: "eks", connect: "no" }).unread
    ).toEqual([]);
  });

  test("an answer that ECS has no choice for is refused with the answer", async () => {
    const { manifest } = await fixture();
    const req = download.request(manifest, {
      platform: "ecs",
      regions: "1",
      managementPlane: "identity",
    });
    const question = model.questionsById.managementPlane;
    const option = question.options.find(
      (/** @type {{ id: string }} */ o) => o.id === "identity"
    );
    expect(download.resolveRequest(manifest, req)).toEqual({
      refused: [
        `Amazon ECS on Fargate, guided stages (Terraform): no bundle has a choice for ${question.label} = ${option.label}.`,
      ],
    });
  });

  test("ECS choices map back to the graph answers", () => {
    for (const [axis, { question, values }] of Object.entries(
      download.ECS_CHOICES
    )) {
      for (const [option, value] of Object.entries(values)) {
        const back = download.ecsAnswers({ [axis]: value });
        expect(back.answers[question]).toBe(option);
        expect(
          model.questionsById[question].options.some(
            (/** @type {{ id: string }} */ o) => o.id === option
          )
        ).toBe(true);
      }
    }
    expect(download.ecsAnswers({ database: "serverless" }).options).toEqual({
      database: "serverless",
    });
    expect(
      download.ecsAnswers({ management_plane: "existing" }).unmatched
    ).toEqual(['management_plane = "existing"']);
  });
});

describe("compatibility()", () => {
  test("accepts the pinned snapshot", async () => {
    const { manifest, pin } = await fixture();
    expect(download.compatibility(manifest, pin)).toEqual([]);
  });

  test("the pin counts the support status of the bundles, not only the target's", async () => {
    const { pin } = await fixture();
    expect(
      pin.families[download.KUBERNETES].targets["eks-single-region"]
    ).toMatchObject({
      status: "reference",
      bundleStatuses: { product: 1 },
      bundles: 1,
    });
    expect(
      pin.families[download.ECS].targets["ecs-single-region"].bundleStatuses
    ).toEqual({
      preview: 2,
    });
  });

  test("fails on another graph version, catalog, snapshot, or graph reference", async () => {
    const { manifest, pin } = await fixture();
    expect(
      download.compatibility(manifest, pin, graph.version.graph + 1)
    ).toEqual([
      `${download.KUBERNETES} maps graph version ${graph.version.graph}, Find your architecture is version ${graph.version.graph + 1}`,
    ]);
    const catalog = copy(manifest);
    catalog.families[download.KUBERNETES].rules.catalogVersion = "0.3.0";
    expect(download.compatibility(catalog, pin).join("\n")).toMatch(
      /kubernetes-production-bundles: the snapshot has rules .*0\.3\.0.*, the pin .*0\.2\.0/
    );
    const other = copy(manifest);
    other.name = "camunda-reference-8.11-other";
    other.reference.commit = "beef";
    expect(download.compatibility(other, pin)).toEqual([
      "the snapshot is camunda-reference-8.11-other, the pin camunda-reference-8.11-test",
      "the snapshot is of beef, the pin of c0ffee",
    ]);
    const ref = copy(manifest);
    ref.families[download.KUBERNETES].targets[
      "eks-single-region"
    ].graphReferences = ["aws-eks-nowhere"];
    expect(download.compatibility(ref, pin)).toEqual([
      `${download.KUBERNETES}/eks-single-region: graph reference aws-eks-nowhere is not in Find your architecture`,
    ]);
    const missing = copy(manifest);
    delete missing.families[download.ECS];
    expect(download.compatibility(missing, pin)).toContain(
      `the snapshot has no family ${download.ECS}`
    );
  });
});

describe("the snapshot in the build", () => {
  /** @type {string} */
  let dir;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "guided-snapshot-"));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  test("pins, verifies, unpacks, and verifies again", async () => {
    const { archive, pin } = await fixture();
    const zipFile = path.join(dir, "snap.zip");
    fs.writeFileSync(zipFile, archive);
    const pinFile = path.join(dir, "pin.json");
    const written = await snapshot.writePin(zipFile, null, pinFile);
    expect(written).toEqual(pin);
    const verified = await snapshot.verifyZip(archive, pin);
    const out = path.join(dir, "static");
    snapshot.unpack(verified, out);
    await expect(snapshot.verifyUnpacked(pin, out)).resolves.toMatchObject({
      name: pin.name,
    });
  });

  test("fails closed on a zip that isn't the pinned one", async () => {
    const { archive, pin } = await fixture();
    const changed = new Uint8Array(archive);
    changed[100] ^= 1;
    await expect(snapshot.verifyZip(changed, pin)).rejects.toThrow(
      /the snapshot zip is [0-9a-f]{64} \(\d+ bytes\), the pin says/
    );
  });

  test("fails closed on a missing, altered, or extra file of the unpacked snapshot", async () => {
    const { archive, pin, manifest } = await fixture();
    const verified = await snapshot.verifyZip(archive, pin);
    const out = path.join(dir, "static");
    const target = snapshot.unpack(verified, out);
    const [digest] = manifest.sets.s1[1].slice(2);
    fs.writeFileSync(
      path.join(target, download.blobPath(digest)),
      "#!/bin/bash\n"
    );
    const extra = "0".repeat(64);
    fs.writeFileSync(path.join(target, download.blobPath(extra)), "x");
    const other =
      manifest.bundles["camunda-8.11-aws-ecs-cluster-aaaa"].files[0][2];
    fs.rmSync(path.join(target, download.blobPath(other)));
    const error = await snapshot.verifyUnpacked(pin, out).catch((e) => e);
    expect(error.message).toMatch(`blob ${digest} does not match its sha256`);
    expect(error.message).toMatch(`blob ${other} is missing`);
    expect(error.message).toMatch(`blob ${extra} is not named by the manifest`);
  });

  test("fails closed on a pin that doesn't record what the snapshot holds", async () => {
    const { archive, pin } = await fixture();
    const changed = copy(pin);
    changed.families[download.ECS].targets["ecs-single-region"].bundles = 120;
    await expect(snapshot.verifyZip(archive, changed)).rejects.toThrow(
      /the pin doesn't record what the snapshot holds/
    );
  });

  test("refuses entries outside the snapshot layout", async () => {
    const bad = bundleLib.zip("snap", [
      { path: "manifest.json", mode: 0o644, data: enc.encode("{}") },
      { path: "../evil", mode: 0o644, data: enc.encode("x") },
    ]);
    expect(() => snapshot.readSnapshotZip(bad)).toThrow(
      /unexpected entry snap\/..\/evil/
    );
  });
});

describe("locks", () => {
  test("describes both families the same way", async () => {
    const { manifest, blobs } = await fixture();
    const lockOf = (/** @type {string} */ name) => {
      const [, , d] = manifest.bundles[name].files.find(
        (/** @type {string[]} */ f) => f[0] === "camunda-bundle.lock.json"
      );
      return JSON.parse(new TextDecoder().decode(blobs.get(d)));
    };
    const kube = download.describeLock(
      lockOf("camunda-8.11-eks-single-region-cccc")
    );
    expect(kube).toMatchObject({
      family: download.KUBERNETES,
      status: "product",
      placeholders: [{ name: "CAMUNDA_DOMAIN" }],
      secrets: [{ name: "db", keys: ["password"] }],
    });
    expect(kube.versions).toContainEqual([
      "Graph version",
      `${graph.version.graph}`,
    ]);
    const ecs = download.describeLock(
      lockOf("camunda-8.11-aws-ecs-cluster-aaaa")
    );
    expect(ecs).toMatchObject({
      family: download.ECS,
      status: "preview",
      secrets: [],
    });
    expect(() => download.describeLock({})).toThrow(/not a bundle lock/);
  });

  test("an earlier lock gives its choices again, unless its graph version differs", () => {
    const lock = {
      kind: "BundleLock",
      choices: { platform: "eks" },
      graph: { version: graph.version.graph },
      support: { status: "product", notes: [], securityNotes: [] },
      placeholders: [],
      secrets: [],
    };
    expect(download.choicesOfLock(lock)).toEqual({
      family: download.KUBERNETES,
      choices: { platform: "eks" },
    });
    expect(
      download.choicesOfLock({
        ...lock,
        graph: { version: graph.version.graph - 1 },
      })
    ).toEqual({
      refused: [
        `The lock was generated for graph version ${graph.version.graph - 1}, Find your architecture is version ${graph.version.graph}: answer the questions again.`,
      ],
    });
  });

  test("compares two locks by file and by recorded value", () => {
    const before = {
      name: "a",
      generator: { catalogVersion: "0.1.0" },
      files: { "README.md": "1", "helm/x.yml": "2", "old.sh": "3" },
    };
    const after = {
      name: "b",
      generator: { catalogVersion: "0.2.0" },
      files: { "README.md": "1", "helm/x.yml": "9", "new.sh": "4" },
    };
    expect(download.compareLocks(before, after)).toEqual({
      name: { before: "a", after: "b" },
      added: ["new.sh"],
      removed: ["old.sh"],
      changed: ["helm/x.yml"],
      values: [
        {
          path: "generator.catalogVersion",
          before: '"0.1.0"',
          after: '"0.2.0"',
        },
      ],
    });
    // The ECS lock lists its files as path and sha256 pairs.
    expect(
      download.compareLocks(
        { name: "a", files: [{ path: "x", sha256: "1" }] },
        { name: "a", files: [{ path: "x", sha256: "1" }] }
      )
    ).toEqual({
      name: { before: "a", after: "a" },
      added: [],
      removed: [],
      changed: [],
      values: [],
    });
  });
});

describe("refusalsOf()", () => {
  test("records the single answers and the pairs that a target always refuses, with the reasons only they cause", () => {
    // a: x | y, b: 1 | 2, c: p | q. Refused: every a=y (reason 0), and
    // b=2 with c=q (reason 1). The pair a=y, c=q is covered by a=y.
    /** @type {Record<string, { bundle?: string, refused?: number[] }>} */
    const entries = {};
    for (const a of ["x", "y"]) {
      for (const b of [1, 2]) {
        for (const c of ["p", "q"]) {
          const refused = [
            ...(a === "y" ? [0] : []),
            ...(b === 2 && c === "q" ? [1] : []),
          ];
          entries[JSON.stringify(["k", a, b, c])] =
            refused.length > 0 ? { refused } : { bundle: `${a}${b}${c}` };
        }
      }
    }
    expect(
      download.refusalsOf({ axes: ["platform", "a", "b", "c"], entries }, [
        "a is y",
        "b 2 needs c p",
      ])
    ).toEqual([
      { when: { a: "y" }, reasons: ["a is y"] },
      { when: { b: 2, c: "q" }, reasons: ["b 2 needs c p"] },
    ]);
  });

  test("renames the refusals of ECS to graph answers, and skips the choices no step asks", () => {
    expect(
      download.refusalAnswers(download.ECS, {
        identity: "management-plane",
        management_plane: "none",
      })
    ).toEqual({ signIn: "keycloak", managementPlane: "none" });
    expect(
      download.refusalAnswers(download.ECS, { database: "serverless" })
    ).toBeUndefined();
    expect(
      download.refusalAnswers(download.KUBERNETES, { signIn: "builtin" })
    ).toEqual({ signIn: "builtin" });
  });
});
