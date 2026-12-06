import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ROUTES = ["/", "/about", "/services", "/work", "/contact"] as const;

const VIEWPORTS = [
  { name: "360x800", width: 360, height: 800 },
  { name: "390x844", width: 390, height: 844 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1280x800", width: 1280, height: 800 },
  { name: "1440x900", width: 1440, height: 900 },
] as const;

const SCREENSHOT_DIR = path.join(process.cwd(), "tests", "e2e", "screenshots");
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

function routeSlug(route: string): string {
  return route === "/" ? "home" : route.replace(/^\//, "");
}

function attachPageErrorListeners(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedResponses: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });

  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  page.on("response", (res) => {
    const status = res.status();
    const url = res.url();
    // Ignore intentional error simulation / 404 route tests handled separately
    if (status >= 400 && !url.includes("/api/inquiry")) {
      failedResponses.push(`${status} ${url}`);
    }
  });

  return { consoleErrors, pageErrors, failedResponses };
}

test.describe("Core routing, metadata, and error-free rendering", () => {
  test("all 5 routes return 200, unique titles, single landmarks, non-empty H1, zero errors", async ({
    page,
  }) => {
    const titles = new Set<string>();
    const { consoleErrors, pageErrors, failedResponses } =
      attachPageErrorListeners(page);

    for (const route of ROUTES) {
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status(), `HTTP status for ${route}`).toBe(200);

      const title = (await page.title()).trim();
      expect(title.length, `Non-empty title on ${route}`).toBeGreaterThan(0);
      expect(titles.has(title), `Unique title on ${route}: ${title}`).toBe(
        false
      );
      titles.add(title);

      const h1Count = await page.locator("h1").count();
      expect(h1Count, `Single <h1> on ${route}`).toBe(1);
      const h1Text = (await page.locator("h1").first().innerText()).trim();
      expect(h1Text.length, `Non-empty <h1> on ${route}`).toBeGreaterThan(0);

      // Verify no duplicate header/main/footer shells
      expect(
        await page.locator("header").count(),
        `Single <header> on ${route}`
      ).toBe(1);
      expect(
        await page.locator("main").count(),
        `Single <main> on ${route}`
      ).toBe(1);
      expect(
        await page.locator("#main-content").count(),
        `Single #main-content on ${route}`
      ).toBe(1);
      expect(
        await page.locator("footer").count(),
        `Single <footer> on ${route}`
      ).toBe(1);
    }

    expect(consoleErrors, "Zero console.error across routes").toEqual([]);
    expect(pageErrors, "Zero pageerror across routes").toEqual([]);
    expect(failedResponses, "Zero >=400 asset/page responses").toEqual([]);
  });

  test("sitemap.xml lists exact 5 routes and disallowed/missing routes return 404", async ({
    request,
  }) => {
    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const xml = await sitemapRes.text();

    const locMatches = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
      const parsed = new URL(m[1]);
      return parsed.pathname === "/" ? "/" : parsed.pathname.replace(/\/+$/, "");
    });

    expect(locMatches).toHaveLength(5);
    expect(new Set(locMatches)).toEqual(new Set(ROUTES));

    const nonexistentWork = await request.get("/work/nonexistent");
    expect(nonexistentWork.status()).toBe(404);

    const creatorsRoute = await request.get("/creators");
    expect(creatorsRoute.status()).toBe(404);

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain("Disallow: /");
  });
});

