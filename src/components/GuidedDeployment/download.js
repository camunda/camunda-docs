// @ts-check
/**
 * What Find your architecture adds to a reference snapshot to offer a
 * download: which bundle family serves a platform, how the answers map to the
 * choices of that family, the checks that the snapshot is the pinned one and
 * maps this graph, what a bundle lock says, and how two locks differ.
 *
 * The rules that accept or refuse a choice set stay in the snapshot: this file
 * renames answers, it doesn't decide anything about them. The pin
 * (`snapshot.pin.json`) is written by `snapshot.js pin` from a verified
 * snapshot, and checked again by `snapshot.js fetch` in the build.
 */

const graph = require("./graph");
const model = require("./model");
const { lookup } = require("./bundle");

/**
 * @typedef {import("./bundle").Manifest} Manifest
 * @typedef {object} Pin
 * @property {string} schema
 * @property {string} name
 * @property {{ repository: string, commit: string, tag: string | null, publishable: boolean, camundaMinor: string, channel: string }} reference
 * @property {{ url: string | null, sha256: string, size: number }} zip
 * @property {string} manifestSha256
 * @property {Record<string, PinFamily>} families
 * @typedef {object} PinFamily
 * @property {string} kind
 * @property {string} title
 * @property {Record<string, unknown>} rules
 * @property {Record<string, { title: string, graphReferences: string[], status: string | null, bundleStatuses: Record<string, number>, bundles: number, combinations: number, refusals: Refusal[] }>} targets
 *   `status` is the target's; `bundleStatuses` counts the support status of
 *   its bundles, which is the weakest of the target and the chosen options.
 *   `refusals` are the choices that the target refuses whatever the others
 *   are (`refusalsOf`).
 * @typedef {{ when: Record<string, unknown>, reasons: string[] }} Refusal
 * @property {{ key: string, target?: string, refused?: string[] }[]} selector
 * @typedef {object} Request
 * @property {string} family
 * @property {Record<string, unknown>} choices
 * @property {{ axis: string, description: string, values: unknown[], value: unknown }[]} options
 *   Choices of the family that no question of the graph answers.
 * @property {string[]} unmapped Why an answer has no choice in the family.
 * @property {{ question: string, label: string, answer: string }[]} unread
 *   Answers that the family has no choice for and doesn't refuse: its bundle
 *   deploys the same thing whatever they are. Only ECS has them; they are the
 *   questions that the Kubernetes family reads and the ECS contract doesn't.
 */

const ECS = "aws-ecs-guided";
const KUBERNETES = "kubernetes-production-bundles";
const PIN_SCHEMA = "camunda-docs-reference-snapshot-pin/v1";

/**
 * The words of a support status, as the page shows them. The statuses are
 * the reference's: catalog.yml of the Kubernetes production bundles, from
 * strongest to weakest `validated`, `reference`, `product`, and the ECS
 * contract's `preview`.
 */
const STATUS_WORDS = {
  validated: "Validated: the reference's CI deploys it",
  reference:
    "Reference: the reference architecture covers it, CI doesn't deploy it",
  product:
    "Product documentation only: rendered with the chart, never deployed",
  preview: "Preview: checked offline, never applied",
  experimental: "Experimental",
};

/** Where the build serves a snapshot, under the site's base URL. */
const SNAPSHOT_PATH = "guided-deployment/snapshot";

/**
 * The path of a file of the snapshot in the site: `blobs/<sha256>.bin`. The
 * extension keeps static servers from treating the name as a folder and
 * redirecting it to a trailing slash.
 *
 * @param {string} sha256
 */
function blobPath(sha256) {
  return `blobs/${sha256}.bin`;
}

/**
 * The bundle family of a platform. Amazon ECS has Terraform bundles; every
 * other platform goes to the Kubernetes family, whose snapshot refuses the
 * platforms it has no target for, with the reason.
 *
 * @param {string | undefined} platform
 */
function familyFor(platform) {
  return platform === "ecs" ? ECS : KUBERNETES;
}

