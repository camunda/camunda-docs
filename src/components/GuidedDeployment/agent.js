// @ts-check
/**
 * The Markdown interview of Find your architecture: the instructions that an
 * AI agent reads in the Markdown export of the guided pages, so it can guide a
 * reader from the first question to an architecture without the interactive
 * pages, JavaScript, or JSON.
 *
 * Every rule, option, and table here is generated from the model and the
 * graph, in their ids, so the agent applies the same rules as the engine. It
 * isn't a second rule model: a test runs the procedure that these files
 * describe, reading only the exported Markdown, and compares it with
 * `engine.resolve()` and `graph.derive()`. The rules engine stays the final
 * authority: the Your architecture page, opened with the link of the choices,
 * derives the architecture again.
 *
 * Downloads: the result contract sends the user to the download section of
 * Your architecture only for the choice sets that the docs manifest of the
 * pinned reference release has a bundle for: the selector of the pin, as the
 * coverage table of that section (`downloadRows`), and the answers that each
 * bundle refuses whatever the others are (`refusalItems`), which the pin
 * records from the manifest's entries. The page looks the choice set up again
 * before it links the zip among the release assets.
 */

const model = require("./model");
const engine = require("./engine");
const graph = require("./graph");
const artifacts = require("./artifacts");
const download = require("./download");
const manifestLib = require("./manifest");
const pin = require("./release.pin.json");

/**
 * @typedef {import("./model").Condition} Condition
 * @typedef {import("./model").Question} Question
 * @typedef {import("./model").Option} Option
 * @typedef {import("./model").Page} Page
 */

const DOCS_PATH = "/self-managed/reference-architecture/guided/";
const INTERVIEW_DOC = `${DOCS_PATH}agent-interview.md`;
const REFERENCES_REPO =
  "https://github.com/camunda/camunda-deployment-references/tree/main/";

/** The download section of the Your architecture page. */
const DOWNLOAD_SECTION = `[Download your bundle](${DOCS_PATH}your-architecture.md#download-your-bundle)`;

/** @param {string} pageId */
function pageDoc(pageId) {
  return `${DOCS_PATH}${model.pagesById[pageId].path}.md`;
}

/** @param {string} pageId */
function pageLink(pageId) {
  return `[${model.pagesById[pageId].title}](${pageDoc(pageId)})`;
}

/**
 * @param {string[]} ids
 * @param {string} conjunction
 */
function codeList(ids, conjunction = "or") {
  const items = ids.map((id) => `\`${id}\``);
  return items.length <= 2
    ? items.join(` ${conjunction} `)
    : `${items.slice(0, -1).join(", ")}, ${conjunction} ${items[items.length - 1]}`;
}

/**
 * A condition in the notation of the interview: "`regions` is `2` or `3` and
 * `platform` is `eks`".
 *
 * @param {Condition} condition
 */
function condition(condition) {
  return Object.entries(condition)
    .map(([key, ids]) => `\`${key}\` is ${codeList(ids)}`)
    .join(" and ");
}

/**
 * A guarded item of the graph, as the condition under which it's listed.
 *
 * @param {{ when?: Condition, unless?: Condition }} item
 */
function guard(item) {
  const when = item.when ? condition(item.when) : "Always";
  return item.unless ? `${when}, except when ${condition(item.unless)}` : when;
}

/**
 * Guarded items of the graph, such as the warnings, as a list: the id, the
 * condition, and the text.
 *
 * @param {import("./graph").Warning[]} items
 */
function guardedList(items) {
  return items
    .map(
      (item) =>
        `- \`${item.id}\` (listed when ${lowerFirst(guard(item))}): ${item.text}${
          item.links?.length ? ` See ${mdLinks(item.links)}.` : ""
        }`
    )
    .join("\n");
}

/** @param {string} text */
function lowerFirst(text) {
  return text.startsWith("Always") ? `a${text.slice(1)}` : text;
}

/** @param {{ label: string, href: string }[]} links */
function mdLinks(links) {
  return links.map((l) => `[${l.label}](${l.href})`).join(", ");
}

