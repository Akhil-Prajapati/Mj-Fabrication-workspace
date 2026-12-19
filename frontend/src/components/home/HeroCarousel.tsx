import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pause,
  Play,
} from "lucide-react";
import { COMPANY, HERO_SLIDES, QUICK_TRUST_STRIP } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import {
  ensureGsapRegistered,
  gsap,
  GSAP_EASE,
  GSAP_MEDIA,
  SplitText,
} from "@/lib/gsapSetup";
import {
  EASE_OUT,
  MagneticButton,
  TACTILE_SPRING,
} from "../motion/IndustrialMotion";
import { WeldingSparksCanvas } from "../motion/WeldingSparksCanvas";
import { ArchitecturalDivider } from "../motion/SectionTransitions";
import { Noise, ShinyText } from "../reactbits";

const HeroCarousel = () => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const shouldReduce = useReducedMotion();

  // Dedicated DOM refs owned solely by GSAP (zero Framer Motion transform overlap)
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const bgPointerRef = useRef<HTMLDivElement>(null);
  const copyLayerRef = useRef<HTMLDivElement>(null);
  const frameLayerRef = useRef<HTMLDivElement>(null);
  const ruleTopRef = useRef<HTMLSpanElement>(null);
  const ruleBotRef = useRef<HTMLSpanElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);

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

  const isAutoplayPaused = userPaused || hoverPaused || !!shouldReduce;
  useEffect(() => {
    if (isAutoplayPaused) return;
    const id = window.setInterval(next, 6800);
    return () => window.clearInterval(id);
  }, [isAutoplayPaused, next]);

  // 1. Mount choreography: clip-path shutter reveal, blueprint hairlines, ScrollTrigger parallax & quickTo depth
  useLayoutEffect(() => {
    ensureGsapRegistered();
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: GSAP_MEDIA.desktop,
        isMobile: GSAP_MEDIA.mobile,
        reduced: GSAP_MEDIA.reduced,
      },
      (context) => {
        const { isDesktop, reduced } = context.conditions as {
          isDesktop: boolean;
          reduced: boolean;
        };

        if (reduced) {
          gsap.set(
            [
              bgLayerRef.current,
              bgPointerRef.current,
              copyLayerRef.current,
              frameLayerRef.current,
              ruleTopRef.current,
              ruleBotRef.current,
            ],
            { clearProps: "all" }
          );
          return;
        }

        // Initial cinematic shutter reveal (starts nearly open so LCP image paints immediately)
        const intro = gsap.timeline({ defaults: { ease: GSAP_EASE.shutter } });
        if (bgLayerRef.current) {
          intro.fromTo(
            bgLayerRef.current,
            { clipPath: "inset(0% 0% 7% 0%)", scale: isDesktop ? 1.07 : 1.03 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              scale: 1.02,
              duration: isDesktop ? 1.05 : 0.7,
              ease: GSAP_EASE.shutter,
            },
            0
          );
        }
        if (ruleTopRef.current && ruleBotRef.current) {
          intro.fromTo(
            [ruleTopRef.current, ruleBotRef.current],
            { scaleX: 0 },
            { scaleX: 1, duration: 0.75, stagger: 0.1, ease: GSAP_EASE.draft },
            0.12
          );
        }

        // Independent ScrollTrigger depth parallax (desktop full, mobile gentler)
        if (bgLayerRef.current) {
          gsap.to(bgLayerRef.current, {
            yPercent: isDesktop ? 9 : 4,
            scale: isDesktop ? 1.09 : 1.05,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.55,
            },
          });
        }
        if (copyLayerRef.current && isDesktop) {
          gsap.to(copyLayerRef.current, {
            yPercent: -10,
            opacity: 0.35,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
            },
          });
        }
        if (frameLayerRef.current && isDesktop) {
          gsap.to(frameLayerRef.current, {
            yPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.65,
            },
          });
        }

        // Smooth mouse-tracking depth on inner bgPointerRef (desktop only)
        if (bgPointerRef.current && isDesktop) {
          quickXRef.current = gsap.quickTo(bgPointerRef.current, "x", {
            duration: 0.65,
            ease: "power3.out",
          });
          quickYRef.current = gsap.quickTo(bgPointerRef.current, "y", {
            duration: 0.65,
            ease: "power3.out",
          });
        }

        return () => {
          quickXRef.current = null;
          quickYRef.current = null;
        };
      },
      section
    );

    return () => {
      mm.revert();
    };
  }, []);

  // 2. Per-slide GSAP timeline: SplitText masked heading -> staggered badge, copy & CTAs
  useLayoutEffect(() => {
    ensureGsapRegistered();
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: GSAP_MEDIA.desktop,
        reduced: GSAP_MEDIA.reduced,
      },
      (context) => {
        const { isDesktop, reduced } = context.conditions as {
          isDesktop: boolean;
          reduced: boolean;
        };

        if (reduced) {
          gsap.set(
            [badgeRef.current, headingRef.current, descRef.current, ctasRef.current],
            { clearProps: "all" }
          );
          return;
        }

        const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.shutter } });
        if (badgeRef.current) {
          tl.fromTo(
            badgeRef.current,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.44, ease: GSAP_EASE.draft },
            0
          );
        }

        let split: SplitText | null = null;
        if (headingRef.current) {
          split = SplitText.create(headingRef.current, {
            type: "lines,words",
            mask: "lines",
            aria: "auto",
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(
                self.lines,
                { yPercent: 108, opacity: 0 },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: isDesktop ? 0.65 : 0.48,
                  stagger: 0.085,
                  ease: GSAP_EASE.shutter,
                  delay: 0.05,
                  clearProps: "opacity",
                }
              ),
          });
        }

        if (descRef.current) {
          tl.fromTo(
            descRef.current,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: GSAP_EASE.settle },
            0.22
          );
        }

        if (ctasRef.current) {
          tl.fromTo(
            ctasRef.current.children,
            { y: 12, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.46,
              stagger: 0.06,
              ease: GSAP_EASE.draft,
              clearProps: "opacity,transform",
            },
            0.3
          );
        }

        return () => {
          split?.revert();
        };
      },
      section
    );

    return () => {
      mm.revert();
    };
  }, [index]);

  const slide = HERO_SLIDES[index];
  const isWeldingSlide = slide.image.includes("welding");
  const isRightWeightedSlide =
    slide.image.includes("petrol-pump") || slide.image.includes("campus-walkway");

  return (
    <section
      ref={sectionRef}
      aria-label="MJ Fabrication showcase"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => {
        setHoverPaused(false);
        quickXRef.current?.(0);
        quickYRef.current?.(0);
      }}
      onFocus={() => setHoverPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setHoverPaused(false);
        }
      }}
      onPointerMove={(e) => {
        if (shouldReduce || e.pointerType !== "mouse" || !sectionRef.current) return;
        const r = sectionRef.current.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        quickXRef.current?.(((e.clientX - r.left) / r.width - 0.5) * -18);
        quickYRef.current?.(((e.clientY - r.top) / r.height - 0.5) * -10);
      }}
      aria-roledescription="carousel"
      className="relative w-full bg-[#0F172A] overflow-hidden"
    >
      <div className="relative overflow-hidden min-h-[610px] sm:min-h-[660px] lg:h-[84vh] lg:min-h-[700px] lg:max-h-[820px] flex flex-col justify-center">
        {/* GSAP-owned Shutter Mask + ScrollTrigger Parallax Background Layer */}
        <div
          ref={bgLayerRef}
          className="absolute inset-x-[-48px] inset-y-[-64px] will-change-[transform,clip-path]"
        >
          {/* Separate inner wrapper for GSAP quickTo mouse drift (zero property clash) */}
          <div ref={bgPointerRef} className="w-full h-full will-change-transform">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={slide.id}
                custom={direction}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: EASE_OUT }}
                className="absolute inset-0"
              >
                <img
                  src={slide.image}
                  alt=""
                  aria-hidden="true"
                  width={1344}
                  height={756}
                  decoding={index === 0 ? "sync" : "async"}
                  className={`w-full h-full object-cover ${
                    isWeldingSlide
                      ? "object-[70%_center] lg:object-center"
                      : isRightWeightedSlide
                      ? "object-[64%_center] lg:object-center"
                      : "object-center"
                  }`}
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Readability Scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/60 to-[#0F172A]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-transparent to-[#0F172A]/30"
        />
        <Noise opacity={0.04} className="z-[5]" />

        {/* Subtle GSAP-drawn top & bottom architectural datum hairlines */}
        <span
          ref={ruleTopRef}
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute top-6 left-8 right-10 h-[1px] origin-left bg-gradient-to-r from-[#EA6A1A]/75 via-white/25 to-transparent z-[15]"
        />
        <span
          ref={ruleBotRef}
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute bottom-[88px] left-8 w-44 h-[1px] origin-left bg-gradient-to-r from-[#60A5FA]/65 to-transparent z-[15]"
        />

        {/* GSAP-parallaxed Decorative Architectural Frame (xl+ only) */}
        <div
          ref={frameLayerRef}
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute inset-y-14 right-10 w-64 border-r border-t border-b border-white/15 rounded-r-3xl will-change-transform z-20"
        >
          <div className="absolute -top-2.5 right-6 px-2.5 py-0.5 bg-[#0F172A]/85 rounded-full text-xs font-medium text-white/80">
            Est. 2003 · Gujarat
          </div>
          <span className="absolute bottom-6 right-6 w-12 h-[2px] bg-[#EA6A1A]/75 rounded-full" />
        </div>

        {/* Live Welding Sparks — calibrated to arc centroid (0.71, 0.66) on welding slide */}
        {isWeldingSlide && !userPaused && !shouldReduce && (
          <WeldingSparksCanvas
            intensity={0.95}
            originX={0.71}
            originY={0.66}
            className="pointer-events-none absolute inset-0 w-full h-full z-10"
          />
        )}

        {/* Hero Typography & Actions — GSAP owns parallax wrapper + SplitText + entrance stagger */}
        <div
          ref={copyLayerRef}
          className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-14 pb-28 sm:pt-20 sm:pb-32 lg:pt-16 lg:pb-28 will-change-transform"
        >
          <span className="sr-only" aria-live="polite">
            {`Slide ${index + 1} of ${total}: ${slide.title}`}
          </span>
          <div key={slide.id} className="max-w-2xl space-y-5">
            <span
              ref={badgeRef}
              className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0F172A]/55 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-semibold shadow-sm"
            >
              <span className="w-2 h-2 rounded-full bg-[#EA6A1A]" />
              <ShinyText
                text={slide.badge}
                baseColor="rgba(255,255,255,0.9)"
                shineColor="#FFFFFF"
                speedSeconds={6}
                disabled={userPaused}
              />
            </span>

            <h1
              ref={headingRef}
              className="font-display text-3xl sm:text-5xl lg:text-[52px] xl:text-[60px] font-extrabold text-white tracking-[-0.025em] leading-[1.08]"
            >
              {slide.title}
            </h1>

            <p
              ref={descRef}
              className="text-sm sm:text-lg text-[#E2E8F0] leading-relaxed max-w-xl"
            >
              {slide.description}
            </p>

            <div ref={ctasRef} className="flex flex-wrap items-center gap-3 pt-1">
              <MagneticButton>
                <Link
                  to={slide.primaryLink}
                  className="inline-flex items-center gap-2 px-5 py-3 sm:px-7 sm:py-3.5 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white font-bold text-sm sm:text-base shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
                onClick={() => trackEvent("click_whatsapp", { source: "hero" })}
                className="inline-flex items-center gap-2 px-5 py-3 sm:px-6 sm:py-3.5 rounded-full bg-[#15803D] hover:bg-[#116932] text-white font-bold text-sm sm:text-base shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Quote</span>
              </motion.a>

              <Link
                to={slide.secondaryLink}
                className="inline-flex items-center gap-1.5 px-5 py-3 sm:py-3.5 rounded-full bg-[#0F172A]/45 hover:bg-white/25 backdrop-blur-sm border border-white/30 text-white font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {slide.secondaryCta}
              </Link>
            </div>
          </div>
        </div>

        {/* Slide Controls */}
        <div className="absolute bottom-8 sm:bottom-10 inset-x-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white/95 tabular-nums mr-1">
                0{index + 1} / 0{total}
              </span>
              <div className="flex items-center">
                {HERO_SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === index ? "true" : undefined}
                    className="min-w-[28px] min-h-[28px] p-2 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        i === index
                          ? "w-9 bg-[#EA6A1A]"
                          : "w-2.5 bg-white/45 hover:bg-white/85"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setUserPaused((p) => !p)}
                aria-label={
                  userPaused
                    ? "Play slideshow and ticker"
                    : "Pause slideshow and ticker"
                }
                aria-pressed={userPaused}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0F172A] backdrop-blur-md border border-white/25 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {userPaused ? (
                  <Play className="w-4 h-4" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={prev}
                aria-label="Previous slide"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0F172A] backdrop-blur-md border border-white/25 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={next}
                aria-label="Next slide"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0F172A] backdrop-blur-md border border-white/25 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Royal Steel Blue Marquee — synced with Pause toggle */}
      <div className="relative z-20 bg-[#1558B0] text-white py-3.5 overflow-hidden marquee-track">
        <div
          className="flex w-max animate-marquee"
          style={userPaused ? { animationPlayState: "paused" } : undefined}
        >
          <div className="flex items-center">
            {QUICK_TRUST_STRIP.map((label, idx) => (
              <div
                key={`a-${label}-${idx}`}
                className="flex items-center gap-3 pr-10 text-sm font-semibold whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#FDBA74]" />
                <span>{label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center" aria-hidden="true">
            {QUICK_TRUST_STRIP.map((label, idx) => (
              <div
                key={`b-${label}-${idx}`}
                className="flex items-center gap-3 pr-10 text-sm font-semibold whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#FDBA74]" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-20 bg-[#1558B0]">
        <ArchitecturalDivider
          topColor="#1558B0"
          bottomColor="#FFFFFF"
          variant="slant-left"
          accentLine
        />
      </div>
    </section>
  );
};

export default HeroCarousel;
