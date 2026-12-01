// Card content for the landing page hero (src/components/LandingHero).
// Illustrative content only.
export const saasHero = {
  kind: "table",
  title: "Console",
  meta: "Organization",
  rows: [
    ["Clusters", { status: "ok", label: "2 active" }],
    ["Members", { status: "ok", label: "4 members" }],
    ["Connector secrets", { status: "ok", label: "3 secrets" }],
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
