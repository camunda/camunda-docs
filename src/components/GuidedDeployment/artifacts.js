// @ts-check
/**
 * The guided deployment as data and as text, for tools, agents, and readers
 * without JavaScript. Everything here is generated from the model and the
 * rules engine, the same ones the interactive components use:
 *
 * - `rules()`: every rule of the model, with a stable id and its reason.
 * - `modelDocument()`: the published `model.json`.
 * - `choicesSchema()`: the JSON Schema of a choices document, which accepts
 *   exactly the choices that the engine keeps.
 * - `partials()`: the Markdown partials that the guided pages import, so the
 *   Markdown export of a page holds its options and rules as text.
 * - `exportMarkdown()`: turns the guided components left in an exported page
 *   into text.
 *
 * `generate.js` writes the files.
 */

const model = require("./model");
const engine = require("./engine");
const diagrams = require("./mermaid");

/** The docs path of the guided pages, for Markdown links. */
const DOCS_PATH = "/self-managed/reference-architecture/guided/";
/** The published URL of the guided pages of `docs/`, the next version. */
const PAGES_URL = "/docs/next/self-managed/reference-architecture/guided/";
const MODEL_URL = "/guided-deployment/model.json";
const SCHEMA_URL = "/guided-deployment/choices.schema.json";
const SOURCE_URL =
  "https://github.com/camunda/camunda-docs/blob/main/src/components/GuidedDeployment/model.js";

/** Stands for a question without an answer in the choices schema. */
const UNSET = "unset";

/**
 * @typedef {import("./model").Condition} Condition
 * @typedef {import("./model").Question} Question
 * @typedef {import("./engine").Choices} Choices
 * @typedef {object} Rule
 * @property {string} id
 * @property {"appliesWhen" | "unavailable" | "requires" | "excludes" | "shownWhen"} kind
 * @property {string=} question
 * @property {string=} option
 * @property {string=} page
 * @property {Condition=} condition The questions that must hold, for `appliesWhen` and `shownWhen`.
 * @property {Condition=} when The requirement holds only with these answers.
 * @property {Condition=} needs
 * @property {Condition=} excludes
 * @property {string} reason
 */

/** @param {string} pageId */
function pageUrl(pageId) {
  return `${PAGES_URL}${model.pagesById[pageId].path}/`;
}

/** @param {string} pageId */
function pageDoc(pageId) {
  return `${DOCS_PATH}${model.pagesById[pageId].path}.md`;
}

/** @param {string} text */
function lowerFirst(text) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** @param {Condition} condition */
function conditionKeys(condition) {
  return Object.keys(condition).join("+");
}

/**
 * Every rule of the model. The id names where the rule lives, such as
 * `compute.ec2.requires.regions`, so it stays the same when other rules change.
 *
 * @returns {Rule[]}
 */
function rules() {
  /** @type {Rule[]} */
  const list = [];
  for (const question of model.questions) {
    if (question.appliesWhen) {
      list.push({
        id: `${question.id}.appliesWhen`,
        kind: "appliesWhen",
        question: question.id,
        condition: question.appliesWhen,
        reason: question.notApplicableReason ?? "No longer applies",
      });
    }
    for (const option of question.options) {
      const prefix = `${question.id}.${option.id}`;
      if (option.unavailable) {
        list.push({
          id: `${prefix}.unavailable`,
          kind: "unavailable",
          question: question.id,
          option: option.id,
          reason: option.unavailable,
        });
      }
      for (const requirement of option.requires ?? []) {
        list.push({
          id: [
            `${prefix}.requires.${conditionKeys(requirement.needs)}`,
            ...(requirement.when
              ? [`when.${conditionKeys(requirement.when)}`]
              : []),
          ].join("."),
          kind: "requires",
          question: question.id,
          option: option.id,
          ...(requirement.when ? { when: requirement.when } : {}),
          needs: requirement.needs,
          reason: engine.requirementReason(requirement),
        });
      }
      for (const [target, ids] of Object.entries(option.excludes ?? {})) {
        list.push({
          id: `${prefix}.excludes.${target}`,
          kind: "excludes",
          question: question.id,
          option: option.id,
          excludes: { [target]: ids },
          reason: `Not available with ${option.label}`,
        });
      }
    }
  }
  for (const page of model.pages) {
    if (!page.shownWhen) continue;
    list.push({
      id: `page.${page.id}.shownWhen`,
      kind: "shownWhen",
      page: page.id,
      condition: page.shownWhen,
      reason: `The flow skips this page unless you choose ${engine.describeCondition(
        page.shownWhen
      )}`,
    });
  }
  return list;
}

