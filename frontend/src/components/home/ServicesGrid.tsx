import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { CORE_SERVICES } from "@/data/companyData";
import {
  EASE_OUT,
  MagneticButton,
  MorphPlusMinus,
  RevealHeading,
  SMOOTH_SPRING,
} from "../motion/IndustrialMotion";

const ServicesGrid = () => {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section className="py-20 lg:py-28 bg-[#F4F7FC] border-t border-[#DDE5F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading Group */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-16">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
              What We Make
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
              <RevealHeading>Our Fabrication Services</RevealHeading>
            </h2>
            <p className="text-base text-[#475569] leading-relaxed">
              Clear, reliable steelwork for factories, government sites, builders, campuses, and homes across Ahmedabad, Gandhinagar, and Gujarat.
            </p>
          </div>

          <MagneticButton className="self-start lg:self-end">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#CBD5E1] hover:border-[#1558B0] hover:text-[#1558B0] text-[#0F172A] text-sm font-bold shadow-sm transition-colors"
            >
              See Full Details <ArrowRight className="w-4 h-4" />
            </Link>
          </MagneticButton>
        </div>

        {/* Clean 6-Card Grid with Law of Proximity Spacing (gap-8) + Expandable Highlights (Rule 04) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {CORE_SERVICES.map((service, idx) => {
            const Icon = service.icon;
            const isOpen = openId === service.id;

            return (
              <motion.article
                key={service.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ ...SMOOTH_SPRING, delay: idx * 0.04 }}
                className="group bg-white border border-[#DDE5F0] hover:border-[#1558B0]/45 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col"
              >
                {/* Clean Daylight Photo */}
                <div className="relative h-52 overflow-hidden bg-[#EAF2FD]">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <span
                    className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                      idx === 0
                        ? "bg-[#EA6A1A] text-white"
                        : "bg-white/95 text-[#1558B0]"
                    }`}
                  >
                    {service.badge}
                  </span>
                </div>

                {/* Tight internal group + clear separation to action */}
                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                        {service.title}
                      </h3>
                    </div>

                    <p className="text-sm text-[#475569] leading-relaxed">
                      {service.summary}
                    </p>

                    {/* Rule 04 Expandable Details + Rule 07 Morph Plus/Minus */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EASE_OUT }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 mt-2 border-t border-[#EDF2F7] space-y-3">
                            {service.highlights.map((h) => (
                              <div
                                key={h}
                                className="flex items-start gap-2 text-xs text-[#334155]"
                              >
                                <CheckCircle2 className="w-4 h-4 text-[#1558B0] shrink-0 mt-0.5" />
                                <span>{h}</span>
                              </div>
                            ))}
                            <div className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-xl p-3.5 space-y-2 text-xs">
                              <div>
                                <span className="font-bold text-[#0F172A]">Material: </span>
                                <span className="text-[#475569]">{service.materialSpec}</span>
                              </div>
                              <div>
                                <span className="font-bold text-[#0F172A]">Finish: </span>
                                <span className="text-[#475569]">{service.finishSpec}</span>
                              </div>
                              <div>
                                <span className="font-bold text-[#EA6A1A]">Typical time: </span>
                                <span className="text-[#0F172A] font-medium">{service.typicalTime}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Separated Action Row */}
                  <div className="mt-6 pt-5 border-t border-[#EDF2F7] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : service.id)}
                      aria-expanded={isOpen}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#1558B0] hover:text-[#0F448B]"
                    >
                      <MorphPlusMinus open={isOpen} />
                      <span>{isOpen ? "Hide details" : "What’s included"}</span>
                    </button>

                    <Link
                      to={`/contact?scope=${encodeURIComponent(service.shortLabel)}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F172A] hover:text-[#EA6A1A] transition-colors"
                    >
                      Quote <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesGrid;