/**
 * The rules of one option, as list items with their rule ids, in the order
 * that the engine checks them.
 *
 * @param {Question} question
 * @param {Option} option
 */
function optionRules(question, option) {
  const prefix = `${question.id}.${option.id}`;
  const id = `\`${option.id}\``;
  /** @type {string[]} */
  const items = [];
  if (option.unavailable) {
    items.push(
      `\`${prefix}.unavailable\`: ${id} is always unavailable. Reason: ${option.unavailable}.`
    );
  }
  /** @type {Map<string, number>} */
  const seen = new Map();
  for (const requirement of option.requires ?? []) {
    const base = [
      `${prefix}.requires.${Object.keys(requirement.needs).join("+")}`,
      ...(requirement.when
        ? [`when.${Object.keys(requirement.when).join("+")}`]
        : []),
    ].join(".");
    // Numbered from the second, as `artifacts.rules()` numbers them.
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    const ruleId = count > 1 ? `${base}.${count}` : base;
    const scope = requirement.when
      ? ` when ${condition(requirement.when)},`
      : "";
    items.push(
      `\`${ruleId}\`: ${id} is unavailable${scope} unless ${condition(
        requirement.needs
      )}. Reason: ${engine.requirementReason(requirement)}.`
    );
  }
  for (const other of model.questions) {
    for (const excluding of other.options) {
      if (!excluding.excludes?.[question.id]?.includes(option.id)) continue;
      items.push(
        `\`${other.id}.${excluding.id}.excludes.${question.id}\`: ${id} is unavailable when \`${other.id}\` is \`${excluding.id}\`. Reason: Not available with ${excluding.label}.`
      );
    }
  }
  (option.defaultWhen ?? []).forEach((when, index) => {
    items.push(
      `\`${prefix}.recommends.${index}\`: ${id} is recommended when ${condition(when)}.`
    );
  });
  if (option.nearest) {
    items.push(
      `\`${prefix}.nearest\`: if a change makes a chosen ${id} unavailable, replace it with the first available of ${codeList(
        option.nearest
      )}.`
    );
  }
  return items;
}

/**
 * The block of one question: what to ask, when it applies, its options, and
 * its rules.
 *
 * @param {Question} question
 */
function questionBlock(question) {
  const byDefault = question.options.find((o) => o.default);
  const concepts = question.concepts ?? [];
  const applies = question.appliesWhen
    ? `Applies only when ${condition(question.appliesWhen)} (rule \`${
        question.id
      }.appliesWhen\`). Otherwise, it has no answer: don't ask it, remove it from the choices, and tell the user: ${
        question.notApplicableReason ?? "No longer applies"
      }.`
    : "Applies always.";
  const rules = question.options.flatMap((o) => optionRules(question, o));
  return [
    `#### Question \`${question.id}\``,
    `Ask: "${question.label}"${
      concepts.length > 0 ? ` Learn more: ${mdLinks(concepts)}.` : ""
    } ${applies}`,
    artifacts.table(
      ["Option ID", "Option", "Description"],
      question.options.map((o) => [
        `\`${o.id}\``,
        `${o.label}${o.default ? " (default)" : ""}`,
        o.description ?? "",
      ])
    ),
    rules.length > 0
      ? `Rules:\n\n${rules.map((r) => `- ${r}`).join("\n")}`
      : "Rules: none. Every option is always available.",
    `Without a choice: the only available option, or else the first available option in the table that is recommended, or else ${
      byDefault
        ? `\`${byDefault.id}\`, the default, if it's available`
        : "no answer"
    }.`,
  ].join("\n\n");
}

/**
 * The block of a step of yes or no questions, such as Capabilities: one
 * question with several answers.
 *
 * @param {import("./model").Step} step
 */
function toggleBlock(step) {
  const questions = step.questions.map((id) => model.questionsById[id]);
  const rules = questions.flatMap((q) =>
    q.options.flatMap((o) => optionRules(q, o))
  );
  return [
    `#### Questions ${codeList(step.questions, "and")}`,
    `Ask: "${step.label}" as one question: the user picks any number of these, or none. ${(
      step.always ?? []
    )
      .map((a) => `${a} is always part of the architecture.`)
      .join(
        " "
      )} Record \`key=yes\` for each capability that the user picks, and nothing for the others: they stay \`no\`. To drop a capability later, remove its key.`,
    artifacts.table(
      ["Key", "Capability", "Values", "Learn more"],
      questions.map((q) => [
        `\`${q.id}\``,
        q.label,
        q.options
          .map((o) => `\`${o.id}\`${o.default ? " (default)" : ""}`)
          .join(", "),
        mdLinks(q.concepts ?? []),
      ])
    ),
    rules.length > 0
      ? `Rules:\n\n${rules.map((r) => `- ${r}`).join("\n")}`
      : "Rules: none. Each key is `yes` or `no`, and `no` without a choice.",
  ].join("\n\n");
}

