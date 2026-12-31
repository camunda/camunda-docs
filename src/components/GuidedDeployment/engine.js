// @ts-check
/**
 * The rules engine of the guided deployment. It has no React and no browser
 * code, so it runs in the build, in the browser, and in the unit tests.
 *
 * Choices are a plain object from question id to option id, such as
 * `{ regions: "2", compute: "ecs" }`. Only what the reader picked is stored.
 * `resolve()` turns choices into the state of every question: which options
 * are enabled and why not, which answer applies (picked, default, or the only
 * one left), and which picked answers no longer hold.
 *
 * A picked answer that no longer holds is replaced by its nearest enabled
 * alternative (`option.nearest`), if it names one, so a change never sends the
 * reader back to the start: the replacement counts as the reader's choice, and
 * the notice says what replaced what, and why.
 */

const model = require("./model");

/**
 * @typedef {import("./model").Condition} Condition
 * @typedef {import("./model").Option} Option
 * @typedef {import("./model").Question} Question
 * @typedef {Record<string, string>} Choices
 * @typedef {{ option: Option, enabled: boolean, reasons: string[] }} OptionState
 * @typedef {"chosen" | "recommended" | "default" | "only" | "unset" | "not-applicable"} Source
 * @typedef {object} QuestionState
 * @property {Question} question
 * @property {boolean} applicable
 * @property {OptionState[]} options
 * @property {string | undefined} value The answer that applies, if any.
 * @property {Source} source
 * @typedef {{ question: string, option: string, reason: string, now?: string, replaced?: boolean }} Dropped
 * @typedef {object} Resolution
 * @property {Record<string, QuestionState>} questions
 * @property {Record<string, string>} values Answers that apply, defaults included.
 * @property {Choices} chosen Picked answers that still hold.
 * @property {Dropped[]} dropped Picked answers that no longer hold, and why.
 */

/**
 * Returns the option of a question, or undefined.
 *
 * @param {string} questionId
 * @param {string | undefined} optionId
 */
function findOption(questionId, optionId) {
  const question = model.questionsById[questionId];
  return question?.options.find((o) => o.id === optionId);
}

/**
 * Whether a condition holds. An unknown answer counts as `unknown`: the
 * caller decides whether that passes (`lenient`) or fails (`strict`).
 *
 * @param {Condition | undefined} condition
 * @param {Record<string, string | undefined>} values
 * @param {"lenient" | "strict"} mode
 */
function holds(condition, values, mode) {
  if (!condition) return true;
  return Object.entries(condition).every(([questionId, allowed]) => {
    const value = values[questionId];
    if (value === undefined) return mode === "lenient";
    return allowed.includes(value);
  });
}

/**
 * Lists the labels of the options that a condition allows: "Amazon EKS or
 * Amazon ECS with Fargate".
 *
 * @param {Condition} condition
 */
function describeCondition(condition) {
  return Object.entries(condition)
    .map(([questionId, allowed]) =>
      allowed.map((id) => findOption(questionId, id)?.label ?? id).join(" or ")
    )
    .join(", and ");
}

/**
 * Why a requirement disables an option: its own reason, or "Requires <option
 * labels>".
 *
 * @param {import("./model").Requirement} requirement
 */
function requirementReason(requirement) {
  if (requirement.reason) return requirement.reason;
  const needs = `requires ${describeCondition(requirement.needs)}`;
  return requirement.when
    ? `With ${describeCondition(requirement.when)}, ${needs}`
    : `R${needs.slice(1)}`;
}

/**
 * Says which choices content applies to: "Amazon EKS or Amazon EC2, with
 * Aurora PostgreSQL (RDBMS)".
 *
 * @param {Condition} condition
 */
function describeApplies(condition) {
  return Object.entries(condition)
    .map(([questionId, allowed]) => {
      const question = model.questionsById[questionId];
      // A checkbox reads as its capability, not as "Yes" or "No".
      if (question?.kind === "toggle" && allowed.length === 1) {
        const name = question.short ?? question.label;
        return allowed[0] === "yes"
          ? name
          : `without ${name.charAt(0).toLowerCase()}${name.slice(1)}`;
      }
      return allowed
        .map((id) => findOption(questionId, id)?.label ?? id)
        .join(" or ");
    })
    .join(", with ");
}

/**
 * Why an option is disabled, given the answers to the questions before it.
 * An empty list means the option is enabled.
 *
 * @param {Question} question
 * @param {Option} option
 * @param {Record<string, string>} earlier Answers that apply to earlier questions.
 */
