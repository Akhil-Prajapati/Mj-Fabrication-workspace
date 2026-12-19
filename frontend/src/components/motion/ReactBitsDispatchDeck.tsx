import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import {
  MapPin,
  ArrowRight,
  MessageCircle,
  Truck,
  Building2,
  Clock,
  ChevronRight,
} from "lucide-react";
import { COMPANY } from "@/data/companyData";
import { SMOOTH_SPRING, TACTILE_SPRING } from "./IndustrialMotion";

interface DispatchArea {
  id: string;
  label: string;
  subtitle: string;
  timing: string;
  badge: string;
  image: string;
  description: string;
  areas: string[];
}

const DISPATCH_AREAS: DispatchArea[] = [
  {
    id: "naroda",
    label: "Nava Naroda & East GIDC",
    subtitle: "Home Workshop · Ahmedabad",
    timing: "Same-day site visit",
    badge: "Workshop Base",
    image: "/assets/projects/mj-geometric-compound-gate.webp",
    description:
      "Immediate measurements, quick delivery, and full local partner support across Naroda, Odhav, Kathwada, Vatva & Nikol.",
    areas: ["Nava Naroda", "Naroda GIDC", "Odhav", "Kathwada", "Vatva", "Nikol"],
  },
  {
    id: "gandhinagar",
    label: "Gandhinagar & GIFT City",
    subtitle: "Campus & Govt Belt",
    timing: "Within 24 hrs",
    badge: "Fast Corridor",
    image: "/assets/hero/mj-campus-walkway-shade.webp",
    description:
      "Complete AMC, GMC & school campus packages — walkway shades, window grills, doors, railings, entrance gates & farmhouse gazebos.",
    areas: ["Gandhinagar", "GIFT City", "Adalaj", "Kalol", "Dehgam"],
  },
  {
    id: "west",
    label: "Sanand & Changodar Belt",
    subtitle: "West Ahmedabad Industrial",
    timing: "24–48 hrs",
    badge: "Industrial",
    image: "/assets/services/mj-gidc-shed-erection.webp",
    description:
      "Factory sheds, petrol pump canopies, heavy warehouse racks, parking shades & sliding gates delivered ready to fit.",
    areas: ["Sanand GIDC", "Changodar", "Sarkhej", "Bavla", "Kadi"],
  },
  {
    id: "gujarat",
    label: "Gujarat Wide & Export",
    subtitle: "Statewide & Overseas",
    timing: "Scheduled dispatch",
    badge: "Full Reach",
    image: "/assets/services/mj-custom-steel-channels.webp",
    description:
      "Safe packed dispatch to Surat, Vadodara, Rajkot, Mehsana & Bharuch — plus timber export crating for Gulf & Europe orders.",
    areas: ["Vadodara", "Rajkot", "Surat", "Bharuch", "India", "Gulf & Europe"],
  },
];

/**
 * React Bits Inspired: Tilted Card + Interactive Card Stack + Animated List
 * Bright white + royal blue + accessible orange, 100% keyboard & drag friendly.
 */
