import React from "react";
import clsx from "clsx";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import useBaseUrl from "@docusaurus/useBaseUrl";
import heroStyles from "./home-hero.module.css";
import BrowseProducts from "../components/BrowseProducts";
import WhatsNewVersion from "../components/WhatsNewVersion";
import ReleasesAndNotices from "../components/ReleasesAndNotices";
import PromoBanner from "../components/PromoBanner";
import heroBg from "../../static/img/home-hero-bg.webp";

// Badges under the search bar. Each goes to a docs page.
const QUICK_LINKS = [
  {
    label: "Build your first AI agent",
    hint: "Open the getting started guide for agentic orchestration",
    to: "/docs/guides/getting-started-agentic-orchestration/",
  },
  {
    label: "What is agentic orchestration?",
    hint: "Read the agentic orchestration overview",
    to: "/docs/components/agentic-orchestration/agentic-orchestration-overview/",
  },
  {
    label: "What is FEEL?",
    hint: "Read what FEEL is and where to use it",
    to: "/docs/components/modeler/feel/what-is-feel/",
  },
  {
    label: "How do I migrate from Camunda 7?",
    hint: "Open the guide to migrating from Camunda 7",
    to: "/docs/guides/migrating-from-camunda-7/",
  },
  { label: "Downloads", hint: "Go to the downloads page", to: "/downloads" },
];

// The same star image as the Ask AI button in the navbar. The image is white,
// so it is used as a mask and colored purple to show on the card.
function AskAiIcon() {
  const star = useBaseUrl("/img/ai-star.png");
  return (
    <span
      className={heroStyles.askIcon}
      style={{ "--ai-star": `url(${star})` }}
      aria-hidden="true"
    />
  );
}

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="9" cy="9" r="6" />
      <path d="M13.5 13.5L17 17" />
    </svg>
  );
}

function QuickLink({ item }) {
  return (
    <Link
      className={heroStyles.chip}
      to={useBaseUrl(item.to)}
      title={item.hint}
      aria-label={`${item.label}: ${item.hint}`}
    >
      {item.label}
    </Link>
  );
}

// One bar under the subtitle. Enter asks the AI; the Search button opens the
// docs search (Algolia) with whatever was typed.
function HeroSearch() {
  const [question, setQuestion] = React.useState("");

  const ask = (q) => {
    const query = q.trim();
    if (typeof window === "undefined" || !window.Kapa?.open) {
      console.warn("Kapa widget is not loaded yet.");
      return;
    }
    window.Kapa.open(query ? { mode: "ai", query, submit: true } : {});
  };

  const search = (q) => {
    document.querySelector(".DocSearch-Button")?.click();
    const text = q.trim();
    if (!text) return;
    // The search window opens asynchronously: fill its box once it exists.
    let tries = 0;
    const fill = () => {
      const input = document.querySelector(".DocSearch-Input");
      if (input) {
        const setValue = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          "value"
        ).set;
        setValue.call(input, text);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      } else if (tries++ < 30) {
        requestAnimationFrame(fill);
      }
    };
    requestAnimationFrame(fill);
  };

  return (
    <div className={heroStyles.searchWrap}>
      <form
        className={clsx(heroStyles.field, heroStyles.heroField)}
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <span className={heroStyles.fieldIcon}>
          <SearchIcon />
        </span>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask AI or search the docs"
          aria-label="Ask AI or search the docs"
          autoComplete="off"
        />
        <button
          className={clsx(heroStyles.button, heroStyles.ghost)}
          type="button"
          onClick={() => search(question)}
          title="Search the Camunda docs"
          aria-label="Search: search the Camunda docs"
        >
          Search
        </button>
        <button
          className={heroStyles.button}
          type="submit"
          title="Ask the Camunda AI assistant"
          aria-label="Ask AI: send your question to the Camunda AI assistant"
        >
          <AskAiIcon /> Ask AI
        </button>
      </form>
      <div className={clsx(heroStyles.chips, heroStyles.chipsCenter)}>
        {QUICK_LINKS.map((item) => (
          <QuickLink key={item.to} item={item} />
        ))}
      </div>
    </div>
  );
}

// The arrow used on the docs page buttons, after the text.
function ButtonArrow() {
  return (
    <svg
      className={heroStyles.buttonArrow}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

// Two buttons under the search bar.
function TerminalIcon() {
  return (
    <svg
      className={heroStyles.buttonIcon}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  );
}

function HeroActions() {
  const guidesUrl = useBaseUrl("docs/guides/");
  const buildUrl = useBaseUrl("build-with-camunda");
  return (
    <div className={heroStyles.heroActions}>
      <Link
        className={heroStyles.button}
        to={guidesUrl}
        title="Open the Camunda 8 getting started guides"
        aria-label="Get started: open the Camunda 8 getting started guides"
      >
        Get started
        <ButtonArrow />
      </Link>
      <Link
        className={clsx(heroStyles.button, heroStyles.ghost)}
        to={buildUrl}
        title="Open the Build with Camunda page"
        aria-label="Start building with Camunda: open the Build with Camunda page"
      >
        <TerminalIcon />
        Start building with Camunda
      </Link>
    </div>
  );
}

function Home() {
  const context = useDocusaurusContext();
  const { siteConfig = {} } = context;

  return (
    <Layout
      title={`${siteConfig.title}`}
      description="Start orchestrating your processes with Camunda 8 SaaS or Self-Managed."
    >
      <header className={heroStyles.hero}>
        <div
          className={heroStyles.grid}
          style={{ "--hh-bg": `url(${heroBg})` }}
          aria-hidden="true"
        />
        <div className="container">
          <div className={heroStyles.intro}>
            <h1 className={heroStyles.title}>
              Orchestrate agents, people, and systems
            </h1>
            <p className={heroStyles.subtitle}>
              Explore guides, reference, and documentation to start building
              with Camunda 8
            </p>
            <HeroSearch />
            <HeroActions />
          </div>
        </div>
      </header>
      <main>
        <BrowseProducts />
        <WhatsNewVersion />
        <ReleasesAndNotices />
        <PromoBanner />
      </main>
    </Layout>
  );
}

export default Home;
