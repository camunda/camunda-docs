// Shared helpers for the prior-knowledge definitions and the pages that target them.
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");
const matter = require("gray-matter");

const ROOT = path.resolve(__dirname, "..");
const TOPICS_FILE = path.join(__dirname, "prior-knowledge.yaml");
const DOCS_DIR = path.join(ROOT, "docs");
const FRONTMATTER_KEY = "prior-knowledge";

function loadTopics() {
  const data = yaml.load(fs.readFileSync(TOPICS_FILE, "utf8"));
  return data && Array.isArray(data.topics) ? data.topics : [];
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.mdx?$/.test(entry.name)) out.push(full);
  }
  return out;
}

// Returns [{ file, topics, title, content }] for every doc in docs/ that
// declares prior-knowledge. Versioned docs are intentionally not scanned.
function findTaggedDocs() {
  const docs = [];
  for (const file of walk(DOCS_DIR)) {
    const raw = fs.readFileSync(file, "utf8");
    if (!raw.includes(FRONTMATTER_KEY)) continue;
    const parsed = matter(raw);
    if (parsed.data[FRONTMATTER_KEY] === undefined) continue;
    docs.push({
      file: path.relative(ROOT, file),
      topics: parsed.data[FRONTMATTER_KEY],
      title: parsed.data.title || path.basename(file),
      content: parsed.content,
    });
  }
  return docs;
}

module.exports = {
  ROOT,
  FRONTMATTER_KEY,
  loadTopics,
  findTaggedDocs,
};
