import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Globe2, Building2, Layers } from "lucide-react";
import { renderWithSvgFlags } from "@/components/ui/CountryFlag";

gsap.registerPlugin(ScrollTrigger);

const PILLARS = [
  {
    icon: Layers,
    heading: "Design & Simulation",
    text: "2D/3D CAD modeling (SolidWorks, AutoCAD, CATIA, Creo, UG NX), ASME/ANSI drafting, CFD fluid simulation & FEA structural checks.",
  },
  {
    icon: Building2,
    heading: "Precision Manufacturing",
    text: "5-axis CNC / VMC machining job work, tool & die design, jigs/fixtures, and sanitary SS dairy, food & pharma components.",
  },
  {
    icon: Globe2,
    heading: "Design → Fabricate → Export (🇺🇸 Texas, USA)",
    text: "Single pipeline from 🇮🇳 Ahmedabad: products are designed in CAD by D & K Scientific (ASME/ANSI, AISC/AWS, FEA/CFD), fabricated with industrial-grade finishes by MJ Fabrication, and exported to 🇺🇸 Texas, USA (brackets, flanges, fixtures, racks & bolted flat-pack kits) alongside India, Europe, Australia & Brazil.",
  },
];

/**
 * ABOUT-ONLY GSAP ScrollTrigger Editorial Diagram:
 * Scrubbed vertical connecting line visually links MJ Fabrication (2003)
 * and sister company D & K Scientific (2022) in the same Ahmedabad hub.
 */
const SisterAboutStory = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const line = el.querySelector<SVGLineElement>(".dk-link-line");
        if (line) {
          const len = line.getTotalLength();
          gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(line, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: ".dk-duo-diagram",
              start: "top 80%",
              end: "bottom 55%",
              scrub: 0.7,
            },
          });
        }

        gsap.from(".dk-node", {
          x: -24,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.2,
          scrollTrigger: {
            trigger: ".dk-duo-diagram",
            start: "top 80%",
            once: true,
          },
        });

        gsap.from(".dk-about-pillar", {
          x: 26,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: ".dk-about-pillars",
            start: "top 82%",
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
      ref={ref}
      aria-label="Sister company connection on About page"
      className="py-20 lg:py-28 bg-white border-t border-[#DDE5F0] overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14 space-y-2.5">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
            Group Ecosystem · Nava Naroda, Ahmedabad
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Two Focused Businesses, One Local Address Hub
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Each venture stays specialized so you get real hands-on expertise without mixing up structural fabrication and precision engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left: Scroll-Drawn Two-Node Connection Diagram */}
          <div className="dk-duo-diagram lg:col-span-5 relative pl-10">
            <svg
              aria-hidden="true"
              className="absolute left-3 top-6 bottom-6 w-2 h-[calc(100%-3rem)]"
              viewBox="0 0 8 200"
              preserveAspectRatio="none"
            >
              <line x1="4" y1="0" x2="4" y2="200" stroke="#DDE5F0" strokeWidth="3" />
              <line
                className="dk-link-line"
                x1="4"
                y1="0"
                x2="4"
                y2="200"
                stroke="#1558B0"
                strokeWidth="3"
              />
            </svg>

            <div className="space-y-12">
              <div className="dk-node relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[34px] top-1.5 w-4 h-4 rounded-full bg-[#1558B0] ring-4 ring-[#EAF2FD]"
                />
                <div className="text-xs font-bold text-[#1558B0] uppercase tracking-wider">
                  Est. 2003 · Primary Workshop
                </div>
                <h3 className="font-display text-2xl font-extrabold text-[#0F172A] mt-1">
                  MJ Fabrication
                </h3>
                <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
                  Industrial &amp; govt sheds, petrol pump &amp; parking shades, farmhouse gazebos, AMC/GMC &amp; school steelwork, grills, doors, railings &amp; warehouse racks.
                </p>
              </div>

              <div className="dk-node relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[34px] top-1.5 w-4 h-4 rounded-full bg-[#EA6A1A] ring-4 ring-[#FFF3EB]"
                />
                <div className="text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                  Est. 2022 · Sister Venture
                </div>
                <h3 className="font-display text-2xl font-extrabold text-[#0F172A] mt-1">
                  D &amp; K Scientific
                </h3>
                <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
                  Engineering design consultancy, CFD/FEA simulation, 5-axis CNC/VMC machining &amp; sanitary SS dairy/pharma export parts.
                </p>
                <a
                  href="https://dandkscientific.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-3 text-sm font-bold text-[#1558B0] hover:text-[#C2410C] underline underline-offset-4 transition-colors"
                >
                  Visit dandkscientific.com
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Open Typographic Pillars (zero nested card clutter) */}
          <div className="dk-about-pillars lg:col-span-7 divide-y divide-[#DDE5F0] border-t border-b border-[#DDE5F0]">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.heading}
                  className="dk-about-pillar py-6 flex items-start gap-5"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#F4F7FC] border border-[#DDE5F0] text-[#1558B0] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-bold text-[#0F172A]">
                      {renderWithSvgFlags(item.heading)}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {renderWithSvgFlags(item.text)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SisterAboutStory;
