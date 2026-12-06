import { test, expect, Page } from "@playwright/test";

// Find your architecture through its stable selectors: ids and names of the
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

test("walks from the discovery questions to the final architecture", async ({
  page,
}) => {
  await start(page, "capabilities/");
  // Automating processes is always part of the architecture.
  await expect(page.locator("#guided-capabilities-always-0")).toBeChecked();
  await expect(page.locator("#guided-capabilities-always-0")).toBeDisabled();
  await page.locator("#guided-tasks").check();
  await page.locator("#guided-analyze").check();
  await page.locator("#guided-connect").check();
  await expect(page).toHaveURL(/\?tasks=yes&analyze=yes&connect=yes$/);

  await page.locator('[data-guided-nav="next"]').click();
  await expect(page).toHaveURL(/\/users\/\?/);
  await page.locator("#guided-users-organization").check();

  await page.locator('[data-guided-nav="next"]').click();
  await expect(page).toHaveURL(/\/sign-in\/\?/);
  // Optimize needs Management Identity: basic sign-in is ruled out, and the
  // recommendation for people across the organization is OIDC.
  await expect(page.locator("#guided-signIn-builtin")).toBeDisabled();
  await expect(page.locator("#guided-signIn-oidc")).toBeChecked();
  await expect(page.locator("#guided-signIn")).toHaveAttribute(
    "data-guided-source",
    "recommended"
  );
  await page.locator("#guided-signIn-oidc").click();

  await page.locator('[data-guided-nav="next"]').click();
  await page.locator("#guided-availability-critical").check();
  await expect(page.locator("#guided-availability-continuous")).toBeDisabled();
  await page.locator('[data-guided-nav="next"]').click();
  await page.locator("#guided-retention-years").check();
  await page.locator('[data-guided-nav="next"]').click();
  await page.locator("#guided-operations-kubernetes").check();
  await page.locator('[data-guided-nav="next"]').click();

  // The recommendation, before the platform.
  await expect(page).toHaveURL(/\/recommendation\/\?/);
  const recommendation = page.locator("[data-guided-recommendation]");
  await expect(
    recommendation.locator('[data-guided-component="optimize"]')
  ).toBeVisible();
  await expect(
    recommendation.locator('[data-guided-component="management-identity"]')
  ).toBeVisible();
  await expect(
    recommendation.locator('[data-guided-component="connectors"]')
  ).toBeVisible();
  await expect(
    recommendation.locator('[data-guided-component="hub"]')
  ).toHaveCount(0);
  await expect(recommendation.locator("[data-guided-topology]")).toContainText(
    "2 regions"
  );
  await expect(
    recommendation.locator("[data-guided-recommended-platform]")
  ).toHaveAttribute("data-guided-recommended-platform", "eks");

  await page.locator('[data-guided-nav="next"]').click();
  await expect(page).toHaveURL(/\/platform\/\?/);
  // Optimize doesn't run on Amazon ECS or EC2: both stay visible, with the reason.
  await expect(page.locator("#guided-platform-ecs")).toBeDisabled();
  await expect(page.locator("#guided-platform-ec2")).toBeDisabled();
  await expect(page.locator('[data-guided-support="gke"]')).toContainText(
    "no Terraform"
  );
  await page.locator("#guided-provider-aws").check();
  await page.locator("#guided-platform-eks").check();

  await page.locator('[data-guided-nav="next"]').click();
  await expect(page).toHaveURL(/\/technical-options\/\?/);
  await expect(page.locator("#guided-regions-2")).toBeChecked();
  await expect(page.locator("#guided-regions-3")).toBeDisabled();
  await expect(page.locator("#guided-storage-rdbms")).toBeDisabled();
  await page.locator("#guided-regions-1").check();

  await page.locator('[data-guided-nav="next"]').click();
  await expect(page).toHaveURL(/\/your-architecture\/\?/);
  await expect(
    page.locator('[data-guided-reference="aws-eks-single-region"]')
  ).toHaveAttribute("data-guided-reference-match", "exact");
  await expect(page.locator("[data-guided-warnings]")).toContainText(
    "Your availability goal recommends two regions"
  );
  await expect(page.locator("[data-guided-bom]")).toContainText("Amazon EKS");
  await expect(page.locator("[data-guided-mermaid]")).toContainText(
    'optimize_a["Optimize"]'
  );
  await expect(page.locator("figure svg").first()).toBeVisible();
});

