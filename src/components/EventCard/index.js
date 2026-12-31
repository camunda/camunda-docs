import React from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";

// Slim strip for the next CamundaCon, in the colors of the "What's new" card. The
// wording and link match the CamundaCon entry in src/data/promos.js. Update
// YEAR, the text, and the link for the next event.
const YEAR = "2027";
const EVENT_URL = "https://camundacon.com/";
const EVENT_DATE = "May 18–20, 2027 · Barcelona";
// Photos from earlier events, shown as a strip at the end of the card.
const PHOTOS = ["talk", "booth", "crowd"];

export default function EventCard() {
  const base = useBaseUrl("/img/camundacon/");
  return (
    <section className={styles.section} aria-labelledby="event-card">
      <div className="container">
        <div className={styles.card}>
          <div className={styles.body}>
            <div className={styles.text}>
              <span className={styles.tag}>Event</span>
              <h2 id="event-card" className={styles.title}>
                CamundaCon {YEAR}
              </h2>
              <p className={styles.date}>{EVENT_DATE}</p>
              <p className={styles.intro}>
                Explore how process re-engineering and agentic orchestration can
                help enterprises rethink operations, connect AI agents with
                people and systems, and turn AI ambition into business impact.
              </p>
            </div>
            <Link
              className={styles.button}
              href={EVENT_URL}
              title={`Register for CamundaCon ${YEAR}`}
              aria-label={`Register now: CamundaCon ${YEAR}`}
            >
              Register now
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={styles.photos} aria-hidden="true">
            {PHOTOS.map((name) => (
              <img
                key={name}
                src={`${base}camundacon-${name}.webp`}
                alt=""
                loading="lazy"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
