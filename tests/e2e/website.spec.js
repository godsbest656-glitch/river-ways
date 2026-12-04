import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("homepage explains the proposition and exposes clear routes", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/River Ways.*We Engineer Demand/i);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("We engineer");
  await expect(page.getByRole("link", { name: /Start a conversation/i }).first()).toHaveAttribute("href", "#contact");
  await expect(page.locator(".hero-copy-centered")).toBeVisible();

  if (isMobile) {
    const toggle = page.getByRole("button", { name: "Open navigation" });
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(page.getByRole("button", { name: "Close navigation" })).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("link", { name: "Capabilities", exact: true }).click();
    await expect(page).toHaveURL(/#services$/);
    await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute("aria-expanded", "false");
  } else {
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Work", exact: true })).toHaveAttribute("href", "/work/");
    await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Insights", exact: true })).toHaveAttribute("href", "/insights/");
  }
});


test("command palette opens by keyboard and prefills the project brief", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "River Ways navigation" });
  await expect(dialog).toBeVisible();
  await page.getByRole("textbox", { name: "Search River Ways" }).fill("project");
  await expect(page.locator(".rw-palette-results")).toContainText("Add this to project brief");
  const handoff = page.locator("[data-palette-handoff=\"true\"]");
  await expect(handoff).toHaveAttribute("aria-label", "Add this to project brief, Prefill your enquiry with this search");
  await handoff.click();
  await expect(page.locator(".rw-project-form textarea")).toHaveValue("project");
  await expect(page.locator(".rw-project-form input[autocomplete=\"name\"]")).toBeFocused();
});

test("service reel navigates seven capabilities with focus-pull state", async ({ page }) => {
  await page.goto("/");
  const reel = page.getByRole("region", { name: "River Ways service capabilities" });
  await expect(reel.locator(".rw-service-slide")).toHaveCount(7);
  await expect(reel.locator(".rw-service-slide.is-active")).toContainText("Creative Demand Engineering");
  await reel.getByRole("button", { name: "Next capability" }).click();
  await expect(reel.locator(".rw-services-reel-count")).toContainText("02");
  await expect(reel.locator(".rw-service-slide.is-active")).toContainText("Websites & Digital Experiences");
});

test("all seven core capabilities and the creative studies are represented", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#services .rw-service-slide")).toHaveCount(7);
  await expect(page.locator("#services")).toContainText("Demand Intelligence");
  await expect(page.locator("#studio .rw-project-card")).toHaveCount(3);
  await expect(page.locator("#studio")).toContainText("Illustrative capability studies");
});

test("Digital Growth Roadmap exposes six keyboard-selectable gates", async ({ page }) => {
  await page.goto("/");
  const roadmap = page.locator("#roadmap");
  await expect(roadmap).toBeVisible();
  await expect(roadmap.locator(".rw-roadmap-step")).toHaveCount(6);
  await expect(roadmap).toContainText("G0");
  await expect(roadmap).toContainText("G5");
  await roadmap.locator('[data-roadmap-index="4"]').focus();
  await expect(roadmap.locator(".rw-roadmap-current-copy")).toContainText("Build");
  await expect(roadmap.locator('[data-roadmap-index="4"]')).toHaveAttribute("aria-current", "step");
});

test("Digital Growth Roadmap presents a static final state with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#roadmap .rw-roadmap-current-copy")).toContainText("Release");
  await expect(page.locator("#roadmap .rw-roadmap-step")).toHaveCount(6);
  await expect(page.locator("#deos")).toHaveCount(0);
});

test("Demand Intelligence workflow controls update the selected step", async ({ page }) => {
  await page.goto("/");
  const learn = page.locator(".step-tabs").getByRole("button", { name: /Learn/i });
  await learn.click();
  await expect(learn).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Selected Demand Intelligence workflow step" })).toContainText("Improve the system.");
});

test("a Creative Studio study opens its canonical work detail route", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Explore project: Identity with a point of view/i }).click();
  await expect(page).toHaveURL(/\/work\/identity-with-a-point-of-view\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Identity with a point of view");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://riverwayse.com/work/identity-with-a-point-of-view/");
});

