// @ts-check
/**
 * The reference snapshot that the downloads of Find your architecture are
 * built from, in the docs build. The pin (`snapshot.pin.json`) names one
 * snapshot of camunda/camunda-deployment-references by the sha256 of its zip
 * and of its manifest. Nothing reaches the site that doesn't verify against
 * it: a snapshot that doesn't match stops the build, and a build without a
 * snapshot serves no download (the page says so).
 *
 * Usage:
 *   node src/components/GuidedDeployment/snapshot.js fetch [--from <zip>] [--require]
 *     Verifies the pinned snapshot and unpacks its manifest and blobs into
 *     static/guided-deployment/snapshot/<name>/. The zip comes from --from,
 *     from REFERENCE_SNAPSHOT_ZIP, or from the URL of the pin, in that order.
 *     Without any of them it writes nothing, unless --require is given.
 *   node src/components/GuidedDeployment/snapshot.js pin --from <zip or directory> [--url <url>]
 *     Verifies a snapshot and writes the pin for it. Run it to move the docs
 *     to a newer snapshot, then review the diff of the pin.
 *   node src/components/GuidedDeployment/snapshot.js verify
 *     Verifies the unpacked snapshot against the pin.
 */

const fs = require("fs");
const path = require("path");
const {
  sha256Hex,
  loadManifest,
  bundleFiles,
  zip,
  unzip,
} = require("./bundle");
const { compatibility, pinOf, blobPath, SNAPSHOT_PATH } = require("./download");

const ROOT = path.join(__dirname, "../../..");
const PIN_FILE = path.join(__dirname, "snapshot.pin.json");
const STATIC_DIR = path.join(ROOT, "static", SNAPSHOT_PATH);

/**
 * @typedef {import("./download").Pin} Pin
 * @typedef {import("./bundle").Manifest} Manifest
 */

/** @returns {Pin} */
function readPin(file = PIN_FILE) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** @param {unknown} value */
function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/**
 * The manifest and blobs of a snapshot zip, after checking the zip's
 * layout: `<name>/manifest.json`, `<name>/snapshot.json`, and
 * `<name>/blobs/<sha256>`, nothing else.
 *
 * @param {Uint8Array} archive
 */
function readSnapshotZip(archive) {
  const entries = unzip(archive);
  const name = entries[0]?.name.split("/")[0];
  if (!name) throw new Error("the snapshot zip is empty");
  /** @type {Map<string, Uint8Array>} */
  const blobs = new Map();
  /** @type {Uint8Array | undefined} */
  let manifestBytes;
  for (const entry of entries) {
    const [top, ...rest] = entry.name.split("/");
    const inner = rest.join("/");
    if (top !== name) throw new Error(`unexpected entry ${entry.name}`);
    if (inner === "manifest.json") manifestBytes = entry.data;
    else if (/^blobs\/[0-9a-f]{64}$/.test(inner)) {
      blobs.set(inner.slice("blobs/".length), entry.data);
    } else if (inner !== "snapshot.json") {
      throw new Error(`unexpected entry ${entry.name}`);
    }
  }
  if (!manifestBytes) throw new Error(`${name}: no manifest.json`);
  return { name, manifestBytes, blobs };
}

/**
 * Every problem of a snapshot: a blob that doesn't hash to its name, a blob
 * the manifest names that is missing, a bundle whose zip doesn't rebuild to
 * the sha256 and size of the manifest, and every incompatibility with the
 * pin and this graph.
 *
 * @param {Manifest} manifest
 * @param {(sha256: string) => Uint8Array | undefined} getBlob
 * @param {Pin} pin
 */