/**
 * Builds the query string of choices, in the order of the guide.
 *
 * @param {Choices} choices
 */
function search(choices) {
  const encoded = engine.encodeChoices(choices);
  return encoded ? `?${encoded}` : "";
}

/**
 * The bill of materials of choices, as data.
 *
 * @param {Choices} choices
 */
function billOfMaterials(choices) {
  return engine
    .billOfMaterials(engine.resolve(choices))
    .map(({ step, rows, notes }) => ({
      step: step.id,
      title: step.title,
      answers: rows.map((row) => ({
        question: row.question.id,
        label: row.question.label,
        value: row.option?.id ?? null,
        answer: row.option?.label ?? null,
        source: row.source,
      })),
      notes,
    }));
}

/**
 * An architecture as data: the choices, the answers that apply, the link, the
 * bill of materials, and the Mermaid source of the diagram.
 *
 * @param {Choices} choices
 */
function architecture(choices) {
  const resolution = engine.resolve(choices);
  return {
    choices: resolution.chosen,
    answers: resolution.values,
    url: `${pageUrl("your-architecture")}${search(resolution.chosen)}`,
    billOfMaterials: billOfMaterials(resolution.chosen),
    mermaid: diagrams.architectureDiagram(resolution.chosen),
  };
}

/** How the engine reads choices, in words, for the model and the docs. */
const SEMANTICS = [
  "Choices are an object from question id to option id. The question id is also the query string key of a link, and the option id its value.",
  "The engine resolves the questions in questionOrder. A rule only looks at the answers to earlier questions.",
  "An answer applies when it is chosen, or else when it's the default of an enabled option, or else when it's the only enabled option. A question without such an answer is unset.",
  "appliesWhen: the question is asked only when the condition holds. An unset question in a condition counts as holding.",
  "requires: the option is disabled unless `needs` holds. With `when`, only while `when` holds, and an unset question in `when` counts as not holding. An unset question in `needs` counts as holding.",
  "excludes: while this option applies, the named options of a later question are disabled.",
  "unavailable: the option can't be chosen in the guided deployment.",
  "A chosen option that is disabled, or that belongs to a question that isn't asked, is dropped with its reason. Unknown keys and values are ignored.",
];

/** The published model of the guided deployment. */
function modelDocument() {
  const allRules = rules();
  /** @param {(rule: Rule) => boolean} test */
  const ruleIds = (test) => allRules.filter(test).map((rule) => rule.id);
  return {
    title: "Guided deployment of Camunda 8 Self-Managed on AWS: model",
    description:
      "Every step, page, question, option, default, and rule of the guided deployment, generated from the model that the interactive pages use. Validate choices with the choices schema, and open them with a link to the Your architecture page.",
    version: 1,
    source: SOURCE_URL,
    docs: pageUrl("overview"),
    choicesSchema: SCHEMA_URL,
    link: {
      page: "your-architecture",
      url: pageUrl("your-architecture"),
      keys: model.questionOrder,
      example: architecture(model.examples[0].choices).url,
    },
    semantics: SEMANTICS,
    questionOrder: model.questionOrder,
    steps: model.steps.map((step) => ({
      id: step.id,
      title: step.title,
      page: step.page,
      questions: step.questions,
    })),
    pages: model.pages.map((page) => ({
      id: page.id,
      title: page.title,
      url: pageUrl(page.id),
      ...(page.step ? { step: page.step } : {}),
      ...(page.shownWhen
        ? {
            shownWhen: page.shownWhen,
            rule: `page.${page.id}.shownWhen`,
          }
        : {}),
    })),
    questions: model.questions.map((question) => ({
      id: question.id,
      queryKey: question.id,
      step: question.step,
      page: question.page,
      label: question.label,
      ...(question.appliesWhen
        ? {
            appliesWhen: question.appliesWhen,
            notApplicableReason: question.notApplicableReason,
            rule: `${question.id}.appliesWhen`,
          }
        : {}),
      default: question.options.find((o) => o.default)?.id ?? null,
      options: question.options.map((option) => ({
        id: option.id,
        label: option.label,
        ...(option.description ? { description: option.description } : {}),
        default: Boolean(option.default),
        ...(option.unavailable ? { unavailable: option.unavailable } : {}),
        rules: ruleIds(
          (rule) =>
            rule.question === question.id &&
            rule.option === option.id &&
            rule.kind !== "appliesWhen"
        ),
        disabledBy: ruleIds(
          (rule) =>
            rule.kind === "excludes" &&
            Boolean(rule.excludes?.[question.id]?.includes(option.id))
        ),
        ...(option.bom
          ? {
              billOfMaterials: option.bom.map((note) => ({
                step: note.step,
                text: note.text,
                ...(note.when ? { when: note.when } : {}),
                ...(note.unless ? { unless: note.unless } : {}),
              })),
            }
          : {}),
      })),
    })),
    rules: allRules,
    defaults: architecture({}),
    examples: model.examples.map((example) => ({
      id: example.id,
      title: example.title,
      description: example.description,
      ...architecture(example.choices),
    })),
  };
}