test("indexable routes publish connected Organization, WebSite, WebPage and Breadcrumb schema", async ({ page }) => {
  for (const route of [
    "/", "/about/", "/services/", "/work/",
    "/work/identity-with-a-point-of-view/",
    "/work/ideas-built-to-travel/",
    "/work/experiences-with-dimension/",
    "/work/river-ways-website/",
    "/work/growth-diagnostic/",
    "/contact/", "/growth-diagnostic/", "/field-guide/",
    "/insights/", "/privacy/", "/terms/"
  ]) {
    await page.goto(route);
    const graph = await page.locator('script[type="application/ld+json"]').evaluate((script) => JSON.parse(script.textContent));
    expect(graph["@context"]).toBe("https://schema.org");
    expect(graph["@graph"].map((item) => item["@type"])).toEqual(expect.arrayContaining(["Organization", "WebSite", "WebPage", "BreadcrumbList"]));
    const webpage = graph["@graph"].find((item) => item["@type"] === "WebPage");
    expect(webpage.url).toBe("https://riverwayse.com" + route);
    const breadcrumb = graph["@graph"].find((item) => item["@type"] === "BreadcrumbList");
    expect(breadcrumb.itemListElement.at(-1).item).toBe("https://riverwayse.com" + route);
  }
});

test("all public content routes return their own documents", async ({ page }) => {
  const routes = [
    "/about/", "/services/", "/work/",
    "/work/identity-with-a-point-of-view/",
    "/work/ideas-built-to-travel/",
    "/work/experiences-with-dimension/",
    "/work/river-ways-website/",
    "/work/growth-diagnostic/",
    "/contact/", "/insights/", "/field-guide/", "/growth-diagnostic/", "/privacy/", "/terms/"
  ];

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("main h1").first(), route).toBeVisible();
    await expect(page.locator('link[rel="canonical"]'), route).toHaveAttribute("href", "https://riverwayse.com" + route);
    await expect(page.locator('link[rel="icon"]'), route).toHaveAttribute("href", "/favicon.svg");
  }
});

test("Work index uses the accessible floating-preview list on desktop", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "chromium-mobile", "Hover preview requires a fine pointer");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/work/");
  await expect(page.locator(".rw-work-columns")).toBeVisible();
  const firstRow = page.locator("[data-project-card]").first();
  await expect(firstRow.locator(".rw-work-row-link")).toBeVisible();
  await firstRow.hover();
  await expect(page.locator(".rw-work-preview.is-visible")).toBeVisible();
  await expect(firstRow).toHaveClass(/is-active/);
  await expect(page.locator(".rw-work-row.is-active")).toHaveCount(1);
});

test("Work index preview is keyboard-accessible and absent on touch layouts", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/work/");
  const firstLink = page.locator("[data-project-card] a").first();
  await firstLink.focus();
  await expect(page.locator(".rw-work-preview.is-visible.is-keyboard")).toBeVisible();
  await expect(firstLink).toHaveAttribute("href", /\/work\//);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.locator(".rw-work-columns")).toBeVisible();
  await expect(page.locator(".rw-work-preview")).toBeHidden();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});

test("work filters narrow the visible portfolio without hiding the whole collection", async ({ page }) => {
  await page.goto("/work/");
  const cards = page.locator("[data-project-card]:visible");
  await expect(cards).toHaveCount(5);
  await page.locator("[data-filter-category]").selectOption("brand-identity");
  await expect(cards).toHaveCount(1);
  await expect(page.locator("[data-work-status]")).toContainText("1 project shown");
  await page.locator("[data-clear-filters]").click();
  await expect(cards).toHaveCount(5);
});

