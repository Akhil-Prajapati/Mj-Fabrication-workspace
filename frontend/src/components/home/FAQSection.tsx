import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { scrollToQuoteForm } from "@/lib/scrollToQuoteForm";
import { COMPANY, SEO_FAQS } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import {
  EASE_OUT,
  MagneticButton,
  MorphPlusMinus,
  RevealHeading,
} from "../motion/IndustrialMotion";

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { pathname } = useLocation();
  const onContactPage = pathname === "/contact";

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
            const panelId = `faq-panel-${idx}`;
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
                  aria-controls={panelId}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0]"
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
                      id={panelId}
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

      {/* Spacious Full-Width Conversion Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="rounded-3xl bg-[#1558B0] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-lg">
          <div className="space-y-2 max-w-2xl">
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold">
              Have a Site Photo or Rough Size?
            </h3>
            <p className="text-sm sm:text-base text-[#DBEAFE] leading-relaxed">
              Send it on WhatsApp or call us directly. We’ll share a clear, honest quote within 24 hours.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
            <MagneticButton>
              <a
                href={COMPANY.buildWhatsAppUrl(
                  "Hello MJ Fabrication, I would like a free quote for my project."
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("click_whatsapp", { source: "faq_banner" })}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#15803D] hover:bg-[#116932] text-white font-bold text-sm shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Quote
              </a>
            </MagneticButton>
            <Link
              to="/contact#quote-form"
              onClick={(e) => {
                if (onContactPage) {
                  e.preventDefault();
                  scrollToQuoteForm(true);
                }
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#1558B0] hover:bg-[#EAF2FD] font-bold text-sm transition-colors"
            >
              {onContactPage ? "Go to Quote Form" : "Contact Page"}{" "}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
