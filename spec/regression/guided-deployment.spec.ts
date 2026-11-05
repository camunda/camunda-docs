import { test, expect, Page } from "@playwright/test";

// The guided deployment through its stable selectors: ids and names of the
// inputs, data-guided-* attributes, the reset confirmation, the labels of the
// step links, and the share link. Run against a site that serves the next
// version, such as `npm run serve` after a scoped build.
const BASE =
  process.env.GUIDED_BASE ??
  "/docs/next/self-managed/reference-architecture/guided/";

async function start(page: Page, path: string) {
  await page.goto(`${BASE}${path}`);
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${BASE}${path}`);
  await page.waitForLoadState("networkidle");
}

test("inputs have stable ids, names, and data attributes", async ({ page }) => {
  await start(page, "network/");
  const vpc = page.locator("fieldset#guided-vpc");
  await expect(vpc).toHaveAttribute("data-guided-question", "vpc");
  await expect(vpc).toHaveAttribute("data-guided-source", "default");
  const existing = page.locator("#guided-vpc-existing");
  await expect(existing).toHaveAttribute("name", "guided-vpc");
  await expect(existing).toHaveAttribute("data-guided-option", "existing");
  await existing.check();
  await expect(vpc).toHaveAttribute("data-guided-value", "existing");
  await expect(vpc).toHaveAttribute("data-guided-source", "chosen");
  await expect(page).toHaveURL(/\?vpc=existing$/);
  await expect(
    page.locator('fieldset[data-guided-question="link"]')
  ).toHaveAttribute("data-guided-applicable", "false");
});

test("a change clears later choices and says why", async ({ page }) => {
  await start(page, "compute/?compute=ec2");
  await expect(page.locator("#guided-compute-ec2")).toBeChecked();
  await page.goto(`${BASE}cloud-provider/`);
  await page.locator("#guided-regions-2").check();
  await expect(page.locator('[data-guided-cleared~="regions"]')).toContainText(
    'Compute: "Amazon EC2" was cleared. Requires a single region.'
  );
  await page.goto(`${BASE}compute/`);
  await expect(page.locator("#guided-compute-ec2")).toBeDisabled();
});

test("next and previous links name their step", async ({ page }) => {
  await start(page, "network/");
  const next = page.locator('[data-guided-nav="next"]');
  await expect(next).toHaveAttribute("data-guided-page", "compute");
  await expect(
    page.getByRole("link", { name: /^Next step: Compute/ })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Previous step: Cloud provider" })
  ).toBeVisible();
});

test("reset asks in the page, and cancel keeps the choices", async ({
  page,
}) => {
  await start(page, "compute/?compute=eks&regions=2");
  let dialogs = 0;
  page.on("dialog", () => {
    dialogs += 1;
  });
  await page.locator('[data-guided-action="reset"]').click();
  const confirmation = page.locator("[data-guided-reset-confirmation]");
  await expect(confirmation).toBeVisible();
  await expect(
    page.getByRole("group", {
      name: "Clear every choice of the guided deployment?",
    })
  ).toBeVisible();
  await expect(
    page.locator('[data-guided-action="reset-cancel"]')
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(confirmation).toBeHidden();
  await expect(page.locator('[data-guided-action="reset"]')).toBeFocused();
  await expect(page.locator("#guided-compute-eks")).toBeChecked();

  await page.locator('[data-guided-action="reset"]').click();
  await page.locator('[data-guided-action="reset-confirm"]').click();
  await expect(page.locator('[data-guided-action="reset"]')).toBeDisabled();
  await expect(page.getByText("Every choice was cleared")).toBeFocused();
  await expect(page.locator("#guided-compute-eks")).not.toBeChecked();
  await expect(page).toHaveURL(/compute\/$/);
  expect(dialogs).toBe(0);
});

test("the share link opens the same architecture", async ({ page }) => {
  await start(page, "compute/");
  await page.locator("#guided-compute-ecs").check();
  const share = page.locator('[data-guided-action="share"]');
  const href = await share.getAttribute("data-guided-share-url");
  expect(href).toBe(`${BASE}your-architecture/?compute=ecs`);
  await page.evaluate(() => localStorage.clear());
  await page.goto(href!);
  await expect(page.locator("[data-guided-bom]")).toContainText(
    "Amazon ECS with Fargate"
  );
  await expect(page.locator("[data-guided-mermaid]")).toContainText(
    "Amazon ECS cluster (Fargate)"
  );
});

test("the options and rules are on the page as text", async ({ page }) => {
  await start(page, "compute/");
  const rules = page.locator("[data-guided-rules]");
  await rules.locator("summary").click();
  await expect(rules).toContainText("Requires a single region");
});
