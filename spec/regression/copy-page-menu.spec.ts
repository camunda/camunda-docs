import { test, expect, type Page } from "@playwright/test";

const pageOptionsEvents = (page: Page) =>
  page.evaluate(() =>
    Reflect.get(window, "dataLayer").filter(
      (event: { event?: string }) => event.event === "page_options"
    )
  );

test("Copy page menu reports page_options events", async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "dataLayer", {
      configurable: true,
      value: [],
      writable: true,
    });
  });
  await page.goto("/docs/guides/", { waitUntil: "domcontentloaded" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: new URL(page.url()).origin,
  });

  // objectContaining: production GTM may add keys like gtm.uniqueEventId
  const version = expect.stringMatching(/^(next|\d+\.\d+)$/);

  // The main button reports how the page was copied. Local dev servers have
  // no .md export, so they can fall back to the rendered text.
  await page.getByRole("button", { name: "Copy page", exact: true }).click();
  await expect(page.getByRole("button", { name: "Copied!" })).toBeVisible();
  await expect
    .poll(() => pageOptionsEvents(page))
    .toEqual([
      expect.objectContaining({
        event: "page_options",
        action: "copy_page",
        doc_version: version,
        outcome: expect.stringMatching(/^(markdown|rendered_text)$/),
      }),
    ]);

  // Opening the menu and choosing an item each send one event.
  await page.getByRole("button", { name: "More page actions" }).click();
  await page.getByRole("menuitem", { name: /^Connect with MCP/ }).click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("https://camunda-docs.mcp.kapa.ai");
  await expect
    .poll(() => pageOptionsEvents(page))
    .toEqual([
      expect.objectContaining({ action: "copy_page" }),
      expect.objectContaining({ action: "menu_open", doc_version: version }),
      expect.objectContaining({ action: "mcp", doc_version: version }),
    ]);
});
