// Card content for the landing page hero (src/components/LandingHero).
// Illustrative content only.
export const saasHero = {
  kind: "hub",
  title: "Hub",
  workspaces: [
    {
      name: "Workspace",
      role: "Admin",
      status: "ok",
      counts: "4 members · 2 projects",
    },
  ],
};

export const saasClustersOverlay = {
  kind: "table",
  title: "Clusters",
  columns: ["Cluster", "Region", "Status"],
  rows: [
    ["prod", "europe-west1", { status: "ok", label: "Healthy" }],
    ["dev", "us-central1", { status: "ok", label: "Healthy" }],
  ],
};