async function problemsOf(manifest, getBlob, pin) {
  const problems = compatibility(manifest, pin);
  /** @type {Set<string>} */
  const checked = new Set();
  const blob = async (/** @type {string} */ digest) => {
    const data = getBlob(digest);
    if (!data) throw new Error(`blob ${digest} is missing`);
    if (!checked.has(digest)) {
      if ((await sha256Hex(data)) !== digest) {
        throw new Error(`blob ${digest} does not match its sha256`);
      }
      checked.add(digest);
    }
    return data;
  };
  for (const family of Object.values(manifest.families)) {
    try {
      await blob(family.rules.sha256);
    } catch (e) {
      problems.push(String(/** @type {Error} */ (e).message));
    }
  }
  for (const name of Object.keys(manifest.bundles).sort()) {
    try {
      const files = [];
      for (const [file, mode, digest] of bundleFiles(manifest, name)) {
        files.push({
          path: file,
          mode: parseInt(mode, 8),
          data: await blob(digest),
        });
      }
      const archive = zip(name, files);
      const expected = manifest.bundles[name].zip;
      const digest = await sha256Hex(archive);
      if (digest !== expected.sha256 || archive.length !== expected.size) {
        problems.push(
          `${name}: the zip is ${digest}, the manifest says ${expected.sha256}`
        );
      }
    } catch (e) {
      problems.push(`${name}: ${/** @type {Error} */ (e).message}`);
    }
  }
  return problems;
}

/**
 * Verifies a snapshot zip against a pin, and returns its manifest and blobs.
 * Throws with every problem found.
 *
 * @param {Uint8Array} archive
 * @param {Pin} pin
 */
async function verifyZip(archive, pin) {
  const zipSha256 = await sha256Hex(archive);
  if (zipSha256 !== pin.zip.sha256 || archive.length !== pin.zip.size) {
    throw new Error(
      `the snapshot zip is ${zipSha256} (${archive.length} bytes), the pin says ${pin.zip.sha256} (${pin.zip.size} bytes)`
    );
  }
  const { name, manifestBytes, blobs } = readSnapshotZip(archive);
  const manifest = await loadManifest(manifestBytes, pin.manifestSha256);
  const problems = await problemsOf(manifest, (d) => blobs.get(d), pin);
  const expected = json(pinOf(manifest, pin.zip, pin.manifestSha256));
  if (expected !== json(pin)) {
    problems.push(
      "the pin doesn't record what the snapshot holds: run snapshot.js pin again"
    );
  }
  if (problems.length > 0) {
    throw new Error(`${name}:\n- ${problems.join("\n- ")}`);
  }
  return { name, manifestBytes, manifest, blobs };
}

/**
 * The bytes of the snapshot zip at a path: the zip itself, or the output
 * directory of `snapshot.py build`, which holds `<name>.zip` next to the
 * reference zip.
 *
 * @param {string} from
 */
function readSource(from) {
  if (fs.statSync(from).isDirectory()) {
    const zips = fs
      .readdirSync(from)
      .filter((f) => f.endsWith(".zip") && !f.endsWith("-reference.zip"));
    if (zips.length !== 1) {
      throw new Error(
        `${from}: expected one snapshot zip, found ${zips.length}`
      );
    }
    return new Uint8Array(fs.readFileSync(path.join(from, zips[0])));
  }
  return new Uint8Array(fs.readFileSync(from));
}

/**
 * Verifies a snapshot without a pin, and writes the pin for it.
 *
 * @param {string} from
 * @param {string | null} url
 * @param {string} file
 */
async function writePin(from, url, file = PIN_FILE) {
  const archive = readSource(from);
  const { manifestBytes } = readSnapshotZip(archive);
  const manifestSha256 = await sha256Hex(manifestBytes);
  const manifest = await loadManifest(manifestBytes, manifestSha256);
  const zipInfo = {
    url,
    sha256: await sha256Hex(archive),
    size: archive.length,
  };
  const pin = pinOf(manifest, zipInfo, manifestSha256);
  await verifyZip(archive, pin);
  fs.writeFileSync(file, json(pin));
  return pin;
}

/**
 * The blobs that the manifest names: the files of every bundle and the rules
 * of every family. The blobs that only `snapshot.json` names (the reference
 * tree) stay out of the site.
 *
 * @param {Manifest} manifest
 */
function namedBlobs(manifest) {
  const named = new Set(
    Object.values(manifest.families).map((f) => f.rules.sha256)
  );
  for (const name of Object.keys(manifest.bundles)) {
    for (const [, , digest] of bundleFiles(manifest, name)) named.add(digest);
  }
  return named;
}

/**
 * Writes a verified snapshot's manifest and the blobs it names where the site
 * serves them, and removes any other snapshot from there.
 *
 * @param {{ name: string, manifestBytes: Uint8Array, manifest: Manifest, blobs: Map<string, Uint8Array> }} snapshot
 * @param {string} dir
 */
