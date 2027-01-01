import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { renderWithSvgFlags } from "@/components/ui/CountryFlag";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { HERO_SLIDES, QUICK_TRUST_STRIP } from "@/data/companyData";
import {
  ensureGsapRegistered,
  gsap,
  GSAP_MEDIA,
  SplitText,
} from "@/lib/gsapSetup";
import { EASE_OUT } from "../motion/IndustrialMotion";
import { WeldingSparksCanvas } from "../motion/WeldingSparksCanvas";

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
  const scrollVeilRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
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
    // Deliberate, unhurried pace so the photograph can breathe
    const id = window.setInterval(next, 8200);
    return () => window.clearInterval(id);
  }, [isAutoplayPaused, next]);

  // 1. Mount camera choreography & restrained pinned ScrollTrigger transition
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
              scrollVeilRef.current,
            ],
            { clearProps: "all" }
          );
          return;
        }

        // Restrained slow camera settle so the photograph leads immediately
        if (bgLayerRef.current) {
          gsap.fromTo(
            bgLayerRef.current,
            { scale: isDesktop ? 1.06 : 1.03 },
            {
              scale: 1.01,
              duration: isDesktop ? 1.35 : 0.85,
              ease: "power3.out",
            }
          );
        }

        // Smooth scrubbed Hero-to-Content Camera Transition (desktop)
        // Uses unpinned scrub so NO empty pin-spacer gap appears beneath the ticker.
        // Scrolling forward dollies into the industrial scene; scrolling back reverses smoothly.
        if (isDesktop) {
          const heroExitTl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top 75px",
              end: "bottom 75px",
              scrub: 0.65,
            },
          });

          if (bgLayerRef.current) {
            heroExitTl.to(
              bgLayerRef.current,
              { scale: 1.12, yPercent: 8, ease: "none" },
              0
            );
          }
          if (copyLayerRef.current) {
            heroExitTl.to(
              copyLayerRef.current,
              { yPercent: -14, opacity: 0.15, ease: "none" },
              0
            );
          }
          if (scrollVeilRef.current) {
            heroExitTl.fromTo(
              scrollVeilRef.current,
              { opacity: 0 },
              { opacity: 0.42, ease: "none" },
              0.25
            );
          }
        } else if (bgLayerRef.current) {
          gsap.to(bgLayerRef.current, {
            yPercent: 4,
            scale: 1.05,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.55,
            },
          });
        }

        // Whisper-subtle mouse-tracking depth on desktop
        if (bgPointerRef.current && isDesktop) {
          quickXRef.current = gsap.quickTo(bgPointerRef.current, "x", {
            duration: 0.9,
            ease: "power3.out",
          });
          quickYRef.current = gsap.quickTo(bgPointerRef.current, "y", {
            duration: 0.9,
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

  // 2. Per-slide restrained editorial typography reveal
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
          gsap.set([eyebrowRef.current, headingRef.current, metaRef.current], {
            clearProps: "all",
          });
          return;
        }

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        if (eyebrowRef.current) {
          tl.fromTo(
            eyebrowRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.5 },
            0.05
          );
        }

        let split: SplitText | null = null;
        if (headingRef.current) {
          split = SplitText.create(headingRef.current, {
            type: "lines",
            mask: "lines",
            aria: "auto",
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(
                self.lines,
                { yPercent: 100, opacity: 0 },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: isDesktop ? 0.78 : 0.58,
                  stagger: 0.09,
                  ease: "power3.out",
                  delay: 0.08,
                  clearProps: "opacity",
                }
              ),
          });
        }

        if (metaRef.current) {
          tl.fromTo(
            metaRef.current,
            { y: 10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: "power2.out",
              clearProps: "transform",
            },
            0.28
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
  const sideOverlayRef = useRef<HTMLDivElement>(null);
  const bottomOverlayRef = useRef<HTMLDivElement>(null);
  const mobileOverlayRef = useRef<HTMLDivElement>(null);

  // Smooth GSAP cross-fade when adaptive contrast preset changes between slides
  useLayoutEffect(() => {
    ensureGsapRegistered();
    const els = [
      sideOverlayRef.current,
      bottomOverlayRef.current,
      mobileOverlayRef.current,
    ].filter(Boolean) as HTMLDivElement[];
    if (els.length === 0) return;

    if (shouldReduce) {
      gsap.set(els, { opacity: 1 });
      return;
    }

    const tween = gsap.fromTo(
      els,
      { opacity: 0.72 },
      { opacity: 1, duration: 0.65, ease: "power2.out" }
    );
    return () => {
      tween.kill();
    };
  }, [index, shouldReduce]);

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
        quickXRef.current?.(((e.clientX - r.left) / r.width - 0.5) * -8);
        quickYRef.current?.(((e.clientY - r.top) / r.height - 0.5) * -5);
      }}
      aria-roledescription="carousel"
      className="relative flex flex-col w-full bg-[#0B1220] overflow-x-clip"
    >
      {/* Hero Stage: explicit viewport-minus-chrome height (75px Header + 36px Ticker = 111px) */}
      <div className="relative w-full h-[540px] sm:h-[600px] lg:h-[calc(100svh-111px)] lg:min-h-[560px] lg:max-h-[980px] flex flex-col justify-center overflow-hidden">
        {/* Background Industrial Photography — Primary Visual Attraction */}
        <div
          ref={bgLayerRef}
          className="absolute inset-x-[-3%] inset-y-[-4%] will-change-transform"
        >
          <div ref={bgPointerRef} className="w-full h-full will-change-transform">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={slide.id}
                custom={direction}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: EASE_OUT }}
                className="absolute inset-0"
              >
                <img
                  src={slide.image}
                  alt=""
                  aria-hidden="true"
                  width={1344}
                  height={756}
                  decoding={index === 0 ? "sync" : "async"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  className={`w-full h-full object-cover ${slide.contrast.objectPositionClass}`}
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Adaptive Per-Slide Readability Overlays — calibrated to each photograph's lighting */}
        <div
          ref={sideOverlayRef}
          aria-hidden="true"
          data-lighting-preset={slide.contrast.preset}
          className="pointer-events-none absolute inset-0 transition-[background] duration-700"
          style={{ background: slide.contrast.sideGradient }}
        />
        <div
          ref={bottomOverlayRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-[background] duration-700"
          style={{ background: slide.contrast.bottomGradient }}
        />
        {/* Extra portrait mobile readability veil so text stays legible across bright mobile crops */}
        <div
          ref={mobileOverlayRef}
          aria-hidden="true"
          className="pointer-events-none lg:hidden absolute inset-0 bg-[#0B1220] transition-opacity duration-700"
          style={{ opacity: slide.contrast.mobileOverlayOpacity }}
        />

        {/* Subtle handoff veil during pinned scroll exit */}
        <div
          ref={scrollVeilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#0B1220] opacity-0 z-[15]"
        />

        {/* Atmospheric Welding Sparks — softened intensity, welding slide only */}
        {isWeldingSlide && !userPaused && !shouldReduce && (
          <WeldingSparksCanvas
            intensity={0.55}
            originX={0.71}
            originY={0.66}
            className="pointer-events-none absolute inset-0 w-full h-full z-10"
          />
        )}

        {/* Editorial Hero Typography & Clear Two-Action Hierarchy */}
        <div
          ref={copyLayerRef}
          className="relative z-20 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full pt-10 pb-24 sm:pt-14 sm:pb-24 lg:py-16 will-change-transform"
        >
          <span className="sr-only" aria-live="polite">
            {`Slide ${index + 1} of ${total}: ${slide.title}`}
          </span>
          <div
            key={slide.id}
            className="max-w-xl"
            style={{ textShadow: slide.contrast.textShadow }}
          >
            <div
              ref={eyebrowRef}
              className="flex items-center gap-3 mb-4 sm:mb-5 text-[11px] sm:text-xs font-medium tracking-[0.2em] text-white/85 uppercase"
            >
              <span className="w-6 h-[1px] bg-white/60" aria-hidden="true" />
              <span>{renderWithSvgFlags(slide.badge)}</span>
            </div>

            <h1
              ref={headingRef}
              className="font-display text-3xl sm:text-4xl lg:text-[44px] xl:text-[50px] font-semibold text-white tracking-[-0.02em] leading-[1.2] pb-1 mb-4 sm:mb-5"
            >
              {slide.title}
            </h1>

            <div ref={metaRef} className="space-y-6 sm:space-y-8">
              <p className="text-sm sm:text-base text-white/85 font-normal leading-relaxed max-w-md">
                {slide.description}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 sm:gap-4" style={{ textShadow: "none" }}>
                {slide.primaryLink.startsWith("http") ? (
                  <a
                    href={slide.primaryLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white font-medium text-sm transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1220]"
                  >
                    <span>{slide.primaryCta}</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                  </a>
                ) : (
                  <Link
                    to={slide.primaryLink}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1558B0] hover:bg-[#104791] text-white font-medium text-sm transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1220]"
                  >
                    <span>{slide.primaryCta}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </Link>
                )}

                {slide.secondaryLink.startsWith("http") ? (
                  <a
                    href={slide.secondaryLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-5 py-3 rounded-full bg-[#0B1220]/30 border border-white/35 hover:border-white/75 hover:bg-white/15 backdrop-blur-[2px] text-white font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {slide.secondaryCta}
                  </a>
                ) : (
                  <Link
                    to={slide.secondaryLink}
                    className="inline-flex items-center px-5 py-3 rounded-full bg-[#0B1220]/30 border border-white/35 hover:border-white/75 hover:bg-white/15 backdrop-blur-[2px] text-white font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {slide.secondaryCta}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Architectural Carousel Controls — comfortably seated inside hero stage */}
        <div className="absolute bottom-5 sm:bottom-7 inset-x-0 z-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-[11px] font-medium tracking-[0.18em] text-white/75 tabular-nums">
                0{index + 1} <span className="text-white/35 mx-1">—</span> 0{total}
              </span>
              <div className="flex items-center gap-1">
                {HERO_SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === index ? "true" : undefined}
                    className="py-2 px-1 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-sm"
                  >
                    <span
                      className={`block h-[1.5px] transition-all duration-500 ${
                        i === index
                          ? "w-8 bg-white"
                          : "w-4 bg-white/30 hover:bg-white/60"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1 drop-shadow-[0_1px_8px_rgba(11,18,32,0.85)]">
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={
                  userPaused
                    ? "Play slideshow and ticker"
                    : "Pause slideshow and ticker"
                }
                aria-pressed={userPaused}
                className="w-8 h-8 flex items-center justify-center text-white/80 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
              >
                {userPaused ? (
                  <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
                ) : (
                  <Pause className="w-3.5 h-3.5" strokeWidth={1.75} />
                )}
              </button>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="w-8 h-8 flex items-center justify-center text-white/80 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="w-8 h-8 flex items-center justify-center text-white/80 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Information Strip — flush directly at hero bottom edge (36px exact) */}
      <div className="relative z-20 shrink-0 h-9 flex items-center bg-[#0B1220] border-t border-white/10 text-white/70 overflow-hidden marquee-track">
        <div
          className="flex w-max animate-marquee"
          style={{
            animationDuration: "72s",
            ...(userPaused ? { animationPlayState: "paused" } : {}),
          }}
        >
          <div className="flex items-center">
            {QUICK_TRUST_STRIP.map((label, idx) => (
              <div
                key={`a-${label}-${idx}`}
                className="flex items-center gap-3 pr-10 text-[11px] font-medium tracking-[0.12em] uppercase whitespace-nowrap"
              >
                <span className="w-1 h-1 rounded-full bg-white/30" />
                <span>{label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center" aria-hidden="true">
            {QUICK_TRUST_STRIP.map((label, idx) => (
              <div
                key={`b-${label}-${idx}`}
                className="flex items-center gap-3 pr-10 text-[11px] font-medium tracking-[0.12em] uppercase whitespace-nowrap"
              >
                <span className="w-1 h-1 rounded-full bg-white/30" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroCarousel;
