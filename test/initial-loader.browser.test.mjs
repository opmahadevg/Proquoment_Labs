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

describe("Swiss Kinetic Monolith 2.0s Loading Screen & Smooth Curtain Reveal - Browser E2E", () => {
  let server;
  let browser;
  const PORT = 5219;
  const BASE_URL = `http://127.0.0.1:${PORT}`;

  before(async () => {
    assert.ok(fs.existsSync(path.join(distDir, "index.html")), "dist/public must be built before running browser E2E");
    server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      if (urlPath === "/_vercel/insights/script.js") {
        res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
        res.end("");
        return;
      }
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

  test("Light theme: completes 00..100 at >=2.0s, lifts upward smoothly with zero reflow/CLS/DOM churn, and leaves page scrollable & interactive", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    const consoleErrors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const locUrl = msg.location()?.url || "";
        if (!locUrl || locUrl.startsWith(BASE_URL)) {
          consoleErrors.push(msg.text());
        }
      }
    });

    await page.addInitScript(() => {
      let seenMount = false;
      let postDismissFrames = 0;
      let observerAttached = false;
      let firstLoaderEl = null;
      let firstPctEl = null;
      let firstWordmarkEl = null;
      let firstFillEl = null;

      window.__SEEN_SKELETON__ = false;
      window.__MIN_EXIT_Y__ = 0;
      window.__CLS__ = 0;
      window.__LOADER_ELEMENT_CHURN__ = 0;
      window.__IDENTITY_CHANGED__ = false;
      window.__SEEN_INTERMEDIATE_COUNTER__ = false;
      window.__LOCK_DROPPED_DURING_EXIT__ = false;
      window.__CLIENT_WIDTHS__ = [];
      window.__DISTINCT_FILL_TRANSFORMS__ = new Set();
      window.__DISTINCT_EXIT_Y__ = new Set();
      window.__BAD_BOX_SHADOWS__ = [];
      window.__BAD_CLIP_PATHS__ = [];

      try {
        const clsObs = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              window.__CLS__ += entry.value;
            }
          }
        });
        clsObs.observe({ type: "layout-shift", buffered: true });
      } catch {
        // PerformanceObserver layout-shift fallback
      }

      const poll = () => {
        if (document.querySelector(".ctl-skeleton")) {
          window.__SEEN_SKELETON__ = true;
        }
        window.__CLIENT_WIDTHS__.push(document.documentElement.clientWidth);

        const el = document.querySelector('[data-testid="initial-loader"]');
        const start = typeof window.__PROQUOMENT_LOAD_START__ === "number" ? window.__PROQUOMENT_LOAD_START__ : 0;

        if (el) {
          seenMount = true;
          const pctEl = document.querySelector('[data-testid="initial-loader-percent"]');
          const wordmarkEl = document.querySelector('[data-testid="initial-loader-wordmark"]');
          const logoEl = document.querySelector('[data-testid="initial-loader-logo"]');
          const fillEl = el.querySelector(".origin-left");

          if (!firstLoaderEl) firstLoaderEl = el;
          if (!firstPctEl && pctEl) firstPctEl = pctEl;
          if (!firstWordmarkEl && wordmarkEl) firstWordmarkEl = wordmarkEl;
          if (!firstFillEl && fillEl) firstFillEl = fillEl;

          if (
            (firstLoaderEl && el !== firstLoaderEl) ||
            (firstPctEl && pctEl !== firstPctEl) ||
            (firstWordmarkEl && wordmarkEl !== firstWordmarkEl) ||
            (firstFillEl && fillEl !== firstFillEl)
          ) {
            window.__IDENTITY_CHANGED__ = true;
          }

          if (!observerAttached) {
            observerAttached = true;
            const domObs = new MutationObserver((mutations) => {
              for (const m of mutations) {
                if (m.type === "childList") {
                  for (const node of m.addedNodes) {
                    if (node.nodeType === 1) window.__LOADER_ELEMENT_CHURN__ += 1;
                  }
                  for (const node of m.removedNodes) {
                    if (node.nodeType === 1) window.__LOADER_ELEMENT_CHURN__ += 1;
                  }
                }
              }
            });
            domObs.observe(el, { childList: true, subtree: true });
          }

          const pctText = pctEl ? (pctEl.textContent || "").trim() : "";
          if (/^\d+$/.test(pctText)) {
            const pctNum = Number(pctText);
            if (pctNum < 100) {
              window.__SEEN_INTERMEDIATE_COUNTER__ = true;
            }
            if (pctText === "100" && window.__COUNTER_100_MS__ === undefined) {
              window.__COUNTER_100_MS__ = performance.now() - start;
            }
          }

          if (fillEl) {
            const tf = getComputedStyle(fillEl).transform;
            if (tf && tf !== "none") {
              window.__DISTINCT_FILL_TRANSFORMS__.add(tf);
            }
          }

          const curtainShadow = getComputedStyle(el).boxShadow;
          if (curtainShadow && curtainShadow !== "none") {
            window.__BAD_BOX_SHADOWS__.push(`curtain:${curtainShadow}`);
          }
          if (logoEl) {
            const logoShadow = getComputedStyle(logoEl).boxShadow;
            if (logoShadow && logoShadow !== "none") {
              window.__BAD_BOX_SHADOWS__.push(`logo:${logoShadow}`);
            }
          }

          let cur = wordmarkEl;
          while (cur && cur !== el) {
            const cp = getComputedStyle(cur).clipPath;
            if (cp && cp !== "none") {
              window.__BAD_CLIP_PATHS__.push(cp);
            }
            cur = cur.parentElement;
          }

          const phase = el.getAttribute("data-phase");
          if (phase === "exiting") {
            const nowRel = performance.now() - start;
            if (window.__LOADER_EXIT_START_MS__ === undefined) {
              window.__LOADER_EXIT_START_MS__ = nowRel;
              window.__COUNTER_AT_EXIT__ = pctText;
            }
            if (
              !document.documentElement.hasAttribute("data-initial-loading") ||
              getComputedStyle(document.body).overflow !== "hidden"
            ) {
              window.__LOCK_DROPPED_DURING_EXIT__ = true;
            }
            const curY = el.getBoundingClientRect().y;
            const roundedY = Math.round(curY);
            window.__DISTINCT_EXIT_Y__.add(roundedY);
            if (curY < -0.5 && window.__FIRST_CURTAIN_LIFT_MS__ === undefined) {
              window.__FIRST_CURTAIN_LIFT_MS__ = nowRel;
            }
            if (roundedY < window.__MIN_EXIT_Y__) {
              window.__MIN_EXIT_Y__ = roundedY;
            }
          }
          requestAnimationFrame(poll);
        } else if (seenMount) {
          if (window.__LOADER_DETACH_MS__ === undefined) {
            window.__LOADER_DETACH_MS__ = performance.now() - start;
          }
          postDismissFrames += 1;
          if (postDismissFrames < 8) {
            requestAnimationFrame(poll);
          }
        } else {
          requestAnimationFrame(poll);
        }
      };
      requestAnimationFrame(poll);
    });

    const navStart = Date.now();
    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });

    const loader = page.locator('[data-testid="initial-loader"]');
    await loader.waitFor({ state: "visible", timeout: 3000 });

    const layoutMetrics = await page.evaluate(() => {
      const logo = document.querySelector('[data-testid="initial-loader-logo"]');
      const wordmark = document.querySelector('[data-testid="initial-loader-wordmark"]');
      const loaderEl = document.querySelector('[data-testid="initial-loader"]');
      if (!logo || !wordmark || !loaderEl) return null;
      const lRect = logo.getBoundingClientRect();
      const wRect = wordmark.getBoundingClientRect();
      const loaderRect = loaderEl.getBoundingClientRect();
      return {
        logoComplete: logo.complete && logo.naturalWidth > 0,
        bgColor: getComputedStyle(loaderEl).backgroundColor,
        text: loaderEl.innerText,
        logoLeftOfWordmark: lRect.right <= wRect.left + 2,
        sameHorizontalRow: Math.abs((lRect.top + lRect.height / 2) - (wRect.top + wRect.height / 2)) < 24,
        hasRiseClasses: Boolean(loaderEl.querySelector(".pq-monolith-rise")) && Boolean(loaderEl.querySelector(".pq-monolith-mask-rise")),
        phase: loaderEl.getAttribute("data-phase"),
        overflow: getComputedStyle(document.body).overflow,
        loaderWidthCoversViewport: loaderRect.width >= window.innerWidth - 1,
      };
    });

    assert.ok(layoutMetrics, "Loader geometry must be measurable");
    assert.equal(layoutMetrics.logoComplete, true, "Logo /logo.png must decode with naturalWidth > 0");
    assert.equal(layoutMetrics.logoLeftOfWordmark, true, "Logo must sit strictly to the LEFT of Proquoment Labs wordmark");
    assert.equal(layoutMetrics.sameHorizontalRow, true, "Logo and wordmark must sit on the same horizontal row");
    assert.equal(layoutMetrics.hasRiseClasses, true, "Upward slide-in rise classes must be present on entrance");
    assert.equal(layoutMetrics.loaderWidthCoversViewport, true, "Loader curtain must span full viewport width");
    assert.equal(layoutMetrics.bgColor, "rgb(247, 244, 236)", `Expected light parchment #f7f4ec, got ${layoutMetrics.bgColor}`);
    assert.ok(layoutMetrics.text.includes("Proquoment"));
    assert.ok(layoutMetrics.text.includes("Labs"));
    assert.ok(layoutMetrics.text.includes("Est. MMXXVI") || layoutMetrics.text.includes("EST. MMXXVI"));
    if (layoutMetrics.phase === "loading") {
      assert.equal(layoutMetrics.overflow, "hidden");
    }

    await loader.waitFor({ state: "detached", timeout: 5000 });
    await page.waitForTimeout(160);
    const totalMs = Date.now() - navStart;

    const timing = await page.evaluate(() => {
      const widths = window.__CLIENT_WIDTHS__ || [];
      const minW = widths.length ? Math.min(...widths) : 0;
      const maxW = widths.length ? Math.max(...widths) : 0;
      return {
        seenSkeleton: window.__SEEN_SKELETON__,
        minExitY: window.__MIN_EXIT_Y__,
        exitStartMs: window.__LOADER_EXIT_START_MS__ ?? null,
        firstLiftMs: window.__FIRST_CURTAIN_LIFT_MS__ ?? null,
        counter100Ms: window.__COUNTER_100_MS__ ?? null,
        counterAtExit: window.__COUNTER_AT_EXIT__ ?? null,
        seenIntermediateCounter: window.__SEEN_INTERMEDIATE_COUNTER__,
        lockDroppedDuringExit: window.__LOCK_DROPPED_DURING_EXIT__,
        cls: window.__CLS__,
        clientWidthDelta: maxW - minW,
        identityChanged: window.__IDENTITY_CHANGED__,
        elementChurn: window.__LOADER_ELEMENT_CHURN__,
        distinctFillTransforms: window.__DISTINCT_FILL_TRANSFORMS__ ? window.__DISTINCT_FILL_TRANSFORMS__.size : 0,
        distinctExitY: window.__DISTINCT_EXIT_Y__ ? window.__DISTINCT_EXIT_Y__.size : 0,
        badBoxShadows: window.__BAD_BOX_SHADOWS__ || [],
        badClipPaths: window.__BAD_CLIP_PATHS__ || [],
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
      };
    });

    assert.equal(timing.seenSkeleton, false, "No skeleton loading element (.ctl-skeleton) may appear on initial load");
    assert.equal(timing.seenIntermediateCounter, true, "Counter must progress through intermediate digits before reaching 100");
    assert.equal(timing.counterAtExit, "100", `Counter must be 100 when exit begins, got ${timing.counterAtExit}`);
    assert.ok(
      timing.counter100Ms !== null && timing.counter100Ms >= 2000 && timing.counter100Ms <= 2450,
      `Counter must reach 100 at >=2000ms, observed ${timing.counter100Ms}ms`
    );
    assert.ok(
      timing.exitStartMs !== null && timing.exitStartMs >= 2000 && timing.exitStartMs <= 2500,
      `Expected exit start at >=2000ms, observed ${timing.exitStartMs}ms`
    );
    assert.ok(
      timing.firstLiftMs !== null && timing.firstLiftMs >= 2000,
      `Upward curtain lift must start only after >=2000ms, observed ${timing.firstLiftMs}ms`
    );
    assert.ok(timing.minExitY < -300, `Expected pronounced upward curtain exit (y < -300), observed minExitY=${timing.minExitY}`);
    assert.ok(
      timing.detachMs !== null && timing.detachMs >= 2550 && timing.detachMs <= 3500,
      `Expected ~2620ms total lifecycle (2000ms + 620ms), observed browser=${timing.detachMs}ms (wall=${totalMs}ms)`
    );

    // Zero layout shift / zero scroll-lock release reflow
    assert.equal(timing.lockDroppedDuringExit, false, "data-initial-loading and overflow:hidden must remain intact throughout exiting");
    assert.equal(timing.clientWidthDelta, 0, `documentElement.clientWidth must not jump during load/exit/dismiss (delta=${timing.clientWidthDelta})`);
    assert.ok(timing.cls < 0.001, `Expected zero CLS during load and upward lift, observed CLS=${timing.cls}`);

    // Composited transforms & zero per-frame DOM churn
    assert.equal(timing.identityChanged, false, "Loader DOM elements must update in place without node replacement");
    assert.equal(timing.elementChurn, 0, `Expected zero element-node churn inside loader, observed ${timing.elementChurn}`);
    assert.ok(timing.distinctFillTransforms >= 5, `Expected smooth scaleX progress updates across frames, got ${timing.distinctFillTransforms}`);
    assert.ok(timing.distinctExitY >= 3, `Expected smooth upward curtain translation frames, got ${timing.distinctExitY}`);
    assert.deepEqual(timing.badBoxShadows, [], `Expected no heavy curtain/logo box-shadow, found ${timing.badBoxShadows.join(", ")}`);
    assert.deepEqual(timing.badClipPaths, [], `Expected composited translate3d sweep instead of clip-path, found ${timing.badClipPaths.join(", ")}`);

    // Clean handoff & post-dismiss scrollability + interactivity
    assert.notEqual(timing.restoredOverflow, "hidden");
    assert.equal(timing.hasDataAttr, false);
    assert.equal(timing.splashCount, 0);
    assert.equal(timing.heroVisible, true);

    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
    const scrollAfterWheel = await page.evaluate(() => window.scrollY);
    assert.ok(scrollAfterWheel > 0, `Main page must be immediately scrollable after dismiss, observed scrollY=${scrollAfterWheel}`);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('nav[aria-label="Main Navigation"] a[href="/services"]').click();
    await page.waitForURL("**/services");
    assert.equal(errors.length, 0, `Page errors: ${errors.join("; ")}`);
    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join("; ")}`);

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

    await loader.waitFor({ state: "detached", timeout: 5000 });
    await page.close();
  });

  test("Zero skeleton loading on internal route selection, non-skippable 2.62s intro, re-runs on reload", async () => {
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

    await loader.waitFor({ state: "detached", timeout: 5000 });

    for (const href of ["/services", "/about", "/blog", "/contact"]) {
      await page.locator(`nav[aria-label="Main Navigation"] a[href="${href}"]`).click();
      await page.waitForURL(`**${href}`);
      await page.waitForTimeout(250);
      assert.equal(await loader.count(), 0, `Internal navigation to ${href} must not re-mount InitialLoader`);
      assert.equal(await page.locator(".ctl-skeleton").count(), 0, `No skeleton visible on ${href}`);
    }

    const sawSkeletonAnyTime = await page.evaluate(() => window.__SEEN_SKELETON_NAV__);
    assert.equal(sawSkeletonAnyTime, false, "No .ctl-skeleton may flash during route selection");

    // Full reload re-runs loader cleanly without skeletons
    await page.reload({ waitUntil: "domcontentloaded" });
    await loader.waitFor({ state: "visible", timeout: 3000 });
    await loader.waitFor({ state: "detached", timeout: 5000 });
    assert.equal(errors.length, 0, `Page errors: ${errors.join("; ")}`);

    await page.close();
  });

  test("Reduced motion keeps 2.0s progress + 620ms opacity fade instead of vertical curtain shift", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const samples = [];
      let seenMount = false;
      window.__LOADER_SAMPLES__ = samples;
      const probe = () => {
        const el = document.querySelector('[data-testid="initial-loader"]');
        const start = typeof window.__PROQUOMENT_LOAD_START__ === "number" ? window.__PROQUOMENT_LOAD_START__ : 0;
        if (el) {
          seenMount = true;
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          const phase = el.getAttribute("data-phase");
          if (phase === "exiting" && window.__RM_EXIT_START_MS__ === undefined) {
            window.__RM_EXIT_START_MS__ = performance.now() - start;
          }
          samples.push({
            t: performance.now(),
            phase,
            y: Math.round(rect.y),
            opacity: Number(style.opacity),
          });
          requestAnimationFrame(probe);
        } else if (seenMount) {
          if (window.__RM_DETACH_MS__ === undefined) {
            window.__RM_DETACH_MS__ = performance.now() - start;
          }
        } else {
          requestAnimationFrame(probe);
        }
      };
      requestAnimationFrame(probe);
    });

    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    const loader = page.locator('[data-testid="initial-loader"]');
    await loader.waitFor({ state: "visible", timeout: 3000 });

    const reducedAttr = await loader.getAttribute("data-reduced-motion");
    assert.equal(reducedAttr, "true");

    await loader.waitFor({ state: "detached", timeout: 5000 });
    await page.waitForTimeout(60);

    const rmData = await page.evaluate(() => ({
      samples: window.__LOADER_SAMPLES__ || [],
      exitStartMs: window.__RM_EXIT_START_MS__ ?? null,
      detachMs:
        typeof window.__RM_DETACH_MS__ === "number"
          ? window.__RM_DETACH_MS__
          : typeof window.__PROQUOMENT_LOAD_START__ === "number"
            ? performance.now() - window.__PROQUOMENT_LOAD_START__
            : null,
    }));
    assert.ok(rmData.samples.length > 0, "Expected recorded animation frames");
    assert.ok(
      rmData.detachMs !== null && rmData.detachMs >= 2500 && rmData.detachMs <= 4200,
      `Reduced motion must keep ~2620ms lifecycle from load start, observed ${rmData.detachMs}ms`
    );
    assert.ok(rmData.exitStartMs !== null && rmData.exitStartMs >= 2000, `Reduced motion exit must begin at >=2000ms, observed ${rmData.exitStartMs}ms`);
    const nonZeroY = rmData.samples.filter((s) => s.y !== 0);
    assert.equal(nonZeroY.length, 0, `Reduced motion must not translate curtain vertically: ${JSON.stringify(nonZeroY.slice(0, 3))}`);
    const exitSamples = rmData.samples.filter((s) => s.phase === "exiting");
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

    await loader.waitFor({ state: "detached", timeout: 5000 });
    await page.waitForTimeout(550);

    assert.equal(await page.locator(".ctl-skeleton").count(), 0, "No skeleton visible on mobile deep-link");
    const target = page.locator("#product-engineering");
    await assert.doesNotReject(target.waitFor({ state: "visible", timeout: 3000 }));
    const targetInView = await target.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top >= -40 && rect.top < window.innerHeight;
    });
    assert.equal(targetInView, true, "Deep-link #product-engineering must scroll into view after loader dismiss");
    assert.equal(errors.length, 0, `Mobile/hash page errors: ${errors.join("; ")}`);

    await page.close();
  });

  test("Pre-elapsed >= 2000ms on InitialLoader mount still executes full 620ms upward curtain reveal", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));

    let delayedMainBundle = false;
    await page.route("**/assets/*.js", async (route) => {
      if (!delayedMainBundle) {
        delayedMainBundle = true;
        await new Promise((r) => setTimeout(r, 2150));
      }
      await route.continue();
    });

    await page.addInitScript(() => {
      let seenLoader = false;
      window.__PRE_ELAPSED_REPRO__ = {
        minExitY: 0,
        exitStartMs: null,
        detachMs: null,
        distinctExitY: new Set(),
      };
      const poll = () => {
        const start = typeof window.__PROQUOMENT_LOAD_START__ === "number" ? window.__PROQUOMENT_LOAD_START__ : 0;
        const rel = performance.now() - start;
        const el = document.querySelector('[data-testid="initial-loader"]');
        if (el) {
          seenLoader = true;
          const phase = el.getAttribute("data-phase");
          const y = el.getBoundingClientRect().y;
          if (phase === "exiting") {
            if (window.__PRE_ELAPSED_REPRO__.exitStartMs === null) {
              window.__PRE_ELAPSED_REPRO__.exitStartMs = rel;
            }
            window.__PRE_ELAPSED_REPRO__.distinctExitY.add(Math.round(y));
            if (y < window.__PRE_ELAPSED_REPRO__.minExitY) {
              window.__PRE_ELAPSED_REPRO__.minExitY = y;
            }
          }
          requestAnimationFrame(poll);
        } else if (seenLoader && window.__PRE_ELAPSED_REPRO__.detachMs === null) {
          window.__PRE_ELAPSED_REPRO__.detachMs = rel;
        } else if (!seenLoader) {
          requestAnimationFrame(poll);
        }
      };
      requestAnimationFrame(poll);
    });

    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    await page.locator('[data-testid="initial-loader"]').waitFor({ state: "detached", timeout: 8000 });
    await page.waitForTimeout(100);

    const repro = await page.evaluate(() => ({
      minExitY: window.__PRE_ELAPSED_REPRO__.minExitY,
      exitStartMs: window.__PRE_ELAPSED_REPRO__.exitStartMs,
      detachMs: window.__PRE_ELAPSED_REPRO__.detachMs,
      distinctExitYCount: window.__PRE_ELAPSED_REPRO__.distinctExitY.size,
    }));

    assert.ok(repro.exitStartMs !== null && repro.exitStartMs >= 2000, `Expected exitStartMs >= 2000, got ${repro.exitStartMs}`);
    assert.ok(
      repro.detachMs !== null && repro.detachMs - repro.exitStartMs >= 450,
      `Expected ~620ms upward curtain exit even when pre-elapsed >= 2000ms, got ${repro.detachMs - repro.exitStartMs}ms`
    );
    assert.ok(repro.minExitY < -300, `Expected upward curtain translation (minExitY < -300), got ${repro.minExitY}`);
    assert.ok(repro.distinctExitYCount >= 3, `Expected multiple upward curtain frames, got ${repro.distinctExitYCount}`);
    assert.equal(errors.length, 0, `Page errors: ${errors.join("; ")}`);

    await page.close();
  });
});
