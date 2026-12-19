# MJ Fabrication — Visual Identity, Moodboard & Complete Asset Inventory

> **Design System Anchor:** `/frontend/DESIGN.md`  
> **Identity:** Vibrant Daylight Architectural Steel + Immersive Industrial 3D Storytelling  
> **Approved Palette:** Pure White `#FFFFFF` · Ice Cloud `#F4F7FC` · Royal Steel Blue `#1558B0` · Deep Slate Charcoal `#0F172A` · Restrained Safety Orange `#EA6A1A` / `#C2410C` · Neutral Metallic Steel Grays  
> **Geographic Context:** Nava Naroda, Ahmedabad, Gandhinagar, GIFT City & Gujarat, India  
> **Truth & Accuracy Constraints:** Never depict or imply Jindal Steel authorization, 12kW laser cutters, 250T press brakes, 20T overhead gantry cranes, ISO/CMM/UT certifications, or invented foreign/corporate branding.

> [!IMPORTANT]
> **Palette Calibration Note (Design System Precedence):**  
> The illustrative prompt template in the project brief referenced *"muted industrial green and subtle teal accents."* Per the requirement to ground all imagery in `DESIGN.md` and avoid generating visuals that belong to a different brand, **every asset in this system is locked to MJ Fabrication's actual palette**: clean daylight skies, architectural white/sandstone/concrete neutrals, **Deep Slate Charcoal (`#0F172A`)**, **Royal Steel Blue (`#1558B0`)**, and **restrained Safety Orange (`#EA6A1A`)** sparks/PPE/beams.

---

## 1. Existing Website Visual Audit Summary

Inspected all 29 files in `frontend/public/images/` (2.9 MB total) plus 87 MB of unreferenced legacy folders (`public/img`, `public/optimized`, `public/Projectimg`, `public/Serviceimg`, `public/Workshopimg`, `public/video`).

### Audit Breakdown
- **Brand / Meta Assets Kept Untouched (2):** `mj-logo-clean.webp` (381×131), `mj-fabrication-og.jpg` (1200×630).
- **Existing Approved Photography Kept & Archived (9):**
  1. `industrial-shed.webp` (1344×756, 16:9) — Clean Gujarat daylight industrial truss shed.
  2. `blue-steel-shed.webp` (1360×768, 16:9) — Daylight Royal Steel Blue structural frame.
  3. `campus-steelwork.webp` (1344×756, 16:9) — Authentic 4-storey Ahmedabad/Gandhinagar campus package.
  4. `raw-material-steel.webp` (1344×756, 16:9) — Symmetrical daylight cantilever pipe & hollow-section warehouse.
  5. `architectural-gate.webp` (1344×756, 16:9) — Clean heavy architectural steel gate & concrete portal.
  6. `steel-main-gate.webp` (1360×768, 16:9) — Structural I-beam portal double main gate.
  7. `geometric-compound-gate.webp` (1360×768, 16:9) — Symmetrical slate-blue square-bar compound gate.
  8. `steel-door-frame.webp` (1168×880, 4:3) — Clean architectural steel doorway surround & vertical grill panels.
  9. `custom-steel-channels.webp` (1168×880, 4:3) — Clean slotted MS channels on T-slot workshop bench.