/**
 * The questions that decide which answer applies to a question when it isn't
 * chosen: those of its applicability, of the requirements of its options, and
 * of the options that exclude its options.
 *
 * @param {Question} question
 */
function dependencies(question) {
  const keys = new Set(Object.keys(question.appliesWhen ?? {}));
  for (const option of question.options) {
    for (const requirement of option.requires ?? []) {
      Object.keys(requirement.needs).forEach((key) => keys.add(key));
      Object.keys(requirement.when ?? {}).forEach((key) => keys.add(key));
    }
  }
  for (const other of model.questions) {
    for (const option of other.options) {
      if (option.excludes?.[question.id]) keys.add(other.id);
    }
  }
  return model.questionOrder.filter((id) => keys.has(id));
}

/**
 * The JSON Schema of a choices document. It accepts exactly the choices that
 * the engine keeps: a document fails when the engine would drop one of its
 * choices.
 *
 * A rule depends on the answers that apply, and a question that a document
 * leaves out still has one: its default, or the only option left, which
 * depends on earlier answers in turn. `definitions` holds one predicate for
 * each answer that a rule looks at, such as `answer.storage.aurora`, built
 * from those dependencies.
 */
function choicesSchema() {
  /** @type {Record<string, unknown>} */
  const definitions = {};

  /**
   * A schema that holds when the answer that applies to a question is one of
   * the values. `UNSET` stands for no answer.
   *
   * @param {string} questionId
   * @param {string[]} values
   */
  function answerIn(questionId, values) {
    const refs = values.map((value) => ({
      $ref: `#/definitions/${define(questionId, value)}`,
    }));
    return refs.length === 1 ? refs[0] : { anyOf: refs };
  }

  /**
   * @param {string} questionId
   * @param {string} value
   */
  function define(questionId, value) {
    const name = `answer.${questionId}.${value}`;
    if (name in definitions) return name;
    definitions[name] = {}; // Reserved while the dependencies are defined.
    const question = model.questionsById[questionId];
    const deps = dependencies(question);
    /** @type {unknown[]} */
    const branches = [];
    if (value !== UNSET) {
      branches.push({
        required: [questionId],
        properties: { [questionId]: { const: value } },
      });
    }
    // Every combination of the answers that apply to the dependencies.
    /** @type {Record<string, string>[]} */
    let contexts = [{}];
    for (const dep of deps) {
      const values = [
        ...model.questionsById[dep].options.map((o) => o.id),
        UNSET,
      ];
      contexts = contexts.flatMap((context) =>
        values.map((v) => ({ ...context, [dep]: v }))
      );
    }
    const matching = contexts.filter((context) => {
      const earlier = Object.fromEntries(
        Object.entries(context).filter(([, v]) => v !== UNSET)
      );
      const applies = engine.holds(question.appliesWhen, earlier, "lenient");
      const answer = applies
        ? engine.fallbackAnswer(question, earlier).value
        : undefined;
      return (answer ?? UNSET) === value;
    });
    if (matching.length === contexts.length) {
      branches.push({ not: { required: [questionId] } });
    } else if (matching.length > 0) {
      branches.push({
        allOf: [
          { not: { required: [questionId] } },
          {
            anyOf: matching.map((context) => ({
              allOf: deps.map((dep) => answerIn(dep, [context[dep]])),
            })),
          },
        ],
      });
    }
    definitions[name] =
      branches.length === 0
        ? false
        : branches.length === 1
          ? branches[0]
          : { anyOf: branches };
    return name;
  }

  /**
   * Holds when a condition holds on the answers that apply. Unset answers
   * count as holding with `lenient`.
   *
   * @param {Condition} condition
   * @param {"lenient" | "strict"} mode
   */
  function conditionHolds(condition, mode) {
    const parts = Object.entries(condition).map(([key, allowed]) =>
      answerIn(key, mode === "lenient" ? [...allowed, UNSET] : allowed)
    );
    return parts.length === 1 ? parts[0] : { allOf: parts };
  }

  const allOf = rules().flatMap((rule) => {
    const base = { $comment: rule.id, description: rule.reason };
    const question = rule.question ?? "";
    const chosen = {
      required: [question],
      properties: { [question]: { const: rule.option } },
    };
    switch (rule.kind) {
      case "appliesWhen":
        return [
          {
            ...base,
            if: { required: [question] },
            then: conditionHolds(rule.condition ?? {}, "lenient"),
          },
        ];
      case "requires":
        return [
          {
            ...base,
            if: rule.when
              ? { allOf: [chosen, conditionHolds(rule.when, "strict")] }
              : chosen,
            then: conditionHolds(rule.needs ?? {}, "lenient"),
          },
        ];
      case "excludes":
        return Object.entries(rule.excludes ?? {}).map(([target, ids]) => ({
          ...base,
          if: { required: [target], properties: { [target]: { enum: ids } } },
          then: { not: answerIn(question, [rule.option ?? ""]) },
        }));
      default:
        // Unavailable options are left out of the values; pages aren't choices.
        return [];
    }
  });

  return {
    $schema: "http://json-schema.org/draft-07/schema#",
    $id: SCHEMA_URL,
    title: "Choices of the guided deployment of Camunda 8 Self-Managed on AWS",
    description: `An object from question id to option id, the same keys and values as the query string of a link to the Your architecture page. Leave out a question to take its default. The schema accepts exactly the choices that the guided deployment keeps. Each rule in allOf names its id in the model (${MODEL_URL}) in $comment.`,
    type: "object",
    additionalProperties: false,
    properties: Object.fromEntries(
      model.questionOrder.map((id) => {
        const question = model.questionsById[id];
        const available = question.options.filter((o) => !o.unavailable);
        const byDefault = question.options.find((o) => o.default);
        return [
          id,
          {
            title: question.label,
            description: available.map((o) => `${o.id}: ${o.label}.`).join(" "),
            type: "string",
            enum: available.map((o) => o.id),
            ...(byDefault ? { default: byDefault.id } : {}),
          },
        ];
      })
    ),
    allOf,
    definitions,
  };
}

