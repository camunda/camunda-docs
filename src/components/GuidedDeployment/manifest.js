// @ts-check
/**
 * The docs manifest of a reference release: look a choice set up, and check
 * that every download it names is an asset of the pinned release of
 * camunda/camunda-deployment-references.
 *
 * The release builds and attests the manifest (`docs-manifest.json`) and one
 * zip for every bundle. Every choice set of every bundle family is resolved
 * there, by the family's own generator: the manifest maps it to a bundle or
 * to the reasons it's refused. This file holds no resolution rule, and the
 * docs host no bundle: a download is a link to the release asset, with the
 * sha256 the manifest records. It runs in the browser and in Node (Web
 * Crypto, no dependency).
 */

const SCHEMA = "camunda-reference-docs-manifest/v1";
const REPOSITORY = "camunda/camunda-deployment-references";
const REPOSITORY_URL = `https://github.com/${REPOSITORY}`;
/** The name of the manifest among the assets of a release. */
const MANIFEST_ASSET = "docs-manifest.json";
/** The provenance predicate of GitHub's build attestations. */
const PREDICATE_TYPE = "https://slsa.dev/provenance/v1";
/** The OIDC issuer of the certificates of GitHub Actions' attestations. */
const OIDC_ISSUER = "https://token.actions.githubusercontent.com";

const TAG = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$/;
const SHA256 = /^[0-9a-f]{64}$/;
const COMMIT = /^[0-9a-f]{40}$/;
const WORKFLOW =
  /^camunda\/camunda-deployment-references\/\.github\/workflows\/[A-Za-z0-9._-]+\.ya?ml$/;

/**
 * @typedef {{ bundle: string } | { refused: string[] }} Lookup
 * @typedef {{ name: string, url: string }} Asset
 * @typedef {object} Release
 * @property {string} tag
 * @property {{ repository: string, signerWorkflow: string, sourceRef: string, sourceDigest: string, predicateType: string, certOidcIssuer: string }} attestation
 * @typedef {object} ManifestBundle
 * @property {string} family
 * @property {string} target
 * @property {Record<string, unknown>} choices
 * @property {string} status
 * @property {{ sha256: string, size: number }} zip
 * @property {Asset | null} asset
 * @typedef {object} Manifest
 * @property {string} schema
 * @property {string} name
 * @property {{ repository: string, commit: string, tag: string | null, publishable: boolean, camundaMinor: string, channel: string }} reference
 * @property {Release | null} release
 * @property {string[]} reasons
 * @property {Record<string, any>} families
 * @property {Record<string, ManifestBundle>} bundles
 */

/**
 * @param {Uint8Array} bytes
 * @returns {Promise<string>}
 */
async function sha256Hex(bytes) {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
}

/**
 * Parses the manifest after checking its bytes against the pinned sha256.
 *
 * @param {Uint8Array} bytes
 * @param {string} expectedSha256
 * @returns {Promise<Manifest>}
 */
async function loadManifest(bytes, expectedSha256) {
  const actual = await sha256Hex(bytes);
  if (actual !== expectedSha256) {
    throw new Error(`the manifest is ${actual}, expected ${expectedSha256}`);
  }
  const manifest = JSON.parse(new TextDecoder().decode(bytes));
  if (manifest?.schema !== SCHEMA) {
    throw new Error(
      `manifest schema ${manifest?.schema}, this code reads ${SCHEMA}`
    );
  }
  return manifest;
}

/**
 * The download URL of an asset of a release. A tag, never `latest` or a
 * branch: the URL names the same bytes for as long as the release exists.
 *
 * @param {string} tag
 * @param {string} name
 */
function assetUrl(tag, name) {
  return `${REPOSITORY_URL}/releases/download/${tag}/${name}`;
}

/** @param {string} tag */
function releaseUrl(tag) {
  return `${REPOSITORY_URL}/releases/tag/${tag}`;
}

