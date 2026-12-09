// @ts-check
/**
 * The docs manifest of the reference release that the downloads of Find your
 * architecture link to, in the docs build. The pin (`release.pin.json`) names
 * one release of camunda/camunda-deployment-references by its tag and the
 * sha256 of its `docs-manifest.json`. The build fetches that one file, no
 * bundle and no Terraform: the page links each choice set to its zip among
 * the release assets. A manifest that doesn't match the pin stops the build,
 * and a build without a manifest offers no download (the page says so).
 *
 * Usage:
 *   node src/components/GuidedDeployment/release.js fetch [--from <file>] [--require]
 *     Verifies the pinned manifest and writes it to
 *     static/guided-deployment/release/<name>/manifest.json. The manifest
 *     comes from --from, from REFERENCE_DOCS_MANIFEST, or from the release
 *     asset that the pin names, in that order. Without any of them (no
 *     release is pinned) it writes nothing, unless --require is given.
 *   node src/components/GuidedDeployment/release.js pin --from <file>
 *     Verifies a docs manifest and writes the pin for it. Run it to move the
 *     docs to a newer release, then review the diff of the pin.
 *   node src/components/GuidedDeployment/release.js verify
 *     Verifies the written manifest against the pin.
 */

const fs = require("fs");
const path = require("path");
const manifestLib = require("./manifest");
const { compatibility, pinOf, RELEASE_PATH } = require("./download");

const ROOT = path.join(__dirname, "../../..");
const PIN_FILE = path.join(__dirname, "release.pin.json");
const STATIC_DIR = path.join(ROOT, "static", RELEASE_PATH);
// A stalled download fails the build instead of holding the CI runner.
const DOWNLOAD_TIMEOUT_MS = 60_000;

/**
 * @typedef {import("./download").Pin} Pin
 * @typedef {import("./manifest").Manifest} Manifest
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
 * Verifies the bytes of a docs manifest against a pin, and returns the
 * manifest. Throws with every problem found.
 *
 * @param {Uint8Array} bytes
 * @param {Pin} pin
 */
async function verifyBytes(bytes, pin) {
  if (bytes.length !== pin.manifest.size) {
    throw new Error(
      `the manifest has ${bytes.length} bytes, the pin says ${pin.manifest.size}`
    );
  }
  const manifest = await manifestLib.loadManifest(bytes, pin.manifest.sha256);
  const problems = compatibility(manifest, pin);
  if (
    problems.length === 0 &&
    json(pinOf(manifest, pin.manifest)) !== json(pin)
  ) {
    problems.push(
      "the pin doesn't record what the manifest holds: run release.js pin again"
    );
  }
  if (problems.length > 0) {
    throw new Error(`${manifest.name}:\n- ${problems.join("\n- ")}`);
  }
  return manifest;
}

/**
 * Verifies a docs manifest without a pin, and writes the pin for it.
 *
 * @param {string} from
 * @param {string} file
 */
async function writePin(from, file = PIN_FILE) {
  const bytes = new Uint8Array(fs.readFileSync(from));
  const manifest = JSON.parse(new TextDecoder().decode(bytes));
  const problems = manifestLib.validate(manifest);
  if (problems.length > 0) {
    throw new Error(`${from}:\n- ${problems.join("\n- ")}`);
  }
  const pin = pinOf(manifest, {
    sha256: await manifestLib.sha256Hex(bytes),
    size: bytes.length,
  });
  await verifyBytes(bytes, pin);
  fs.writeFileSync(file, json(pin));
  return pin;
}

/**
 * Downloads the manifest asset of the pinned release over HTTPS. Only that
 * URL is fetched, and the bytes are checked against the pin before they are
 * used.
 *
 * @param {Pin} pin
 */
async function download(pin) {
  const url = pin.manifest.url;
  const expected =
    pin.release &&
    manifestLib.validTag(pin.release.tag) &&
    manifestLib.assetUrl(pin.release.tag, manifestLib.MANIFEST_ASSET);
  if (!url || url !== expected) {
    throw new Error(`not the manifest asset of the pinned release: ${url}`);
  }
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const length = Number(response.headers.get("content-length"));
  if (length && length !== pin.manifest.size) {
    throw new Error(
      `${url}: ${length} bytes announced, the pin says ${pin.manifest.size}`
    );
  }
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * Writes a verified manifest where the site serves it, and removes any other
 * manifest from there.
 *
 * @param {Pin} pin
 * @param {Uint8Array} bytes
 * @param {string} dir
 */
function write(pin, bytes, dir = STATIC_DIR) {
  fs.rmSync(dir, { recursive: true, force: true });
  const target = path.join(dir, pin.name);
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(path.join(target, "manifest.json"), bytes);
  return target;
}

/**
 * The written manifest, verified against the pin, or an error. The
 * directory holds that one file and nothing else.
 *
 * @param {Pin} pin
 * @param {string} dir
 */
async function verifyWritten(pin, dir = STATIC_DIR) {
  const present = fs.readdirSync(dir);
  if (present.length !== 1 || present[0] !== pin.name) {
    throw new Error(`${dir} holds ${present.join(", ")}, not only ${pin.name}`);
  }
  const files = fs.readdirSync(path.join(dir, pin.name));
  if (files.length !== 1 || files[0] !== "manifest.json") {
    throw new Error(
      `${pin.name} holds ${files.join(", ")}, not only manifest.json`
    );
  }
  return verifyBytes(
    new Uint8Array(fs.readFileSync(path.join(dir, pin.name, "manifest.json"))),
    pin
  );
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
    if (!from) throw new Error("pin needs --from <docs manifest>");
    const pin = await writePin(from);
    console.log(
      `Pinned ${pin.name}, ${pin.release ? `release ${pin.release.tag}` : "no release"}, manifest sha256 ${pin.manifest.sha256}`
    );
  } else if (command === "fetch") {
    const pin = readPin();
    const from = option("--from") ?? process.env.REFERENCE_DOCS_MANIFEST;
    if (!from && !pin.manifest.url) {
      const message = `No release of ${pin.name} is pinned, and no docs manifest is given (REFERENCE_DOCS_MANIFEST or --from). This build offers no bundle download.`;
      if (process.argv.includes("--require")) throw new Error(message);
      console.warn(message);
      fs.rmSync(STATIC_DIR, { recursive: true, force: true });
      return;
    }
    const bytes = from
      ? new Uint8Array(fs.readFileSync(from))
      : await download(pin);
    const manifest = await verifyBytes(bytes, pin);
    const target = write(pin, bytes);
    await verifyWritten(pin);
    console.log(
      `Verified ${pin.name}: ${Object.keys(manifest.bundles).length} bundles, ${pin.release ? `release ${pin.release.tag}` : "no release, no download"}, in ${path.relative(ROOT, target)}`
    );
  } else if (command === "verify") {
    const pin = readPin();
    const manifest = await verifyWritten(pin);
    console.log(
      `${pin.name}: ${Object.keys(manifest.bundles).length} bundles verified`
    );
  } else {
    throw new Error(
      "usage: release.js fetch|pin|verify (see the header of release.js)"
    );
  }
}

module.exports = {
  PIN_FILE,
  STATIC_DIR,
  readPin,
  verifyBytes,
  verifyWritten,
  writePin,
  write,
  download,
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
