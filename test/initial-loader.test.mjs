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
const appFile = path.resolve(__dirname, "../src/App.tsx");
const homePageFile = path.resolve(__dirname, "../src/pages/HomePage.tsx");

describe("Task 1 - Loader Timing Primitives, Prefetch, & LoadingContext", () => {
  test("timing helpers implement exact 2.0s budget, clamping, easing, and 2-digit counter formatting", async () => {
    const mod = await import("../src/lib/loader-timing.ts");

    assert.equal(mod.INITIAL_LOADER_TOTAL_MS, 2000);
    assert.equal(mod.INITIAL_LOADER_PROGRESS_MS, 1380);
    assert.equal(mod.INITIAL_LOADER_EXIT_MS, 620);

    assert.equal(mod.computeProgressFraction(-50, 1380), 0);
    assert.equal(mod.computeProgressFraction(0, 1380), 0);
    assert.equal(mod.computeProgressFraction(1380, 1380), 1);
    assert.equal(mod.computeProgressFraction(3000, 1380), 1);
    assert.equal(mod.computeProgressFraction(100, 0), 1);

    const q1 = mod.computeProgressFraction(300, 1380);
    const q2 = mod.computeProgressFraction(690, 1380);
    const q3 = mod.computeProgressFraction(1050, 1380);
    assert.ok(q1 > 0 && q1 < q2 && q2 < q3 && q3 < 1);

    assert.equal(mod.formatLoaderCounter(0), "00");
    assert.equal(mod.formatLoaderCounter(0.074), "07");
    assert.equal(mod.formatLoaderCounter(0.724), "72");
    assert.equal(mod.formatLoaderCounter(1), "100");
    assert.equal(mod.formatLoaderCounter(1.5), "100");

    const fast = mod.getInitialClockBudget(1000, 1100);
    assert.equal(fast.preElapsedMs, 100);
    assert.equal(fast.progressDurationMs, 1280);
    assert.equal(fast.exitDurationMs, 620);
    assert.equal(fast.totalRemainingMs, 1900);
    assert.equal(fast.preElapsedMs + fast.totalRemainingMs, 2000);

    const fallback = mod.getInitialClockBudget(undefined, 500);
    assert.equal(fallback.preElapsedMs, 0);
    assert.equal(fallback.progressDurationMs, 1380);
    assert.equal(fallback.totalRemainingMs, 2000);

    const mid = mod.getInitialClockBudget(0, 1200);
    assert.equal(mid.preElapsedMs, 1200);
    assert.equal(mid.progressDurationMs, 180);
    assert.equal(mid.exitDurationMs, 620);
    assert.equal(mid.totalRemainingMs, 800);
    assert.equal(mid.preElapsedMs + mid.totalRemainingMs, 2000);

    const slow = mod.getInitialClockBudget(0, 1800);
    assert.equal(slow.preElapsedMs, 1380);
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
    assert.ok(content.includes("clipPath"));
    assert.ok(content.includes("scaleX("));
    assert.ok(content.includes("h-[100dvh]"));
    assert.ok(content.includes("prefetchAllRoutes"));
    // Logo img precedes wordmark inside MonolithLockup
    assert.ok(content.indexOf('src="/logo.png"') < content.indexOf('data-testid={isGhost ? undefined : "initial-loader-wordmark"}'));
    assert.strictEqual(content.includes("SkeletonCornerTicks"), false, "Must not use boxed skeleton corner ticks");
    assert.ok(content.includes('role="status"'));
    assert.ok(content.includes('aria-live="polite"'));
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
  test("index.html matches Swiss Kinetic Monolith with logo on left and zero em/en dashes", () => {
    const html = fs.readFileSync(indexHtmlFile, "utf8");
    assert.ok(html.includes("__PROQUOMENT_LOAD_START__ = performance.now()"));
    assert.ok(html.includes('rel="preload"') && html.includes('href="/logo.png"'));
    assert.ok(html.includes('id="proquoment-splash-style"'));
    assert.ok(html.includes('id="initial-splash"'));
    assert.ok(html.includes("pq-splash-sweep"));
    assert.ok(html.includes("pq-monolith-rise"));
    assert.ok(html.includes("pq-monolith-mask-rise"));
    assert.ok(html.includes("Est. MMXXVI"));
    assert.ok(html.includes("Proquoment"));
    assert.ok(html.indexOf('class="pq-splash-logo"') < html.indexOf('class="pq-splash-wordmark"'));
    assert.strictEqual(html.includes("\u2014"), false, "index.html must not contain em dash");
    assert.strictEqual(html.includes("\u2013"), false, "index.html must not contain en dash");
  });
});

describe("Task 4 - App.tsx and HomePage.tsx Integration (Zero Skeleton Loading)", () => {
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

  test("HomePage.tsx renders CobaltToileLanding with intro={false} so Hero reveals cleanly beneath rising curtain", () => {
    const home = fs.readFileSync(homePageFile, "utf8");
    assert.ok(home.includes("useLoading"));
    assert.ok(home.includes("intro={false}"));
    assert.strictEqual(home.includes("\u2014"), false, "HomePage.tsx must not contain em dash");
    assert.strictEqual(home.includes("\u2013"), false, "HomePage.tsx must not contain en dash");
  });

  test("data-initial-loading scroll lock is wired across index.html, index.css, InitialLoader, and browser test has zero em/en dashes", () => {
    const html = fs.readFileSync(indexHtmlFile, "utf8");
    const css = fs.readFileSync(path.resolve(__dirname, "../src/index.css"), "utf8");
    const loader = fs.readFileSync(loaderFile, "utf8");
    const browserTest = fs.readFileSync(path.resolve(__dirname, "./initial-loader.browser.test.mjs"), "utf8");
    assert.ok(html.includes("data-initial-loading"));
    assert.ok(css.includes('html[data-initial-loading="true"]'));
    assert.ok(css.includes("@keyframes pq-monolith-rise"));
    assert.ok(css.includes("@keyframes pq-monolith-mask-rise"));
    assert.ok(loader.includes("data-initial-loading"));
    assert.strictEqual(css.includes("\u2014"), false, "index.css must not contain em dash");
    assert.strictEqual(css.includes("\u2013"), false, "index.css must not contain en dash");
    assert.strictEqual(browserTest.includes("\u2014"), false, "browser test must not contain em dash");
    assert.strictEqual(browserTest.includes("\u2013"), false, "browser test must not contain en dash");
  });
});