function unpack({ name, manifestBytes, manifest, blobs }, dir = STATIC_DIR) {
  fs.rmSync(dir, { recursive: true, force: true });
  const target = path.join(dir, name);
  fs.mkdirSync(path.join(target, "blobs"), { recursive: true });
  fs.writeFileSync(path.join(target, "manifest.json"), manifestBytes);
  for (const digest of namedBlobs(manifest)) {
    const data = blobs.get(digest);
    if (data) fs.writeFileSync(path.join(target, blobPath(digest)), data);
  }
  return target;
}

/**
 * Downloads a URL over HTTPS. Only the pin names it, and the bytes are
 * checked against the pin before anything is used.
 *
 * @param {string} url
 */
async function download(url) {
  if (!url.startsWith("https://")) throw new Error(`not an HTTPS URL: ${url}`);
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * The unpacked snapshot, verified against the pin, or an error. Every blob
 * must be named by the manifest, and every name must have its blob.
 *
 * @param {Pin} pin
 * @param {string} dir
 */
async function verifyUnpacked(pin, dir = STATIC_DIR) {
  const target = path.join(dir, pin.name);
  const manifestBytes = new Uint8Array(
    fs.readFileSync(path.join(target, "manifest.json"))
  );
  const manifest = await loadManifest(manifestBytes, pin.manifestSha256);
  const present = new Set(
    fs
      .readdirSync(path.join(target, "blobs"))
      .map((file) => file.replace(/\.bin$/, ""))
  );
  const named = namedBlobs(manifest);
  const problems = await problemsOf(
    manifest,
    (d) =>
      present.has(d)
        ? new Uint8Array(fs.readFileSync(path.join(target, blobPath(d))))
        : undefined,
    pin
  );
  for (const digest of present) {
    if (!named.has(digest))
      problems.push(`blob ${digest} is not named by the manifest`);
  }
  const expected = json(pinOf(manifest, pin.zip, pin.manifestSha256));
  if (expected !== json(pin)) {
    problems.push("the pin doesn't record what the snapshot holds");
  }
  if (problems.length > 0)
    throw new Error(`${pin.name}:\n- ${problems.join("\n- ")}`);
  return manifest;
}

/** @param {string} flag */
function option(flag) {
  const index = process.argv.indexOf(flag);
  return index > 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  const command = process.argv[2];
  if (command === "pin") {
    const from = option("--from");
    if (!from) throw new Error("pin needs --from <zip or directory>");
    const pin = await writePin(from, option("--url") ?? null);
    console.log(`Pinned ${pin.name}, zip sha256 ${pin.zip.sha256}`);
  } else if (command === "fetch") {
    const pin = readPin();
    const from = option("--from") ?? process.env.REFERENCE_SNAPSHOT_ZIP;
    if (!from && !pin.zip.url) {
      const message = `No source for reference snapshot ${pin.name}: set REFERENCE_SNAPSHOT_ZIP or pass --from. This build offers no bundle download.`;
      if (process.argv.includes("--require")) throw new Error(message);
      console.warn(message);
      fs.rmSync(STATIC_DIR, { recursive: true, force: true });
      return;
    }
    const archive = from
      ? readSource(from)
      : await download(/** @type {string} */ (pin.zip.url));
    const snapshot = await verifyZip(archive, pin);
    const target = unpack(snapshot);
    await verifyUnpacked(pin);
    console.log(
      `Verified ${pin.name}: ${Object.keys(snapshot.manifest.bundles).length} bundles, ${namedBlobs(snapshot.manifest).size} files, in ${path.relative(ROOT, target)}`
    );
  } else if (command === "verify") {
    const pin = readPin();
    const manifest = await verifyUnpacked(pin);
    console.log(
      `${pin.name}: ${Object.keys(manifest.bundles).length} bundles verified`
    );
  } else {
    throw new Error(
      "usage: snapshot.js fetch|pin|verify (see the header of snapshot.js)"
    );
  }
}

module.exports = {
  PIN_FILE,
  STATIC_DIR,
  readPin,
  readSnapshotZip,
  problemsOf,
  verifyZip,
  verifyUnpacked,
  writePin,
  namedBlobs,
  unpack,
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
