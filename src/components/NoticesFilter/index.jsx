import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.css";

// Product chips. Each chip matches a keyword in the "Products affected" section.
const PRODUCTS = [
  { label: "Orchestration Cluster", keyword: "orchestration cluster" },
  { label: "Zeebe", keyword: "zeebe" },
  { label: "Operate", keyword: "operate" },
  { label: "Tasklist", keyword: "tasklist" },
  { label: "Optimize", keyword: "optimize" },
  { label: "Identity", keyword: "identity" },
  { label: "Web Modeler", keyword: "web modeler" },
  { label: "Connectors", keyword: "connectors" },
  { label: "Hub", keyword: "hub" },
];

const NOTICE_HEADING = 'h2[id^="notice-"], h3[id^="notice-"]';
const SECTION_BOUNDARY = 'h2, details, h3[id^="notice-"]';

// Finds every notice on the page and the elements that belong to it. The
// notices stay in the Markdown. This component only hides and shows them.
function collectNotices(root) {
  return Array.from(root.querySelectorAll(NOTICE_HEADING)).map((heading) => {
    const elements = [heading];
    let next = heading.nextElementSibling;
    while (next && !next.matches(SECTION_BOUNDARY)) {
      elements.push(next);
      next = next.nextElementSibling;
    }

    const productsHeading = elements.find((el) =>
      el.matches('[id^="products-affected"]')
    );
    const productsText = (
      productsHeading?.nextElementSibling?.textContent || ""
    ).toLowerCase();

    return {
      elements,
      text: elements
        .map((el) => el.textContent)
        .join(" ")
        .toLowerCase(),
      productsText,
      archived: Boolean(heading.closest("details")),
    };
  });
}

export default function NoticesFilter() {
  const rootRef = useRef(null);
  const noticesRef = useRef([]);
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState(null);
  const [counts, setCounts] = useState({ shown: 0, total: 0 });
  const [availableProducts, setAvailableProducts] = useState([]);

  // Collect the notices once the page content is rendered.
  useEffect(() => {
    const container =
      rootRef.current?.closest(".markdown") || rootRef.current?.parentElement;
    if (!container) return;
    noticesRef.current = collectNotices(container);
    setAvailableProducts(
      PRODUCTS.filter((p) =>
        noticesRef.current.some((n) => n.productsText.includes(p.keyword))
      ).map((p) => p.label)
    );
    setCounts({
      shown: noticesRef.current.length,
      total: noticesRef.current.length,
    });
  }, []);

  const terms = useMemo(
    () => query.toLowerCase().split(/\s+/).filter(Boolean),
    [query]
  );

  // Hide the notices that don't match. Runs only in the browser.
  useEffect(() => {
    const notices = noticesRef.current;
    if (notices.length === 0) return;

    const keyword = PRODUCTS.find((p) => p.label === product)?.keyword;
    const filtering = terms.length > 0 || Boolean(keyword);
    let shown = 0;
    let archivedShown = 0;

    notices.forEach((notice) => {
      const matches =
        terms.every((term) => notice.text.includes(term)) &&
        (!keyword || notice.productsText.includes(keyword));
      notice.elements.forEach((el) => {
        el.hidden = !matches;
      });
      if (matches) {
        shown += 1;
        if (notice.archived) archivedShown += 1;
      }
    });

    // Show the archive when a match is inside it, and hide it when nothing is.
    const archive = notices
      .find((n) => n.archived)
      ?.elements[0].closest("details");
    if (archive) {
      archive.hidden = filtering && archivedShown === 0;
      if (filtering && archivedShown > 0) archive.open = true;
    }

    setCounts({ shown, total: notices.length });
  }, [terms, product]);

  const clear = () => {
    setQuery("");
    setProduct(null);
  };
  const filtering = terms.length > 0 || Boolean(product);

  return (
    <div className={styles.filter} ref={rootRef}>
      <input
        type="search"
        className={styles.input}
        placeholder="Search by CVE, product, or keyword"
        aria-label="Search security notices"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      {availableProducts.length > 0 && (
        <div
          className={styles.chips}
          role="toolbar"
          aria-label="Filter notices by product"
        >
          {availableProducts.map((label) => (
            <button
              key={label}
              type="button"
              className={`${styles.chip} ${
                product === label ? styles.chipActive : ""
              }`}
              aria-pressed={product === label}
              onClick={() => setProduct(product === label ? null : label)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <p className={styles.status} role="status" aria-live="polite">
        {filtering ? `Showing ${counts.shown} of ${counts.total} notices.` : ""}
        {filtering && counts.shown === 0 && " No notices match your search."}
        {filtering && (
          <button type="button" className={styles.clear} onClick={clear}>
            Clear filters
          </button>
        )}
      </p>
    </div>
  );
}