function disabledReasons(question, option, earlier) {
  /** @type {string[]} */
  const reasons = [];
  if (option.unavailable) reasons.push(option.unavailable);
  for (const requirement of option.requires ?? []) {
    if (!holds(requirement.when, earlier, "strict")) continue;
    if (!holds(requirement.needs, earlier, "lenient")) {
      reasons.push(requirementReason(requirement));
    }
  }
  for (const [questionId, value] of Object.entries(earlier)) {
    const chosen = findOption(questionId, value);
    if (chosen?.excludes?.[question.id]?.includes(option.id)) {
      reasons.push(`Not available with ${chosen.label}`);
    }
  }
  return reasons;
}

/**
 * Whether an option is recommended for the answers to earlier questions: one
 * of its `defaultWhen` conditions holds. Unset answers don't count.
 *
 * @param {Option} option
 * @param {Record<string, string>} earlier
 */
function recommended(option, earlier) {
  return (option.defaultWhen ?? []).some((condition) =>
    holds(condition, earlier, "strict")
  );
}

/**
 * The state of an applicable question that the reader hasn't answered: its
 * options, and the answer that applies anyway. That's the only option left, or
 * else the first enabled option that earlier answers recommend
 * (`defaultWhen`), or else the enabled default.
 *
 * @param {Question} question
 * @param {Record<string, string>} earlier Answers that apply to earlier questions.
 * @returns {{ options: OptionState[], value: string | undefined, source: Source }}
 */
function fallbackAnswer(question, earlier) {
  const options = question.options.map((option) => {
    const reasons = disabledReasons(question, option, earlier);
    return { option, enabled: reasons.length === 0, reasons };
  });
  const enabled = options.filter((o) => o.enabled);
  if (enabled.length === 1) {
    return { options, value: enabled[0].option.id, source: "only" };
  }
  const byRecommendation = enabled.find((o) => recommended(o.option, earlier));
  if (byRecommendation) {
    return {
      options,
      value: byRecommendation.option.id,
      source: "recommended",
    };
  }
  const byDefault = enabled.find((o) => o.option.default);
  if (byDefault) {
    return { options, value: byDefault.option.id, source: "default" };
  }
  return { options, value: undefined, source: "unset" };
}

/**
 * Resolves choices into the state of every question, in the order of the
 * guide. Each question only sees the answers to the questions before it.
 *
 * @param {Choices} choices
 * @returns {Resolution}
 */
function resolve(choices) {
  /** @type {Record<string, string>} */
  const values = {};
  /** @type {Choices} */
  const chosen = {};
  /** @type {Dropped[]} */
  const dropped = [];
  /** @type {Record<string, QuestionState>} */
  const questions = {};

  for (const questionId of model.questionOrder) {
    const question = model.questionsById[questionId];
    const picked = choices[questionId];
    const applicable = holds(question.appliesWhen, values, "lenient");

    if (!applicable) {
      questions[questionId] = {
        question,
        applicable,
        options: question.options.map((option) => ({
          option,
          enabled: false,
          reasons: [],
        })),
        value: undefined,
        source: "not-applicable",
      };
      if (picked !== undefined) {
        dropped.push({
          question: questionId,
          option: picked,
          reason: question.notApplicableReason ?? "No longer applies",
        });
      }
      continue;
    }

    const fallback = fallbackAnswer(question, values);
    const { options } = fallback;

    /** @type {string | undefined} */
    let value;
    /** @type {Source} */
    let source = "unset";

    if (picked !== undefined) {
      const state = options.find((o) => o.option.id === picked);
      if (state?.enabled) {
        value = picked;
        source = "chosen";
        chosen[questionId] = picked;
      } else {
        const nearest = (state?.option.nearest ?? []).find(
          (id) => options.find((o) => o.option.id === id)?.enabled
        );
        if (nearest !== undefined) {
          value = nearest;
          source = "chosen";
          chosen[questionId] = nearest;
        }
        dropped.push({
          question: questionId,
          option: picked,
          reason: state ? state.reasons.join(". ") : "Unknown option",
          ...(nearest !== undefined ? { now: nearest, replaced: true } : {}),
        });
      }
    }
    if (value === undefined && fallback.value !== undefined) {
      value = fallback.value;
      source = fallback.source;
    }
    if (value !== undefined) values[questionId] = value;
    questions[questionId] = { question, applicable, options, value, source };
  }

  return { questions, values, chosen, dropped };
}

/**
 * Sets one answer and clears the later answers that it invalidates. Passing
 * `undefined` clears the answer.
 *
 * @param {Choices} choices
 * @param {string} questionId
 * @param {string | undefined} optionId
 * @returns {{ choices: Choices, cleared: Dropped[] }}
 */
