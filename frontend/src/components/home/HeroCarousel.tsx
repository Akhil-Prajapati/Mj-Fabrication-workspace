import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import {
  COMPANY,
  HERO_SLIDES,
  QUICK_TRUST_STRIP,
} from "@/data/companyData";
import {
  EASE_OUT,
  MagneticButton,
  TACTILE_SPRING,
} from "../motion/IndustrialMotion";

const HeroCarousel = () => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const total = HERO_SLIDES.length;

  const goTo = useCallback(
    (nextIdx: number) => {
      const normalized = ((nextIdx % total) + total) % total;
      if (normalized === index) return;
      setDirection(normalized > index ? 1 : -1);
      setIndex(normalized);
    },
    [index, total]
  );

  const next = useCallback(() => {
    setDirection(1);
    setIndex((i) => (i + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setDirection(-1);
    setIndex((i) => (i - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(next, 6500);
    return () => window.clearInterval(id);
  }, [paused, next]);

  const slide = HERO_SLIDES[index];

  return (
    <section
      aria-label="MJ Fabrication showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full bg-[#0F172A] overflow-hidden"
    >
      <div className="relative min-h-[560px] sm:min-h-[620px] lg:h-[78vh] lg:min-h-[600px] lg:max-h-[760px] flex items-center">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={slide.id}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 36 : -36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -36 : 36 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="absolute inset-0"
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover object-center"
              loading={index === 0 ? "eager" : "lazy"}
            />
          </motion.div>
        </AnimatePresence>

        {/* Clean Royal-Navy Left Gradient Scrim for crystal-clear readability */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/88 via-[#0F172A]/58 to-[#0F172A]/12"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/55 via-transparent to-transparent"
        />

        {/* Hero Copy — Clean, Simple, Generous Spacing */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <div className="max-w-2xl">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={slide.id}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 28 : -28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -28 : 28 }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
                className="space-y-6"
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#EA6A1A]" />
                  {slide.badge}
                </span>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
                  {slide.title}
                </h1>

                <p className="text-base sm:text-lg text-[#E2E8F0] leading-relaxed max-w-xl">
                  {slide.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <MagneticButton>
                    <Link
                      to={slide.primaryLink}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white font-bold text-sm sm:text-base shadow-lg transition-colors"
                    >
                      <span>{slide.primaryCta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </MagneticButton>

                  <motion.a
                    whileTap={{ scale: 0.96 }}
                    transition={TACTILE_SPRING}
                    href={COMPANY.buildWhatsAppUrl(
                      "Hello MJ Fabrication, I would like a free quote for my project."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#15803D] hover:bg-[#116932] text-white font-bold text-sm sm:text-base shadow-lg transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Quote</span>
                  </motion.a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Simple Slide Dots & Arrows */}
        <div className="absolute bottom-6 left-4 right-4 sm:left-8 sm:right-8 max-w-7xl mx-auto flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Slide ${i + 1}`}
                className="py-2"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === index ? "w-9 bg-[#EA6A1A]" : "w-2 bg-white/45 hover:bg-white/80"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={prev}
              aria-label="Previous slide"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0F172A] backdrop-blur-md border border-white/25 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={next}
              aria-label="Next slide"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0F172A] backdrop-blur-md border border-white/25 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Vibrant Blue Quick Overview Strip */}
      <div className="bg-[#1558B0] text-white py-3.5 overflow-hidden marquee-track">
        <div className="flex w-max animate-marquee">
          {[...QUICK_TRUST_STRIP, ...QUICK_TRUST_STRIP].map((label, idx) => (
            <div
              key={`${label}-${idx}`}
              className="flex items-center gap-3 pr-10 text-sm font-semibold whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FDBA74]" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroCarousel;
