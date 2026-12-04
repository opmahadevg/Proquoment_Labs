/**
 * Route prefetching utility for proactive lazy chunk loading on hover/focus or initial load.
 */
export const routePrefetchMap: Record<string, () => Promise<unknown>> = {
  "/": () => import("@/pages/HomePage"),
  "/services": () => import("@/pages/ServicesPage"),
  "/about": () => import("@/pages/AboutPage"),
  "/blog": () => import("@/pages/BlogPage"),
  "/insights": () => import("@/pages/BlogPage"),
  "/contact": () => import("@/pages/ContactPage"),
  "/privacy-policy": () => import("@/pages/PrivacyPolicyPage"),
  "/terms-of-service": () => import("@/pages/TermsOfServicePage"),
};

const prefetchedPaths = new Set<string>();

export function prefetchRoute(path: string): void {
  if (typeof window === "undefined") return;
  const cleanPath = path.split("?")[0].split("#")[0];
  if (!cleanPath || prefetchedPaths.has(cleanPath)) return;

  const loader = routePrefetchMap[cleanPath];
  if (loader) {
    prefetchedPaths.add(cleanPath);
    const run = () => {
      loader().catch(() => {
        prefetchedPaths.delete(cleanPath);
      });
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(run);
    } else {
      setTimeout(run, 50);
    }
  }
}

export function prefetchAllRoutes(): void {
  if (typeof window === "undefined") return;
  Object.keys(routePrefetchMap).forEach((routePath) => {
    prefetchRoute(routePath);
  });
}

export default prefetchRoute;
