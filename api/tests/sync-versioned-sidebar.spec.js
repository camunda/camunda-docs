const fs = require("fs");
const os = require("os");
const path = require("path");

const {
  parseOutputDir,
  parseGeneratedSidebar,
  removeVersionPrefix,
  collectDocIds,
  findSections,
  replaceSection,
  syncVersionedSidebar,
} = require("../sync-versioned-sidebar");

const OUTPUT_DIR =
  "versioned_docs/version-8.10/apis-tools/hub-api-sm/specifications";
const PREFIX = "apis-tools/hub-api-sm/specifications/";
const SAAS_PREFIX = "apis-tools/hub-api-saas/specifications/";

// A sidebar.ts as the plugin writes it for a numbered version, after Prettier.
function generatedSidebar(operations) {
  const items = operations
    .map(
      ([id, label, method]) => `        {
          type: "doc",
          id: "version-8.10/${PREFIX}${id}",
          label: "${label}",
          className: "api-method ${method}",
        },`
    )
    .join("\n");

  return `import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebar: SidebarsConfig = {
  apisidebar: [
    {
      type: "doc",
      id: "version-8.10/${PREFIX}hub-api",
    },
    {
      type: "category",
      label: "Projects",
      items: [
${items}
      ],
    },
  ],
};

export default sidebar.apisidebar;
`;
}

function sidebarItems(operations) {
  return [
    { type: "doc", id: `${PREFIX}hub-api` },
    {
      type: "category",
      label: "Projects",
      items: operations.map(([id, label, method]) => ({
        type: "doc",
        id: `${PREFIX}${id}`,
        label,
        className: `api-method ${method}`,
      })),
    },
  ];
}

