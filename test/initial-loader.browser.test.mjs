import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, "../dist/public");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

describe("Swiss Kinetic Monolith 2s Loading Screen & Zero-Skeleton Navigation - Browser E2E", () => {
  let server;
  let browser;
  const PORT = 5219;
  const BASE_URL = `http://127.0.0.1:${PORT}`;

  before(async () => {
    assert.ok(fs.existsSync(path.join(distDir, "index.html")), "dist/public must be built before running browser E2E");
    server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      let filePath = path.join(distDir, urlPath === "/" ? "index.html" : urlPath);

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        if (path.extname(urlPath)) {
          res.writeHead(404, { "Content-Type": "text/plain" });
          res.end("Not Found");
          return;
        }
        filePath = path.join(distDir, "index.html");
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || "application/octet-stream";

      try {
        const content = fs.readFileSync(filePath);
        res.writeHead(200, { "Content-Type": contentType });
        res.end(content);
      } catch {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("Internal Server Error");
      }
    });

    await new Promise((resolve) => server.listen(PORT, "127.0.0.1", resolve));
    browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  });

  after(async () => {
    if (browser) await browser.close();
    if (server) await new Promise((resolve) => server.close(resolve));
  });

  test("Light theme: logo sits to left of Proquoment Labs, enforces ~2.0s lifecycle, locks scroll, syncs Hero intro", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.addInitScript(() => {
      let seenMount = false;
      window.__SEEN_SKELETON__ = false;
      window.__MIN_EXIT_Y__ = 0;
      const poll = () => {
        if (document.querySelector(".ctl-skeleton")) {
          window.__SEEN_SKELETON__ = true;
        }
        const el = document.querySelector('[data-testid="initial-loader"]');
        const start = typeof window.__PROQUOMENT_LOAD_START__ === "number" ? window.__PROQUOMENT_LOAD_START__ : 0;
        if (el) {
          seenMount = true;
          if (el.getAttribute("data-phase") === "exiting") {
            if (window.__LOADER_EXIT_START_MS__ === undefined) {
              window.__LOADER_EXIT_START_MS__ = performance.now() - start;
            }
            const curY = Math.round(el.getBoundingClientRect().y);
            if (curY < window.__MIN_EXIT_Y__) {
              window.__MIN_EXIT_Y__ = curY;
            }
          }
          requestAnimationFrame(poll);
        } else if (seenMount && window.__LOADER_DETACH_MS__ === undefined) {
          window.__LOADER_DETACH_MS__ = performance.now() - start;
        } else if (!seenMount) {
          requestAnimationFrame(poll);
        }
      };
      requestAnimationFrame(poll);
    });

    const navStart = Date.now();
    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });

    const loader = page.locator('[data-testid="initial-loader"]');
    await loader.waitFor({ state: "visible", timeout: 3000 });

    // Verify logo image decoded and positioned strictly to the LEFT of wordmark
    const layoutMetrics = await page.evaluate(() => {
      const logo = document.querySelector('[data-testid="initial-loader-logo"]');
      const wordmark = document.querySelector('[data-testid="initial-loader-wordmark"]');
      const loaderEl = document.querySelector('[data-testid="initial-loader"]');
      if (!logo || !wordmark || !loaderEl) return null;
      const lRect = logo.getBoundingClientRect();
      const wRect = wordmark.getBoundingClientRect();
      return {
        logoComplete: logo.complete && logo.naturalWidth > 0,
        bgColor: getComputedStyle(loaderEl).backgroundColor,
        text: loaderEl.innerText,
        logoLeftOfWordmark: lRect.right <= wRect.left + 2,
        sameHorizontalRow: Math.abs((lRect.top + lRect.height / 2) - (wRect.top + wRect.height / 2)) < 24,
        hasRiseClasses: Boolean(loaderEl.querySelector(".pq-monolith-rise")) && Boolean(loaderEl.querySelector(".pq-monolith-mask-rise")),
        phase: loaderEl.getAttribute("data-phase"),
        overflow: getComputedStyle(document.body).overflow,
      };
    });

    assert.ok(layoutMetrics, "Loader geometry must be measurable");
    assert.equal(layoutMetrics.logoComplete, true, "Logo /logo.png must decode with naturalWidth > 0");
    assert.equal(layoutMetrics.logoLeftOfWordmark, true, "Logo must sit strictly to the LEFT of Proquoment Labs wordmark");
    assert.equal(layoutMetrics.sameHorizontalRow, true, "Logo and wordmark must sit on the same horizontal row");
    assert.equal(layoutMetrics.hasRiseClasses, true, "Upward slide-in rise classes must be present on entrance");
    assert.equal(layoutMetrics.bgColor, "rgb(247, 244, 236)", `Expected light parchment #f7f4ec, got ${layoutMetrics.bgColor}`);
    assert.ok(layoutMetrics.text.includes("Proquoment"));
    assert.ok(layoutMetrics.text.includes("Labs"));
    assert.ok(layoutMetrics.text.includes("Est. MMXXVI") || layoutMetrics.text.includes("EST. MMXXVI"));
    if (layoutMetrics.phase === "loading") {
      assert.equal(layoutMetrics.overflow, "hidden");
    }

    await loader.waitFor({ state: "detached", timeout: 4000 });
    const totalMs = Date.now() - navStart;
    const timing = await page.evaluate(() => ({
      seenSkeleton: window.__SEEN_SKELETON__,
      minExitY: window.__MIN_EXIT_Y__,
      exitStartMs: window.__LOADER_EXIT_START_MS__ ?? null,
      detachMs:
        typeof window.__LOADER_DETACH_MS__ === "number"
          ? window.__LOADER_DETACH_MS__
          : typeof window.__PROQUOMENT_LOAD_START__ === "number"
            ? performance.now() - window.__PROQUOMENT_LOAD_START__
            : null,
      restoredOverflow: getComputedStyle(document.body).overflow,
      hasDataAttr: document.documentElement.hasAttribute("data-initial-loading"),
      splashCount: document.querySelectorAll("#initial-splash, #proquoment-splash-style").length,
      heroVisible: document.body.innerText.includes("Become AI-Ready Today."),
    }));

    assert.equal(timing.seenSkeleton, false, "No skeleton loading element (.ctl-skeleton) may appear on initial load");
    assert.ok(timing.minExitY < -150, `Expected pronounced upward curtain exit (y < -150), observed minExitY=${timing.minExitY}`);
    assert.ok(
      timing.exitStartMs !== null && timing.exitStartMs >= 1280 && timing.exitStartMs <= 1680,
      `Expected exit start near 1380ms, observed ${timing.exitStartMs}ms`
    );
    assert.ok(
      timing.detachMs !== null && timing.detachMs >= 1900 && timing.detachMs <= 2650,
      `Expected ~2000ms total lifecycle, observed browser=${timing.detachMs}ms (wall=${totalMs}ms)`
    );
    assert.notEqual(timing.restoredOverflow, "hidden");
    assert.equal(timing.hasDataAttr, false);
    assert.equal(timing.splashCount, 0);
    assert.equal(timing.heroVisible, true);
    assert.equal(errors.length, 0, `Page errors: ${errors.join("; ")}`);

    await page.close();
  });

  test("Dark theme: pre-paint and React loader use nocturnal background surface", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.addInitScript(() => {
      localStorage.setItem("proquoment-theme", "dark");
    });

    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    const loader = page.locator('[data-testid="initial-loader"]');
    await loader.waitFor({ state: "visible", timeout: 3000 });

    const themeAttr = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    assert.equal(themeAttr, "dark");

    const bgColor = await loader.evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.notEqual(bgColor, "rgb(247, 244, 236)", "Dark theme loader must not render cream parchment");

    await loader.waitFor({ state: "detached", timeout: 4000 });
    await page.close();
  });

  test("Zero skeleton loading on internal route selection, non-skippable 2s intro, re-runs on reload", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.addInitScript(() => {
      window.__SEEN_SKELETON_NAV__ = false;
      const obs = new MutationObserver(() => {
        if (document.querySelector(".ctl-skeleton")) {
          window.__SEEN_SKELETON_NAV__ = true;
        }
      });
      obs.observe(document, { childList: true, subtree: true });
    });

    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    const loader = page.locator('[data-testid="initial-loader"]');
    await loader.waitFor({ state: "visible", timeout: 3000 });

    await page.mouse.click(640, 450);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    assert.equal(await loader.isVisible(), true, "Loader must remain non-skippable");

    await loader.waitFor({ state: "detached", timeout: 4000 });

    for (const href of ["/services", "/about", "/blog", "/contact"]) {
      await page.locator(`nav[aria-label="Main Navigation"] a[href="${href}"]`).click();
      await page.waitForURL(`**${href}`);
      await page.waitForTimeout(250);
      assert.equal(await loader.count(), 0, `Internal navigation to ${href} must not re-mount InitialLoader`);
      assert.equal(await page.locator(".ctl-skeleton").count(), 0, `No skeleton visible on ${href}`);
    }

    const sawSkeletonAnyTime = await page.evaluate(() => window.__SEEN_SKELETON_NAV__);
    assert.equal(sawSkeletonAnyTime, false, "No .ctl-skeleton may flash during route selection");

    // Full reload re-runs 2s loader cleanly without skeletons
    await page.reload({ waitUntil: "domcontentloaded" });
    await loader.waitFor({ state: "visible", timeout: 3000 });
    await loader.waitFor({ state: "detached", timeout: 4000 });
    assert.equal(errors.length, 0, `Page errors: ${errors.join("; ")}`);

    await page.close();
  });

  test("Reduced motion keeps 2.0s window with static opacity fade instead of curtain shift", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const samples = [];
      window.__LOADER_SAMPLES__ = samples;
      const probe = () => {
        const el = document.querySelector('[data-testid="initial-loader"]');
        if (el) {
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          samples.push({
            t: performance.now(),
            phase: el.getAttribute("data-phase"),
            y: Math.round(rect.y),
            opacity: Number(style.opacity),
          });
        }
        if (samples.length < 240) {
          requestAnimationFrame(probe);
        }
      };
      requestAnimationFrame(probe);
    });

    const navStart = Date.now();
    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    const loader = page.locator('[data-testid="initial-loader"]');
    await loader.waitFor({ state: "visible", timeout: 3000 });

    const reducedAttr = await loader.getAttribute("data-reduced-motion");
    assert.equal(reducedAttr, "true");

    await loader.waitFor({ state: "detached", timeout: 4000 });
    const totalMs = Date.now() - navStart;
    assert.ok(totalMs >= 1650 && totalMs <= 2900, `Reduced motion must keep ~2000ms total, observed ${totalMs}ms`);

    const samples = await page.evaluate(() => window.__LOADER_SAMPLES__ || []);
    assert.ok(samples.length > 0, "Expected recorded animation frames");
    const nonZeroY = samples.filter((s) => s.y !== 0);
    assert.equal(nonZeroY.length, 0, `Reduced motion must not translate curtain vertically: ${JSON.stringify(nonZeroY.slice(0, 3))}`);
    const exitSamples = samples.filter((s) => s.phase === "exiting");
    assert.ok(exitSamples.some((s) => s.opacity < 0.9), "Reduced motion exit should fade opacity below 0.9");

    await page.close();
  });

  test("Mobile viewport (375x812): logo left on single row, zero overlap, zero overflow, and deep-link scroll works", async () => {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto(`${BASE_URL}/services#product-engineering`, { waitUntil: "domcontentloaded" });
    const loader = page.locator('[data-testid="initial-loader"]');
    await loader.waitFor({ state: "visible", timeout: 3000 });

    const mobileGeometry = await page.evaluate(() => {
      const logo = document.querySelector('[data-testid="initial-loader-logo"]');
      const wordmark = document.querySelector('[data-testid="initial-loader-wordmark"]');
      const meta = document.querySelector('[data-testid="initial-loader-meta"]');
      const pct = document.querySelector('[data-testid="initial-loader-percent"]');
      if (!logo || !wordmark || !meta || !pct) return null;
      const lRect = logo.getBoundingClientRect();
      const wRect = wordmark.getBoundingClientRect();
      const mRect = meta.getBoundingClientRect();
      const pRect = pct.getBoundingClientRect();
      return {
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        logoLeftOfWordmark: lRect.right <= wRect.left + 2,
        singleLineLockup: wRect.height <= 44,
        wordmarkFitsViewport: wRect.right <= window.innerWidth,
        topRowNoOverlap: mRect.right <= pRect.left - 8,
        lockupBelowTopRow: lRect.top > Math.max(mRect.bottom, pRect.bottom),
      };
    });

    assert.ok(mobileGeometry, "Mobile geometry must be measurable");
    assert.equal(mobileGeometry.noHorizontalOverflow, true, "Mobile loader must not overflow horizontally");
    assert.equal(mobileGeometry.logoLeftOfWordmark, true, "Mobile logo must sit left of wordmark");
    assert.equal(mobileGeometry.singleLineLockup, true, "Mobile lockup must stay on one clean line");
    assert.equal(mobileGeometry.wordmarkFitsViewport, true, "Mobile wordmark must fit inside 375px width");
    assert.equal(mobileGeometry.topRowNoOverlap, true, "Mobile top-left label and top-right counter must not overlap");
    assert.equal(mobileGeometry.lockupBelowTopRow, true, "Mobile bottom lockup must sit cleanly below top row");

    await loader.waitFor({ state: "detached", timeout: 4000 });
    await page.waitForTimeout(450);

    assert.equal(await page.locator(".ctl-skeleton").count(), 0, "No skeleton visible on mobile deep-link");
    const target = page.locator("#product-engineering");
    await assert.doesNotReject(target.waitFor({ state: "visible", timeout: 3000 }));
    assert.equal(errors.length, 0, `Mobile/hash page errors: ${errors.join("; ")}`);

    await page.close();
  });
});
