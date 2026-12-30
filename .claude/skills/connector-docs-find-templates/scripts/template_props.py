#!/usr/bin/env python3
"""Read connector element templates and compare them with a docs page.

Subcommands:
  props   <connector>            visible properties per docs version
  compare <connector> <doc.md>   diff a docs page against the templates, per docs version

<connector> is a directory below <connectors-repo>/connectors, for example `email` or `aws/aws-textract`.
Use --filter to limit to templates whose file name contains a string (for example `outbound`).
"""
import argparse, glob, json, os, re, sys

DEFAULT_REPO = os.path.expanduser("~/Documents/connectors")
DOCS_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))


def min_version(tpl):
    m = re.search(r"(\d+)\.(\d+)", (tpl.get("engines") or {}).get("camunda", ""))
    return (int(m.group(1)), int(m.group(2))) if m else (8, 0)


def docs_versions():
    with open(os.path.join(DOCS_ROOT, "versions.json")) as f:
        released = json.load(f)
    newest = max(released, key=lambda v: tuple(map(int, v.split("."))))
    nxt = "8.%d" % (int(newest.split(".")[1]) + 1)
    return sorted(released, key=lambda v: tuple(map(int, v.split(".")))) + [nxt]


def resolve_connector(repo, connector):
    """Accept a path below connectors/ (`aws/aws-s3`) or a loose name (`AWS S3`, `aws-s3`, `s3`)."""
    root = os.path.join(repo, "connectors")
    if os.path.isdir(os.path.join(root, connector, "element-templates")):
        return connector
    want = re.sub(r"[^a-z0-9]", "", connector.lower())
    hits = []
    for tdir in glob.glob(os.path.join(root, "**", "element-templates"), recursive=True):
        rel = os.path.relpath(os.path.dirname(tdir), root)
        if want and want in re.sub(r"[^a-z0-9]", "", rel.lower()):
            hits.append(rel)
    exact = [h for h in hits if re.sub(r"[^a-z0-9]", "", os.path.basename(h).lower()) == want]
    hits = exact or hits
    if len(hits) == 1:
        return hits[0]
    sys.exit("connector %r not found or ambiguous; use the directory below connectors/. Candidates: %s"
             % (connector, ", ".join(sorted(hits)) or "none"))


def load_templates(repo, connector, name_filter):
    base = os.path.join(repo, "connectors", connector, "element-templates")
    files = glob.glob(os.path.join(base, "*.json")) + glob.glob(os.path.join(base, "versioned", "*.json"))
    out = []
    for f in sorted(files):
        if name_filter and name_filter not in os.path.basename(f):
            continue
        with open(f) as fh:
            t = json.load(fh)
        t["_file"] = os.path.relpath(f, repo)
        out.append(t)
    return out


def pick(templates, version):
    """Per template id, the highest template version available for a docs version (engines.camunda is the minimum Camunda version)."""
    v = tuple(map(int, version.split(".")))
    best = {}
    for t in templates:
        if min_version(t) <= v and (t["id"] not in best or t.get("version", 0) > best[t["id"]].get("version", 0)):
            best[t["id"]] = t
    return list(best.values())


def visible_props(t):
    groups = {g["id"]: g.get("label", g["id"]) for g in t.get("groups", [])}
    res = []
    for p in t.get("properties", []):
        if p.get("type") == "Hidden" or not p.get("label"):
            continue
        res.append({
            "label": p["label"], "type": p.get("type"), "group": groups.get(p.get("group"), p.get("group")),
            "id": p.get("id"), "optional": bool(p.get("optional")),
            "condition": p.get("condition"), "has_tooltip": bool(p.get("tooltip")),
            "has_description": bool(p.get("description")),
            "choices": [c.get("name") for c in p.get("choices", [])] or None,
        })
    return res


def norm(s):
    s = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", s)
    return re.sub(r"[`*_]", "", s).strip().lower()


def doc_labels(path):
    labels, in_table = set(), False
    for line in open(path, encoding="utf-8"):
        if re.match(r"\s*\|\s*(property|field|name|parameter)\s*\|", line, re.I):
            in_table = True
            continue
        if in_table and re.match(r"\s*\|[\s:|-]+\|\s*$", line):
            continue
        if in_table and line.strip().startswith("|"):
            cell = line.strip().strip("|").split("|")[0]
            if cell.strip():
                labels.add(norm(cell))
        else:
            in_table = False
    return labels


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["props", "compare"])
    ap.add_argument("connector")
    ap.add_argument("doc", nargs="?")
    ap.add_argument("--repo", default=DEFAULT_REPO)
    ap.add_argument("--filter", default="")
    ap.add_argument("--versions", help="comma-separated docs versions, default: versions.json plus next")
    a = ap.parse_args()
    nxt = docs_versions()[-1]
    versions = [nxt if v == "next" else v for v in a.versions.split(",")] if a.versions else docs_versions()
    a.connector = resolve_connector(a.repo, a.connector)
    templates = load_templates(a.repo, a.connector, a.filter)
    if not templates:
        sys.exit("no templates found for %s (filter %r)" % (a.connector, a.filter))
    result = {}
    docs = doc_labels(a.doc) if a.cmd == "compare" else None
    for v in versions:
        for t in pick(templates, v):
            props = visible_props(t)
            tv = t.get("version", 0)
            entry = {"template_version": tv, "file": t["_file"], "properties": props}
            if docs is not None:
                tl = {norm(p["label"]) for p in props}
                entry = {"template_version": tv, "file": t["_file"],
                         "missing_in_docs": sorted(tl - docs), "not_in_template": sorted(docs - tl)}
            result.setdefault(v, {})[t["id"]] = entry
    json.dump(result, sys.stdout, indent=2)
    print()


if __name__ == "__main__":
    main()
