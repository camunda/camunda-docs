import React from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";
import agentImg from "../../../docs/reference/img/whats-new-agent-monitoring.png";
import processosImg from "../../../docs/components/process-os-harness/img/builder-task-in-modeler.png";
import hubImg from "../../../docs/reference/img/whats-new-hub.png";
import regionsImg from "../../../docs/self-managed/concepts/multi-region/img/multi-region-overview.png";
import tenantsImg from "../../../docs/self-managed/concepts/multi-tenancy/img/tenancy-models-comparison.png";
import designImg from "../../../docs/reference/img/whats-new-design.png";

// Highlights from "What's new in Camunda 8.10". Update this list and VERSION
// when a new version ships.
const VERSION = "8.10";
const BASE = "/docs/reference/announcements-release-notes/8100/";

const HIGHLIGHTS = [
  {
    title: "Agentic orchestration",
    description:
      "Live agent state, tool calls, and conversation history, plus testing, auditability, and control-plane monitoring.",
    to: `${BASE}whats-new-in-810/#agentic-orchestration`,
    image: agentImg,
  },
  {
    title: "ProcessOS",
    description:
      "Discover existing processes, re-engineer them against outcomes, and generate executable Camunda solutions.",
    to: `${BASE}whats-new-in-810/#processos`,
    image: processosImg,
  },
  {
    title: "Camunda Hub",
    description:
      "One place to build, govern, and run process solutions. It replaces Web Modeler and Console.",
    to: `${BASE}whats-new-in-810/#camunda-hub`,
    image: hubImg,
  },
  {
    title: "Multi-region resilience",
    description:
      "Replicate process state synchronously across regions, so losing a region costs no committed data.",
    to: `${BASE}whats-new-in-810/#multi-region-resilience`,
    image: regionsImg,
  },
  {
    title: "Physical tenant isolation",
    description:
      "Per-tenant APIs, web apps, roles, and identity provider selection. Logical multi-tenancy is officially supported on SaaS.",
    to: `${BASE}whats-new-in-810/#strong-tenant-isolation-via-physical-tenants`,
    image: tenantsImg,
    // Crop to the middle "Physical tenant" part of the comparison diagram.
    crop: { zoom: 1.9, origin: "50% 0", position: "50% 0" },
  },
  {
    title: "Camunda design system",
    description:
      "A new look and a persistent sidebar across all components, with clear context and better accessibility.",
    to: `${BASE}whats-new-in-810/#camunda-design-system`,
    image: designImg,
  },
];

function Highlight({ item }) {
  return (
    <Link
      to={useBaseUrl(item.to)}
      className={styles.card}
      title={`Read more: ${item.title}`}
      aria-label={`${item.title}: ${item.description}`}
    >
      <div className={styles.shot}>
        <span className={styles.shotFrame}>
          <img
            src={item.image}
            alt=""
            loading="lazy"
            style={
              item.crop && {
                "--shot-zoom": item.crop.zoom,
                "--shot-origin": item.crop.origin,
                "--shot-pos": item.crop.position,
              }
            }
          />
        </span>
      </div>
      <div className={styles.cardBody}>
        <h3 className={styles.cardTitle}>{item.title}</h3>
        <p className={styles.cardText}>{item.description}</p>
      </div>
    </Link>
  );
}

const ROTATE_MS = 8000;

function Carousel({ children }) {
  const trackRef = React.useRef(null);
  const rootRef = React.useRef(null);
  const [inView, setInView] = React.useState(false);
  const [state, setState] = React.useState({ active: 0, pages: 1 });
  const [paused, setPaused] = React.useState(false);

  // One step is one card plus the gap. The number of dots is the number of
  // positions the row can scroll to, so it changes with the cards in view.
  const stepOf = (el) => {
    const card = el.firstElementChild;
    if (!card) return 0;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return card.offsetWidth + gap;
  };

  const update = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const step = stepOf(el);
    if (!step) return;
    const last = Math.max(
      0,
      Math.round((el.scrollWidth - el.clientWidth) / step)
    );
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    const active = atEnd
      ? last
      : Math.min(last, Math.round(el.scrollLeft / step));
    setState((prev) =>
      prev.active === active && prev.pages === last + 1
        ? prev
        : { active, pages: last + 1 }
    );
  }, []);

  React.useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const goTo = (i) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * stepOf(el), behavior: "smooth" });
  };

  // The carousel only starts once it is scrolled into view, and stops again
  // when it leaves the screen.
  React.useEffect(() => {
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

  // Advance on a timer, wrapping back to the start. Runs only while the
  // carousel is on screen, pauses while the pointer or keyboard focus is
  // inside, and is off for reduced-motion users. The timer restarts after any
  // move, including a manual one.
  const { active, pages } = state;
  React.useEffect(() => {
    if (pages < 2 || paused || !inView) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const timer = setTimeout(() => goTo((active + 1) % pages), ROTATE_MS);
    return () => clearTimeout(timer);
  }, [active, pages, paused, inView]);

  return (
    <div
      ref={rootRef}
      className={styles.carousel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className={styles.track}
        ref={trackRef}
        onScroll={update}
        role="group"
        aria-roledescription="carousel"
        aria-label="Highlights"
      >
        {children}
      </div>
      {state.pages > 1 && (
        <div className={styles.dots} role="group" aria-label="Choose position">
          {Array.from({ length: state.pages }, (_, i) => (
            <button
              key={i}
              type="button"
              className={clsx(styles.dot, i === state.active && styles.dotOn)}
              aria-label={`Show highlights ${i + 1} of ${state.pages}`}
              title={`Show highlights ${i + 1} of ${state.pages}`}
              aria-pressed={i === state.active}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WhatsNewVersion() {
  return (
    <section className={styles.section} aria-labelledby="whats-new-version">
      <div className="container">
        <h2 id="whats-new-version" className={styles.title}>
          What's new in Camunda {VERSION}
        </h2>
        <p className={styles.intro}>
          Upgrading to Camunda {VERSION} delivers significant benefits and keeps
          your installation aligned and ready for future releases.
        </p>
        <div className={styles.links}>
          <Link
            className={styles.button}
            to={useBaseUrl(`${BASE}whats-new-in-810/`)}
            title={`Read what's new in Camunda ${VERSION}`}
            aria-label={`What's new in Camunda ${VERSION}: read the overview of new features`}
          >
            What's new in Camunda {VERSION}
          </Link>
          <Link
            className={styles.button}
            to={useBaseUrl(`${BASE}8100-announcements/`)}
            title={`Read the Camunda ${VERSION} release announcements`}
            aria-label={`${VERSION} release announcements: read the Camunda ${VERSION} announcements`}
          >
            {VERSION} release announcements
          </Link>
          <Link
            className={styles.button}
            to={useBaseUrl(`${BASE}8100-release-notes/`)}
            title={`Read the Camunda ${VERSION} release notes`}
            aria-label={`${VERSION} release notes: read the Camunda ${VERSION} release notes`}
          >
            {VERSION} release notes
          </Link>
        </div>
        <Carousel>
          {HIGHLIGHTS.map((h) => (
            <Highlight key={h.title} item={h} />
          ))}
        </Carousel>
      </div>
    </section>
  );
}