/**
 * Where to go after a page: the next page of the flow, with the condition of
 * every page that the flow can skip.
 *
 * @param {string} pageId
 */
function nextMarkdown(pageId) {
  const index = model.pages.findIndex((p) => p.id === pageId);
  /** @type {string[]} */
  const parts = [];
  for (const page of model.pages.slice(index + 1)) {
    if (!page.shownWhen) {
      parts.push(
        `read ${pageLink(page.id)}${
          page.id === "your-architecture"
            ? ": its result contract is the last part of the page"
            : ""
        }`
      );
      break;
    }
    parts.push(
      `read ${pageLink(page.id)} when ${condition(page.shownWhen)} (rule \`page.${page.id}.shownWhen\`)`
    );
  }
  if (parts.length === 0) return "";
  return `**Next:** ${parts.join(", or else ")}.`;
}

/** The first lines of every page. */
const PREAMBLE = `These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](${INTERVIEW_DOC}) first: they explain the choices, the order, and the notation.`;

/**
 * The agent instructions of one page of the flow.
 *
 * @param {Page} page
 */
function pageMarkdown(page) {
  const step = page.step ? model.stepsById[page.step] : undefined;
  if (page.id === "overview") {
    return `AI agents that guide a user through Find your architecture: read the [agent instructions](${INTERVIEW_DOC}), then ${pageLink(
      model.pages[1].id
    )}. Every page of the flow has instructions like these in its Markdown, so you don't need the interactive pages, JavaScript, or JSON.`;
  }
  /** @type {string[]} */
  const parts = [PREAMBLE];
  if (step && step.questions.length > 0) {
    parts.push(
      `This step asks ${
        step.label || step.questions.length === 1
          ? "one question"
          : `${step.questions.length} questions, one at a time, in this order`
      }. Apply the rules to the choices that you hold, and offer the available options only. Record the answer of the user before you go on. When only one option is available, don't ask, and record nothing: say that it applies, and why.`
    );
    if (step.label) parts.push(toggleBlock(step));
    else {
      for (const id of step.questions) {
        parts.push(questionBlock(model.questionsById[id]));
      }
    }
  } else if (page.id === "recommendation") {
    parts.push(
      `This step asks nothing. Present the recommendation of the answers: give every question that has no answer yet the answer that it takes without a choice, under the rules of its step, then derive the components, dependencies, topology, storage, identity, exposure, and warnings with the tables of the [result contract](${pageDoc(
        "your-architecture"
      )}). The reference architectures and the download come on the next page.`
    );
  } else if (page.id === "your-architecture") {
    parts.push(
      `This is the last step. Present the result as the result contract below describes, from its tables and nothing else. To change an answer afterwards, go back to the step of the question, and come back here.`
    );
    parts.push(resultContract());
  }
  const next = nextMarkdown(page.id);
  if (next) parts.push(next);
  return parts.join("\n\n");
}

// The result contract
// -------------------

/** The domains of the facts that the gaps of a reference depend on. */
function gapFactors() {
  /** @param {string} id */
  const options = (id) => model.questionsById[id].options.map((o) => o.id);
  return {
    regions: options("regions"),
    storage: options("storage"),
    signIn: options("signIn"),
    backup: options("backup"),
    optimize: ["yes", "no"],
    hub: ["yes", "no"],
    "management-identity": ["yes", "no"],
  };
}

