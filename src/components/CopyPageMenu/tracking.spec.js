const {
  PAGE_OPTIONS_EVENT,
  docVersionId,
  pageOptionsEvent,
  trackPageOption,
} = require("./tracking");

describe("docVersionId", () => {
  it("reports the unreleased docs as next", () => {
    expect(docVersionId("current")).toBe("next");
  });

  it("keeps released version names", () => {
    expect(docVersionId("8.10")).toBe("8.10");
    expect(docVersionId("8.8")).toBe("8.8");
  });

  it("is empty when there is no docs version", () => {
    expect(docVersionId(undefined)).toBe("");
  });
});

describe("pageOptionsEvent", () => {
  it("builds the dataLayer payload", () => {
    expect(pageOptionsEvent("open_claude", "8.10")).toEqual({
      event: PAGE_OPTIONS_EVENT,
      action: "open_claude",
      doc_version: "8.10",
    });
  });

  it("adds extra parameters", () => {
    expect(
      pageOptionsEvent("copy_page", "8.9", { outcome: "markdown" })
    ).toEqual({
      event: "page_options",
      action: "copy_page",
      doc_version: "8.9",
      outcome: "markdown",
    });
  });

  it("sends an empty version when the page has none", () => {
    expect(pageOptionsEvent("menu_open").doc_version).toBe("");
  });
});

describe("trackPageOption", () => {
  afterEach(() => {
    delete global.window;
  });

  it("pushes the event to window.dataLayer", () => {
    global.window = { dataLayer: [] };
    trackPageOption("menu_open", "Next");
    expect(global.window.dataLayer).toEqual([
      { event: "page_options", action: "menu_open", doc_version: "Next" },
    ]);
  });

  it("does nothing without window or dataLayer", () => {
    expect(() => trackPageOption("menu_open", "8.10")).not.toThrow();
    global.window = {};
    expect(() => trackPageOption("menu_open", "8.10")).not.toThrow();
  });

  it("never throws if the push fails", () => {
    global.window = {
      dataLayer: {
        push: () => {
          throw new Error("blocked");
        },
      },
    };
    expect(() => trackPageOption("menu_open", "8.10")).not.toThrow();
  });
});
