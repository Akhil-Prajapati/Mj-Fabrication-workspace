# MJ Fabrication — GSAP Banner & Hero Experience Audit & Plan

> **Architecture Split (Zero Competing Transforms):**  
> - **GSAP (`gsap` v3.13+ — `ScrollTrigger`, `SplitText`, `gsap.matchMedia`, `gsap.context`)** owns banner entrance timelines, masked image reveals, `SplitText` heading choreography, and scroll-scrubbed banner parallax/aperture expansions.  
> - **Motion (`framer-motion@^14.3.0`)** keeps interactive UI controls (`SlidingTabs`, `MagneticButton`, `AnimatePresence` slide switching, `AccordionGallery`, `ChromaGrid`, hover/tap springs, `MicroIndustrialScene` card wrapper).  
> - **Three.js (`three@^0.187.0`)** drives live miniature 3D industrial worker scenes.  
> - **Single-Owner Rule:** No element receives both GSAP and Framer Motion transforms simultaneously.

---

## 1. Existing Banner Audit

| # | Banner / Section | Current Asset | Current Motion | Opportunity |
|---|---|---|---|---|
| 1 | **Primary Hero Carousel** (`HeroCarousel.tsx`) | 4× `16:9` approved WebP slides (`mj-industrial-shed`, `mj-petrol-pump-canopy`, `mj-campus-walkway-shade`, `mj-hero-welding`) | Framer `useScroll` parallax + Framer `SplitText` word fade | Hand off entrance + scroll parallax + headline reveal to **GSAP timeline + `SplitText` + `clip-path` shutter reveal + independent depth layers** (image, scrim/blueprint ticks, headline, subtext, CTAs, architectural frame). |
| 2 | **About Page Hero** (`About.tsx`) | `mj-balcony-railings.webp` (`1344×756`) | Static dark backdrop + Framer `SplitText` | **Vertical shutter reveal** (`inset(0 0 100% 0)` → `inset(0)`) + drafting horizontal accent rule draw + masked `SplitText` lines + ScrollTrigger subtle vertical drift. |
| 3 | **Services Page Hero** (`Services.tsx`) | `mj-entrance-canopies.webp` (`1344×756`) | Static dark backdrop + Framer `SplitText` | **Diagonal architectural bevel mask** (`polygon(...)`) + word-by-word `SplitText` from bottom mask + twin datum hairline ticks + ScrollTrigger camera scale-out. |
| 4 | **Gallery Page Hero** (`Gallery.tsx`) | `mj-steel-door-frame.webp` (`1168×880`) | Static dark backdrop + Framer `SplitText` | **Center-out horizontal aperture mask** + `SplitText` line lift + architectural hairline border expand + ScrollTrigger gentle zoom-out. |
| 5 | **Contact Page Hero** (`ContactHero.tsx`) | `mj-geometric-compound-gate.webp` (`1360×768`) | Static dark backdrop + Framer `SplitText` | **Restrained left-to-right curtain wipe** + calm `SplitText` line fade + minimal ScrollTrigger shift (keeps contact page authoritative and clean). |
| 6 | **Canopy Scroll Showcase** (`CanopyScrollShowcase.tsx`) | `mj-petrol-pump-canopy.webp` (`1344×756`) | Framer `ScrollExpand` | Replace cleanly with **GSAP ScrollTrigger scrubbed aperture expansion** (`scrub: 0.6`), subtle camera zoom-out, corner drafting reticle draw, and scrubbed caption parallax (no pinning / no scroll hijacking). |
| 7 | **Capabilities / Quality Band** (`MachineryInfrastructure.tsx`) | `mj-quality-inspection.webp` | Framer reveal + `TiltedCard` | Preserve existing `TiltedCard` + `SpotlightSurface` interactions; add subtle ScrollTrigger hairline corner-reticle entrance on the inspection card frame without touching the tilted card transform. |
| 8 | **Process Section** (`ProcessSection.tsx`) | Progressive SVG truss | Framer `useScroll` + `useMotionValueEvent` | Already scroll-synchronized and clean — keep Motion engine intact (avoid redundant rewrite per Section 9). |

---

## 2. GSAP `Flip` Evaluation (Section 7)
`Gallery.tsx` already animates Grid ↔ Spotlight switching smoothly using Framer Motion `layout` and `AnimatePresence`. Forcing GSAP `Flip` onto the same cards would violate the single-engine rule without visual benefit. Reserved `Flip` in `gsapSetup.ts` comments for future dedicated expandable project detail modal/drawer transitions.

---

## 3. Responsive & Accessibility Policy (`gsap.matchMedia`)
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Zero clip-path animation delays, zero parallax scrubs; headings, photos, and CTAs render immediately at `opacity: 1`, `transform: none`.
- **Desktop (`>= 1024px`):** Full layered timelines, subtle ScrollTrigger parallax (`yPercent` + `scale`), full corner architectural line accents.
- **Tablet / Mobile (`< 1024px`):** Simplified snappier `0.45–0.65s` reveals, smaller parallax delta (or disabled scrubs where heavy) to keep scroll silky smooth at 60fps.
- **Screen Readers:** GSAP `SplitText` runs with `aria: "auto"` so assistive technology reads the original intact sentence cleanly.
- **Cleanup:** Every banner uses `gsap.context()` inside `useEffect` / `useLayoutEffect` and calls `ctx.revert()` on unmount.

---

## 4. Rollout Sequence
1. **Primary Hero (`HeroCarousel.tsx`)** — built & verified first.
2. **Subpage Banners (`About.tsx`, `Services.tsx`, `Gallery.tsx`, `ContactHero.tsx`)** — each using a distinct mask & pacing pattern via `<GsapPageBanner />`.
3. **ScrollTrigger Showcase (`CanopyScrollShowcase.tsx`)** — scrubbed architectural aperture reveal.
4. **Inspection Frame Accent (`MachineryInfrastructure.tsx`)** — subtle technical reticle line draw.
5. **Static Type-Check, Production Build & Six-Lens QA Report.**
