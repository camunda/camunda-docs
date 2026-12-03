/**
 * Interactive components of Find your architecture. Every component reads the
 * same model (`model.js`) through the rules engine (`engine.js`), the same
 * component graph (`graph.js`), and the same choices through the store
 * (`store.ts`).
 *
 * - `GuidedProgress`: the steps, what is chosen, a share link, and reset.
 * - `ChoicePanel`: the questions of a step, or one question.
 * - `ChoiceSummary`: the choices of a step that other pages ask.
 * - `GuidedWhen`: content that applies only to some choices.
 * - `ChosenNote`: a sentence for readers who made some choices.
 * - `FollowsFromChoices`: what a step without a decision needs.
 * - `GuidedNext`: the previous and next page of the flow.
 * - `Recommendation`: the components, topology, storage, and warnings that
 *   the discovery answers lead to.
 * - `YourArchitecture`: the final architecture, with its diagram, its bill of
 *   materials, and the matching reference architectures.
 * - `AllOptions`: the diagram of every option and rule.
 *
 * Every component renders the default view on the server, so the static HTML
 * holds all content and search indexes it. The Markdown export of a page (for
 * LLMs and agents) holds the generated partials that the page passes as
 * children, and the tags become text (`exportMarkdown` in `artifacts.js`).
 *
 * Inputs, buttons, and links carry stable ids and `data-guided-*` attributes,
 * so browser automation doesn't depend on the layout.
 */