/**
 * The ECS contract choices that a question of the graph answers, and the
 * contract value of each option. The contract names the same decisions
 * differently; this table only renames, in both directions. Its other
 * choices (Aurora capacity, the internal load balancer) have no question in
 * the graph, so the reader picks them next to the download.
 *
 * @type {Record<string, { question: string, values: Record<string, unknown> }>}
 */
const ECS_CHOICES = {
  regions: { question: "regions", values: { 1: 1, 2: 2, 3: 3 } },
  vpc: {
    question: "network",
    values: { create: "create", existing: "existing" },
  },
  backup: { question: "backup", values: { create: "create", none: "none" } },
  tls: { question: "tls", values: { https: "https", http: "http" } },
  identity: {
    question: "signIn",
    values: { builtin: "basic", oidc: "oidc", keycloak: "management-plane" },
  },
  management_plane: {
    question: "managementPlane",
    values: { none: "none", hub: "deploy" },
  },
};

/**
 * The family and its choices for the answers that apply
 * (`engine.resolve().values`). The Kubernetes family reads graph question ids
 * and option ids as they are. `options` holds the reader's picks for the
 * family choices that no question answers; each one defaults to the first
 * value of the family. `unmapped` lists the answers that the family has no
 * choice for: the request can't be served, and the reason says which answer.
 *
 * @param {Manifest} manifest
 * @param {Record<string, string>} values
 * @param {Record<string, unknown>} [options]
 * @returns {Request}
 */
function request(manifest, values, options = {}) {
  const family = familyFor(values.platform);
  /** @type {Record<string, unknown>} */
  const choices = {};
  /** @type {string[]} */
  const unmapped = [];
  if (family === ECS) {
    for (const [axis, { question, values: map }] of Object.entries(
      ECS_CHOICES
    )) {
      const answer = values[question];
      if (answer === undefined) continue;
      if (answer in map) choices[axis] = map[answer];
      else unmapped.push(unmappedReason(manifest, family, question, answer));
    }
  } else {
    Object.assign(choices, values);
  }
  const spec = manifest.families[family];
  /** @type {Request["options"]} */
  const extra = [];
  const hit = spec?.selector.entries[selectorKey(spec, choices)];
  if (hit?.target) {
    for (const axis of spec.targets[hit.target].axes) {
      if (axis in choices || model.questionsById[axis]) continue;
      if (family === ECS && axis in ECS_CHOICES) continue;
      const { values: allowed, description } = spec.choices[axis];
      const picked = allowed.find(
        (/** @type {unknown} */ v) =>
          JSON.stringify(v) === JSON.stringify(options[axis])
      );
      const value = picked === undefined ? allowed[0] : picked;
      extra.push({ axis, description, values: allowed, value });
      choices[axis] = value;
    }
  }
  /** @type {Request["unread"]} */
  const unread = [];
  if (family === ECS) {
    const mapped = new Set(Object.values(ECS_CHOICES).map((c) => c.question));
    for (const question of Object.keys(
      manifest.families[KUBERNETES]?.choices ?? {}
    )) {
      const answer = values[question];
      if (question === "platform" || mapped.has(question)) continue;
      if (answer === undefined || !model.questionsById[question]) continue;
      const q = model.questionsById[question];
      const option = q.options.find(
        (/** @type {{ id: string }} */ o) => o.id === answer
      );
      unread.push({
        question,
        label: q.label,
        answer: option?.label ?? answer,
      });
    }
  }
  return { family, choices, options: extra, unmapped, unread };
}

/**
 * The graph answers of an ECS contract choice set: the reverse of `request`,
 * for a lock of an earlier bundle. Contract choices without a question are
 * returned as `options`; values that no option of their question has are
 * listed in `unmatched`, so the page can say that it opens the default.
 *
 * @param {Record<string, unknown>} choices
 */
function ecsAnswers(choices) {
  /** @type {Record<string, string>} */
  const answers = {};
  /** @type {Record<string, unknown>} */
  const options = {};
  /** @type {string[]} */
  const unmatched = [];
  for (const [axis, value] of Object.entries(choices)) {
    const mapping = ECS_CHOICES[axis];
    if (!mapping) {
      options[axis] = value;
      continue;
    }
    const option = Object.keys(mapping.values).find(
      (key) => JSON.stringify(mapping.values[key]) === JSON.stringify(value)
    );
    if (option !== undefined) answers[mapping.question] = option;
    else unmatched.push(`${axis} = ${JSON.stringify(value)}`);
  }
  return { answers: { platform: "ecs", ...answers }, options, unmatched };
}

