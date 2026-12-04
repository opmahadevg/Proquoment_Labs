import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useLoading } from "@/context/LoadingContext";
import { prefetchAllRoutes } from "@/lib/prefetch";
import {
  INITIAL_LOADER_PROGRESS_MS,
  computeProgressFraction,
  formatLoaderCounter,
  getInitialClockBudget,
} from "@/lib/loader-timing";

declare global {
  interface Window {
    __PROQUOMENT_LOAD_START__?: number;
  }
}

type LoaderPhase = "loading" | "exiting";

const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;

const MonolithLockup = React.memo(function MonolithLockup({
  isGhost = false,
  isReducedMotion = false,
  initialRemPct = "100.000",
  sweepMaskRef,
  sweepInnerRef,
}: {
  isGhost?: boolean;
  isReducedMotion?: boolean;
  initialRemPct?: string;
  sweepMaskRef?: React.Ref<HTMLDivElement>;
  sweepInnerRef?: React.Ref<HTMLDivElement>;
}) {
  const innerTransform = isReducedMotion
    ? "translate3d(0%, 0, 0)"
    : `translate3d(${initialRemPct}%, 0, 0)`;

  const row = (
    <div
      ref={isGhost ? undefined : sweepInnerRef}
      aria-hidden={isGhost ? "true" : undefined}
      style={
        isGhost
          ? undefined
          : { transform: innerTransform, willChange: "transform" }
      }
      className={cn(
        "flex items-center gap-2.5 sm:gap-4 md:gap-5 whitespace-nowrap py-3",
        isGhost && "opacity-[0.18]"
      )}
    >
      <img
        src="/logo.png"
        alt={isGhost ? "" : "Proquoment Logo"}
        width={56}
        height={56}
        decoding="sync"
        fetchPriority={isGhost ? "auto" : "high"}
        data-testid={isGhost ? undefined : "initial-loader-logo"}
        className="w-7 h-7 sm:w-11 sm:h-11 md:w-14 md:h-14 rounded-[8px] sm:rounded-[12px] md:rounded-[14px] object-contain shrink-0"
      />
      <span
        data-testid={isGhost ? undefined : "initial-loader-wordmark"}
        className="font-serif font-normal tracking-[-0.03em] leading-[1.08] text-[clamp(1.5rem,6.2vw,5.25rem)] pr-1.5 text-[var(--ctl-text)]"
      >
        Proquoment{" "}
        <em className="italic font-normal text-[var(--ctl-ink)]">Labs</em>
      </span>
    </div>
  );

  if (isGhost) {
    return row;
  }

  const maskTransform = isReducedMotion
    ? "translate3d(0%, 0, 0)"
    : `translate3d(-${initialRemPct}%, 0, 0)`;

  return (
    <div
      ref={sweepMaskRef}
      style={{ transform: maskTransform, willChange: "transform" }}
      className="absolute inset-0 overflow-hidden"
    >
      {row}
    </div>
  );
});

/**
 * Full-viewport 2.0s Swiss Kinetic Monolith loading curtain.
 * Places /logo.png to the left of Proquoment Labs with asymmetric top-right counter
 * and liquid ink-fill sweep, handed off seamlessly from index.html #initial-splash.
 */
