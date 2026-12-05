import test, { describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const srcHtmlPath = path.join(rootDir, "index.html");
const distHtmlPath = path.join(rootDir, "dist/public/index.html");
const mainTsxPath = path.join(rootDir, "src/main.tsx");

describe("Cookiebot Auto-Blocking & Consent Gating (proquoment-labs)", () => {
  test("source index.html puts Cookiebot first in <head> and exempts app/splash scripts", () => {
    const html = fs.readFileSync(srcHtmlPath, "utf8");
    const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
    assert.ok(headMatch, "index.html must contain <head>");
    const headHtml = headMatch[1];

    const firstScriptMatch = headHtml.match(/<script\b[^>]*>/i);
    assert.ok(firstScriptMatch, "<head> must contain a script tag");
    assert.ok(
      firstScriptMatch[0].includes('id="Cookiebot"') &&
        firstScriptMatch[0].includes('data-cbid="c9769ded-2a60-4868-a73c-9ec3080f390c"') &&
        firstScriptMatch[0].includes('data-blockingmode="auto"'),
      "First <script> in <head> must be Cookiebot with auto blocking"
    );

    const inlineThemeScript = html.match(/<script\b[^>]*>\s*window\.__PROQUOMENT_LOAD_START__/i);
    assert.ok(inlineThemeScript, "Pre-paint theme/clock script must exist");
    assert.ok(
      inlineThemeScript[0].includes('data-cookieconsent="ignore"'),
      "Pre-paint theme/clock script must carry data-cookieconsent=ignore"
    );

    const splashScript = html.match(/<script\b[^>]*>\s*\(function\(\)\s*\{\s*var fill/i);
    assert.ok(splashScript, "Pre-paint splash animation script must exist");
    assert.ok(
      splashScript[0].includes('data-cookieconsent="ignore"'),
      "Pre-paint splash animation script must carry data-cookieconsent=ignore"
    );

    const entryScript = html.match(/<script\b[^>]*src="\/src\/main\.tsx"[^>]*>/i);
    assert.ok(entryScript, "Entry module script /src/main.tsx must exist");
    assert.ok(
      entryScript[0].includes('data-cookieconsent="ignore"'),
      "Entry script /src/main.tsx must carry data-cookieconsent=ignore"
    );
  });

  test("built dist/public/index.html retains data-cookieconsent=ignore on Vite module entry script", () => {
    assert.ok(fs.existsSync(distHtmlPath), "dist/public/index.html must exist after build");
    const distHtml = fs.readFileSync(distHtmlPath, "utf8");
    const moduleEntry = distHtml.match(/<script\s+type="module"[^>]*src="\/assets\/index-[^"]+\.js"[^>]*>/i);
    assert.ok(moduleEntry, "Built HTML must include bundled module entry script");
    assert.ok(
      moduleEntry[0].includes('data-cookieconsent="ignore"'),
      `Built module entry must preserve data-cookieconsent="ignore", got: ${moduleEntry[0]}`
    );
  });

  test("src/main.tsx gates PostHog initialization on Cookiebot statistics consent", () => {
    const mainSrc = fs.readFileSync(mainTsxPath, "utf8");
    assert.strictEqual(
      /^import\s+posthog\s+from\s+["']posthog-js["']/m.test(mainSrc),
      false,
      "posthog-js must be dynamically imported only after consent, not statically at top level"
    );
    assert.ok(mainSrc.includes("Cookiebot"), "main.tsx must read window.Cookiebot consent");
    assert.ok(mainSrc.includes("CookiebotOnConsentReady"), "main.tsx must listen to CookiebotOnConsentReady");
    assert.ok(mainSrc.includes("CookiebotOnAccept"), "main.tsx must listen to CookiebotOnAccept");
    assert.ok(mainSrc.includes("CookiebotOnDecline"), "main.tsx must listen to CookiebotOnDecline");
    assert.strictEqual(mainSrc.includes("\u2014"), false, "main.tsx must not contain em dash");
    assert.strictEqual(mainSrc.includes("\u2013"), false, "main.tsx must not contain en dash");
  });
});