// Markdown
// --------
// The partials follow the formatting of Prettier, so `prettier --check`
// passes on the generated files.

/** @param {string} text */
function cell(text) {
  return text.replace(/\|/g, "\\|");
}

/**
 * A Markdown table, padded the way Prettier pads it.
 *
 * @param {string[]} headers
 * @param {string[][]} rows
 */
function table(headers, rows) {
  const all = [headers, ...rows].map((row) => row.map(cell));
  const widths = headers.map((_, i) =>
    Math.max(3, ...all.map((row) => row[i].length))
  );
  /** @param {string[]} row */
  const line = (row) =>
    `| ${row.map((text, i) => text.padEnd(widths[i])).join(" | ")} |`;
  return [
    line(all[0]),
    line(widths.map((w) => "-".repeat(w))),
    ...all.slice(1).map(line),
  ].join("\n");
}

/** @param {Choices} choices */
function choicesText(choices) {
  const keys = Object.keys(choices);
  return keys.length === 0
    ? "no choices"
    : model.questionOrder
        .filter((id) => choices[id] !== undefined)
        .map((id) => `\`${id}=${choices[id]}\``)
        .join(", ");
}

/**
 * The bill of materials as a nested list.
 *
 * @param {Choices} choices
 */
function bomList(choices) {
  const SOURCES = {
    chosen: "",
    default: " (default)",
    only: " (the only option)",
    unset: "",
    "not-applicable": "",
  };
  return billOfMaterials(choices)
    .map(({ title, answers, notes }) =>
      [
        `- ${title}`,
        ...answers.map(
          (row) =>
            `  - ${row.label} ${
              row.answer === null
                ? "Not decided"
                : `**${row.answer}**${SOURCES[row.source]}`
            }`
        ),
        ...notes.map((note) => `  - Follows from the choices: ${note}`),
      ].join("\n")
    )
    .join("\n");
}

