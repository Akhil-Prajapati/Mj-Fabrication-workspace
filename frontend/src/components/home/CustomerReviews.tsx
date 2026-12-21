import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { motion } from "framer-motion";
import { CLIENT_REVIEWS } from "@/data/companyData";
import {
  DirectionalSlide,
  RevealHeading,
  TACTILE_SPRING,
} from "../motion/IndustrialMotion";

const CustomerReviews = () => {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);

  const prev = () => {
    setDirection(-1);
    setActive((i) => (i - 1 + CLIENT_REVIEWS.length) % CLIENT_REVIEWS.length);
  };

  const next = () => {
    setDirection(1);
    setActive((i) => (i + 1) % CLIENT_REVIEWS.length);
  };

  const review = CLIENT_REVIEWS[active];

  return (
    <section className="py-14 lg:py-20 bg-[#F4F7FC]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 space-y-2.5">
          <div className="inline-flex items-center gap-1 text-[#EA6A1A]">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className="w-5 h-5 fill-[#EA6A1A]" />
            ))}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
            <RevealHeading>What Our Clients Say</RevealHeading>
          </h2>
          <p className="text-base text-[#475569]">
            Feedback from factory owners, builders, and project leads across Ahmedabad &amp; Gujarat.
          </p>
        </div>

        <div className="bg-white border border-[#DDE5F0] rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="min-h-[250px] sm:min-h-[205px] flex flex-col justify-between overflow-hidden">
            <DirectionalSlide slideKey={active} direction={direction}>
              <p className="text-lg sm:text-2xl font-medium text-[#0F172A] leading-relaxed mb-8">
                “{review.quote}”
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-display text-lg font-bold text-[#0F172A]">
                    {review.name}
                  </div>
                  <div className="text-sm text-[#64748B]">
                    {review.role} · <span className="text-[#1558B0] font-semibold">{review.location}</span>
                  </div>
                </div>
              </div>
            </DirectionalSlide>
          </div>

          <div className="mt-8 pt-6 border-t border-[#EDF2F7] flex items-center justify-between">
            <div className="flex items-center gap-2">
              {CLIENT_REVIEWS.map((r, i) => (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => {
                    if (i === active) return;
                    setDirection(i > active ? 1 : -1);
                    setActive(i);
                  }}
                  aria-label={`Read review by ${r.name}`}
                  aria-current={i === active ? "true" : undefined}
                  className="p-2.5 flex items-center justify-center"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-300 ${
                      i === active ? "w-8 bg-[#1558B0]" : "w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]"
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={TACTILE_SPRING}
                onClick={prev}
                aria-label="Previous review"
                className="w-10 h-10 rounded-full border border-[#DDE5F0] hover:bg-[#EAF2FD] hover:border-[#1558B0] text-[#0F172A] hover:text-[#1558B0] flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={TACTILE_SPRING}
                onClick={next}
                aria-label="Next review"
                className="w-10 h-10 rounded-full border border-[#DDE5F0] hover:bg-[#EAF2FD] hover:border-[#1558B0] text-[#0F172A] hover:text-[#1558B0] flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
