import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Palette, Layers } from "lucide-react";
import {
  DirectionalSlide,
  EASE_OUT,
  MagneticButton,
  RevealHeading,
  SlidingTabs,
  TACTILE_SPRING,
} from "../motion/IndustrialMotion";
import { ArchitecturalDivider } from "../motion/SectionTransitions";
import { GlareHover } from "../reactbits";

const SHED_TYPES = [
  {
    id: "factory",
    label: "Factory Shed",
    image: "/assets/services/mj-gidc-shed-erection.webp",
    title: "Industrial & Government Sheds",
    desc: "Wide open-span steel trusses built for factories, warehouses, and government depots — strong columns, proper drainage, and durable color-coated sheets.",
    specs: ["IS-grade MS columns & trusses", "Clear span designed for your plot", "Full guttering & sheet fitting"],
  },
  {
    id: "petrol",
    label: "Petrol Pump",
    image: "/assets/hero/mj-petrol-pump-canopy.webp",
    title: "Petrol Pump Canopy Shades",
    desc: "Heavy cantilevered structural steel canopies for highway and city fuel stations — bolted columns, ceiling deck sheets, and fascia framing built for Gujarat winds.",
    specs: ["Wide column-free fueling bays", "Clean fascia & lighting frame support", "Anti-rust primer & weather enamel"],
  },
  {
    id: "parking",
    label: "Parking Shade",
    image: "/assets/hero/mj-entrance-canopies.webp",
    title: "Parking & Campus Shades",
    desc: "Neat weather-protective steel frames with metal or polycarbonate roofing for offices, apartments, hospitals, schools, and commercial parking bays.",
    specs: ["Space-saving column layout", "Heat-reducing sheet options", "Primer + weather-proof enamel"],
  },
  {
    id: "gazebo",
    label: "Farm Gazebo",
    image: "/assets/about/mj-farmhouse-gazebo.webp",
    title: "Farmhouse Gazebos & Pergolas",
    desc: "Stylish powder-coated steel gazebos, sit-out pavilions, and terrace pergolas tailored for farmhouses, bungalow gardens, resorts, and rooftop spaces.",
    specs: ["SHS/RHS box-pipe clean joints", "Side shade & pergola louver options", "Weather-sealed matte finish"],
  },
];

const FINISH_SWATCHES = [
  {
    id: "charcoal",
    name: "Matte Charcoal",
    hex: "#1E293B",
    tint: "rgba(15, 23, 42, 0.52)",
    blend: "multiply" as const,
    filter: "grayscale(0.65) contrast(1.12) brightness(0.86)",
    railStroke: "#1E293B",
    railHighlight: "#475569",
    note: "Most popular for modern window grills, campus gates & exterior railings.",
  },
  {
    id: "royal",
    name: "Royal Steel Blue",
    hex: "#1558B0",
    tint: "rgba(21, 88, 176, 0.56)",
    blend: "color" as const,
    filter: "saturate(1.15) contrast(1.06) brightness(0.95)",
    railStroke: "#1558B0",
    railHighlight: "#60A5FA",
    note: "Clean vibrant finish used on shed trusses, warehouse rack frames & doors.",
  },
  {
    id: "ss",
    name: "Brushed Stainless",
    hex: "#CBD5E1",
    tint: "rgba(226, 232, 240, 0.34)",
    blend: "screen" as const,
    filter: "grayscale(0.92) contrast(1.08) brightness(1.06)",
    railStroke: "#94A3B8",
    railHighlight: "#F1F5F9",
    note: "Rust-free SS 304/202 look for staircases, hospitals & indoor handrails.",
  },
  {
    id: "orange",
    name: "Safety Orange",
    hex: "#EA6A1A",
    tint: "rgba(234, 106, 26, 0.5)",
    blend: "color" as const,
    filter: "saturate(1.22) contrast(1.06) brightness(0.98)",
    railStroke: "#EA6A1A",
    railHighlight: "#FDBA74",
    note: "High-visibility finish for warehouse rack beams & industrial guardrails.",
  },
  {
    id: "grey",
    name: "Industrial Grey",
    hex: "#64748B",
    tint: "rgba(100, 116, 139, 0.42)",
    blend: "color" as const,
    filter: "grayscale(0.82) contrast(1.05) brightness(0.96)",
    railStroke: "#475569",
    railHighlight: "#94A3B8",
    note: "Classic practical coating for heavy factory doors, frames & service sheds.",
  },
];