const COMPONENT_FACTORS = ["optimize", "hub", "management-identity"];

/**
 * A fact of a gap, as text: an answer, or a component that is or isn't part
 * of the architecture.
 *
 * @param {string} factor
 * @param {string[]} values
 */
function factorText(factor, values) {
  if (COMPONENT_FACTORS.includes(factor)) {
    return `component \`${factor}\` ${values[0] === "yes" ? "is" : "isn't"} included`;
  }
  return `\`${factor}\` is ${codeList(values)}`;
}

/**
 * The gaps of a reference, as rows: the condition and the text. Computed by
 * running `graph.referenceGaps()` over every combination of the facts that
 * it reads, and grouping the combinations by gap. Throws when a gap doesn't
 * follow from a plain condition, so the table can't be wrong.
 *
 * @param {import("./graph").Reference} reference
 */
function gapRows(reference) {
  const factors = gapFactors();
  const keys = Object.keys(factors);
  /** @type {Record<string, string>[]} */
  let combos = [{}];
  for (const key of keys) {
    combos = combos.flatMap((c) =>
      factors[/** @type {keyof typeof factors} */ (key)].map((v) => ({
        ...c,
        [key]: v,
      }))
    );
  }
  /** @type {Map<string, Record<string, string>[]>} */
  const byGap = new Map();
  /** @type {string[][]} */
  const orders = [];
  for (const combo of combos) {
    const values = {
      platform: reference.platform,
      regions: combo.regions,
      storage: combo.storage,
      signIn: combo.signIn,
      backup: combo.backup,
    };
    const ids = COMPONENT_FACTORS.filter((c) => combo[c] === "yes");
    const gaps = graph.referenceGaps(reference, values, ids);
    orders.push(gaps);
    for (const gap of gaps) byGap.set(gap, [...(byGap.get(gap) ?? []), combo]);
  }
  // The order of the gaps: the order in which the graph lists them.
  const texts = [...byGap.keys()];
  /** @param {string} a @param {string} b */
  const before = (a, b) =>
    orders.some(
      (o) => o.includes(a) && o.includes(b) && o.indexOf(a) < o.indexOf(b)
    );
  texts.sort((a, b) => (before(a, b) ? -1 : before(b, a) ? 1 : 0));
  return texts.map((text) => {
    const matching = /** @type {Record<string, string>[]} */ (byGap.get(text));
    /** @type {string[]} */
    const parts = [];
    let size = 1;
    for (const key of keys) {
      const all = factors[/** @type {keyof typeof factors} */ (key)];
      const seen = all.filter((v) => matching.some((c) => c[key] === v));
      size *= seen.length;
      if (seen.length < all.length) parts.push(factorText(key, seen));
    }
    if (size !== matching.length) {
      throw new Error(
        `The gap "${text}" of ${reference.id} doesn't follow from a plain condition`
      );
    }
    return [`\`${reference.id}\``, parts.join(" and ") || "Always", text];
  });
}

/** The answers of the reference selection table, every combination. */
function selectionRows() {
  /** @param {string} id */
  const options = (id) => model.questionsById[id].options.map((o) => o.id);
  /** @type {string[][]} */
  const rows = [];
  // Only the combinations that the rules of the regions and storage
  // questions allow: an answer that they don't name doesn't count.
  /**
   * @param {string} id
   * @param {string} option
   * @param {Record<string, string>} earlier
   */
  const allowed = (id, option, earlier) => {
    const question = model.questionsById[id];
    const state = question.options.find((o) => o.id === option);
    return (
      state !== undefined &&
      engine.disabledReasons(question, state, earlier).length === 0
    );
  };
  for (const platform of options("platform")) {
    for (const regions of options("regions")) {
      if (!allowed("regions", regions, { platform })) continue;
      for (const storage of options("storage")) {
        if (!allowed("storage", storage, { platform, regions })) continue;
        const values = { platform, regions, storage };
        const matched = graph.matchReferences(values, []);
        const primary = graph.references.find((r) => r.id === matched[0]?.id);
        const storageLabel =
          primary && primary.storage.includes(storage)
            ? primary.storageLabel
            : (engine.findOption("storage", storage)?.label ?? storage);
        rows.push([
          `\`${platform}\``,
          `\`${regions}\``,
          `\`${storage}\``,
          matched.length > 0
            ? matched.map((r) => `\`${r.id}\``).join(", ")
            : "None",
          matched[0]?.match === "nearest"
            ? "The nearest match"
            : matched.length > 0
              ? "Exact"
              : "-",
          storageLabel,
        ]);
      }
    }
  }
  return rows;
}

