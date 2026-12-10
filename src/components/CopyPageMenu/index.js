import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { useLocation } from "@docusaurus/router";
import { useDoc, useDocsVersion } from "@docusaurus/plugin-content-docs/client";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import {
  markdownUrlFor,
  hasMarkdown,
  aiChatUrl,
  askAiQuery,
  pageLinkOptions,
  mcpOptions,
} from "./urls";
import { docVersionId, trackPageOption } from "./tracking";
import { claudeIcon, mcpIcon, openaiIcon, vscodeIcon } from "./brandIcons";
import styles from "./styles.module.css";

const svgProps = {
  xmlns: "http://www.w3.org/2000/svg",
  width: "14",
  height: "14",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

const copyIcon = (
  <svg {...svgProps}>
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </svg>
);
const checkIcon = (
  <svg {...svgProps}>
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);
const markdownIcon = (
  <svg {...svgProps}>
    <rect x="2" y="5" width="20" height="14" rx="2"></rect>
    <polyline points="6 15 6 9 9 12 12 9 12 15"></polyline>
    <line x1="17" y1="9" x2="17" y2="15"></line>
    <polyline points="15 13 17 15 19 13"></polyline>
  </svg>
);
const sparkleIcon = (
  <svg {...svgProps}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"></path>
    <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"></path>
  </svg>
);
const chevron = (
  <svg {...svgProps} width="12" height="12">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

// DocBreadcrumbs is also rendered on generated category index pages, which
// have a docs version but no doc context, so avoid useDoc() here.
function useVersion() {
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useDocsVersion();
  } catch {
    return undefined;
  }
}

// Category index pages have a docs version but no doc, so useDoc() throws.
function useDocMetadata() {
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useDoc().metadata;
  } catch {
    return undefined;
  }
}

const mcpIcons = {
  "mcp-vscode": vscodeIcon,
  "mcp-claude-code": claudeIcon,
  "mcp-codex": openaiIcon,
};

const linkIcon = (
  <svg {...svgProps}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
  </svg>
);

async function fetchMarkdown(mdUrl) {
  const res = await fetch(mdUrl, { headers: { Accept: "text/markdown" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// Text of the rendered doc body, used when there is no .md file (for example
// in `npm start` or on generated pages). Leaves out the footer (feedback, edit
// link, tags), prev/next links and breadcrumbs that sit around it in <article>.
function renderedPageText() {
  return (
    document.querySelector("article .theme-doc-markdown") ??
    document.querySelector("article")
  )?.innerText;
}

// Safari drops the user-gesture permission if anything is awaited before the
// clipboard write, so hand ONE pending promise to a ClipboardItem. The
// plain-text fallback is resolved inside that promise rather than starting a
// second write after the fetch has failed. Returns whether the fallback was
// used.
async function copyPage(mdUrl) {
  let usedFallback = false;
  const text = fetchMarkdown(mdUrl).catch((err) => {
    const fallback = renderedPageText();
    if (!fallback) throw err;
    usedFallback = true;
    return fallback;
  });
  if (window.ClipboardItem && navigator.clipboard?.write) {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/plain": text.then((t) => new Blob([t], { type: "text/plain" })),
      }),
    ]);
  } else {
    await navigator.clipboard.writeText(await text);
  }
  return usedFallback;
}

