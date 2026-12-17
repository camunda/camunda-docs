// @ts-check
/**
 * The download path of Find your architecture over a small docs manifest
 * built in the test: the lookup, the mapping of graph answers to each family,
 * the checks that fail closed (schema, repository, release, asset URLs,
 * hashes, entries, pin, graph version, rules), the release links and their
 * checks, the pin, and the locks. `release-matrix.spec.js` runs the same code
 * over the real manifest.
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const manifestLib = require("./manifest");
const download = require("./download");
const release = require("./release");
const graph = require("./graph");
const engine = require("./engine");
const model = require("./model");

const enc = new TextEncoder();
const COMMIT = "c0ffee".padEnd(40, "0");
const TAG = "8.11.0-test.1";
const WORKFLOW =
  "camunda/camunda-deployment-references/.github/workflows/reference-release.yml";

/** A fake sha256 of some text, for a zip that the test never builds. @param {string} text */
const digestOf = (text) =>
  require("crypto").createHash("sha256").update(text).digest("hex");

/**
 * A docs manifest with an ECS family of two choices and a Kubernetes family
 * with one target, its bytes and its pin. With `tag`, it's the manifest of
 * that release, whose bundles have assets; without, an unreleased one.
 *
 * @param {{ tag?: string }} [options]
 */