/** The topology of every region count and zone layout that the rules allow. */
function topologyRows() {
  const regions = model.questionsById.regions;
  const zones = model.questionsById.zones;
  return regions.options.flatMap((r) =>
    zones.options
      .filter(
        (z) => engine.disabledReasons(zones, z, { regions: r.id }).length === 0
      )
      .map((z) => [
        `\`${r.id}\``,
        `\`${z.id}\``,
        graph.topology({ regions: r.id, zones: z.id }).text,
      ])
  );
}

/** The sign-in of the Orchestration Cluster and of Management Identity. */
function identityRows() {
  return model.questionsById.signIn.options.map((o) => {
    const without = graph.identity({ signIn: o.id }, []);
    const withMi = graph.identity({ signIn: o.id }, ["management-identity"]);
    return [
      `\`${o.id}\``,
      without.orchestrationCluster,
      withMi.managementIdentity ?? "",
    ];
  });
}

/** The result contract and its tables, for the Your architecture page. */
function resultContract() {
  const { table } = artifacts;
  const label = (/** @type {string} */ id) =>
    graph.components.find((c) => c.id === id)?.label ?? id;
  const experimental = graph.references.filter(
    (r) => r.status === "experimental"
  );
  const order = model.questionOrder.map((id) => `\`${id}\``).join(", ");
  return [
    "#### Result contract",
    "Present the result in these parts, in this order. Take every part from the tables below, for the answers that apply: the answers in the choices, and for every other question that applies, the answer that it takes without a choice. Don't add components, platforms, reference architectures, or downloads that the tables don't list.",
    [
      `1. **Link**: \`${artifacts.SITE_URL}/docs/next${DOCS_PATH}your-architecture/?<choices>\`, where \`<choices>\` holds every key of the choices as \`key=value\`, joined with \`&\`, in the order ${order}. Leave out the questions that take their answer without a choice. Without choices, it's the page without \`?\`.`,
      "2. **Answers**: every question that applies, its answer, and whether the user chose it, or it's the recommendation, the default, or the only option left.",
      "3. **Reference architectures**: from the reference selection table, each with its status, its documentation and Terraform links, its note, and its gaps from the gap table. Mark the nearest match as such.",
      "4. **Components**: every component that an inclusion rule includes, in the order of the components table, with what it does and why it's here: the reasons of every rule that holds.",
      "5. **Dependencies**: every row of the dependencies table whose two components are included and whose condition holds.",
      "6. **Topology**: the row of the topology table for `regions` and `zones`.",
      "7. **Storage**: the secondary storage of the Orchestration Cluster from the reference selection table, then every storage guidance row that holds.",
      "8. **Identity**: the row of the identity table for `signIn`. Mention Management Identity only when component `management-identity` is included.",
      "9. **Exposure**: every exposure row that holds.",
      "10. **Warnings**: every warning row that holds, in table order, then the experimental warning of each listed reference that has one, in the order of the references.",
      "11. **Assumptions**: all of them.",
      "12. **Downloads**: the row of the download table for `platform`, `regions`, and `storage`, as the downloads part below says. Never offer a download that it doesn't.",
    ].join("\n"),
    "The Your architecture page, opened with the link, derives the architecture with the rules engine. That's the final check: if the user reports a difference, the page is right.",
    "#### Components",
    table(
      ["Component ID", "Component", "What it does", "Learn more"],
      graph.components.map((c) => [
        `\`${c.id}\``,
        c.label,
        `${c.role}${c.includes ? ` Includes ${c.includes.join(", ")}.` : ""}`,
        `[${c.label}](${c.href})`,
      ])
    ),
    "A component is included when at least one of its rules holds:",
    graph.components
      .flatMap((c) =>
        c.selectedWhen.map(
          (s) =>
            `- \`${s.rule}\` includes \`${c.id}\` (holds when ${
              s.when ? condition(s.when) : "always"
            }): ${s.because}.`
        )
      )
      .join("\n"),
    "#### Dependencies",
    table(
      ["From", "To", "Listed when both are included and", "Dependency"],
      graph.dependencies.map((d) => [
        `\`${d.from}\``,
        `\`${d.to}\``,
        d.when ? condition(d.when) : "Always",
        `${label(d.from)} → ${label(d.to)}: ${d.label}`,
      ])
    ),
    "#### Topology",
    table(["`regions`", "`zones`", "Topology"], topologyRows()),
    "#### Reference architectures",
    graph.references
      .map(
        (r) =>
          `- \`${r.id}\`: ${r.title}. ${graph.STATUS_TEXT[r.status]}. Documentation: ${mdLinks(
            r.docs
          )}. Terraform and procedure: ${
            r.repo ? `[${r.repo}](${REFERENCES_REPO}${r.repo})` : "none"
          }.${r.note ? ` ${r.note}` : ""}`
      )
      .join("\n"),
    "The reference architectures for the answers, in order, and the secondary storage of the Orchestration Cluster:",
    table(
      [
        "`platform`",
        "`regions`",
        "`storage`",
        "Reference architectures",
        "Match",
        "Secondary storage of the Orchestration Cluster",
      ],
      selectionRows()
    ),
    "The gaps of each listed reference, in this order: every gap of the reference whose condition holds. A component condition looks at the components that the inclusion rules include.",
    graph.references
      .map((r) =>
        [
          `- \`${r.id}\`:`,
          ...gapRows(r).map(([, when, gap]) => `  - When ${when}: ${gap}`),
        ].join("\n")
      )
      .join("\n"),
    "#### Storage guidance",
    guardedList(graph.storageGuidance),
    "#### Identity",
    table(
      [
        "`signIn`",
        "Sign-in to the Orchestration Cluster",
        "Management Identity, when it's included",
      ],
      identityRows()
    ),
    "#### Exposure",
    guardedList(graph.exposure),
    "#### Warnings",
    guardedList(graph.warnings),
    "The experimental warning of a listed reference:",
    experimental
      .map(
        (r) =>
          `- \`${r.id}\`: ${`${r.title} is an experimental reference architecture. ${r.note ?? ""}`.trim()}`
      )
      .join("\n"),
    "#### Assumptions",
    graph.assumptions
      .map((a) => `- ${a.text} See ${mdLinks(a.links)}.`)
      .join("\n"),
    "#### Downloads",
    ...downloadsParts(),
  ].join("\n\n");
}

