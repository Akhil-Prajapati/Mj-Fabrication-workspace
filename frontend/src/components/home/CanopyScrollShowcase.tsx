import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ShinyText } from "@/components/reactbits";
import { MagneticButton } from "@/components/motion/IndustrialMotion";
import {
  ensureGsapRegistered,
  gsap,
  GSAP_EASE,
  GSAP_MEDIA,
} from "@/lib/gsapSetup";

/**
 * Full-scale architectural ScrollTrigger aperture banner featuring MJ Fabrication's
 * wide-span daylight petrol pump steel canopy work. Single-engine GSAP scrub (no pin).
 */
const CanopyScrollShowcase = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);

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
          gsap.set([frameRef.current, imgRef.current, copyRef.current, reticleRef.current], {
            clearProps: "all",
          });
          return;
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: isDesktop ? "top 88%" : "top 92%",
            end: isDesktop ? "center 52%" : "top 35%",
            scrub: 0.6,
          },
        });

        if (frameRef.current) {
          tl.fromTo(
            frameRef.current,
            {
              clipPath: isDesktop
                ? "inset(6% 4% 6% 4% round 28px)"
                : "inset(3% 2% 3% 2% round 24px)",
            },
            {
              clipPath: "inset(0% 0% 0% 0% round 24px)",
              ease: "none",
            },
            0
          );
        }

        if (imgRef.current) {
          tl.fromTo(
            imgRef.current,
            { scale: isDesktop ? 1.12 : 1.06, yPercent: -3 },
            { scale: 1.0, yPercent: 2, ease: "none" },
            0
          );
        }

        if (copyRef.current) {
          tl.fromTo(
            copyRef.current,
            { y: 22, opacity: 0.45 },
            { y: 0, opacity: 1, ease: GSAP_EASE.draft },
            0.12
          );
        }

        if (reticleRef.current) {
          tl.fromTo(
            reticleRef.current.children,
            { scale: 0.7, opacity: 0 },
            { scale: 1, opacity: 1, stagger: 0.04, ease: GSAP_EASE.draft },
            0.25
          );
        }
      },
      section
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="py-16 lg:py-24 bg-white overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={frameRef}
          className="relative isolate w-full overflow-hidden rounded-3xl shadow-2xl border border-[#DDE5F0] bg-[#0F172A] min-h-[430px] sm:min-h-[440px] lg:h-[520px] flex flex-col justify-end will-change-[clip-path]"
        >
          <img
            ref={imgRef}
            src="/assets/hero/mj-petrol-pump-canopy.webp"
            alt="Wide-span daylight petrol pump steel canopy shade in Royal Steel Blue and white fascia with structural columns"
            width={1344}
            height={756}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/60 sm:via-[#0F172A]/40 to-[#0F172A]/15"
          />

          {/* Subtle architectural corner reticle marks */}
          <div
            ref={reticleRef}
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute inset-5 z-10"
          >
            <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#EA6A1A]/85 rounded-tl-sm" />
            <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-white/55 rounded-tr-sm" />
            <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-white/40 rounded-bl-sm" />
            <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#EA6A1A]/85 rounded-br-sm" />
          </div>

          <div
            ref={copyRef}
            className="relative z-10 w-full p-5 sm:p-10 lg:p-12 will-change-transform"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0F172A]/65 backdrop-blur-md border border-white/25 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#EA6A1A]" />
                  <ShinyText
                    text="Wide-Span Structural Canopies"
                    baseColor="rgba(255,255,255,0.92)"
                    shineColor="#FFFFFF"
                  />
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  Petrol Pump Shades, Parking Bays &amp; Farmhouse Gazebos
                </h2>
                <p className="text-sm sm:text-base text-[#E2E8F0] leading-relaxed">
                  Clean column-free steel spans engineered for Gujarat heat, monsoon winds, and long-term low maintenance — built and erected by our Nava Naroda team.
                </p>
              </div>

              <MagneticButton className="self-start lg:self-end shrink-0">
                <Link
                  to="/contact?scope=Petrol%20Pump%20%2F%20Parking%20Shade"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm shadow-lg transition-colors"
                >
                  Get Canopy Estimate
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CanopyScrollShowcase;