test.describe("Responsive sweep & screenshot capture (5 routes × 5 viewports)", () => {
  for (const vp of VIEWPORTS) {
    test(`zero horizontal overflow across all 5 routes at ${vp.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const { consoleErrors, pageErrors, failedResponses } =
        attachPageErrorListeners(page);

      for (const route of ROUTES) {
        await page.goto(route, { waitUntil: "networkidle" });
        await page.waitForTimeout(250);

        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));

        expect(
          overflow.scrollWidth,
          `No horizontal overflow on ${route} at ${vp.name}`
        ).toBeLessThanOrEqual(overflow.innerWidth);

        if (vp.name === "1440x900") {
          // Scroll incrementally so scroll-reveal sections settle before full-page capture
          await page.evaluate(async () => {
            const step = Math.max(250, Math.floor(window.innerHeight * 0.55));
            for (let y = 0; y <= document.body.scrollHeight; y += step) {
              window.scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 180));
            }
            window.scrollTo(0, document.body.scrollHeight);
            await new Promise((r) => setTimeout(r, 250));
            window.scrollTo(0, 0);
          });
          await page.waitForTimeout(700);

          const hiddenSections = await page.evaluate(() => {
            return Array.from(document.querySelectorAll("main section"))
              .map((s) => ({
                text: (s.textContent || "").trim().slice(0, 48),
                opacity: Number(window.getComputedStyle(s).opacity),
              }))
              .filter((s) => s.opacity < 0.99);
          });
          expect(
            hiddenSections,
            `All <section> elements visible after scroll on ${route}`
          ).toEqual([]);
        }

        if (
          vp.name === "390x844" ||
          vp.name === "1280x800" ||
          vp.name === "1440x900"
        ) {
          await page.screenshot({
            path: path.join(
              SCREENSHOT_DIR,
              `${routeSlug(route)}-${vp.name}.png`
            ),
            fullPage: vp.name === "1440x900",
          });
        }
      }

      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
      expect(failedResponses).toEqual([]);
    });
  }
});

test.describe("Touch parity, keyboard navigation, and mobile drawer", () => {
  test("touch parity on /services: deliverables and measurement visible without hover", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();

    await page.goto("/services", { waitUntil: "networkidle" });

    const deliverHeadings = page.getByRole("heading", {
      name: "What We Deliver",
    });
    const measureHeadings = page.getByRole("heading", {
      name: "What We Measure",
    });

    await expect(deliverHeadings).toHaveCount(4);
    await expect(measureHeadings).toHaveCount(4);

    for (let i = 0; i < 4; i++) {
      await expect(deliverHeadings.nth(i)).toBeVisible();
      await expect(measureHeadings.nth(i)).toBeVisible();
    }

    await expect(
      page.getByText(/Execution Preview —/i).first()
    ).toBeVisible();

    const approvalsHeading = page.getByRole("heading", {
      name: /Clear approval gates before anything goes live/i,
    });
    await approvalsHeading.scrollIntoViewIfNeeded();
    await expect(approvalsHeading).toBeVisible();
    await expect(approvalsHeading.locator("xpath=ancestor::section[1]")).toHaveCSS(
      "opacity",
      "1"
    );

    await context.close();
  });

  test("skip link moves focus to #main-content on first Tab + Enter", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "networkidle" });

    await page.keyboard.press("Tab");
    const skipLink = page.locator("a.skip-link").first();
    await expect(skipLink).toBeFocused();

    await page.keyboard.press("Enter");
    const activeId = await page.evaluate(() => document.activeElement?.id);
    expect(activeId).toBe("main-content");
  });

  test("mobile drawer opens, shows 5 nav links, closes on Escape and restores focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });

    const toggleButton = page
      .locator('button[aria-controls="mobile-nav-drawer"]')
      .first();
    await expect(toggleButton).toBeVisible();
    await toggleButton.click();

    await expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    const drawer = page.locator("#mobile-nav-drawer");
    await expect(drawer).toBeVisible();

    const drawerLinks = drawer.locator("nav a");
    await expect(drawerLinks).toHaveCount(5);

    const hrefs = await drawerLinks.evaluateAll((els) =>
      els.map((el) => el.getAttribute("href"))
    );
    expect(hrefs).toEqual(["/", "/about", "/services", "/work", "/contact"]);

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    await expect(toggleButton).toBeFocused();
  });
});

test.describe("/work filtering and inline expansion", () => {
  test("keyboard/click filters update aria-live announcement and inline expansion works without 6th route", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/work", { waitUntil: "networkidle" });

    const cards = page.locator("main article");
    await expect(cards).toHaveCount(4);

    const liveRegion = page.locator('[aria-live="polite"]').first();
    await expect(liveRegion).toContainText("Showing 4 campaigns");

    const admissionsBtn = page.getByRole("button", {
      name: "Admissions Awareness",
    });
    await admissionsBtn.focus();
    await page.keyboard.press("Enter");

    await expect(admissionsBtn).toHaveAttribute("aria-pressed", "true");
    await expect(cards).toHaveCount(1);
    await expect(liveRegion).toContainText(
      "Showing 1 Admissions Awareness campaign."
    );

    const allBtn = page.getByRole("button", { name: "All", exact: true });
    await allBtn.click();
    await expect(cards).toHaveCount(4);

    // Inline expansion on first card
    const firstExpandBtn = cards
      .first()
      .getByRole("button", { name: /View Campaign Details/i });
    await expect(firstExpandBtn).toHaveAttribute("aria-expanded", "false");
    await firstExpandBtn.click();

    const expandedBtn = cards
      .first()
      .getByRole("button", { name: /Hide Campaign Details/i });
    await expect(expandedBtn).toHaveAttribute("aria-expanded", "true");

    const controlsId = await expandedBtn.getAttribute("aria-controls");
    expect(controlsId).toBeTruthy();

    const expandedPanel = page.locator(`#${controlsId}`);
    await expect(expandedPanel).toBeVisible();
    await expect(
      expandedPanel.getByRole("heading", { name: "Our Role" })
    ).toBeVisible();
    await expect(
      expandedPanel.getByRole("heading", { name: "Execution Summary" })
    ).toBeVisible();
    await expect(
      expandedPanel.getByRole("heading", {
        name: /Verified Reporting & Metric Definitions/i,
      })
    ).toBeVisible();

    // Must remain on /work (no 6th route navigation)
    expect(new URL(page.url()).pathname).toBe("/work");
  });
});

