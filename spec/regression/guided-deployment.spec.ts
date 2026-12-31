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
  // Optimize doesn't run on Amazon ECS or EC2: the preferences that lead
  // there stay visible, with the reason.
  await expect(page.locator("#guided-operations-containers")).toBeDisabled();
  await expect(page.locator("#guided-operations-vms")).toBeDisabled();
  await expect(page.locator("#guided-operations")).toContainText(
    "Amazon ECS doesn't run Optimize"
  );
  await page.locator("#guided-operations-kubernetes").check();
  await page.locator('[data-guided-nav="next"]').click();

  // The platform comes next, then the technical options, then the
  // recommendation.
  await expect(page).toHaveURL(/\/platform\/\?/);
  // Kubernetes on AWS: Amazon ECS and EC2 stay visible, with the reason.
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
    "One region"
  );
  await expect(page.locator('[data-guided-nav="previous"]')).toHaveAttribute(
    "data-guided-page",
    "technical-options"
  );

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
  const cleared = page.locator('[data-guided-cleared~="design"]');
  await expect(cleared).toContainText(
    'Operations: "On virtual machines" was cleared. Amazon EC2 doesn\'t run Optimize or Camunda Hub.'
  );
  await expect(cleared).toContainText(
    'Platform: "Amazon EC2" was replaced by the nearest alternative, "Amazon EKS".'
  );
  await expect(page).toHaveURL(/design=yes&platform=eks/);
  await page.goto(`${BASE}platform/`);
  await expect(page.locator("#guided-platform-ec2")).toBeDisabled();
  await expect(page.locator("#guided-platform-eks")).toBeChecked();
});

test("Camunda Hub with business-critical availability rules out managed containers up front", async ({
  page,
}) => {
  await start(page, "operations/?design=yes&availability=critical");
  await expect(page.locator("#guided-operations-containers")).toBeDisabled();
  await expect(page.locator("#guided-operations")).toContainText(
    "With Camunda Hub, Amazon ECS runs in one region only"
  );
  await start(
    page,
    "your-architecture/?design=yes&signIn=oidc&operations=containers"
  );
  await expect(page.locator("[data-guided-reference]").first()).toHaveAttribute(
    "data-guided-reference",
    "aws-ecs-single-region"
  );
  await expect(page.locator("article")).not.toContainText("dual-region when");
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
  await expect(page).toHaveURL(
    /\?operations=containers&platform=ecs&storage=rdbms$/
  );
  await expect(
    page.locator('[data-guided-reference="aws-ecs-single-region"]')
  ).toBeVisible();
});

