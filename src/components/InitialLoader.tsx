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

function MonolithLockup({
  isGhost = false,
  isReducedMotion,
  sweepPercent,
}: {
  isGhost?: boolean;
  isReducedMotion?: boolean;
  sweepPercent?: string;
}) {
  return (
    <div
      aria-hidden={isGhost ? "true" : undefined}
      style={
        isGhost
          ? undefined
          : {
              clipPath: isReducedMotion
                ? "inset(0 0% 0 0)"
                : `inset(0 ${sweepPercent ?? "0.00"}% 0 0)`,
            }
      }
      className={cn(
        "flex items-center gap-2.5 sm:gap-4 md:gap-5 whitespace-nowrap py-3",
        isGhost ? "opacity-[0.18]" : "absolute inset-0"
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
        className="w-7 h-7 sm:w-11 sm:h-11 md:w-14 md:h-14 rounded-[8px] sm:rounded-[12px] md:rounded-[14px] object-contain shrink-0 shadow-[0_8px_22px_-8px_rgba(34,56,196,0.42)]"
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
}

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

  const budget = React.useMemo(() => {
    const loadStart =
      typeof window !== "undefined" ? window.__PROQUOMENT_LOAD_START__ : undefined;
    const now = typeof performance !== "undefined" ? performance.now() : 0;
    return getInitialClockBudget(loadStart, now);
  }, []);

  const [progress, setProgress] = React.useState<number>(() =>
    computeProgressFraction(budget.preElapsedMs, INITIAL_LOADER_PROGRESS_MS)
  );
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

  // Lock root and body scroll while active; release as curtain starts lifting.
  React.useEffect(() => {
    if (!isLoading || phase === "exiting") {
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
  }, [isLoading, phase]);

  const finalizeLoad = React.useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    completeInitialLoad();
  }, [completeInitialLoad]);

  // Drive monotonic progress fill (0 -> 1.55s) and exit reveal (1.55s -> 2.00s).
  React.useEffect(() => {
    if (!isLoading) return undefined;

    let rafId = 0;
    let exitStarted = false;
    const mountTime = typeof performance !== "undefined" ? performance.now() : Date.now();
    const loadStart =
      typeof window !== "undefined" ? window.__PROQUOMENT_LOAD_START__ : undefined;
    const effectBudget = getInitialClockBudget(loadStart, mountTime);

    const beginExit = () => {
      if (exitStarted) return;
      exitStarted = true;
      setProgress(1);
      phaseRef.current = "exiting";
      setPhase("exiting");
      startReveal();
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
      const fraction = computeProgressFraction(
        effectiveElapsed,
        INITIAL_LOADER_PROGRESS_MS
      );
      setProgress(fraction);
      if (localElapsed >= effectBudget.progressDurationMs) {
        beginExit();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    if (effectBudget.progressDurationMs <= 0) {
      beginExit();
    } else {
      rafId = window.requestAnimationFrame(tick);
    }
    const exitTimer = window.setTimeout(beginExit, effectBudget.progressDurationMs);
    const safetyCompleteTimer = window.setTimeout(
      finalizeLoad,
      effectBudget.totalRemainingMs + 80
    );

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(safetyCompleteTimer);
    };
  }, [isLoading, startReveal, finalizeLoad]);

  if (!isLoading) {
    return null;
  }

  const exitSeconds = budget.exitDurationMs / 1000;
  const isExiting = phase === "exiting";
  const sweepPercent = Math.max(0, (1 - progress) * 100).toFixed(2);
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
      initial={{ y: 0, opacity: 1 }}
      animate={
        isExiting
          ? isReducedMotion
            ? { y: 0, opacity: 0 }
            : { y: "-100%", opacity: 1 }
          : { y: 0, opacity: 1 }
      }
      transition={{
        duration: isExiting ? exitSeconds : 0,
        ease: isReducedMotion ? "easeOut" : CURTAIN_EASE,
      }}
      onAnimationComplete={() => {
        if (phaseRef.current === "exiting") {
          finalizeLoad();
        }
      }}
      className={cn(
        "fixed inset-0 z-[100] h-[100dvh] w-full flex flex-col justify-between",
        "px-5 py-6 sm:px-10 sm:py-9 md:px-14 md:py-12 select-none overflow-hidden",
        "bg-[var(--ctl-paper)] text-[var(--ctl-text)]",
        "border-b border-[var(--ctl-ink)]/30 shadow-[0_24px_64px_-12px_rgba(12,18,52,0.28)]",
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
            data-testid="initial-loader-percent"
            className="block font-serif italic font-normal text-[clamp(3.25rem,12vw,7.75rem)] leading-[0.86] tracking-[-0.04em] text-[var(--ctl-ink)] tabular-nums pr-1"
          >
            {formatLoaderCounter(progress)}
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
              sweepPercent={sweepPercent}
            />
          </div>
        </div>

        <div
          style={riseDelay(60)}
          className="pq-monolith-rise w-full h-[1px] bg-[var(--ctl-line)]/65 overflow-hidden relative"
          aria-hidden="true"
        >
          <div
            className="h-full w-full bg-[var(--ctl-ink)] origin-left will-change-transform"
            style={{ transform: `scaleX(${progress.toFixed(4)})` }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default InitialLoader;
