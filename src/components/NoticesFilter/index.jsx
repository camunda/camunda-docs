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

const isNoticeHeading = (el) =>
  /^H[23]$/.test(el.tagName) && /^notice-[0-9]+$/.test(el.id);
const isBoundary = (el) => el.matches("h2, details") || isNoticeHeading(el);

// Finds every notice on the page and the elements that belong to it. The
// notices stay in the Markdown. This component only hides and shows them.
function collectNotices(root) {
  return Array.from(root.querySelectorAll("h2, h3"))
    .filter(isNoticeHeading)
    .map((heading) => {
      const elements = [heading];
      let next = heading.nextElementSibling;
      while (next && !isBoundary(next)) {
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

// Hides an element with both the attribute and an inline style, so theme CSS
// that sets display can't keep it visible.
function setHidden(el, hidden) {
  el.hidden = hidden;
  el.style.display = hidden ? "none" : "";
}

// Hides the right-hand and mobile table of contents entries for hidden notices.
function syncToc(hiddenIds) {
  document
    .querySelectorAll('.table-of-contents a[href^="#"]')
    .forEach((link) => {
      const item = link.closest("li");
      if (!item) return;
      const id = decodeURIComponent(link.getAttribute("href").slice(1));
      setHidden(item, hiddenIds.has(id));
    });
}

export default function NoticesFilter({ children }) {
  const rootRef = useRef(null);
  const noticesRef = useRef([]);
  const containerRef = useRef(null);
  const hiddenIdsRef = useRef(new Set());
  const filterRanRef = useRef(false);
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState(null);
  const [counts, setCounts] = useState({ shown: 0, total: 0 });
  const [availableProducts, setAvailableProducts] = useState([]);

  // Prefill the search box from the ?q= query, for example from a link on the
  // home page.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setQuery(q);
  }, []);

  // Collect the notices once the page content is rendered.
  useEffect(() => {
    const container =
      rootRef.current?.closest(".markdown") || rootRef.current?.parentElement;
    if (!container) return;
    containerRef.current = container;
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

  // While the filter is sticky, it covers the top of the viewport. Leave room
  // for it above each notice heading, so TOC and #notice-N links don't scroll
  // the heading underneath it.
  useEffect(() => {
    const root = rootRef.current;
    const container = root?.closest(".markdown");
    if (!root || !container) return;
    let firstRun = true;

    const update = () => {
      const style = getComputedStyle(root);
      const stuck = style.position === "sticky";
      const margin = stuck
        ? `${parseFloat(style.top) + root.offsetHeight + 8}px`
        : "";
      container
        .querySelectorAll('h2[id^="notice-"], h3[id^="notice-"]')
        .forEach((heading) => {
          heading.style.scrollMarginTop = margin;
        });

      // A link that opened the page already scrolled before the margin existed.
      if (firstRun && stuck && window.location.hash) {
        const target = document.getElementById(
          decodeURIComponent(window.location.hash.slice(1))
        );
        if (target && container.contains(target)) target.scrollIntoView();
      }
      firstRun = false;
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      container
        .querySelectorAll('h2[id^="notice-"], h3[id^="notice-"]')
        .forEach((heading) => {
          heading.style.scrollMarginTop = "";
        });
    };
  }, []);

  // The mobile TOC and route changes re-render TOC entries, so reapply.
  useEffect(() => {
    let frame = null;
    const observer = new MutationObserver(() => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        syncToc(hiddenIdsRef.current);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      syncToc(new Set());
    };
  }, []);

  const terms = useMemo(
    () => query.toLowerCase().split(/\s+/).filter(Boolean),
    [query]
  );

  // Hide the notices that don't match. Runs only in the browser.
  useEffect(() => {
    if (noticesRef.current.length === 0) return;
    // Collect again on every run. React can replace elements such as code
    // blocks after the first collection, and replaced elements would stay visible.
    const notices = containerRef.current
      ? collectNotices(containerRef.current)
      : noticesRef.current;

    const keyword = PRODUCTS.find((p) => p.label === product)?.keyword;
    const filtering = terms.length > 0 || Boolean(keyword);
    let shown = 0;
    let archivedShown = 0;
    let firstShown = null;
    const hiddenIds = new Set();

    notices.forEach((notice) => {
      const matches =
        terms.every((term) => notice.text.includes(term)) &&
        (!keyword || notice.productsText.includes(keyword));
      notice.elements.forEach((el) => setHidden(el, !matches));
      if (!matches) hiddenIds.add(notice.elements[0].id);
      if (matches) {
        shown += 1;
        firstShown = firstShown || notice.elements[0];
        if (notice.archived) archivedShown += 1;
      }
    });

    // Show the archive when a match is inside it, and hide it when nothing is.
    const archive = notices
      .find((n) => n.archived)
      ?.elements[0].closest("details");
    if (archive) {
      const archiveHidden = filtering && archivedShown === 0;
      setHidden(archive, archiveHidden);
      if (filtering && archivedShown > 0) archive.open = true;

      // Also hide the archive heading, its intro, and its TOC entry.
      let el = containerRef.current?.querySelector("#notices-before-2026");
      while (el && el !== archive) {
        setHidden(el, archiveHidden);
        el = el.nextElementSibling;
      }
      if (archiveHidden) hiddenIds.add("notices-before-2026");
    }

    hiddenIdsRef.current = hiddenIds;
    syncToc(hiddenIds);

    setCounts({ shown, total: notices.length });

    // The list just changed under the reader. While the filter is stuck to the
    // top of the page, jump to the first match, so it isn't left behind the
    // filter or far below the new, shorter list.
    const userChange = filterRanRef.current;
    filterRanRef.current = true;
    const root = rootRef.current;
    if (userChange && root && firstShown) {
      requestAnimationFrame(() => {
        const style = getComputedStyle(root);
        const stuck =
          style.position === "sticky" &&
          root.getBoundingClientRect().top <= parseFloat(style.top) + 1;
        if (!stuck) return;
        firstShown.style.scrollMarginTop = `${
          parseFloat(style.top) + root.offsetHeight + 8
        }px`;
        firstShown.scrollIntoView();
      });
    }
  }, [terms, product]);

  const clear = () => {
    setQuery("");
    setProduct(null);
  };
  const filtering = terms.length > 0 || Boolean(product);

  return (
    <div className={styles.filter} ref={rootRef}>
      {children}
      <div className={styles.inner}>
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
          {filtering
            ? `Showing ${counts.shown} of ${counts.total} notices.`
            : ""}
          {filtering && counts.shown === 0 && " No notices match your search."}
          {filtering && (
            <button type="button" className={styles.clear} onClick={clear}>
              Clear filters
            </button>
          )}
        </p>
      </div>
    </div>
  );
}
