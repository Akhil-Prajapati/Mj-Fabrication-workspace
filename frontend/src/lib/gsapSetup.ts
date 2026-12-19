import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
// Note: Flip is available in gsap/Flip and reserved for future expandable
// gallery/project detail modal transitions (Gallery Grid <-> Spotlight stays
// owned by Framer Motion `layout` to preserve single-engine ownership).

let registered = false;

export function ensureGsapRegistered(): void {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  registered = true;
}

export const GSAP_EASE = {
  shutter: "expo.out",
  draft: "power3.out",
  settle: "power2.out",
} as const;

export const GSAP_MEDIA = {
  desktop: "(min-width: 1024px)",
  mobile: "(max-width: 1023px)",
  motionOk: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
} as const;

export { gsap, ScrollTrigger, SplitText };