/** @param {string} source */
function mermaidBlock(source) {
  return ["```mermaid", source.trimEnd(), "```"].join("\n");
}

/**
 * When an option is available, as text.
 *
 * @param {Question} question
 * @param {import("./model").Option} option
 */
function availability(question, option) {
  if (option.unavailable) return option.unavailable;
  const reasons = [
    ...(option.requires ?? []).map(engine.requirementReason),
    ...model.questions.flatMap((other) =>
      other.options
        .filter((o) => o.excludes?.[question.id]?.includes(option.id))
        .map((o) => `Not available with ${o.label}`)
    ),
  ];
  return reasons.length === 0 ? "Always" : reasons.join(". ");
}

/**
 * The options and rules of one question, for the partial that the page of the
 * question shows next to its choice panel.
 *
 * @param {Question} question
 */
function questionMarkdown(question) {
  const excluding = question.options.some((o) => o.excludes);
  const intro = [
    `Options for "${question.label}", with the link key \`${question.id}\`.`,
    question.appliesWhen
      ? ` This question applies ${lowerFirst(
          question.notApplicableReason ??
            `with ${engine.describeApplies(question.appliesWhen)}`
        )}.`
      : "",
  ].join("");
  const rows = question.options.map((option) => [
    `\`${option.id}\``,
    `${option.label}${option.default ? " (default)" : ""}`,
    option.description ?? "",
    availability(question, option),
    ...(excluding
      ? [
          Object.entries(option.excludes ?? {})
            .map(
              ([target, ids]) =>
                `${ids
                  .map((id) => engine.findOption(target, id)?.label ?? id)
                  .join(" and ")} (\`${target}\`)`
            )
            .join(", ") || "Nothing",
        ]
      : []),
  ]);
  return [
    intro,
    table(
      [
        "Value",
        "Option",
        "Description",
        "When it's available",
        ...(excluding ? ["Rules out"] : []),
      ],
      rows
    ),
  ].join("\n\n");
}

/** The link keys and their values, for the overview. */
function linkKeysMarkdown() {
  const rows = model.questionOrder.map((id) => {
    const question = model.questionsById[id];
    return [
      `\`${id}\``,
      model.stepsById[question.step].title,
      question.label,
      question.options
        .filter((o) => !o.unavailable)
        .map((o) => `\`${o.id}\`${o.default ? " (default)" : ""}`)
        .join(", "),
    ];
  });
  const example = model.examples[model.examples.length - 1];
  const query = search(engine.resolve(example.choices).chosen);
  return [
    table(["Key", "Step", "Question", "Values"], rows),
    `For example, the link of the example "${example.title}" is [\`your-architecture/${query}\`](${pageDoc(
      "your-architecture"
    )}${query}).`,
  ].join("\n\n");
}

/** Every rule with its id, for the "All options" panel. */
function rulesMarkdown() {
  const rows = rules().map((rule) => {
    const subject = rule.page
      ? `Page: ${model.pagesById[rule.page].title}`
      : rule.option
        ? `${engine.findOption(rule.question ?? "", rule.option)?.label} (\`${
            rule.question
          }=${rule.option}\`)`
        : `Question: \`${rule.question}\``;
    return [`\`${rule.id}\``, subject, rule.reason];
  });
  return [
    `Every rule of the guided deployment, with the id that the [model](pathname://${MODEL_URL}) uses.`,
    table(["Rule", "Applies to", "Rule text"], rows),
  ].join("\n\n");
}