/**
 * The refusals of a target of the pin, as answers: the choices that it
 * refuses whatever the other answers are (`download.refusalsOf`).
 *
 * @param {string} familyId
 * @param {string} targetId
 */
function targetRefusals(familyId, targetId) {
  return pin.families[familyId].targets[targetId].refusals.flatMap((r) => {
    const answers = download.refusalAnswers(familyId, r.when);
    return answers ? [{ answers, reasons: r.reasons }] : [];
  });
}

/**
 * The ECS refusals of a region count alone: the download table has a row
 * for each region count of Amazon ECS.
 *
 * @param {{ answers: Record<string, string> }} r
 */
const regionsOnly = (r) =>
  Object.keys(r.answers).length === 1 && "regions" in r.answers;

/**
 * The text of a row without a download because its architecture has a guide
 * and no bundle yet (`download.guideOnly`), or `undefined`.
 *
 * @param {string} platform
 * @param {string} regions
 */
function guideText(platform, regions) {
  const guide = download.guideOnly({ platform, regions });
  return guide
    ? `No download for this architecture yet: follow the guide, [${guide.label}](${guide.href}).`
    : undefined;
}

/**
 * The rows of the download table: the bundle of each platform, region count,
 * and secondary storage of the pin's selector, or the reasons there is none.
 * Amazon ECS has one bundle family whatever the storage, and a row for each
 * region count. An architecture with a guide and no bundle yet links the
 * guide instead of the reasons.
 */
