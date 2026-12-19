import { lazy, Suspense, useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import {
  AnimatedCounter,
  EASE_OUT,
  RevealHeading,
} from "../motion/IndustrialMotion";

const SteelCADViewer = lazy(() =>
  import("../motion/SteelCADViewer").then((m) => ({ default: m.SteelCADViewer }))
);

const STATS = [
  { value: 20, suffix: "+", label: "Years Experience", note: "Working since 2003" },
  { value: 1500, suffix: "+", label: "Projects Completed", note: "Homes, factories & govt" },
  { value: 100, suffix: "%", label: "Right-Gauge Steel", note: "Checked before building" },
  { value: 24, suffix: " hrs", label: "Fast Quote Reply", note: "Call or WhatsApp anytime" },
];

const AboutSummary = () => {
  const introRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: introRef,
    offset: ["start end", "center center"],
  });

  const lineDraw = useTransform(scrollYProgress, [0.05, 0.85], [0, 1]);
  const mainPhotoY = useTransform(scrollYProgress, [0, 1], [20, -14]);
  const insetPhotoY = useTransform(scrollYProgress, [0, 1], [28, -22]);

  return (
    <section className="relative py-20 lg:py-28 bg-white overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-[0.45] [mask-image:linear-gradient(to_bottom,black_68%,transparent)]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E5ECF6 1px, transparent 1px), linear-gradient(to bottom, #E5ECF6 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Scroll-Linked Blueprint-to-Photo Intro */}
        <div
          ref={introRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center mb-20"
        >
          {/* Left: Story + Self-Drawing Shed Blueprint Elevation */}
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
              About MJ Fabrication · Nava Naroda, Ahmedabad
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-[1.08]">
              <RevealHeading>One Trusted Workshop for Every Steel Need</RevealHeading>
            </h2>
            <p className="text-base sm:text-lg text-[#475569] leading-relaxed">
              From industrial and government sheds to full-building window grills, doors, railings, and warehouse racks — we combine skilled in-house welding with trusted local Ahmedabad vendor partners so every project finishes strong and on time.
            </p>

            {/* Self-Drawing Multi-Storey School / Campus Steelwork Elevation SVG */}
            <div className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1558B0] mb-2">
                <span>Multi-Storey Campus Steelwork Elevation</span>
                <span className="text-[#475569] font-normal">Scroll-linked blueprint</span>
              </div>
              <svg
                viewBox="0 0 460 176"
                className="w-full h-auto"
                role="img"
                aria-label="Multi-storey school campus steelwork elevation blueprint showing window grills, corridor railings, and entrance canopy"
              >
                {/* Ground datum */}
                <motion.line
                  x1="18" y1="150" x2="442" y2="150"
                  stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 4"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />

                {/* Main 3-storey + parapet campus building structure frame */}
                <motion.path
                  d="M46,150 L46,34 L414,34 L414,150"
                  fill="none" stroke="#1558B0" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />
                {/* Floor slabs & main structural bay columns */}
                <motion.path
                  d="M46,112 L414,112 M46,74 L414,74 M46,38 L414,38 M152,34 L152,150 M292,34 L292,150"
                  fill="none" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />

                {/* Left bay — window safety grills (Floors 1, 2, 3) */}
                <motion.path
                  d="M64,46 h68 v20 h-68 Z M64,53 h68 M64,60 h68 M86,46 v20 M110,46 v20 M64,84 h68 v20 h-68 Z M64,91 h68 M64,98 h68 M86,84 v20 M110,84 v20 M64,122 h68 v20 h-68 Z M64,129 h68 M64,136 h68 M86,122 v20 M110,122 v20"
                  fill="none" stroke="#1558B0" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />

                {/* Center & right bays — balcony safety railings (Upper Floors 2 & 3) */}
                <motion.path
                  d="M158,58 H286 M158,74 V58 M286,74 V58 M174,58 v16 M190,58 v16 M206,58 v16 M222,58 v16 M238,58 v16 M254,58 v16 M270,58 v16 M158,96 H286 M158,112 V96 M286,112 V96 M174,96 v16 M190,96 v16 M206,96 v16 M222,96 v16 M238,96 v16 M254,96 v16 M270,96 v16"
                  fill="none" stroke="#0F172A" strokeWidth="1.1" strokeLinecap="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />
                <motion.path
                  d="M300,58 H406 M300,74 V58 M406,74 V58 M318,58 v16 M336,58 v16 M354,58 v16 M372,58 v16 M390,58 v16 M300,96 H406 M300,112 V96 M406,112 V96 M318,96 v16 M336,96 v16 M354,96 v16 M372,96 v16 M390,96 v16"
                  fill="none" stroke="#0F172A" strokeWidth="1.1" strokeLinecap="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />

                {/* Right ground bay — institutional window grill */}
                <motion.path
                  d="M312,122 h80 v20 h-80 Z M312,129 h80 M312,136 h80 M338,122 v20 M366,122 v20"
                  fill="none" stroke="#1558B0" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />

                {/* Highlighted steel entrance canopy + support tie-rods & double doors */}
                <motion.path
                  d="M142,116 L302,116 L296,122 L148,122 Z M162,116 L176,102 M282,116 L268,102 M198,150 V122 H246 V150 M222,122 V150"
                  fill="none" stroke="#EA6A1A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />

                {/* Architectural width & height dimension lines */}
                <motion.path
                  d="M46,164 L414,164 M46,159 L46,169 M414,159 L414,169 M28,34 L28,150 M23,34 L33,34 M23,150 L33,150"
                  fill="none" stroke="#64748B" strokeWidth="1.1"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />
              </svg>
            </div>
          </div>

          {/* Right: Layered Opposing Parallax Real Photography */}
          <div className="lg:col-span-6 relative pb-16 sm:pb-20">
            <motion.div
              style={shouldReduce ? undefined : { y: mainPhotoY }}
              className="rounded-3xl overflow-hidden shadow-xl border border-[#DDE5F0] aspect-[4/3] bg-[#EAF2FD]"
            >
              <img
                src="/assets/about/mj-campus-steelwork.webp"
                alt="Completed 4-storey campus building grills, doors, railings and canopy"
                width={1344}
                height={756}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </motion.div>

            <motion.div
              style={shouldReduce ? undefined : { y: insetPhotoY }}
              className="absolute bottom-0 right-3 sm:right-6 w-40 sm:w-64 rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-white"
            >
              <img
                src="/assets/services/mj-custom-steel-channels.webp"
                alt="Precision slotted mild steel channels and brackets on fabrication bench"
                width={1168}
                height={880}
                loading="lazy"
                className="w-full h-24 sm:h-40 object-cover"
              />
              <div className="px-3.5 py-2.5 bg-white flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F172A]">In-House Craft</span>
                <span className="w-2 h-2 rounded-full bg-[#EA6A1A]" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* 4 Friendly Honest Trust Numbers */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7 mb-24">
          {STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT }}
              className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-5 sm:p-7 text-center hover:border-[#1558B0]/40 transition-colors"
            >
              <div className="font-display text-3xl sm:text-5xl font-extrabold text-[#1558B0] mb-2">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-sm sm:text-base font-bold text-[#0F172A]">
                {stat.label}
              </div>
              <div className="text-xs text-[#475569] mt-1">{stat.note}</div>
            </motion.div>
          ))}
        </div>

        {/* Interactive 3D Industrial Worker & Structure Scale Studio */}
        <div className="max-w-3xl mx-auto text-center mb-10 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFF3EB] text-[#C2410C] text-xs font-bold">
            Interactive 3D Preview
          </span>
          <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
            Inspect Real-World Size in 3D
          </h3>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Rotate our 8 most-requested steel structures beside a safety-geared worker figure (5 ft 9 in) to feel height, clearance, and layout before you order.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="w-full min-h-[460px] rounded-3xl border border-[#DDE5F0] bg-[#F4F7FC] flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 text-sm text-[#475569]">
                <div className="w-7 h-7 rounded-full border-2 border-[#1558B0]/25 border-t-[#1558B0] animate-spin" />
                <span>Loading 3D studio…</span>
              </div>
            </div>
          }
        >
          <SteelCADViewer />
        </Suspense>
      </div>
    </section>
  );
};

export default AboutSummary;
