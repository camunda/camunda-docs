#!/usr/bin/env node
// Generates the "Who this page is for" section from each page's
// `target-personas` frontmatter and keeps it in sync.
//
// Usage:
//   node personas/sections.js          write/refresh the section in every tagged doc
//   node personas/sections.js --check  exit 1 if any section is missing or stale
const fs = require("fs");
const path = require("path");
const { ROOT, loadPersonas, findTaggedDocs } = require("./lib");

const START =
  "<!-- personas:start (generated from target-personas; run npm run personas:sync) -->";
const END = "<!-- personas:end -->";

function renderSection(personaIds, catalog) {
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const personas = personaIds.map((id) => byId.get(id)).filter(Boolean);
  const summaries = personas
    .map((p) => `- **${p.name}**\n  ${p.summary}`)
    .join("\n");
  return [
    START,
    "",
    '<div className="personas-box">',
    "",
    ":::info Who this page is for",
    "This page is written for readers with working experience in:",
    "",
    summaries,
    "",
    ":::",
    "",
    "</div>",
    "",
    END,
  ].join("\n");
}

// Finds where the section belongs: right before the first level-2 heading
// outside a code fence, so it closes out the intro. If the page has no
// level-2 heading, it goes at the end.
function insertionIndex(lines) {
  let i = 0;
  if (lines[0] === "---") i = lines.indexOf("---", 1) + 1;
  let fence = null;
  for (; i < lines.length; i++) {
    const m = lines[i].match(/^\s*(```+|~~~+)/);
    if (m) {
      if (!fence) fence = m[1][0];
      else if (m[1][0] === fence) fence = null;
      continue;
    }
    if (!fence && /^##\s/.test(lines[i])) return i;
  }
  return lines.length;
}

function stripSection(raw) {
  return raw.replace(
    /\n*<!-- personas:start[\s\S]*?<!-- personas:end -->\n*/,
    "\n\n"
  );
}

function applySection(raw, section) {
  const lines = stripSection(raw).split("\n");
  let at = insertionIndex(lines);
  if (at === lines.length) {
    while (lines.length && lines[lines.length - 1].trim() === "") lines.pop();
    at = lines.length;
    lines.splice(at, 0, "", section, "");
    return lines.join("\n");
  }
  while (at > 0 && lines[at - 1].trim() === "") lines.splice(--at, 1);
  lines.splice(at, 0, "", section, "");
  return lines.join("\n");
}

function main() {
  const check = process.argv.includes("--check");
  const catalog = loadPersonas();
  let stale = 0;
  for (const doc of findTaggedDocs()) {
    const file = path.join(ROOT, doc.file);
    const raw = fs.readFileSync(file, "utf8");
    const next = applySection(raw, renderSection(doc.personas, catalog));
    if (next === raw) continue;
    stale++;
    if (check)
      console.error(
        `error: ${doc.file}: persona section missing or out of date`
      );
    else fs.writeFileSync(file, next);
  }
  if (check && stale) {
    console.error(`\n${stale} doc(s) need: npm run personas:sync`);
    process.exit(1);
  }
  console.log(
    check ? "Persona sections are up to date." : `Updated ${stale} doc(s).`
  );
}

if (require.main === module) main();
module.exports = { renderSection, applySection };
