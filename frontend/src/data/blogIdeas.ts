export interface BlogIdea {
  title: string;
  category: string;
  excerpt: string;
  imagePrompt: string;
  suggestedImage: string;
  content: string;
}

export const BLOG_CATEGORIES = [
  "Steel Fabrication",
  "Industrial Design & CAD",
  "Houston, TX Insights",
  "Dallas–Fort Worth Insights",
  "Coatings & Finishing",
  "Warehouse Racks",
  "Export & Packing",
  "Workshop Updates",
] as const;

export const WORKSHOP_PHOTO_CHOICES: Array<{ label: string; url: string }> = [
  { label: "Industrial Shed Frame", url: "/assets/services/mj-gidc-shed-erection.webp" },
  { label: "Wide-Span Shed Hero", url: "/assets/hero/mj-industrial-shed.webp" },
  { label: "Houston Industrial Bay", url: "/assets/hero/mj-houston-industrial.webp" },
  { label: "DFW Commercial Canopy", url: "/assets/hero/mj-dfw-commercial.webp" },
  { label: "Custom Steel Channels", url: "/assets/services/mj-custom-steel-channels.webp" },
  { label: "Warehouse Storage Racks", url: "/assets/services/mj-warehouse-racks-india.webp" },
  { label: "Petrol Pump Canopy", url: "/assets/hero/mj-petrol-pump-canopy.webp" },
  { label: "Entrance Canopies", url: "/assets/hero/mj-entrance-canopies.webp" },
  { label: "MS Staircase & Railing", url: "/assets/gallery/mj-ms-staircase-railing.webp" },
  { label: "Balcony Railings Detail", url: "/assets/projects/mj-balcony-railings-detail.webp" },
  { label: "Compound Sliding Gate", url: "/assets/projects/mj-indian-compound-gate.webp" },
  { label: "Farmhouse Gazebo", url: "/assets/about/mj-farmhouse-gazebo.webp" },
];

