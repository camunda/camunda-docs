import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import startShot from "@site/docs/components/connectors/img/ai-agent-subprocess.png";
import startNext from "@site/docs/components/agentic-orchestration/img/seed-export-compliance-agent.png";
import buildShot from "@site/docs/components/agentic-orchestration/img/add-element.png";
import buildNext from "@site/docs/components/agentic-orchestration/img/tool-description.png";
import evaluateShot from "@site/docs/components/agentic-orchestration/img/process-instance-overview.png";
import evaluateNext from "@site/docs/components/agentic-orchestration/img/agent-panel.png";
import practicesShot from "@site/docs/components/agentic-orchestration/img/orchestrator-agent.png";
import practicesNext from "@site/docs/components/agentic-orchestration/img/ao-workflow.png";
import styles from "./styles.module.css";

// The four top-level pages of the agentic orchestration docs. The card on the
// right shows one at a time (scene, cardTitle, cardText, cta) and moves down
// the list on a timer, as in the Camunda resources section.
//
// Each scene is animated like the "What's new" card: a cursor moves over a
// screenshot from that part of the docs and clicks, then a second screenshot
// opens. In a scene:
// - shot, size: the first screenshot and its width and height in pixels.
// - zoom: its width in percent of the frame (100 fits the frame's width).
// - up: how far it is moved up, in percent of its height.
// - click: where the cursor clicks, in percent of the screenshot.
// - next: the screenshot that opens. center puts it in the middle of the
//   frame, for a wide picture that would leave a gap below.
const BASE = "/docs/components/agentic-orchestration/";

const ITEMS = [
  {
    title: "Get started",
    scene: {
      shot: startShot,
      size: [1551, 1260],
      click: [35.5, 22.5],
      next: startNext,
      center: true,
    },
    path: "agentic-orchestration-overview/",
    cardTitle: "Get started with agentic orchestration",
    cardText:
      "Combine BPMN process logic with AI agents in one governed, end-to-end process.",
    cta: "Get started",
    text: "Learn how AI agents, people, and systems work together in one process.",
    icon: "M7 4l12 8-12 8z",
  },
  {
    title: "Build",
    scene: {
      shot: buildShot,
      size: [1148, 706],
      up: 12,
      click: [40, 64],
      next: buildNext,
    },
    path: "build-agents/",
    cardTitle: "Build AI agents",
    cardText:
      "Build AI agents in Camunda by modeling a Camunda AI agent or connecting an external agent.",
    cta: "Build AI agents",
    text: "Model a Camunda AI agent, or connect an external agent.",
    icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  },
  {
    title: "Evaluate",
    scene: {
      shot: evaluateShot,
      size: [1862, 934],
      click: [54.5, 16],
      next: evaluateNext,
    },
    path: "evaluate-agents/evaluate-ai-agents/",
    cardTitle: "Evaluate AI agents",
    cardText:
      "Monitor, analyze, and test your AI agents to find problems early and improve performance.",
    cta: "Evaluate AI agents",
    text: "Monitor, analyze, and test your AI agents.",
    icon: "M3 20h18M6 20v-8M12 20V5M18 20v-11",
  },
  {
    title: "Best practices",
    scene: {
      shot: practicesShot,
      size: [2440, 1224],
      zoom: 170,
      click: [29, 15],
      next: practicesNext,
      center: true,
    },
    path: "best-practices-agentic/",
    cardTitle: "Agentic orchestration best practices",
    cardText:
      "Find guidance on responsible AI use, solution design, and LLM recommendations.",
    cta: "Read best practices",
    text: "Find guidance on responsible AI use, solution design, and LLMs.",
    icon: "M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  },
];

const ROTATE_MS = 6000;

function Scene({ scene }) {
  const [width, height] = scene.size;
  const [x, y] = scene.click;
  // Read by the stage and its keyframes in the stylesheet.
  const vars = {
    "--ao-ratio": `${width} / ${height}`,
    "--ao-zoom": scene.zoom || 100,
    "--ao-up": `${-(scene.up || 0)}%`,
    "--ao-x": `${x}%`,
    "--ao-y": `${y}%`,
  };
  return (
    <span className={styles.shot}>
      {/* The stage keeps the screenshot's aspect ratio, so the click stays on
          the same spot of the picture at every size. */}
      <span className={styles.stage} style={vars}>
        <img src={scene.shot} alt="" />
        <span className={styles.ripple} />
        <span className={styles.cursor}>
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path
              d="M5 3l13.5 8.2-6 1.4 3.6 6.6-2.5 1.4-3.6-6.7-4.3 4.3z"
              fill="#171717"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
      <span className={clsx(styles.next, scene.center && styles.nextCenter)}>
        <img src={scene.next} alt="" />
      </span>
    </span>
  );
}

function Row({ item, to, active, onSelect }) {
  return (
    <li
      className={clsx(styles.feature, active && styles.featureOn)}
      onMouseEnter={onSelect}
      onFocus={onSelect}
      onClick={onSelect}
    >
      <span className={styles.tile} aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={item.icon} />
        </svg>
      </span>
      <div>
        <h3 className={styles.featureTitle}>
          <Link to={to} title={`${item.cardTitle}: ${item.text}`}>
            {item.title}
          </Link>
        </h3>
        <p className={styles.featureText}>{item.text}</p>
      </div>
    </li>
  );
}

export default function AgenticStart() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef(null);
  const base = useBaseUrl(BASE);

  // Rotate only while the section is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Move down the list on a timer, wrapping back to the top. Pauses while the
  // pointer or keyboard focus is inside, and is off for reduced-motion users.
  // The timer restarts after any change, including a manual one.
  useEffect(() => {
    if (paused || !inView) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const timer = setTimeout(
      () => setActive((active + 1) % ITEMS.length),
      ROTATE_MS
    );
    return () => clearTimeout(timer);
  }, [active, paused, inView]);

  const current = ITEMS[active];

  return (
    <section className={styles.section} aria-labelledby="agentic-start">
      <div className="container">
        <div
          ref={rootRef}
          className={styles.grid}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div>
            <h2 id="agentic-start" className={styles.title}>
              New to agentic orchestration?
            </h2>
            <p className={styles.intro}>
              Learn how to build, run, and improve AI agents in your processes.
            </p>
            <ul className={styles.features}>
              {ITEMS.map((item, i) => (
                <Row
                  key={item.title}
                  item={item}
                  to={`${base}${item.path}`}
                  active={i === active}
                  onSelect={() => setActive(i)}
                />
              ))}
            </ul>
          </div>
          {/* The key restarts the fade-in, and the scene's animation, each
              time the row changes. */}
          <div className={styles.card} key={current.title}>
            <div className={styles.art} aria-hidden="true">
              <Scene scene={current.scene} />
            </div>
            <div className={styles.cardBody}>
              <h3 className={styles.cardTitle}>{current.cardTitle}</h3>
              <p className={styles.cardText}>{current.cardText}</p>
              <div className={styles.actions}>
                <Link
                  className={styles.button}
                  to={`${base}${current.path}`}
                  title={`${current.cta}: ${current.cardTitle}`}
                >
                  {current.cta} <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