- **Rejected Defective / Off-Brand Assets Replaced (16 Critical + 2 Polish = 18):**
  - `petrol-pump-shade.webp` — Nighttime dusk mood (breaks daylight system), ripped ceiling deck holes, garbled AI fuel pump logos.
  - `campus-walkway-shade.webp` — Warped Escher-like twisted steel roof trusses, distorted ladder & workers.
  - `hero-welding.webp` — Subject positioned behind left-aligned hero headline/CTA copy; large yellow overhead gantry crane violates `DESIGN.md` truth rules.
  - `balcony-railings.webp` — 3-panel AI collage pasted together with impossible floating stairs and crooked broken scrolls (used as About Hero!).
  - `entrance-canopies.webp` — 3-panel AI collage with white borders and floating beam connecting to nothing (used as Services Hero!).
  - `farmhouse-gazebo-pergola.webp` — Cropped European awning corner with floating angled beam & fake "KRO" logo (used as About main photo!).
  - `custom-welding-craft.webp` — European worker nibbling a sci-fi alien chrome sculpture (used in AboutSummary inset & Machinery!).
  - `parking-polycarbonate-shade.webp` — Japanese suburban porch architecture, not a Gujarat commercial/society steel parking shade.
  - `staircase-railing.webp` — Floating disconnected wood-wrapped SS handrails with broken wires sticking into walls (used in live Finish Swatch Picker!).
  - `warehouse-pipe-racks.webp` — Faint garbled micro-labels and "DKUNZE" yellow overhead gantry crane.
  - `quality-inspection.webp` — Digital vernier caliper gripping tapered gusset awkwardly at diagonal angle with blank screen & yellow crane.
  - `industrial-staircase.webp` — Crossing/disconnected wood handrails on mid-landing and nonsensical flight orientation.
  - `heavy-steel-door.webp` — Extreme zoom of gothic melted carved texture with alien glyphs and broken brass strip.
  - `mounting-brackets-work.webp` — Smooth plastic die-cast bracket with gibberish text ("smolg"), no visible welds, yellow crane.
  - `designer-window-grills.webp` — Broken floating asymmetrical bars not welded to outer window frame.
  - `school-window-grills.webp` — Diagonal black power cable cutting across foreground; lacks clear school/campus context.
  - `folding-door-frames.webp` — Sterile floating white e-commerce cutout inconsistent with environmental photography.
  - `window-grill.webp` — Catastrophic twisted, floating, disconnected projecting grill rods.

- **New 3D Fallback Asset (1):** `3d/mj-3d-shed-poster.webp` for WebGL-unavailable fallback in `SteelCADViewer.tsx`.

*(Note: 87 MB of unreferenced legacy folders remain untouched on disk and are documented as cleanup candidates separate from this art-direction pass.)*

---

## 2. Master Visual Moodboard & Photography Direction

| Dimension | Approved Direction | Avoid |
|---|---|---|
| **Industrial Environments** | Clean, well-lit Indian steel fabrication workshops (Nava Naroda / GIDC scale): painted structural columns, steel worktables, concrete floors, stacked IS-grade MS pipes/angles, daylight clerestory windows. | Mega shipyards, robotic automotive lines, massive yellow overhead gantry cranes, dirty cluttered floors. |
| **Welding Scenes** | Authentic Indian fabricator wearing auto-darkening welding helmet, heavy split-leather gloves, flame-retardant dark charcoal/navy jacket, active MIG/Arc weld on real MS I-beam/truss joint with natural ballistic orange-gold sparks and faint blue arc core. | Cartoon flames, superhero sparks, bare hands, unhelmeted faces looking at arc, futuristic plasma beams. |
| **Manufacturing Equipment** | Real everyday fabrication workshop tools: portable MIG/Arc welding machine, angle grinder, steel T-slot welding table, C-clamps, square rule, brushed stainless tape measure, vernier caliper, primer cans. | 12kW fiber laser claims, 250T CNC press brakes, robotic arms, fake branded machines. |
| **Metal Structures** | Crisp, mathematically straight IS-grade MS columns, triangulated roof trusses, SHS/RHS box-pipe pergolas & parking canopies, uniform welded square-bar safety window grills, straight channel staircases, continuous horizontal safety railings. | Warped/twisted beams, Escher stairs, disconnected bars, floating bolts, asymmetrical melted railings. |
| **Engineering & 3D Visuals** | Clean daylight isometric studio 3D PBR render matching `SteelCADViewer.tsx`: Royal Steel Blue `#1558B0` steel members, Safety Orange `#EA6A1A` accents, concrete plinth, crisp white-pill CAD feel, articulated safety-gear scale worker (white hard-hat, orange reflective vest). | Cyberpunk neon wireframes, dark black sci-fi voids, glowing holographic UI text. |
| **Lighting References** | **Daylight Architectural:** Crisp mid-morning / late-afternoon Gujarat sunlight, clean blue skies (`#E2ECF8`–`#5A94D6`), straight architectural shadows, balanced bounce light on soffits. **Workshop Dramatic:** Controlled contrast with daylight clerestory rim light + localized welding arc or warm task light. | Nighttime neon/blue-hour dusk everywhere, blown-out harsh glare, muddy yellow-green fluorescent cast. |
| **Material Textures** | Matte powder-coated charcoal steel (`#1E293B`), Royal Steel Blue industrial enamel (`#1558B0`), brushed satin SS 304/202, raw mill-scale mild steel with neat ground welds, hot-dip galvanized zinc spangle, clear/tinted polycarbonate twin-wall sheets, pale concrete & Indian sandstone/stucco masonry. | Plastic-smooth CGI steel, rusted crumbling scrap, glossy mirror-chrome sci-fi shapes. |
| **Photography Style** | Editorial commercial architectural & industrial photography shot on full-frame DSLR/mirrorless (`24mm–50mm` tilt-shift for structures to keep vertical lines parallel; `35mm–85mm` shallow DOF for craft/inspection). Natural grain, crisp sharpness across welds & bolt heads. | Multi-panel collages, white-background e-commerce cutouts, overly saturated HDR filters, tilt-shifted toy look. |
| **Colour Grading** | Neutral-cool balanced whites, deep slate charcoal shadows (`#0F172A`), faithful steel blues (`#1558B0`–`#475569`), restrained warm orange highlights (`#EA6A1A`) strictly from sparks, beam paint, or PPE. | Teal-and-orange Hollywood sludge, muted forest green/teal wash, sepia vintage filter, purple dusk tint. |
| **Composition References** | **Full-bleed Hero slides:** Subject weighted right (`55%–88%` horizontal) with clean calmer left negative space (`0%–45%`) for white headline/CTA readability over the `#0F172A` scrim. **Card / Showcase shots:** Single cohesive scene, level horizon, parallel verticals, breathing room around structure edges so `object-cover` crops cleanly across 16:9, 4:3, and mobile. | Collages, extreme macro crops that hide the product, busy subjects sitting right behind left-aligned headline text. |

