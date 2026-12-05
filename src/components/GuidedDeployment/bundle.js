// @ts-check
/**
 * Downloadable bundles of Find your architecture: look a choice set up in the
 * manifest of a reference snapshot, fetch the files it names by sha256, check
 * each one, write the zip, and check the zip against the sha256 the manifest
 * records.
 *
 * The snapshot is built by camunda/camunda-deployment-references
 * (`scripts/reference-snapshot`): every choice set of every bundle family is
 * resolved there, by the family's own generator. This file holds no
 * resolution rule. It computes the lookup key and writes the zip, byte for
 * byte as the reference implementation (`bundle.mjs`) and Python's `zipfile`
 * do. It runs in the browser and in Node (Web Crypto, no dependency).
 */

const SCHEMA = "camunda-reference-snapshot/v1";

/**
 * @typedef {[string, string, string]} FileEntry Path, octal mode, sha256.
 * @typedef {{ bundle: string } | { refused: string[] }} Lookup
 * @typedef {{ name: string, zip: Uint8Array, sha256: string, status: string }} Bundle
 * @typedef {{ path: string, mode: number, data: Uint8Array }} ZipFile
 * @typedef {object} Manifest
 * @property {string} schema
 * @property {string} name
 * @property {Record<string, any>} reference
 * @property {string[]} reasons
 * @property {Record<string, any>} families
 * @property {Record<string, { family: string, target: string, choices: Record<string, unknown>, status: string, zip: { sha256: string, size: number }, files: FileEntry[], sets: string[] }>} bundles
 * @property {Record<string, FileEntry[]>} sets
 */

const encoder = new TextEncoder();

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
 * Parses manifest.json after checking its bytes against the pinned sha256.
 *
 * @param {Uint8Array} bytes
 * @param {string} expectedSha256
 * @returns {Promise<Manifest>}
 */
