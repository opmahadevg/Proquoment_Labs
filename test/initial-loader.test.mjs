import test, { describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const timingFile = path.resolve(__dirname, "../src/lib/loader-timing.ts");
const prefetchFile = path.resolve(__dirname, "../src/lib/prefetch.ts");
const contextFile = path.resolve(__dirname, "../src/context/LoadingContext.tsx");
const loaderFile = path.resolve(__dirname, "../src/components/InitialLoader.tsx");
const indexHtmlFile = path.resolve(__dirname, "../index.html");
const indexCssFile = path.resolve(__dirname, "../src/index.css");
const appFile = path.resolve(__dirname, "../src/App.tsx");
const homePageFile = path.resolve(__dirname, "../src/pages/HomePage.tsx");
const cobaltToileFile = path.resolve(__dirname, "../src/components/ui/cobalt-toile-landing.tsx");
const smoothScrollFile = path.resolve(__dirname, "../src/components/SmoothScroll.tsx");
const scrollToTopFile = path.resolve(__dirname, "../src/components/ScrollToTop.tsx");

describe("Task 1 - Loader Timing Primitives, Prefetch, & LoadingContext", () => {
  test("timing helpers implement exact 2.0s progress + 620ms exit budget, clamping, easing, and 2-digit counter formatting", async () => {
    const mod = await import("../src/lib/loader-timing.ts");

    assert.equal(mod.INITIAL_LOADER_PROGRESS_MS, 2000);
    assert.equal(mod.INITIAL_LOADER_EXIT_MS, 620);
    assert.equal(mod.INITIAL_LOADER_TOTAL_MS, 2620);
    assert.equal(mod.MAX_PRE_ELAPSED_CLAMP_MS, 2000);

    assert.equal(mod.computeProgressFraction(-50, 2000), 0);
    assert.equal(mod.computeProgressFraction(0, 2000), 0);
    assert.equal(mod.computeProgressFraction(2000, 2000), 1);
    assert.equal(mod.computeProgressFraction(3000, 2000), 1);
    assert.equal(mod.computeProgressFraction(100, 0), 1);

    const q1 = mod.computeProgressFraction(400, 2000);
    const q2 = mod.computeProgressFraction(1000, 2000);
    const q3 = mod.computeProgressFraction(1600, 2000);
    assert.ok(q1 > 0 && q1 < q2 && q2 < q3 && q3 < 1);

    assert.equal(mod.formatLoaderCounter(0), "00");
    assert.equal(mod.formatLoaderCounter(0.074), "07");
    assert.equal(mod.formatLoaderCounter(0.724), "72");
    assert.equal(mod.formatLoaderCounter(0.998), "99");
    assert.equal(mod.formatLoaderCounter(1), "100");
    assert.equal(mod.formatLoaderCounter(1.5), "100");

    const fast = mod.getInitialClockBudget(1000, 1100);
    assert.equal(fast.preElapsedMs, 100);
    assert.equal(fast.progressDurationMs, 1900);
    assert.equal(fast.exitDurationMs, 620);
    assert.equal(fast.totalRemainingMs, 2520);
    assert.equal(fast.preElapsedMs + fast.totalRemainingMs, 2620);

    const fallback = mod.getInitialClockBudget(undefined, 500);
    assert.equal(fallback.preElapsedMs, 0);
    assert.equal(fallback.progressDurationMs, 2000);
    assert.equal(fallback.exitDurationMs, 620);
    assert.equal(fallback.totalRemainingMs, 2620);

    const mid = mod.getInitialClockBudget(0, 1200);
    assert.equal(mid.preElapsedMs, 1200);
    assert.equal(mid.progressDurationMs, 800);
    assert.equal(mid.exitDurationMs, 620);
    assert.equal(mid.totalRemainingMs, 1420);
    assert.equal(mid.preElapsedMs + mid.totalRemainingMs, 2620);

    const boundary = mod.getInitialClockBudget(0, 2000);
    assert.equal(boundary.preElapsedMs, 2000);
    assert.equal(boundary.progressDurationMs, 0);
    assert.equal(boundary.exitDurationMs, 620);
    assert.equal(boundary.totalRemainingMs, 620);
    assert.equal(boundary.preElapsedMs + boundary.totalRemainingMs, 2620);

    const slow = mod.getInitialClockBudget(0, 2500);
    assert.equal(slow.preElapsedMs, 2000);
    assert.equal(slow.progressDurationMs, 0);
    assert.equal(slow.exitDurationMs, 620);
    assert.equal(slow.totalRemainingMs, 620);
  });

  test("prefetch.ts exports prefetchAllRoutes covering /blog and /insights", () => {
    const content = fs.readFileSync(prefetchFile, "utf8");
    assert.match(content, /export\s+function\s+prefetchAllRoutes\b/);
    assert.ok(content.includes('"/blog"'));
    assert.ok(content.includes('"/insights"'));
  });

  test("LoadingContext.tsx exports LoadingProvider, useLoading, and safe defaults", () => {
    assert.ok(fs.existsSync(contextFile), "src/context/LoadingContext.tsx must exist");
    const content = fs.readFileSync(contextFile, "utf8");
    assert.match(content, /export\s+function\s+LoadingProvider\b/);
    assert.match(content, /export\s+function\s+useLoading\b/);
    assert.ok(content.includes("isLoading: false"));
    assert.ok(content.includes("isRevealStarted: true"));
    assert.strictEqual(content.includes("\u2014"), false, "Must not contain em dash");
    assert.strictEqual(content.includes("\u2013"), false, "Must not contain en dash");
  });

  test("loader-timing.ts contains zero em dashes or en dashes", () => {
    assert.ok(fs.existsSync(timingFile), "src/lib/loader-timing.ts must exist");
    const content = fs.readFileSync(timingFile, "utf8");
    assert.strictEqual(content.includes("\u2014"), false, "Must not contain em dash");
    assert.strictEqual(content.includes("\u2013"), false, "Must not contain en dash");
  });
});

describe("Task 2 - Swiss Kinetic Monolith InitialLoader Component", () => {
  test("InitialLoader.tsx exists and exports InitialLoader (named and default)", () => {
    assert.ok(fs.existsSync(loaderFile), "src/components/InitialLoader.tsx must exist");
    const content = fs.readFileSync(loaderFile, "utf8");
    assert.match(content, /export\s+function\s+InitialLoader\b/);
    assert.match(content, /export\s+default\s+InitialLoader\b/);
  });

  test("InitialLoader places /logo.png to the left of Proquoment Labs without boxed skeleton chrome", () => {
    const content = fs.readFileSync(loaderFile, "utf8");
    assert.ok(content.includes('src="/logo.png"'));
    assert.ok(content.includes("Proquoment"));
    assert.ok(content.includes("Labs"));
    assert.ok(content.includes("Est. MMXXVI"));
    assert.ok(content.includes("formatLoaderCounter"));
    assert.ok(content.includes("scaleX("));
    assert.ok(content.includes("translate3d("));
    assert.ok(content.includes("h-[100dvh]"));
    assert.ok(content.includes("prefetchAllRoutes"));
    // Logo img precedes wordmark inside MonolithLockup
    assert.ok(content.indexOf('src="/logo.png"') < content.indexOf('data-testid={isGhost ? undefined : "initial-loader-wordmark"}'));
    assert.strictEqual(content.includes("SkeletonCornerTicks"), false, "Must not use boxed skeleton corner ticks");
    assert.ok(content.includes('role="status"'));
    assert.ok(content.includes('aria-live="polite"'));
  });

  test("InitialLoader drives progress via DOM refs without per-frame setProgress, removes heavy shadows, and keeps data-initial-loading locked during exiting", () => {
    const content = fs.readFileSync(loaderFile, "utf8");
    assert.strictEqual(content.includes("setProgress"), false, "Must not call per-frame React setProgress");
    assert.strictEqual(content.includes("clipPath"), false, "Must use composited translate3d sweep instead of clipPath");
    assert.ok(content.includes("useRef"), "Must drive progress via React refs");
    assert.ok(content.includes("textContent"), "Must update counter textContent directly via ref");
    assert.ok(content.includes("willChange"), "Must pre-promote curtain GPU layer with willChange");
    assert.ok(content.includes("contain"), "Must isolate curtain paint/layout containment");
    assert.strictEqual(
      content.includes("shadow-[0_24px_64px_-12px_rgba(12,18,52,0.28)]"),
      false,
      "Must remove heavy full-screen curtain box-shadow"
    );
    assert.strictEqual(
      content.includes("shadow-[0_8px_22px_-8px_rgba(34,56,196,0.42)]"),
      false,
      "Must remove heavy logo box-shadow on moving sweep layer"
    );
    assert.strictEqual(
      content.includes('phase === "exiting"'),
      false,
      "Scroll-lock useEffect must not unlock early when phase === exiting"
    );
  });

  test("InitialLoader removes pre-paint #initial-splash, locks scroll, handles reduced-motion fade, and avoids em/en dashes", () => {
    const content = fs.readFileSync(loaderFile, "utf8");
    assert.ok(content.includes("pq-monolith-rise"));
    assert.ok(content.includes("pq-monolith-mask-rise"));
    assert.ok(content.includes("animationDelay"));
    assert.ok(content.includes("initial-splash"));
    assert.ok(content.includes("proquoment-splash-style"));
    assert.ok(content.includes('document.body.style.overflow = "hidden"'));
    assert.ok(content.includes("useReducedMotion"));
    assert.ok(content.includes('y: "-100%"'));
    assert.ok(content.includes("pointer-events-none"));
    assert.strictEqual(content.includes("\u2014"), false, "Must not contain em dash");
    assert.strictEqual(content.includes("\u2013"), false, "Must not contain en dash");
  });
});

describe("Task 3 - Pre-Paint Splash & Preload in index.html", () => {
  test("index.html matches Swiss Kinetic Monolith with 2000ms window, composited translate3d sweep, scrollbar-gutter: stable, and zero em/en dashes", () => {
    const html = fs.readFileSync(indexHtmlFile, "utf8");
    assert.ok(html.includes("__PROQUOMENT_LOAD_START__ = performance.now()"));
    assert.ok(html.includes('rel="preload"') && html.includes('href="/logo.png"'));
    assert.ok(html.includes('id="proquoment-splash-style"'));
    assert.ok(html.includes('id="initial-splash"'));
    assert.ok(html.includes("/ 2000"), "Pre-paint splash must use 2000ms progress window");
    assert.strictEqual(html.includes("/ 1380"), false, "Legacy 1380ms window must be removed");
    assert.ok(html.includes("scrollbar-gutter: stable"), "Pre-paint style must reserve scrollbar-gutter: stable");
    assert.ok(html.includes("pq-splash-sweep"));
    assert.ok(html.includes("pq-splash-sweep-inner"));
    assert.ok(html.includes("translate3d("));
    assert.strictEqual(html.includes("clipPath"), false, "Splash must not animate clipPath");
    assert.strictEqual(html.includes("clip-path"), false, "Splash must not animate clip-path");
    assert.match(
      html,
      /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*\.pq-splash-sweep[\s\S]*\.pq-splash-sweep-inner[\s\S]*translate3d\(0%?,\s*0,\s*0\)/,
      "Reduced-motion media rule must override .pq-splash-sweep and .pq-splash-sweep-inner"
    );
    assert.ok(html.includes("pq-monolith-rise"));
    assert.ok(html.includes("pq-monolith-mask-rise"));
    assert.ok(html.includes("Est. MMXXVI"));
    assert.ok(html.includes("Proquoment"));
    assert.ok(html.indexOf('class="pq-splash-logo"') < html.indexOf('class="pq-splash-wordmark"'));
    assert.strictEqual(html.includes("\u2014"), false, "index.html must not contain em dash");
    assert.strictEqual(html.includes("\u2013"), false, "index.html must not contain en dash");
  });
});

describe("Task 4 - App.tsx, HomePage.tsx, CobaltToileLanding, and Scroll Integration", () => {
  test("App.tsx wraps router inside LoadingProvider, mounts InitialLoader, and removes PageFallbackSkeleton", () => {
    const app = fs.readFileSync(appFile, "utf8");
    assert.ok(app.includes("LoadingProvider"));
    assert.ok(app.includes("<LoadingProvider>"));
    assert.ok(app.includes("<InitialLoader />"));
    assert.ok(app.indexOf("<InitialLoader />") < app.indexOf("<WouterRouter"));
    assert.strictEqual(app.includes("PageFallbackSkeleton"), false, "App.tsx must not render PageFallbackSkeleton");
    assert.strictEqual(app.includes("copperplate-skeletons"), false, "App.tsx must not import copperplate-skeletons");
    assert.strictEqual(app.includes("\u2014"), false, "App.tsx must not contain em dash");
    assert.strictEqual(app.includes("\u2013"), false, "App.tsx must not contain en dash");
  });

  test("HomePage.tsx renders CobaltToileLanding with intro={false} and memoized props/callback", () => {
    const home = fs.readFileSync(homePageFile, "utf8");
    const cobaltToile = fs.readFileSync(cobaltToileFile, "utf8");
    assert.ok(home.includes("useLoading"));
    assert.ok(home.includes("intro={false}"));
    assert.ok(home.includes("useCallback"), "HomePage must stabilize onSubscribe with useCallback");
    assert.match(
      cobaltToile,
      /export\s+const\s+CobaltToileLanding\s*=\s*(?:React\.)?memo\b/,
      "CobaltToileLanding must be wrapped in React.memo"
    );
    assert.strictEqual(home.includes("\u2014"), false, "HomePage.tsx must not contain em dash");
    assert.strictEqual(home.includes("\u2013"), false, "HomePage.tsx must not contain en dash");
    assert.strictEqual(cobaltToile.includes("\u2014"), false, "cobalt-toile-landing.tsx must not contain em dash");
    assert.strictEqual(cobaltToile.includes("\u2013"), false, "cobalt-toile-landing.tsx must not contain en dash");
  });

  test("SmoothScroll and ScrollToTop coordinate with initial loading lock and contain zero em/en dashes", () => {
    const smoothScroll = fs.readFileSync(smoothScrollFile, "utf8");
    const scrollToTop = fs.readFileSync(scrollToTopFile, "utf8");
    assert.ok(smoothScroll.includes("data-initial-loading"), "SmoothScroll must guard wheel handling during initial loading");
    assert.ok(scrollToTop.includes("useLoading"), "ScrollToTop must defer hash scrolling until initial loading finishes");
    assert.strictEqual(smoothScroll.includes("\u2014"), false, "SmoothScroll.tsx must not contain em dash");
    assert.strictEqual(smoothScroll.includes("\u2013"), false, "SmoothScroll.tsx must not contain en dash");
    assert.strictEqual(scrollToTop.includes("\u2014"), false, "ScrollToTop.tsx must not contain em dash");
    assert.strictEqual(scrollToTop.includes("\u2013"), false, "ScrollToTop.tsx must not contain en dash");
  });

  test("data-initial-loading scroll lock and scrollbar-gutter are wired across index.html, index.css, InitialLoader, and browser test has zero em/en dashes", () => {
    const html = fs.readFileSync(indexHtmlFile, "utf8");
    const css = fs.readFileSync(indexCssFile, "utf8");
    const loader = fs.readFileSync(loaderFile, "utf8");
    const browserTest = fs.readFileSync(path.resolve(__dirname, "./initial-loader.browser.test.mjs"), "utf8");
    assert.ok(html.includes("data-initial-loading"));
    assert.ok(css.includes('html[data-initial-loading="true"]'));
    assert.ok(css.includes("scrollbar-gutter: stable"));
    assert.ok(css.includes("@keyframes pq-monolith-rise"));
    assert.ok(css.includes("@keyframes pq-monolith-mask-rise"));
    assert.ok(loader.includes("data-initial-loading"));
    assert.strictEqual(css.includes("\u2014"), false, "index.css must not contain em dash");
    assert.strictEqual(css.includes("\u2013"), false, "index.css must not contain en dash");
    assert.strictEqual(browserTest.includes("\u2014"), false, "browser test must not contain em dash");
    assert.strictEqual(browserTest.includes("\u2013"), false, "browser test must not contain en dash");
  });
});