function downloadRows() {
  const kubernetes = pin.families[download.KUBERNETES];
  const ecs = pin.families[download.ECS];
  const bundle = (
    /** @type {import("./download").PinFamily} */ family,
    /** @type {string} */ id
  ) => [
    `\`${id}\``,
    family.targets[id].title,
    artifacts.bundleStatuses(family, id).join("; "),
  ];
  return [
    ...artifacts.downloadSelector(pin).map((entry) => {
      const [platform, regions, storage] = JSON.parse(entry.key);
      const answers = [`\`${platform}\``, `\`${regions}\``, `\`${storage}\``];
      const guide = guideText(platform, regions);
      if (guide) return [...answers, "None", guide, "-"];
      return entry.target
        ? [...answers, ...bundle(kubernetes, entry.target)]
        : [...answers, "None", (entry.refused ?? []).join(" "), "-"];
    }),
    ...Object.keys(ecs.targets).flatMap((id) =>
      model.questionsById.regions.options.map((/** @type {Option} */ o) => {
        const refusal = targetRefusals(download.ECS, id).find(
          (r) => regionsOnly(r) && r.answers.regions === o.id
        );
        const answers = ["`ecs`", `\`${o.id}\``, "Any"];
        const guide = guideText("ecs", o.id);
        if (guide) return [...answers, "None", guide, "-"];
        return refusal
          ? [...answers, "None", refusal.reasons.join(" "), "-"]
          : [...answers, ...bundle(ecs, id)];
      })
    ),
  ];
}

/** The refusals of every target, for the list after the download table. */
function refusalItems() {
  return [download.KUBERNETES, download.ECS].flatMap((familyId) =>
    Object.keys(pin.families[familyId].targets).flatMap((id) =>
      targetRefusals(familyId, id)
        .filter((r) => familyId !== download.ECS || !regionsOnly(r))
        .map(
          (r) =>
            `- \`${id}\` refuses ${condition(
              Object.fromEntries(
                Object.entries(r.answers).map(([k, v]) => [k, [v]])
              )
            )}: ${r.reasons.join(" ")}`
        )
    )
  );
}

/** The downloads part of the result contract. */
function downloadsParts() {
  return [
    `A bundle is the deployment of the architecture as files: a zip that the reference release of [camunda-deployment-references](${manifestLib.REPOSITORY_URL}) builds, attests, and publishes as a release asset. The docs host no bundle and assemble none. ${DOWNLOAD_SECTION} on the Your architecture page links the zip of the user's choices among the assets of the pinned release, with its SHA-256 and the commands that check its provenance. Don't write a bundle or describe its files yourself, and never link a branch, \`/releases/latest\`, or another release than the one that the section names.`,
    [
      "- When the row says **None**, or the platform has no row, there is no download. Say so, with the reasons of the row, and don't offer one. When the row links a guide instead of reasons, the architecture has no download yet: send the user to that guide.",
      "- When the row names a bundle, and the list of refusals after the table has a line for that bundle whose condition holds, there is no download either. Say so, with the reasons of every such line, and don't offer one.",
      `- Otherwise, give the name of the bundle and the support status of its bundles, and send the user to ${DOWNLOAD_SECTION} on the page that the link opens. The section looks the choices up in the docs manifest of the release again, and gives the exact download URL of the zip and its SHA-256. Tell the user to check the SHA-256 and the attestation, as the section says, before they deploy. If the section lists reasons instead, the page is right.`,
      pin.release
        ? `- The zips are assets of the release [\`${pin.release.tag}\`](${pin.release.url}). When the section says that it offers no download, there is none.`
        : "- No release of the reference is pinned in these docs yet, so the section offers no download for any choice set: there, Downloads is **None**. Only for a choice set that the two rules above don't refuse, name its bundle as the one that the section links once a release is pinned.",
    ].join("\n"),
    artifacts.table(
      [
        "`platform`",
        "`regions`",
        "`storage`",
        "Bundle",
        "Bundle name, or why there is none",
        "Support status of the bundles",
      ],
      downloadRows()
    ),
    "The refusals of each bundle: the answers that it refuses, whatever the other answers are. The reasons are the docs manifest's own words.",
    // Quoted from the reference catalog, not docs wording.
    "<!-- vale all.glossary = NO -->",
    refusalItems().join("\n"),
    "<!-- vale all.glossary = YES -->",
  ];
}