export const DAILY_BLOG_IDEAS: BlogIdea[] = [
  {
    title: "From CAD Drawing to Welded Steel: How D&K Scientific and MJ Fabrication Work Together",
    category: "Industrial Design & CAD",
    excerpt:
      "A clear look at how industrial design, 2D/3D CAD modeling, and steel fabrication stay aligned when engineering and manufacturing work side by side.",
    imagePrompt:
      "Photorealistic editorial wide shot of a clean steel fabrication planning desk beside a modern workshop bay: laptop displaying a clean 3D structural steel CAD frame, printed engineering blueprints with callouts, steel calipers, and welded mild steel bracket sample in soft natural daylight, neutral dark navy and warm steel tones, no text watermarks, 16:9.",
    suggestedImage: "/assets/services/mj-custom-steel-channels.webp",
    content: `Clean fabrication starts long before steel is cut. In our two-company workflow, D&K Scientific handles industrial design, 2D/3D CAD modeling, and drafting, while MJ Fabrication turns those approved drawings into welded steelwork at our Ahmedabad, India workshop.

## Why Separate Design & Manufacturing Checks Matter
- Drawing errors caught in CAD cost minutes to fix instead of hours in steel rework.
- Hole alignments, bolt clearances, and weld access are verified before material cutting.
- Both Imperial (in / ft) and Metric (mm / m) drawings can be reviewed cleanly prior to quoting.

## Ready to Review Your Drawing?
[Optional: Add 1–2 sentences about a recent real CAD or bracket job from your workshop.]

Share your STEP, DWG, DXF, or PDF drawings with our team for a practical scope review.`,
  },
  {
    title: "Red-Oxide Primer vs. Galvanizing vs. Powder Coating for Steel Structures",
    category: "Coatings & Finishing",
    excerpt:
      "Comparing common protective coatings for industrial sheds, canopies, railings, and outdoor structural steel in humid and commercial environments.",
    imagePrompt:
      "Photorealistic close-up industrial photograph comparing freshly primed dark red-oxide structural steel beam, galvanized matte silver steel section, and clean charcoal powder-coated steel railing tube side by side on a fabrication workbench, crisp workshop lighting, shallow depth of field, no text, 16:9.",
    suggestedImage: "/assets/hero/mj-industrial-shed.webp",
    content: `Choosing the right finish protects welded steel from rust, weather, and handling wear—especially for outdoor canopies, racks, and projects exposed to humid conditions like Greater Houston.

## Common Finish Options
- **Red-oxide or zinc-rich primer:** Cost-effective base protection before final site painting.
- **Industrial enamel / spray finish:** Smooth color coat suited for covered structures and frames.
- **Hot-dip galvanizing (partner):** Thick zinc coating ideal for long-term outdoor exposure.
- **Powder coating (partner):** Clean, uniform finish suited for railings, gates, and commercial steelwork.

## What to Note on Your RFQ
Always list your site environment (indoor, outdoor, coastal/humid) and desired coating thickness when requesting a quote.

[Optional: Share which coating your workshop used on a recent shed, gate, or canopy project.]`,
  },
  {
    title: "Preparing a Clean RFQ for Custom Steel & Metal Fabrication (US Buyer Checklist)",
    category: "Houston, TX Insights",
    excerpt:
      "What Houston contractors and industrial buyers should include in an RFQ so offshore steel fabrication quotes stay accurate and fast.",
    imagePrompt:
      "Photorealistic wide architectural shot of fabricated structural steel portal frames and bolted steel plates stacked neatly inside a clean modern metal fabrication workshop, golden late-afternoon light entering bay doors, crisp industrial realism, no logos or text, 16:9.",
    suggestedImage: "/assets/hero/mj-houston-industrial.webp",
    content: `Whether you are sourcing brackets, slotted channels, storage racks, or bolted steel frames from India for a Greater Houston project, a clear RFQ speeds up scope review.

## Quick 6-Item RFQ Checklist
1. **Drawings or sketches:** STEP/STP, DWG, DXF, PDF, or dimensioned photos.
2. **Unit system:** Confirm Imperial (in / ft) or Metric (mm / m).
3. **Material spec:** Plate thickness, tube/channel/beam size, and steel grade.
4. **Quantities:** One-off prototype or repeat batch quantity.
5. **Surface finish:** Bare, primed, painted, powder-coated, or galvanized.
6. **Packing preference:** Bolted flat-pack, palletized, or crated for freight forwarder pickup.

MJ Fabrication manufactures in Ahmedabad, Gujarat, India (no Texas office or warehouse claimed), and final US PE stamps and site installation remain with your local Texas engineer and contractor.`,
  },
  {
    title: "Bolted Flat-Pack Steel Canopies & Frames for Commercial Sites",
    category: "Dallas–Fort Worth Insights",
    excerpt:
      "Why bolted modular steel assemblies simplify transport, surface finishing, and site erection for commercial canopies and metal building frames.",
    imagePrompt:
      "Photorealistic dusk architectural photograph of a clean modern commercial building entrance with a dark charcoal bolted structural steel canopy and warm subtle architectural soffit lighting, crisp steel gusset plates and fasteners visible, realistic photography, no text, 16:9.",
    suggestedImage: "/assets/hero/mj-dfw-commercial.webp",
    content: `Large welded canopies and frames are hard to ship in one piece. Designing assemblies as bolted modular sections makes both protective packing and site installation much smoother.

## Benefits of Bolted Modular Assemblies
- **Cleaner transport:** Columns, trusses, and purlins pack flat instead of shipping empty air.
- **Easier coating:** Individual parts receive uniform primer, paint, or galvanizing.
- **Simpler field assembly:** Match-marked bolt holes let local contractors erect sections faster.

[Optional: Mention a real canopy, walkway shade, or parking shelter your team built recently.]

If you are planning a commercial canopy or steel framing project in Dallas–Fort Worth, send your drawings to review modular fabrication options.`,
  },
  {
    title: "How to Choose Heavy-Duty Warehouse Storage Racks for Pipes & Steel Stock",
    category: "Warehouse Racks",
    excerpt:
      "Practical layout tips for cantilever pipe racks, braced storage bays, and mild steel framing in industrial warehouses and yards.",
    imagePrompt:
      "Photorealistic wide interior shot of an organized industrial warehouse featuring heavy-duty painted steel cantilever storage racks neatly holding steel pipes and square tubing, clean concrete floor, bright skylight lighting, realistic industrial photography, no text, 16:9.",
    suggestedImage: "/assets/services/mj-warehouse-racks-india.webp",
    content: `Good warehouse racking protects inventory, frees floor space, and keeps handling safe.

## Key Details to Define Before Fabrication
- **Load per arm or bay:** Actual weight of stored steel, pallets, or parts.
- **Length & clearance:** Longest pipe/bundle length plus forklift aisle space.
- **Base anchoring:** Concrete floor thickness and anchor bolt layout.
- **Indoor vs. outdoor use:** Selects primer/enamel vs. galvanized protection.

[Optional: Note the dimensions or capacity of a real storage rack built at your Ahmedabad workshop.]

Need custom steel racks built to your warehouse floor plan? Send rough dimensions in feet/inches or millimeters for an estimate.`,
  },
  {
    title: "Custom Brackets, Base Plates & Slotted Channels: What We Check Before Welding",
    category: "Steel Fabrication",
    excerpt:
      "Inside our fit-up and inspection basics for custom welded mild steel brackets, channels, and structural sub-assemblies.",
    imagePrompt:
      "Photorealistic close-up photograph of precision-drilled slotted mild steel channels, welded base plates, and heavy mounting brackets neatly arranged on a clean steel welding table, subtle metallic reflections, soft studio workshop lighting, no text, 16:9.",
    suggestedImage: "/assets/services/mj-custom-steel-channels.webp",
    content: `Repeat structural brackets and base plates have to line up cleanly when they reach the job site. A quick pre-weld check avoids misaligned holes and costly rework.

## Pre-Weld Workshop Checks
- Plate flatness and edge deburring after cutting
- Hole-to-hole center distances checked against the drawing
- Squareness and tack-weld fit-up before final welding
- Clean slag removal and wire brushing prior to primer coat

[Optional: Add 1–2 lines about a recent batch of brackets, plates, or channels.]

Share your CAD file (STEP / DWG / DXF / PDF) if you need repeatable welded mild steel components.`,
  },
  {
    title: "Export Packing Basics for Fabricated Steel Sub-Assemblies from India",
    category: "Export & Packing",
    excerpt:
      "How bolted flat-packing, edge protection, part labeling, and moisture-aware preparation protect steelwork during long-distance transit.",
    imagePrompt:
      "Photorealistic industrial logistics photograph of neatly bundled and crated coated steel structural brackets and bolted framing parts strapped securely onto heavy wooden export pallets inside a clean dispatch bay, natural daylight, no text or brand logos, 16:9.",
    suggestedImage: "/assets/hero/mj-industrial-shed.webp",
    content: `Good fabrication is only half the job—parts need to arrive undamaged and easy to identify when unloaded.

## Practical Packing & Coordination Steps
- **Dry, cured coatings** before strapping or wrapping to prevent surface marks.
- **Bundle & tag matching parts** clearly against the assembly drawing list.
- **Edge & thread protection** on heavy plates, flanges, and bolted joints.
- **Freight forwarder coordination:** Packing lists and weights confirmed for your nominated logistics partner.

All manufacturing is completed in Ahmedabad, Gujarat, India. Commercial shipping terms (Ex-Works, FOB, etc.) are agreed per RFQ prior to production.`,
  },
  {
    title: "Shop Note: Exterior Steel Staircases & Safety Railings Built for Daily Use",
    category: "Workshop Updates",
    excerpt:
      "Key fabrication details that keep outdoor mild steel staircases, guardrails, and balcony railings sturdy, straight, and low-maintenance.",
    imagePrompt:
      "Photorealistic architectural photograph of a newly installed exterior dark grey mild steel staircase with clean continuous handrail welds, crisp tread alignment, and bright daylight against a neutral modern building facade, no text, 16:9.",
    suggestedImage: "/assets/gallery/mj-ms-staircase-railing.webp",
    content: `Staircases and safety railings take heavy daily use, so alignment and weld quality show immediately.

## Details We Focus On
- Consistent riser height and tread depth across the full flight
- Clean, smooth handrail joints free of sharp edges
- Proper baseplate gussets and wall/slab anchoring points
- Full primer coat covering underside joints before topcoat painting

[Optional: Share the location, floor height, or finish from a real staircase or railing project completed by your team.]

Need commercial railings, guardrails, or stairs fabricated to drawing? Reach out with your dimensions or PDF sketches.`,
  },
  {
    title: "Why Right-Gauge Steel Matters in Industrial Sheds & Metal Buildings",
    category: "Steel Fabrication",
    excerpt:
      "Understanding why correct beam, purlin, and plate thickness beats under-built structures in long-term strength and safety.",
    imagePrompt:
      "Photorealistic wide interior view looking up at a clean, newly erected wide-span mild steel portal frame industrial shed with roof trusses and purlins under clear daylight, architectural precision, no text, 16:9.",
    suggestedImage: "/assets/services/mj-gidc-shed-erection.webp",
    content: `When comparing steel fabrication quotes, the lowest price often hides thinner steel sections or lighter plate thicknesses.

## What to Compare Across Quotes
- Actual steel section sizes (column, rafter, purlin, truss)
- Base plate thickness and anchor bolt specs
- Coating prep (wire brushed + primer vs. bare weld)
- Clear scope of hardware, bolts, and packing included

[Optional: Mention one real industrial shed build or steel specification your workshop fabricated recently.]

Always compare quotes against the exact bill of materials and engineering drawing—not just lump-sum totals.`,
  },
  {
    title: "2D Drafting vs. 3D CAD Models: Which File Should You Send for a Quote?",
    category: "Industrial Design & CAD",
    excerpt:
      "A simple guide to sending PDF, DWG, DXF, or STEP files so engineers and fabricators can quote and build without guesswork.",
    imagePrompt:
      "Photorealistic clean studio photograph showing an angled laptop with a 3D CAD steel weldment assembly next to a printed 2D dimensioned engineering blueprint and a steel sample bracket on a matte light grey desk, soft diffused light, no text, 16:9.",
    suggestedImage: "/assets/hero/mj-entrance-canopies.webp",
    content: `You do not need every CAD format to start a steel fabrication conversation—sending the right view for your stage saves time.

## Best File Formats by Stage
- **Budget / Feasibility:** PDF drawing, annotated photo, or rough sketch with key dimensions.
- **Accurate Quote & Cut List:** DWG, DXF, or STEP/STP 3D model with material grades and quantities.
- **Need CAD Help?** Our sister firm **D&K Scientific** supports 2D drafting, 3D modeling, and technical development before manufacturing begins at MJ Fabrication.

Use our online quote form to select Imperial (in / ft) or Metric (mm / m) and tick the CAD format you have ready.`,
  },
];

export function slugifyClient(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}
