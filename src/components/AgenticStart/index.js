import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import startShot from "@site/docs/components/agentic-orchestration/img/compliance-check-agent.png";
import buildShot from "@site/docs/components/agentic-orchestration/img/build-agent-process.png";
import evaluateShot from "@site/docs/components/agentic-orchestration/img/process-instance-overview.png";
import evaluateNext from "@site/docs/components/agentic-orchestration/img/agent-panel.png";
import practicesShot from "@site/docs/components/agentic-orchestration/img/best-practices-agent.png";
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
// - still: instead of all of the above, one picture shown as is, with no
//   cursor and no second screenshot. With fill, it covers the whole frame
//   (and is cropped to do so) instead of being shown whole. captions: numbered
//   headings (title, optional text) that rotate over the left of the picture.
// - next: the screenshot that opens. center puts it in the middle of the
//   frame, for a wide picture that would leave a gap below.
const BASE = "/docs/components/agentic-orchestration/";

const ITEMS = [
  {
    title: "Get started",
    scene: { still: startShot },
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
    scene: { still: buildShot, fill: true },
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
      still: practicesShot,
      // Numbered like the markers on the diagram. They show one at a time
      // over the left of the picture and rotate.
      captions: [
        {
          title: "Process flow within tools",
          text: "Full BPMN control inside ad-hoc sub-processes for ultimate flexibility.",
        },
        {
          title: "Agents pivot instantly with external messages and timers",
          text: "During execution, agents can be influenced by events like external messages or timers, enabling on-the-fly adjustments.",
        },
        {
          title: "Event-driven agent reconfiguration",
          text: "Sub-workflows handle new data, guiding the next AI steps.",
        },
        {
          title: "Agents orchestrate sub-workflow",
          text: "A tool doesn't need to be a single tool - it can be a whole subprocess.",
        },
        {
          title: "Multi-agent orchestration",
          text: "Agents orchestrate other agents for streamlined, scalable solutions.",
        },
      ],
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
// How long each caption shows. Keep in step with --ao-slot in the stylesheet.
const CAPTION_MS = 7000;

function Scene({ scene }) {
  if (scene.still) {
    return (
      <span className={styles.shot}>
        <span
          className={clsx(
            styles.still,
            scene.fill && styles.stillFill,
            scene.captions && styles.stillCaptioned
          )}
        >
          <img src={scene.still} alt="" />
        </span>
        {scene.captions && (
          <span
            className={styles.captions}
            style={{ "--ao-count": scene.captions.length }}
          >
            {scene.captions.map((c, i) => (
              <span
                key={c.title}
                className={styles.caption}
                style={{ "--ao-i": i }}
              >
                <span className={styles.captionNo}>{i + 1}</span>
                <span className={styles.captionBody}>
                  <strong>{c.title}</strong>
                  {c.text && <span>{c.text}</span>}
                </span>
              </span>
            ))}
          </span>
        )}
      </span>
    );
  }
  const [width, height] = scene.size;
  const [x, y] = scene.click;
  // Read by the stage, the second screenshot, and the keyframes.
  const vars = {
    "--ao-ratio": `${width} / ${height}`,
    "--ao-zoom": scene.zoom || 100,
    // The second screenshot follows a zoom out, but is never zoomed in.
    "--ao-next-zoom": Math.min(scene.zoom || 100, 100),
    "--ao-up": `${-(scene.up || 0)}%`,
    "--ao-x": `${x}%`,
    "--ao-y": `${y}%`,
  };
  return (
    <span className={styles.shot} style={vars}>
      {/* The stage keeps the screenshot's aspect ratio, so the click stays on
          the same spot of the picture at every size. */}
      <span className={styles.stage}>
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
  // True while the pointer or focus is on the four rows; holds the rotation.
  const [onRows, setOnRows] = useState(false);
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
    if (paused || onRows || !inView) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    // A scene with rotating captions stays long enough to show them all.
    const { captions } = ITEMS[active].scene;
    const dwell = captions ? captions.length * CAPTION_MS : ROTATE_MS;
    const timer = setTimeout(
      () => setActive((active + 1) % ITEMS.length),
      dwell
    );
    return () => clearTimeout(timer);
  }, [active, paused, onRows, inView]);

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
              Agentic orchestration
            </h2>
            <p className={styles.intro}>
              Learn how to build, run, and improve AI agents in your processes.
            </p>
            <ul
              className={styles.features}
              onMouseEnter={() => setOnRows(true)}
              onMouseLeave={() => setOnRows(false)}
              onFocus={() => setOnRows(true)}
              onBlur={() => setOnRows(false)}
            >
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
