# Proquoment Labs 2s Initial Loading Screen Implementation Plan

**Goal:** Deliver a strict 2.0-second **Swiss Kinetic Monolith** initial loading screen for `proquoment-labs` using `/logo.png` in the Cobalt Toile Copperplate aesthetic on every full page load or browser refresh, removing all page skeleton fallbacks on refreshes and internal route transitions.

**Architecture:** A lightweight `#initial-splash` pre-paint shell in `index.html` paints at `t = 0ms` using active `proquoment-theme` CSS tokens and records `window.__PROQUOMENT_LOAD_START__`. React mounts `<LoadingProvider>` and `<InitialLoader />` over `<WouterRouter>` (`z-[100]`), hands off synchronously via `useLayoutEffect`, advances liquid `clip-path: inset(...)` ink sweep + `00` to `100` counter + `1px` full-width rule over `0-1380ms`, lifts cleanly upward (`y: 0 -> -100%`) over `1380-2000ms` (`620ms`, cubic-bezier `[0.76, 0, 0.24, 1]`, solid opacity + shadowed bottom lip) to reveal `HomePage` (`intro={false}`) beneath, and triggers `prefetchAllRoutes()` for instant zero-skeleton navigation.

**Tech Stack:** React 19, TypeScript, Framer Motion (`framer-motion` 12.23), Tailwind CSS v4 CSS custom properties (`--ctl-paper`, `--ctl-ink`, `--ctl-line`, `--ctl-text`, `--ctl-soft`), Vite, Node test runner + Playwright.

## Completed Implementation Scope

- [x] **Timing, Prefetch & Loading Context**:
  - `src/lib/loader-timing.ts`: `INITIAL_LOADER_TOTAL_MS = 2000`, `INITIAL_LOADER_PROGRESS_MS = 1380`, `INITIAL_LOADER_EXIT_MS = 620`, `computeProgressFraction`, `formatLoaderCounter`, `getInitialClockBudget`.
  - `src/lib/prefetch.ts`: includes `/blog` and `/insights`, exports `prefetchAllRoutes()`.
  - `src/context/LoadingContext.tsx`: `LoadingProvider` and `useLoading`.
- [x] **Swiss Kinetic Monolith Overlay & Pre-Paint**:
  - `src/components/InitialLoader.tsx` & `index.html`: full-viewport `100dvh` asymmetric layout with `/logo.png` placed strictly left of `Proquoment Labs` (`whitespace-nowrap`, responsive `clamp()` sizing), top-left `Proquoment Labs` / `Est. MMXXVI` descriptor, top-right italic `00` to `100` counterweight, upward masked entrance (`@keyframes pq-monolith-rise`, `@keyframes pq-monolith-mask-rise`), `html[data-initial-loading="true"]` scroll lock, upward curtain lift (`y: 0 -> -100%`) with bottom border + ambient shadow, and `prefers-reduced-motion: reduce` opacity fallback.
- [x] **Zero-Skeleton Navigation & Hero Sync**:
  - `src/App.tsx`: wraps `<WouterRouter>` in `<LoadingProvider>` + `<InitialLoader />` and removes `<PageFallbackSkeleton />` from `PageFallback()`.
  - `src/pages/HomePage.tsx`: passes `intro={false}` to `<CobaltToileLanding>` so Hero content stays sharp beneath the rising curtain.
- [x] **Automated Contract & Browser Verification**:
  - `test/initial-loader.test.mjs`, `test/initial-loader.browser.test.mjs`, `test/smooth-transitions.test.mjs`: cover desktop light/dark, mobile `375x812` single-row lockup + `/services#product-engineering` deep-link scroll, upward curtain lift, zero `.ctl-skeleton` flashes, reduced motion, and zero em/en dashes.
