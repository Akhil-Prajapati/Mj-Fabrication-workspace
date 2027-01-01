import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { QUOTE_FORM_ID } from "@/lib/scrollToQuoteForm";

const ScrollToTop = () => {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = prefersReduced ? "auto" : "smooth";

    const params = new URLSearchParams(search);
    const shouldTargetQuoteForm =
      !hash &&
      pathname === "/contact" &&
      (params.has("scope") ||
        params.has("campaign") ||
        params.has("region") ||
        params.has("unit"));

    const targetId = hash
      ? decodeURIComponent(hash.replace(/^#/, ""))
      : shouldTargetQuoteForm
      ? QUOTE_FORM_ID
      : "";

    if (targetId) {
      let attempts = 0;
      let timerId = 0;
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior, block: "start" });
          if (targetId === QUOTE_FORM_ID) {
            window.setTimeout(() => {
              const nameInput = document.getElementById("name");
              if (nameInput) {
                try {
                  nameInput.focus({ preventScroll: true });
                } catch {
                  nameInput.focus();
                }
              }
            }, prefersReduced ? 0 : 420);
          }
          return;
        }
        attempts += 1;
        if (attempts < 12) {
          timerId = window.setTimeout(tryScroll, 80);
        }
      };
      timerId = window.setTimeout(tryScroll, 40);
      return () => window.clearTimeout(timerId);
    }

    window.scrollTo({ top: 0, left: 0, behavior });
  }, [pathname, search, hash]);

  return null;
};

export default ScrollToTop;