test("replaces a platform that a later capability rules out, and says why", async ({
  page,
}) => {
  await start(page, "platform/?operations=vms&platform=ec2");
  await expect(page.locator("#guided-platform-ec2")).toBeChecked();
  await page.goto(`${BASE}capabilities/`);
  await page.locator("#guided-design").check();
  await expect(page.locator('[data-guided-cleared~="design"]')).toContainText(
    'Platform: "Amazon EC2" was replaced by the nearest alternative, "Amazon ECS with Fargate".'
  );
  await expect(page).toHaveURL(/design=yes&operations=vms&platform=ecs/);
  await page.goto(`${BASE}platform/`);
  await expect(page.locator("#guided-platform-ec2")).toBeDisabled();
  await expect(page.locator("#guided-platform-ecs")).toBeChecked();
});

test("next and previous links name their step", async ({ page }) => {
  await start(page, "users/");
  const next = page.locator('[data-guided-nav="next"]');
  await expect(next).toHaveAttribute("data-guided-page", "sign-in");
  await expect(
    page.getByRole("link", { name: /^Next step: Sign-in/ })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Previous step: Capabilities" })
  ).toBeVisible();
});

test("reset asks in the page, and cancel keeps the choices", async ({
  page,
}) => {
  await start(page, "platform/?provider=azure");
  let dialogs = 0;
  page.on("dialog", () => {
    dialogs += 1;
  });
  await page.locator('[data-guided-action="reset"]').click();
  const confirmation = page.locator("[data-guided-reset-confirmation]");
  await expect(confirmation).toBeVisible();
  await expect(
    page.getByRole("group", {
      name: "Clear every choice of Find your architecture?",
    })
  ).toBeVisible();
  await expect(
    page.locator('[data-guided-action="reset-cancel"]')
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(confirmation).toBeHidden();
  await expect(page.locator('[data-guided-action="reset"]')).toBeFocused();
  await expect(page.locator("#guided-provider-azure")).toBeChecked();

  await page.locator('[data-guided-action="reset"]').click();
  await page.locator('[data-guided-action="reset-confirm"]').click();
  await expect(page.locator('[data-guided-action="reset"]')).toBeDisabled();
  await expect(page.getByText("Every choice was cleared")).toBeFocused();
  await expect(page.locator("#guided-provider-aws")).toBeChecked();
  await expect(page).toHaveURL(/platform\/$/);
  expect(dialogs).toBe(0);
});

test("the share link opens the same architecture", async ({ page }) => {
  await start(page, "capabilities/");
  await page.locator("#guided-design").check();
  await page.goto(`${BASE}platform/`);
  await page.locator("#guided-provider-azure").check();
  const share = page.locator('[data-guided-action="share"]');
  const href = await share.getAttribute("data-guided-share-url");
  expect(href).toBe(`${BASE}your-architecture/?design=yes&provider=azure`);
  await page.evaluate(() => localStorage.clear());
  await page.goto(href!);
  await expect(page.locator("[data-guided-bom]")).toContainText(
    "Azure Kubernetes Service (AKS)"
  );
  await expect(
    page.locator('[data-guided-reference="azure-aks-single-region"]')
  ).toContainText("It doesn't deploy Camunda Hub");
  await expect(page.locator("[data-guided-mermaid]")).toContainText(
    'hub_a["Camunda Hub"]'
  );
});

test("opens a link of the infrastructure-first guided deployment", async ({
  page,
}) => {
  await start(page, "your-architecture/?compute=ecs&storage=aurora");
  await expect(page).toHaveURL(/\?platform=ecs&storage=rdbms$/);
  await expect(
    page.locator('[data-guided-reference="aws-ecs-single-region"]')
  ).toBeVisible();
});

test("the options and rules are on the page as text, and concept links work", async ({
  page,
}) => {
  await start(page, "platform/");
  const rules = page.locator("[data-guided-rules]");
  await rules.locator("summary").click();
  await expect(rules).toContainText(
    "The manual installation on virtual machines doesn't support Optimize"
  );
  await start(page, "availability/");
  const concept = page
    .locator("#guided-availability")
    .getByRole("link", { name: "Multi-region resilience" });
  const url = await concept.getAttribute("href");
  expect(url).toBe(
    "/docs/next/self-managed/concepts/multi-region/resilience-tiers/"
  );
  const response = await page.request.get(url!);
  expect(response.status()).toBe(200);
});

test("every page has its instructions for AI agents, collapsed, and its Markdown export", async ({
  page,
}) => {
  for (const [path, next] of [
    ["users/", "sign-in.md"],
    ["technical-options/", "your-architecture.md"],
  ]) {
    await start(page, path);
    const agents = page.locator("[data-guided-agents]");
    await expect(agents).not.toHaveAttribute("open", "");
    await agents.locator("summary").click();
    await expect(agents).toContainText("Next: read");
    const markdown = await page.request.get(
      `${BASE}${path.replace(/\/$/, ".md")}`
    );
    expect(markdown.status()).toBe(200);
    expect(await markdown.text()).toContain(
      `self-managed/reference-architecture/guided/${next})`
    );
  }
  await start(page, "agent-interview/");
  await expect(page.locator("h1")).toHaveText(
    "Find your architecture with an AI agent"
  );
  const llms = await page.request.get("/llms.txt");
  expect(await llms.text()).toContain(`${BASE}agent-interview.md`);
});

// How far below the sticky navbar an element is, in pixels.
async function belowNavbar(page: Page, selector: string) {
  return page.evaluate((selector) => {
    const navbar = document.querySelector(".navbar")!.getBoundingClientRect();
    const element = document.querySelector(selector)!.getBoundingClientRect();
    return Math.round(element.top - navbar.bottom);
  }, selector);
}

async function expectLanded(page: Page, selector: string) {
  await expect
    .poll(() => belowNavbar(page, selector))
    .toBeGreaterThanOrEqual(0);
  expect(await belowNavbar(page, selector)).toBeLessThanOrEqual(40);
}

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
]) {
  test(`next and previous land on the heading of the step (${viewport.width}px)`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await start(page, "capabilities/");
    await page.locator("#guided-tasks").check();
    await page.locator('[data-guided-nav="next"]').click();
    await expect(page).toHaveURL(/\/users\/\?tasks=yes$/);
    await expectLanded(page, "article h1");
    await expect(page.locator("article h1")).toHaveText("Identify your users");
    await expect(page.locator("article h1")).toBeFocused();
    if (viewport.width > 576) {
      // The question of the step starts in the first screen.
      await expect(page.locator("#guided-users")).toBeInViewport({
        ratio: 0.2,
      });
    }

    await page.locator('[data-guided-nav="previous"]').click();
    await expect(page).toHaveURL(/\/capabilities\/\?tasks=yes$/);
    await expectLanded(page, "article h1");
    await expect(page.locator("article h1")).toBeFocused();
  });
}

