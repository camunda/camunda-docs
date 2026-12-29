const { renderReleaseVersions } = require("./release-versions-markdown");

const component = (name, version, links = []) => ({ name, version, links });

describe("renderReleaseVersions", () => {
  const entries = [
    {
      trainName: "8.9+gen1",
      releaseDate: "2026-11-02",
      version: {
        saas: "8.9+gen1",
        helm: "8.9-14.0.0",
        components: [
          component("Orchestration Cluster", "8.9.1", [
            { label: "GitHub changelog", url: "https://example.com/gh" },
          ]),
        ],
      },
    },
    {
      trainName: "8.10+gen2",
      releaseDate: "2026-12-01",
      note: "Watch out",
      version: {
        saas: "8.10+gen2",
        components: [
          component("Optimize", "8.10.2", [
            { label: "Docker Hub", url: "https://example.com/dh" },
          ]),
          component("Camunda Platform (Helm)", "15.0.0"),
        ],
      },
    },
  ];

  it("groups by month and date, newest first", () => {
    const out = renderReleaseVersions(entries);
    expect(out.indexOf("## December 2026")).toBeLessThan(
      out.indexOf("## November 2026")
    );
    expect(out).toContain("### December 1");
    expect(out).toContain("#### 8.10");
  });

  it("renders versions, links, notes, and puts Helm first", () => {
    const out = renderReleaseVersions(entries);
    expect(out).toContain(
      "**SaaS:** 8.9+gen1 | **Self-Managed:** Helm chart 14.0.0"
    );
    expect(out).toContain("[GitHub](https://example.com/gh)");
    expect(out).toContain("> **Note:** Watch out");
    expect(out.indexOf("Camunda Platform (Helm)")).toBeLessThan(
      out.indexOf("| Optimize")
    );
  });
});