export function InitialLoader() {
  const { isLoading, startReveal, completeInitialLoad } = useLoading();
  const framerReducedMotion = useReducedMotion();

  const [prefersReducedFallback, setPrefersReducedFallback] = React.useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setPrefersReducedFallback(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const isReducedMotion = Boolean(framerReducedMotion ?? prefersReducedFallback);
  const reducedMotionRef = React.useRef<boolean>(isReducedMotion);
  reducedMotionRef.current = isReducedMotion;

  const budget = React.useMemo(() => {
    const loadStart =
      typeof window !== "undefined" ? window.__PROQUOMENT_LOAD_START__ : undefined;
    const now = typeof performance !== "undefined" ? performance.now() : 0;
    return getInitialClockBudget(loadStart, now);
  }, []);

  const initialFraction = React.useMemo(
    () => computeProgressFraction(budget.preElapsedMs, INITIAL_LOADER_PROGRESS_MS),
    [budget.preElapsedMs]
  );
  const initialCounterText = React.useMemo(
    () => formatLoaderCounter(initialFraction),
    [initialFraction]
  );
  const initialRemPct = React.useMemo(
    () => Math.max(0, (1 - initialFraction) * 100).toFixed(3),
    [initialFraction]
  );

  const counterRef = React.useRef<HTMLSpanElement | null>(null);
  const progressFillRef = React.useRef<HTMLDivElement | null>(null);
  const sweepMaskRef = React.useRef<HTMLDivElement | null>(null);
  const sweepInnerRef = React.useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = React.useState<LoaderPhase>("loading");
  const phaseRef = React.useRef<LoaderPhase>("loading");
  const completedRef = React.useRef<boolean>(false);

  // Remove static pre-paint shell once React commits this overlay at z-[100].
  React.useLayoutEffect(() => {
    const splash = document.getElementById("initial-splash");
    if (splash) {
      splash.remove();
    }
  }, []);

  // Preload route chunks quietly during the 2s window so internal nav needs no skeletons.
  React.useEffect(() => {
    prefetchAllRoutes();
  }, []);

  // Clean up pre-paint splash stylesheet once the overlay unmounts.
  React.useEffect(() => {
    if (!isLoading) {
      document.getElementById("proquoment-splash-style")?.remove();
    }
  }, [isLoading]);

  // Lock root and body scroll throughout both loading and exiting; release only when !isLoading.
  React.useEffect(() => {
    if (!isLoading) {
      document.documentElement.removeAttribute("data-initial-loading");
      return undefined;
    }
    const prevOverflow = document.body.style.overflow;
    document.documentElement.setAttribute("data-initial-loading", "true");
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.removeAttribute("data-initial-loading");
      document.body.style.overflow = prevOverflow;
    };
  }, [isLoading]);

  const finalizeLoad = React.useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    completeInitialLoad();
  }, [completeInitialLoad]);

  // Drive monotonic progress fill across 2.0s via DOM refs, then lift single curtain.
  React.useEffect(() => {
    if (!isLoading) return undefined;

    let rafId = 0;
    let exitTimer = 0;
    let exitCompletionTimer = 0;
    let safetyCompleteTimer = 0;
    let exitStarted = false;
    let lastCounterText = initialCounterText;

    const mountTime = typeof performance !== "undefined" ? performance.now() : Date.now();
    const loadStart =
      typeof window !== "undefined" ? window.__PROQUOMENT_LOAD_START__ : undefined;
    const hasFiniteLoadStart =
      typeof loadStart === "number" && Number.isFinite(loadStart);
    const effectBudget = getInitialClockBudget(loadStart, mountTime);

    const applyProgressToDom = (fraction: number) => {
      const nextCounter = formatLoaderCounter(fraction);
      if (counterRef.current && nextCounter !== lastCounterText) {
        lastCounterText = nextCounter;
        counterRef.current.textContent = nextCounter;
      }
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${fraction.toFixed(4)})`;
      }
      if (reducedMotionRef.current) {
        if (sweepMaskRef.current) {
          sweepMaskRef.current.style.transform = "translate3d(0%, 0, 0)";
        }
        if (sweepInnerRef.current) {
          sweepInnerRef.current.style.transform = "translate3d(0%, 0, 0)";
        }
      } else {
        const remPct = Math.max(0, (1 - fraction) * 100).toFixed(3);
        if (sweepMaskRef.current) {
          sweepMaskRef.current.style.transform = `translate3d(-${remPct}%, 0, 0)`;
        }
        if (sweepInnerRef.current) {
          sweepInnerRef.current.style.transform = `translate3d(${remPct}%, 0, 0)`;
        }
      }
    };

    const beginExit = () => {
      if (exitStarted) return;
      exitStarted = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);

      if (counterRef.current) {
        lastCounterText = "100";
        counterRef.current.textContent = "100";
      }
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = "scaleX(1)";
      }
      if (sweepMaskRef.current) {
        sweepMaskRef.current.style.transform = "translate3d(0%, 0, 0)";
      }
      if (sweepInnerRef.current) {
        sweepInnerRef.current.style.transform = "translate3d(0%, 0, 0)";
      }

      phaseRef.current = "exiting";
      setPhase("exiting");
      startReveal();

      exitCompletionTimer = window.setTimeout(
        finalizeLoad,
        effectBudget.exitDurationMs + 200
      );
    };

    const tick = (now: number) => {
      if (effectBudget.progressDurationMs <= 0) {
        beginExit();
        return;
      }
      const localElapsed = Math.max(0, now - mountTime);
      const ratio = Math.min(1, localElapsed / effectBudget.progressDurationMs);
      const effectiveElapsed =
        effectBudget.preElapsedMs +
        ratio * (INITIAL_LOADER_PROGRESS_MS - effectBudget.preElapsedMs);
      const reachedLocalBudget = localElapsed >= effectBudget.progressDurationMs;
      const reachedGlobalBudget =
        !hasFiniteLoadStart ||
        now - (loadStart as number) >= INITIAL_LOADER_PROGRESS_MS;

      if (reachedLocalBudget && reachedGlobalBudget) {
        beginExit();
        return;
      }

      const fraction = Math.min(
        0.994,
        computeProgressFraction(effectiveElapsed, INITIAL_LOADER_PROGRESS_MS)
      );
      applyProgressToDom(fraction);
      rafId = window.requestAnimationFrame(tick);
    };

    if (effectBudget.progressDurationMs <= 0) {
      rafId = window.requestAnimationFrame(beginExit);
    } else {
      rafId = window.requestAnimationFrame(tick);
      exitTimer = window.setTimeout(
        beginExit,
        Math.ceil(effectBudget.progressDurationMs) + 4
      );
    }

    safetyCompleteTimer = window.setTimeout(
      finalizeLoad,
      effectBudget.totalRemainingMs + 1500
    );

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(exitCompletionTimer);
      window.clearTimeout(safetyCompleteTimer);
    };
  }, [isLoading, initialCounterText, startReveal, finalizeLoad]);

  if (!isLoading) {
    return null;
  }

  const exitSeconds = budget.exitDurationMs / 1000;
  const isExiting = phase !== "loading";
  const riseDelay = (baseDelayMs: number): React.CSSProperties | undefined =>
    isReducedMotion
      ? undefined
      : { animationDelay: `${((baseDelayMs - budget.preElapsedMs) / 1000).toFixed(3)}s` };

  return (
    <motion.div
      data-testid="initial-loader"
      data-phase={phase}
      data-reduced-motion={isReducedMotion ? "true" : "false"}
      role="status"
      aria-live="polite"
      aria-label="Loading Proquoment Labs"
      style={{ willChange: "transform", contain: "layout style paint" }}
      initial={{ y: "0%", opacity: 1 }}
      animate={
        isExiting
          ? isReducedMotion
            ? { y: "0%", opacity: 0 }
            : { y: "-100%", opacity: 1 }
          : { y: "0%", opacity: 1 }
      }
      transition={{
        duration: isExiting ? exitSeconds : 0,
        ease: isReducedMotion ? "easeOut" : CURTAIN_EASE,
      }}
      onAnimationComplete={(definition) => {
        const def = definition as { y?: string; opacity?: number } | null | undefined;
        const isExitDefinition = reducedMotionRef.current
          ? def?.opacity === 0
          : def?.y === "-100%";
        if (phaseRef.current === "exiting" && isExitDefinition) {
          finalizeLoad();
        }
      }}
      className={cn(
        "fixed top-0 left-0 z-[100] h-[100dvh] w-[100vw] flex flex-col justify-between",
        "px-5 py-6 sm:px-10 sm:py-9 md:px-14 md:py-12 select-none overflow-hidden",
        "bg-[var(--ctl-paper)] text-[var(--ctl-text)]",
        "border-b border-[var(--ctl-ink)]/25",
        isExiting ? "pointer-events-none" : "pointer-events-auto"
      )}
    >
      {/* Subtle tonal corner wash anchoring top-right numeral */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 82% 16%, var(--ctl-wash), transparent 60%)",
        }}
        aria-hidden="true"
      />

      {/* Top Asymmetric Row: Studio Identifier + Oversized Sculptural Counter */}
      <div className="relative z-10 flex items-start justify-between gap-4 w-full">
        <div
          data-testid="initial-loader-meta"
          style={riseDelay(0)}
          className="pq-monolith-rise flex flex-col gap-1 pt-0.5 text-left min-w-0"
        >
          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[var(--ctl-soft)]">
            Proquoment Labs
          </span>
          <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-[var(--ctl-ink)]/85">
            Est. MMXXVI
          </span>
        </div>

        <div style={riseDelay(60)} className="pq-monolith-rise shrink-0 text-right">
          <span
            ref={counterRef}
            data-testid="initial-loader-percent"
            className="block font-serif italic font-normal text-[clamp(3.25rem,12vw,7.75rem)] leading-[0.86] tracking-[-0.04em] text-[var(--ctl-ink)] tabular-nums min-w-[3.5ch] text-right pr-1"
          >
            {isExiting ? "100" : initialCounterText}
          </span>
        </div>
      </div>

      {/* Bottom Lockup: Logo Left + Proquoment Labs Ink Sweep + 1px Full-Width Rule */}
      <div className="relative z-10 w-full flex flex-col gap-3.5 sm:gap-5">
        <div className="relative w-fit max-w-full overflow-hidden">
          <div style={riseDelay(0)} className="pq-monolith-mask-rise relative w-fit max-w-full">
            <MonolithLockup isGhost />
            <MonolithLockup
              isReducedMotion={isReducedMotion}
              initialRemPct={initialRemPct}
              sweepMaskRef={sweepMaskRef}
              sweepInnerRef={sweepInnerRef}
            />
          </div>
        </div>

        <div
          style={riseDelay(60)}
          className="pq-monolith-rise w-full h-[1px] bg-[var(--ctl-line)]/65 overflow-hidden relative"
          aria-hidden="true"
        >
          <div
            ref={progressFillRef}
            className="h-full w-full bg-[var(--ctl-ink)] origin-left will-change-transform"
            style={{
              transform: isExiting
                ? "scaleX(1)"
                : `scaleX(${initialFraction.toFixed(4)})`,
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default InitialLoader;
