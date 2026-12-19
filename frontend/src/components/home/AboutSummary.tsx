import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import {
  AnimatedCounter,
  EASE_OUT,
  RevealHeading,
} from "../motion/IndustrialMotion";
import { SteelCADViewer } from "../motion/SteelCADViewer";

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

            {/* Self-Drawing Architectural Truss Elevation SVG */}
            <div className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1558B0] mb-2">
                <span>Typical Structural Shed Elevation</span>
                <span className="text-[#475569] font-normal">Scroll-linked blueprint</span>
              </div>
              <svg
                viewBox="0 0 460 150"
                className="w-full h-auto"
                role="img"
                aria-label="Steel shed elevation blueprint drawing"
              >
                {/* Ground datum */}
                <motion.line
                  x1="18" y1="132" x2="442" y2="132"
                  stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />
                {/* Outer steel columns */}
                <motion.path
                  d="M52,132 L52,58 L230,22 L408,58 L408,132"
                  fill="none" stroke="#1558B0" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />
                {/* Inner truss bottom chord & web diagonals */}
                <motion.path
                  d="M52,58 L408,58 M112,58 L112,46 L170,58 L170,34 L230,58 L230,22 L290,58 L290,34 L348,58 L348,46"
                  fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />
                {/* Roof overhang ridge highlight */}
                <motion.path
                  d="M36,61 L230,17 L424,61"
                  fill="none" stroke="#EA6A1A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
                  style={shouldReduce ? undefined : { pathLength: lineDraw }}
                />
                {/* Span dimension line */}
                <motion.path
                  d="M52,144 L408,144 M52,139 L52,149 M408,139 L408,149"
                  fill="none" stroke="#64748B" strokeWidth="1.2"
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

        <SteelCADViewer />
      </div>
    </section>
  );
};

export default AboutSummary;