test.describe("Reduced motion", () => {
  test("prefers-reduced-motion: reduce renders hero H1 and CTAs immediately visible", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();

    await page.goto("/", { waitUntil: "domcontentloaded" });

    const h1 = page.locator("h1").first();
    await expect(h1).toBeVisible();
    const h1Opacity = await h1.evaluate(
      (el) => window.getComputedStyle(el).opacity
    );
    expect(h1Opacity).toBe("1");

    const heroSection = page.locator("main section").first();
    const exploreCta = heroSection.getByRole("link", {
      name: /Explore Our Work/i,
    });
    const discussCta = heroSection.getByRole("link", {
      name: /Discuss a Campaign/i,
    });

    await expect(exploreCta).toBeVisible();
    await expect(discussCta).toBeVisible();

    expect(
      await exploreCta.evaluate((el) => window.getComputedStyle(el).opacity)
    ).toBe("1");
    expect(
      await discussCta.evaluate((el) => window.getComputedStyle(el).opacity)
    ).toBe("1");

    await context.close();
  });
});

test.describe("/contact validation, mock delivery, simulated error, and honeypot", () => {
  async function fillValidForm(page: Page) {
    await page.locator('[name="name"]').fill("Ananya Krishnan");
    await page.locator('[name="college"]').fill("Bharathiyar Institute of Technology");
    await page.locator('[name="workEmail"]').fill("admissions@bit.edu.example");
    await page.locator('[name="campaignGoal"]').selectOption("admissions");
    await page.locator('[name="phone"]').fill("+91 98400 12345");
    await page.locator('[name="timeline"]').fill("May–July 2026");
    await page.locator('[name="budgetRange"]').fill("₹2L–₹4L");
    await page
      .locator('[name="message"]')
      .fill(
        "Planning an engineering admissions awareness campaign across Tamil Nadu for our upcoming intake."
      );
    await page.locator('[name="consent"]').check();
  }

  test("invalid/empty submit blocks request and moves focus to first invalid field", async ({
    page,
  }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });

    let apiCalled = false;
    await page.route("**/api/inquiry", async (route) => {
      apiCalled = true;
      await route.continue();
    });

    await page
      .getByRole("button", { name: /Submit Campaign Inquiry/i })
      .click();

    expect(apiCalled).toBe(false);
    await expect(page.locator('[name="name"]')).toBeFocused();
    await expect(page.locator('[name="name"]')).toHaveAttribute(
      "aria-invalid",
      "true"
    );
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)').first()
    ).toBeVisible();
  });

  test("valid submit in LOCAL_TEST_MODE transitions to success status and focuses status region", async ({
    page,
  }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });
    await fillValidForm(page);

    const responsePromise = page.waitForResponse(
      (res) => res.url().includes("/api/inquiry") && res.request().method() === "POST"
    );

    await page
      .getByRole("button", { name: /Submit Campaign Inquiry/i })
      .click();

    const response = await responsePromise;
    expect(response.status()).toBe(200);
    const json = (await response.json()) as { ok?: boolean };
    expect(json.ok).toBe(true);

    const statusBanner = page.locator('[role="status"]');
    await expect(statusBanner).toBeVisible();
    await expect(statusBanner).toBeFocused();
  });

  test("simulated provider error preserves all entered field values and focuses alert without stack trace", async ({
    page,
  }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });
    await fillValidForm(page);

    await page.route("**/api/inquiry", async (route) => {
      const headers = {
        ...route.request().headers(),
        "x-test-simulate-error": "true",
      };
      await route.continue({ headers });
    });

    const responsePromise = page.waitForResponse(
      (res) => res.url().includes("/api/inquiry") && res.request().method() === "POST"
    );

    await page
      .getByRole("button", { name: /Submit Campaign Inquiry/i })
      .click();

    const response = await responsePromise;
    expect(response.status()).toBe(500);

    const alertBanner = page
      .locator('[role="alert"]:not(#__next-route-announcer__)')
      .first();
    await expect(alertBanner).toBeVisible();
    await expect(alertBanner).toBeFocused();

    const alertText = await alertBanner.innerText();
    expect(alertText).not.toMatch(/TypeError|ReferenceError|at\s+\w+\s+\(/i);

    // All entered inputs must be preserved
    await expect(page.locator('[name="name"]')).toHaveValue("Ananya Krishnan");
    await expect(page.locator('[name="college"]')).toHaveValue(
      "Bharathiyar Institute of Technology"
    );
    await expect(page.locator('[name="workEmail"]')).toHaveValue(
      "admissions@bit.edu.example"
    );
    await expect(page.locator('[name="phone"]')).toHaveValue("+91 98400 12345");
    await expect(page.locator('[name="timeline"]')).toHaveValue(
      "May–July 2026"
    );
    await expect(page.locator('[name="budgetRange"]')).toHaveValue("₹2L–₹4L");
    await expect(page.locator('[name="message"]')).toHaveValue(
      "Planning an engineering admissions awareness campaign across Tamil Nadu for our upcoming intake."
    );
    await expect(page.locator('[name="consent"]')).toBeChecked();
  });

  test("filled honeypot field rejects spam without delivery", async ({
    page,
  }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });
    await fillValidForm(page);

    // Populate offscreen honeypot input as a spam bot would
    await page.locator('[name="website"]').fill("https://spam.example", {
      force: true,
    });

    const responsePromise = page.waitForResponse(
      (res) => res.url().includes("/api/inquiry") && res.request().method() === "POST"
    );

    await page
      .getByRole("button", { name: /Submit Campaign Inquiry/i })
      .click();

    const response = await responsePromise;
    expect(response.status()).toBe(400);
    const json = (await response.json()) as { error?: string };
    expect(json.error).toContain("Unable to process inquiry submission");

    const alertBanner = page
      .locator('[role="alert"]:not(#__next-route-announcer__)')
      .first();
    await expect(alertBanner).toBeVisible();
    await expect(alertBanner).toBeFocused();
  });
});