import React, { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBrokenLinks from "@docusaurus/useBrokenLinks";
import { useHistory, useLocation } from "@docusaurus/router";
import Mermaid from "@theme/Mermaid";
import {
  useAllDocsData,
  useDocsVersion,
} from "@docusaurus/plugin-content-docs/client";
import model from "./model";
import engine from "./engine";
import graph from "./graph";
import diagrams from "./mermaid";
import docIds from "./docIds.generated.json";
import {
  applySearch,
  choose,
  dismissCleared,
  getSnapshot,
  reset,
  useGuided,
} from "./store";
import styles from "./styles.module.css";

const GUIDED_SEGMENT = "/reference-architecture/guided/";
const FALLBACK_BASE = "/docs/next/self-managed/reference-architecture/guided/";

/** The URL of the guide's folder, and the id of the current page. */
function useGuidedLocation() {
  const { pathname } = useLocation();
  return useMemo(() => {
    const index = pathname.indexOf(GUIDED_SEGMENT);
    const base =
      index < 0
        ? FALLBACK_BASE
        : pathname.slice(0, index + GUIDED_SEGMENT.length);
    const rest =
      index < 0
        ? ""
        : pathname.slice(index + GUIDED_SEGMENT.length).replace(/\/$/, "");
    const page = model.pages.find((p) => p.path === rest);
    return { base, pageId: page?.id };
  }, [pathname]);
}

function pageUrl(base: string, pageId: string) {
  const page = model.pagesById[pageId];
  return `${base}${page.path}/`;
}

type DocLink = { label: string; href: string };

/**
 * Turns a docs path of the model, such as
 * `/components/hub/index.md#anchor`, into the URL of that page in the version
 * that the reader is on. The ids come from `docIds.generated.json`, which the
 * build writes from the front matter of the pages.
 */
function useDocUrl() {
  const version = useDocsVersion();
  const allDocs = useAllDocsData();
  return useMemo(() => {
    const docs =
      allDocs[version.pluginId]?.versions.find(
        (v) => v.name === version.version
      )?.docs ?? [];
    return (href: string) => {
      const [path, hash] = href.split("#");
      const id = (docIds as Record<string, string>)[path];
      const doc = id ? docs.find((d) => d.id === id) : undefined;
      // The site uses trailing slashes.
      const url = (doc?.path ?? path.replace(/\.md$/, "")).replace(/\/?$/, "/");
      return hash ? `${url}#${hash}` : url;
    };
  }, [allDocs, version]);
}

function DocLinks({ links }: { links: DocLink[] }) {
  const docUrl = useDocUrl();
  if (links.length === 0) return null;
  return (
    <>
      {" "}
      See{" "}
      {links.map((link, index) => (
        <React.Fragment key={link.href}>
          {index > 0 && (index === links.length - 1 ? " and " : ", ")}
          <Link to={docUrl(link.href)}>{link.label}</Link>
        </React.Fragment>
      ))}
      .
    </>
  );
}

/**
 * Keeps the query string in step with the choices, so the address bar is
 * always a link to the same architecture, and applies the choices of a link
 * that the reader followed inside the site.
 */
function useUrlSync() {
  const location = useLocation();
  const history = useHistory();
  const { choices, loaded } = useGuided();

  useEffect(() => {
    applySearch(location.search);
  }, [location.search]);

  useEffect(() => {
    if (!loaded) return;
    const current = getSnapshot().choices;
    const search = engine.searchWithChoices(location.search, current);
    if (search !== location.search) {
      history.replace({ ...location, search });
    }
    // Only a change of the choices writes the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choices, loaded]);
}

function ShareButton({ base }: { base: string }) {
  const { choices } = useGuided();
  const [copied, setCopied] = useState(false);
  const href = `${pageUrl(base, "your-architecture")}${engine.searchWithChoices(
    "",
    choices
  )}`;
  const onClick = async () => {
    const url = `${window.location.origin}${href}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy the link to your architecture:", url);
    }
  };
  return (
    <>
      <button
        type="button"
        className="button button--sm button--secondary"
        onClick={onClick}
        data-guided-action="share"
        data-guided-share-url={href}
      >
        Copy link to your architecture
      </button>
      <span role="status" className={styles.status}>
        {copied ? "Link copied" : ""}
      </span>
    </>
  );
}

/**
 * Clears every choice after an in-page confirmation, which keyboard, screen
 * reader, and browser automation users reach like any other control.
 */
function ResetButton() {
  const { choices } = useGuided();
  const empty = Object.keys(choices).length === 0;
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const resetRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  // Where the focus goes once the confirmation closes.
  const focusAfter = useRef<"reset" | "status" | undefined>(undefined);

  useEffect(() => {
    if (confirming) {
      cancelRef.current?.focus();
    } else if (focusAfter.current) {
      (focusAfter.current === "reset" ? resetRef : statusRef).current?.focus();
      focusAfter.current = undefined;
    }
  }, [confirming]);

  const cancel = () => {
    focusAfter.current = "reset";
    setConfirming(false);
  };

  if (confirming) {
    return (
      <div
        role="group"
        aria-labelledby="guided-reset-question"
        className={styles.confirm}
        data-guided-reset-confirmation=""
        onKeyDown={(event) => {
          if (event.key === "Escape") cancel();
        }}
      >
        <span id="guided-reset-question">
          Clear every choice of Find your architecture?
        </span>
        <button
          type="button"
          className="button button--sm button--danger"
          data-guided-action="reset-confirm"
          onClick={() => {
            reset();
            focusAfter.current = "status";
            setConfirming(false);
            setDone(true);
          }}
        >
          Clear every choice
        </button>
        <button
          ref={cancelRef}
          type="button"
          className="button button--sm button--secondary"
          data-guided-action="reset-cancel"
          onClick={cancel}
        >
          Cancel
        </button>
      </div>
    );
  }
  return (
    <>
      <button
        ref={resetRef}
        type="button"
        className="button button--sm button--outline button--secondary"
        data-guided-action="reset"
        onClick={() => {
          setDone(false);
          setConfirming(true);
        }}
        disabled={empty}
      >
        Reset choices
      </button>
      <span
        ref={statusRef}
        role="status"
        tabIndex={-1}
        className={styles.status}
      >
        {done && empty ? "Every choice was cleared" : ""}
      </span>
    </>
  );
}

const STATUS_TEXT = {
  done: "Done",
  open: "To decide",
  info: "Follows from your answers",
};

/**
 * Where the last guided link should land: the heading of its page, or the
 * element of its hash. Set on a plain click, read once the page renders.
 */
let landing: { pathname: string; hash: string } | undefined;

/**
 * A link to a page of the guide. The site scrolls to the top of a new page,
 * above the banners and breadcrumbs, so the reader would start far from the
 * step. A plain click lands on the heading of the page, or on the question of
 * the hash, below the navbar, and moves the focus there. Links opened in a new
 * tab, and back and forward, keep the browser's behavior.
 */
function StepLink(props: React.ComponentProps<typeof Link> & { to: string }) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        const url = new URL(props.to, window.location.href);
        landing = { pathname: url.pathname, hash: url.hash };
      }}
    />
  );
}

function focusTarget(target: HTMLElement) {
  // A question: its checked option, or its first enabled one.
  const input =
    target instanceof HTMLInputElement
      ? target
      : (target.querySelector<HTMLInputElement>("input:checked:enabled") ??
        target.querySelector<HTMLInputElement>("input:enabled"));
  const element = input ?? target;
  if (!input && !element.hasAttribute("tabindex")) {
    element.setAttribute("tabindex", "-1");
  }
  element.focus({ preventScroll: true });
}

/** Scrolls to where the last guided link should land, once its page renders. */
function useLanding() {
  const location = useLocation();
  useEffect(() => {
    if (!landing || landing.pathname !== location.pathname) return;
    const { hash } = landing;
    landing = undefined;
    // Passive effects run after the site's own scroll to the top or the hash.
    const target =
      (hash && document.getElementById(decodeURIComponent(hash.slice(1)))) ||
      document.querySelector<HTMLElement>("article h1");
    if (!target) return;
    const navbar = document.querySelector(".navbar");
    const offset = (navbar?.getBoundingClientRect().height ?? 0) + 16;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - offset,
      behavior: "instant" as ScrollBehavior,
    });
    focusTarget(target);
  }, [location]);
}

/**
 * The steps of the guide, with what the reader chose. Place it once on every
 * guided page, near the top. It shows the steps and their status; the choices
 * are one click away, so the questions of the page stay close to the top.
 */
export function GuidedProgress() {
  useUrlSync();
  useLanding();
  const { base, pageId } = useGuidedLocation();
  const { resolution } = useGuided();
  const steps = engine.progress(resolution);
  const currentStep = pageId ? model.pagesById[pageId]?.step : undefined;
  const decisions = steps.filter((s) => s.status !== "info");
  const done = decisions.filter((s) => s.status === "done").length;
  const chosen = steps.filter((s) => s.selections.length > 0);
  // Only decisions get a number, so the last one matches the count above.
  const numbers = new Map(decisions.map((s, index) => [s.step.id, index + 1]));
  const listRef = useRef<HTMLOListElement>(null);

  // On a narrow screen the steps scroll sideways: show the current one.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!list || !current || list.scrollWidth <= list.clientWidth) return;
    list.scrollLeft =
      current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
  }, [pageId]);

  return (
    <nav
      className={styles.progress}
      aria-label="Find your architecture progress"
      data-guided-progress=""
    >
      <div className={styles.progressHeader}>
        <strong>Find your architecture</strong>
        <span className={styles.progressCount}>
          {done} of {decisions.length} steps decided
        </span>
      </div>
      <ol ref={listRef} className={styles.progressSteps}>
        {steps.map(({ step, status }) => (
          <li
            key={step.id}
            className={clsx(
              styles.progressStep,
              styles[`status-${status}`],
              currentStep === step.id && styles.current
            )}
            data-guided-step-link={step.id}
            data-guided-status={status}
          >
            <StepLink
              to={pageUrl(base, step.page)}
              aria-current={currentStep === step.id ? "step" : undefined}
            >
              <span className={styles.stepMarker} aria-hidden="true">
                {status === "done"
                  ? "✓"
                  : status === "info"
                    ? "i"
                    : numbers.get(step.id)}
              </span>
              <span className={styles.stepTitle}>{step.title}</span>
              <span className={styles.srOnly}> ({STATUS_TEXT[status]})</span>
            </StepLink>
          </li>
        ))}
        <li
          className={clsx(
            styles.progressStep,
            styles.final,
            pageId === "your-architecture" && styles.current
          )}
          data-guided-step-link="your-architecture"
        >
          <StepLink
            to={pageUrl(base, "your-architecture")}
            aria-current={pageId === "your-architecture" ? "step" : undefined}
          >
            <span className={styles.stepMarker} aria-hidden="true">
              ★
            </span>
            <span className={styles.stepTitle}>Your architecture</span>
          </StepLink>
        </li>
      </ol>
      <div className={styles.actions}>
        <details className={styles.choices} data-guided-choices="">
          <summary>Your choices</summary>
          {chosen.length === 0 ? (
            <p>No choices yet.</p>
          ) : (
            <dl>
              {chosen.map(({ step, selections }) => (
                <React.Fragment key={step.id}>
                  <dt>{step.title}</dt>
                  <dd>
                    {selections
                      .map((s) =>
                        s.source === "default" || s.source === "recommended"
                          ? `${s.label} (${s.source})`
                          : s.label
                      )
                      .join(" · ")}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
          )}
        </details>
        <div className={styles.buttons}>
          <ShareButton base={base} />
          <ResetButton />
        </div>
      </div>
    </nav>
  );
}

function ClearedNotice({ questionIds }: { questionIds: string[] }) {
  const { cleared, changed } = useGuided();
  const visible =
    cleared.length > 0 &&
    changed !== undefined &&
    questionIds.includes(changed);
  return (
    <div
      role="status"
      aria-live="polite"
      data-guided-cleared={questionIds.join(" ")}
    >
      {visible && (
        <div className={clsx("alert alert--warning", styles.notice)}>
          <p>Your change cleared later choices that no longer apply:</p>
          <ul>
            {cleared.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
          <button
            type="button"
            className="button button--sm button--secondary"
            data-guided-action="dismiss"
            onClick={dismissCleared}
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

function Question({ questionId }: { questionId: string }) {
  // Stable, because each question is asked on one page only.
  const id = `guided-${questionId}`;
  // The bill of materials links to the question.
  useBrokenLinks().collectAnchor(id);
  const { resolution } = useGuided();
  const state = resolution.questions[questionId];
  const { question } = state;

  if (!state.applicable) {
    return (
      <fieldset
        id={id}
        className={clsx(styles.question, styles.notApplicable)}
        disabled
        data-guided-question={questionId}
        data-guided-applicable="false"
      >
        <legend>{question.label}</legend>
        <p className={styles.reason}>
          Doesn't apply to your choices. {question.notApplicableReason}.
        </p>
      </fieldset>
    );
  }

  return (
    <fieldset
      id={id}
      className={styles.question}
      data-guided-question={questionId}
      data-guided-applicable="true"
      data-guided-value={state.value ?? ""}
      data-guided-source={state.source}
    >
      <legend>{question.label}</legend>
      <div className={styles.options}>
        {state.options.map(({ option, enabled, reasons }) => {
          const inputId = `${id}-${option.id}`;
          const reasonId = `${inputId}-reason`;
          const checked = state.value === option.id;
          return (
            <label
              key={option.id}
              htmlFor={inputId}
              className={clsx(
                styles.option,
                checked && styles.checked,
                !enabled && styles.disabled
              )}
            >
              <input
                type="radio"
                id={inputId}
                name={id}
                value={option.id}
                data-guided-option={option.id}
                checked={checked}
                disabled={!enabled}
                aria-describedby={reasons.length ? reasonId : undefined}
                onChange={() => choose(questionId, option.id)}
                // A default is already checked, so selecting it fires no
                // change: a click confirms it as the reader's choice.
                onClick={() => {
                  if (checked && state.source !== "chosen") {
                    choose(questionId, option.id);
                  }
                }}
              />
              <span className={styles.optionText}>
                <span className={styles.optionLabel}>
                  {option.label}
                  {checked && state.source === "default" && (
                    <span className={styles.badge}>Default</span>
                  )}
                  {checked && state.source === "recommended" && (
                    <span className={styles.badge}>Recommended</span>
                  )}
                  {checked && state.source === "only" && (
                    <span className={styles.badge}>Only option</span>
                  )}
                </span>
                {option.description && (
                  <span className={styles.optionDescription}>
                    {option.description}
                  </span>
                )}
                {questionId === "platform" && (
                  <span
                    className={styles.optionDescription}
                    data-guided-support={option.id}
                  >
                    {graph.platformSupport(option.id)}
                  </span>
                )}
                {reasons.length > 0 && (
                  <span id={reasonId} className={styles.reason}>
                    {reasons.join(". ")}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      {question.concepts && (
        <p className={styles.concepts}>
          <DocLinks links={question.concepts} />
        </p>
      )}
      {state.source === "chosen" && (
        <button
          type="button"
          className={clsx("button button--sm button--link", styles.clear)}
          data-guided-action="clear"
          onClick={() => choose(questionId, undefined)}
        >
          Clear this choice
        </button>
      )}
    </fieldset>
  );
}

/**
 * The yes or no questions of a step, as one group of checkboxes, such as the
 * capabilities. What every architecture includes is shown checked and
 * disabled. Each checkbox keeps the id and data attributes of its question.
 */
function ToggleGroup({ stepId }: { stepId: string }) {
  const step = model.stepsById[stepId];
  const { resolution } = useGuided();
  const docUrl = useDocUrl();
  const brokenLinks = useBrokenLinks();
  // The bill of materials links to each capability.
  step.questions.forEach((questionId) =>
    brokenLinks.collectAnchor(`guided-${questionId}`)
  );
  return (
    <fieldset
      id={`guided-${stepId}`}
      className={styles.question}
      data-guided-step={stepId}
    >
      <legend>{step.label}</legend>
      <div className={styles.options}>
        {(step.always ?? []).map((label, index) => (
          <label
            key={label}
            htmlFor={`guided-${stepId}-always-${index}`}
            className={clsx(styles.option, styles.checked)}
          >
            <input
              type="checkbox"
              id={`guided-${stepId}-always-${index}`}
              checked
              disabled
              readOnly
            />
            <span className={styles.optionText}>
              <span className={styles.optionLabel}>{label}</span>
              <span className={styles.optionDescription}>
                Every architecture includes it.
              </span>
            </span>
          </label>
        ))}
        {step.questions.map((questionId) => {
          const state = resolution.questions[questionId];
          const { question } = state;
          const id = `guided-${questionId}`;
          const checked = state.value === "yes";
          return (
            <label
              key={questionId}
              htmlFor={id}
              className={clsx(styles.option, checked && styles.checked)}
            >
              <input
                type="checkbox"
                id={id}
                name={id}
                data-guided-question={questionId}
                data-guided-option="yes"
                data-guided-value={state.value ?? ""}
                data-guided-source={state.source}
                checked={checked}
                onChange={(event) =>
                  choose(questionId, event.target.checked ? "yes" : "no")
                }
              />
              <span className={styles.optionText}>
                <span className={styles.optionLabel}>{question.label}</span>
                {question.concepts && (
                  <span className={styles.optionDescription}>
                    {question.concepts.map((link, index) => (
                      <React.Fragment key={link.href}>
                        {index > 0 && ", "}
                        <Link to={docUrl(link.href)}>{link.label}</Link>
                      </React.Fragment>
                    ))}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * The choice panel of a step (`step="network"`) or of one question
 * (`question="auth"`). Its children are the generated options and rules of the
 * question, as text: shown collapsed, and part of the Markdown export.
 */
export function ChoicePanel({
  step,
  question,
  children,
}: {
  step?: string;
  question?: string;
  children?: React.ReactNode;
}) {
  const questionIds = question
    ? [question]
    : step
      ? model.stepsById[step].questions
      : [];
  return (
    <section
      className={styles.panel}
      aria-label={`Your choice: ${
        step
          ? model.stepsById[step].title
          : model.questionsById[question!].label
      }`}
    >
      {step && model.stepsById[step].label ? (
        <ToggleGroup stepId={step} />
      ) : (
        questionIds.map((id) => <Question key={id} questionId={id} />)
      )}
      <ClearedNotice questionIds={questionIds} />
      {children && (
        <details className={styles.details} data-guided-rules="">
          <summary>Options and rules</summary>
          {children}
        </details>
      )}
    </section>
  );
}

/** Reads a condition from component props: `compute="ecs"` or a list. */
function toCondition(props: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(props).map(([key, value]) => [
      key,
      Array.isArray(value) ? value.map(String) : [String(value)],
    ])
  );
}

/**
 * Content that applies only to some choices. Pass question ids as props, with
 * an option id or a list of them: `<GuidedWhen compute="ecs">` or
 * `<GuidedWhen compute={["eks", "ec2"]}>`. Unanswered questions show the
 * content, with a note that says which choices it applies to, so the static
 * HTML holds everything. The Markdown export states the same choices.
 */
export function GuidedWhen({
  children,
  ...conditions
}: {
  children: React.ReactNode;
  [questionId: string]: React.ReactNode | string | string[];
}) {
  const { chosen } = useGuided().resolution;
  const condition = toCondition(conditions);
  const open = Object.keys(condition).filter(
    (key) => chosen[key] === undefined
  );
  if (!engine.contentApplies(condition, chosen)) return null;
  const openCondition = Object.fromEntries(
    open.map((key) => [key, condition[key]])
  );
  return (
    <div className={clsx(open.length > 0 && styles.when)}>
      {open.length > 0 && (
        <p className={styles.whenNote}>
          Applies to {engine.describeApplies(openCondition)}
        </p>
      )}
      {children}
    </div>
  );
}

/**
 * A sentence for readers who made the choices in its props, such as "You chose
 * no management plane". The text is a prop, not children, so it never reaches
 * the Markdown export or the default view, where nothing is chosen yet.
 * `continueTo` adds a link to a page of the guide, with the page title or
 * `continueText`.
 */
export function ChosenNote({
  text,
  continueTo,
  continueText,
  ...conditions
}: {
  text: string;
  continueTo?: string;
  continueText?: string;
  [questionId: string]: string | string[] | undefined;
}) {
  const { base } = useGuidedLocation();
  const { chosen } = useGuided().resolution;
  const condition = toCondition(
    Object.fromEntries(
      Object.entries(conditions).filter(([, value]) => value !== undefined)
    )
  );
  const made = Object.keys(condition).every((key) => chosen[key] !== undefined);
  if (!made || !engine.contentApplies(condition, chosen)) return null;
  const page = continueTo ? model.pagesById[continueTo] : undefined;
  return (
    <p data-guided-note="">
      {text}
      {page && (
        <>
          {" "}
          Continue with{" "}
          <Link
            to={`${pageUrl(base, page.id)}${engine.searchWithChoices(
              "",
              chosen
            )}`}
          >
            {continueText ?? page.title}
          </Link>
          .
        </>
      )}
    </p>
  );
}

/**
 * A read-only summary of the questions of a step that other pages ask, such
 * as the overview of the Orchestration Cluster. Each question is asked on one
 * page only; the summary links to it.
 */
export function ChoiceSummary({ step }: { step: string }) {
  const { base } = useGuidedLocation();
  const { resolution } = useGuided();
  const title = model.stepsById[step].title;
  return (
    <section
      className={clsx(styles.panel, styles.question)}
      aria-label={`Your choices: ${title}`}
    >
      <p className={styles.optionLabel}>Your choices for this step</p>
      <ul>
        {model.stepsById[step].questions.map((id) => {
          const state = resolution.questions[id];
          const page = model.pagesById[state.question.page];
          const option =
            state.value === undefined
              ? undefined
              : engine.findOption(id, state.value);
          return (
            <li key={id}>
              {state.question.label}{" "}
              <strong>
                {!state.applicable
                  ? "Doesn't apply"
                  : option
                    ? option.label
                    : "Not decided"}
              </strong>
              {state.source === "default" && " (default)"}. Decide it on{" "}
              <Link to={pageUrl(base, page.id)}>{page.title}</Link>.
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * What follows from the choices for a step without a decision of its own,
 * such as the buckets of object storage.
 */
export function FollowsFromChoices({ step }: { step: string }) {
  const { resolution } = useGuided();
  const entry = engine
    .billOfMaterials(resolution)
    .find((s) => s.step.id === step);
  if (!entry || entry.notes.length === 0) return null;
  return (
    <section
      className={clsx(styles.panel, styles.question)}
      aria-label={`What ${entry.step.title.toLowerCase()} needs for your choices`}
    >
      <p className={styles.optionLabel}>
        What {entry.step.title.toLowerCase()} needs for your choices
      </p>
      <ul>
        {entry.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
}

/** The previous and next page of the flow. Place it at the end of a page. */
export function GuidedNext() {
  const { base, pageId } = useGuidedLocation();
  const { resolution, choices } = useGuided();
  if (!pageId) return null;
  const next = engine.nextPage(pageId, resolution.chosen);
  const previous = engine.previousPage(pageId, resolution.chosen);
  const stepId = model.pagesById[pageId].step;
  const open = stepId
    ? engine.progress(resolution).find((s) => s.step.id === stepId)?.status ===
      "open"
    : false;
  const search = engine.searchWithChoices("", choices);
  return (
    <nav className={styles.next} aria-label="Guided deployment steps">
      {previous ? (
        <StepLink
          className="pagination-nav__link pagination-nav__link--prev"
          to={`${pageUrl(base, previous.id)}${search}`}
          rel="prev"
          aria-label={`Previous step: ${previous.title}`}
          data-guided-nav="previous"
          data-guided-page={previous.id}
        >
          <div className="pagination-nav__sublabel">Previous step</div>
          <div className="pagination-nav__label">{previous.title}</div>
        </StepLink>
      ) : (
        <span />
      )}
      {next && (
        <StepLink
          className="pagination-nav__link pagination-nav__link--next"
          to={`${pageUrl(base, next.id)}${search}`}
          rel="next"
          aria-label={`Next step: ${next.title}${
            open ? " (this one isn't decided yet)" : ""
          }`}
          data-guided-nav="next"
          data-guided-page={next.id}
        >
          <div className="pagination-nav__sublabel">
            {open ? "Next step (this one isn't decided yet)" : "Next step"}
          </div>
          <div className="pagination-nav__label">{next.title}</div>
        </StepLink>
      )}
    </nav>
  );
}

const REFERENCES_REPO =
  "https://github.com/camunda/camunda-deployment-references/tree/main/";

type Architecture = ReturnType<typeof graph.derive>;

/** The components of an architecture, with what each does and why. */
function Components({ architecture }: { architecture: Architecture }) {
  const docUrl = useDocUrl();
  return (
    <table className={styles.bom} data-guided-components="">
      <caption>Camunda components and their dependencies</caption>
      <thead>
        <tr>
          <th scope="col">Component</th>
          <th scope="col">What it does</th>
          <th scope="col">Why it's here</th>
        </tr>
      </thead>
      <tbody>
        {architecture.components.map((component) => (
          <tr key={component.id} data-guided-component={component.id}>
            <td>
              <Link to={docUrl(component.href)}>{component.label}</Link>
            </td>
            <td>
              {component.role}
              {component.includes && (
                <> Includes {component.includes.join(", ")}.</>
              )}
            </td>
            <td>{component.because.map((b) => b.text).join(". ")}.</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Dependencies({ architecture }: { architecture: Architecture }) {
  const label = (id: string) =>
    architecture.components.find((c) => c.id === id)?.label ?? id;
  return (
    <ul data-guided-dependencies="">
      {architecture.dependencies.map((d) => (
        <li key={`${d.from}-${d.to}`}>
          <strong>{label(d.from)}</strong> → <strong>{label(d.to)}</strong>:{" "}
          {d.label}
        </li>
      ))}
    </ul>
  );
}

function Notes({
  items,
  attribute,
}: {
  items: { id: string; text: string; links: DocLink[] }[];
  attribute: string;
}) {
  return (
    <ul {...{ [`data-guided-${attribute}`]: "" }}>
      {items.map((item) => (
        <li key={item.id} data-guided-note-id={item.id}>
          {item.text}
          <DocLinks links={item.links} />
        </li>
      ))}
    </ul>
  );
}

/**
 * The parts of an architecture that both the recommendation and the final
 * architecture show: components, dependencies, topology, storage, identity,
 * warnings, and assumptions.
 */
function ArchitectureSummary({ architecture }: { architecture: Architecture }) {
  return (
    <>
      {architecture.warnings.length > 0 && (
        <div
          className={clsx("alert alert--warning", styles.notice)}
          data-guided-warnings=""
        >
          <p>
            <strong>Warnings</strong>
          </p>
          <Notes items={architecture.warnings} attribute="warning-list" />
        </div>
      )}
      <Components architecture={architecture} />
      <h3>Dependencies</h3>
      <Dependencies architecture={architecture} />
      <h3>Topology</h3>
      <p data-guided-topology="">{architecture.topology.text}</p>
      <h3>Storage</h3>
      <p data-guided-storage="">
        Secondary storage of the Orchestration Cluster:{" "}
        <strong>{architecture.storage.orchestrationCluster}</strong>.
      </p>
      <Notes
        items={architecture.storage.guidance}
        attribute="storage-guidance"
      />
      <h3>Exposure</h3>
      <ul data-guided-exposure="">
        {architecture.exposure.map((e) => (
          <li key={e.id} data-guided-exposure-id={e.id}>
            {e.text}
          </li>
        ))}
      </ul>
      <h3>Identity</h3>
      <ul data-guided-identity="">
        <li>
          Orchestration Cluster: {architecture.identity.orchestrationCluster}.
        </li>
        {architecture.identity.managementIdentity && (
          <li>
            Management Identity: {architecture.identity.managementIdentity}.
          </li>
        )}
      </ul>
      <h3>Assumptions</h3>
      <Notes
        items={architecture.assumptions.map((a, index) => ({
          id: `assumption-${index}`,
          text: a.text,
          links: a.links,
        }))}
        attribute="assumptions"
      />
    </>
  );
}

/**
 * The recommendation that the discovery answers lead to: the components and
 * their dependencies, the topology, storage, identity, and warnings, before
 * the reader picks a platform.
 */
export function Recommendation() {
  const { base } = useGuidedLocation();
  const { choices, resolution } = useGuided();
  const architecture = useMemo(() => graph.derive(choices), [choices]);
  const platform = engine.findOption("platform", resolution.values.platform);
  const open = engine
    .progress(resolution)
    .filter((s) => s.status === "open" && s.step.phase === "discover")
    .map((s) => s.step);
  return (
    <section
      className={styles.architecture}
      aria-label="Your recommendation"
      data-guided-recommendation=""
    >
      {open.length > 0 && (
        <div className={clsx("alert alert--info", styles.notice)}>
          Not answered yet:{" "}
          {open.map((step, index) => (
            <React.Fragment key={step.id}>
              {index > 0 && ", "}
              <StepLink to={pageUrl(base, step.page)}>{step.title}</StepLink>
            </React.Fragment>
          ))}
          . The recommendation uses the defaults until you answer.
        </div>
      )}
      <ArchitectureSummary architecture={architecture} />
      <h3>Platform</h3>
      <p data-guided-recommended-platform={resolution.values.platform ?? ""}>
        {platform ? (
          <>
            {resolution.questions.platform.source === "chosen"
              ? "You chose "
              : "Recommended for how your team runs software: "}
            <strong>{platform.label}</strong>.{" "}
          </>
        ) : null}
        Choose the platform on{" "}
        <Link to={pageUrl(base, "platform")}>Platform</Link>. Your answers stay
        as they are.
      </p>
    </section>
  );
}

/** The reference architectures that match an architecture. */
function References({ architecture }: { architecture: Architecture }) {
  const docUrl = useDocUrl();
  if (architecture.references.length === 0) return null;
  return (
    <ul data-guided-references="">
      {architecture.references.map((reference) => (
        <li
          key={reference.id}
          data-guided-reference={reference.id}
          data-guided-reference-status={reference.status}
          data-guided-reference-match={reference.match}
        >
          <strong>{reference.title}</strong> ({reference.statusText}
          {reference.match === "nearest" ? ", the nearest match" : ""}).{" "}
          {reference.note}{" "}
          {reference.docs.map((doc, index) => (
            <React.Fragment key={doc.href}>
              {index > 0 && " · "}
              <Link to={docUrl(doc.href)}>{doc.label}</Link>
            </React.Fragment>
          ))}
          {reference.repo && (
            <>
              {" · "}
              <Link to={`${REFERENCES_REPO}${reference.repo}`}>
                Terraform and procedure
              </Link>
            </>
          )}
          {reference.gaps.length > 0 && (
            <ul>
              {reference.gaps.map((gap) => (
                <li key={gap}>{gap}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * The architecture of the reader's choices: the components, the matching
 * reference architectures, a diagram, the bill of materials, and the Mermaid
 * source. Its children are the generated architecture of the defaults, as
 * text: shown collapsed, and part of the Markdown export.
 */
export function YourArchitecture({ children }: { children?: React.ReactNode }) {
  const { base } = useGuidedLocation();
  const { choices, resolution } = useGuided();
  const diagram = useMemo(
    () => diagrams.architectureDiagram(choices),
    [choices]
  );
  const architecture = useMemo(() => graph.derive(choices), [choices]);
  const bom = engine.billOfMaterials(resolution);
  const open = engine
    .progress(resolution)
    .filter((s) => s.status === "open")
    .map((s) => s.step);

  return (
    <div className={styles.architecture}>
      {open.length > 0 && (
        <div className={clsx("alert alert--info", styles.notice)}>
          Still to decide:{" "}
          {open.map((step, index) => (
            <React.Fragment key={step.id}>
              {index > 0 && ", "}
              <StepLink to={pageUrl(base, step.page)}>{step.title}</StepLink>
            </React.Fragment>
          ))}
          . The architecture uses the defaults and recommendations until you
          choose.
        </div>
      )}
      <h3>Reference architectures</h3>
      <References architecture={architecture} />
      <ArchitectureSummary architecture={architecture} />
      <figure className={styles.figure}>
        <Mermaid value={diagram} />
        <figcaption>
          The architecture of your choices. The tables list the same
          architecture as text.
        </figcaption>
      </figure>
      <table className={styles.bom} data-guided-bom="">
        <caption>Bill of materials</caption>
        <thead>
          <tr>
            <th scope="col">Step</th>
            <th scope="col">Decision</th>
            <th scope="col">Your choice</th>
          </tr>
        </thead>
        <tbody>
          {bom.flatMap(({ step, rows, notes }) => {
            const stepLink = (
              <StepLink to={pageUrl(base, step.page)}>{step.title}</StepLink>
            );
            const lines = [
              ...rows.map((row, index) => (
                <tr key={`${step.id}-${row.question.id}`}>
                  <td>{index === 0 ? stepLink : null}</td>
                  <td>
                    <StepLink
                      to={`${pageUrl(base, row.question.page)}#guided-${
                        row.question.id
                      }`}
                    >
                      {row.question.label}
                    </StepLink>
                  </td>
                  <td>
                    {row.option ? row.option.label : <em>Not decided</em>}
                    {row.source === "default" && " (default)"}
                    {row.source === "recommended" && " (recommended)"}
                    {row.source === "only" && " (the only option)"}
                  </td>
                </tr>
              )),
              ...notes.map((note, index) => (
                <tr key={`${step.id}-note-${index}`}>
                  <td>{rows.length === 0 && index === 0 ? stepLink : null}</td>
                  <td>Follows from your choices</td>
                  <td>{note}</td>
                </tr>
              )),
            ];
            return lines;
          })}
        </tbody>
      </table>
      <details className={styles.details}>
        <summary>Mermaid source of the diagram</summary>
        <pre>
          <code data-guided-mermaid="">{diagram}</code>
        </pre>
      </details>
      {children && (
        <details className={styles.details}>
          <summary>The architecture of the defaults, as text</summary>
          {children}
        </details>
      )}
    </div>
  );
}

/**
 * Every option of the guide and the rules between them, as a diagram. Its
 * children are the generated list of rules, as text.
 */
export function AllOptions({ children }: { children?: React.ReactNode }) {
  const diagram = useMemo(() => diagrams.allOptionsDiagram(), []);
  return (
    <details className={styles.details}>
      <summary>All options and how they depend on each other</summary>
      <p>
        Each box is an option of a step. A dotted arrow labeled{" "}
        <strong>requires</strong> points at the earlier choice that the option
        needs, a line labeled <strong>excludes</strong> ends at an option that
        the choice rules out, and an arrow labeled <strong>asks</strong> points
        at a question that only some choices raise. Dashed boxes can't be
        chosen.
      </p>
      <Mermaid value={diagram} />
      {children}
    </details>
  );
}
