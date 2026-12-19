import { motion } from "framer-motion";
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
  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Clear Intro — Law of Proximity */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
            About MJ Fabrication · Ahmedabad
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            <RevealHeading>One Trusted Workshop for Every Steel Need</RevealHeading>
          </h2>
          <p className="text-base sm:text-lg text-[#475569] leading-relaxed">
            Whether you need a factory shed, a full building’s window grills and doors, sturdy railings, warehouse racks, or custom welded work — backed by trusted local Ahmedabad vendor partners, we build it strong, on time, and at a fair price.
          </p>
        </div>

        {/* 4 Friendly Trust Numbers */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-20">
          {STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT }}
              className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-7 text-center"
            >
              <div className="font-display text-4xl sm:text-5xl font-extrabold text-[#1558B0] mb-2">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-sm sm:text-base font-bold text-[#0F172A]">
                {stat.label}
              </div>
              <div className="text-xs text-[#64748B] mt-1">{stat.note}</div>
            </motion.div>
          ))}
        </div>

        {/* Interactive 3D Human-Scale Size Preview */}
        <div className="max-w-3xl mx-auto text-center mb-10 space-y-2">
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Preview Real-World Size in 3D
          </h3>
          <p className="text-sm sm:text-base text-[#475569]">
            Switch between a shed, door &amp; grill, railing, or storage rack. The orange figure shows a normal person’s height for easy comparison.
          </p>
        </div>

        <SteelCADViewer />
      </div>
    </section>
  );
};

export default AboutSummary;
