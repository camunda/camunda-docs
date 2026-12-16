#!/usr/bin/env node
// Validates personas.yaml and every `target-personas` list in docs/.
// Usage: node personas/validate.js   (exit code 1 on any error)
const { loadPersonas, findTaggedDocs, FRONTMATTER_KEY } = require("./lib");

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const STRING_FIELDS = ["id", "name", "summary"];
const LIST_FIELDS = ["knows", "does_not_know"];

const errors = [];
const personas = loadPersonas();
if (personas.length === 0) errors.push("personas.yaml: no personas found");

const ids = new Set();
for (const p of personas) {
  const label = `persona "${p.id ?? "?"}"`;
  for (const f of STRING_FIELDS) {
    if (typeof p[f] !== "string" || !p[f].trim())
      errors.push(`${label}: missing or empty "${f}"`);
  }
  for (const f of LIST_FIELDS) {
    if (!Array.isArray(p[f]) || p[f].length === 0)
      errors.push(`${label}: "${f}" must be a non-empty list`);
  }
  if (p.id && !ID_PATTERN.test(p.id))
    errors.push(`${label}: id must be kebab-case`);
  if (ids.has(p.id)) errors.push(`${label}: duplicate id`);
  ids.add(p.id);
}
for (const p of personas) {
  for (const r of p.related ?? []) {
    if (!ids.has(r))
      errors.push(`persona "${p.id}": related persona "${r}" does not exist`);
  }
}

const docs = findTaggedDocs();
for (const doc of docs) {
  if (!Array.isArray(doc.personas) || doc.personas.length === 0) {
    errors.push(`${doc.file}: ${FRONTMATTER_KEY} must be a non-empty list`);
    continue;
  }
  const seen = new Set();
  for (const id of doc.personas) {
    if (!ids.has(id)) errors.push(`${doc.file}: unknown persona "${id}"`);
    if (seen.has(id)) errors.push(`${doc.file}: duplicate persona "${id}"`);
    seen.add(id);
  }
}

if (errors.length) {
  console.error(errors.map((e) => `error: ${e}`).join("\n"));
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log(
  `OK: ${personas.length} personas, ${docs.length} docs with ${FRONTMATTER_KEY}.`
);
