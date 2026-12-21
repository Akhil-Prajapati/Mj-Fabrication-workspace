import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const CAPABILITY_ROWS = [
  {
    num: "01",
    title: "2D / 3D CAD Drafting & Reverse Engineering",
    detail: "AutoCAD, SolidWorks, CATIA, Creo & ASME/ANSI manufacturing drawings.",
  },
  {
    num: "02",
    title: "CFD Fluid Simulation & Structural Analysis",
    detail: "Flow simulation, FEA checks & strength validation before fabrication.",
  },
  {
    num: "03",
    title: "5-Axis CNC / VMC Job Work & Tool Design",
    detail: "Precision machined components, jigs, fixtures & sheet-metal tooling.",
  },
  {
    num: "04",
    title: "Dairy, Food & Pharma SS Equipment",
    detail: "Sanitary SS 304 welded piping, panels & international export hardware.",
  },
];

/**
 * HOME-ONLY GSAP ScrollTrigger Showcase:
 * Dramatic dark architectural drafting rail for sister venture D & K Scientific.
 * Distinct open-editorial layout (zero repetitive boxes) replacing HomeProcessStrip.
 */
const SisterHomeSpotlight = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // Scrubbed horizontal drafting datum line across the top
        gsap.fromTo(
          ".dk-datum-line",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              end: "top 35%",
              scrub: 0.6,
            },
          }
        );

        // Oversized subtle parallax blueprint watermark
        gsap.fromTo(
          ".dk-watermark",
          { yPercent: 18 },
          {
            yPercent: -18,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );

        // Left editorial headline crisp reveal
        gsap.from(".dk-home-intro", {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: el,
            start: "top 78%",
            once: true,
          },
        });

        // Borderless numbered engineering rows sweep in sequentially
        gsap.from(".dk-home-row", {
          x: 32,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: {
            trigger: ".dk-home-list",
            start: "top 82%",
            once: true,
          },
        });

        // Hairline row dividers draw left-to-right
        gsap.from(".dk-row-rule", {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.1,
          scrollTrigger: {
            trigger: ".dk-home-list",
            start: "top 82%",
            once: true,
          },
        });

        // Smooth architectural frame reveal + subtle parallax zoom on banner photo
        gsap.fromTo(
          ".dk-photo-frame",
          { clipPath: "inset(10% 0% 0% 0% round 20px)", opacity: 0 },
          {
            clipPath: "inset(0% 0% 0% 0% round 20px)",
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".dk-photo-frame",
              start: "top 85%",
              once: true,
            },
          }
        );

        gsap.fromTo(
          ".dk-photo-img",
          { scale: 1.09 },
          {
            scale: 1.0,
            ease: "none",
            scrollTrigger: {
              trigger: ".dk-photo-frame",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }, el);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Engineering reference: sister venture D and K Scientific"
      className="relative bg-[#0F172A] text-white overflow-hidden py-20 lg:py-28"
    >
      {/* Subtle blueprint grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(147,197,253,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(147,197,253,0.16) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Parallax oversized engineering watermark */}
      <div
        aria-hidden="true"
        className="dk-watermark pointer-events-none select-none absolute -right-8 top-1/2 -translate-y-1/2 font-display text-[120px] sm:text-[180px] lg:text-[230px] font-extrabold tracking-tighter text-white/[0.03] leading-none whitespace-nowrap"
      >
        D&amp;K · CAD
      </div>

      {/* Scrubbed top blue-to-orange drafting rule */}
      <div
        aria-hidden="true"
        className="dk-datum-line origin-left absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#1558B0] via-[#60A5FA] to-[#EA6A1A]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Bold Editorial Lead */}
          <div className="lg:col-span-5 space-y-6">
            <span className="dk-home-intro inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-[#93C5FD]">
              <span className="w-2 h-2 rounded-full bg-[#EA6A1A]" />
              Sister Engineering Reference
            </span>

            <h2 className="dk-home-intro font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.12] tracking-tight">
              Need Engineering Drawings or CNC Machining Too?
            </h2>

            <p className="dk-home-intro text-sm sm:text-base text-[#CBD5E1] leading-relaxed max-w-md">
              <strong className="text-white">MJ Fabrication</strong> stays focused on sheds, shades, gazebos, grills, railings, racks &amp; site steelwork. For advanced CAD, CFD simulations, or precision machined parts, explore our sister firm in Nava Naroda.
            </p>

            <div className="dk-home-intro pt-2 flex flex-wrap items-center gap-4">
              <a
                href="https://dandkscientific.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Explore D &amp; K Scientific</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <span className="text-xs text-[#94A3B8]">
                Separate venture · India &amp; Export
              </span>
            </div>

            {/* Crisp GSAP-revealed engineering studio photograph */}
            <div className="dk-photo-frame relative mt-4 rounded-2xl overflow-hidden border border-white/15 shadow-2xl aspect-[16/9] bg-[#172033]">
              <img
                src="/images/dk-engineering-cad.webp"
                alt="3D CAD engineering workstation alongside stainless steel sanitary fittings and flange at D & K Scientific"
                loading="lazy"
                className="dk-photo-img w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-transparent to-transparent"
              />
              <div className="absolute bottom-3.5 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-[#0F172A]/75 backdrop-blur-sm border border-white/20 font-semibold text-white">
                  CAD · CFD · SS 304 Parts
                </span>
                <span className="text-[#E2E8F0] font-medium">
                  Nava Naroda, Ahmedabad
                </span>
              </div>
            </div>
          </div>

          {/* Right: Borderless Open-Editorial Numbered Rail (zero boxy cards!) */}
          <div className="dk-home-list lg:col-span-7">
            {CAPABILITY_ROWS.map((row) => (
              <div key={row.num} className="dk-home-row relative py-6 first:pt-2">
                <div className="flex items-start gap-5 sm:gap-7">
                  <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#FDBA74] tabular-nums shrink-0 leading-none pt-1">
                    {row.num}
                  </span>
                  <div className="space-y-1.5 min-w-0">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                      {row.title}
                    </h3>
                    <p className="text-sm text-[#CBD5E1] leading-relaxed">
                      {row.detail}
                    </p>
                  </div>
                </div>
                <div
                  aria-hidden="true"
                  className="dk-row-rule mt-6 h-px w-full bg-gradient-to-r from-[#60A5FA]/45 via-white/15 to-transparent"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SisterHomeSpotlight;
