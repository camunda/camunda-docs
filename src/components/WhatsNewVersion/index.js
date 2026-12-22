import React from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";
import hubImg from "../../../docs/reference/img/whats-new-hub.png";
import workspaceImg from "../../../docs/reference/img/whats-new-hub-workspace.png";
import modelerImg from "../../../docs/components/hub/workspace/modeler/img/select-start-event.png";

// Update VERSION, BASE, and the links when a new version ships.
const VERSION = "8.10";
const BASE = "/docs/reference/announcements-release-notes/8100/";

export default function WhatsNewVersion() {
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
              {/* The stage keeps the screenshot's aspect ratio, so the overlays
                  stay on the same spot of the picture at every size. */}
              <span className={styles.stage}>
                <img src={hubImg} alt="" loading="lazy" />
                <span className={styles.cardGlow} />
                <span className={styles.press} />
                <span className={styles.ripple} />
                <span className={styles.next}>
                  <img src={workspaceImg} alt="" loading="lazy" />
                </span>
                <span className={styles.rowGlow} />
                <span className={clsx(styles.ripple, styles.rippleRow)} />
                <span className={clsx(styles.next, styles.modeler)}>
                  <img src={modelerImg} alt="" loading="lazy" />
                </span>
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
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