/** The architecture without choices, as text. */
function defaultArchitectureMarkdown() {
  return [
    "Without choices, the guide uses the default of every question. The bill of materials of the defaults:",
    bomList({}),
    "The Mermaid source of the diagram of the defaults:",
    mermaidBlock(diagrams.architectureDiagram({})),
  ].join("\n\n");
}

/** The worked examples, for the "Your architecture" page. */
function examplesMarkdown() {
  return model.examples
    .map((example) => {
      const { chosen } = engine.resolve(example.choices);
      return [
        `### ${example.title}`,
        example.description,
        `[Open this architecture](${pageDoc("your-architecture")}${search(
          chosen
        )}). Its link holds ${choicesText(
          chosen
        )}, and every other question takes its default.`,
        bomList(chosen),
        mermaidBlock(diagrams.architectureDiagram(chosen)),
      ].join("\n\n");
    })
    .join("\n\n");
}

const GENERATED_NOTE =
  "<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->";

/**
 * The Markdown partials, by file name in the `_generated` folder of the guided
 * pages.
 *
 * @returns {Record<string, string>}
 */
function partials() {
  /** @type {Record<string, string>} */
  const files = {};
  /**
   * @param {string} name
   * @param {string} body
   */
  const add = (name, body) => {
    files[name] = `${GENERATED_NOTE}\n\n${body}\n`;
  };
  for (const question of model.questions) {
    add(`_options-${question.id}.md`, questionMarkdown(question));
  }
  add("_link-keys.md", linkKeysMarkdown());
  add("_rules.md", rulesMarkdown());
  add("_default-architecture.md", defaultArchitectureMarkdown());
  add("_examples.md", examplesMarkdown());
  return files;
}

// Markdown export
// ---------------

/** Guided components without text of their own: dropped from the export. */
const DROPPED = [
  "GuidedProgress",
  "GuidedNext",
  "ChoicePanel",
  "ChoiceSummary",
  "FollowsFromChoices",
  "ChosenNote",
  "YourArchitecture",
  "AllOptions",
];

/**
 * Reads the props of a JSX tag: `compute="ecs"` and `compute={["eks", "ec2"]}`.
 *
 * @param {string} attributes
 * @returns {Condition}
 */
function readCondition(attributes) {
  /** @type {Condition} */
  const condition = {};
  for (const [, key, text, list] of attributes.matchAll(
    /(\w+)=(?:"([^"]*)"|\{(\[[^\]]*\])\})/g
  )) {
    condition[key] = list ? JSON.parse(list).map(String) : [text];
  }
  return condition;
}

/**
 * Turns the guided components in the Markdown export of a page into text.
 * `GuidedWhen` becomes a line that says which choices its content applies to,
 * and one where that content ends. The other components lose their tags: their
 * text comes from the partials inside them.
 *
 * @param {string} markdown
 */
function exportMarkdown(markdown) {
  /** @type {string[]} */
  const open = [];
  const dropped = new RegExp(`^\\s*</?(?:${DROPPED.join("|")})\\b[^>]*>\\s*$`);
  /** @type {string[]} */
  const lines = [];
  let removed = false;
  for (const line of markdown.split("\n")) {
    const start = line.match(/^(\s*)<GuidedWhen\b([^>]*)>\s*$/);
    const end = line.match(/^(\s*)<\/GuidedWhen>\s*$/);
    if (start) {
      const applies = engine.describeApplies(readCondition(start[2]));
      open.push(applies);
      lines.push(`${start[1]}_Applies to ${applies}:_`);
    } else if (end) {
      lines.push(`${end[1]}_End of the part for ${open.pop()}._`);
    } else if (line === GENERATED_NOTE || dropped.test(line)) {
      removed = true;
      continue;
    } else if (removed && line.trim() === "" && lines.at(-1)?.trim() === "") {
      // A removed tag leaves one blank line, not two.
      continue;
    } else {
      lines.push(line);
    }
    removed = false;
  }
  return lines
    .join("\n")
    .replaceAll("](pathname:///guided-deployment/", "](/guided-deployment/");
}

module.exports = {
  DOCS_PATH,
  PAGES_URL,
  MODEL_URL,
  SCHEMA_URL,
  rules,
  modelDocument,
  choicesSchema,
  partials,
  exportMarkdown,
};
