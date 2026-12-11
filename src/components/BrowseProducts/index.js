import React, { useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";
import { CATEGORIES, PRODUCTS } from "./products";
import { ICONS } from "./icons";

// Cards are always shown A to Z, whatever order products.js lists them in.
const SORTED_PRODUCTS = [...PRODUCTS].sort((a, b) =>
  a.title.localeCompare(b.title, "en", { sensitivity: "base" })
);

function ProductCard({ product }) {
  const href = useBaseUrl(product.to);
  return (
    <Link to={href} className={styles.card}>
      <div className={styles.cardTop}>
        {ICONS[product.title] ? (
          <svg
            className={styles.icon}
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: ICONS[product.title] }}
          />
        ) : (
          <span />
        )}
        <span className={styles.tag}>{product.category}</span>
      </div>
      <h3 className={styles.cardTitle}>{product.title}</h3>
      <p className={styles.cardText}>{product.description}</p>
    </Link>
  );
}

export default function BrowseProducts() {
  const [category, setCategory] = useState("All");

  const visible = SORTED_PRODUCTS.filter(
    (p) => category === "All" || p.category === category
  );
  const count = (c) =>
    c === "All"
      ? SORTED_PRODUCTS.length
      : SORTED_PRODUCTS.filter((p) => p.category === c).length;

  return (
    <section
      id="browse-documentation"
      className={styles.section}
      aria-labelledby="browse-heading"
    >
      <div className="container">
        <h2 id="browse-heading" className={styles.title}>
          Browse Camunda 8 docs
        </h2>
        <p className={styles.intro}>
          Find the product, API, or deployment guide you need, or filter by
          category.
        </p>
        <div className={styles.pills} role="group" aria-label="Category">
          {["All", ...CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              className={clsx(styles.pill, category === c && styles.pillActive)}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c} <span className={styles.pillCount}>{count(c)}</span>
            </button>
          ))}
        </div>

        {visible.length > 0 ? (
          <div className={styles.grid}>
            {visible.map((p) => (
              <ProductCard key={p.title} product={p} />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>No products match these filters.</p>
        )}
      </div>
    </section>
  );
}