test("progress links land on the step, and back returns to the same place", async ({
  page,
}) => {
  await start(page, "capabilities/");
  await page.evaluate(() => window.scrollTo(0, 200));
  const availability = page.locator('[data-guided-step-link="availability"] a');
  await expect(availability).toHaveAccessibleName("Availability (To decide)");
  await availability.click();
  await expect(page).toHaveURL(/\/availability\/$/);
  await expectLanded(page, "article h1");
  await expect(
    page.locator('[data-guided-step-link="availability"] a')
  ).toHaveAttribute("aria-current", "step");

  await page.goBack();
  await expect(page).toHaveURL(/\/capabilities\/$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(200);
  await page.goForward();
  await expect(page).toHaveURL(/\/availability\/$/);
  await expect(page.locator("article h1")).toHaveText(
    "Choose your availability"
  );
});

test("a link of the bill of materials lands on its question", async ({
  page,
}) => {
  await start(page, "your-architecture/?provider=aws&platform=eks");
  const regions = page
    .locator("[data-guided-bom]")
    .getByRole("link", { name: /^How many regions/ });
  await regions.click();
  await expect(page).toHaveURL(
    /\/technical-options\/\?provider=aws&platform=eks#guided-regions$/
  );
  await expectLanded(page, "#guided-regions");
  await expect(page.locator("#guided-regions input:focus")).toHaveCount(1);
});

test("the progress shows the steps, and the choices on request", async ({
  page,
}) => {
  await start(page, "users/?tasks=yes");
  const progress = page.locator("[data-guided-progress]");
  await expect(progress).toContainText("1 of 8 steps decided");
  await expect(
    progress.locator('[data-guided-step-link="capabilities"]')
  ).toHaveAttribute("data-guided-status", "done");
  // The steps of the first row line up.
  const tops = await progress
    .locator("li")
    .evaluateAll((items) =>
      items.slice(0, 2).map((item) => item.getBoundingClientRect().top)
    );
  expect(tops[1]).toBe(tops[0]);
  const choices = progress.locator("[data-guided-choices]");
  await expect(choices.locator("dl")).toBeHidden();
  await choices.locator("summary").press("Enter");
  await expect(choices.locator("dl")).toContainText("Human tasks");
  await expect(choices.locator("dl")).toContainText(
    "Your development and operations teams (default)"
  );
});

// The contrast ratio of the text of an element on its own background.
async function markerContrast(page: Page, selector: string) {
  return page.evaluate((selector) => {
    const style = getComputedStyle(document.querySelector(selector)!);
    const rgba = (value: string) => value.match(/[\d.]+/g)!.map(Number);
    const luminance = ([r, g, b]: number[]) => {
      const channel = (c: number) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const color = rgba(style.color);
    const background = rgba(style.backgroundColor);
    // A transparent text or background is a failure, whatever the ratio.
    if (color[3] === 0 || background[3] === 0) return 0;
    const [light, dark] = [luminance(color), luminance(background)].sort(
      (a, b) => b - a
    );
    return (light + 0.05) / (dark + 0.05);
  }, selector);
}

for (const theme of ["light", "dark"]) {
  test(`the marker of the current step is readable (${theme})`, async ({
    page,
  }) => {
    await start(page, "users/");
    await page.evaluate((theme) => localStorage.setItem("theme", theme), theme);
    for (const [path, step] of [
      ["users/", "users"],
      ["recommendation/", "recommendation"],
      ["your-architecture/", "your-architecture"],
    ]) {
      await page.goto(`${BASE}${path}`);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const marker = `[data-guided-step-link="${step}"] a[aria-current="step"] span[aria-hidden]`;
      await expect(page.locator(marker)).toBeVisible();
      expect(await markerContrast(page, marker)).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("only the decisions are numbered", async ({ page }) => {
  await start(page, "capabilities/");
  const progress = page.locator("[data-guided-progress]");
  await expect(progress).toContainText("0 of 8 steps decided");
  const markers = progress.locator("li a span[aria-hidden]");
  await expect(markers).toHaveText([
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "i",
    "7",
    "8",
    "★",
  ]);
  await progress.locator("[data-guided-choices] summary").click();
  await expect(progress.locator("[data-guided-choices]")).toContainText(
    "Automate processes"
  );
});

// The downloads need a build with the pinned reference snapshot:
// REFERENCE_SNAPSHOT_ZIP=<snapshot> npm run build. The tests compute the
// sha256 of what the page saves and compare it with the manifest.
const ECS =
  "signIn=builtin&operations=containers&provider=aws&platform=ecs&regions=1&network=create&backup=create&tls=http&managementPlane=none";
const EKS =
  "connect=yes&signIn=oidc&retention=weeks&operations=kubernetes&provider=aws&platform=eks&regions=1&storage=search&backup=none&tls=https&managementPlane=hub";
const GKE =
  "connect=yes&signIn=oidc&operations=kubernetes&provider=gcp&platform=gke&regions=1&storage=search&backup=none&tls=https&managementPlane=hub";

async function savedSha256(download: import("@playwright/test").Download) {
  const fs = await import("fs");
  const crypto = await import("crypto");
  const file = await download.path();
  return crypto
    .createHash("sha256")
    .update(fs.readFileSync(file!))
    .digest("hex");
}

async function manifestOf(page: Page) {
  const url = await page.evaluate(async () => {
    const entry = performance
      .getEntriesByType("resource")
      .find((e) => e.name.endsWith("/manifest.json"));
    return entry?.name;
  });
  expect(url).toBeTruthy();
  return (await (await page.request.get(url!)).json()) as {
    bundles: Record<string, { zip: { sha256: string } }>;
  };
}

test("downloads the ECS bundle that the snapshot records, with its options", async ({
  page,
}) => {
  await start(page, `your-architecture/?${ECS}`);
  const section = page.locator("[data-guided-download]");
  await expect(
    section.locator('[data-guided-download-state="bundle"]')
  ).toHaveAttribute(
    "data-guided-download-bundle",
    "camunda-8.11-aws-ecs-cluster-28af5f5d"
  );
  await expect(section).toContainText("Support status: Preview");
  // The ECS bundles have no choice for Connectors: the page says so and
  // lists what the bundle deploys.
  const unread = section.locator("[data-guided-download-unread]");
  await expect(unread).toContainText(
    "Processes connect to external systems, such as REST APIs or queues You answered: No."
  );
  await expect(unread).toContainText("connectors");
  await expect(section).toContainText("Terraform stages");
  // The ECS choices that no step asks, labeled controls.
  const capacity = section.getByLabel(/Aurora PostgreSQL capacity/);
  await expect(capacity).toHaveValue("0");
  await capacity.selectOption({ label: "serverless" });
  const button = section.getByRole("button", {
    name: /^Download camunda-8\.11-aws-ecs-cluster-[0-9a-f]{8}\.zip$/,
  });
  const name = (await button.textContent())!.replace(/^Download |\.zip$/g, "");
  expect(name).not.toBe("camunda-8.11-aws-ecs-cluster-28af5f5d");
  // What the reader fills in, and that the bundle holds no credentials.
  await expect(section).toContainText("The bundle holds no credentials");
  await expect(
    section.locator("[data-guided-download-versions]")
  ).toContainText("Reference commit");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    button.click(),
  ]);
  expect(download.suggestedFilename()).toBe(`${name}.zip`);
  const manifest = await manifestOf(page);
  expect(await savedSha256(download)).toBe(manifest.bundles[name].zip.sha256);
  await expect(
    section.locator('[data-guided-download-result="done"]')
  ).toContainText("It matches the reference snapshot");
});

for (const [platform, query, prefix] of [
  ["EKS", EKS, "camunda-8.11-eks-single-region-"],
  ["GKE", GKE, "camunda-8.11-gke-single-region-"],
]) {
  test(`downloads the ${platform} bundle with its Helm values`, async ({
    page,
  }) => {
    await start(page, `your-architecture/?${query}`);
    const section = page.locator("[data-guided-download]");
    await expect(section).toContainText("merged Helm values");
    await expect(
      section.locator("[data-guided-download-status]")
    ).toContainText("Support status:");
    await expect(
      section.locator("[data-guided-download-placeholders]")
    ).toContainText("CAMUNDA_DOMAIN");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      section.getByRole("button", { name: /^Download / }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(
      new RegExp(`^${prefix}[0-9a-f]{8}\\.zip$`)
    );
    const manifest = await manifestOf(page);
    const name = download.suggestedFilename().replace(/\.zip$/, "");
    expect(await savedSha256(download)).toBe(manifest.bundles[name].zip.sha256);
  });
}

test("a choice set without a bundle gets the reasons and no download", async ({
  page,
}) => {
  await start(
    page,
    "your-architecture/?signIn=builtin&operations=kubernetes&provider=aws&platform=eks&regions=1&storage=search"
  );
  const section = page.locator("[data-guided-download]");
  await expect(
    section.locator('[data-guided-download-state="refused"]')
  ).toBeVisible();
  await expect(section.locator("[data-guided-download-reasons]")).toContainText(
    "signIn=builtin on eks-single-region"
  );
  await expect(section.locator('[data-guided-action="download"]')).toHaveCount(
    0
  );
  await start(
    page,
    "your-architecture/?operations=vms&provider=aws&platform=ec2"
  );
  await expect(section.locator("[data-guided-download-reasons]")).toContainText(
    "Amazon EC2 is not Kubernetes"
  );
  await expect(section.locator('[data-guided-action="download"]')).toHaveCount(
    0
  );
});

test("the result contract for AI agents offers a download only where the page does", async ({
  page,
}) => {
  const markdown = await page.request.get(`${BASE}your-architecture.md`);
  expect(markdown.status()).toBe(200);
  const text = await markdown.text();
  const downloads = text.slice(text.indexOf("#### Downloads"));
  expect(downloads).toContain(
    "self-managed/reference-architecture/guided/your-architecture.md#download-your-bundle)"
  );
  expect(downloads).toMatch(
    /^\| `eks` +\| `1` +\| `search` +\| `eks-single-region` /m
  );
  expect(downloads).toMatch(
    /^\| `ec2` +\| `1` +\| `search` +\| None +\| aws-ec2-single-region: Amazon EC2 is not Kubernetes\./m
  );
  expect(downloads).toMatch(
    /^\| `ecs` +\| `1` +\| Any +\| `ecs-single-region` /m
  );
  expect(downloads).toMatch(
    /^\| `ecs` +\| `2` +\| Any +\| None +\| Two or more regions are a runbook/m
  );
  expect(downloads).toMatch(
    /^- `eks-single-region` refuses `signIn` is `builtin`: management-plane-needs-oidc: /m
  );
  // The page agrees: the contract's bundle gets a download, its refusals don't.
  const section = page.locator("[data-guided-download]");
  await start(page, `your-architecture/?${EKS}`);
  await expect(page.locator("h2#download-your-bundle")).toBeVisible();
  await expect(
    section.getByRole("button", { name: /^Download / })
  ).toBeVisible();
  for (const [query, reason] of [
    [
      EKS.replace("signIn=oidc", "signIn=builtin"),
      "signIn=builtin on eks-single-region",
    ],
    [
      ECS.replace("regions=1", "regions=2"),
      "Two or more regions are a runbook",
    ],
  ]) {
    await start(page, `your-architecture/?${query}`);
    await expect(
      section.locator("[data-guided-download-reasons]")
    ).toContainText(reason);
    await expect(
      section.locator('[data-guided-action="download"]')
    ).toHaveCount(0);
  }
});

test("a manifest that isn't the pinned one offers no download", async ({
  page,
}) => {
  await page.route("**/guided-deployment/snapshot/**/manifest.json", (route) =>
    route.fulfill({
      status: 200,
      body: '{"schema":"camunda-reference-snapshot/v1"}',
    })
  );
  await start(page, `your-architecture/?${EKS}`);
  const section = page.locator("[data-guided-download]");
  await expect(
    section.locator('[data-guided-download-state="unavailable"]')
  ).toContainText(
    /This site offers no bundle download: manifest.json is [0-9a-f]{64}, expected/
  );
  await expect(section.locator('[data-guided-action="download"]')).toHaveCount(
    0
  );
});

test("a build without the snapshot says that it offers no download", async ({
  page,
}) => {
  await page.route("**/guided-deployment/snapshot/**/manifest.json", (route) =>
    route.fulfill({ status: 404, body: "" })
  );
  await start(page, `your-architecture/?${ECS}`);
  const section = page.locator("[data-guided-download]");
  await expect(
    section.locator('[data-guided-download-state="unavailable"]')
  ).toContainText("this site serves no reference snapshot (HTTP 404");
  await expect(section.locator('[data-guided-action="download"]')).toHaveCount(
    0
  );
});

test("a file that doesn't match its sha256 stops the download", async ({
  page,
}) => {
  await start(page, `your-architecture/?${EKS}`);
  await page.route("**/guided-deployment/snapshot/**/blobs/*", (route) =>
    route.fulfill({ status: 200, body: "tampered" })
  );
  let downloaded = false;
  page.on("download", () => {
    downloaded = true;
  });
  const section = page.locator("[data-guided-download]");
  await section.getByRole("button", { name: /^Download / }).click();
  await expect(
    section.locator('[data-guided-download-result="failed"]')
  ).toContainText("The bundle failed a check, so nothing was saved");
  expect(downloaded).toBe(false);
});

test("an earlier bundle generates again with its choices and a comparison", async ({
  page,
}) => {
  await start(page, `your-architecture/?${EKS}`);
  const section = page.locator("[data-guided-download]");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    section.getByRole("button", { name: /^Download / }).click(),
  ]);
  const file = await download.path();
  // Another architecture is on the page now; the lock brings its own choices.
  await start(page, `your-architecture/?${GKE}`);
  await section.locator("[data-guided-regenerate] summary").click();
  await section.getByLabel("Lock or zip of the earlier bundle").setInputFiles({
    name: "bundle.zip",
    mimeType: "application/zip",
    buffer: (await import("fs")).readFileSync(file!),
  });
  const result = section.locator('[data-guided-regenerate-result="bundle"]');
  await expect(result).toContainText(
    `${download.suggestedFilename().replace(/\.zip$/, "")}: nothing changed.`
  );
  await expect(
    result.getByRole("button", {
      name: /^Download camunda-8\.11-eks-single-region-/,
    })
  ).toBeVisible();
  await expect(
    result.getByRole("link", { name: "Open these choices" })
  ).toHaveAttribute("href", /platform=eks/);
  await section.getByLabel("Lock or zip of the earlier bundle").setInputFiles({
    name: "notes.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"hello": "world"}'),
  });
  await expect(section.getByRole("alert")).toContainText(
    "This is not the lock of a bundle"
  );
});

test("the download section is reachable by keyboard and announces its result", async ({
  page,
}) => {
  await start(page, `your-architecture/?${EKS}`);
  const section = page.locator("[data-guided-download]");
  const button = section.getByRole("button", { name: /^Download / });
  await button.focus();
  await expect(button).toBeFocused();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.keyboard.press("Enter"),
  ]);
  expect(download.suggestedFilename()).toMatch(/\.zip$/);
  await expect(
    section.getByRole("status").filter({ hasText: "Saved" })
  ).toBeVisible();
  // Light and dark: the alerts and the button keep their Infima colors.
  for (const theme of ["light", "dark"]) {
    await page.evaluate(
      (t) => document.documentElement.setAttribute("data-theme", t),
      theme
    );
    const contrast = await button.evaluate((el) => {
      const parse = (c: string) =>
        c
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map(Number);
      const lum = ([r, g, b]: number[]) => {
        const f = (v: number) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const style = getComputedStyle(el);
      const a = lum(parse(style.color));
      const b = lum(parse(style.backgroundColor));
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(4.5);
  }
});