function choose(choices, questionId, optionId) {
  const next = { ...choices };
  if (optionId === undefined) delete next[questionId];
  else next[questionId] = optionId;
  const resolution = resolve(next);
  return {
    choices: resolution.chosen,
    // `now` is the answer that applies instead: the nearest alternative, the
    // recommendation, or the only option left.
    cleared: resolution.dropped
      .filter((d) => d.question !== questionId)
      .map((d) =>
        d.replaced || resolution.values[d.question] === undefined
          ? d
          : { ...d, now: resolution.values[d.question] }
      ),
  };
}

/**
 * Turns a cleared answer into a sentence for the reader.
 *
 * @param {Dropped} dropped
 */
function describeCleared(dropped) {
  const question = model.questionsById[dropped.question];
  const step = question ? model.stepsById[question.step] : undefined;
  const option = findOption(dropped.question, dropped.option);
  const nowLabel =
    dropped.now === undefined
      ? undefined
      : (findOption(dropped.question, dropped.now)?.label ?? dropped.now);
  const title = question?.short ?? step?.title ?? dropped.question;
  const label = option?.label ?? dropped.option;
  if (dropped.replaced) {
    return `${title}: "${label}" was replaced by the nearest alternative, "${nowLabel}". ${dropped.reason}.`;
  }
  const now = nowLabel === undefined ? "" : ` It's now "${nowLabel}".`;
  return `${title}: "${label}" was cleared. ${dropped.reason}.${now}`;
}

/**
 * Encodes choices as query string parameters, in the order of the guide.
 *
 * @param {Choices} choices
 */
function encodeChoices(choices) {
  const params = new URLSearchParams();
  for (const questionId of model.questionOrder) {
    if (choices[questionId] !== undefined) {
      params.set(questionId, choices[questionId]);
    }
  }
  return params.toString();
}

/**
 * Adds the choices that the options imply (`option.implies`) and that the
 * choices leave out, such as the operations preference of a platform.
 *
 * @param {Choices} choices
 * @returns {Choices}
 */
function withImplied(choices) {
  /** @type {Choices} */
  const result = { ...choices };
  for (const [questionId, value] of Object.entries(choices)) {
    const implied = findOption(questionId, value)?.implies ?? {};
    for (const [key, impliedValue] of Object.entries(implied)) {
      if (result[key] === undefined) result[key] = impliedValue;
    }
  }
  return result;
}

/**
 * Reads choices from a query string. Unknown keys and values are ignored, and
 * the result is resolved, so a hand-edited link can't select a combination
 * that the rules forbid. Keys and values of an earlier version of the guide
 * (`model.legacy`) are translated, and a current key wins over a legacy one.
 * An option can imply other choices (`option.implies`) that the link leaves
 * out, such as the operations preference of a platform.
 * Returns `undefined` when the query string has no choices at all.
 *
 * @param {string} search
 * @returns {Choices | undefined}
 */
function decodeChoices(search) {
  const params = new URLSearchParams(search);
  /** @type {Choices} */
  const choices = {};
  let found = false;
  for (const [legacyKey, legacy] of Object.entries(model.legacy)) {
    const value = params.get(legacyKey);
    if (value === null) continue;
    found = true;
    const key = legacy.key ?? legacyKey;
    const translated = legacy.values?.[value] ?? value;
    if (findOption(key, translated)) choices[key] = translated;
  }
  for (const questionId of model.questionOrder) {
    const value = params.get(questionId);
    if (value === null) continue;
    found = true;
    if (findOption(questionId, value)) choices[questionId] = value;
  }
  if (!found) return undefined;
  return resolve(withImplied(choices)).chosen;
}

/**
 * Removes the choice parameters, current and legacy, from a query string and
 * keeps the others.
 *
 * @param {string} search
 */
function withoutChoices(search) {
  const params = new URLSearchParams(search);
  for (const questionId of model.questionOrder) params.delete(questionId);
  for (const legacyKey of Object.keys(model.legacy)) params.delete(legacyKey);
  return params.toString();
}

/**
 * Builds a query string from other parameters and the choices.
 *
 * @param {string} search The current query string, which may hold other parameters.
 * @param {Choices} choices
 */
function searchWithChoices(search, choices) {
  const others = withoutChoices(search);
  const encoded = encodeChoices(choices);
  const joined = [others, encoded].filter(Boolean).join("&");
  return joined ? `?${joined}` : "";
}

/**
 * Whether a page belongs to the flow for the answers that apply. Unanswered
 * questions keep a page in the flow.
 *
 * @param {import("./model").Page} page
 * @param {Record<string, string>} chosen
 */
function pageInFlow(page, chosen) {
  return holds(page.shownWhen, chosen, "lenient");
}

/**
 * The next page of the flow after a page, skipping the pages that the
 * choices rule out.
 *
 * @param {string} pageId
 * @param {Choices} chosen
 */