/**
 * The graph answers of a refusal of the pin (`refusalsOf`), or `undefined`
 * when one of its choices isn't an answer: a choice that the reader picks
 * next to the download, or a value that no option renames to.
 *
 * @param {string} family
 * @param {Record<string, unknown>} when
 * @returns {Record<string, string> | undefined}
 */
function refusalAnswers(family, when) {
  /** @type {Record<string, string>} */
  const answers = {};
  for (const [axis, value] of Object.entries(when)) {
    if (family !== ECS) {
      if (!model.questionsById[axis]) return undefined;
      answers[axis] = String(value);
      continue;
    }
    const mapping = ECS_CHOICES[axis];
    const option = mapping
      ? Object.keys(mapping.values).find(
          (key) => JSON.stringify(mapping.values[key]) === JSON.stringify(value)
        )
      : undefined;
    if (option === undefined) return undefined;
    answers[mapping.question] = option;
  }
  return answers;
}

/**
 * @param {Manifest} manifest
 * @param {string} family
 * @param {string} questionId
 * @param {string} optionId
 */
function unmappedReason(manifest, family, questionId, optionId) {
  const question = model.questionsById[questionId];
  const option = question?.options?.find(
    (/** @type {{ id: string }} */ o) => o.id === optionId
  );
  const title = manifest.families[family]?.title ?? family;
  return `${title}: no bundle has a choice for ${question?.label ?? questionId} = ${option?.label ?? optionId}.`;
}

/**
 * @param {any} family
 * @param {Record<string, unknown>} choices
 */
function selectorKey(family, choices) {
  return JSON.stringify(
    family.selector.axes.map((/** @type {string} */ axis) =>
      axis in choices ? choices[axis] : null
    )
  );
}

/**
 * Why a manifest can't serve downloads for this graph, or an empty list. The
 * manifest must be the pinned snapshot, and every family must carry the rules
 * the pin recorded; the Kubernetes family must map this graph version.
 *
 * @param {Manifest} manifest
 * @param {Pin} pin
 * @param {number} [graphVersion]
 * @returns {string[]}
 */
function compatibility(manifest, pin, graphVersion = graph.version.graph) {
  const problems = [];
  if (pin.schema !== PIN_SCHEMA) {
    problems.push(`the pin is ${pin.schema}, this code reads ${PIN_SCHEMA}`);
  }
  if (manifest.name !== pin.name) {
    problems.push(`the snapshot is ${manifest.name}, the pin ${pin.name}`);
  }
  if (manifest.reference?.commit !== pin.reference.commit) {
    problems.push(
      `the snapshot is of ${manifest.reference?.commit}, the pin of ${pin.reference.commit}`
    );
  }
  for (const [id, family] of Object.entries(pin.families)) {
    const actual = manifest.families[id];
    if (!actual) {
      problems.push(`the snapshot has no family ${id}`);
      continue;
    }
    if (JSON.stringify(actual.rules) !== JSON.stringify(family.rules)) {
      problems.push(
        `${id}: the snapshot has rules ${JSON.stringify(actual.rules)}, the pin ${JSON.stringify(family.rules)}`
      );
    }
  }
  for (const id of [ECS, KUBERNETES]) {
    if (!pin.families[id]) problems.push(`the pin has no family ${id}`);
  }
  const known = new Set(graph.references.map((r) => r.id));
  for (const [id, family] of Object.entries(manifest.families)) {
    for (const [targetId, target] of Object.entries(family.targets)) {
      for (const ref of target.graphReferences ?? []) {
        if (!known.has(ref)) {
          problems.push(
            `${id}/${targetId}: graph reference ${ref} is not in Find your architecture`
          );
        }
      }
    }
  }
  const mapped = manifest.families[KUBERNETES]?.rules?.graphVersion;
  if (mapped !== graphVersion) {
    problems.push(
      `${KUBERNETES} maps graph version ${mapped}, Find your architecture is version ${graphVersion}`
    );
  }
  return problems;
}

