import React from "react";
import clsx from "clsx";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import useBaseUrl from "@docusaurus/useBaseUrl";
import heroStyles from "./home-hero.module.css";
import CopyPromptButton, {
  AGENT_PROMPT,
} from "../components/BuildWithCamundaOnboarding/CopyPromptButton";
import BrowseProducts from "../components/BrowseProducts";
import WhatsNewVersion from "../components/WhatsNewVersion";
import ReleasesAndNotices from "../components/ReleasesAndNotices";
import PromoBanner from "../components/PromoBanner";
import { HeroCards } from "../components/LandingHero";
import { getStartedAgentOverlay } from "../../docs/guides/react-components/_hero-data";
import heroBg from "../../static/img/home-hero-bg.webp";

const search_agentic_url =
  "/docs/components/agentic-orchestration/agentic-orchestration-overview/";

const ASK_EXAMPLES = [
  "How do I build an AI agent with Camunda?",
  "What is FEEL and where do I use it?",
  "How do I migrate from Camunda 7?",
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

function AskAiCard() {
  const [question, setQuestion] = React.useState("");

  const ask = (q) => {
    const query = q.trim();
    if (typeof window === "undefined" || !window.Kapa?.open) {
      console.warn("Kapa widget is not loaded yet.");
      return;
    }
    window.Kapa.open(query ? { mode: "ai", query, submit: true } : {});
  };

  return (
    <section className={heroStyles.card} aria-labelledby="home-ask-ai">
      <div className={heroStyles.cardHead}>
        <h2 id="home-ask-ai">
          <AskAiIcon /> Ask AI
        </h2>
        <p>Get answers with sources, based on the Camunda 8 documentation.</p>
      </div>
      <form
        className={heroStyles.field}
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about Camunda 8"
          aria-label="Ask a question about Camunda 8"
          autoComplete="off"
        />
        <button className={heroStyles.button} type="submit">
          Ask
        </button>
      </form>
      <div className={heroStyles.chips}>
        <span className={heroStyles.chipsLabel}>Try asking</span>
        {ASK_EXAMPLES.map((q) => (
          <button
            key={q}
            className={heroStyles.chip}
            type="button"
            onClick={() => ask(q)}
          >
            {q}
          </button>
        ))}
      </div>
      <p className={heroStyles.note}>
        <button
          className={heroStyles.noteLink}
          type="button"
          onClick={() => document.querySelector(".DocSearch-Button")?.click()}
        >
          Search the docs
        </button>{" "}
        or ask from your editor using the{" "}
        <Link to={useBaseUrl("docs/reference/mcp-docs/")}>Docs MCP server</Link>
        .
      </p>
    </section>
  );
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={heroStyles.checkIcon}
    >
      <circle cx="8" cy="8" r="8" fill="#22a06b" opacity="0.15" />
      <path
        d="M5 8l2 2 4-4"
        stroke="#22a06b"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CopyIcon({ done }) {
  return done ? (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="9"
        y="9"
        width="11"
        height="11"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

// A bordered box showing text, with a copy button on the right. The text shown
// can differ from what is copied (the AI assistant prompt is long).
function CopyBox({ display, copyText, label }) {
  const [copied, setCopied] = React.useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch (e) {
      /* clipboard unavailable: the text stays selectable */
    }
  };
  return (
    <div className={heroStyles.cmd}>
      <code>{display}</code>
      <button
        className={heroStyles.copy}
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : label}
        title={copied ? "Copied!" : label}
      >
        <CopyIcon done={copied} />
      </button>
    </div>
  );
}

function LegalNote() {
  return (
    <p className={heroStyles.legal}>
      By downloading our self-managed packages, you agree to our{" "}
      <a
        href="https://legal.camunda.com/privacy-and-data-protection#product-privacy-policy"
        target="_blank"
        rel="noopener noreferrer"
      >
        Privacy Policy
      </a>{" "}
      and{" "}
      <a
        href="https://legal.camunda.com/licensing-and-other-legal-terms#self-managed-non-production-terms"
        target="_blank"
        rel="noopener noreferrer"
      >
        Terms of Use
      </a>
      .
    </p>
  );
}

// Opens a dialog with the full prompt.md the assistant reads. The file is loaded
// when the dialog first opens, so it is always the live file and never a copy.
function InstructionsDialog() {
  const dialog = React.useRef(null);
  const [text, setText] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  const fileUrl = useBaseUrl("build-with-camunda/prompt.md");

  const open = async () => {
    dialog.current?.showModal();
    if (text !== null) return;
    try {
      const res = await fetch(fileUrl);
      if (!res.ok) throw new Error(res.statusText);
      setText(await res.text());
      setFailed(false);
    } catch (e) {
      setFailed(true);
    }
  };

  return (
    <>
      <button
        className={clsx(heroStyles.textLink, heroStyles.linkButton)}
        type="button"
        onClick={open}
      >
        View prompt.md instructions
      </button>
      <dialog
        ref={dialog}
        className={heroStyles.dialog}
        aria-labelledby="home-instructions-title"
        onClick={(e) => {
          // A click on the backdrop lands on the dialog element itself.
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className={heroStyles.dialogHead}>
          <h2 id="home-instructions-title">What your assistant reads</h2>
          <button
            className={heroStyles.dialogClose}
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <p className={heroStyles.dialogText}>
          These are the instructions in the file the prompt points to. Your
          assistant tells you what it is doing and asks before installing
          anything.{" "}
          <a href={fileUrl} target="_blank" rel="noopener noreferrer">
            Open the file
          </a>
          .
        </p>
        <pre className={heroStyles.dialogBody} tabIndex={0}>
          <code>
            {failed
              ? "The instructions could not be loaded. Use the Open the file link instead."
              : (text ?? "Loading…")}
          </code>
        </pre>
      </dialog>
    </>
  );
}

function StartBuildingCard() {
  const [tab, setTab] = React.useState("start");
  const buildUrl = useBaseUrl("build-with-camunda");
  const guidesUrl = useBaseUrl("docs/guides/");
  const c8ctlUrl = useBaseUrl("docs/apis-tools/c8ctl/getting-started/");
  const agentUrl = useBaseUrl(
    "docs/guides/getting-started-agentic-orchestration/"
  );

  const tabs = [
    { id: "start", label: "Get started" },
    { id: "local", label: "Run locally" },
    { id: "ai", label: "AI assistant" },
    { id: "saas", label: "SaaS trial" },
  ];

  const panels = {
    start: (
      <div className={heroStyles.startGrid}>
        <div className={heroStyles.startText}>
          <h2>New to Camunda 8?</h2>
          <p className={heroStyles.panelText}>
            Get started with Camunda 8 by running your first BPMN process,
            building your first AI agent, and orchestrating human tasks and APIs
            using connectors.
          </p>
          <div className={heroStyles.actions}>
            <Link className={heroStyles.button} to={guidesUrl}>
              Get started
            </Link>
            <Link className={heroStyles.textLink} to={agentUrl}>
              Build your first AI agent
            </Link>
          </div>
        </div>
        <HeroCards
          cards={[getStartedAgentOverlay]}
          href="/docs/guides/"
          unversioned
          ariaLabel="Get started with Camunda"
        />
      </div>
    ),
    local: (
      <>
        <h2>Start with one command</h2>
        <p className={heroStyles.panelText}>
          Install the Camunda 8 CLI (c8ctl), then set up a local cluster,
          Desktop Modeler and an example process. Needs Node.js 22.18+. The
          first run downloads about 1.2 GB.
        </p>
        <CopyBox
          display="npm install -g @camunda8/cli && c8ctl setup"
          copyText="npm install -g @camunda8/cli && c8ctl setup"
          label="Copy command"
        />
        <LegalNote />
        <div className={heroStyles.actions}>
          <Link className={heroStyles.button} to={`${buildUrl}#self-managed`}>
            Start building
          </Link>
          <Link className={heroStyles.textLink} to={c8ctlUrl}>
            Camunda CLI documentation
          </Link>
        </div>
      </>
    ),
    ai: (
      <>
        <h2>Set up Camunda with your AI assistant</h2>
        <p className={heroStyles.panelText}>
          Copy a prompt so your AI coding assistant can install and run Camunda
          for you. It explains each step and asks before installing anything.
        </p>
        <pre className={heroStyles.promptBlock}>
          <code>{AGENT_PROMPT}</code>
        </pre>
        <LegalNote />
        <div className={heroStyles.actions}>
          <span className={heroStyles.promptBtn}>
            <CopyPromptButton />
          </span>
          <InstructionsDialog />
        </div>
      </>
    ),
    saas: (
      <div className={clsx(heroStyles.startGrid, heroStyles.splitGrid)}>
        <div className={heroStyles.startText}>
          <h2>Try Camunda 8 SaaS free</h2>
          <p className={heroStyles.panelText}>
            Get your own fully managed Camunda cluster. No install, sign up and
            start modeling today.
          </p>
          <div className={heroStyles.actions}>
            <Link
              className={heroStyles.button}
              to="https://accounts.cloud.camunda.io/signup?utm_source=camunda_docs&utm_medium=cta&utm_campaign=cli_landing_page"
              target="_blank"
              rel="noopener noreferrer"
            >
              Create free account
            </Link>
          </div>
        </div>
        <ul className={clsx(heroStyles.checks, heroStyles.checksSide)}>
          {[
            "Zero setup",
            "Modeler included",
            "Skills for your AI coding assistant",
            "Free LLM tokens to run your first AI agent",
          ].map((item) => (
            <li key={item}>
              <CheckIcon /> {item}
            </li>
          ))}
        </ul>
      </div>
    ),
  };

  return (
    <section
      className={clsx(heroStyles.card, heroStyles.tabbed)}
      aria-label="Start building"
    >
      <div
        className={heroStyles.tabBar}
        role="tablist"
        aria-label="Start building"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            className={heroStyles.tab}
            type="button"
            role="tab"
            id={`home-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`home-tab-panel-${t.id}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className={heroStyles.tabPanels}>
        {tabs.map((t) => (
          <div
            key={t.id}
            className={clsx(
              heroStyles.tabPanel,
              tab !== t.id && heroStyles.tabPanelHidden
            )}
            role="tabpanel"
            id={`home-tab-panel-${t.id}`}
            aria-labelledby={`home-tab-${t.id}`}
            aria-hidden={tab !== t.id}
          >
            {panels[t.id]}
          </div>
        ))}
      </div>
    </section>
  );
}

// Text links shown under the hero cards. Edit this list to change them.
const POPULAR_LINKS = [
  { label: "Downloads", to: "/downloads" },
  { label: "Desktop Modeler", to: "/docs/components/modeler/desktop-modeler/" },
  { label: "What is FEEL?", to: "/docs/components/modeler/feel/what-is-feel/" },
  {
    label: "Timer events",
    to: "/docs/components/modeler/bpmn/timer-events/",
  },
  {
    label: "Agentic orchestration",
    to: "/docs/components/agentic-orchestration/overview/",
  },
  {
    label: "Release information",
    to: "/docs/reference/announcements-release-notes/overview/",
  },
];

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
          </div>
        </div>
        <div className={heroStyles.cardsWrap}>
          <div className={heroStyles.cards}>
            <AskAiCard />
            <StartBuildingCard />
          </div>
          <nav className={heroStyles.popular} aria-label="Popular pages">
            <span className={heroStyles.popularLabel}>Popular</span>
            {POPULAR_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className={heroStyles.popularLink}>
                {l.label}
              </Link>
            ))}
          </nav>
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