### Tool Strategy & Execution Transparency
- **Recommended Industry Workflow Mapping (for future brand extensions):**
  - *Adobe Firefly Boards:* Moodboard assembly, colorway locking & commercial-safe background extensions.
  - *Krea / Midjourney v6.1+:* Atmospheric hero welding cinematography & architectural exterior studies.
  - *ChatGPT Images / Nano Banana:* Structurally accurate multi-constraint engineering photography & iterative defect fixes.
  - *Leonardo AI:* Controlled material textures & consistent industrial lighting sets.
- **Actual Generation Engine Used in This Workspace:** **Nano Banana (`image-generator` tool)** — all 19 newly created assets in this run are generated with Nano Banana, manually inspected frame-by-frame across all five Watcher roles, converted & optimized via `sharp 0.35.5` to WebP, and verified in a live headless browser at desktop, tablet, and mobile viewports.

---

## 3. Complete Visual Asset Inventory

Destination root: `frontend/public/assets/` (originals preserved safely in `frontend/art-direction/originals-backup/` and existing approved `/images/` untouched for SEO continuity).

| # | Section / Placement | Filename (`public/assets/...`) | Action | Aspect / Target Res | Visual Type | Negative Space / BG Req |
|---|---|---|---|---|---|---|
| 1 | Hero Slide 1 · Services · Gallery · Picker | `hero/mj-industrial-shed.webp` | Keep Original | 16:9 · 1344×756 | Daylight Photo | Open sky/concrete left side |
| 2 | Hero Slide 2 · CanopyScrollShowcase · ServiceStories · Services · Gallery · Picker | `hero/mj-petrol-pump-canopy.webp` | **Replace** | 16:9 · 1376×768+ | Daylight Photo | Right-weighted canopy; zero logos; clean left scrim zone |
| 3 | Hero Slide 3 · Services · Accordion · Gallery · Picker · DispatchDeck | `hero/mj-campus-walkway-shade.webp` | **Replace** | 16:9 · 1376×768+ | Daylight Photo | Right-weighted truss walkway & crew; left sky/wall calm |
| 4 | Hero Slide 4 · Gallery | `hero/mj-hero-welding.webp` | **Replace** | 16:9 · 1376×768+ | Cinematic Workshop Photo | Welder/arc right-center (~60–75% x); dark calm left side for text; NO gantry crane |
| 5 | About Page Hero · Gallery · Picker | `hero/mj-balcony-railings.webp` | **Replace** | 16:9 · 1376×768+ | Daylight Architectural Photo | Single wide shot, deep slate/charcoal & SS railings |
| 6 | Services Page Hero · Gallery · Picker | `hero/mj-entrance-canopies.webp` | **Replace** | 16:9 · 1376×768+ | Daylight Architectural Photo | Single wide welded steel & glass/polycarb canopy over doorway |
| 7 | About Main · ServiceStories Tab 4 · Accordion · Gallery · Picker | `about/mj-farmhouse-gazebo.webp` | **Replace** | 4:3 · 1200×900+ | Daylight Architectural Photo | Centered full steel gazebo/pergola on sunny Gujarat lawn |
| 8 | AboutSummary Inset · Services · Machinery · Gallery | `about/mj-custom-welding-craft.webp` | **Replace** | 16:9 · 1376×768+ | Workshop Editorial Photo | Real Indian craftsman finishing SS 304 frame joint |
| 9 | AboutSummary Main · Gallery | `about/mj-campus-steelwork.webp` | Keep Original | 16:9 · 1344×756 | Daylight Architectural Photo | Complete 4-storey institutional campus |
| 10 | ServiceStories Tab 1 · Gallery · DispatchDeck | `services/mj-blue-steel-shed.webp` | Keep Original | 16:9 · 1360×768 | Daylight Photo | Royal Steel Blue open-span frame |
| 11 | ServiceStories Tab 3 · Accordion · Gallery · Picker | `services/mj-parking-shade.webp` | **Replace** | 16:9 · 1376×768+ | Daylight Architectural Photo | Multi-bay Gujarat society/commercial steel carport shade |
| 12 | ServiceStories Story 03 (Interactive Finish Swatch Preview) · Gallery | `services/mj-staircase-railing.webp` | **Replace** | 4:3 · 1200×900+ | Daylight Architectural Photo | Neutral satin grey/SS staircase & railings on white walls (for clean CSS color tinting) |
| 13 | ServiceStories Story 04 · Services · Machinery · Gallery · Picker | `services/mj-warehouse-pipe-racks.webp` | **Replace (Polish)** | 16:9 · 1376×768+ | Daylight Warehouse Photo | Royal Blue uprights + Safety Orange beams, unlabeled MS pipes, NO gantry crane |
| 14 | ServiceStories Story 05 · Gallery · Picker · DispatchDeck | `services/mj-custom-steel-channels.webp` | Keep Original | 4:3 · 1168×880 | Workshop Editorial Photo | Slotted MS channels on T-slot table |
| 15 | ServiceStories Story 06 · Gallery | `services/mj-raw-material-steel.webp` | Keep Original | 16:9 · 1344×756 | Daylight Warehouse Photo | Symmetrical MS pipe & sheet cantilever racks |
| 16 | MachineryInfrastructure (Home/About/Services) · Gallery | `manufacturing/mj-quality-inspection.webp` | **Replace** | 16:9 · 1376×768+ | Workshop Editorial Photo | Proper caliper/steel square on welded MS gusset bracket, NO blank broken LCD, NO gantry crane |
| 17 | Services · Accordion · Gallery | `projects/mj-industrial-staircase.webp` | **Replace** | 4:3 · 1200×900+ | Daylight Architectural Photo | Structurally coherent multi-floor ISMC steel staircase |
| 18 | Accordion · Gallery | `projects/mj-heavy-steel-door.webp` | **Replace** | 16:9 · 1376×768+ | Daylight Architectural Photo | Full matte-charcoal welded MS safety entrance door & frame |
| 19 | Services · Gallery | `projects/mj-mounting-brackets.webp` | **Replace** | 4:3 · 1200×900+ | Industrial Detail Photo | Real welded & galvanized MS anchor gusset brackets with visible beads & hex bolts |
| 20 | Gallery (Home Featured Grid) | `projects/mj-architectural-gate.webp` | Keep Original | 16:9 · 1344×756 | Architectural Photo | Heavy slate cantilever portal gate |
| 21 | Services · ServiceStories Story 02 Front · Gallery | `projects/mj-steel-main-gate.webp` | Keep Original | 16:9 · 1360×768 | Architectural Photo | I-beam portal double main gate |
| 22 | Gallery Hero · Gallery · Picker | `projects/mj-steel-door-frame.webp` | Keep Original | 4:3 · 1168×880 | Architectural Photo | Bronze-patinated double doorway frame |
| 23 | Contact Hero · Machinery · Gallery · Picker · DispatchDeck | `projects/mj-geometric-compound-gate.webp` | Keep Original | 16:9 · 1360×768 | Architectural Photo | Symmetrical slate-blue square-bar gate |
| 24 | Gallery (Home Featured Grid) | `gallery/mj-designer-window-grills.webp` | **Replace** | 4:3 · 1200×900+ | Daylight Architectural Photo | Clean continuous welded geometric MS square-bar window grills |
| 25 | ServiceStories Story 02 Back · Gallery · Picker | `gallery/mj-school-window-grills.webp` | **Replace (Polish)** | 16:9 · 1376×768+ | Daylight Architectural Photo | Uniform multi-storey Gujarat school window grills, NO power cable |
| 26 | Gallery (Home Featured Grid) | `gallery/mj-folding-door-frames.webp` | **Replace** | 4:3 · 1200×900+ | Daylight Architectural Photo | Real installed matte-slate steel folding door frames opening to sunlit patio |
| 27 | Gallery | `gallery/mj-window-grill.webp` | **Replace** | 16:9 · 1376×768+ | Daylight Architectural Photo | Straight batch-fabricated projecting MS box window grills |
| 28 | SteelCADViewer WebGL Fallback | `3d/mj-3d-shed-poster.webp` | **New Asset** | 16:9 · 1376×768+ | 3D Studio PBR Render | Clean `#F4F7FC` studio plinth, Royal Blue shed, Orange accents, scale worker |
| 29 | Header & Footer Brand Logo | `/images/mj-logo-clean.webp` | Keep Untouched | 381×131 (2.91:1) | Transparent WebP Logo | Official MJ monogram |
| 30 | Open Graph / Social Card | `/images/mj-fabrication-og.jpg` | Keep Untouched | 1200×630 | JPEG Social Meta | Clean daylight steel shed OG card |
| 31 | Future Procedural Textures Slot | `textures/` | CSS/WebGL Handled | N/A | N/A | Drafting grid rendered in CSS; PBR steel reflections via Three.js `RoomEnvironment` |