/**
 * The choices that a target refuses whatever its other choices are: every
 * single choice whose entries are all refused, then every pair of choices,
 * neither refused alone, whose entries are all refused and not already
 * covered by the other refusals. Each comes with the
 * reasons of the entries that only it refuses.
 * The snapshot still decides: this only reads its entries, so the docs can
 * say which answers get no bundle without running the page.
 *
 * @param {{ axes: string[], entries: Record<string, { bundle?: string, refused?: number[] }> }} target
 * @param {string[]} reasons
 * @returns {Refusal[]}
 */
function refusalsOf(target, reasons) {
  const entries = Object.entries(target.entries).map(([key, entry]) => ({
    values: /** @type {unknown[]} */ (JSON.parse(key)),
    refused: entry.refused,
  }));
  // The axes that vary within the target, and their values in entry order.
  const axes = target.axes
    .map((axis, i) => ({
      axis,
      i,
      values: [
        ...new Map(
          entries.map((e) => [JSON.stringify(e.values[i]), e.values[i]])
        ).values(),
      ],
    }))
    .filter((a) => a.values.length > 1);
  /** @param {{ i: number, value: unknown }[]} when */
  const matching = (when) =>
    entries.filter((e) =>
      when.every(
        (w) => JSON.stringify(e.values[w.i]) === JSON.stringify(w.value)
      )
    );
  /** @param {{ i: number, value: unknown }[]} when */
  const refused = (when) => {
    const hits = matching(when);
    return hits.length > 0 && hits.every((e) => e.refused);
  };
  const choices = axes.flatMap((a) =>
    a.values.map((value) => ({ axis: a.axis, i: a.i, value }))
  );
  /** @type {{ axis: string, i: number, value: unknown }[][]} */
  const found = choices.filter((c) => refused([c])).map((c) => [c]);
  const single = new Set(found.map(([c]) => c));
  for (const [n, a] of choices.entries()) {
    for (const b of choices.slice(n + 1)) {
      if (a.axis === b.axis || single.has(a) || single.has(b)) continue;
      if (refused([a, b])) found.push([a, b]);
    }
  }
  // A pair whose entries other refusals already cover says nothing more.
  for (const pair of found.filter((f) => f.length === 2)) {
    const others = found.filter((f) => f !== pair);
    if (
      matching(pair).every((e) => others.some((f) => matching(f).includes(e)))
    ) {
      found.splice(found.indexOf(pair), 1);
    }
  }
  // The reasons of a refusal: those shared by its entries that no other
  // refusal covers, where only it applies; else every reason of them.
  /** @param {{ i: number, value: unknown }[]} when */
  const reasonsOf = (when) => {
    const others = found.filter((f) => f !== when);
    const own = matching(when).filter(
      (e) => !others.some((f) => matching(f).includes(e))
    );
    const hits = own.length > 0 ? own : matching(when);
    const sets = hits.map((e) => new Set(e.refused));
    let ids = [...sets[0]].filter((id) => sets.every((set) => set.has(id)));
    if (ids.length === 0) ids = [...new Set(sets.flatMap((set) => [...set]))];
    return ids.sort((a, b) => a - b).map((id) => reasons[id]);
  };
  return found.map((when) => ({
    when: Object.fromEntries(when.map((w) => [w.axis, w.value])),
    reasons: reasonsOf(when),
  }));
}

/**
 * What the pin records of a verified manifest: its name, reference, the
 * versions of each family's rules, and the coverage of every target. The
 * generated Markdown describes the downloads from it, so the pages need no
 * snapshot to build.
 *
 * @param {Manifest} manifest
 * @param {{ url: string | null, sha256: string, size: number }} zip
 * @param {string} manifestSha256
 * @returns {Pin}
 */