export default function CopyPageMenu() {
  const { pathname } = useLocation();
  const version = useVersion();
  const docMetadata = useDocMetadata();
  // Generated category index pages have no doc (so no .md export), and neither
  // do API specification pages.
  const markdownAvailable = Boolean(docMetadata) && hasMarkdown(pathname);
  const versionLabel = version?.label;
  const {
    siteConfig: { baseUrl, customFields = {} },
  } = useDocusaurusContext();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(null); // "copied" | "copiedText" | "error"
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Close the menu when navigating to another page.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onMouseDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const flash = (next) => {
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(null), 2000);
  };

  const getMdUrl = () => markdownUrlFor(pathname, window.location.origin);
  // Pages without a generated .md (API specifications) share the HTML page.
  const getAiPageUrl = () =>
    markdownAvailable ? getMdUrl() : `${window.location.origin}${pathname}`;

  const track = (action, extra) =>
    trackPageOption(action, docVersionId(version?.version), extra);

  const handleCopy = async () => {
    setOpen(false);
    try {
      const usedFallback = await copyPage(getMdUrl());
      flash(usedFallback ? "copiedText" : "copied");
      // rendered_text on a page that should have a .md file means the
      // Markdown export is missing, so this also works as a health signal.
      track("copy_page", {
        outcome: usedFallback ? "rendered_text" : "markdown",
      });
    } catch (err) {
      console.error("Failed to copy page:", err);
      flash("error");
      track("copy_page", { outcome: "error" });
    }
  };

  const handleCopyText = async (text, status) => {
    setOpen(false);
    try {
      await navigator.clipboard.writeText(text);
      flash(status);
    } catch (err) {
      console.error("Failed to copy:", err);
      flash("error");
    }
  };

  const openExternal = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  const onMenuKeyDown = (e) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll('[role="menuitem"]') ?? []
    );
    const index = items.indexOf(document.activeElement);
    let next = null;
    if (e.key === "ArrowDown") next = items[(index + 1) % items.length];
    if (e.key === "ArrowUp")
      next = items[(index - 1 + items.length) % items.length];
    if (e.key === "Home") next = items[0];
    if (e.key === "End") next = items[items.length - 1];
    if (next) {
      e.preventDefault();
      next.focus();
    }
  };

  const toggle = () => {
    if (!open) track("menu_open");
    setOpen((v) => !v);
  };

  const label =
    status === "copied"
      ? "Copied!"
      : status === "copiedLink"
        ? "Link copied!"
        : status === "copiedText"
          ? "Copied!"
          : status === "error"
            ? "Copy failed"
            : "Copy page";

  const linkItems = version
    ? pageLinkOptions({
        pathname,
        baseUrl,
        versionName: version.version,
        isLast: version.isLast,
        versionLabel,
        customFields,
      }).map((o) => ({
        key: o.key,
        action: `copy_link_${o.key}`,
        icon: linkIcon,
        label: o.label,
        badge: o.badge,
        description: o.description,
        url: o.url,
        onClick: () => handleCopyText(o.url, "copiedLink"),
      }))
    : [];

  const mcpItems = mcpOptions().map((o) => ({
    key: o.key,
    action: o.key.replace(/-/g, "_"),
    icon: mcpIcons[o.key] || mcpIcon,
    label: o.label,
    description: o.description,
    separator: o.key === "mcp",
    onClick: () =>
      o.action === "open"
        ? openExternal(o.value)
        : handleCopyText(o.value, "copiedText"),
  }));

  const menuItems = [
    ...(markdownAvailable
      ? [
          {
            key: "markdown",
            action: "view_markdown",
            icon: markdownIcon,
            label: "View as Markdown",
            onClick: () => openExternal(getMdUrl()),
          },
        ]
      : []),
    {
      key: "ask-ai",
      action: "ask_ai",
      separator: true,
      icon: sparkleIcon,
      label: "Ask AI about this page",
      onClick: () => {
        setOpen(false);
        window.Kapa?.open?.({
          query: askAiQuery(window.location.href, versionLabel),
          submit: true,
        });
      },
    },
    {
      key: "claude",
      action: "open_claude",
      icon: claudeIcon,
      label: "Open in Claude",
      onClick: () =>
        openExternal(aiChatUrl("claude", getAiPageUrl(), versionLabel)),
    },
    {
      key: "chatgpt",
      action: "open_chatgpt",
      icon: openaiIcon,
      label: "Open in ChatGPT",
      onClick: () =>
        openExternal(aiChatUrl("chatgpt", getAiPageUrl(), versionLabel)),
    },
    ...mcpItems,
    // Page links last, as their own group.
    ...linkItems.map((item, i) => ({ ...item, separator: i === 0 })),
  ];

  return (
    <div className={styles.root} ref={rootRef}>
      <div className={styles.group}>
        <button
          type="button"
          className={clsx("doc-page-action", styles.primary)}
          onClick={handleCopy}
        >
          {["copied", "copiedText", "copiedLink"].includes(status)
            ? checkIcon
            : copyIcon}
          <span aria-live="polite">{label}</span>
        </button>
        <button
          type="button"
          ref={buttonRef}
          className={clsx("doc-page-action", styles.toggle)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="More page actions"
          onClick={toggle}
        >
          {chevron}
        </button>
      </div>
      {open && (
        <ul
          className={styles.menu}
          role="menu"
          ref={menuRef}
          onKeyDown={onMenuKeyDown}
        >
          {menuItems.map((item, i) => (
            <li
              key={item.key}
              role="none"
              className={item.separator && i > 0 ? styles.separator : undefined}
            >
              <button
                type="button"
                role="menuitem"
                className="doc-page-action__menu-item"
                onClick={() => {
                  // The menu unmounts on activation; keep the keyboard
                  // position by returning focus to the toggle first.
                  buttonRef.current?.focus();
                  // Counts the selection, not the result: "Open in…" items
                  // leave the site, so their outcome can't be measured here.
                  track(item.action);
                  item.onClick();
                }}
                // autoFocus only runs on mount, so re-renders (for example when the
                // copy status timer clears) do not steal focus back.
                autoFocus={i === 0}
              >
                <span
                  className="doc-page-action__menu-item-icon"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="doc-page-action__menu-item-body">
                  <span className="doc-page-action__menu-item-label">
                    {item.label}
                    {item.badge && (
                      <span className="doc-page-action__menu-item-badge">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  {item.description && (
                    <span className="doc-page-action__menu-item-desc">
                      {item.description}
                    </span>
                  )}
                  {item.url && (
                    <span className="doc-page-action__menu-item-url">
                      {item.url.replace(/^https?:\/\//, "")}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
