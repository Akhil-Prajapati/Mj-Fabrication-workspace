# MJ Fabrication — Master Design System (`DESIGN.md`)

> **Identity:** Vibrant Daylight Architectural Steel + Immersive Industrial 3D Storytelling  
> **Approved Palette:** White · Royal Steel Blue · Deep Slate Charcoal · Restrained Safety Orange  
> **Single Source of Truth:** All sections, components, motion primitives, and 3D scenes follow this specification.

## 1. Color Tokens
| Role | Token | Hex | Usage |
|---|---|---|---|
| Primary Canvas | Pure White | `#FFFFFF` | Clean content bands, cards, header |
| Soft Canvas | Ice Cloud | `#F4F7FC` | Alternating sections, drafting blueprint bands |
| Subtle Tint | Sky Tint | `#EAF2FD` | Active nav pills, icon badges, gentle callouts |
| Border | Cool Mist | `#DDE5F0` | Hairline dividers, card borders |
| Primary Brand | Royal Steel Blue | `#1558B0` | Primary CTAs, active tabs, truss/rack accents |
| Brand Hover | Deep Steel Blue | `#0F448B` | Button hover states |
| Contrast Anchor | Deep Slate Charcoal | `#0F172A` | Hero scrim, local vendor story band, footer, headings |
| Dark Surface | Slate Elevated | `#172033` | Elevated cards inside dark storytelling bands |
| Focal Accent (Decorative) | Safety Orange | `#EA6A1A` | Welding spark glow, decorative dots, accent lines, 3D worker vest |
| Focal Accent (Accessible Text/CTA) | Deep Safety Orange | `#C2410C` | Orange CTA buttons & pill text (`5.18:1` white-on-orange, `4.75:1` on `#FFF3EB`) |
| Soft Accent | Amber Tint | `#FFF3EB` | Subtle highlight badge backgrounds |
| Action Green | WhatsApp Emerald | `#15803D` | WhatsApp quick-quote CTAs |
| Body Text | Slate Ink / Muted | `#0F172A` / `#475569` | High-contrast AA+ readability |

## 2. Typography
- **Display & Headings:** `Plus Jakarta Sans` (600, 700, 800) — tight tracking (`-0.02em`), line-height `1.06–1.18`.
- **Body & UI:** `Inter` (400, 500, 600) — crisp reading measure (`max-w-2xl` / `max-w-3xl`), `tabular-nums` for metrics and measurements.
- Sentence case everywhere for immediate clarity to non-IT buyers.

## 3. Spacing & Law of Proximity
- **Section vertical rhythm:** `py-20 lg:py-28` (`80px–112px`).
- **Header-to-content gap:** `mb-14 lg:mb-16` (`56px–64px`).
- **Sibling grid gap:** `gap-8` (`32px`); card padding `p-7 lg:p-8`.
- **Intra-group vs inter-group:** Title + 1–2 line summary grouped tightly (`space-y-2.5`); action row separated (`mt-6 pt-5 border-t`).
- **Container:** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`.

## 4. Radii & Elevation
- Cards / Showcase panels: `rounded-2xl` / `rounded-3xl`, crisp `1px` border `#DDE5F0`, subtle resting shadow `shadow-sm`, gentle lift on hover.
- Action buttons / Tabs / Pills: `rounded-full`.
- Small icon containers: `rounded-xl`.

## 5. Section Composition Variety Rules
- Never stack more than two identical rectangular card grids back-to-back.
- Connect major atmospheric shifts with subtle **architectural angled SVG dividers** or **drafting-grid blueprint transitions**.
- Mix full-bleed cinema hero, self-drawing SVG blueprint, overlapping parallax collage, interactive finish/rack configurators, 3D worker studio, and sticky Blueprint-to-Built-Steel workflow.

## 6. Motion & 3D Rules
- Global `<MotionConfig reducedMotion="user">`.
- Interruptible spring curves (`SMOOTH_SPRING`, `TACTILE_SPRING`); GPU-friendly properties only (`transform`, `opacity`, `clip-path`, `pathLength`).
- **3D Scene Studio:** Zero-dependency 60fps HTML5 3D Canvas featuring articulated safety-gear worker mannequin (white hard-hat, safety-orange reflective vest, welding torch option), 4 camera presets (`Iso 3/4`, `Front`, `Side`, `Top`), drag-to-orbit, and `Solid Steel ↔ Blueprint` mode.
- **No scroll hijacking:** Sticky storytelling tracks natural page scroll smoothly and collapses cleanly to a vertical connected steel rail on mobile/tablet.

## 7. Truth & Accuracy Rules
- **Verified core work:** Industrial & govt sheds/shades, full-building window grills/doors/main gates, heavy railings & staircases, industrial storage racks, custom welded work, local Ahmedabad/Gujarat steel sourcing & GIDC partner support.
- **Never claim:** Jindal Steel authorization, 12kW laser / 250T press brake / 20T gantry crane ownership, ISO/CMM/UT certifications, or invented projects.
