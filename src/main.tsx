import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import App from "./App";
import "./index.css";

declare global {
  interface Window {
    Cookiebot?: {
      consent?: {
        statistics?: boolean;
      };
    };
  }
}

const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
const posthogHost = import.meta.env.VITE_POSTHOG_HOST;

let posthogModule: (typeof import("posthog-js"))["default"] | null = null;
let posthogInitialized = false;
let posthogLoading: Promise<void> | null = null;

/** Initialize or toggle PostHog telemetry strictly in sync with Cookiebot statistics consent. */
async function syncPostHogConsent(): Promise<void> {
  if (!posthogKey) return;

  const hasConsent = Boolean(window.Cookiebot?.consent?.statistics);
  if (!hasConsent) {
    if (posthogInitialized && posthogModule && !posthogModule.has_opted_out_capturing()) {
      posthogModule.opt_out_capturing();
    }
    return;
  }

  if (!posthogModule) {
    if (!posthogLoading) {
      posthogLoading = import("posthog-js")
        .then(({ default: posthog }) => {
          posthogModule = posthog;
        })
        .catch(() => {
          posthogLoading = null;
        });
    }
    await posthogLoading;
    if (!window.Cookiebot?.consent?.statistics || !posthogModule) return;
  }

  if (!posthogInitialized) {
    posthogModule.init(posthogKey, {
      api_host: posthogHost || "https://us.posthog.com",
      person_profiles: "identified_only",
      capture_pageview: true,
    });
    posthogInitialized = true;
  } else if (posthogModule.has_opted_out_capturing()) {
    posthogModule.opt_in_capturing();
  }
}

const handleCookiebotConsentChange = () => {
  void syncPostHogConsent();
};

handleCookiebotConsentChange();
for (const eventName of ["CookiebotOnConsentReady", "CookiebotOnAccept", "CookiebotOnDecline"]) {
  window.addEventListener(eventName, handleCookiebotConsentChange);
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Failed to find the root element");
}

createRoot(rootElement).render(
  <>
    <App />
    <Analytics />
  </>
);
