import React from "react";
import LatestReleases from "../LatestReleases";
import LatestNotices from "../LatestNotices";
import styles from "./styles.module.css";

export default function ReleasesAndNotices() {
  return (
    <section className={styles.section} aria-labelledby="releases-notices">
      <div className="container">
        <div className={styles.card}>
          <h2 id="releases-notices" className={styles.title}>
            Release versions and security notices
          </h2>
          <p className={styles.intro}>
            Keep up to date with the latest Camunda 8 versions and security
            notices.
          </p>
          <div className={styles.grid}>
            <LatestReleases />
            <LatestNotices />
          </div>
        </div>
      </div>
    </section>
  );
}
