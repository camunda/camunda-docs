// @ts-check
/**
 * Find your architecture as data and as text, for tools, agents, and readers
 * without JavaScript. Everything here is generated from the model, the rules
 * engine, and the component graph, the same ones the interactive components
 * use:
 *
 * - `rules()`: every rule of the model, with a stable id and its reason.
 * - `modelDocument()`: the published `model.json`.
 * - `choicesSchema()`: the JSON Schema of a choices document, which accepts
 *   exactly the choices that the engine keeps.
 * - `partials()`: the Markdown partials that the guided pages import, so the
 *   Markdown export of a page holds its options, rules, and architecture as
 *   text.
 * - `docLinks()` and `docIds()`: every docs page that the model and the graph
 *   link to, and its doc id, so the components can link to it.
 *
 * `generate.js` writes the files.
 */

const fs = require("fs");
const path = require("path");
const model = require("./model");
const engine = require("./engine");
const graph = require("./graph");
const diagrams = require("./mermaid");
const download = require("./download");

/** The docs path of the guided pages, for Markdown links. */
const DOCS_PATH = "/self-managed/reference-architecture/guided/";
/** The published URL of the guided pages of `docs/`, the next version. */
const PAGES_URL = "/docs/next/self-managed/reference-architecture/guided/";
const MODEL_URL = "/guided-deployment/model.json";
const SCHEMA_URL = "/guided-deployment/choices.schema.json";
const SOURCE_URL =
  "https://github.com/camunda/camunda-docs/blob/main/src/components/GuidedDeployment/";
const REFERENCES_REPO =
  "https://github.com/camunda/camunda-deployment-references/tree/main/";
/** The published URL root of the `docs/` folder, the next version. */
const DOCS_URL = "/docs/next";
/** The site that the share links point to. */
const SITE_URL = "https://docs.camunda.io";

/** Stands for a question without an answer in the choices schema. */
const UNSET = "unset";

/**
 * @typedef {import("./model").Condition} Condition
 * @typedef {import("./model").Question} Question
 * @typedef {import("./engine").Choices} Choices
 * @typedef {object} Rule
 * @property {string} id
 * @property {"appliesWhen" | "unavailable" | "requires" | "excludes" | "recommends" | "nearest" | "shownWhen"} kind
 * @property {string=} question
 * @property {string=} option
 * @property {string=} page
 * @property {Condition=} condition The questions that must hold, for `appliesWhen` and `shownWhen`.
 * @property {Condition=} when The requirement holds only with these answers.
 * @property {Condition=} needs
 * @property {Condition=} excludes
 * @property {string[]=} nearest
 * @property {string} reason
 */

/**
 * The published URL of a docs path of the model, such as
 * `/components/hub/index.md#anchor`, in the next version. Uses the doc id,
 * because the URL follows the id, not the file name.
 *
 * @param {string} href
 */
