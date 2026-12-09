import React from "react";
import IconExternalLink from "@theme/Icon/ExternalLink";
import IconEventImg from "@site/docs/components/assets/icon-event.svg";

// Promo banner for events. Styled to match the "Build your first AI agent"
// banner on the agentic orchestration overview page.
export default function EventBanner({
  title,
  description,
  buttonLabel,
  buttonHref,
  note,
}) {
  return (
    <div
      className="build-banner"
      style={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        padding: "28px 32px",
        margin: "32px 0",
        border: "1px solid var(--ifm-color-emphasis-300)",
        borderRadius: "12px",
        background: "var(--ifm-background-surface-color)",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#5148c6",
          backgroundImage:
            "linear-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.07) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
          WebkitMaskImage:
            "linear-gradient(90deg, #000 0%, #000 40%, transparent 85%)",
          maskImage:
            "linear-gradient(90deg, #000 0%, #000 40%, transparent 85%)",
        }}
      ></div>
      <div
        className="build-banner-text"
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: "20px",
          flex: "0 1 60%",
          minWidth: "280px",
          color: "#ffffff",
        }}
      >
        <IconEventImg
          role="img"
          aria-hidden="true"
          width="64"
          height="64"
          style={{ flexShrink: 0, color: "#ffffff" }}
        />
        <div>
          <div
            style={{
              fontSize: "1.25rem",
              fontWeight: 600,
              marginBottom: "4px",
            }}
          >
            {title}
          </div>
          <div style={{ color: "#ffffff" }}>{description}</div>
        </div>
      </div>
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <a
          className="button button--primary button--md button--banner"
          title={buttonLabel}
          href={buttonHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          {buttonLabel} <IconExternalLink />
        </a>
        {note && (
          <span
            style={{ fontSize: "0.8rem", color: "var(--ifm-font-color-base)" }}
          >
            {note}
          </span>
        )}
      </div>
    </div>
  );
}
