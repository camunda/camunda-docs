const fs = require("fs");
const os = require("os");
const path = require("path");

const {
  siteInfoPath,
  fixVersionedInfoPath,
} = require("../fix-versioned-info-path");

const VERSIONED =
  "versioned_docs/version-8.10/apis-tools/hub-api-sm/specifications/hub-api";

function page(infoPath) {
  return `---
id: get-project
title: "Get a project"
info_path: ${infoPath}
custom_edit_url: null
---

Returns a project.
`;
}

describe("siteInfoPath", () => {
  test("uses /docs/ for the current version", () => {
    expect(siteInfoPath(VERSIONED, "8.10")).toBe(
      "docs/apis-tools/hub-api-sm/specifications/hub-api"
    );
  });

  test("uses /docs/<version>/ for an older version", () => {
    expect(siteInfoPath(VERSIONED, "8.11")).toBe(
      "docs/8.10/apis-tools/hub-api-sm/specifications/hub-api"
    );
  });

  test("keeps the info path of the next version", () => {
    const next = "docs/apis-tools/hub-api-sm/specifications/hub-api";

    expect(siteInfoPath(next, "8.10")).toBe(next);
  });
});

describe("fixVersionedInfoPath", () => {
  let outputDir;

  beforeEach(() => {
    outputDir = fs.mkdtempSync(path.join(os.tmpdir(), "fix-info-path-"));
  });

  afterEach(() => {
    fs.rmSync(outputDir, { recursive: true, force: true });
  });

  test("corrects the info path of the pages in the folder", () => {
    fs.writeFileSync(path.join(outputDir, "a.api.mdx"), page(VERSIONED));
    fs.writeFileSync(path.join(outputDir, "b.api.mdx"), page(VERSIONED));

    expect(fixVersionedInfoPath(outputDir, "8.10")).toBe(2);
    expect(fs.readFileSync(path.join(outputDir, "a.api.mdx"), "utf8")).toBe(
      page("docs/apis-tools/hub-api-sm/specifications/hub-api")
    );
  });

  test("doesn't change a page that is already correct", () => {
    const correct = page("docs/apis-tools/hub-api-sm/specifications/hub-api");
    fs.writeFileSync(path.join(outputDir, "a.api.mdx"), correct);

    expect(fixVersionedInfoPath(outputDir, "8.10")).toBe(0);
    expect(fs.readFileSync(path.join(outputDir, "a.api.mdx"), "utf8")).toBe(
      correct
    );
  });

  test("skips pages without an info path, and other files", () => {
    const info = `---\nid: hub-api\ntitle: "Hub API"\n---\n\nThe Hub API.\n`;
    fs.writeFileSync(path.join(outputDir, "hub-api.info.mdx"), info);
    fs.writeFileSync(path.join(outputDir, "sidebar.ts"), page(VERSIONED));

    expect(fixVersionedInfoPath(outputDir, "8.10")).toBe(0);
    expect(fs.readFileSync(path.join(outputDir, "sidebar.ts"), "utf8")).toBe(
      page(VERSIONED)
    );
  });
});
