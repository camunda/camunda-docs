// @ts-check
/**
 * The Markdown interview: an agent that reads only the Markdown export of the
 * guided pages reaches the same answers and the same architecture as the
 * rules engine and the graph.
 *
 * The `interviewer` below follows the procedure that the pages describe, and
 * reads every rule and table from the exported text, starting at the agent
 * instructions page. It doesn't use the model, the engine, or the graph: the
 * tests compare what it derives with `engine.resolve()` and `graph.derive()`
 * for every example and for thousands of random choices, valid and not.
 */

const fs = require("fs");
const path = require("path");
const model = require("./model");
const engine = require("./engine");
const graph = require("./graph");
const agent = require("./agent");
const artifacts = require("./artifacts");
const download = require("./download");
const pin = require("./release.pin.json");
const { GUIDED, exported, agentDownloads } = require("./markdownExport");

const DOCS = path.join(__dirname, "../../../docs");
const GUIDED_DOCS = "/self-managed/reference-architecture/guided/";

/**
 * @typedef {Record<string, string[]>} Condition
 * @typedef {{ when?: Condition, unless?: Condition }} Guard
 * @typedef {object} OptionRules
 * @property {string} id
 * @property {boolean} isDefault
 * @property {boolean} unavailable
 * @property {{ when?: Condition, unless?: Condition, reason: string }[]} blocks
 * @property {Condition[]} recommends
 * @property {string[]} nearest
 * @typedef {{ id: string, appliesWhen?: Condition, options: OptionRules[] }} ParsedQuestion
 */

/**
 * Reads a condition in the notation of the interview: "`regions` is `2` or
 * `3` and `platform` is `eks`".
 *
 * @param {string} text
 * @returns {Condition}
 */