async function fixture({ tag } = {}) {
  const reasons = [
    "Two or more regions are a runbook, not a bundle.",
    "no reference architecture matches platform=aks, regions=2, storage=search",
    "signIn=builtin on eks-single-region: not configured by the reference.",
  ];
  /** @type {Record<string, any>} */
  const bundles = {};
  const addBundle = (
    /** @type {string} */ name,
    /** @type {string} */ family,
    /** @type {string} */ target,
    /** @type {Record<string, unknown>} */ choices,
    /** @type {string} */ status
  ) => {
    bundles[name] = {
      family,
      target,
      choices,
      status,
      zip: { sha256: digestOf(name), size: 1000 + name.length },
      asset: tag
        ? {
            name: `${name}.zip`,
            url: `https://github.com/camunda/camunda-deployment-references/releases/download/${tag}/${name}.zip`,
          }
        : null,
    };
  };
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
  addBundle(
    "camunda-8.11-aws-ecs-cluster-aaaa",
    download.ECS,
    "ecs-single-region",
    ecsChoices,
    "preview"
  );
  addBundle(
    "camunda-8.11-aws-ecs-cluster-bbbb",
    download.ECS,
    "ecs-single-region",
    { ...ecsChoices, database: "serverless" },
    "preview"
  );
  addBundle(
    "camunda-8.11-eks-single-region-cccc",
    download.KUBERNETES,
    "eks-single-region",
    { platform: "eks", regions: "1", storage: "search", signIn: "oidc" },
    "product"
  );
  /** @type {Record<string, any>} */
  const ecsEntries = {};
  for (const regions of [1, 2]) {
    for (const database of ["burstable", "serverless"]) {
      const c = { ...ecsChoices, regions, database };
      const key = manifestLib.choiceKey(Object.keys(ecsChoices), c);
      ecsEntries[key] =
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
  const manifest = {
    schema: manifestLib.SCHEMA,
    name: "camunda-reference-8.11-test",
    reference: {
      repository: "https://github.com/camunda/camunda-deployment-references",
      commit: COMMIT,
      tag: tag ?? null,
      publishable: Boolean(tag),
      camundaMinor: "8.11",
      channel: "next",
    },
    release: tag
      ? {
          tag,
          attestation: {
            repository: "camunda/camunda-deployment-references",
            signerWorkflow: WORKFLOW,
            sourceRef: `refs/tags/${tag}`,
            sourceDigest: COMMIT,
            predicateType: "https://slsa.dev/provenance/v1",
            certOidcIssuer: "https://token.actions.githubusercontent.com",
          },
        }
      : null,
    reasons,
    families: {
      [download.ECS]: {
        kind: "terraform",
        title: "Amazon ECS on Fargate, guided stages (Terraform)",
        rules: {
          schema: "camunda-ecs-guided-contract/v1",
          sha256: digestOf("ecs rules"),
          format: "json",
        },
        support: {
          status: "preview",
          statement: "Reference, not production-ready.",
        },
        camunda: {
          images: { orchestration_cluster: "camunda/camunda:8.11.0" },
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
          sha256: digestOf("kubernetes rules"),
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
  };
  const bytes = enc.encode(`${JSON.stringify(manifest, null, 1)}\n`);
  const pin = download.pinOf(/** @type {any} */ (manifest), {
    sha256: await manifestLib.sha256Hex(bytes),
    size: bytes.length,
  });
  return { manifest: /** @type {any} */ (manifest), bytes, pin };
}

/** A fresh copy of a manifest, through JSON. @param {any} m */
const copy = (m) => JSON.parse(JSON.stringify(m));

describe("lookup()", () => {
  test("gives the bundle of a choice set, or the manifest's reasons", async () => {
    const { manifest } = await fixture();
    expect(
      manifestLib.lookup(manifest, download.KUBERNETES, {
        platform: "eks",
        regions: "1",
        storage: "search",
        signIn: "oidc",
      })
    ).toEqual({ bundle: "camunda-8.11-eks-single-region-cccc" });
    expect(
      manifestLib.lookup(manifest, download.KUBERNETES, {
        platform: "eks",
        regions: "1",
        storage: "search",
        signIn: "builtin",
      })
    ).toEqual({ refused: [manifest.reasons[2]] });
    expect(
      manifestLib.lookup(manifest, download.KUBERNETES, {
        platform: "aks",
        regions: "2",
        storage: "search",
      })
    ).toEqual({ refused: [manifest.reasons[1]] });
  });

  test("refuses a value of the wrong type or outside the family, or a missing choice", async () => {
    const { manifest } = await fixture();
    expect(
      manifestLib.lookup(manifest, download.ECS, { regions: "1" })
    ).toEqual({ refused: ['regions = "1" is not one of [1,2,3]'] });
    expect(
      manifestLib.lookup(manifest, download.KUBERNETES, { platform: "eks" })
    ).toEqual({
      refused: ["missing choice: one of platform, regions, storage"],
    });
    expect(
      manifestLib.lookup(manifest, download.KUBERNETES, {
        platform: "eks",
        regions: "1",
        storage: "search",
      })
    ).toEqual({ refused: ["missing choices: signIn"] });
    expect(manifestLib.lookup(manifest, "nope", {})).toEqual({
      refused: ["unknown family nope"],
    });
  });
});

describe("loadManifest()", () => {
  test("refuses a manifest that doesn't match the pinned sha256", async () => {
    const { bytes, pin } = await fixture();
    const changed = new Uint8Array(bytes);
    changed[10] ^= 1;
    await expect(
      manifestLib.loadManifest(changed, pin.manifest.sha256)
    ).rejects.toThrow(/the manifest is [0-9a-f]{64}, expected/);
    await expect(
      manifestLib.loadManifest(bytes, pin.manifest.sha256)
    ).resolves.toMatchObject({ name: pin.name });
  });

  test("refuses another schema, such as the old snapshot manifest", async () => {
    const data = enc.encode('{"schema":"camunda-reference-snapshot/v1"}');
    await expect(
      manifestLib.loadManifest(data, await manifestLib.sha256Hex(data))
    ).rejects.toThrow(
      /manifest schema camunda-reference-snapshot\/v1, this code reads camunda-reference-docs-manifest\/v1/
    );
  });
});

describe("validate()", () => {
  test("accepts an unreleased manifest and the manifest of a release", async () => {
    expect(manifestLib.validate((await fixture()).manifest)).toEqual([]);
    expect(
      manifestLib.validate((await fixture({ tag: TAG })).manifest)
    ).toEqual([]);
  });

  const AAAA = "camunda-8.11-aws-ecs-cluster-aaaa";
  /** @type {[string, (m: any) => void, RegExp][]} */
  const tampered = [
    [
      "an asset on another host",
      (m) => {
        m.bundles[AAAA].asset.url = m.bundles[AAAA].asset.url.replace(
          "https://github.com/",
          "https://example.com/"
        );
      },
      /bundle camunda-8\.11-aws-ecs-cluster-aaaa: the asset https:\/\/example\.com\//,
    ],
    [
      "an asset of another repository",
      (m) => {
        m.bundles[AAAA].asset.url = m.bundles[AAAA].asset.url.replace(
          "camunda/camunda-deployment-references",
          "someone/fork"
        );
      },
      /the asset https:\/\/github\.com\/someone\/fork/,
    ],
    [
      "an asset of the latest release",
      (m) => {
        m.bundles[AAAA].asset.url =
          `https://github.com/camunda/camunda-deployment-references/releases/latest/download/${AAAA}.zip`;
      },
      /releases\/latest\/download/,
    ],
    [
      "an asset of another tag",
      (m) => {
        m.bundles[AAAA].asset.url = m.bundles[AAAA].asset.url.replace(
          TAG,
          "8.11.0-test.0"
        );
      },
      /8\.11\.0-test\.0/,
    ],
    [
      "an asset of another bundle",
      (m) => {
        m.bundles[AAAA].asset = {
          ...m.bundles["camunda-8.11-aws-ecs-cluster-bbbb"].asset,
        };
      },
      /bundle camunda-8\.11-aws-ecs-cluster-aaaa: the asset/,
    ],
    [
      "an accepted bundle with no asset in a release",
      (m) => {
        m.bundles[AAAA].asset = null;
      },
      /bundle camunda-8\.11-aws-ecs-cluster-aaaa: the asset undefined/,
    ],
    [
      "the release tag latest",
      (m) => {
        m.release.tag = "latest";
        m.reference.tag = "latest";
      },
      /the release tag latest/,
    ],
    [
      "a release that isn't the reference's tag",
      (m) => {
        m.reference.tag = "main";
      },
      /the release is 8\.11\.0-test\.1, the reference main/,
    ],
    [
      "an attestation of another repository",
      (m) => {
        m.release.attestation.repository = "someone/fork";
      },
      /the attestation repository someone\/fork/,
    ],
    [
      "an attestation signed by another workflow",
      (m) => {
        m.release.attestation.signerWorkflow =
          "someone/fork/.github/workflows/release.yml";
      },
      /the attestation signer workflow someone\/fork/,
    ],
    [
      "an attestation of a branch",
      (m) => {
        m.release.attestation.sourceRef = "refs/heads/main";
      },
      /the attestation source ref refs\/heads\/main/,
    ],
    [
      "an attestation of another commit",
      (m) => {
        m.release.attestation.sourceDigest = "f".repeat(40);
      },
      /the attestation source digest f{40}, the reference commit/,
    ],
    [
      "an attestation without its source digest",
      (m) => {
        delete m.release.attestation.sourceDigest;
      },
      /the attestation source digest undefined/,
    ],
    [
      "an attestation of another OIDC issuer",
      (m) => {
        m.release.attestation.certOidcIssuer = "https://issuer.example.com";
      },
      /the attestation OIDC issuer https:\/\/issuer\.example\.com/,
    ],
    [
      "a zip sha256 that isn't hex",
      (m) => {
        m.bundles[AAAA].zip.sha256 = "not-a-hash";
      },
      /bundle camunda-8\.11-aws-ecs-cluster-aaaa: the zip sha256 or size/,
    ],
    [
      "a zip without a size",
      (m) => {
        delete m.bundles[AAAA].zip.size;
      },
      /the zip sha256 or size/,
    ],
    [
      "another reference repository",
      (m) => {
        m.reference.repository = "https://github.com/someone/fork";
      },
      /the reference is https:\/\/github\.com\/someone\/fork/,
    ],
    [
      "an entry naming a bundle that isn't there",
      (m) => {
        m.families[download.KUBERNETES].targets["eks-single-region"].entries[
          '["eks","1","search","oidc"]'
        ] = { bundle: "camunda-8.11-eks-missing" };
      },
      /no bundle camunda-8\.11-eks-missing/,
    ],
    [
      "an entry refused with a reason that isn't there",
      (m) => {
        m.families[download.KUBERNETES].selector.entries[
          '["aks","2","search"]'
        ] = { refused: [99] };
      },
      /refused with no reason of the manifest/,
    ],
    [
      "a bundle of a target that isn't there",
      (m) => {
        m.bundles[AAAA].target = "ecs-nowhere";
      },
      /no target aws-ecs-guided\/ecs-nowhere/,
    ],
  ];
  test.each(tampered)("fails closed on %s", async (_, change, problem) => {
    const { manifest } = await fixture({ tag: TAG });
    const changed = copy(manifest);
    change(changed);
    expect(manifestLib.validate(changed).join("\n")).toMatch(problem);
  });

  test("fails closed on an asset in a manifest without a release", async () => {
    const { manifest } = await fixture();
    const changed = copy(manifest);
    changed.bundles["camunda-8.11-aws-ecs-cluster-aaaa"].asset = {
      name: "camunda-8.11-aws-ecs-cluster-aaaa.zip",
      url: "https://github.com/camunda/camunda-deployment-references/releases/download/x/camunda-8.11-aws-ecs-cluster-aaaa.zip",
    };
    expect(manifestLib.validate(changed)).toEqual([
      "bundle camunda-8.11-aws-ecs-cluster-aaaa: an asset without a release",
    ]);
  });
});

describe("offerOf()", () => {
  test("links the release asset with its sha256, size, status, and checks", async () => {
    const { manifest } = await fixture({ tag: TAG });
    const name = "camunda-8.11-eks-single-region-cccc";
    const offer = download.offerOf(manifest, name);
    expect(offer).toMatchObject({
      file: `${name}.zip`,
      url: `https://github.com/camunda/camunda-deployment-references/releases/download/${TAG}/${name}.zip`,
      sha256: manifest.bundles[name].zip.sha256,
      size: manifest.bundles[name].zip.size,
      status: "product",
      release: {
        tag: TAG,
        url: `https://github.com/camunda/camunda-deployment-references/releases/tag/${TAG}`,
      },
    });
    expect(offer.verify).toEqual([
      `sha256sum ${name}.zip`,
      [
        `gh attestation verify ${name}.zip \\`,
        "  --repo camunda/camunda-deployment-references \\",
        `  --signer-workflow ${WORKFLOW} \\`,
        `  --source-ref refs/tags/${TAG} \\`,
        `  --source-digest ${COMMIT} \\`,
        "  --predicate-type https://slsa.dev/provenance/v1 \\",
        "  --cert-oidc-issuer https://token.actions.githubusercontent.com \\",
        "  --deny-self-hosted-runners",
      ].join("\n"),
    ]);
  });

  test("offers nothing to download without a release", async () => {
    const { manifest } = await fixture();
    const offer = download.offerOf(
      manifest,
      "camunda-8.11-eks-single-region-cccc"
    );
    expect(offer).toMatchObject({ url: null, release: null, verify: [] });
  });
});

describe("guideOnly()", () => {
  const values = (/** @type {import("./engine").Choices} */ choices) =>
    engine.resolve(engine.withImplied(choices)).values;

  test("links the guide of Amazon EC2 and Amazon ECS dual-region instead of a bundle", () => {
    expect(download.guideOnly(values({ platform: "ec2" }))).toEqual({
      label: "Amazon EC2",
      href: "/self-managed/deployment/manual/cloud-providers/amazon/aws-ec2.md",
    });
    expect(
      download.guideOnly(values({ platform: "ecs", regions: "2" }))
    ).toEqual({
      label: "Amazon ECS: dual-region",
      href: "/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region.md",
    });
  });

  test("leaves every other architecture to the manifest", () => {
    for (const choices of [
      {},
      { platform: "ecs" },
      { platform: "ecs", regions: "1" },
      { platform: "eks", regions: "2" },
      { platform: "rosa", regions: "2" },
      { platform: "eks", regions: "3" },
      { provider: "azure", platform: "aks" },
      { provider: "gcp", platform: "gke" },
    ]) {
      expect([choices, download.guideOnly(values(choices))]).toEqual([
        choices,
        undefined,
      ]);
    }
  });

  test("leaves the multi-region Amazon EC2 rows of the selector to the manifest", () => {
    // The engine never reaches them, but the download tables list them.
    for (const regions of ["2", "3"]) {
      expect([
        regions,
        download.guideOnly({ platform: "ec2", regions }),
      ]).toEqual([regions, undefined]);
    }
    expect(download.guideOnly({ platform: "ec2", regions: "1" })).toMatchObject(
      { label: "Amazon EC2" }
    );
  });

  test("names references of the graph whose first guide it links", () => {
    for (const { when, reference } of download.GUIDE_ONLY) {
      const found = graph.references.find(
        (/** @type {{ id: string }} */ r) => r.id === reference
      );
      expect([reference, found?.platform]).toEqual([
        reference,
        when.platform[0],
      ]);
      expect(found?.docs.length).toBeGreaterThan(0);
    }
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
  test("accepts the pinned manifest", async () => {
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

  test("fails on another graph version, catalog, manifest, release, or graph reference", async () => {
    const { manifest, pin } = await fixture();
    expect(
      download.compatibility(manifest, pin, graph.version.graph + 1)
    ).toEqual([
      `${download.KUBERNETES} maps graph version ${graph.version.graph}, Find your architecture is version ${graph.version.graph + 1}`,
    ]);
    const catalog = copy(manifest);
    catalog.families[download.KUBERNETES].rules.catalogVersion = "0.3.0";
    expect(download.compatibility(catalog, pin).join("\n")).toMatch(
      /kubernetes-production-bundles: the manifest has rules .*0\.3\.0.*, the pin .*0\.2\.0/
    );
    const other = copy(manifest);
    other.name = "camunda-reference-8.11-other";
    other.reference.commit = "beef".padEnd(40, "0");
    expect(download.compatibility(other, pin)).toEqual([
      "the manifest is camunda-reference-8.11-other, the pin camunda-reference-8.11-test",
      `the manifest is of ${"beef".padEnd(40, "0")}, the pin of ${COMMIT}`,
    ]);
    const released = await fixture({ tag: TAG });
    expect(download.compatibility(released.manifest, pin)).toEqual([
      `the manifest is of release ${TAG}, the pin of none`,
    ]);
    const invalid = copy(released.manifest);
    invalid.bundles["camunda-8.11-aws-ecs-cluster-aaaa"].asset.url =
      "https://example.com/x.zip";
    expect(download.compatibility(invalid, released.pin).join("\n")).toMatch(
      /the asset https:\/\/example\.com\/x\.zip is not/
    );
    const ref = copy(manifest);
    ref.families[download.KUBERNETES].targets[
      "eks-single-region"
    ].graphReferences = ["aws-eks-nowhere"];
    expect(download.compatibility(ref, pin)).toEqual([
      `${download.KUBERNETES}/eks-single-region: graph reference aws-eks-nowhere is not in Find your architecture`,
    ]);
    const missing = copy(manifest);
    delete missing.families[download.ECS];
    for (const [name, bundle] of Object.entries(missing.bundles)) {
      if (/** @type {any} */ (bundle).family === download.ECS) {
        delete missing.bundles[name];
      }
    }
    expect(download.compatibility(missing, pin)).toContain(
      `the manifest has no family ${download.ECS}`
    );
  });
});

describe("the manifest in the build", () => {
  /** @type {string} */
  let dir;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "guided-release-"));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  test("pins, verifies, writes, and verifies again", async () => {
    for (const tag of [undefined, TAG]) {
      const { bytes, pin } = await fixture({ tag });
      const file = path.join(dir, "docs-manifest.json");
      fs.writeFileSync(file, bytes);
      const written = await release.writePin(file, path.join(dir, "pin.json"));
      expect(written).toEqual(pin);
      expect(pin.release?.tag ?? null).toBe(tag ?? null);
      expect(pin.manifest.url).toBe(
        tag
          ? `https://github.com/camunda/camunda-deployment-references/releases/download/${tag}/docs-manifest.json`
          : null
      );
      await release.verifyBytes(bytes, pin);
      const out = path.join(dir, "static");
      release.write(pin, bytes, out);
      await expect(release.verifyWritten(pin, out)).resolves.toMatchObject({
        name: pin.name,
      });
    }
  });

  test("fails closed on a manifest that isn't the pinned one", async () => {
    const { bytes, pin } = await fixture({ tag: TAG });
    const changed = new Uint8Array(bytes);
    changed[10] ^= 1;
    await expect(release.verifyBytes(changed, pin)).rejects.toThrow(
      /the manifest is [0-9a-f]{64}, expected/
    );
    await expect(release.verifyBytes(bytes.subarray(1), pin)).rejects.toThrow(
      /the manifest has \d+ bytes, the pin says/
    );
  });

  test("refuses to pin a tampered manifest", async () => {
    const { manifest } = await fixture({ tag: TAG });
    manifest.bundles["camunda-8.11-aws-ecs-cluster-aaaa"].asset.url =
      "https://github.com/camunda/camunda-deployment-references/releases/latest/download/camunda-8.11-aws-ecs-cluster-aaaa.zip";
    const file = path.join(dir, "docs-manifest.json");
    fs.writeFileSync(file, JSON.stringify(manifest));
    await expect(
      release.writePin(file, path.join(dir, "pin.json"))
    ).rejects.toThrow(/releases\/latest/);
    expect(fs.existsSync(path.join(dir, "pin.json"))).toBe(false);
  });

  test("fails closed on a pin that doesn't record what the manifest holds", async () => {
    const { bytes, pin } = await fixture();
    const changed = copy(pin);
    changed.families[download.ECS].targets["ecs-single-region"].bundles = 120;
    await expect(release.verifyBytes(bytes, changed)).rejects.toThrow(
      /the pin doesn't record what the manifest holds/
    );
  });

  test("fails closed on an extra file next to the written manifest", async () => {
    const { bytes, pin } = await fixture();
    const out = path.join(dir, "static");
    const target = release.write(pin, bytes, out);
    fs.writeFileSync(path.join(target, "blob.bin"), "x");
    await expect(release.verifyWritten(pin, out)).rejects.toThrow(
      /not only manifest\.json/
    );
  });

  test("fetches only the manifest asset of the pinned release", async () => {
    const { pin } = await fixture({ tag: TAG });
    for (const url of [
      "https://github.com/camunda/camunda-deployment-references/releases/latest/download/docs-manifest.json",
      "https://example.com/docs-manifest.json",
      "http://github.com/camunda/camunda-deployment-references/releases/download/8.11.0-test.1/docs-manifest.json",
    ]) {
      await expect(
        release.download({ ...pin, manifest: { ...pin.manifest, url } })
      ).rejects.toThrow(/not the manifest asset of the pinned release/);
    }
    const unreleased = (await fixture()).pin;
    await expect(release.download(unreleased)).rejects.toThrow(
      /not the manifest asset/
    );
  });

  test("refuses a download whose announced size differs from the pin, and gives it a timeout", async () => {
    const { pin } = await fixture({ tag: TAG });
    const original = global.fetch;
    const calls = [];
    global.fetch = async (url, init) => {
      calls.push({ url, init });
      return new Response("x", {
        headers: { "content-length": String(pin.manifest.size + 1) },
      });
    };
    try {
      await expect(release.download(pin)).rejects.toThrow(
        /bytes announced, the pin says/
      );
    } finally {
      global.fetch = original;
    }
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(pin.manifest.url);
    expect(calls[0].init.signal).toBeInstanceOf(AbortSignal);
  });
});

describe("locks", () => {
  test("an earlier lock gives its choices again, unless its graph version differs", () => {
    const lock = {
      kind: "BundleLock",
      choices: { platform: "eks" },
      graph: { version: graph.version.graph },
    };
    expect(download.choicesOfLock(lock)).toEqual({
      family: download.KUBERNETES,
      choices: { platform: "eks" },
    });
    expect(
      download.choicesOfLock({
        schema: "camunda-terraform-bundle/v1",
        choices: { regions: 1 },
      })
    ).toEqual({ family: download.ECS, choices: { regions: 1 } });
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
    expect(() => download.familyOfLock({})).toThrow(/not a bundle lock/);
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
