/**
 * Reliable, privacy-safe GA4 (gtag.js) + Microsoft Clarity conversion tracker.
 *
 * Key fixes vs the previous version:
 * 1. Uses the standard `arguments`-based gtag shim (GA4 ignores plain `{ event }` pushes).
 * 2. Sends `transport_type: "beacon"` on every hit so external clicks (`wa.me`, `mailto:`,
 *    `tel:`) are not cancelled when the browser opens another app or tab.
 * 3. Installs a single capture-phase delegated click listener that catches any WhatsApp,
 *    email, phone, directions, or `[data-track]` link — including dynamically rendered
 *    blog posts, legal pages, and campaign banners — without ever double-counting explicit
 *    `trackEvent()` calls (600 ms deduplication window).
 * 4. Skips `/admin` routes so internal admin actions never inflate public conversions.
 * 5. Mirrors events to Microsoft Clarity (`window.clarity("event", ...)`) when available.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

const DEFAULT_MEASUREMENT_ID = "G-94TDYBTYVP";
const MEASUREMENT_ID =
  (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() ||
  DEFAULT_MEASUREMENT_ID;

let initialized = false;
let clickListenerInstalled = false;

const recentEvents = new Map<string, number>();
const DEDUPE_WINDOW_MS = 600;

function isAdminPath(): boolean {
  if (typeof window === "undefined") return false;
  return window.location.pathname.startsWith("/admin");
}

function ensureGtag(): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    // Must push `arguments` (not rest array) so gtag.js processes queued hits
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }
}

function hasGtagScript(): boolean {
  if (typeof document === "undefined") return false;
  return Boolean(
    document.querySelector('script[src*="googletagmanager.com/gtag/js"]')
  );
}

function shouldSkipDuplicate(key: string): boolean {
  const now = Date.now();
  const last = recentEvents.get(key);
  if (last && now - last < DEDUPE_WINDOW_MS) {
    return true;
  }
  recentEvents.set(key, now);
  // Keep the map small over long sessions
  if (recentEvents.size > 60) {
    for (const [k, ts] of recentEvents.entries()) {
      if (now - ts > DEDUPE_WINDOW_MS * 4) {
        recentEvents.delete(k);
      }
    }
  }
  return false;
}

function deriveLinkSource(el: Element): string {
  const explicit =
    el.getAttribute("data-track-source") ||
    el.closest("[data-track-section]")?.getAttribute("data-track-section");
  if (explicit) return explicit;

  if (el.closest("header")) return "header";
  if (el.closest("footer")) return "footer";
  if (el.closest("#mobile-nav-drawer")) return "mobile_menu";
  if (el.closest("main")) {
    const path = window.location.pathname.replace(/^\/|\/$/g, "") || "home";
    return `page_${path.replace(/[^a-z0-9]+/gi, "_")}`;
  }
  return "floating_or_global";
}

function handleDocumentClick(event: MouseEvent): void {
  if (typeof window === "undefined" || isAdminPath()) return;
  const target = event.target as Element | null;
  if (!target || typeof target.closest !== "function") return;

  // 1. Explicit declarative tracking via data-track attribute
  const customEl = target.closest("[data-track]");
  if (customEl) {
    const eventName = customEl.getAttribute("data-track") as ConversionEventName | null;
    if (eventName) {
      const source = deriveLinkSource(customEl);
      const label =
        customEl.getAttribute("data-track-label") ||
        customEl.getAttribute("aria-label") ||
        (customEl.textContent || "").trim().slice(0, 60);
      trackEvent(eventName, { source, label });
      return;
    }
  }

  // 2. Automatic capture for contact / conversion links
  const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
  if (!anchor) return;

  const rawHref = (anchor.getAttribute("href") || "").trim();
  const hrefLower = rawHref.toLowerCase();
  if (!hrefLower || hrefLower.startsWith("#")) return;

  const source = deriveLinkSource(anchor);

  if (
    hrefLower.includes("wa.me/") ||
    hrefLower.includes("api.whatsapp.com/") ||
    hrefLower.startsWith("whatsapp://")
  ) {
    trackEvent("click_whatsapp", { source, link_url: rawHref.slice(0, 180) });
  } else if (hrefLower.startsWith("mailto:")) {
    trackEvent("click_email", { source, link_url: rawHref.split("?")[0] });
  } else if (hrefLower.startsWith("tel:")) {
    trackEvent("click_phone", { source, link_url: rawHref });
  } else if (
    hrefLower.includes("google.com/maps") ||
    hrefLower.includes("maps.app.goo.gl") ||
    hrefLower.includes("share.google")
  ) {
    trackEvent("click_directions", { source, link_url: rawHref.slice(0, 180) });
  }
}

export function installAutoClickTracking(): void {
  if (clickListenerInstalled || typeof document === "undefined") return;
  clickListenerInstalled = true;
  // Capture phase so handlers calling stopPropagation() still register
  document.addEventListener("click", handleDocumentClick, true);
}

export function initAnalytics(): void {
  if (typeof window === "undefined") return;
  installAutoClickTracking();

  if (initialized) return;
  initialized = true;

  if (isAdminPath()) return;

  ensureGtag();

  if (!hasGtagScript() && MEASUREMENT_ID) {
    // Queue GA configuration immediately so page-view and conversion events
    // recorded during startup retain their order, but defer the heavy vendor
    // script until the browser is idle (with a bounded fallback).
    window.gtag?.("js", new Date());
    window.gtag?.("config", MEASUREMENT_ID, {
      send_page_view: false,
      transport_type: "beacon",
    });

    const loadGtag = () => {
      if (hasGtagScript()) return;
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
        MEASUREMENT_ID
      )}`;
      document.head.appendChild(script);
    };

    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
    };
    if (typeof idleWindow.requestIdleCallback === "function") {
      idleWindow.requestIdleCallback(loadGtag, { timeout: 2500 });
    } else {
      window.setTimeout(loadGtag, 1200);
    }
  }
}

export function trackPageView(path: string, title?: string): void {
  if (typeof window === "undefined" || isAdminPath()) return;
  ensureGtag();

  const pageData = {
    page_path: path,
    page_location: window.location.href,
    page_title: title || document.title,
    page_referrer: document.referrer || undefined,
    send_to: MEASUREMENT_ID,
    transport_type: "beacon",
  };

  window.gtag?.("event", "page_view", pageData);
}

export type ConversionEventName =
  | "click_whatsapp"
  | "click_phone"
  | "click_email"
  | "click_directions"
  | "form_submit_inquiry"
  | "rfq_list_send"
  | "gallery_saved_share"
  | "click_new_year_banner"
  | "dismiss_new_year_banner"
  | "click_offer_cta"
  | "click_social_profile"
  | "click_copy_gst";

export function trackEvent(
  eventName: ConversionEventName,
  params: Record<string, string | number | boolean | undefined> = {}
): void {
  if (typeof window === "undefined" || isAdminPath()) return;
  ensureGtag();

  const source = typeof params.source === "string" ? params.source : "";
  const dedupeKey = `${eventName}|${source || window.location.pathname}`;
  if (shouldSkipDuplicate(dedupeKey)) return;

  const isConversion =
    eventName === "click_whatsapp" ||
    eventName === "click_phone" ||
    eventName === "click_email" ||
    eventName === "form_submit_inquiry" ||
    eventName === "rfq_list_send" ||
    eventName === "click_offer_cta";

  const payload: Record<string, string | number | boolean> = {
    send_to: MEASUREMENT_ID,
    transport_type: "beacon",
    event_category: isConversion ? "conversion" : "engagement",
    page_path: window.location.pathname,
    page_title: document.title,
  };

  if (source) {
    payload.event_label = source;
  }

  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) payload[k] = v;
  }

  window.gtag?.("event", eventName, payload);

  // Mirror custom events into Microsoft Clarity if loaded
  try {
    if (typeof window.clarity === "function") {
      window.clarity("event", eventName);
    }
  } catch {
    // Never let analytics break UI actions
  }
}
