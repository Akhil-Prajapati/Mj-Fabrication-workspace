export const QUOTE_FORM_ID = "quote-form";

/**
 * Smoothly scrolls to the top of MJ Fabrication's Contact quote form
 * (accounting for the sticky header via `scroll-mt-32`) and focuses Name.
 */
export function scrollToQuoteForm(focusName = true): boolean {
  if (typeof document === "undefined") return false;
  const el =
    document.getElementById(QUOTE_FORM_ID) || document.querySelector("form");
  if (!el) return false;

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  el.scrollIntoView({
    behavior: prefersReduced ? "auto" : "smooth",
    block: "start",
  });

  if (focusName) {
    window.setTimeout(() => {
      const nameInput = document.getElementById("name") as HTMLInputElement | null;
      if (nameInput) {
        try {
          nameInput.focus({ preventScroll: true });
        } catch {
          nameInput.focus();
        }
      }
    }, prefersReduced ? 0 : 420);
  }
  return true;
}
