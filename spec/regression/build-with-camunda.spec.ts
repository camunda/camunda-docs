import { test, expect } from "@playwright/test";

test("guided setup is primary and manual downloads stay optional", async ({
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
  await page.goto("/build-with-camunda/", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Run Camunda locally in minutes",
    })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Request a trial" })
  ).toHaveAttribute("href", "https://camunda.com/request-trial-cluster/");
  await expect(page.getByText("Create free account")).toHaveCount(0);

  const setup = page.locator("#self-managed");
  await expect(setup.getByRole("heading", { level: 3 })).toHaveText([
    "Install the Camunda CLI",
    "Run guided setup",
    "Explore your process",
  ]);
  await expect(setup.getByText("Terminal", { exact: true })).toHaveCount(3);
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: new URL(page.url()).origin,
  });

  const commands = ["npm install -g @camunda8/cli", "c8ctl setup"];
  const trackingTitles = ["install_cli", "run_setup"];
  const terminals = setup.locator("pre:visible").filter({
    hasText: /\$ (?:npm install -g @camunda8\/cli|c8ctl setup)/,
  });
  await expect(terminals).toHaveCount(commands.length);
  for (const [index, command] of commands.entries()) {
    const terminal = terminals.nth(index);
    await expect(terminal).toHaveText(`$ ${command}`);
    await terminal
      .locator("..")
      .getByRole("button", { name: "Copy code to clipboard", exact: true })
      .click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(command);
    await expect
      .poll(() =>
        page.evaluate(() =>
          Reflect.get(window, "dataLayer").filter(
            (event: { event?: string }) => event.event === "copy_command"
          )
        )
      )
      // objectContaining: production GTM may add keys like gtm.uniqueEventId
      .toEqual(
        commands.slice(0, index + 1).map((copiedCommand, copiedIndex) =>
          expect.objectContaining({
            event: "copy_command",
            terminal_title: trackingTitles[copiedIndex],
            command: copiedCommand,
          })
        )
      );
  }

  const manual = page.locator("details#manual-setup");
  await expect(manual).toHaveJSProperty("open", false);
  const examples = manual.getByRole("link", {
    name: /Download the example projects/,
  });
  await expect(examples).toBeHidden();
  await manual.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(examples).toBeVisible();
  await expect(
    manual.locator('a[href*="/release/camunda/c8run/"]').first()
  ).toBeVisible();
  await expect(
    manual.locator('a[href*="/release/camunda-modeler/"]').first()
  ).toBeVisible();
  await expect(page.locator('a[href*="getting-started-bundle"]')).toHaveCount(
    0
  );
});

test("retained references are collapsed and keyboard-accessible on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/build-with-camunda/", { waitUntil: "domcontentloaded" });

  await expect(
    page.getByRole("heading", { level: 2, name: "Essential commands" })
  ).toBeVisible();

  const sections = [
    ["ai-tools", "Connect your AI coding assistant"],
    ["other-local-deployments", "More ways to run Camunda locally"],
    ["production-deployments", "Production deployment options"],
    ["downloads", "Camunda downloads"],
  ];
  for (const [id, title] of sections) {
    const section = page.locator(`details#${id}`);
    const summary = section.locator("summary");
    const content = section.locator(":scope > div");
    await expect(summary).toHaveText(title);
    await expect(section).toHaveJSProperty("open", false);
    await expect(content).toBeHidden();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(content).toBeVisible();
    await expect(content).toContainText(/setup/i);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);
    await summary.press("Enter");
    await expect(content).toBeHidden();
  }
});

test("essential commands copy one command at a time", async ({
  page,
  context,
}) => {
  await page.goto("/build-with-camunda/", { waitUntil: "domcontentloaded" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: new URL(page.url()).origin,
  });

  const card = page
    .locator("#cli-reference h4", { hasText: "Manage your clusters" })
    .locator("..");
  await card
    .getByRole("button", { name: "Copy c8ctl cluster stop", exact: true })
    .click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("c8ctl cluster stop");
  await expect(card.getByRole("status")).toHaveText("Copied to clipboard");
});

test("downloads fit on phones and open the manual setup", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/downloads/", { waitUntil: "domcontentloaded" });

  await expect(
    page
      .getByRole("group", { name: "Operating system" })
      .locator('button[aria-pressed="true"]')
  ).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true);

  await page
    .getByRole("link", { name: "Set up manually", exact: true })
    .click();
  await expect(page).toHaveURL(/\/build-with-camunda\/?#manual-setup$/);
  await expect(page.locator("details#manual-setup")).toHaveJSProperty(
    "open",
    true
  );
});

test("downloads track copied Camunda CLI commands by step", async ({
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
  await page.goto("/downloads/", { waitUntil: "domcontentloaded" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: new URL(page.url()).origin,
  });

  const terminal = page
    .locator("pre:visible")
    .filter({ hasText: "npm install -g @camunda8/cli" });
  await expect(terminal).toHaveCount(1);
  await expect(page.getByText("Terminal", { exact: true })).toHaveCount(1);
  await terminal
    .locator("..")
    .getByRole("button", {
      name: "Copy npm install -g @camunda8/cli",
      exact: true,
    })
    .click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("npm install -g @camunda8/cli");
  await expect
    .poll(() =>
      page.evaluate(() =>
        Reflect.get(window, "dataLayer").filter(
          (event: { event?: string }) => event.event === "copy_command"
        )
      )
    )
    .toEqual([
      expect.objectContaining({
        event: "copy_command",
        terminal_title: "camunda_cli_setup",
        command: "npm install -g @camunda8/cli",
      }),
    ]);
});
