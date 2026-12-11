// Promotions shown in the banner above the footer. Each active item takes a
// turn; with one active item there is no rotation.
//
// - accent: "purple", "orange", or "green", the glow color behind the banner
// - tag: short label, e.g. "Event" or "Learn"
// - start / end: optional "YYYY-MM-DD". The item shows from the start of
//   `start` to the end of `end` (both inclusive). Leave out for always on.
// - cta.url: use a full URL, or a docs path starting with "/docs/".
//
// The entries below are placeholders. Confirm the wording, dates, and links
// with marketing before publishing.
export const PROMOS = [
  {
    id: "camundacon",
    accent: "purple",
    tag: "Event",
    title: "CamundaCon 2027",
    text: "Join the Camunda community to learn how teams orchestrate agents, people, and systems.",
    cta: { label: "Register now", url: "https://camundacon.com/" },
  },
  {
    id: "academy",
    accent: "orange",
    tag: "Learn",
    title: "Camunda Academy",
    text: "Learn and get certified in Camunda 8 with free, hands-on courses.",
    cta: { label: "Browse courses", url: "https://academy.camunda.com/" },
  },
  {
    id: "customer-success-center",
    accent: "green",
    tag: "Support",
    title: "Camunda Success Center",
    text: "Find answers, get help, and manage your support cases.",
    cta: {
      label: "Visit the center",
      url: "https://success.camunda.com/customersuccesscenter/s/",
    },
  },
];
