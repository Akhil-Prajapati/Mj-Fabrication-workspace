import { motion } from "framer-motion";
import { SIMPLE_STEPS } from "@/data/companyData";
import { EASE_OUT, RevealHeading } from "../motion/IndustrialMotion";

const ProcessSection = () => {
  return (
    <section className="py-20 lg:py-28 bg-white border-t border-[#DDE5F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-16 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
            How It Works
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
            <RevealHeading>4 Simple Steps From Idea to Installation</RevealHeading>
          </h2>
          <p className="text-base text-[#475569] leading-relaxed">
            No confusing process — just honest advice, clear pricing, and timely fitting.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {SIMPLE_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: idx * 0.07, ease: EASE_OUT }}
                className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-7 flex flex-col gap-5"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-[#1558B0] text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-[#CBD5E1] tabular-nums">
                    0{item.step}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