function versionedSidebars(operations) {
  return {
    Guides: ["guides/introduction"],
    "APIs & Tools": [
      "apis-tools/working-with-apis-tools",
      {
        APIs: [
          {
            type: "category",
            label: "Camunda Hub API (Self-Managed)",
            link: { type: "doc", id: "apis-tools/hub-api-sm/overview" },
            items: [
              "apis-tools/hub-api-sm/authentication",
              { Specifications: sidebarItems(operations) },
            ],
          },
          {
            type: "category",
            label: "Camunda Hub API (SaaS)",
            link: { type: "doc", id: "apis-tools/hub-api-saas/overview" },
            items: [
              {
                Specifications: [
                  {
                    type: "doc",
                    id: "apis-tools/hub-api-saas/specifications/hub-api",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
}

const GET_PROJECT = ["get-project", "Get a project", "get"];
const CREATE_PROJECT = ["create-project", "Create a project", "post"];
const DELETE_PROJECT = ["delete-project", "Delete a project", "delete"];

describe("parseOutputDir", () => {
  test("reads the version and the doc ID prefix", () => {
    expect(parseOutputDir(OUTPUT_DIR)).toEqual({
      version: "8.10",
      docIdPrefix: PREFIX,
    });
  });

  test("ignores a leading ./ and a trailing slash", () => {
    expect(parseOutputDir(`./${OUTPUT_DIR}/`)).toEqual({
      version: "8.10",
      docIdPrefix: PREFIX,
    });
  });

  test("returns null for the next version", () => {
    expect(parseOutputDir("docs/apis-tools/hub-api-sm/specifications")).toBe(
      null
    );
  });
});

describe("parseGeneratedSidebar", () => {
  test("reads the items of a generated sidebar", () => {
    const items = parseGeneratedSidebar(generatedSidebar([GET_PROJECT]));

    expect(items).toEqual([
      { type: "doc", id: `version-8.10/${PREFIX}hub-api` },
      {
        type: "category",
        label: "Projects",
        items: [
          {
            type: "doc",
            id: `version-8.10/${PREFIX}get-project`,
            label: "Get a project",
            className: "api-method get",
          },
        ],
      },
    ]);
  });

  test("reads a sidebar that Prettier hasn't formatted yet", () => {
    const source = `import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebar: SidebarsConfig = {"apisidebar":[{"type":"doc","id":"version-8.10/${PREFIX}hub-api"}]};

export default sidebar.apisidebar;
`;

    expect(parseGeneratedSidebar(source)).toEqual([
      { type: "doc", id: `version-8.10/${PREFIX}hub-api` },
    ]);
  });

  test("fails for an unexpected format", () => {
    expect(() => parseGeneratedSidebar("module.exports = [];")).toThrow(
      "expected format"
    );
  });
});

describe("removeVersionPrefix", () => {
  test("removes the prefix from docs, category links, and nested items", () => {
    const items = [
      "version-8.10/a",
      { type: "doc", id: "version-8.10/b" },
      {
        type: "category",
        label: "C",
        link: { type: "doc", id: "version-8.10/c" },
        items: [{ type: "doc", id: "version-8.10/d", label: "D" }],
      },
    ];

    expect(removeVersionPrefix(items, "8.10")).toEqual([
      "a",
      { type: "doc", id: "b" },
      {
        type: "category",
        label: "C",
        link: { type: "doc", id: "c" },
        items: [{ type: "doc", id: "d", label: "D" }],
      },
    ]);
  });

  test("keeps IDs without the prefix, and IDs of another version", () => {
    const items = [
      { type: "doc", id: "a" },
      { type: "doc", id: "version-8.9/b" },
    ];

    expect(removeVersionPrefix(items, "8.10")).toEqual(items);
  });
});

describe("collectDocIds", () => {
  test("collects IDs from every kind of sidebar item", () => {
    const items = [
      "a",
      { type: "doc", id: "b" },
      { type: "ref", id: "c" },
      { type: "link", label: "External", href: "https://example.com" },
      {
        type: "category",
        label: "D",
        link: { type: "doc", id: "d" },
        items: ["e"],
      },
      { Shorthand: ["f", { type: "doc", id: "g" }] },
    ];

    expect(collectDocIds(items)).toEqual(["a", "b", "c", "d", "e", "f", "g"]);
  });
});

describe("findSections", () => {
  test("finds the list that only holds the generated pages", () => {
    const sidebars = versionedSidebars([GET_PROJECT]);
    const sections = findSections(sidebars, PREFIX);

    expect(sections).toHaveLength(1);
    expect(sections[0]).toBe(
      sidebars["APIs & Tools"][1].APIs[0].items[1].Specifications
    );
  });

  test("looks inside a list that only holds a shorthand category", () => {
    const sidebars = versionedSidebars([GET_PROJECT]);
    const sections = findSections(sidebars, SAAS_PREFIX);

    expect(sections).toHaveLength(1);
    expect(sections[0]).toBe(
      sidebars["APIs & Tools"][1].APIs[1].items[0].Specifications
    );
  });

  test("returns nothing if no list holds the generated pages", () => {
    const sidebars = versionedSidebars([GET_PROJECT]);

    expect(findSections(sidebars, "apis-tools/unknown-api/")).toEqual([]);
  });
});

describe("replaceSection", () => {
  test("adds a new operation and removes an old one", () => {
    const sidebars = versionedSidebars([GET_PROJECT, DELETE_PROJECT]);
    const items = sidebarItems([GET_PROJECT, CREATE_PROJECT]);

    expect(replaceSection(sidebars, PREFIX, items)).toBe(true);
    expect(sidebars).toEqual(versionedSidebars([GET_PROJECT, CREATE_PROJECT]));
  });

  test("reports no change if the section already matches", () => {
    const sidebars = versionedSidebars([GET_PROJECT]);

    expect(replaceSection(sidebars, PREFIX, sidebarItems([GET_PROJECT]))).toBe(
      false
    );
    expect(sidebars).toEqual(versionedSidebars([GET_PROJECT]));
  });

  test("keeps a shorthand category that is the only item of its list", () => {
    const sidebars = versionedSidebars([GET_PROJECT]);
    const items = [
      { type: "doc", id: `${SAAS_PREFIX}hub-api` },
      { type: "doc", id: `${SAAS_PREFIX}get-project`, label: "Get a project" },
    ];

    expect(replaceSection(sidebars, SAAS_PREFIX, items)).toBe(true);
    expect(sidebars["APIs & Tools"][1].APIs[1].items).toEqual([
      { Specifications: items },
    ]);
  });

  test("fails if no section lists the generated pages", () => {
    const sidebars = { Guides: ["guides/introduction"] };

    expect(() =>
      replaceSection(sidebars, PREFIX, sidebarItems([GET_PROJECT]))
    ).toThrow("Add the section by hand first");
  });

  test("fails if more than one section lists the generated pages", () => {
    const sidebars = {
      First: [{ Specifications: sidebarItems([GET_PROJECT]) }, "other/page"],
      Second: [{ Specifications: sidebarItems([GET_PROJECT]) }, "other/page"],
    };

    expect(() =>
      replaceSection(sidebars, PREFIX, sidebarItems([GET_PROJECT]))
    ).toThrow("2 sections");
  });
});

describe("syncVersionedSidebar", () => {
  let siteDir;
  let sidebarsPath;

  beforeEach(() => {
    siteDir = fs.mkdtempSync(path.join(os.tmpdir(), "sync-versioned-sidebar-"));
    fs.mkdirSync(path.join(siteDir, OUTPUT_DIR), { recursive: true });
    fs.mkdirSync(path.join(siteDir, "versioned_sidebars"));
    sidebarsPath = path.join(
      siteDir,
      "versioned_sidebars",
      "version-8.10-sidebars.json"
    );
  });

  afterEach(() => {
    fs.rmSync(siteDir, { recursive: true, force: true });
  });

  function writeFiles(generatedOperations, sidebarOperations) {
    fs.writeFileSync(
      path.join(siteDir, OUTPUT_DIR, "sidebar.ts"),
      generatedSidebar(generatedOperations)
    );
    fs.writeFileSync(
      sidebarsPath,
      JSON.stringify(versionedSidebars(sidebarOperations), null, 2) + "\n"
    );
  }

  test("updates the sidebar file and returns its path", () => {
    writeFiles([GET_PROJECT, CREATE_PROJECT], [GET_PROJECT, DELETE_PROJECT]);

    expect(syncVersionedSidebar(OUTPUT_DIR, siteDir)).toBe(
      path.join("versioned_sidebars", "version-8.10-sidebars.json")
    );
    expect(JSON.parse(fs.readFileSync(sidebarsPath, "utf8"))).toEqual(
      versionedSidebars([GET_PROJECT, CREATE_PROJECT])
    );
  });

  test("doesn't write the sidebar file if nothing changed", () => {
    writeFiles([GET_PROJECT], [GET_PROJECT]);
    const before = fs.readFileSync(sidebarsPath, "utf8");

    expect(syncVersionedSidebar(OUTPUT_DIR, siteDir)).toBe(null);
    expect(fs.readFileSync(sidebarsPath, "utf8")).toBe(before);
  });

  test("skips an output folder of the next version", () => {
    expect(
      syncVersionedSidebar("docs/apis-tools/hub-api-sm/specifications", siteDir)
    ).toBe(null);
  });

  test("fails if the generated sidebar lists a page of another folder", () => {
    writeFiles([GET_PROJECT], [GET_PROJECT]);
    fs.writeFileSync(
      path.join(siteDir, OUTPUT_DIR, "sidebar.ts"),
      generatedSidebar([GET_PROJECT]).replace(
        `version-8.10/${PREFIX}get-project`,
        "version-8.6/apis-tools/zeebe-api-rest/specifications/get-project"
      )
    );
    const before = fs.readFileSync(sidebarsPath, "utf8");

    expect(() => syncVersionedSidebar(OUTPUT_DIR, siteDir)).toThrow(
      "isn't a page of"
    );
    expect(fs.readFileSync(sidebarsPath, "utf8")).toBe(before);
  });

  test("fails if the generated sidebar is missing", () => {
    fs.writeFileSync(
      sidebarsPath,
      JSON.stringify(versionedSidebars([GET_PROJECT]))
    );

    expect(() => syncVersionedSidebar(OUTPUT_DIR, siteDir)).toThrow(
      "sidebar.ts"
    );
  });
});