test("the options and rules are in the Markdown export only, and concept links work", async ({
  page,
}) => {
  await start(page, "platform/");
  await expect(page.locator("[data-guided-rules]")).toHaveCount(0);
  await expect(page.locator("article")).not.toContainText("Options and rules");
  const markdown = await page.request.get(`${BASE}platform.md`);
  expect(await markdown.text()).toContain(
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

test("every page has its instructions for AI agents in its Markdown export, not on the page", async ({
  page,
}) => {
  for (const [path, next] of [
    ["users/", "sign-in.md"],
    ["technical-options/", "recommendation.md"],
  ]) {
    await start(page, path);
    await expect(page.locator("[data-guided-agents]")).toHaveCount(0);
    await expect(page.locator("article")).not.toContainText(
      "Instructions for AI agents"
    );
    const markdown = await page.request.get(
      `${BASE}${path.replace(/\/$/, ".md")}`
    );
    expect(markdown.status()).toBe(200);
    const text = await markdown.text();
    expect(text).toContain("**Next:** read");
    expect(text).toContain(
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
    // Next records the boxes left unchecked too.
    await expect(page).toHaveURL(
      /\/users\/\?tasks=yes&monitor=no&analyze=no&design=no&connect=no$/
    );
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
    await expect(page).toHaveURL(/\/capabilities\/\?tasks=yes&monitor=no/);
    await expectLanded(page, "article h1");
    await expect(page.locator("article h1")).toBeFocused();
  });
}

// The plain defaults, and earlier answers that disable a plain default so
// that another option applies: Keycloak and Management Identity for
// Optimize, OIDC and HTTPS for human tasks, a backup bucket for two regions.
for (const from of [
  "capabilities/",
  "users/?analyze=yes",
  "users/?tasks=yes",
  "users/?connect=yes&availability=critical",
]) {
  test(`shows the default answers selected, and Next records them as a click would (${from})`, async ({
    page,
  }) => {
    await walkWithNext(page, from);
  });
}

async function walkWithNext(page: Page, from: string) {
  await start(page, from);
  const progress = page.locator("[data-guided-progress]");
  for (;;) {
    const url = new URL(page.url());
    const stepLink = progress.locator('a[aria-current="step"]');
    const questions = page.locator(
      'fieldset[data-guided-question][data-guided-applicable="true"]'
    );
    // Every question that applies shows one answer selected, without a
    // click, and the option looks selected.
    for (const question of await questions.all()) {
      const value = await question.getAttribute("data-guided-value");
      expect(value, url.pathname).not.toBe("");
      const checked = question.locator("input:checked");
      await expect(checked).toHaveCount(1);
      await expect(checked).toHaveValue(value!);
      await expect(checked).toBeEnabled();
      await expect(
        question.locator("label", { has: page.locator("input:checked") })
      ).toHaveClass(/checked/);
    }
    const next = page.locator('[data-guided-nav="next"]');
    if ((await next.count()) === 0) break;
    await expect(next).not.toContainText("isn't decided yet");
    const target = await next.getAttribute("data-guided-page");
    const step = await stepLink
      .locator("xpath=..")
      .getAttribute("data-guided-step-link");
    await next.click();
    await expect(page).toHaveURL(new RegExp(`/${target}/`));
    if (step) {
      const status = progress.locator(`[data-guided-step-link="${step}"]`);
      await expect(status).not.toHaveAttribute("data-guided-status", "open");
    }
  }
  // Every step is decided, and a reload keeps the answers.
  await expect(progress).toContainText("8 of 8 steps decided");
  const address = page.url();
  await page.reload();
  await expect(page).toHaveURL(address);
  await expect(progress).toContainText("8 of 8 steps decided");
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
    // A platform in a link implies its operations preference.
    /\/technical-options\/\?operations=kubernetes&provider=aws&platform=eks#guided-regions$/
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
    "7",
    "8",
    "i",
    "★",
  ]);
  await progress.locator("[data-guided-choices] summary").click();
  await expect(progress.locator("[data-guided-choices]")).toContainText(
    "Automate processes"
  );
});

// The downloads need a build that serves the docs manifest of the pin:
// `release.js fetch` writes it when a release is pinned, or
// REFERENCE_DOCS_MANIFEST=<docs-manifest.json> npm run build. The docs host
// no bundle: with a release, the section links its asset (unit tests in
// download.spec.js cover the link); without one, it names the bundle and
// offers nothing to download.
const ECS =
  "signIn=builtin&operations=containers&provider=aws&platform=ecs&regions=1&network=create&backup=create&tls=http&managementPlane=none";
const EKS =
  "connect=yes&signIn=oidc&retention=weeks&operations=kubernetes&provider=aws&platform=eks&regions=1&storage=search&backup=none&tls=https&managementPlane=hub";
const GKE =
  "connect=yes&signIn=oidc&operations=kubernetes&provider=gcp&platform=gke&regions=1&storage=search&backup=none&tls=https&managementPlane=hub";
const RELEASE_ASSET =
  /^https:\/\/github\.com\/camunda\/camunda-deployment-references\/releases\/download\/[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+\.zip$/;

type Manifest = {
  release: { tag: string } | null;
  bundles: Record<
    string,
    {
      choices: Record<string, unknown>;
      zip: { sha256: string };
      asset: { url: string } | null;
    }
  >;
};

async function manifestOf(page: Page) {
  const url = await page.evaluate(async () => {
    const entry = performance
      .getEntriesByType("resource")
      .find((e) => e.name.endsWith("/manifest.json"));
    return entry?.name;
  });
  expect(url).toBeTruthy();
  expect(url).toMatch(/\/guided-deployment\/release\/[^/]+\/manifest\.json$/);
  return { url: url!, bytes: await (await page.request.get(url!)).body() };
}

/**
 * What the section offers for a bundle: with a release, a link to its asset
 * with its sha256; without, the bundle's name and no download.
 */
async function expectOffer(
  section: import("@playwright/test").Locator,
  manifest: Manifest,
  name: string
) {
  const link = section.locator('[data-guided-action="download"]');
  if (manifest.release) {
    await expect(link).toHaveAttribute(
      "href",
      manifest.bundles[name].asset!.url
    );
    await expect(link).toHaveAttribute("href", RELEASE_ASSET);
    await expect(
      section.locator("[data-guided-download-sha256]")
    ).toHaveAttribute(
      "data-guided-download-sha256",
      manifest.bundles[name].zip.sha256
    );
    await expect(
      section.locator("[data-guided-download-verify]")
    ).toContainText("gh attestation verify");
  } else {
    await expect(link).toHaveCount(0);
    await expect(
      section.locator("[data-guided-download-unpublished]")
    ).toContainText(`No release of the reference architectures is pinned`);
    await expect(
      section.locator("[data-guided-download-unpublished]")
    ).toContainText(`${name}.zip`);
  }
}

test("offers the ECS bundle that the manifest records, with its options", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await start(page, `your-architecture/?${ECS}`);
  const section = page.locator("[data-guided-download]");
  const offered = section.locator("[data-guided-download-bundle]");
  await expect(offered).toHaveAttribute(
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
  await expect(section).toContainText("The bundle holds no credentials");
  const manifest = JSON.parse(
    (await manifestOf(page)).bytes.toString()
  ) as Manifest;
  await expectOffer(section, manifest, "camunda-8.11-aws-ecs-cluster-28af5f5d");
  // The ECS choices that no step asks, labeled controls.
  const capacity = section.getByLabel(/Aurora PostgreSQL capacity/);
  await expect(capacity).toHaveValue("0");
  await capacity.selectOption({ label: "serverless" });
  await expect(offered).not.toHaveAttribute(
    "data-guided-download-bundle",
    "camunda-8.11-aws-ecs-cluster-28af5f5d"
  );
  const name = (await offered.getAttribute("data-guided-download-bundle"))!;
  expect(manifest.bundles[name].choices).toMatchObject({
    database: "serverless",
  });
  await expectOffer(section, manifest, name);
  // The docs serve the manifest and nothing else of the release.
  const served = requests.filter((u) => u.includes("/guided-deployment/"));
  expect(served.every((u) => /\/release\/[^/]+\/manifest\.json$/.test(u))).toBe(
    true
  );
  expect(requests.some((u) => /blobs|\/snapshot\//.test(u))).toBe(false);
});

for (const [platform, query, prefix] of [
  ["EKS", EKS, "camunda-8.11-eks-single-region-"],
  ["GKE", GKE, "camunda-8.11-gke-single-region-"],
]) {
  test(`offers the ${platform} bundle with its Helm values`, async ({
    page,
  }) => {
    await start(page, `your-architecture/?${query}`);
    const section = page.locator("[data-guided-download]");
    await expect(section).toContainText("merged Helm values");
    await expect(
      section.locator("[data-guided-download-status]")
    ).toContainText("Support status:");
    const offered = section.locator("[data-guided-download-bundle]");
    await expect(offered).toHaveAttribute(
      "data-guided-download-bundle",
      new RegExp(`^${prefix}[0-9a-f]{8}$`)
    );
    const manifest = JSON.parse(
      (await manifestOf(page)).bytes.toString()
    ) as Manifest;
    await expectOffer(
      section,
      manifest,
      (await offered.getAttribute("data-guided-download-bundle"))!
    );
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
});

test("Amazon EC2 and Amazon ECS dual-region link their guide instead of a download", async ({
  page,
}) => {
  const section = page.locator("[data-guided-download]");
  for (const [path, label, href] of [
    [
      "your-architecture/?operations=vms&provider=aws&platform=ec2",
      "Amazon EC2",
      /\/self-managed\/deployment\/manual\/cloud-providers\/amazon\/aws-ec2\/$/,
    ],
    [
      "your-architecture/?operations=containers&provider=aws&platform=ecs&regions=2",
      "Amazon ECS: dual-region",
      /\/self-managed\/deployment\/containers\/cloud-providers\/amazon\/aws-ecs-dual-region\/$/,
    ],
  ] as const) {
    await start(page, path);
    const guide = section.locator('[data-guided-download-state="guide"]');
    await expect(guide).toContainText(
      "There is no download for this architecture yet. Follow its guide:"
    );
    await expect(guide.getByRole("link", { name: label })).toHaveAttribute(
      "href",
      href
    );
    await expect(section.locator("[data-guided-download-reasons]")).toHaveCount(
      0
    );
    await expect(
      section.locator('[data-guided-action="download"]')
    ).toHaveCount(0);
  }
});

test("Microsoft Azure and Google Cloud need standard availability", async ({
  page,
}) => {
  for (const availability of ["critical", "continuous"]) {
    await start(page, `platform/?availability=${availability}`);
    for (const id of ["azure", "gcp"]) {
      await expect(page.locator(`#guided-provider-${id}`)).toBeDisabled();
    }
    await expect(page.locator("#guided-platform-aks")).toBeDisabled();
    await expect(page.locator("#guided-platform-gke")).toBeDisabled();
  }
  await start(page, "platform/?availability=standard");
  await expect(page.locator("#guided-provider-azure")).toBeEnabled();
  await expect(page.locator("#guided-provider-gcp")).toBeEnabled();
  // A link with a contradictory combination lands on Amazon EKS.
  await start(
    page,
    "platform/?availability=critical&provider=azure&platform=aks"
  );
  await expect(page.locator("#guided-provider-aws")).toBeChecked();
  await expect(page.locator("#guided-platform-eks")).toBeChecked();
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
  expect(downloads).toContain("never link a branch, `/releases/latest`");
  expect(downloads).not.toMatch(/assembles|blobs/);
  expect(downloads).toMatch(
    /^\| `eks` +\| `1` +\| `search` +\| `eks-single-region` /m
  );
  expect(downloads).toMatch(
    /^\| `ec2` +\| `1` +\| `search` +\| None +\| No download for this architecture yet: follow the guide, \[Amazon EC2\]\(/m
  );
  expect(downloads).toMatch(
    /^\| `ecs` +\| `1` +\| Any +\| `ecs-single-region` /m
  );
  expect(downloads).toMatch(
    /^\| `ecs` +\| `2` +\| Any +\| None +\| No download for this architecture yet: follow the guide, \[Amazon ECS: dual-region\]\(/m
  );
  expect(downloads).toMatch(
    /^- `eks-single-region` refuses `signIn` is `builtin`: management-plane-needs-oidc: /m
  );
  // The page agrees: the contract's bundle is offered, its refusals aren't.
  const section = page.locator("[data-guided-download]");
  await start(page, `your-architecture/?${EKS}`);
  await expect(page.locator("h2#download-your-bundle")).toBeVisible();
  await expect(
    section.locator("[data-guided-download-bundle]")
  ).toHaveAttribute(
    "data-guided-download-bundle",
    /^camunda-8\.11-eks-single-region-/
  );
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
  await start(page, `your-architecture/?${EKS}`);
  const { bytes } = await manifestOf(page);
  // The served manifest with one asset sent to another host, as an attacker
  // who controls the static files would: with a release pinned the asset is
  // an object, without one it's null.
  const original = bytes.toString();
  const tampered = original.replace(
    /"asset": (null|\{[^{}]*\})/,
    '"asset": {"name": "x.zip", "url": "https://example.com/x.zip"}'
  );
  expect(tampered).not.toBe(original);
  for (const body of [tampered, '{"schema":"camunda-reference-snapshot/v1"}']) {
    await page.route("**/guided-deployment/release/**/manifest.json", (route) =>
      route.fulfill({ status: 200, body })
    );
    await start(page, `your-architecture/?${EKS}`);
    const section = page.locator("[data-guided-download]");
    await expect(
      section.locator('[data-guided-download-state="unavailable"]')
    ).toContainText(/This site offers no bundle download: the manifest/);
    await expect(
      section.locator('[data-guided-action="download"]')
    ).toHaveCount(0);
    await expect(section.locator("a[href*='example.com']")).toHaveCount(0);
    await page.unrouteAll();
  }
});

test("a build without the manifest says that it offers no download", async ({
  page,
}) => {
  await page.route("**/guided-deployment/release/**/manifest.json", (route) =>
    route.fulfill({ status: 404, body: "" })
  );
  await start(page, `your-architecture/?${ECS}`);
  const section = page.locator("[data-guided-download]");
  await expect(
    section.locator('[data-guided-download-state="unavailable"]')
  ).toContainText(
    /no release of the reference architectures is pinned in these docs yet|this site serves no manifest of release .* \(HTTP 404/
  );
  await expect(section.locator('[data-guided-action="download"]')).toHaveCount(
    0
  );
});

test("an earlier bundle's lock finds the bundle of its choices again", async ({
  page,
}) => {
  await start(page, `your-architecture/?${ECS}`);
  const section = page.locator("[data-guided-download]");
  const name = (await section
    .locator("[data-guided-download-bundle]")
    .getAttribute("data-guided-download-bundle"))!;
  const manifest = JSON.parse(
    (await manifestOf(page)).bytes.toString()
  ) as Manifest;
  // Another architecture is on the page now; the lock brings its own choices.
  await start(page, `your-architecture/?${GKE}`);
  await section.locator("[data-guided-regenerate] summary").click();
  const input = section.getByLabel("Lock of the earlier bundle");
  await input.setInputFiles({
    name: "camunda-bundle.lock.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        schema: "camunda-terraform-bundle/v1",
        name,
        choices: manifest.bundles[name].choices,
      })
    ),
  });
  const result = section.locator('[data-guided-regenerate-result="bundle"]');
  await expect(result).toContainText(
    `${name} becomes ${name}: the same choices give a bundle of the same name.`
  );
  await expect(
    result.getByRole("link", { name: "Open these choices" })
  ).toHaveAttribute("href", /platform=ecs/);
  await expectOffer(result, manifest, name);
  await input.setInputFiles({
    name: "notes.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"hello": "world"}'),
  });
  await expect(section.getByRole("alert")).toContainText(
    "This is not the lock of a bundle"
  );
});

test("the download section is reachable by keyboard", async ({ page }) => {
  await start(page, `your-architecture/?${ECS}`);
  const section = page.locator("[data-guided-download]");
  const capacity = section.getByLabel(/Aurora PostgreSQL capacity/);
  await capacity.focus();
  await expect(capacity).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(section.getByLabel(/internal load balancer/i)).toBeFocused();
  const summary = section.locator("[data-guided-regenerate] summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(section.getByLabel("Lock of the earlier bundle")).toBeVisible();
});