---

## 4. Independent Quality Inspection Rubric (Five Separate Review Passes)

Each generated image is checked strictly and separately before approval:
1. **Art Direction Watcher:** Matches `DESIGN.md` Daylight Architectural Steel palette (`#FFFFFF`, `#0F172A`, `#1558B0`, `#EA6A1A` accents), Gujarat/India architectural authenticity, single cohesive photo (no collages/cutouts), and `DESIGN.md` truth rules (no gantry cranes, laser/CNC machines, or false certifications).
2. **Realism Watcher:** Anatomy, hands/fingers, welding PPE/helmet, straight structural steel geometry, continuous welded joints, real bolts/brackets, accurate shadows/perspective, natural welding sparks, zero garbled AI text/watermarks/logos.
3. **Composition Watcher:** Aspect ratio matches target container, focal subject balanced properly (right-weighted + left negative space on Hero slides), parallel vertical architectural lines, generous margins for `object-cover` cropping.
4. **UI Integration Watcher:** Inspected in live browser screenshots inside exact section container — text contrast over dark scrims, spark overlay origin alignment, CSS finish-tint preview behavior, no stretched/distorted/awkwardly cropped subjects.
5. **Responsive & Final QA Watcher:** Verified separately across Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`) — no CLS layout shifts, hero eager/priority loading, below-the-fold lazy loading, accurate descriptive `alt` text, WebP payload optimization.