/** @param {unknown} tag */
function validTag(tag) {
  return typeof tag === "string" && TAG.test(tag) && tag !== "latest";
}

/**
 * Why a manifest can't serve downloads, or an empty list: anything but the
 * schema's shape, a reference or an asset outside the reference repository,
 * an asset URL that isn't the tag's, a bundle that a choice set reaches with
 * no asset in a release, an entry naming a bundle or reason that isn't there.
 *
 * @param {Manifest} manifest
 * @returns {string[]}
 */
function validate(manifest) {
  /** @type {string[]} */
  const problems = [];
  if (manifest?.schema !== SCHEMA) {
    return [`manifest schema ${manifest?.schema}, this code reads ${SCHEMA}`];
  }
  const { reference, release, reasons, families, bundles } = manifest;
  if (typeof manifest.name !== "string" || !NAME.test(manifest.name)) {
    problems.push(`the manifest name ${JSON.stringify(manifest.name)}`);
  }
  if (reference?.repository !== REPOSITORY_URL) {
    problems.push(
      `the reference is ${reference?.repository}, not ${REPOSITORY_URL}`
    );
  }
  if (!COMMIT.test(String(reference?.commit))) {
    problems.push(`the reference commit ${reference?.commit}`);
  }
  if (release !== null) {
    const tag = release?.tag;
    if (!validTag(tag)) problems.push(`the release tag ${tag}`);
    if (reference?.tag !== tag) {
      problems.push(`the release is ${tag}, the reference ${reference?.tag}`);
    }
    const a = release?.attestation;
    if (a?.repository !== REPOSITORY) {
      problems.push(`the attestation repository ${a?.repository}`);
    }
    if (!WORKFLOW.test(String(a?.signerWorkflow))) {
      problems.push(`the attestation signer workflow ${a?.signerWorkflow}`);
    }
    if (a?.sourceRef !== `refs/tags/${tag}`) {
      problems.push(`the attestation source ref ${a?.sourceRef}`);
    }
    if (a?.sourceDigest !== reference?.commit) {
      problems.push(
        `the attestation source digest ${a?.sourceDigest}, the reference commit ${reference?.commit}`
      );
    }
    if (a?.predicateType !== PREDICATE_TYPE) {
      problems.push(`the attestation predicate ${a?.predicateType}`);
    }
    if (a?.certOidcIssuer !== OIDC_ISSUER) {
      problems.push(`the attestation OIDC issuer ${a?.certOidcIssuer}`);
    }
  }
  if (!Array.isArray(reasons) || !reasons.every((r) => typeof r === "string")) {
    problems.push("the reasons are not a list of text");
    return problems;
  }
  if (!families || typeof families !== "object") {
    return [...problems, "no families"];
  }
  if (!bundles || typeof bundles !== "object") {
    return [...problems, "no bundles"];
  }
  for (const [name, bundle] of Object.entries(bundles)) {
    const where = `bundle ${name}`;
    if (!NAME.test(name)) problems.push(`${where}: not a bundle name`);
    if (!families[bundle?.family]?.targets?.[bundle?.target]) {
      problems.push(`${where}: no target ${bundle?.family}/${bundle?.target}`);
    }
    if (typeof bundle?.status !== "string") {
      problems.push(`${where}: no support status`);
    }
    if (
      !SHA256.test(String(bundle?.zip?.sha256)) ||
      !Number.isSafeInteger(bundle?.zip?.size) ||
      bundle.zip.size <= 0
    ) {
      problems.push(`${where}: the zip sha256 or size`);
    }
    const asset = bundle?.asset;
    if (release === null) {
      if (asset !== null) problems.push(`${where}: an asset without a release`);
    } else if (
      asset?.name !== `${name}.zip` ||
      asset?.url !== assetUrl(release?.tag, `${name}.zip`)
    ) {
      problems.push(
        `${where}: the asset ${asset?.url} is not ${assetUrl(release?.tag, `${name}.zip`)}`
      );
    }
  }
  /** @param {string} where @param {any} entry */
  const refused = (where, entry) => {
    if (
      !Array.isArray(entry.refused) ||
      entry.refused.length === 0 ||
      !entry.refused.every(
        (/** @type {unknown} */ i) =>
          Number.isInteger(i) && typeof reasons[Number(i)] === "string"
      )
    ) {
      problems.push(`${where}: refused with no reason of the manifest`);
    }
  };
  for (const [id, family] of Object.entries(families)) {
    for (const [key, entry] of Object.entries(
      family?.selector?.entries ?? {}
    )) {
      const where = `${id} selector ${key}`;
      if (entry?.target !== undefined) {
        if (!family.targets?.[entry.target]) {
          problems.push(`${where}: no target ${entry.target}`);
        }
      } else refused(where, entry ?? {});
    }
    for (const [targetId, target] of Object.entries(family?.targets ?? {})) {
      for (const [key, entry] of Object.entries(target?.entries ?? {})) {
        const where = `${id}/${targetId} ${key}`;
        if (entry?.bundle === undefined) {
          refused(where, entry ?? {});
          continue;
        }
        const bundle = bundles[entry.bundle];
        if (!bundle) problems.push(`${where}: no bundle ${entry.bundle}`);
        else if (bundle.family !== id || bundle.target !== targetId) {
          problems.push(`${where}: ${entry.bundle} is of another target`);
        }
      }
    }
  }
  return problems;
}