function nextPage(pageId, chosen) {
  const index = model.pages.findIndex((p) => p.id === pageId);
  if (index < 0) return undefined;
  return model.pages.slice(index + 1).find((p) => pageInFlow(p, chosen));
}

/**
 * The choices after the reader moves on from a page with "Next": every
 * answer that applies on the page's step, picked, recommended, default, or
 * the only one left, is recorded as the reader's, as a click on it would.
 *
 * @param {Choices} choices
 * @param {string} pageId
 * @returns {Choices}
 */
function confirmPage(choices, pageId) {
  const { questions, chosen } = resolve(choices);
  const stepId = model.pagesById[pageId]?.step;
  if (!stepId) return chosen;
  const next = { ...chosen };
  for (const questionId of model.stepsById[stepId].questions) {
    const state = questions[questionId];
    if (state.applicable && state.value !== undefined) {
      next[questionId] = state.value;
    }
  }
  return resolve(next).chosen;
}

/**
 * The previous page of the flow before a page.
 *
 * @param {string} pageId
 * @param {Choices} chosen
 */
function previousPage(pageId, chosen) {
  const index = model.pages.findIndex((p) => p.id === pageId);
  if (index <= 0) return undefined;
  return model.pages
    .slice(0, index)
    .reverse()
    .find((p) => pageInFlow(p, chosen));
}

/**
 * The progress of every step: done when every question that applies has an
 * answer that the reader picked or that is the only one left, open otherwise.
 * A step of checkboxes (`kind: "toggle"`) is done once the reader checked or
 * cleared one of them, and lists what is checked. A step without questions
 * is informational.
 *
 * @param {Resolution} resolution
 */
function progress(resolution) {
  return model.steps.map((step) => {
    const states = step.questions.map((id) => resolution.questions[id]);
    const asked = states.filter((s) => s.applicable);
    const toggles = asked.every((s) => s.question.kind === "toggle");
    /** @type {"done" | "open" | "info"} */
    let status;
    if (step.questions.length === 0) status = "info";
    else if (toggles)
      status = asked.some((s) => s.source === "chosen") ? "done" : "open";
    else
      status = asked.every((s) => s.source === "chosen" || s.source === "only")
        ? "done"
        : "open";
    const selections = toggles
      ? [
          ...(step.always ?? []).map((label) => ({
            question: step.id,
            label,
            source: /** @type {Source} */ ("only"),
          })),
          ...asked
            .filter((s) => s.value === "yes")
            .map((s) => ({
              question: s.question.id,
              label: s.question.short ?? s.question.label,
              source: s.source,
            })),
        ]
      : asked
          .filter((s) => s.value !== undefined)
          .map((s) => ({
            question: s.question.id,
            label: findOption(s.question.id, s.value)?.label ?? String(s.value),
            source: s.source,
          }));
    return { step, status, selections };
  });
}

/**
 * Whether content applies to the reader's choices. Used by the conditional
 * content of the pages: an unanswered question shows the content, so the
 * default view, and the static build, show everything.
 *
 * @param {Condition} condition
 * @param {Choices} chosen
 */
function contentApplies(condition, chosen) {
  return holds(condition, chosen, "lenient");
}

/**
 * The bill of materials: one row for each question that applies, with the
 * answer and where it comes from, plus the notes that the answers add to a
 * step, such as the buckets of object storage.
 *
 * @param {Resolution} resolution
 */
function billOfMaterials(resolution) {
  return model.steps.map((step) => {
    const rows = step.questions
      .map((id) => resolution.questions[id])
      .filter((s) => s.applicable)
      .map((s) => ({
        question: s.question,
        option:
          s.value === undefined
            ? undefined
            : findOption(s.question.id, s.value),
        source: s.source,
      }));
    const notes = [
      ...model.base.bom,
      ...model.questions.flatMap((q) =>
        resolution.values[q.id] === undefined
          ? []
          : (findOption(q.id, resolution.values[q.id])?.bom ?? [])
      ),
    ]
      .filter((note) => note.step === step.id)
      .filter(
        (note) =>
          holds(note.when, resolution.values, "strict") &&
          (!note.unless || !holds(note.unless, resolution.values, "strict"))
      )
      .map((note) => note.text);
    return { step, rows, notes };
  });
}

module.exports = {
  holds,
  findOption,
  describeCondition,
  describeApplies,
  requirementReason,
  disabledReasons,
  recommended,
  fallbackAnswer,
  resolve,
  choose,
  describeCleared,
  encodeChoices,
  decodeChoices,
  withImplied,
  searchWithChoices,
  withoutChoices,
  nextPage,
  confirmPage,
  previousPage,
  pageInFlow,
  progress,
  contentApplies,
  billOfMaterials,
};