test("invalid enquiry input is explained without a network request", async ({ page }) => {
  await page.goto("/#contact");
  await page.getByRole("button", { name: /Send project enquiry/i }).click();
  await expect(page.getByRole("alert")).toContainText("Add your name.");
  await expect(page).toHaveURL(/#contact$/);
});

test("project brief offers a one-tap email correction and selectable service chips", async ({ page }) => {
  await page.goto("/#contact");
  const email = page.getByLabel("Work email");
  await email.fill("hello@gmai.com");
  const correction = page.getByRole("button", { name: "Use hello@gmail.com" });
  await expect(correction).toBeVisible();
  await correction.click();
  await expect(email).toHaveValue("hello@gmail.com");
  const websiteService = page.getByRole("button", { name: "Website & CRO" });
  await websiteService.click();
  await expect(websiteService).toHaveAttribute("aria-pressed", "true");
});

test("saved-but-unnotified enquiry response is described honestly", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({
    status: 202,
    contentType: "application/json",
    body: JSON.stringify({
      ok: true,
      saved: true,
      notification: "not_configured",
      reference: "preview-reference-001",
      message: "Your enquiry has been safely recorded. We could not confirm the team notification automatically. Keep your reference and email the team if you need a prompt response."
    })
  }));

  await page.goto("/#contact");
  await page.getByLabel("Your name").fill("Preview Test");
  await page.getByLabel("Work email").fill("preview@example.com");
  await page.getByRole("button", { name: /Send project enquiry/i }).click();
  await expect(page.locator(".rw-form-status.is-success")).toContainText("safely recorded");
  await expect(page.locator(".rw-form-status.is-success")).toContainText("preview-reference-001");
});

test("Growth Diagnostic carries only approved journey and attribution context into the enquiry", async ({ page }) => {
  let submittedPayload;
  await page.route("**/api/contact", async (route) => {
    submittedPayload = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        saved: true,
        notification: "sent",
        reference: "preview-reference-002",
        message: "Your enquiry has been recorded. We will review the details and follow up using the email address you provided."
      })
    });
  });

  await page.goto("/growth-diagnostic/?utm_source=google&utm_medium=cpc&utm_campaign=rw-diagnostic-test&utm_content=search-ad-a&utm_term=demand-engineering");
  const questions = page.locator(".question");
  await expect(questions).toHaveCount(10);
  for (let index = 0; index < 10; index += 1) {
    await questions.nth(index).locator('input[type="radio"]').first().check();
  }
  await page.getByRole("button", { name: /Generate my diagnostic/i }).click();
  const handoff = page.locator("#brief-link");
  await expect(handoff).toHaveAttribute("href", /utm_source=google/);
  await expect(handoff).toHaveAttribute("href", /engagement=diagnostic/);
  await handoff.click();
  await expect(page).toHaveURL(/journey=growth-diagnostic/);
  await expect(page).toHaveURL(/utm_campaign=rw-diagnostic-test/);
  await expect(page).toHaveURL(/landing_page=%2Fgrowth-diagnostic%2F/);

  await page.getByLabel("Your name").fill("Attribution QA");
  await page.getByLabel("Work email").fill("attribution-test@example.com");
  await page.getByRole("button", { name: /Send project enquiry/i }).click();
  await expect.poll(() => submittedPayload).toBeTruthy();
  expect(submittedPayload.source).toBe("campaign");
  expect(submittedPayload.landingPage).toBe("/growth-diagnostic/");
  expect(submittedPayload.utmSource).toBe("google");
  expect(submittedPayload.utmMedium).toBe("cpc");
  expect(submittedPayload.utmCampaign).toBe("rw-diagnostic-test");
  expect(submittedPayload.utmContent).toBe("search-ad-a");
  expect(submittedPayload.utmTerm).toBe("demand-engineering");
  expect(submittedPayload.journey).toBe("growth-diagnostic");
  expect(submittedPayload.engagement).toBe("diagnostic");
  expect(submittedPayload.website).toBe("");
  expect(submittedPayload.answers).toBeUndefined();
  expect(submittedPayload.score).toBeUndefined();
});

test("homepage and key static routes have no automated WCAG A/AA axe violations", async ({ page }) => {
  for (const route of ["/", "/about/", "/services/", "/work/", "/growth-diagnostic/"]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze();
    expect(results.violations.map(({ id, impact, description, nodes }) => ({
      id, impact, description, elements: nodes.map((node) => node.target)
    })), route).toEqual([]);
  }
});

test("the viewport has no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});


test("custom 404 document stays noindex and uses the branded favicon", async ({ page }) => {
  await page.goto("/404.html");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("This route has run its course");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,follow");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/favicon.svg");
});
