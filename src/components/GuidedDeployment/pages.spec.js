// @ts-check

const fs = require("fs");
const path = require("path");
const model = require("./model");

const GUIDED = path.join(
  __dirname,
  "../../../docs/self-managed/reference-architecture/guided"
);

/** @param {string} pagePath */
const read = (pagePath) =>
  fs.readFileSync(path.join(GUIDED, `${pagePath}.md`), "utf8");

describe("guided pages", () => {
  it("ask every question on exactly one page, the one the model names", () => {
    /** @type {Record<string, string[]>} */
    const askedOn = {};
    for (const page of model.pages) {
      const source = read(page.path);
      if (source.includes("<Questionnaire />")) {
        // The questionnaire asks the questions that the model puts on its page.
        for (const q of model.questions.filter(
          (q) => q.page === "questionnaire"
        )) {
          askedOn[q.id] = [...(askedOn[q.id] ?? []), page.id];
        }
      }
      for (const [, kind, id] of source.matchAll(
        /<ChoicePanel (step|question)="([^"]+)"/g
      )) {
        const ids = kind === "step" ? model.stepsById[id].questions : [id];
        for (const q of ids) askedOn[q] = [...(askedOn[q] ?? []), page.id];
      }
    }
    for (const question of model.questions) {
      expect([question.id, askedOn[question.id]]).toEqual([
        question.id,
        [question.page],
      ]);
    }
  });

  it("replace the sidebar pagination with the guided flow", () => {
    for (const page of model.pages) {
      const source = read(page.path);
      expect([page.id, source.includes("<GuidedNext />")]).toEqual([
        page.id,
        true,
      ]);
      const frontMatter = source.split("\n---\n")[0];
      expect(frontMatter).toContain("pagination_prev: null");
      expect(frontMatter).toContain("pagination_next: null");
    }
  });

  it("links every question to the heading that explains its options", () => {
    const Slugger = require("github-slugger");
    // Questions that still need an explainer: they have no page to link to.
    const needsExplainer = ["purpose"];
    for (const question of model.questions) {
      if (needsExplainer.includes(question.id)) {
        expect([question.id, question.help]).toEqual([question.id, undefined]);
        continue;
      }
      expect([question.id, question.help !== undefined]).toEqual([
        question.id,
        true,
      ]);
      const { page: pageId, anchor } =
        /** @type {NonNullable<typeof question.help>} */ (question.help);
      const page = model.pagesById[pageId];
      expect(page).toBeDefined();
      if (!anchor) continue;
      const slugger = new Slugger();
      const slugs = [...read(page.path).matchAll(/^#{2,6} (.+)$/gm)].map(
        ([, heading]) => slugger.slug(heading.replace(/[`*_]/g, ""))
      );
      expect([question.id, anchor, slugs.includes(anchor)]).toEqual([
        question.id,
        anchor,
        true,
      ]);
    }
  });
});