test.describe("WCAG 2.1 A/AA accessibility audit (@axe-core/playwright)", () => {
  for (const route of ROUTES) {
    test(`0 axe violations on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(route, { waitUntil: "networkidle" });

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      expect(
        results.violations,
        `Axe violations on ${route}: ${JSON.stringify(
          results.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.length,
          })),
          null,
          2
        )}`
      ).toEqual([]);
    });
  }
});

test.describe("Creator privacy & secrets hygiene sweep", () => {
  test("zero @handle patterns, creator social URLs, roster strings, or server secrets in DOM/scripts", async ({
    page,
  }) => {
    const handleRegex = /(^|[\s([{"'])@[a-zA-Z0-9_.]{2,}/;
    const socialRegex =
      /instagram\.com\/|youtube\.com\/(@|c\/|user\/)|tiktok\.com\/@|linkedin\.com\/in\//i;
    const creatorPiiRegex =
      /\bcreator\s+(handle|name|email|phone|whatsapp|rate|fee|profile)\b|\btalent\s+(fee|rate|contact)\b/i;
    const secretLeakRegex =
      /RESEND_API_KEY|UPSTASH_REDIS_REST_TOKEN|INQUIRY_TO_EMAIL|re_[a-zA-Z0-9]{16,}/;

    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: "networkidle" });

      const payload = await page.evaluate(() => {
        const text = document.body.innerText;
        const html = document.documentElement.outerHTML;
        return { text, html };
      });

      expect(
        handleRegex.test(payload.text),
        `No @handle in visible text on ${route}`
      ).toBe(false);
      expect(
        socialRegex.test(payload.html),
        `No creator social URL in HTML on ${route}`
      ).toBe(false);
      expect(
        creatorPiiRegex.test(payload.text),
        `No creator PII/rate strings in text on ${route}`
      ).toBe(false);
      expect(
        secretLeakRegex.test(payload.html),
        `No server secrets in HTML/scripts on ${route}`
      ).toBe(false);
    }
  });
});

test.describe("Lab performance telemetry (LCP & CLS via PerformanceObserver)", () => {
  for (const route of ["/", "/work"] as const) {
    test(`LCP <= 2500ms and CLS <= 0.1 on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });

      await page.addInitScript(() => {
        (window as unknown as { __perfMetrics?: { lcp: number; cls: number } }).__perfMetrics = {
          lcp: 0,
          cls: 0,
        };
        try {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const last = entries[entries.length - 1];
            if (last) {
              (window as unknown as { __perfMetrics: { lcp: number; cls: number } }).__perfMetrics.lcp =
                last.startTime;
            }
          }).observe({ type: "largest-contentful-paint", buffered: true });
        } catch {}
        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as Array<PerformanceEntry & { value?: number; hadRecentInput?: boolean }>) {
              if (!entry.hadRecentInput && typeof entry.value === "number") {
                (window as unknown as { __perfMetrics: { lcp: number; cls: number } }).__perfMetrics.cls +=
                  entry.value;
              }
            }
          }).observe({ type: "layout-shift", buffered: true });
        } catch {}
      });

      await page.goto(route, { waitUntil: "networkidle" });
      await page.waitForTimeout(1000);

      const metrics = await page.evaluate(() => {
        return (window as unknown as { __perfMetrics?: { lcp: number; cls: number } }).__perfMetrics ?? {
          lcp: -1,
          cls: -1,
        };
      });

      console.log(`LAB_PERF ${route}: LCP=${metrics.lcp.toFixed(1)}ms CLS=${metrics.cls.toFixed(4)}`);
      expect(metrics.lcp, `LCP recorded on ${route}`).toBeGreaterThan(0);
      expect(metrics.lcp, `LCP <= 2500ms on ${route}`).toBeLessThanOrEqual(2500);
      expect(metrics.cls, `CLS <= 0.1 on ${route}`).toBeLessThanOrEqual(0.1);
    });
  }
});

