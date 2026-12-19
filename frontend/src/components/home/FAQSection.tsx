import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SEO_FAQS } from "@/data/companyData";
import {
  EASE_OUT,
  MorphPlusMinus,
  RevealHeading,
} from "../motion/IndustrialMotion";

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-20 lg:py-28 bg-white border-t border-[#DDE5F0]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
            Common Questions
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            <RevealHeading>Frequently Asked Questions</RevealHeading>
          </h2>
        </div>

        <div className="space-y-4">
          {SEO_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.q}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? "bg-[#F4F7FC] border-[#1558B0]/35"
                    : "bg-white border-[#DDE5F0] hover:border-[#CBD5E1]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4"
                >
                  <span className="text-base font-bold text-[#0F172A]">
                    {faq.q}
                  </span>
                  <span
                    className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition-colors ${
                      isOpen
                        ? "bg-[#1558B0] text-white"
                        : "bg-[#EAF2FD] text-[#1558B0]"
                    }`}
                  >
                    <MorphPlusMinus open={isOpen} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-6 text-sm sm:text-base text-[#475569] leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
