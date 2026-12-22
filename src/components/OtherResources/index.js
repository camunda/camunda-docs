import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";

// Links to Camunda sites outside the docs. The URLs match the Help menu in
// docusaurus.config.js. The card on the right shows one resource at a time
// (art, cardTitle, cardText, cta) and moves down the list on a timer.
const RESOURCES = [
  {
    title: "Academy",
    art: "academy",
    cardTitle: "Learn with Camunda Academy",
    cardText:
      "Learn and get certified in Camunda 8 with free, hands-on courses.",
    cta: "Go to Academy",
    text: "Learn and get certified in Camunda 8 with free, hands-on courses.",
    href: "https://academy.camunda.com/",
    icon: "M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6",
  },
  {
    title: "Marketplace",
    art: "marketplace",
    cardTitle: "Reuse what others built",
    cardText:
      "Find connectors, blueprints, and other resources for your processes.",
    cta: "Browse Marketplace",
    text: "Find connectors, blueprints, and other resources for your processes.",
    href: "https://marketplace.camunda.com/",
    icon: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  },
  {
    title: "Success",
    art: "success",
    cardTitle: "Camunda Success Center",
    cardText: "Find answers, get help, and manage your support cases.",
    cta: "Open the Success Center",
    text: "Find answers, get help, and manage your support cases.",
    href: "https://success.camunda.com/customersuccesscenter/s/",
    icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6",
  },
  {
    title: "Support",
    art: "support",
    cardTitle: "Get help from Support",
    cardText:
      "Find out how to raise a support request and what to expect, in the enterprise support guide.",
    cta: "Read the support guide",
    // Text link shown next to the button.
    extra: {
      label: "Get the diagnostics script",
      to: "/docs/self-managed/deployment/helm/operational-tasks/diagnostics/",
    },
    text: "Get help from Camunda support, and the enterprise support guide.",
    href: "https://camunda.com/services/enterprise-support-guide/",
    icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6",
  },
];

const ROTATE_MS = 5000;

// Academy: a screenshot of the course catalog, with certification and
// knowledge badges across its bottom left corner. Largest badges first.
const ACADEMY_BADGES = [
  "professional",
  "associate",
  "bpmn",
  "agentic",
  "developer",
];

function AcademyArt() {
  const base = useBaseUrl("/img/academy/");
  return (
    <>
      <span className={styles.shot}>
        <img src={`${base}academy-courses.webp`} alt="" />
      </span>
      <span className={styles.badges}>
        {ACADEMY_BADGES.map((name) => (
          <img key={name} src={`${base}badge-${name}.webp`} alt="" />
        ))}
      </span>
    </>
  );
}

// Marketplace: a screenshot of the listings page, with listing icons as tiles
// across its bottom left corner.
const MARKETPLACE_ICONS = [
  "ai-agent-chat",
  "email-agent",
  "api-orchestration",
  "car-rental",
  "ci-cd",
];

function MarketplaceArt() {
  const base = useBaseUrl("/img/marketplace/");
  return (
    <>
      <span className={styles.shot}>
        <img src={`${base}marketplace-listings.webp`} alt="" />
      </span>
      <span className={styles.apps}>
        {MARKETPLACE_ICONS.map((name) => (
          <i key={name}>
            <img src={`${base}listing-${name}.webp`} alt="" />
          </i>
        ))}
      </span>
    </>
  );
}

// Success: a screenshot of the Success Center resources, with some of its
// icons as tiles across the bottom left corner.
const SUCCESS_ICONS = [
  "my-camunda",
  "success-collective",
  "help-center",
  "forum",
  "roadmap",
];

function SuccessArt() {
  const base = useBaseUrl("/img/success/");
  return (
    <>
      <span className={styles.shot}>
        <img src={`${base}success-center.webp`} alt="" />
      </span>
      <span className={styles.apps}>
        {SUCCESS_ICONS.map((name) => (
          <i key={name}>
            <img src={`${base}tile-${name}.webp`} alt="" />
          </i>
        ))}
      </span>
    </>
  );
}

// Support: the top of the support guide, with some of its topics as labels
// across the bottom left corner.
const SUPPORT_TOPICS = ["Issue types", "Priority level", "Phone support"];

function SupportArt() {
  const base = useBaseUrl("/img/support/");
  return (
    <>
      <span className={clsx(styles.shot, styles.shotFit)}>
        <img src={`${base}support-guide.webp`} alt="" />
      </span>
      <span className={styles.topics}>
        {SUPPORT_TOPICS.map((topic) => (
          <i key={topic}>{topic}</i>
        ))}
      </span>
    </>
  );
}

function Art({ type }) {
  if (type === "academy") return <AcademyArt />;
  if (type === "marketplace") return <MarketplaceArt />;
  if (type === "success") return <SuccessArt />;
  return <SupportArt />;
}

function Resource({ item, active, onSelect }) {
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
          <Link href={item.href} title={`${item.title}: ${item.text}`}>
            {item.title}
          </Link>
        </h3>
        <p className={styles.featureText}>{item.text}</p>
      </div>
    </li>
  );
}

function Extra({ extra }) {
  return (
    <Link
      className={styles.extraLink}
      to={useBaseUrl(extra.to)}
      title={`${extra.label}: open the Helm chart diagnostics page`}
    >
      {extra.label} <span aria-hidden="true">→</span>
    </Link>
  );
}

export default function OtherResources() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef(null);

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
      () => setActive((active + 1) % RESOURCES.length),
      ROTATE_MS
    );
    return () => clearTimeout(timer);
  }, [active, paused, inView]);

  const current = RESOURCES[active];

  return (
    <section className={styles.section} aria-labelledby="other-resources">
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
            <h2 id="other-resources" className={styles.title}>
              Camunda resources
            </h2>
            <p className={styles.intro}>
              Get help, learn, and find more to build with beyond the docs.
            </p>
            <ul className={styles.features}>
              {RESOURCES.map((r, i) => (
                <Resource
                  key={r.title}
                  item={r}
                  active={i === active}
                  onSelect={() => setActive(i)}
                />
              ))}
            </ul>
          </div>
          {/* The key restarts the fade-in each time the resource changes. */}
          <div className={styles.card} key={current.title}>
            <div className={styles.art} aria-hidden="true">
              <Art type={current.art} />
            </div>
            <div className={styles.cardBody}>
              <h3 className={styles.cardTitle}>{current.cardTitle}</h3>
              <p className={styles.cardText}>{current.cardText}</p>
              <div className={styles.actions}>
                <Link
                  className={styles.button}
                  href={current.href}
                  title={`${current.cta}: ${current.title}`}
                >
                  {current.cta} <span aria-hidden="true">→</span>
                </Link>
                {current.extra && <Extra extra={current.extra} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
