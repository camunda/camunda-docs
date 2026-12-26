import React, { useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";
import { CATEGORIES, PRODUCTS } from "./products";

// Filter badges are shown A to Z too, with "All" first.
const SORTED_CATEGORIES = [...CATEGORIES].sort((a, b) =>
  a.localeCompare(b, "en", { sensitivity: "base" })
);

// Cards are always shown A to Z, whatever order products.js lists them in.
const SORTED_PRODUCTS = [...PRODUCTS].sort((a, b) =>
  a.title.localeCompare(b.title, "en", { sensitivity: "base" })
);

function ProductCard({ product }) {
  const href = useBaseUrl(product.to);
  return (
    <Link
      to={href}
      className={styles.card}
      title={`${product.title}: ${product.description}`}
      aria-label={`${product.title}: ${product.description} (${product.category})`}
    >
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
        <div className={styles.panel}>
          <h2 id="browse-heading" className={styles.title}>
            Browse Camunda 8 docs
          </h2>
          <p className={styles.intro}>
            Find the product, API, or deployment guide you need, or filter by
            category.
          </p>
          <div className={styles.pills} role="group" aria-label="Category">
            {["All", ...SORTED_CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                className={clsx(
                  styles.pill,
                  category === c && styles.pillActive
                )}
                aria-pressed={category === c}
                title={
                  category === c && c !== "All"
                    ? `Clear the ${c} filter and show all ${count("All")} products`
                    : `Show ${count(c)} ${c === "All" ? "" : c + " "}products`
                }
                aria-label={`${c}, ${count(c)} products`}
                // Clicking the selected filter again clears it.
                onClick={() => setCategory(category === c ? "All" : c)}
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
      </div>
    </section>
  );
}
