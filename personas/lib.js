// Shared helpers for the persona definitions and the pages that target them.
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");
const matter = require("gray-matter");

const ROOT = path.resolve(__dirname, "..");
const PERSONAS_FILE = path.join(__dirname, "personas.yaml");
const DOCS_DIR = path.join(ROOT, "docs");
const FRONTMATTER_KEY = "target-personas";

function loadPersonas() {
  const data = yaml.load(fs.readFileSync(PERSONAS_FILE, "utf8"));
  return data && Array.isArray(data.personas) ? data.personas : [];
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.mdx?$/.test(entry.name)) out.push(full);
  }
  return out;
}

// Returns [{ file, personas, title, content }] for every doc in docs/ that
// declares target-personas. Versioned docs are intentionally not scanned.
function findTaggedDocs() {
  const docs = [];
  for (const file of walk(DOCS_DIR)) {
    const raw = fs.readFileSync(file, "utf8");
    if (!raw.includes(FRONTMATTER_KEY)) continue;
    const parsed = matter(raw);
    if (parsed.data[FRONTMATTER_KEY] === undefined) continue;
    docs.push({
      file: path.relative(ROOT, file),
      personas: parsed.data[FRONTMATTER_KEY],
      title: parsed.data.title || path.basename(file),
      content: parsed.content,
    });
  }
  return docs;
}

module.exports = {
  ROOT,
  FRONTMATTER_KEY,
  loadPersonas,
  findTaggedDocs,
};