function parseCondition(text) {
  /** @type {Condition} */
  const condition = {};
  const clauses = [
    ...text.matchAll(/`([\w-]+)` is ((?:`[^`]+`(?:, or |, | or )?)+)/g),
  ];
  if (clauses.length === 0) throw new Error(`No condition in "${text}"`);
  for (const [, key, values] of clauses) {
    condition[key] = [...values.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  }
  return condition;
}

/**
 * Whether a condition holds. A question without an answer holds in
 * "Applies only when" and "unless" (`lenient`), and not elsewhere.
 *
 * @param {Condition | undefined} condition
 * @param {Record<string, string | undefined>} values
 * @param {boolean} lenient
 */
function holds(condition, values, lenient) {
  if (!condition) return true;
  return Object.entries(condition).every(([key, allowed]) =>
    values[key] === undefined ? lenient : allowed.includes(values[key])
  );
}

/**
 * The rows of the first Markdown table after a marker.
 *
 * @param {string} text
 * @param {string} marker
 */
function tableAfter(text, marker) {
  const start = text.indexOf(marker);
  if (start < 0) throw new Error(`No "${marker}"`);
  const lines = text.slice(start).split("\n");
  const first = lines.findIndex((l) => l.startsWith("|"));
  /** @type {string[][]} */
  const rows = [];
  for (const line of lines.slice(first + 2)) {
    if (!line.startsWith("|")) break;
    rows.push(
      line
        .slice(1, -1)
        .split(/(?<!\\)\|/)
        .map((cell) => cell.trim().replace(/\\\|/g, "|"))
    );
  }
  return rows;
}

/** @param {string} cell */
const code = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

/**
 * The questions of a step page, from its agent instructions.
 *
 * @param {string} text
 * @returns {ParsedQuestion[]}
 */
function parseQuestions(text) {
  const blocks = text.split(/^#### /m).slice(1);
  /** @type {ParsedQuestion[]} */
  const questions = [];
  for (const block of blocks) {
    const heading = block.split("\n")[0];
    if (!heading.startsWith("Question")) continue;
    const rules = block
      .split("\n")
      .filter((l) => l.startsWith("- `"))
      .map((l) => l.slice(2));
    /**
     * @param {string} id
     * @param {string[]} optionIds
     * @param {string} defaultId
     * @returns {ParsedQuestion}
     */
    const parse = (id, optionIds, defaultId) => {
      const applies = block.match(/Applies only when (.*?) \(rule `/);
      const options = optionIds.map((optionId) => ({
        id: optionId,
        isDefault: optionId === defaultId,
        unavailable: false,
        /** @type {{ when?: Condition, unless?: Condition, reason: string }[]} */
        blocks: [],
        /** @type {Condition[]} */
        recommends: [],
        /** @type {string[]} */
        nearest: [],
      }));
      for (const rule of rules) {
        const match = rule.match(/^`([^`]+)`: (.*)$/);
        if (!match) continue;
        const [, ruleId, body] = match;
        if (!ruleId.startsWith(`${id}.`) && !ruleId.includes(`.excludes.${id}`))
          continue;
        const subject = body.match(
          /^(?:if a change makes a chosen )?`([^`]+)`/
        );
        const option = options.find((o) => o.id === subject?.[1]);
        if (!option) continue;
        let m;
        if (/ is always unavailable\./.test(body)) option.unavailable = true;
        else if (
          (m = body.match(
            / is unavailable(?: when (.*?),)? unless (.*?)\. Reason: (.*)$/
          ))
        ) {
          option.blocks.push({
            ...(m[1] ? { when: parseCondition(m[1]) } : {}),
            unless: parseCondition(m[2]),
            reason: m[3],
          });
        } else if (
          (m = body.match(/ is unavailable when (.*?)\. Reason: (.*)$/))
        ) {
          option.blocks.push({ when: parseCondition(m[1]), reason: m[2] });
        } else if ((m = body.match(/ is recommended when (.*)\.$/))) {
          option.recommends.push(parseCondition(m[1]));
        } else if (
          (m = body.match(/replace it with the first available of (.*)\.$/))
        ) {
          option.nearest = code(m[1]);
        } else {
          throw new Error(`Unknown rule: ${rule}`);
        }
      }
      return {
        id,
        ...(applies ? { appliesWhen: parseCondition(applies[1]) } : {}),
        options,
      };
    };
    if (heading.startsWith("Questions")) {
      for (const row of tableAfter(block, "| Key")) {
        const values = row[2];
        questions.push(
          parse(
            code(row[0])[0],
            code(values),
            values.match(/`([^`]+)` \(default\)/)?.[1] ?? ""
          )
        );
      }
    } else {
      const rows = tableAfter(block, "| Option ID");
      questions.push(
        parse(
          code(heading)[0],
          rows.map((r) => code(r[0])[0]),
          code(rows.find((r) => r[1].endsWith("(default)"))?.[0] ?? "")[0] ?? ""
        )
      );
    }
  }
  return questions;
}

/**
 * A guarded list item: "- `id` (listed when <guard>): text".
 *
 * @param {string} text
 * @param {string} marker
 */
function guardedItems(text, marker) {
  const start = text.indexOf(marker);
  const lines = text.slice(start).split("\n").slice(2);
  /** @type {{ id: string, guard: Guard, text: string }[]} */
  const items = [];
  for (const line of lines) {
    const m = line.match(/^- `([^`]+)` \(listed when (.*?)\): (.*)$/);
    if (!m) break;
    const [when, unless] = m[2].split(", except when ");
    items.push({
      id: m[1],
      guard: {
        ...(when === "always" ? {} : { when: parseCondition(when) }),
        ...(unless ? { unless: parseCondition(unless) } : {}),
      },
      text: m[3],
    });
  }
  return items;
}

/**
 * @param {Guard} guard
 * @param {Record<string, string>} values
 */
const listed = (guard, values) =>
  holds(guard.when, values, false) &&
  (!guard.unless || !holds(guard.unless, values, false));

/**
 * Everything the agent reads: the order of the pages and questions, the
 * questions and their rules, and the tables of the result contract.
 */
async function interviewer() {
  const interview = await exported("agent-interview");
  const pages = tableAfter(interview, "| Page").map((row) => {
    const link = row[0].match(/\]\(([^)]+)\)/)?.[1] ?? "";
    return link.replace(GUIDED_DOCS, "").replace(/\.md$/, "");
  });
  const keyOrder = code(
    interview.split("The keys, in order: ")[1].split("\n")[0]
  );
  /** @type {ParsedQuestion[]} */
  const questions = [];
  for (const page of pages) {
    questions.push(...parseQuestions(await exported(page)));
  }
  // The page shows the architecture of the defaults and of the examples
  // too: the result contract comes after them.
  const page = await exported("your-architecture");
  const result = page.slice(page.indexOf("#### Result contract"));

  const componentOrder = tableAfter(result, "| Component ID").map(
    (r) => code(r[0])[0]
  );
  const inclusion = result
    .split("\n")
    .map((l) =>
      l.match(
        /^- `(component\.[^`]+)` includes `([^`]+)` \(holds when (.*?)\): (.*)\.$/
      )
    )
    .filter((m) => m !== null)
    .map((m) => ({
      rule: m[1],
      component: m[2],
      when: m[3] === "always" ? undefined : parseCondition(m[3]),
      because: m[4],
    }));
  const dependencies = tableAfter(result, "| From").map((r) => ({
    from: code(r[0])[0],
    to: code(r[1])[0],
    when: r[2] === "Always" ? undefined : parseCondition(r[2]),
    label: r[3].slice(r[3].indexOf(": ") + 2),
  }));
  const topology = tableAfter(result, "| `regions` | `zones`");
  const selection = tableAfter(result, "| `platform` |").map((r) => ({
    platform: code(r[0])[0],
    regions: code(r[1])[0],
    storage: code(r[2])[0],
    references: code(r[3]),
    match: r[4] === "Exact" ? "exact" : "nearest",
    storageLabel: r[5],
  }));
  /** @type {Record<string, { when: Condition, components: Record<string, boolean>, text: string }[]>} */
  const gaps = {};
  let current = "";
  const gapText = result.slice(
    result.indexOf("The gaps of each listed reference"),
    result.indexOf("#### Storage guidance")
  );
  for (const line of gapText.split("\n")) {
    let m;
    if ((m = line.match(/^- `([^`]+)`:$/))) {
      current = m[1];
      gaps[current] = [];
    } else if ((m = line.match(/^ {2}- When (.*?): (.*)$/))) {
      /** @type {Record<string, boolean>} */
      const components = {};
      for (const c of m[1].matchAll(
        /component `([^`]+)` (is|isn't) included/g
      )) {
        components[c[1]] = c[2] === "is";
      }
      const answers = m[1]
        .replace(/component `[^`]+` (?:is|isn't) included/g, "")
        .trim();
      gaps[current].push({
        when: /`/.test(answers) ? parseCondition(answers) : {},
        components,
        text: m[2],
      });
    }
  }
  const identity = tableAfter(result, "| `signIn`").map((r) => ({
    signIn: code(r[0])[0],
    orchestrationCluster: r[1],
    managementIdentity: r[2],
  }));
  const downloads = agentDownloads(page);
  const experimental = result
    .slice(result.indexOf("The experimental warning of a listed reference"))
    .split("\n")
    .map((l) => l.match(/^- `([^`]+)`: (.*)$/))
    .filter((m) => m !== null)
    .map((m) => ({ id: m[1], text: m[2] }));

  return {
    pages,
    keyOrder,
    questions,
    componentOrder,
    inclusion,
    dependencies,
    topology,
    selection,
    gaps,
    identity,
    experimental,
    downloads,
    guidance: guardedItems(result, "#### Storage guidance"),
    exposure: guardedItems(result, "#### Exposure"),
    warnings: guardedItems(result, "#### Warnings"),
    result,
  };
}

/** @typedef {Awaited<ReturnType<typeof interviewer>>} Interviewer */

/**
 * Applies the rules of every question, in order, as the agent instructions
 * describe it.
 *
 * @param {Interviewer} reader
 * @param {Record<string, string>} choices
 */
function resolve(reader, choices) {
  /** @type {Record<string, string>} */
  const values = {};
  /** @type {Record<string, string>} */
  const chosen = {};
  /** @type {string[]} */
  const dropped = [];
  for (const question of reader.questions) {
    const picked = choices[question.id];
    if (!holds(question.appliesWhen, values, true)) {
      if (picked !== undefined) dropped.push(question.id);
      continue;
    }
    const available = question.options.filter(
      (o) =>
        !o.unavailable &&
        !o.blocks.some(
          (b) =>
            holds(b.when, values, false) &&
            (!b.unless || !holds(b.unless, values, true))
        )
    );
    const fallback =
      available.length === 1
        ? available[0]
        : (available.find((o) =>
            o.recommends.some((c) => holds(c, values, false))
          ) ?? available.find((o) => o.isDefault));
    let value;
    if (picked !== undefined) {
      const option = question.options.find((o) => o.id === picked);
      if (option && available.includes(option)) value = picked;
      else {
        value = option?.nearest.find((id) =>
          available.some((o) => o.id === id)
        );
        dropped.push(question.id);
      }
      if (value !== undefined) chosen[question.id] = value;
    }
    value ??= fallback?.id;
    if (value !== undefined) values[question.id] = value;
  }
  return { values, chosen, dropped };
}

/**
 * Derives the result from the tables of the result contract.
 *
 * @param {Interviewer} reader
 * @param {Record<string, string>} values
 */
function derive(reader, values) {
  const components = reader.componentOrder
    .map((id) => ({
      id,
      because: reader.inclusion
        .filter((r) => r.component === id && holds(r.when, values, false))
        .map((r) => r.because),
    }))
    .filter((c) => c.because.length > 0);
  const ids = components.map((c) => c.id);
  const row = reader.selection.find(
    (r) =>
      r.platform === values.platform &&
      r.regions === values.regions &&
      r.storage === values.storage
  );
  if (!row) throw new Error(`No reference row for ${JSON.stringify(values)}`);
  const references = row.references.map((id) => ({
    id,
    match: row.match,
    gaps: reader.gaps[id]
      .filter(
        (g) =>
          holds(g.when, values, false) &&
          Object.entries(g.components).every(
            ([c, included]) => ids.includes(c) === included
          )
      )
      .map((g) => g.text),
  }));
  const signIn = reader.identity.find((r) => r.signIn === values.signIn);
  return {
    components,
    dependencies: reader.dependencies
      .filter(
        (d) =>
          ids.includes(d.from) &&
          ids.includes(d.to) &&
          holds(d.when, values, false)
      )
      .map((d) => ({ from: d.from, to: d.to, label: d.label })),
    topology: reader.topology.find(
      (r) => code(r[0])[0] === values.regions && code(r[1])[0] === values.zones
    )?.[2],
    references,
    storage: row.storageLabel,
    guidance: reader.guidance
      .filter((g) => listed(g.guard, values))
      .map((g) => g.id),
    exposure: reader.exposure
      .filter((e) => listed(e.guard, values))
      .map((e) => e.id),
    warnings: [
      ...reader.warnings
        .filter((w) => listed(w.guard, values))
        .map((w) => w.id),
      ...references
        .filter((r) => reader.experimental.some((e) => e.id === r.id))
        .map((r) => `reference.${r.id}.experimental`),
    ],
    identity: {
      orchestrationCluster: signIn?.orchestrationCluster,
      managementIdentity: ids.includes("management-identity")
        ? signIn?.managementIdentity
        : null,
    },
  };
}

/**
 * The download that the pin gives the answers: the target of the selector of
 * their family, unless the selector or a refusal of the target refuses them,
 * with the reasons. release-matrix.spec.js compares the contract with the
 * manifest itself.
 *
 * @param {Record<string, string>} values
 */
function expectedDownload(values) {
  // An architecture with a guide and no bundle yet links the guide.
  const guide = download.guideOnly(values);
  if (guide) {
    return {
      none: `No download for this architecture yet: follow the guide, [${guide.label}](${guide.href}).`,
    };
  }
  const familyId = download.familyFor(values.platform);
  const family = pin.families[familyId];
  const key =
    familyId === download.ECS
      ? "[]"
      : JSON.stringify([values.platform, values.regions, values.storage]);
  const entry = family.selector.find(
    (/** @type {{ key: string }} */ e) => e.key === key
  );
  if (!entry) return { none: "no row" };
  if (!entry.target) return { none: (entry.refused ?? []).join(" ") };
  const refused = family.targets[entry.target].refusals.filter(
    (/** @type {{ when: Record<string, unknown> }} */ r) => {
      const answers = download.refusalAnswers(familyId, r.when);
      return (
        answers !== undefined &&
        Object.entries(answers).every(([k, v]) => values[k] === v)
      );
    }
  );
  // Amazon ECS has a row for each region count: a refused one is None there.
  const row = refused.find(
    (/** @type {{ when: Record<string, unknown> }} */ r) =>
      familyId === download.ECS && Object.keys(r.when).join() === "regions"
  );
  if (row) return { none: row.reasons.join(" ") };
  return refused.length > 0
    ? {
        none: refused
          .map((/** @type {{ reasons: string[] }} */ r) => r.reasons.join(" "))
          .join(" "),
      }
    : { bundle: entry.target };
}

/**
 * The link of the result: every key of the choices, in order.
 *
 * @param {Interviewer} reader
 * @param {Record<string, string>} chosen
 */
function link(reader, chosen) {
  const query = reader.keyOrder
    .filter((key) => chosen[key] !== undefined)
    .map((key) => `${key}=${chosen[key]}`)
    .join("&");
  return query ? `?${query}` : "";
}

/** The answers of the graph, in the shape of the interviewer's. */
function expected(/** @type {Record<string, string>} */ choices) {
  const resolution = engine.resolve(choices);
  const derived = graph.derive(choices);
  return {
    resolution: {
      values: resolution.values,
      chosen: resolution.chosen,
      dropped: resolution.dropped.map((d) => d.question),
    },
    link: `${engine.encodeChoices(resolution.chosen) ? "?" : ""}${engine.encodeChoices(resolution.chosen)}`,
    architecture: {
      components: derived.components.map((c) => ({
        id: c.id,
        because: c.because.map((b) => b.text),
      })),
      dependencies: derived.dependencies,
      topology: derived.topology.text,
      references: derived.references.map((r) => ({
        id: r.id,
        match: r.match,
        gaps: r.gaps,
      })),
      storage: derived.storage.orchestrationCluster,
      guidance: derived.storage.guidance.map((g) => g.id),
      exposure: derived.exposure.map((e) => e.id),
      warnings: derived.warnings.map((w) => w.id),
      identity: derived.identity,
    },
  };
}

/**
 * A pseudo-random generator with a seed, so a failure can be reproduced.
 *
 * @param {number} seed
 */
function random(seed) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

/**
 * Random choices: each question has a choice half of the time, any of its
 * options, so many choices break the rules.
 *
 * @param {() => number} next
 */
function randomChoices(next) {
  /** @type {Record<string, string>} */
  const choices = {};
  for (const question of model.questions) {
    if (next() < 0.5) continue;
    const options = question.options;
    choices[question.id] = options[Math.floor(next() * options.length)].id;
  }
  return choices;
}

/** @type {Interviewer} */
let reader;

beforeAll(async () => {
  reader = await interviewer();
});

describe("the Markdown interview", () => {
  it("starts at the agent instructions and reads every page of the flow", () => {
    expect(reader.pages).toEqual(model.pages.map((p) => p.path));
    expect(reader.keyOrder).toEqual(model.questionOrder);
    expect(reader.questions.map((q) => q.id)).toEqual(model.questionOrder);
  });

  it("is linked from llms.txt", () => {
    const llms = fs.readFileSync(
      path.join(__dirname, "../../../static/llms.txt"),
      "utf8"
    );
    expect(llms).toContain(
      "(/docs/next/self-managed/reference-architecture/guided/agent-interview.md): Start here."
    );
    expect(fs.existsSync(path.join(GUIDED, "agent-interview.md"))).toBe(true);
  });

  it.each(model.pages.map((page) => [page.id, page]))(
    "%s ends with the next page of the flow",
    async (_, page) => {
      const text = await exported(page.path);
      const next = engine.nextPage(page.id, {});
      if (!next) {
        expect(text).not.toContain("**Next:**");
        return;
      }
      if (page.id === "overview") {
        expect(text).toContain(
          `[agent instructions](${agent.INTERVIEW_DOC}), then [${next.title}](${GUIDED_DOCS}${next.path}.md)`
        );
        return;
      }
      expect(text.trim().split("\n").pop()).toBe(
        `**Next:** read [${next.title}](${GUIDED_DOCS}${next.path}.md)${next.id === "your-architecture" ? ": its result contract is the last part of the page" : ""}.`
      );
    }
  );

  it("lists every option and rule of every question on its page", () => {
    for (const question of model.questions) {
      const parsed = reader.questions.find((q) => q.id === question.id);
      expect(parsed?.options.map((o) => o.id)).toEqual(
        question.options.map((o) => o.id)
      );
      for (const option of question.options) {
        const read = parsed?.options.find((o) => o.id === option.id);
        expect([question.id, option.id, read?.isDefault]).toEqual([
          question.id,
          option.id,
          Boolean(option.default),
        ]);
        expect(read?.blocks.length).toBe((option.requires ?? []).length);
        expect(read?.recommends).toEqual(option.defaultWhen ?? []);
        expect(read?.nearest).toEqual(option.nearest ?? []);
      }
    }
  });

  it("names the rule and its reason for every answer that it rules out", async () => {
    const technical = await exported("technical-options");
    for (const question of model.questions.filter(
      (q) => q.page === "technical-options"
    )) {
      for (const option of question.options) {
        for (const requirement of option.requires ?? []) {
          expect(technical).toContain(
            `Reason: ${engine.requirementReason(requirement)}.`
          );
        }
      }
    }
  });

  it("links only to docs pages that exist", async () => {
    for (const page of [...model.pages.map((p) => p.path), "agent-interview"]) {
      const text = await exported(page);
      for (const [, target] of text.matchAll(
        /\]\((\/[^)\s]+?\.md)(?:#[^)]*)?\)/g
      )) {
        expect([page, target, fs.existsSync(path.join(DOCS, target))]).toEqual([
          page,
          target,
          true,
        ]);
      }
    }
  });

  it("gives every example of the model the link that the result contract builds", async () => {
    const page = await exported("your-architecture");
    const base = page.match(/\*\*Link\*\*: `([^`?]+)\?<choices>`/)?.[1];
    expect(base).toBe(
      "https://docs.camunda.io/docs/next/self-managed/reference-architecture/guided/your-architecture/"
    );
    const { examples } = artifacts.modelDocument();
    for (const example of model.examples) {
      const { chosen } = resolve(reader, example.choices);
      expect(`${base}${link(reader, chosen)}`).toBe(
        `https://docs.camunda.io${examples.find((e) => e.id === example.id)?.url}`
      );
    }
  });

  it("sends the user to the download section only for a row with a bundle", () => {
    expect(reader.result).toMatch(
      /^12\. \*\*Downloads\*\*: the row of the download table/m
    );
    expect(reader.result).toContain(
      `send the user to ${agent.DOWNLOAD_SECTION} on the page that the link opens`
    );
    expect(reader.result).toContain(
      "When the row says **None**, or the platform has no row, there is no download."
    );
    expect(reader.result).not.toMatch(/\.zip\b/);
    for (const row of reader.downloads.rows) {
      expect(row.bundle ? row.text : row.text.length).toBeTruthy();
    }
    expect(reader.downloads.rows.some((r) => r.bundle)).toBe(true);
    expect(reader.downloads.rows.some((r) => !r.bundle)).toBe(true);
    // Amazon ECS bundles are for one region; dual-region and Amazon EC2
    // link their guide.
    expect(reader.downloads.of({ platform: "ecs", regions: "2" })).toEqual({
      none: "No download for this architecture yet: follow the guide, [Amazon ECS: dual-region](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region.md).",
    });
    expect(
      reader.downloads.of({ platform: "ec2", regions: "1", storage: "search" })
    ).toEqual({
      none: "No download for this architecture yet: follow the guide, [Amazon EC2](/self-managed/deployment/manual/cloud-providers/amazon/aws-ec2.md).",
    });
    expect(reader.result).toContain(
      "When the row links a guide instead of reasons, the architecture has no download yet: send the user to that guide."
    );
    expect(
      reader.downloads.of({
        platform: "eks",
        regions: "1",
        storage: "search",
        signIn: "builtin",
      })
    ).toEqual({ none: expect.stringContaining("management-plane-needs-oidc") });
  });

  it("offers no download while no release is pinned, and only that release's assets", () => {
    const unpublished =
      "No release of the reference is pinned in these docs yet, so the section offers no download for any choice set: there, Downloads is **None**.";
    if (pin.release) {
      expect(reader.result).not.toContain(unpublished);
      expect(reader.result).toContain(
        `The zips are assets of the release [\`${pin.release.tag}\`](${pin.release.url}).`
      );
    } else expect(reader.result).toContain(unpublished);
    expect(reader.result).toContain(
      "never link a branch, `/releases/latest`, or another release than the one that the section names"
    );
    expect(reader.result).not.toMatch(/assembles|blobs|reference snapshot/);
  });

  it("covers every option note of the model", () => {
    // The result contract doesn't list the notes of the bill of materials:
    // add them when the model has some.
    expect(model.base.bom).toEqual([]);
    expect(
      model.questions.flatMap((q) => q.options.flatMap((o) => o.bom ?? []))
    ).toEqual([]);
  });
});

describe("an agent that follows the Markdown interview", () => {
  /** @type {[string, Record<string, string>][]} */
  const cases = [
    ["no choices", {}],
    ...model.examples.map(
      (e) =>
        /** @type {[string, Record<string, string>]} */ ([e.title, e.choices])
    ),
    // Invalid paths: answers that earlier answers rule out.
    ["three regions with Optimize", { analyze: "yes", regions: "3" }],
    ["Optimize on Amazon EC2", { analyze: "yes", platform: "ec2" }],
    [
      "Camunda Hub without an identity provider",
      { design: "yes", signIn: "builtin", managementPlane: "hub" },
    ],
    [
      "dual-region ECS with Camunda Hub",
      { design: "yes", signIn: "oidc", platform: "ecs", regions: "2" },
    ],
    [
      "GKE with an existing network",
      { provider: "gcp", platform: "gke", network: "existing" },
    ],
    ["unknown values", { platform: "openstack", regions: "9" }],
  ];

  it.each(cases)("%s: same answers, link, and architecture", (_, choices) => {
    const want = expected(choices);
    const { values, chosen, dropped } = resolve(reader, choices);
    expect({ values, chosen, dropped }).toEqual(want.resolution);
    expect(link(reader, chosen)).toBe(want.link);
    expect(derive(reader, values)).toEqual(want.architecture);
  });

  it("keeps the other answers when an answer changes", () => {
    const start = {
      tasks: "yes",
      analyze: "yes",
      signIn: "oidc",
      availability: "critical",
      platform: "eks",
      regions: "2",
      tls: "https",
    };
    // Each change keeps every answer that the rules still allow.
    for (const [key, value] of [
      ["platform", "ecs"],
      ["platform", "aks"],
      ["availability", "standard"],
      ["signIn", "builtin"],
    ]) {
      const changed = { ...resolve(reader, start).chosen, [key]: value };
      const { chosen } = resolve(reader, changed);
      expect(chosen).toEqual(engine.resolve(changed).chosen);
      for (const [k, v] of Object.entries(start)) {
        if (k === key) continue;
        if (engine.resolve(changed).dropped.some((d) => d.question === k))
          continue;
        expect([k, chosen[k]]).toEqual([k, v]);
      }
    }
  });

  it("matches the engine and the graph for 3000 random choices", () => {
    const next = random(248);
    for (let i = 0; i < 3000; i += 1) {
      const choices = randomChoices(next);
      const want = expected(choices);
      const { values, chosen, dropped } = resolve(reader, choices);
      expect([choices, { values, chosen, dropped }]).toEqual([
        choices,
        want.resolution,
      ]);
      expect([choices, link(reader, chosen)]).toEqual([choices, want.link]);
      expect([choices, reader.downloads.of(values)]).toEqual([
        choices,
        expectedDownload(want.resolution.values),
      ]);
      expect([choices, derive(reader, values)]).toEqual([
        choices,
        want.architecture,
      ]);
    }
  });
});