// The agent instructions page
// ---------------------------

/** The choices, the steps, and the notation, for the agent instructions page. */
function interviewMarkdown() {
  const { table } = artifacts;
  const rows = model.pages.map((page) => {
    const step = page.step ? model.stepsById[page.step] : undefined;
    return [
      pageLink(page.id),
      step && step.questions.length > 0
        ? step.questions.map((id) => `\`${id}\``).join(", ")
        : "None",
    ];
  });
  return [
    `Find your architecture follows the rules of graph version ${graph.version.graph}, for Camunda ${graph.version.camunda}. Read the pages in this order. Each page lists its questions, options, and rules under **Instructions for AI agents**, and the page to read next:`,
    table(["Page", "Questions"], rows),
    "### Choices",
    `Keep the choices as a list of \`key=value\` pairs, with the question IDs as keys and the option IDs as values: what the user chose, and the replacements of the rules. A choice is an option that the user names or picks, even when it's the default or the recommendation. When the user accepts your recommendation, doesn't know, or doesn't mind, record nothing. Show the list to the user when they ask, and with the result: the link to the result holds it. Every question without a choice takes the answer that its rules give it. The keys, in order: ${model.questionOrder
      .map((id) => `\`${id}\``)
      .join(", ")}.`,
    "### Notation",
    [
      "- `key` is `a` or `b`: the answer that applies to the question `key` is one of the option IDs `a` and `b`. Conditions joined with **and** must all hold.",
      "- A question has an answer that applies when the user chose it, or else when it takes one without a choice. A question that doesn't apply has no answer.",
      "- In **Applies only when** and **unless**, a question without an answer counts as holding. In **when**, **recommended when**, **holds when**, **listed when**, **When** of a gap, and **except when**, it counts as not holding.",
      "- An option is unavailable when one of its rules makes it unavailable. Never offer or record an unavailable option: name the rule and its reason instead.",
      "- A rule only looks at earlier questions. Apply the rules of the questions in the order of the pages, and of the questions on each page.",
    ].join("\n"),
    "### Changes and answers that no longer hold",
    [
      "After every answer, and after every change, apply the rules of every later question again, in order, to the answers that you hold:",
      "",
      "1. A question that no longer applies loses its answer.",
      "2. A chosen answer that a rule makes unavailable is replaced by the first available option of its **replace it with** rule, which then counts as chosen. Without one, the answer is removed, and the question takes the answer that it takes without a choice.",
      "3. Every other answer stays as it is. Never restart the interview because of a change.",
      "",
      "Tell the user every answer that you replaced or removed, with the rule ID and its reason, and what applies now. Also tell the user every answer without a choice that changed, such as a recommendation that now gives another platform. Ask again only the questions without a choice whose available options changed.",
    ].join("\n"),
  ].join("\n\n");
}

/**
 * The partials of the interview, by file name in the `_generated` folder.
 *
 * @returns {Record<string, string>}
 */
function partials() {
  return {
    "_agent-interview.md": interviewMarkdown(),
    ...Object.fromEntries(
      model.pages.map((page) => [`_agent-${page.id}.md`, pageMarkdown(page)])
    ),
  };
}

module.exports = {
  DOWNLOAD_SECTION,
  INTERVIEW_DOC,
  condition,
  gapRows,
  partials,
};