function docUrl(href) {
  const [file, hash] = href.split("#");
  const id = docIds()[file] ?? file.replace(/\.md$/, "");
  const url = `${DOCS_URL}/${id.replace(/(^|\/)index$/, "")}`.replace(
    /\/?$/,
    "/"
  );
  return hash ? `${url}#${hash}` : url;
}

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
      (option.defaultWhen ?? []).forEach((condition, index) => {
        list.push({
          id: `${prefix}.recommends.${index}`,
          kind: "recommends",
          question: question.id,
          option: option.id,
          condition,
          reason: `Recommended with ${engine.describeApplies(condition)}`,
        });
      });
      if (option.nearest) {
        list.push({
          id: `${prefix}.nearest`,
          kind: "nearest",
          question: question.id,
          option: option.id,
          nearest: option.nearest,
          reason: `If a change rules it out, replaced by the first available of ${option.nearest
            .map((id) => engine.findOption(question.id, id)?.label ?? id)
            .join(", ")}`,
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
 * components and the rest of the architecture that the graph derives, the
 * bill of materials, and the Mermaid source of the diagram.
 *
 * @param {Choices} choices
 */
function architecture(choices) {
  const resolution = engine.resolve(choices);
  const derived = graph.derive(resolution.chosen);
  return {
    choices: resolution.chosen,
    answers: resolution.values,
    url: `${pageUrl("your-architecture")}${search(resolution.chosen)}`,
    components: derived.components,
    dependencies: derived.dependencies,
    topology: derived.topology,
    storage: derived.storage,
    exposure: derived.exposure,
    identity: derived.identity,
    references: derived.references.map((r) => ({
      ...r,
      docs: r.docs.map((d) => ({ label: d.label, url: docUrl(d.href) })),
      ...(r.repo ? { repoUrl: `${REFERENCES_REPO}${r.repo}` } : {}),
    })),
    warnings: derived.warnings,
    assumptions: derived.assumptions,
    billOfMaterials: billOfMaterials(resolution.chosen),
    mermaid: diagrams.architectureDiagram(resolution.chosen),
  };
}

/** How the engine reads choices, in words, for the model and the docs. */
const SEMANTICS = [
  "Choices are an object from question id to option id. The question id is also the query string key of a link, and the option id its value.",
  "The engine resolves the questions in questionOrder. A rule only looks at the answers to earlier questions.",
  "An answer applies when it is chosen, or else when it's the only enabled option, or else the first enabled option that earlier answers recommend (defaultWhen), or else the default of an enabled option. A question without such an answer is unset.",
  "appliesWhen: the question is asked only when the condition holds. An unset question in a condition counts as holding.",
  "requires: the option is disabled unless `needs` holds. With `when`, only while `when` holds, and an unset question in `when` counts as not holding. An unset question in `needs` counts as holding.",
  "excludes: while this option applies, the named options of a later question are disabled.",
  "unavailable: the option can't be chosen.",
  "implies: a link that holds this option and leaves out the named questions takes the named options for them, such as the operations preference of a platform.",
  "nearest: when a chosen option is disabled by a change, the first enabled option in its nearest list replaces it and counts as chosen. Without one, the choice is dropped with its reason, and the question falls back to its recommendation, default, or only option. Unknown keys and values are ignored.",
  "The graph derives the architecture from the answers that apply: a component is part of it when one of its selectedWhen conditions holds, and a dependency when both ends are. Every derived component names the rules that selected it.",
  "A reference architecture matches when its platform, region count, and secondary storage match the answers. Without one, the nearest references on the same platform are listed, and every reference lists the gaps between what it deploys and the architecture.",
  "Keys of the infrastructure-first guided deployment (legacy) are translated when a link holds them.",
];

/** The published model of the guided deployment. */
function modelDocument() {
  const allRules = rules();
  /** @param {(rule: Rule) => boolean} test */
  const ruleIds = (test) => allRules.filter(test).map((rule) => rule.id);
  return {
    title: "Find your architecture for Camunda 8 Self-Managed: model",
    description:
      "Every step, page, question, option, default, recommendation, and rule of Find your architecture, and the component graph that derives an architecture from the answers, generated from the sources that the interactive pages use. Validate choices with the choices schema, and open them with a link to the Your architecture page.",
    version: 2,
    camunda: graph.version.camunda,
    docsVersion: graph.version.docs,
    source: SOURCE_URL,
    docs: pageUrl("overview"),
    choicesSchema: SCHEMA_URL,
    link: {
      page: "your-architecture",
      url: pageUrl("your-architecture"),
      keys: model.questionOrder,
      legacyKeys: model.legacy,
      example: architecture(model.examples[0].choices).url,
    },
    semantics: SEMANTICS,
    questionOrder: model.questionOrder,
    steps: model.steps.map((step) => ({
      id: step.id,
      title: step.title,
      phase: step.phase,
      page: step.page,
      ...(step.label ? { label: step.label } : {}),
      ...(step.always ? { always: step.always } : {}),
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
      kind: question.kind ?? "choice",
      step: question.step,
      page: question.page,
      label: question.label,
      ...(question.concepts
        ? {
            concepts: question.concepts.map((c) => ({
              label: c.label,
              url: docUrl(c.href),
            })),
          }
        : {}),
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
        ...(option.defaultWhen ? { recommendedWhen: option.defaultWhen } : {}),
        ...(option.nearest ? { nearest: option.nearest } : {}),
        ...(option.implies ? { implies: option.implies } : {}),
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
    graph: {
      version: graph.version,
      components: graph.components.map((c) => ({
        id: c.id,
        label: c.label,
        role: c.role,
        ...(c.includes ? { includes: c.includes } : {}),
        url: docUrl(c.href),
        selectedWhen: c.selectedWhen,
      })),
      dependencies: graph.dependencies,
      references: graph.references.map((r) => ({
        ...r,
        docs: r.docs.map((d) => ({ label: d.label, url: docUrl(d.href) })),
        ...(r.repo ? { repoUrl: `${REFERENCES_REPO}${r.repo}` } : {}),
      })),
      warnings: graph.warnings.map((w) => ({
        ...w,
        links: (w.links ?? []).map((l) => ({
          label: l.label,
          url: docUrl(l.href),
        })),
      })),
      exposure: graph.exposure,
      storageGuidance: graph.storageGuidance.map((g) => ({
        ...g,
        links: (g.links ?? []).map((l) => ({
          label: l.label,
          url: docUrl(l.href),
        })),
      })),
      assumptions: graph.assumptions.map((a) => ({
        text: a.text,
        links: a.links.map((l) => ({ label: l.label, url: docUrl(l.href) })),
      })),
    },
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
    for (const condition of option.defaultWhen ?? []) {
      Object.keys(condition).forEach((key) => keys.add(key));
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
        // Unavailable options are left out of the values; pages aren't
        // choices; recommendations and nearest alternatives only decide the
        // answer of a question that a document leaves out or that a change
        // rules out, which the definitions above cover.
        return [];
    }
  });

  return {
    $schema: "http://json-schema.org/draft-07/schema#",
    $id: SCHEMA_URL,
    title: "Choices of Find your architecture for Camunda 8 Self-Managed",
    description: `An object from question id to option id, the same keys and values as the query string of a link to the Your architecture page. Leave out a question to take its recommendation or default. The schema accepts exactly the choices that Find your architecture keeps as they are: a choice that a rule disables fails, although the interactive pages replace it with its nearest alternative. Each rule in allOf names its id in the model (${MODEL_URL}) in $comment.`,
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
    recommended: " (recommended)",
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
 * Markdown links to docs pages.
 *
 * @param {{ label: string, href: string }[]} links
 */
function mdLinks(links) {
  return links.map((l) => `[${l.label}](${l.href})`).join(", ");
}

/**
 * The architecture that the graph derives from choices, as Markdown: the
 * reference architectures, components, dependencies, topology, storage,
 * identity, warnings, and assumptions.
 *
 * @param {Choices} choices
 * @param {string} heading The Markdown heading prefix of the parts, such as "####".
 */
function architectureMarkdown(choices, heading) {
  const derived = graph.derive(choices);
  const label = (/** @type {string} */ id) =>
    derived.components.find((c) => c.id === id)?.label ?? id;
  const references = derived.references.map((r) =>
    [
      `- ${r.title}: ${r.statusText}${r.match === "nearest" ? ", the nearest match" : ""}. ${mdLinks(r.docs)}${
        r.repo ? `, [Terraform and procedure](${REFERENCES_REPO}${r.repo})` : ""
      }.${r.note ? ` ${r.note}` : ""}`,
      ...r.gaps.map((gap) => `  - ${gap}`),
    ].join("\n")
  );
  const notes = (
    /** @type {{ text: string, links: { label: string, href: string }[] }[]} */ items
  ) =>
    items.map(
      (item) =>
        `- ${item.text}${item.links.length > 0 ? ` See ${mdLinks(item.links)}.` : ""}`
    );
  return [
    `${heading} Reference architectures`,
    references.join("\n"),
    `${heading} Components`,
    table(
      ["Component", "What it does", "Why it's here"],
      derived.components.map((c) => [
        `[${c.label}](${c.href})`,
        `${c.role}${c.includes ? ` Includes ${c.includes.join(", ")}.` : ""}`,
        `${c.because.map((b) => b.text).join(". ")}.`,
      ])
    ),
    `${heading} Dependencies`,
    derived.dependencies
      .map((d) => `- ${label(d.from)} → ${label(d.to)}: ${d.label}`)
      .join("\n"),
    `${heading} Topology, storage, and identity`,
    [
      `- Topology: ${derived.topology.text}`,
      `- Secondary storage of the Orchestration Cluster: ${derived.storage.orchestrationCluster}.`,
      `- Sign-in to the Orchestration Cluster: ${derived.identity.orchestrationCluster}.`,
      ...(derived.identity.managementIdentity
        ? [`- Management Identity: ${derived.identity.managementIdentity}.`]
        : []),
      ...notes(derived.storage.guidance),
    ].join("\n"),
    `${heading} Exposure`,
    derived.exposure.map((e) => `- ${e.text}`).join("\n"),
    ...(derived.warnings.length > 0
      ? [`${heading} Warnings`, notes(derived.warnings).join("\n")]
      : []),
    `${heading} Assumptions`,
    notes(derived.assumptions).join("\n"),
  ].join("\n\n");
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
 * When an option is the recommended answer, and what replaces it, as text.
 *
 * @param {Question} question
 * @param {import("./model").Option} option
 */
function recommendation(question, option) {
  const parts = [
    ...(option.defaultWhen ?? []).map(
      (c) => `Recommended with ${engine.describeApplies(c)}`
    ),
    ...(option.default ? ["Default"] : []),
    ...(option.nearest
      ? [
          `Replaced by ${option.nearest
            .map((id) => engine.findOption(question.id, id)?.label ?? id)
            .join(", or else ")} when ruled out`,
        ]
      : []),
  ];
  return parts.length === 0 ? "" : parts.join(". ");
}

/**
 * The options and rules of one question, for the partial that the page of the
 * question shows next to its choice panel.
 *
 * @param {Question} question
 */
function questionMarkdown(question) {
  const excluding = question.options.some((o) => o.excludes);
  const recommending = question.options.some((o) => o.defaultWhen || o.nearest);
  const intro = [
    question.kind === "toggle"
      ? `"${question.label}": the link key \`${question.id}\` is \`yes\` when it applies, and \`no\` (the default) when it doesn't.`
      : `Options for "${question.label}", with the link key \`${question.id}\`.`,
    question.appliesWhen
      ? ` This question applies ${lowerFirst(
          question.notApplicableReason ??
            `with ${engine.describeApplies(question.appliesWhen)}`
        )}.`
      : "",
  ].join("");
  if (question.kind === "toggle") return intro;
  const rows = question.options.map((option) => [
    `\`${option.id}\``,
    `${option.label}${option.default ? " (default)" : ""}`,
    option.description ?? "",
    availability(question, option),
    ...(recommending ? [recommendation(question, option)] : []),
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
  // The engine recommends the first enabled option whose recommendation
  // applies, so say which one wins when several apply.
  const recommended = question.options.filter((o) => o.defaultWhen);
  return [
    intro,
    table(
      [
        "Value",
        "Option",
        "Description",
        "When it's available",
        ...(recommending ? ["Recommended and replaced"] : []),
        ...(excluding ? ["Rules out"] : []),
      ],
      rows
    ),
    ...(recommended.length > 1
      ? [
          `When the recommendations of more than one available option apply, the first of them in this table is recommended: ${recommended
            .map((o) => o.label)
            .join(", then ")}.`,
        ]
      : []),
  ].join("\n\n");
}

/**
 * The options and rules of every question of a step, for the partial inside
 * the choice panel of the step.
 *
 * @param {import("./model").Step} step
 */
function stepMarkdown(step) {
  const questions = step.questions.map((id) => model.questionsById[id]);
  if (step.label) {
    return [
      `"${step.label}" Each capability is a yes or no answer with its own link key. ${(
        step.always ?? []
      )
        .map((a) => `${a} is always part of the architecture`)
        .join(". ")}.`,
      table(
        ["Key", "Capability", "Values"],
        questions.map((q) => [`\`${q.id}\``, q.label, "`no` (default), `yes`"])
      ),
    ].join("\n\n");
  }
  return questions.map(questionMarkdown).join("\n\n");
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
    `Every rule of Find your architecture, with the id that the [model](pathname://${MODEL_URL}) uses.`,
    table(["Rule", "Applies to", "Rule text"], rows),
  ].join("\n\n");
}

/** The reference architectures and what each one deploys. */
function referencesMarkdown() {
  const yesNo = (/** @type {boolean} */ value) => (value ? "Yes" : "No");
  const rows = graph.references.map((r) => [
    r.title,
    `${mdLinks(r.docs.slice(0, 1))}${
      r.repo ? `, [Terraform](${REFERENCES_REPO}${r.repo})` : ""
    }`,
    graph.STATUS_TEXT[r.status],
    r.regions.join(", "),
    r.storageLabel,
    r.status === "guidance" ? "-" : yesNo(r.deploys.optimize),
    r.status === "guidance" ? "-" : yesNo(r.deploys.managementIdentity),
    r.status === "guidance" ? "-" : yesNo(r.deploys.hub),
    r.deploys.auth.length === 0
      ? "-"
      : r.deploys.auth
          .map((a) => engine.findOption("signIn", a)?.label ?? a)
          .join(", "),
  ]);
  return [
    `The reference architectures that Find your architecture recommends, for Camunda ${graph.version.camunda}, and what each one deploys. Components that a reference doesn't deploy are listed as gaps in your architecture.`,
    table(
      [
        "Reference architecture",
        "Documentation",
        "Status",
        "Regions",
        "Secondary storage",
        "Optimize",
        "Management Identity",
        "Camunda Hub",
        "Sign-in",
      ],
      rows
    ),
  ].join("\n\n");
}

/** The architecture without choices, as text. */
function defaultArchitectureMarkdown() {
  return [
    "Without choices, Find your architecture uses the recommendation or the default of every question.",
    architectureMarkdown({}, "####"),
    "#### Bill of materials",
    bomList({}),
    "#### Diagram",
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
        )}, and every other question takes its recommendation or default. Link to share: \`${SITE_URL}${
          architecture(chosen).url
        }\`.`,
        architectureMarkdown(chosen, "####"),
        "#### Bill of materials",
        bomList(chosen),
        "#### Diagram",
        mermaidBlock(diagrams.architectureDiagram(chosen)),
      ].join("\n\n");
    })
    .join("\n\n");
}

const GENERATED_NOTE =
  "<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->";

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
  for (const step of model.steps) {
    if (step.questions.length === 0) continue;
    add(`_options-${step.id}.md`, stepMarkdown(step));
  }
  add("_link-keys.md", linkKeysMarkdown());
  add("_rules.md", rulesMarkdown());
  add("_references.md", referencesMarkdown());
  add("_default-architecture.md", defaultArchitectureMarkdown());
  add("_examples.md", examplesMarkdown());
  // Required here, not at the top: the interview uses the helpers of this file.
  for (const [name, body] of Object.entries(require("./agent").partials())) {
    add(name, body);
  }
  return files;
}

/**
 * Every docs page that the model and the graph link to, as docs paths such as
 * `/components/hub/index.md`, without anchors.
 */
function docLinks() {
  /** @type {{ href: string }[]} */
  const links = [
    ...Object.values(model.concepts),
    ...model.questions.flatMap((q) => q.concepts ?? []),
    ...graph.components,
    ...graph.references.flatMap((r) => r.docs),
    ...graph.warnings.flatMap((w) => w.links ?? []),
    ...graph.storageGuidance.flatMap((g) => g.links ?? []),
    ...graph.assumptions.flatMap((a) => a.links),
  ];
  return [...new Set(links.map((l) => l.href.split("#")[0]))].sort();
}

const DOCS_ROOT = path.join(__dirname, "../../../docs");

/** @type {Record<string, string> | undefined} */
let cachedDocIds;

/**
 * The doc id of every page in `docLinks()`: its folder and the `id` of its
 * front matter, or its file name. The URL of a page follows its id.
 *
 * @returns {Record<string, string>}
 */
function docIds() {
  if (cachedDocIds) return cachedDocIds;
  /** @type {Record<string, string>} */
  const ids = {};
  for (const href of docLinks()) {
    const file = path.join(DOCS_ROOT, href);
    if (!fs.existsSync(file)) continue;
    const front = fs.readFileSync(file, "utf8").split("\n---\n")[0];
    const id = front.match(/^id:\s*["']?([^"'\n]+?)["']?\s*$/m)?.[1];
    const dir = path.posix.dirname(href).replace(/^\//, "");
    ids[href] = `${dir}/${id ?? path.posix.basename(href, ".md")}`;
  }
  cachedDocIds = ids;
  return ids;
}

/**
 * The labels of the selector axes of a key, such as `["eks","1","search"]`.
 *
 * @param {string[]} axes
 * @param {string} key
 */
function keyLabels(axes, key) {
  const values = JSON.parse(key);
  return axes.map((axis, i) => {
    const option = model.questionsById[axis]?.options?.find(
      (/** @type {{ id: string }} */ o) => o.id === values[i]
    );
    return option?.label ?? String(values[i]);
  });
}

/**
 * The support statuses of a target's bundles, with their counts: what a
 * download carries, the weakest of the target and the chosen options.
 *
 * @param {import("./download").PinFamily} family
 * @param {string} id
 */
function bundleStatuses(family, id) {
  return Object.entries(family.targets[id].bundleStatuses).map(
    ([status, count]) =>
      `${
        /** @type {Record<string, string>} */ (download.STATUS_WORDS)[status] ??
        status
      } (${count})`
  );
}

/**
 * The Kubernetes selector of the pin, by platform, region count, and
 * secondary storage, in the order of their options. Amazon ECS is left out:
 * its bundles are a family of their own.
 *
 * @param {import("./download").Pin} pin
 */
function downloadSelector(pin) {
  const axes = ["platform", "regions", "storage"];
  const order = (/** @type {string} */ key) =>
    JSON.parse(key).map(
      (/** @type {string} */ value, /** @type {number} */ i) =>
        model.questionsById[axes[i]].options.findIndex(
          (/** @type {{ id: string }} */ o) => o.id === value
        )
    );
  return pin.families[download.KUBERNETES].selector
    .filter((entry) => JSON.parse(entry.key)[0] !== "ecs")
    .sort((a, b) => {
      const x = order(a.key);
      const y = order(b.key);
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
    });
}

/**
 * The Markdown of the downloads, from the pin: the release, the versions
 * of each family, and what each platform, region count, and storage get.
 * The page shows it as text, and the Markdown export holds it, so readers
 * and agents learn what can be downloaded without running the page.
 *
 * @param {import("./download").Pin} pin
 */
function downloadsMarkdown(pin) {
  const { reference } = pin;
  const source = pin.release
    ? `the release [\`${pin.release.tag}\`](${pin.release.url}) of [camunda-deployment-references](${reference.repository}), commit \`${reference.commit}\``
    : `commit \`${reference.commit}\` of [camunda-deployment-references](${reference.repository}), which has no release yet`;
  const kubernetes = pin.families[download.KUBERNETES];
  const ecs = pin.families[download.ECS];
  /**
   * @param {import("./download").PinFamily} family
   * @param {string} id
   */
  const coverage = (family, id) => {
    const target = family.targets[id];
    return `${target.bundles} of ${target.combinations}`;
  };
  const statuses = (
    /** @type {import("./download").PinFamily} */ family,
    /** @type {string} */ id
  ) => bundleStatuses(family, id).join("; ");
  const axes = ["platform", "regions", "storage"];
  const selector = downloadSelector(pin);
  const rows = selector.map((entry) => {
    const labels = keyLabels(axes, entry.key);
    if (entry.target) {
      const target = kubernetes.targets[entry.target];
      return [
        ...labels,
        `${target.title} (\`${entry.target}\`)`,
        statuses(kubernetes, entry.target),
        coverage(kubernetes, entry.target),
      ];
    }
    return [
      ...labels,
      `No bundle: ${(entry.refused ?? []).join(" ")}`,
      "-",
      "-",
    ];
  });
  const ecsTargets = Object.keys(ecs.targets).map((id) => {
    const target = ecs.targets[id];
    return [
      "Amazon ECS with Fargate",
      `${target.title} (\`${id}\`)`,
      statuses(ecs, id),
      coverage(ecs, id),
    ];
  });
  return [
    "<!-- Generated from src/components/GuidedDeployment/release.pin.json by generate.js. Don't edit. -->",
    "",
    `The bundles come from the docs manifest \`${pin.name}\` of ${source}. Every bundle is a zip that the reference release builds, attests with GitHub artifact attestations, and publishes as a release asset. The docs host no bundle: the docs build checks the manifest against the SHA-256 that the docs pin, and this section links the zip of your choices on the release, with its SHA-256 and the commands that check its provenance. A manifest that doesn't match offers no download.`,
    "",
    pin.release
      ? "Download links name the release by its tag, never `latest` or a branch, so a link always gets the same zip."
      : "No release of the reference is pinned in these docs yet, so this section offers no download. The tables say which bundle each choice set gets once a release is pinned.",
    "",
    `- ${ecs.title}: contract \`${ecs.rules.schema}\`.`,
    `- ${kubernetes.title}: catalog ${kubernetes.rules.catalogVersion}, \`${kubernetes.rules.schema}\`, graph version ${kubernetes.rules.graphVersion}.`,
    "",
    "A bundle's support status is the weakest of its reference architecture and of each option you choose, so it can be lower than the status of the reference architecture. The tables count the bundles of each status.",
    "",
    "Amazon ECS bundles are Terraform only:",
    "",
    table(
      [
        "Platform",
        "Bundle",
        "Support status of the bundles",
        "Supported choice sets",
      ],
      ecsTargets
    ),
    "",
    "Kubernetes bundles hold the reference Terraform and procedure, the merged Helm values of each release, and the component configuration (`extraConfiguration`). A choice set that the table counts as unsupported gets the reasons instead of a download.",
    "",
    table(
      [
        "Platform",
        "Regions",
        "Secondary storage",
        "Bundle",
        "Support status of the bundles",
        "Supported choice sets",
      ],
      rows
    ),
    "",
    "An AI agent gives the user the link to share their architecture, and tells them to use **Download** in this section, which names the exact release asset and its SHA-256. A choice set without a bundle has no download link.",
    "",
  ].join("\n");
}

module.exports = {
  table,
  SITE_URL,
  downloadsMarkdown,
  downloadSelector,
  bundleStatuses,
  DOCS_PATH,
  PAGES_URL,
  MODEL_URL,
  SCHEMA_URL,
  rules,
  modelDocument,
  choicesSchema,
  partials,
  docLinks,
  docIds,
  docUrl,
};