export const ServiceStories = () => {
  const [shedIdx, setShedIdx] = useState(0);
  const [shedDir, setShedDir] = useState(1);
  const [finish, setFinish] = useState(FINISH_SWATCHES[0]);
  const [rackTiers, setRackTiers] = useState<2 | 3 | 4>(3);

  const shouldReduce = useReducedMotion();
  const collageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: collageScroll } = useScroll({
    target: collageRef,
    offset: ["start end", "end start"],
  });
  const colBackY = useTransform(collageScroll, [0, 1], [16, -16]);
  const colFrontY = useTransform(collageScroll, [0, 1], [22, -22]);

  const shed = SHED_TYPES[shedIdx];

  return (
    <section id="services" className="relative bg-[#F4F7FC] overflow-x-clip scroll-mt-24">
      <ArchitecturalDivider
        topColor="#FFFFFF"
        bottomColor="#F4F7FC"
        variant="slant-right"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 space-y-24 lg:space-y-32">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
              What We Build
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
              <RevealHeading>Every Service Has Its Own Craft</RevealHeading>
            </h2>
            <p className="text-base text-[#475569] leading-relaxed">
              Clear details, real materials, and honest finishing — built to fit your site in Ahmedabad, Gandhinagar &amp; Gujarat.
            </p>
          </div>
          <MagneticButton className="self-start lg:self-end">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#CBD5E1] hover:border-[#1558B0] hover:text-[#1558B0] text-[#0F172A] text-sm font-bold shadow-sm transition-colors"
            >
              Full Service Details <ArrowRight className="w-4 h-4" />
            </Link>
          </MagneticButton>
        </div>

        {/* STORY 01 — Panoramic Shed & Shade Switcher */}
        <div className="bg-white border border-[#DDE5F0] rounded-3xl overflow-hidden shadow-md grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-[#0F172A]">
            <DirectionalSlide slideKey={shed.id} direction={shedDir} className="w-full h-full">
              <img
                src={shed.image}
                alt={shed.title}
                className="w-full h-full object-cover"
              />
            </DirectionalSlide>
            <span className="absolute top-5 left-5 px-3.5 py-1.5 rounded-full bg-[#C2410C] text-white text-xs font-bold shadow-md">
              01 · Most Requested
            </span>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between gap-7">
            <div className="space-y-5">
              <SlidingTabs
                items={SHED_TYPES.map((s) => ({ id: s.id, label: s.label }))}
                activeId={shed.id}
                onChange={(id) => {
                  const next = SHED_TYPES.findIndex((s) => s.id === id);
                  if (next === -1 || next === shedIdx) return;
                  setShedDir(next > shedIdx ? 1 : -1);
                  setShedIdx(next);
                }}
                layoutId="shed-story-tabs"
                variant="light"
                ariaLabel="Switch shade and canopy type"
              />

              <DirectionalSlide slideKey={shed.id} direction={shedDir} className="space-y-3">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                  {shed.title}
                </h3>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {shed.desc}
                </p>
                <ul className="space-y-2.5 pt-2">
                  {shed.specs.map((sp) => (
                    <li key={sp} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                      <CheckCircle2 className="w-4 h-4 text-[#1558B0] shrink-0 mt-0.5" />
                      <span>{sp}</span>
                    </li>
                  ))}
                </ul>
              </DirectionalSlide>
            </div>

            <div className="pt-5 border-t border-[#EDF2F7] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">
                Typical time: 10–30 days
              </span>
              <Link
                to="/contact?scope=Sheds%20%26%20Shades"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1558B0] hover:text-[#C2410C] transition-colors"
              >
                Get Shed Quote <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* STORY 02 — Layered Parallax Photo Collage (Doors, Windows, Grills & Gates) */}
        <div ref={collageRef} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
              02 · Builder &amp; Campus Packages
            </span>
            <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight">
              Doors, Windows, Safety Grills &amp; Main Gates
            </h3>
            <p className="text-base text-[#475569] leading-relaxed">
              We take complete multi-floor building, school, AMC/GMC &amp; campus contracts — matching every window grill, safety door, entrance canopy, and compound main gate under one neat standard.
            </p>
            <ul className="space-y-3">
              {[
                "Full building & society window grilling batches",
                "Heavy MS/SS steel doors, frames & security gates",
                "Sliding & cantilever gates with neat powder coating",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm font-medium text-[#0F172A]">
                  <CheckCircle2 className="w-4 h-4 text-[#1558B0] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <MagneticButton>
                <Link
                  to="/contact?scope=Doors%2C%20Windows%20%26%20Grills"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white text-sm font-bold shadow-sm transition-colors"
                >
                  Plan Building Steelwork <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticButton>
            </div>
          </div>

          <div className="lg:col-span-7 relative pb-16 sm:pb-20 order-1 lg:order-2">
            <motion.div
              style={shouldReduce ? undefined : { y: colBackY }}
              className="w-[88%] rounded-3xl overflow-hidden shadow-xl border border-[#DDE5F0] aspect-[16/10] bg-white"
            >
              <img
                src="/assets/gallery/mj-school-window-grills.webp"
                alt="Multi-storey school and residential safety window grills"
                width={1360}
                height={768}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </motion.div>

            <motion.div
              style={shouldReduce ? undefined : { y: colFrontY }}
              className="absolute bottom-0 right-0 w-[56%] sm:w-[48%] rounded-2xl overflow-hidden shadow-2xl border-4 border-[#F4F7FC] aspect-[16/10] bg-white"
            >
              <img
                src="/assets/projects/mj-indian-compound-gate.webp"
                alt="Heavy steel I-beam portal double main compound gate"
                width={1360}
                height={768}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>
        </div>

        {/* STORY 03 — Railing & Staircase Spread + Interactive Finish Swatches */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl overflow-hidden shadow-xl border border-[#DDE5F0] bg-white">
              {/* Live color-tinted staircase & railing preview */}
              <div className="relative aspect-[4/3] overflow-hidden bg-[#0F172A]">
                <img
                  src="/assets/projects/mj-balcony-railings-detail.webp"
                  alt={`Heavy mild steel balcony and safety railings preview in ${finish.name}`}
                  width={1280}
                  height={720}
                  loading="lazy"
                  className="w-full h-full object-cover transition-all duration-500"
                  style={{ filter: finish.filter }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-all duration-500"
                  style={{
                    backgroundColor: finish.tint,
                    mixBlendMode: finish.blend,
                  }}
                />
                <span className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 text-[#0F172A] text-xs font-bold shadow-md">
                  <span
                    className="w-3 h-3 rounded-full border border-black/15 transition-colors duration-300"
                    style={{ backgroundColor: finish.hex }}
                  />
                  {finish.name}
                </span>
              </div>

              {/* Crisp live powder-coated steel railing bar sample */}
              <div className="bg-[#F4F7FC] border-t border-[#DDE5F0] px-4 py-3">
                <svg viewBox="0 0 360 56" className="w-full h-12" role="img" aria-label={`${finish.name} painted steel railing bar sample`}>
                  <defs>
                    <linearGradient id={`rail-${finish.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={finish.railHighlight} />
                      <stop offset="45%" stopColor={finish.railStroke} />
                      <stop offset="100%" stopColor={finish.railStroke} stopOpacity="0.92" />
                    </linearGradient>
                  </defs>
                  {/* Top handrail pipe */}
                  <rect x="10" y="8" width="340" height="10" rx="5" fill={`url(#rail-${finish.id})`} />
                  {/* Vertical balusters */}
                  {[36, 78, 120, 162, 204, 246, 288, 324].map((x) => (
                    <rect key={x} x={x} y="16" width="8" height="32" rx="1.5" fill={finish.railStroke} />
                  ))}
                  {/* Bottom bar */}
                  <rect x="10" y="44" width="340" height="7" rx="2" fill={finish.railStroke} />
                  {/* Subtle metallic specular line */}
                  <line x1="18" y1="11" x2="342" y2="11" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
                </svg>
              </div>

              <div className="bg-white border-t border-[#EDF2F7] p-4 flex items-start gap-3">
                <span
                  className="w-9 h-9 rounded-xl border border-black/15 shrink-0 transition-colors duration-300 mt-0.5"
                  style={{ backgroundColor: finish.hex }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A]">
                    Live finish preview: {finish.name}
                  </div>
                  <div className="text-xs text-[#475569] leading-relaxed mt-0.5">
                    {finish.note}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
              03 · Safety &amp; Architecture
            </span>
            <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight">
              Heavy Railings &amp; Steel Staircases
            </h3>
            <p className="text-base text-[#475569] leading-relaxed">
              Balcony railings, corridor safety rails, industrial catwalks, and full steel staircases built in MS or stainless steel (SS 202 / 304) with smooth ground welds.
            </p>

            {/* Interactive Finish Swatch Picker */}
            <div className="bg-white border border-[#DDE5F0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                <Palette className="w-4 h-4 text-[#1558B0]" />
                Tap a popular steel finish color
              </div>
              <div className="flex flex-wrap gap-2.5">
                {FINISH_SWATCHES.map((sw) => {
                  const active = sw.id === finish.id;
                  return (
                    <motion.button
                      key={sw.id}
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      transition={TACTILE_SPRING}
                      onClick={() => setFinish(sw)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        active
                          ? "border-[#1558B0] bg-[#EAF2FD] text-[#1558B0]"
                          : "border-[#DDE5F0] bg-[#F8FAFC] text-[#334155] hover:border-[#94A3B8]"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: sw.hex }}
                      />
                      {sw.name}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <Link
              to="/contact?scope=Railings%20%26%20Staircases"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#1558B0] hover:text-[#C2410C] transition-colors"
            >
              Ask for railing &amp; stair rate <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* STORY 04 — Interactive Warehouse Storage Rack Configurator */}
        <div className="bg-white border border-[#DDE5F0] rounded-3xl shadow-md overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-8 sm:p-10 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFF3EB] text-[#C2410C] text-xs font-bold">
                04 · Warehouses &amp; Godowns
              </span>
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight">
                Industrial Storage Racks
              </h3>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Custom-sized pallet racks, pipe cantilever racks, and slotted-angle shelving braced for everyday factory loading. Choose shelf tiers below to preview height beside a 5 ft 9 in worker.
              </p>

              {/* Interactive Tier Switcher */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Layers className="w-4 h-4 text-[#1558B0] mr-1" />
                {([2, 3, 4] as const).map((tiers) => (
                  <motion.button
                    key={tiers}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={TACTILE_SPRING}
                    onClick={() => setRackTiers(tiers)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      rackTiers === tiers
                        ? "bg-[#1558B0] border-[#1558B0] text-white"
                        : "bg-[#F4F7FC] border-[#DDE5F0] text-[#334155] hover:border-[#1558B0]"
                    }`}
                  >
                    {tiers} Tiers
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Live SVG Rack Elevation w/ Human Scale Figure */}
            <div className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-5">
              <svg viewBox="0 0 380 194" className="w-full h-auto" role="img" aria-label="Interactive warehouse rack elevation">
                <line x1="20" y1="162" x2="360" y2="162" stroke="#94A3B8" strokeWidth="2" />
                <g fill="#EA6A1A" opacity="0.9">
                  <circle cx="58" cy="100" r="7" />
                  <rect x="49" y="109" width="18" height="28" rx="4" />
                  <rect x="50" y="137" width="7" height="25" rx="2" />
                  <rect x="59" y="137" width="7" height="25" rx="2" />
                </g>
                <text x="58" y="182" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="600">
                  5′9″ person
                </text>

                {(() => {
                  const topY = rackTiers === 2 ? 92 : rackTiers === 3 ? 58 : 26;
                  const xs = [115, 225, 335];
                  const shelfYs = Array.from({ length: rackTiers }, (_, i) => {
                    const span = 148 - topY;
                    return topY + (span / rackTiers) * (i + 1);
                  });
                  return (
                    <>
                      {xs.map((x) => (
                        <rect key={x} x={x - 3.5} y={topY - 6} width="7" height={168 - topY} fill="#1558B0" rx="1" />
                      ))}
                      {shelfYs.map((y, idx) => (
                        <g key={`${rackTiers}-${idx}`}>
                          <motion.rect
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 0.35, ease: EASE_OUT }}
                            x="112" y={y - 4} width="226" height="7" fill="#EA6A1A" rx="1"
                          />
                          <rect x="132" y={y - 20} width="40" height="16" fill="#CBD5E1" rx="2" />
                          <rect x="242" y={y - 20} width="46" height="16" fill="#94A3B8" rx="2" />
                        </g>
                      ))}
                      <text x="225" y="182" textAnchor="middle" fontSize="10" fill="#1558B0" fontWeight="700">
                        {rackTiers}-Tier Rack · Approx. {(rackTiers * 1.1 + 0.3).toFixed(1)} m height
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[280px] overflow-hidden bg-[#0F172A]">
            <GlareHover className="w-full h-full">
              <img
                src="/assets/services/mj-warehouse-racks-india.webp"
                alt="Heavy-duty warehouse MS pipe and hollow section storage racks"
                width={1376}
                height={768}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </GlareHover>
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1.5 rounded-full bg-white/95 text-[#0F172A] text-xs font-bold shadow-md">
                Custom bay sizes &amp; colors
              </span>
              <Link
                to={`/contact?scope=${encodeURIComponent(`${rackTiers}-Tier Warehouse Storage Racks`)}`}
                className="px-4 py-2 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-bold shadow-md transition-colors"
              >
                Quote {rackTiers}-Tier Rack →
              </Link>
            </div>
          </div>
        </div>

        {/* STORIES 05 & 06 — Custom Fabrication & Local Steel Sourcing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-[#DDE5F0] rounded-3xl overflow-hidden shadow-sm flex flex-col">
            <GlareHover className="h-52">
              <img
                src="/assets/services/mj-custom-steel-channels.webp"
                alt="Custom fabricated steel channels and brackets on workbench beside blueprint"
                width={1168}
                height={880}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </GlareHover>
            <div className="p-8 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-[#1558B0]">05 · Custom Jobs</span>
                <h3 className="font-display text-2xl font-extrabold text-[#0F172A]">
                  Custom Welded Frames &amp; Production
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Machine bases, trolleys, guards, brackets, and repeat batch orders made in-house — with local Ahmedabad GIDC partner support for CNC laser cutting, bending, or zinc coating whenever needed.
                </p>
              </div>
              <Link
                to="/contact?scope=Custom%20Welded%20Work"
                className="inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-[#1558B0] hover:text-[#EA6A1A]"
              >
                Send a sample or drawing <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-white border border-[#DDE5F0] rounded-3xl overflow-hidden shadow-sm flex flex-col">
            <GlareHover className="h-52">
              <img
                src="/assets/services/mj-raw-material-steel.webp"
                alt="IS-standard steel pipe and section bundles stocked for sourcing"
                width={1344}
                height={756}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </GlareHover>
            <div className="p-8 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-[#C2410C]">06 · Local Vendor Support</span>
                <h3 className="font-display text-2xl font-extrabold text-[#0F172A]">
                  Verified Local Steel Sourcing
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  IS-standard MS &amp; SS pipes, hollow sections, angles, channels, and sheets sourced from trusted Ahmedabad &amp; Gujarat dealers — verified for thickness and cut to reduce wastage.
                </p>
              </div>
              <Link
                to="/contact?scope=Local%20Steel%20Sourcing"
                className="inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-[#1558B0] hover:text-[#EA6A1A]"
              >
                Ask current material rate <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ArchitecturalDivider
        topColor="#F4F7FC"
        bottomColor="#FFFFFF"
        variant="truss-peak"
      />
    </section>
  );
};
