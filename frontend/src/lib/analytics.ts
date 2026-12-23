/**
 * Lightweight, privacy-safe GA4 (gtag.js) / dataLayer conversion tracker.
 * Uses the gtag.js snippet configured in index.html (G-94TDYBTYVP), or
 * injects gtag.js dynamically if VITE_GA_MEASUREMENT_ID is set at build time.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
let initialized = false;

export function initAnalytics(): void {
  if (initialized || typeof window === "undefined") return;
  if (typeof window.gtag === "function") {
    initialized = true;
    return;
  }
  if (!MEASUREMENT_ID) return;
  initialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", MEASUREMENT_ID, { send_page_view: false });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
    MEASUREMENT_ID
  )}`;
  document.head.appendChild(script);
}

export function trackPageView(path: string, title?: string): void {
  if (typeof window === "undefined") return;
  const pageData = {
    page_path: path,
    page_location: window.location.href,
    page_title: title || document.title,
  };
  if (typeof window.gtag === "function") {
    window.gtag("event", "page_view", pageData);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: "page_view", ...pageData });
  }
}

export type ConversionEventName =
  | "click_whatsapp"
  | "click_phone"
  | "click_email"
  | "click_directions"
  | "form_submit_inquiry"
  | "rfq_list_send"
  | "gallery_saved_share";

export function trackEvent(
  eventName: ConversionEventName,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...params });
  }
}
