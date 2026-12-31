import React, { useEffect, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";
import { PROMOS } from "../../data/promos";

const ROTATE_MS = 8000;

function isActive(promo, now) {
  const start = promo.start ? new Date(`${promo.start}T00:00:00`) : null;
  const end = promo.end ? new Date(`${promo.end}T23:59:59`) : null;
  return (!start || now >= start) && (!end || now <= end);
}

function Cta({ cta, title }) {
  const href = useBaseUrl(cta.url);
  return (
    <Link
      className={styles.cta}
      to={href}
      title={`${cta.label}: ${title}`}
      aria-label={`${cta.label}: ${title}`}
    >
      {cta.label}
      <svg
        width="16"
        height="16"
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
    </Link>
  );
}

export default function PromoBanner() {
  const [items, setItems] = useState(() =>
    PROMOS.filter((p) => isActive(p, new Date()))
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Re-check dates in the browser, so a banner scheduled to start or end
  // changes without waiting for a new build.
  useEffect(() => {
    setItems(PROMOS.filter((p) => isActive(p, new Date())));
  }, []);

  const count = items.length;
  useEffect(() => {
    if (count < 2 || paused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % count),
      ROTATE_MS
    );
    return () => clearInterval(timer);
  }, [count, paused]);

  if (count === 0) return null;
  const current = index % count;

  return (
    <section
      className={styles.banner}
      aria-label="Promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {items.map((p, i) => (
        <div
          key={p.id}
          className={clsx(
            styles.glow,
            styles[`glow_${p.accent || "purple"}`],
            i === current && styles.glowOn
          )}
          aria-hidden="true"
        />
      ))}
      <div className={clsx("container", styles.inner)}>
        <div className={styles.slides}>
          {items.map((p, i) => (
            <div
              key={p.id}
              className={clsx(styles.slide, i === current && styles.slideOn)}
              aria-hidden={i !== current}
            >
              <span className={styles.tag} title={`Category: ${p.tag}`}>
                {p.tag}
              </span>
              <div className={styles.copy}>
                <strong className={styles.title}>{p.title}</strong>
                <span className={styles.text}>{p.text}</span>
              </div>
              <span className={styles.ctaWrap} inert={i !== current}>
                <Cta cta={p.cta} title={p.title} />
              </span>
            </div>
          ))}
        </div>
        {count > 1 && (
          <div
            className={styles.dots}
            role="group"
            aria-label="Choose promotion"
          >
            {items.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={clsx(styles.dot, i === current && styles.dotOn)}
                aria-label={`Show ${p.title}`}
                title={`Show ${p.title}`}
                aria-pressed={i === current}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
