import React from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";

// Product screenshots from the Platform overview section on camunda.com. They
// are in static/img/whats-new/ and fade into each other in turn, each with a
// caption that names what it shows.
const SHOTS = [
  { name: "operate-agents", caption: "Agent visibility in Operate" },
  { name: "hub-dashboard", caption: "Business value dashboard" },
  { name: "hub-catalog", caption: "Organization catalog" },
  { name: "hub-workspaces", caption: "Camunda Hub workspaces" },
  { name: "hub-credentials", caption: "Credentials manager" },
];

// Update VERSION, BASE, and the links when a new version ships.
const VERSION = "8.10";
const BASE = "/docs/reference/announcements-release-notes/8100/";

export default function WhatsNewVersion() {
  const shotBase = useBaseUrl("/img/whats-new/");
  return (
    <section className={styles.section} aria-labelledby="whats-new-version">
      <div className="container">
        <div className={styles.hero}>
          <div className={styles.heroText}>
            <h2 id="whats-new-version" className={styles.title}>
              <span className={styles.eyebrow}>What's new in</span> Camunda{" "}
              {VERSION}
            </h2>
            <p className={styles.intro}>
              Upgrading to Camunda {VERSION} delivers significant benefits and
              keeps your installation aligned and ready for future releases.
            </p>
            <div className={styles.links}>
              <Link
                className={clsx(styles.button, styles.buttonPrimary)}
                to={useBaseUrl(`${BASE}whats-new-in-810/`)}
                title={`Read what's new in Camunda ${VERSION}`}
                aria-label={`See what's new in Camunda ${VERSION}: read the overview of new features`}
              >
                See what's new in {VERSION}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div className={styles.heroShot} aria-hidden="true">
            <span className={styles.shotFrame}>
              {SHOTS.map(({ name }) => (
                <img
                  key={name}
                  className={styles.slide}
                  src={`${shotBase}${name}.webp`}
                  alt=""
                  loading="lazy"
                />
              ))}
            </span>
            <span className={styles.captions}>
              {SHOTS.map(({ name, caption }) => (
                <span key={name} className={styles.caption}>
                  {caption}
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
