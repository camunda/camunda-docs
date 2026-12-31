import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import useBaseUrl from "@docusaurus/useBaseUrl";
import heroStyles from "./home-hero.module.css";
import washStyles from "./home-wash.module.css";
import BrowseProducts from "../components/BrowseProducts";
import AgenticStart from "../components/AgenticStart";
import WhatsNewVersion from "../components/WhatsNewVersion";
import ApiSnippets from "../components/ApiSnippets";
import OtherResources from "../components/OtherResources";
import EventCard from "../components/EventCard";
import ReleasesAndNotices from "../components/ReleasesAndNotices";
import { AGENT_PROMPT } from "../components/BuildWithCamundaOnboarding/CopyPromptButton";
import AgentIcons from "../components/BuildWithCamundaOnboarding/AgentIcons";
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

// Outline sparkle for the Ask AI button: a big and a small four-point star,
// stroked thin in the button text color.
// Robot head: antenna, rounded head, two eyes.
function RobotIcon() {
  return (
    <svg
      className={heroStyles.agentIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v3" />
      <circle cx="12" cy="2.8" r="0.6" />
      <rect x="4" y="6" width="16" height="13" rx="3" />
      <circle cx="9" cy="12" r="1.2" />
      <circle cx="15" cy="12" r="1.2" />
      <path d="M9.5 16h5M2 11.5v3M22 11.5v3" />
    </svg>
  );
}

function AskAiIcon() {
  return (
    <svg
      className={heroStyles.askIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 5l1.9 5.1L17 12l-5.1 1.9L10 19l-1.9-5.1L3 12l5.1-1.9z" />
      <path d="M18.5 3l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
    </svg>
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

// An Ask AI button beside a search bar. Type a question, then choose: the Ask AI
// button sends it to the AI assistant (with an empty bar it just opens the
// assistant), while Enter or the Search button in the bar opens the docs search
// window (Algolia) with the text.
function HeroSearch() {
  const [question, setQuestion] = React.useState("");
  const inputRef = React.useRef(null);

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
      <div className={heroStyles.searchRow}>
        <button
          className={clsx(heroStyles.button, heroStyles.askButton)}
          type="button"
          onClick={() => ask(question)}
          title="Ask the Camunda AI assistant"
          aria-label="Ask AI: ask the Camunda AI assistant"
        >
          <AskAiIcon /> Ask AI
        </button>
        <form
          className={clsx(heroStyles.field, heroStyles.heroField)}
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            search(question);
          }}
        >
          <span className={heroStyles.fieldIcon}>
            <SearchIcon />
          </span>
          <input
            ref={inputRef}
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Search documentation"
            aria-label="Search documentation"
            autoComplete="off"
          />
          {question && (
            <button
              type="button"
              className={heroStyles.clearButton}
              onClick={() => {
                setQuestion("");
                inputRef.current?.focus();
              }}
              title="Clear the search"
              aria-label="Clear the search"
            >
              <svg
                viewBox="0 0 20 20"
                width="18"
                height="18"
                aria-hidden="true"
              >
                <path
                  d="M5 5l10 10M15 5L5 15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
          {question.trim() && (
            <button
              className={clsx(heroStyles.button, heroStyles.ghost)}
              type="submit"
              title="Search the Camunda docs"
              aria-label="Search: search the Camunda docs"
            >
              Search
            </button>
          )}
        </form>
      </div>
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
        aria-label="Start building: open the Build with Camunda page"
      >
        <TerminalIcon />
        Start building
      </Link>
    </div>
  );
}

function LegalNote({ children }) {
  return (
    <p className={heroStyles.legal}>
      {children}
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

function AgentPrompt() {
  const [state, setState] = useState("idle");
  const timer = useRef();
  const dialog = useRef(null);
  const [text, setText] = useState(null);
  const [failed, setFailed] = useState(false);
  const fileUrl = useBaseUrl("build-with-camunda/prompt.md");
  useEffect(() => () => clearTimeout(timer.current), []);

  // Opens a dialog with the full prompt.md the assistant reads. The file is
  // loaded when the dialog first opens, so it is always the live file.
  const openInstructions = async () => {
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

  const copy = () => {
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(AGENT_PROMPT))
      .then(
        () => {
          setState("copied");
          window.dataLayer?.push({
            event: "copy_command",
            terminal_title: "Agent prompt",
            command: "agent-prompt",
          });
        },
        () => setState("failed")
      )
      .then(() => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setState("idle"), 2500);
      });
  };

  return (
    <>
      <div className={heroStyles.agentPill}>
        <span className={heroStyles.agentLabel}>
          <RobotIcon />
          AI agent quick start
        </span>
        <span className={heroStyles.agentSep} aria-hidden="true">
          →
        </span>
        <span className={heroStyles.agentCta}>
          Run Camunda locally with this prompt
        </span>
        <button
          type="button"
          className={heroStyles.agentCode}
          onClick={copy}
          aria-label="Copy the setup prompt for your AI coding assistant"
        >
          <AgentIcons className={heroStyles.agentIcons} />
          <span className={heroStyles.agentCodeText}>{AGENT_PROMPT}</span>
          <span className={heroStyles.agentTip} aria-hidden="true">
            {AGENT_PROMPT}
          </span>
          <span className={heroStyles.agentCopy}>
            {state === "copied" ? "Copied!" : "Copy prompt"}
          </span>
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
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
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
            Copy the prompt into your AI coding assistant so it can install and
            run Camunda for you. These are the instructions in the file the
            prompt points to. Your assistant tells you what it is doing and asks
            before installing anything.{" "}
            <a href={fileUrl} target="_blank" rel="noopener noreferrer">
              Open the file
            </a>
            .
          </p>
          <LegalNote />
          <pre className={heroStyles.dialogBody} tabIndex={0}>
            <code>
              {failed
                ? "The instructions could not be loaded. Use the Open the file link instead."
                : (text ?? "Loading…")}
            </code>
          </pre>
        </dialog>
        <span role="status" className={heroStyles.srOnly}>
          {state === "copied" && "Prompt copied to clipboard"}
          {state === "failed" && "Copy failed. Copy the prompt manually."}
        </span>
      </div>
      <LegalNote>
        <button
          type="button"
          className={heroStyles.agentLink}
          onClick={openInstructions}
        >
          View the prompt.md instructions
        </button>
        {". "}
      </LegalNote>
    </>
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
      <main className={washStyles.main}>
        <div
          className={`${washStyles.wash} ${washStyles.right}`}
          style={{ bottom: 0 }}
          aria-hidden="true"
        />
        <section className={heroStyles.agentSection} aria-label="For AI agents">
          <div className="container">
            <AgentPrompt />
          </div>
        </section>
        <BrowseProducts />
        <AgenticStart />
        <WhatsNewVersion />
        <ApiSnippets />
        <ReleasesAndNotices />
        <OtherResources />
        <EventCard />
      </main>
    </Layout>
  );
}

export default Home;