function pinOf(manifest, zip, manifestSha256) {
  const { repository, commit, tag, publishable, camundaMinor, channel } =
    manifest.reference;
  /** @type {Record<string, PinFamily>} */
  const families = {};
  for (const id of Object.keys(manifest.families).sort()) {
    const family = manifest.families[id];
    /** @type {PinFamily["targets"]} */
    const targets = {};
    for (const targetId of Object.keys(family.targets).sort()) {
      const target = family.targets[targetId];
      const entries = Object.values(target.entries);
      /** @type {Record<string, number>} */
      const bundleStatuses = {};
      for (const e of entries) {
        if (!e.bundle) continue;
        const status = manifest.bundles[e.bundle].status;
        bundleStatuses[status] = (bundleStatuses[status] ?? 0) + 1;
      }
      targets[targetId] = {
        title: target.title,
        graphReferences: target.graphReferences,
        status: target.status ?? family.support?.status ?? null,
        bundleStatuses: Object.fromEntries(
          Object.entries(bundleStatuses).sort(([a], [b]) =>
            a < b ? -1 : a > b ? 1 : 0
          )
        ),
        bundles: entries.filter((e) => e.bundle).length,
        combinations: entries.length,
        refusals: refusalsOf(target, manifest.reasons),
      };
    }
    families[id] = {
      kind: family.kind,
      title: family.title,
      rules: family.rules,
      targets,
      selector: Object.keys(family.selector.entries)
        .sort()
        .map((key) => {
          const entry = family.selector.entries[key];
          return entry.target
            ? { key, target: entry.target }
            : {
                key,
                refused: entry.refused.map(
                  (/** @type {number} */ i) => manifest.reasons[i]
                ),
              };
        }),
    };
  }
  return {
    schema: PIN_SCHEMA,
    name: manifest.name,
    reference: { repository, commit, tag, publishable, camundaMinor, channel },
    zip,
    manifestSha256,
    families,
  };
}

/**
 * The family of a bundle lock, or an error for anything else.
 *
 * @param {any} lock The parsed `camunda-bundle.lock.json`.
 */
function familyOfLock(lock) {
  if (lock?.kind === "BundleLock" && lock.choices) return KUBERNETES;
  if (lock?.schema === "camunda-terraform-bundle/v1" && lock.choices)
    return ECS;
  throw new Error("not a bundle lock of a known family");
}

/**
 * What a bundle lock says, the same way for both families: the support
 * status and its statement, what to fill in, the Secrets you create, the
 * notes to read before deploying, and the pinned versions.
 *
 * @param {any} lock The parsed `camunda-bundle.lock.json`.
 */
function describeLock(lock) {
  if (familyOfLock(lock) === KUBERNETES) {
    return {
      family: KUBERNETES,
      status: lock.support.status,
      statement: null,
      placeholders: lock.placeholders.map((/** @type {any} */ p) => ({
        name: p.name,
        description: p.description,
      })),
      secrets: lock.secrets.map((/** @type {any} */ s) => ({
        name: s.name,
        keys: s.keys,
        createdBy: s.createdBy,
      })),
      notes: [...lock.support.notes, ...lock.support.securityNotes],
      versions: [
        ["Reference commit", lock.reference.commit],
        ["Catalog", `${lock.generator.catalogVersion}`],
        ["Graph version", `${lock.graph.version}`],
        [
          "Helm chart",
          `${lock.chart.name} ${lock.chart.version}, ${lock.chart.source.repository} at ${lock.chart.source.commit}`,
        ],
        ...lock.images.map((/** @type {any} */ i) => [
          `Image ${i.valuesPath}`,
          `${i.repository}@${i.digest}`,
        ]),
        ...lock.thirdParty.map((/** @type {any} */ t) => [
          `Module ${t.source}`,
          `${t.version} (${t.commit ?? t.repository})`,
        ]),
      ],
    };
  }
  return {
    family: ECS,
    status: lock.support.status,
    statement: lock.support.statement,
    placeholders: lock.placeholders.map((/** @type {any} */ p) => ({
      name: p.name,
      description: p.description,
    })),
    secrets: [],
    notes: lock.warnings,
    versions: [
      ["Reference commit", lock.reference.ref],
      ["Contract", `${lock.contract.schema}, sha256 ${lock.contract.sha256}`],
      ...Object.entries(lock.camunda.images).map(([name, image]) => [
        `Image ${name}`,
        `${image}`,
      ]),
      ...Object.entries(lock.providers).map(([source, versions]) => [
        `Provider ${source}`,
        `${versions}`,
      ]),
      ...lock.third_party.map((/** @type {any} */ t) => [
        `Module ${t.source}`,
        `${t.version} (${t.commit ?? t.repository})`,
      ]),
    ],
  };
}

