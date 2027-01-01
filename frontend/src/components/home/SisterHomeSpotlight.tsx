import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { CountryFlag } from "@/components/ui/CountryFlag";
import CadToExportBlueprint from "./CadToExportBlueprint";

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

        // Smooth entrance for scroll-linked schematic container
        gsap.from(".dk-schematic-wrap", {
          y: 22,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".dk-schematic-wrap",
            start: "top 88%",
            once: true,
          },
        });
      }, el);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Engineering reference: sister venture D and K Scientific"
      className="relative bg-[#0F172A] text-white overflow-x-clip py-20 lg:py-28"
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

      {/* Parallax oversized engineering watermark — kept high behind the intro grid */}
      <div
        aria-hidden="true"
        className="dk-watermark pointer-events-none select-none absolute -right-8 top-24 lg:top-28 font-display text-[120px] sm:text-[170px] lg:text-[210px] font-extrabold tracking-tighter text-white/[0.025] leading-none whitespace-nowrap"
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
              <strong className="text-white">MJ Fabrication</strong> stays focused on sheds, shades, gazebos, grills, railings, racks &amp; site steelwork. For overseas &amp; <strong className="text-white inline-flex items-center gap-1"><CountryFlag code="US" className="w-[15px] h-[10px]" /> Texas, USA</strong> orders, we pair <strong className="text-white">CAD Design (D &amp; K) → Fabrication (MJ) → Export</strong> — from shop drawings &amp; CNC parts to industrial-grade hardware and bolted flat-pack kits.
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
              <span className="text-xs text-[#94A3B8] inline-flex items-center gap-1 flex-wrap">
                <span>Separate venture ·</span>
                <CountryFlag code="IN" className="w-[14px] h-[10px]" />
                <span>India,</span>
                <CountryFlag code="US" className="w-[14px] h-[10px]" />
                <span>Texas (USA) &amp; Export</span>
              </span>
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

        {/* Full-width scroll-linked CAD -> Manufacture -> Export Crate -> Runway takeoff schematic */}
        <div className="dk-schematic-wrap mt-12 lg:mt-14 w-full">
          <CadToExportBlueprint />
        </div>
      </div>
    </section>
  );
};

export default SisterHomeSpotlight;
