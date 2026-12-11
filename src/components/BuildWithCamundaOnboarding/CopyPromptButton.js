import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import AgentIcons from "./AgentIcons";
import styles from "../../pages/build-with-camunda.module.css";

export const AGENT_PROMPT =
  "Read the setup instructions at https://docs.camunda.io/build-with-camunda/prompt.md and follow the steps that fit my machine to set Camunda up for me.";

export default function CopyPromptButton({ prompt = AGENT_PROMPT }) {
  const [state, setState] = useState("idle");
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () => {
    // Runs inside then() so a missing Clipboard API also reports a failure
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(prompt))
      .then(
        () => {
          setState("copied");
          // Same event and keys as the terminal copy buttons. command is a short,
          // stable id, not the prompt text, so wording changes don't split the
          // data. GTM loads only in production builds. Elsewhere dataLayer is a
          // plain array or missing, so the push does nothing.
          window.dataLayer?.push({
            event: "copy_command",
            terminal_title: "Agent prompt",
            command: "agent-prompt",
          });
        },
        () => setState("failed")
      )
      .then(() => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setState("idle"), 2500);
      });
  };

  return (
    <>
      <button
        type="button"
        className={clsx(
          styles.copyPromptButton,
          state === "copied" && styles.copyPromptButtonCopied
        )}
        onClick={copy}
        title={prompt}
      >
        <AgentIcons className={styles.agentIcons} />
        <span className={styles.copyButtonIcons} aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            className={styles.copyIcon}
            width="16"
            height="16"
          >
            <path
              fill="currentColor"
              d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className={styles.successIcon}
            width="16"
            height="16"
          >
            <path
              fill="currentColor"
              d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"
            />
          </svg>
        </span>
        {state === "copied" ? "Copied!" : "Copy prompt"}
      </button>
      <span role="status" className={styles.visuallyHidden}>
        {state === "copied" && "Prompt copied to clipboard"}
        {state === "failed" && "Copy failed. Copy the prompt manually."}
      </span>
    </>
  );
}