/**
 * The family and choices a bundle lock was generated with, to generate it
 * again against this snapshot. A Kubernetes lock of another graph version is
 * refused: its option ids don't mean what this graph means.
 *
 * @param {any} lock
 * @param {number} [graphVersion]
 * @returns {{ family: string, choices: Record<string, unknown> } | { refused: string[] }}
 */
function choicesOfLock(lock, graphVersion = graph.version.graph) {
  const family = familyOfLock(lock);
  if (family === KUBERNETES && lock.graph?.version !== graphVersion) {
    return {
      refused: [
        `The lock was generated for graph version ${lock.graph?.version}, Find your architecture is version ${graphVersion}: answer the questions again.`,
      ],
    };
  }
  return { family, choices: lock.choices };
}

/**
 * Flattens a lock to `path: value` lines, for a comparison.
 *
 * @param {unknown} value
 * @param {string} prefix
 * @param {Record<string, string>} out
 */
function flatten(value, prefix, out) {
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, out);
    }
  } else {
    out[prefix] = JSON.stringify(value);
  }
  return out;
}

/**
 * The files of a lock, by path: the ECS lock lists `{ path, sha256 }`, the
 * Kubernetes lock maps the path to its sha256.
 *
 * @param {any} lock
 * @returns {Record<string, string>}
 */
function lockFiles(lock) {
  if (Array.isArray(lock.files)) {
    return Object.fromEntries(
      lock.files.map((/** @type {any} */ f) => [f.path, f.sha256])
    );
  }
  return { ...lock.files };
}

/**
 * How a newer lock differs from an older one: the files added, removed and
 * changed, and every other recorded value that changed (versions, pins,
 * support status, choices).
 *
 * @param {any} before
 * @param {any} after
 */
function compareLocks(before, after) {
  const filesBefore = lockFiles(before);
  const filesAfter = lockFiles(after);
  const paths = [
    ...new Set([...Object.keys(filesBefore), ...Object.keys(filesAfter)]),
  ].sort();
  const strip = (/** @type {any} */ lock) => {
    const { files, name, ...rest } = lock;
    return rest;
  };
  const valuesBefore = flatten(strip(before), "", {});
  const valuesAfter = flatten(strip(after), "", {});
  const keys = [
    ...new Set([...Object.keys(valuesBefore), ...Object.keys(valuesAfter)]),
  ].sort();
  return {
    name: { before: before.name, after: after.name },
    added: paths.filter((p) => !(p in filesBefore)),
    removed: paths.filter((p) => !(p in filesAfter)),
    changed: paths.filter(
      (p) =>
        p in filesBefore && p in filesAfter && filesBefore[p] !== filesAfter[p]
    ),
    values: keys
      .filter((k) => valuesBefore[k] !== valuesAfter[k])
      .map((k) => ({
        path: k,
        before: valuesBefore[k] ?? null,
        after: valuesAfter[k] ?? null,
      })),
  };
}

/**
 * The bundle of a request, or why there's none.
 *
 * @param {Manifest} manifest
 * @param {Request} req
 */
function resolveRequest(manifest, req) {
  if (req.unmapped.length > 0) return { refused: req.unmapped };
  return lookup(manifest, req.family, req.choices);
}

module.exports = {
  ECS,
  KUBERNETES,
  PIN_SCHEMA,
  SNAPSHOT_PATH,
  blobPath,
  familyFor,
  ECS_CHOICES,
  request,
  ecsAnswers,
  resolveRequest,
  compatibility,
  pinOf,
  refusalsOf,
  refusalAnswers,
  describeLock,
  choicesOfLock,
  compareLocks,
  STATUS_WORDS,
};
