export const INITIAL_LOADER_TOTAL_MS = 2620;
export const INITIAL_LOADER_PROGRESS_MS = 2000;
export const INITIAL_LOADER_EXIT_MS = 620;
export const MAX_PRE_ELAPSED_CLAMP_MS = 2000;
export const MIN_PROGRESS_WINDOW_MS = 0;

export interface InitialClockBudget {
  preElapsedMs: number;
  progressDurationMs: number;
  exitDurationMs: number;
  totalRemainingMs: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes eased progress fraction in [0, 1] for a given elapsed duration.
 */
export function computeProgressFraction(elapsedMs: number, durationMs: number): number {
  if (durationMs <= 0) return 1;
  const linear = clamp(elapsedMs / durationMs, 0, 1);
  return 1 - Math.pow(1 - linear, 2.2);
}

/**
 * Formats a [0, 1] fraction into a padded tabular counter string ("00" to "100").
 */
export function formatLoaderCounter(fraction: number): string {
  const clamped = clamp(fraction, 0, 1);
  const pct = clamped >= 1 ? 100 : Math.min(99, Math.round(clamped * 100));
  return String(pct).padStart(2, "0");
}

/**
 * Computes remaining React progress and exit windows anchored to navigation start time.
 */
export function getInitialClockBudget(
  loadStartTime: number | undefined,
  now: number
): InitialClockBudget {
  const rawElapsed =
    typeof loadStartTime === "number" && Number.isFinite(loadStartTime)
      ? Math.max(0, now - loadStartTime)
      : 0;
  const preElapsedMs = Math.min(rawElapsed, MAX_PRE_ELAPSED_CLAMP_MS);
  const progressDurationMs = Math.max(
    MIN_PROGRESS_WINDOW_MS,
    INITIAL_LOADER_PROGRESS_MS - preElapsedMs
  );
  const exitDurationMs = INITIAL_LOADER_EXIT_MS;

  return {
    preElapsedMs,
    progressDurationMs,
    exitDurationMs,
    totalRemainingMs: progressDurationMs + exitDurationMs,
  };
}
