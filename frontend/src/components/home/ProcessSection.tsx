import { useRef, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import {
  FileText,
  Ruler,
  Truck,
  Hammer,
  Palette,
  CheckCircle2,
} from "lucide-react";
import { RevealHeading } from "../motion/IndustrialMotion";

const STAGES = [
  {
    step: 1,
    title: "Requirement Discussion",
    desc: "Call or WhatsApp a photo and approximate site size — shed, grills, railings, doors, or racks.",
    icon: FileText,
    visualCaption: "Stage 1 · Rough sketch & site requirement",
  },
  {
    step: 2,
    title: "Site Measurement & Plan",
    desc: "We measure your Ahmedabad / Gandhinagar site and share a clear written quote with material & finish details.",
    icon: Ruler,
    visualCaption: "Stage 2 · Measured blueprint layout",
  },
  {
    step: 3,
    title: "Local Steel Sourcing",
    desc: "Fresh IS-grade pipes, box sections, angles, and sheets ordered from trusted local Ahmedabad dealers.",
    icon: Truck,
    visualCaption: "Stage 3 · Columns & primary steel frame ready",
  },
  {
    step: 4,
    title: "Cutting, Welding & Assembly",
    desc: "Skilled workshop welding, squareness checking, and sturdy truss/frame fit-up in Nava Naroda.",
    icon: Hammer,
    visualCaption: "Stage 4 · Welded truss & purlin structure",
  },
  {
    step: 5,
    title: "Partner Finishing & Coating",
    desc: "Anti-rust primer & enamel in-house, or oven powder coating / CNC patterns via local GIDC vendor partners.",
    icon: Palette,
    visualCaption: "Stage 5 · Protective coating & color finish",
  },
  {
    step: 6,
    title: "Quality Check & Site Fitting",
    desc: "Final inspection, safe delivery, neat on-site installation, alignment check, and touch-up paint.",
    icon: CheckCircle2,
    visualCaption: "Stage 6 · Finished, shaded & ready to use",
  },
];

/** Progressive SVG Steel Shed Transformation synced to active stage (1..6) */
const ProgressiveShedSVG = ({ stage }: { stage: number }) => (
  <svg viewBox="0 0 460 280" className="w-full h-auto" role="img" aria-label={`Steel structure progress stage ${stage}`}>
    {/* Ground slab */}
    <line x1="24" y1="224" x2="436" y2="224" stroke="#94A3B8" strokeWidth="2.5" />
    {stage >= 6 && (
      <motion.rect
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        x="38" y="218" width="384" height="8" fill="#CBD5E1" rx="2"
      />
    )}

    {/* Stage 1+: Rough dotted outline */}
    <path
      d="M72,222 L72,118 L230,62 L388,118 L388,222"
      fill="none"
      stroke={stage >= 2 ? "#1558B0" : "#94A3B8"}
      strokeWidth={stage >= 2 ? "2" : "1.6"}
      strokeDasharray={stage >= 2 ? "0" : "7 6"}
      opacity={stage >= 3 ? 0.25 : 0.9}
    />

    {/* Stage 2+: Blueprint measurement ticks + crisp unstroked label */}
    {stage >= 2 && (
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <g stroke="#1558B0" strokeWidth="1.3">
          <line x1="72" y1="242" x2="388" y2="242" />
          <line x1="72" y1="236" x2="72" y2="248" />
          <line x1="388" y1="236" x2="388" y2="248" />
        </g>
        <text
          x="230"
          y="265"
          textAnchor="middle"
          fontSize="12"
          fill="#1558B0"
          stroke="none"
          fontWeight="600"
        >
          Site Span Measured · Clear Estimate Approved
        </text>
      </motion.g>
    )}

    {/* Stage 3+: Solid vertical steel columns */}
    {stage >= 3 && (
      <motion.g
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        style={{ transformOrigin: "center 222px", transformBox: "view-box" }}
        transition={{ duration: 0.45 }}
      >
        {[72, 388].map((x) => (
          <rect
            key={x}
            x={x - 6}
            y={114}
            width={12}
            height={110}
            fill={stage >= 5 ? "#1558B0" : "#475569"}
            rx="1"
          />
        ))}
        {/* Footing base plates */}
        <rect x="60" y="216" width="24" height="8" fill="#0F172A" rx="1" />
        <rect x="376" y="216" width="24" height="8" fill="#0F172A" rx="1" />
      </motion.g>
    )}

    {/* Stage 4+: Welded roof truss web & chords */}
    {stage >= 4 && (
      <motion.g initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <line x1="66" y1="118" x2="394" y2="118" stroke={stage >= 5 ? "#1558B0" : "#334155"} strokeWidth="5" />
        <path
          d="M66,118 L230,58 L394,118 M122,118 L122,98 L174,118 L174,78 L230,118 L230,58 L286,118 L286,78 L338,118 L338,98"
          fill="none"
          stroke={stage >= 5 ? "#0F172A" : "#475569"}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.g>
    )}

    {/* Stage 5+: Powder-coated roof sheet overhang + orange ridge accent */}
    {stage >= 5 && (
      <motion.g initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <polygon points="48,120 230,50 412,120 404,126 230,59 56,126" fill="#E2E8F0" stroke="#1558B0" strokeWidth="1.5" />
        <line x1="46" y1="120" x2="230" y2="49" stroke="#EA6A1A" strokeWidth="4" strokeLinecap="round" />
        <line x1="230" y1="49" x2="414" y2="120" stroke="#EA6A1A" strokeWidth="4" strokeLinecap="round" />
      </motion.g>
    )}

    {/* Stage 6: Soft shade + Safety-geared worker standing underneath + Ready check */}
    {stage >= 6 && (
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
        <polygon points="72,122 388,122 388,218 72,218" fill="#1558B0" opacity="0.06" />
        {/* 5 ft 9 in worker silhouette */}
        <g transform="translate(178,150)">
          <circle cx="14" cy="12" r="8" fill="#EA6A1A" />
          <path d="M5,11 Q14,1 23,11 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
          <rect x="4" y="22" width="20" height="26" rx="4" fill="#EA6A1A" />
          <rect x="4" y="34" width="20" height="4" fill="#FFFFFF" opacity="0.85" />
          <rect x="5" y="48" width="8" height="22" rx="2" fill="#1558B0" />
          <rect x="15" y="48" width="8" height="22" rx="2" fill="#1558B0" />
        </g>
        <circle cx="386" cy="52" r="18" fill="#15803D" />
        <path d="M377,52 L383,58 L396,45" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    )}
  </svg>
);

const ProcessSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const manualLockUntilRef = useRef(0);
  const [activeStage, setActiveStage] = useState(1);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (Date.now() < manualLockUntilRef.current) return;
    const idx = Math.min(6, Math.max(1, Math.floor(latest * 6) + 1));
    setActiveStage(idx);
  });

  const handleManualSelect = (step: number) => {
    manualLockUntilRef.current = Date.now() + 2500;
    setActiveStage(step);
  };

  const current = STAGES[activeStage - 1];

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-16 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
            From Sketch to Finished Steel
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
            <RevealHeading>How Your Project Comes Together</RevealHeading>
          </h2>
          <p className="text-base text-[#475569] leading-relaxed">
            Scroll down (or tap any step) to watch a steel shed transform from a rough site sketch into a finished structure.
          </p>
        </div>

        <div ref={containerRef} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Connected 6-Step Steel Rail */}
          <div className="lg:col-span-6 relative space-y-4">
            {/* Vertical connecting steel rail */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute left-11 top-8 bottom-8 w-[2px] bg-[#DDE5F0]"
            />

            {STAGES.map((s) => {
              const Icon = s.icon;
              const isActive = activeStage === s.step;
              const isPassed = activeStage >= s.step;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => handleManualSelect(s.step)}
                  className={`relative z-10 w-full text-left flex items-start gap-5 p-5 rounded-2xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0] ${
                    isActive
                      ? "bg-[#EAF2FD] border-[#1558B0] shadow-sm"
                      : "bg-white border-[#DDE5F0] hover:border-[#94A3B8]"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isPassed
                        ? "bg-[#1558B0] text-white"
                        : "bg-[#F4F7FC] text-[#475569]"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#C2410C] tabular-nums shrink-0 whitespace-nowrap">
                        Step 0{s.step}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#0F172A]">
                        {s.title}
                      </h3>
                    </div>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Sticky Live Blueprint-to-Built-Steel Stage */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-3xl p-6 sm:p-8 shadow-md space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-white border border-[#DDE5F0] text-xs font-bold text-[#1558B0] tabular-nums">
                  Stage {activeStage} of 6
                </span>
                <span className="text-xs font-medium text-[#475569]">
                  {current.visualCaption}
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-[#DDE5F0] p-4 sm:p-6">
                <ProgressiveShedSVG stage={activeStage} />
              </div>

              <div className="h-2 rounded-full bg-[#DDE5F0] overflow-hidden">
                <motion.div
                  className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#1558B0] to-[#EA6A1A]"
                  animate={{ scaleX: activeStage / 6 }}
                  transition={{ duration: 0.35 }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