test.describe("Motion UI enhancements & interactive feedback", () => {
  test("ScrollProgress renders fixed indicator and reacts to scroll on /", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "networkidle" });

    const progress = page.getByTestId("scroll-progress");
    await expect(progress).toHaveCount(1);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.5));
    await page.waitForTimeout(350);

    const transformAfterScroll = await progress.evaluate((el) => getComputedStyle(el).transform);
    expect(transformAfterScroll).not.toBe("matrix(0, 0, 0, 1, 0, 0)");
  });

  test("/services single-DOM PinnedTrack switches from desktop row to mobile column without duplicating headings", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/services", { waitUntil: "networkidle" });

    const row = page.getByTestId("pinned-track-row");
    await expect(row).toHaveCount(1);
    expect(await row.evaluate((el) => getComputedStyle(el).flexDirection)).toBe("row");
    await expect(page.getByRole("heading", { name: "What We Deliver" })).toHaveCount(4);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    expect(await row.evaluate((el) => getComputedStyle(el).flexDirection)).toBe("column");
    await expect(page.getByRole("heading", { name: "What We Deliver" })).toHaveCount(4);
  });

  test("/contact completion progress bar advances cleanly as required fields are completed", async ({
    page,
  }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });

    const counter = page.getByTestId("inquiry-progress");
    await expect(counter).toHaveAttribute("data-completed", "1");

    await page.fill('[name="name"]', "Dr. Priya Raman");
    await page.fill('[name="college"]', "Madras Engineering College");
    await page.fill('[name="workEmail"]', "priya@mec.edu.in");
    await page.fill(
      '[name="message"]',
      "Looking for an admissions creator awareness campaign for B.Tech intake."
    );
    await page.check('[name="consent"]');

    await expect(counter).toHaveAttribute("data-completed", "6");
    await expect(page.getByTestId("inquiry-progress-fill")).toBeVisible();
  });

  test("/about renders ScrollHighlightText cleanly with zero hydration or console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/about", { waitUntil: "networkidle" });
    await expect(
      page.getByText(/accountable partner without publishing private creator directories/i)
    ).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("InteractiveVerticalStage switches headline text and active scope across Brands, Influencer Events, and Colleges Core", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "networkidle" });

    const stage = page.getByTestId("vertical-stage-active");
    await expect(stage).toHaveAttribute("data-active-vertical", "brands");

    const eventsTab = page.getByRole("button", { name: /Influencer & Live Events/i });
    await eventsTab.click();
    await expect(eventsTab).toHaveAttribute("aria-pressed", "true");
    await expect(stage).toHaveAttribute("data-active-vertical", "events");
    await expect(stage).toContainText("Turn store openings, creator summits, and festivals into phygital reach");

    const collegesTab = page.getByRole("button", { name: /Colleges & Higher Ed/i });
    await collegesTab.click();
    await expect(stage).toHaveAttribute("data-active-vertical", "colleges");
    await expect(stage).toContainText("founding core");
  });

  test("Header ThemeToggle switches seamlessly from default dark to light theme", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const toggle = page.getByTestId("theme-toggle").first();
    await expect(toggle).toBeVisible();
    await toggle.click();

    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const homeLightAxe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(homeLightAxe.violations, "0 light theme axe violations on /").toEqual([]);

    await page.goto("/about", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const aboutLightAxe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(aboutLightAxe.violations, "0 light theme axe violations on /about").toEqual([]);

    await page.goto("/services", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const servicesLightAxe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(servicesLightAxe.violations, "0 light theme axe violations on /services").toEqual([]);

    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