async function loadManifest(bytes, expectedSha256) {
  const actual = await sha256Hex(bytes);
  if (actual !== expectedSha256) {
    throw new Error(`manifest.json is ${actual}, expected ${expectedSha256}`);
  }
  const manifest = JSON.parse(new TextDecoder().decode(bytes));
  if (manifest.schema !== SCHEMA) {
    throw new Error(
      `manifest schema ${manifest.schema}, this code reads ${SCHEMA}`
    );
  }
  return manifest;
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

/**
 * Every file of a bundle: its generated files and its shared reference sets.
 *
 * @param {Manifest} manifest
 * @param {string} name
 * @returns {FileEntry[]}
 */
function bundleFiles(manifest, name) {
  const entry = manifest.bundles[name];
  return [...entry.files, ...entry.sets.flatMap((id) => manifest.sets[id])];
}

/**
 * The zip of a choice set. `fetchBlob(sha256)` returns the bytes of
 * `blobs/<sha256>`. Resolves to the bundle or to the reasons it's refused;
 * throws when a file or the zip doesn't match its sha256, which is a broken
 * deployment, never a choice problem.
 *
 * @param {Record<string, unknown>} choices
 * @param {Manifest} manifest
 * @param {{ family: string, fetchBlob: (sha256: string) => Promise<Uint8Array> }} options
 * @returns {Promise<Bundle | { refused: string[] }>}
 */
async function bundle(choices, manifest, { family, fetchBlob }) {
  const found = lookup(manifest, family, choices);
  if ("refused" in found) return found;
  const entry = manifest.bundles[found.bundle];
  const files = await Promise.all(
    bundleFiles(manifest, found.bundle).map(async ([path, mode, digest]) => {
      const data = await fetchBlob(digest);
      if ((await sha256Hex(data)) !== digest) {
        throw new Error(`${found.bundle}: ${path} does not match its sha256`);
      }
      return { path, mode: parseInt(mode, 8), data };
    })
  );
  const archive = zip(found.bundle, files);
  const digest = await sha256Hex(archive);
  if (digest !== entry.zip.sha256 || archive.length !== entry.zip.size) {
    throw new Error(
      `${found.bundle}: the zip is ${digest}, the manifest says ${entry.zip.sha256}`
    );
  }
  return {
    name: found.bundle,
    zip: archive,
    sha256: digest,
    status: entry.status,
  };
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

/** @param {Uint8Array} bytes */
function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * A store-only zip, the bytes Python's zipfile writes for the same entries:
 * `name/path` sorted by path (code unit order), dated 1980-01-01 00:00, made
 * by Unix (version 3.20), the mode in the external attributes, no extra field,
 * no comment.
 *
 * @param {string} name
 * @param {ZipFile[]} files
 */
function zip(name, files) {
  const sorted = [...files].sort((a, b) =>
    a.path < b.path ? -1 : a.path > b.path ? 1 : 0
  );
  const DOS_TIME = 0;
  const DOS_DATE = (0 << 9) | (1 << 5) | 1;
  /** @type {Uint8Array[]} */
  const chunks = [];
  /** @type {Uint8Array[]} */
  const central = [];
  let offset = 0;
  for (const file of sorted) {
    const entryName = encoder.encode(`${name}/${file.path}`);
    const utf8 = entryName.some((b) => b > 0x7f) ? 0x800 : 0;
    const crc = crc32(file.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, utf8, true);
    local.setUint16(8, 0, true);
    local.setUint16(10, DOS_TIME, true);
    local.setUint16(12, DOS_DATE, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, file.data.length, true);
    local.setUint32(22, file.data.length, true);
    local.setUint16(26, entryName.length, true);
    local.setUint16(28, 0, true);
    chunks.push(new Uint8Array(local.buffer), entryName, file.data);
    const header = new DataView(new ArrayBuffer(46));
    header.setUint32(0, 0x02014b50, true);
    header.setUint16(4, (3 << 8) | 20, true);
    header.setUint16(6, 20, true);
    header.setUint16(8, utf8, true);
    header.setUint16(10, 0, true);
    header.setUint16(12, DOS_TIME, true);
    header.setUint16(14, DOS_DATE, true);
    header.setUint32(16, crc, true);
    header.setUint32(20, file.data.length, true);
    header.setUint32(24, file.data.length, true);
    header.setUint16(28, entryName.length, true);
    header.setUint16(30, 0, true);
    header.setUint16(32, 0, true);
    header.setUint16(34, 0, true);
    header.setUint16(36, 0, true);
    header.setUint32(38, ((0o100000 | file.mode) << 16) >>> 0, true);
    header.setUint32(42, offset, true);
    central.push(new Uint8Array(header.buffer), entryName);
    offset += 30 + entryName.length + file.data.length;
  }
  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, sorted.length, true);
  end.setUint16(10, sorted.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);
  const parts = [...chunks, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/**
 * The entries of a store-only zip, such as a snapshot or a bundle. Refuses a
 * compressed or encrypted entry: the snapshot contract writes neither.
 *
 * @param {Uint8Array} archive
 * @returns {{ name: string, mode: number, data: Uint8Array }[]}
 */
function unzip(archive) {
  const view = new DataView(
    archive.buffer,
    archive.byteOffset,
    archive.byteLength
  );
  let end = archive.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("not a zip: no end of central directory");
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  const entries = [];
  for (let i = 0; i < count; i++) {
    if (view.getUint32(at, true) !== 0x02014b50) {
      throw new Error("zip: bad central directory");
    }
    const flags = view.getUint16(at + 8, true);
    const method = view.getUint16(at + 10, true);
    const size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const extraLength = view.getUint16(at + 30, true);
    const commentLength = view.getUint16(at + 32, true);
    const mode = (view.getUint32(at + 38, true) >>> 16) & 0o777;
    const local = view.getUint32(at + 42, true);
    const name = decoder.decode(
      archive.subarray(at + 46, at + 46 + nameLength)
    );
    if (method !== 0 || flags & 1) {
      throw new Error(`zip: ${name} is compressed or encrypted`);
    }
    if (view.getUint32(local, true) !== 0x04034b50) {
      throw new Error(`zip: ${name} has no local header`);
    }
    const start =
      local +
      30 +
      view.getUint16(local + 26, true) +
      view.getUint16(local + 28, true);
    entries.push({ name, mode, data: archive.subarray(start, start + size) });
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

module.exports = {
  SCHEMA,
  sha256Hex,
  loadManifest,
  choiceKey,
  lookup,
  bundleFiles,
  bundle,
  crc32,
  zip,
  unzip,
};
