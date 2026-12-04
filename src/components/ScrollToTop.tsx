import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useLoading } from "@/context/LoadingContext";

export function ScrollToTop() {
  const [location] = useLocation();
  const { isLoading } = useLoading();
  const isLoadingRef = useRef(isLoading);
  isLoadingRef.current = isLoading;

  useEffect(() => {
    if (isLoading) return undefined;

    // If there is an anchor hash in the URL, scroll to that element once scroll lock is released
    if (window.location.hash) {
      const id = window.location.hash.replace(/^#/, "");
      const elem = document.getElementById(id);
      if (elem) {
        elem.scrollIntoView({ behavior: "smooth" });
        return undefined;
      }
      // If target element isn't in DOM immediately (e.g. lazy-loaded route chunk),
      // poll with backoff to guarantee smooth scrolling as soon as chunk mounts
      let elapsed = 0;
      const interval = setInterval(() => {
        elapsed += 40;
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
          clearInterval(interval);
        } else if (elapsed >= 3000) {
          clearInterval(interval);
        }
      }, 40);
      return () => clearInterval(interval);
    }
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return undefined;
  }, [location, isLoading]);

  useEffect(() => {
    let activeInterval: ReturnType<typeof setInterval> | null = null;

    const handleHash = () => {
      if (isLoadingRef.current) return;
      if (activeInterval !== null) {
        clearInterval(activeInterval);
        activeInterval = null;
      }
      if (window.location.hash) {
        const id = window.location.hash.replace(/^#/, "");
        const elem = document.getElementById(id);
        if (elem) {
          elem.scrollIntoView({ behavior: "smooth" });
        } else {
          let elapsed = 0;
          activeInterval = setInterval(() => {
            elapsed += 40;
            const target = document.getElementById(id);
            if (target) {
              target.scrollIntoView({ behavior: "smooth" });
              if (activeInterval !== null) {
                clearInterval(activeInterval);
                activeInterval = null;
              }
            } else if (elapsed >= 3000) {
              if (activeInterval !== null) {
                clearInterval(activeInterval);
                activeInterval = null;
              }
            }
          }, 40);
        }
      }
    };

    window.addEventListener("hashchange", handleHash);
    window.addEventListener("popstate", handleHash);
    window.addEventListener("pushState", handleHash);
    window.addEventListener("replaceState", handleHash);

    return () => {
      if (activeInterval !== null) {
        clearInterval(activeInterval);
      }
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("popstate", handleHash);
      window.removeEventListener("pushState", handleHash);
      window.removeEventListener("replaceState", handleHash);
    };
  }, []);

  return null;
}

export default ScrollToTop;
