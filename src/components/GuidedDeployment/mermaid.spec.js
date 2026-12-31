// @ts-check

const { architectureDiagram } = require("./mermaid");

/** @param {string} diagram */
const lines = (diagram) => diagram.split("\n").map((line) => line.trim());

describe("architecture diagram", () => {
  it("draws Amazon EKS in a single region by default", () => {
    const diagram = architectureDiagram({});
    const all = lines(diagram);
    expect(all[0]).toBe("flowchart TB");
    expect(all).toContain('subgraph cloud["AWS"]');
    expect(all).toContain('subgraph region_a["Region A"]');
    expect(all).not.toContain('subgraph region_b["Region B"]');
    expect(all).toContain('subgraph cluster_a["Amazon EKS cluster"]');
    expect(all).toContain('storage_a[("Amazon OpenSearch Service")]');
    expect(all).toContain('brokers_a["Zeebe brokers zone-a_0 to zone-a_2"]');
    expect(all).toContain('users -->|"HTTP"| web_a');
    expect(diagram).not.toMatch(/Optimize|Hub|Management|Connectors/);
    expect(diagram).toMatchSnapshot();
  });

  it("draws the components that the capabilities select", () => {
    const all = lines(
      architectureDiagram({
        analyze: "yes",
        design: "yes",
        connect: "yes",
        users: "organization",
      })
    );
    expect(all).toContain('connectors_a["Connectors"]');
    expect(all).toContain('optimize_a["Optimize"]');
    expect(all).toContain('subgraph mp_a["Management plane"]');
    expect(all).toContain('hub_a["Camunda Hub"]');
    expect(all).toContain('mi_a["Management Identity"]');
    expect(all).toContain('idp(["Your OIDC provider"]):::external');
    expect(all).toContain("optimize_a --> mi_a");
    expect(all).toContain("hub_a --> mpdb_a");
    expect(all).toContain('mi_a -.->|"Sign-in"| idp');
    expect(all).toContain('users -->|"HTTPS"| web_a');
    expect(all).toContain('users -->|"Resolves"| dns');
  });

  it("draws a separate Elasticsearch or OpenSearch for Optimize with a relational database", () => {
    const all = lines(
      architectureDiagram({ analyze: "yes", storage: "rdbms" })
    );
    expect(all).toContain('storage_a[("Aurora PostgreSQL")]');
    expect(all).toContain(
      'optstorage_a[("Elasticsearch or OpenSearch for Optimize")]'
    );
    expect(all).toContain("optimize_a --> optstorage_a");
  });

  it("draws Keycloak inside the cluster", () => {
    const all = lines(
      architectureDiagram({ design: "yes", provider: "azure" })
    );
    expect(all).toContain('subgraph cloud["Microsoft Azure"]');
    expect(all).toContain('subgraph cluster_a["AKS cluster"]');
    expect(all).toContain('idp_a["Keycloak"]');
    expect(all).toContain("hub_a --> mi_a");
  });

  it("draws dual-region with Elasticsearch in each region and VPC peering", () => {
    const diagram = architectureDiagram({ availability: "critical" });
    const all = lines(diagram);
    expect(all).toContain('subgraph region_b["Region B"]');
    expect(all).toContain('network_a <-->|"VPC peering"| network_b');
    expect(all).toContain(
      'storage_b[("Elasticsearch, one cluster for each region")]'
    );
    expect(all).toContain('brokers_b["Zeebe brokers zone-b_0 to zone-b_3"]');
    expect(all).toContain('oc_b -.->|"Backups"| backup_a');
    expect(diagram).not.toMatch(/backup_b/);
    expect(diagram).toMatchSnapshot();
  });

  it("draws three regions with a transit gateway and one relational database", () => {
    const all = lines(architectureDiagram({ availability: "continuous" }));
    expect(all).toContain('brokers_c["Zeebe brokers zone-c_0 to zone-c_1"]');
    expect(all).toContain('tgw_a <-->|"Peering attachment"| tgw_c');
    expect(all).toContain('storage_a[("Aurora Global Database")]');
    expect(all).toContain("oc_c --> storage_a");
    expect(all.join("\n")).not.toMatch(/storage_b|storage_c/);
  });

  it("draws the backup bucket only when the reader keeps it", () => {
    const ecs = { operations: "containers" };
    expect(architectureDiagram(ecs)).toMatch(/backup_a/);
    expect(architectureDiagram({ ...ecs, backup: "none" })).not.toMatch(
      /backup/
    );
    expect(architectureDiagram({})).not.toMatch(/backup/);
  });

  it("never leaves a subgraph unbalanced", () => {
    for (const choices of [
      {},
      { availability: "continuous" },
      { design: "yes", operations: "containers" },
      { provider: "gcp", analyze: "yes" },
    ]) {
      const all = lines(architectureDiagram(choices));
      expect(all.filter((l) => l.startsWith("subgraph")).length).toBe(
        all.filter((l) => l === "end").length
      );
    }
  });
});