export const ReactBitsDispatchDeck: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const didDragRef = useRef(false);
  const dragResetTimerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (dragResetTimerRef.current !== null) {
        window.clearTimeout(dragResetTimerRef.current);
      }
    };
  }, []);

  // Subtle 3D Tilted Card mouse tracking (hoisted unconditionally per Rules of Hooks)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 220, damping: 24 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 220, damping: 24 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["15%", "85%"]);
  const glareY = useTransform(my, [-0.5, 0.5], ["15%", "85%"]);
  const glareBackground = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(280px circle at ${x} ${y}, rgba(255,255,255,0.22), transparent 65%)`
  );

  const cycleNext = () => {
    setActiveIdx((i) => (i + 1) % DISPATCH_AREAS.length);
  };

  const cyclePrev = () => {
    setActiveIdx((i) => (i - 1 + DISPATCH_AREAS.length) % DISPATCH_AREAS.length);
  };

  const handleOptionKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIdx = (idx + 1) % DISPATCH_AREAS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + DISPATCH_AREAS.length) % DISPATCH_AREAS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = DISPATCH_AREAS.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setActiveIdx(nextIdx);
      optionRefs.current[nextIdx]?.focus();
    }
  };

  const cardTransition = prefersReducedMotion
    ? { duration: 0.15 }
    : SMOOTH_SPRING;

  const active = DISPATCH_AREAS[activeIdx];

  return (
    <div className="bg-white border border-[#DDE5F0] rounded-3xl shadow-sm p-6 sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold mb-2">
            <Truck className="w-3.5 h-3.5" />
            Site Visits &amp; Delivery Coverage
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Interactive Service Deck
          </h3>
        </div>
        <span className="text-xs text-[#475569]">
          Select an area row or click the card to flip
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: React Bits Inspired Tilted Card Stack (drag/click to cycle!) */}
        <div className="lg:col-span-6 relative pb-8 sm:pb-6">
          <div
            ref={cardRef}
            onPointerMove={(e) => {
              if (prefersReducedMotion || e.pointerType !== "mouse" || !cardRef.current) return;
              const r = cardRef.current.getBoundingClientRect();
              if (r.width === 0 || r.height === 0) return;
              mx.set((e.clientX - r.left) / r.width - 0.5);
              my.set((e.clientY - r.top) / r.height - 0.5);
            }}
            onPointerLeave={() => {
              mx.set(0);
              my.set(0);
            }}
            className="relative h-[420px] sm:h-[380px] [perspective:1100px]"
          >
            {/* Background stacked deck layers */}
            {DISPATCH_AREAS.map((item, idx) => {
              const offset = (idx - activeIdx + DISPATCH_AREAS.length) % DISPATCH_AREAS.length;
              if (offset === 0 || offset > 2) return null;
              return (
                <motion.div
                  key={`bg-${item.id}`}
                  aria-hidden="true"
                  animate={{
                    scale: 1 - offset * 0.055,
                    y: offset * 14,
                    rotate: prefersReducedMotion ? 0 : offset === 1 ? 2.5 : -2,
                    opacity: 1 - offset * 0.25,
                  }}
                  transition={cardTransition}
                  className="absolute inset-0 rounded-3xl bg-[#EAF2FD] border border-[#CFE0F7] shadow-sm pointer-events-none"
                />
              );
            })}

            {/* Active Front Tilted Card (swipe/click cycles deck!) */}
            <AnimatePresence mode="popLayout">
              <motion.div
                key={active.id}
                drag={prefersReducedMotion ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.35}
                onDragStart={() => {
                  if (dragResetTimerRef.current !== null) {
                    window.clearTimeout(dragResetTimerRef.current);
                    dragResetTimerRef.current = null;
                  }
                  didDragRef.current = true;
                }}
                onDragEnd={(_e, info) => {
                  if (info.offset.x < -70) {
                    cycleNext();
                  } else if (info.offset.x > 70) {
                    cyclePrev();
                  }
                  dragResetTimerRef.current = window.setTimeout(() => {
                    didDragRef.current = false;
                    dragResetTimerRef.current = null;
                  }, 80);
                }}
                style={
                  prefersReducedMotion
                    ? undefined
                    : { rotateX: rx, rotateY: ry }
                }
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.94, x: 28 }
                }
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.92, x: -48, rotate: -4 }
                }
                transition={cardTransition}
                role="button"
                tabIndex={0}
                aria-label={`${active.label}. Click or press Enter for next service area.`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    cycleNext();
                  }
                }}
                onClick={() => {
                  if (didDragRef.current) return;
                  cycleNext();
                }}
                className="relative z-20 h-full w-full rounded-3xl overflow-hidden bg-[#0F172A] shadow-xl border border-[#DDE5F0] cursor-pointer select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0] focus-visible:ring-offset-2"
              >
                <img
                  src={active.image}
                  alt={active.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/55 to-transparent" />

                {/* Mouse-tracking metallic glare overlay */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: glareBackground }}
                  />
                )}

                {/* Top badges */}
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#C2410C] text-white text-xs font-bold shadow-sm">
                    {active.badge}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/95 text-[#0F172A] text-xs font-bold tabular-nums shadow-sm">
                    {String(activeIdx + 1).padStart(2, "0")} / {String(DISPATCH_AREAS.length).padStart(2, "0")}
                  </span>
                </div>

                {/* Card Copy */}
                <div className="absolute bottom-6 left-6 right-6 space-y-2.5 text-white">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDBA74]">
                    <Clock className="w-3.5 h-3.5" />
                    {active.timing}
                  </div>
                  <h4 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                    {active.label}
                  </h4>
                  <p className="text-sm text-[#E2E8F0] leading-relaxed">
                    {active.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {active.areas.map((a) => (
                      <span
                        key={a}
                        className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-[11px] font-medium"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs text-[#475569]">
              Drag card left/right or tap to cycle
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={TACTILE_SPRING}
              onClick={cycleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EAF2FD] hover:bg-[#1558B0] text-[#1558B0] hover:text-white text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0]"
            >
              Next Area <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </div>

        {/* Right: React Bits Inspired Animated List with Gliding Selection Pill */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-2.5" role="listbox" aria-label="Service areas">
            {DISPATCH_AREAS.map((item, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveIdx(idx)}
                  onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                  className="relative w-full text-left p-4 sm:p-5 rounded-2xl border border-[#DDE5F0] hover:border-[#1558B0]/40 transition-colors flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0]"
                >
                  {isSelected && (
                    <motion.span
                      layoutId="dispatch-animated-list-bg"
                      transition={cardTransition}
                      className="absolute inset-0 rounded-2xl bg-[#EAF2FD] border-2 border-[#1558B0]"
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-4 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-[#1558B0] text-white"
                          : "bg-[#F4F7FC] text-[#1558B0]"
                      }`}
                    >
                      {idx === 0 ? (
                        <Building2 className="w-5 h-5" />
                      ) : (
                        <MapPin className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-base font-bold text-[#0F172A] truncate">
                        {item.label}
                      </div>
                      <div className="text-xs text-[#475569] mt-0.5">
                        {item.subtitle} ·{" "}
                        <span className="font-semibold text-[#C2410C]">
                          {item.timing}
                        </span>
                      </div>
                    </div>
                  </div>

                  <ChevronRight
                    className={`relative z-10 w-5 h-5 shrink-0 transition-transform ${
                      isSelected
                        ? "text-[#1558B0] translate-x-0.5"
                        : "text-[#94A3B8]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="pt-3 flex flex-wrap items-center gap-3">
            <a
              href={COMPANY.buildWhatsAppUrl(
                `Hello MJ Fabrication, I need fabrication work / site visit in ${active.label}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#15803D] hover:bg-[#116932] text-white text-sm font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
            >
              <MessageCircle className="w-4 h-4" />
              {active.id === "gujarat"
                ? "WhatsApp for Gujarat / Export"
                : `WhatsApp for ${active.label.split("&")[0].trim()}`}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