/**
 * The lookup key of a choice set: its values on the axes, as compact JSON. A
 * missing answer is `null`.
 *
 * @param {string[]} axes
 * @param {Record<string, unknown>} choices
 */
function choiceKey(axes, choices) {
  return JSON.stringify(
    axes.map((axis) => (axis in choices ? choices[axis] : null))
  );
}

/**
 * The bundle of a choice set, or the reasons it's refused. Answers the family
 * doesn't read are ignored; a wrong type or an unknown value is refused.
 *
 * @param {Manifest} manifest
 * @param {string} familyId
 * @param {Record<string, unknown>} choices
 * @returns {Lookup}
 */
function lookup(manifest, familyId, choices) {
  const family = manifest.families[familyId];
  if (!family) return { refused: [`unknown family ${familyId}`] };
  for (const [axis, spec] of Object.entries(family.choices)) {
    if (
      axis in choices &&
      !spec.values.some(
        (/** @type {unknown} */ v) =>
          JSON.stringify(v) === JSON.stringify(choices[axis])
      )
    ) {
      return {
        refused: [
          `${axis} = ${JSON.stringify(choices[axis])} is not one of ${JSON.stringify(spec.values)}`,
        ],
      };
    }
  }
  const selector = family.selector;
  let hit = selector.entries[choiceKey(selector.axes, choices)];
  if (!hit) {
    return { refused: [`missing choice: one of ${selector.axes.join(", ")}`] };
  }
  if (hit.refused) {
    return {
      refused: hit.refused.map(
        (/** @type {number} */ i) => manifest.reasons[i]
      ),
    };
  }
  const target = family.targets[hit.target];
  const missing = target.axes.filter(
    (/** @type {string} */ axis) => !(axis in choices)
  );
  if (missing.length) {
    return { refused: [`missing choices: ${missing.join(", ")}`] };
  }
  hit = target.entries[choiceKey(target.axes, choices)];
  if (!hit) return { refused: ["no entry for these choices"] };
  if (hit.refused) {
    return {
      refused: hit.refused.map(
        (/** @type {number} */ i) => manifest.reasons[i]
      ),
    };
  }
  return { bundle: hit.bundle };
}

module.exports = {
  SCHEMA,
  REPOSITORY,
  REPOSITORY_URL,
  MANIFEST_ASSET,
  PREDICATE_TYPE,
  OIDC_ISSUER,
  sha256Hex,
  loadManifest,
  assetUrl,
  releaseUrl,
  validTag,
  validate,
  choiceKey,
  lookup,
};
