import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp, ArrowUpRight, Hammer, Compass } from "lucide-react";
import { scrollToQuoteForm } from "@/lib/scrollToQuoteForm";
import { CountryFlag } from "@/components/ui/CountryFlag";

gsap.registerPlugin(ScrollTrigger);

/**
 * CONTACT-ONLY GSAP ScrollTrigger Routing Strip:
 * Practical opposing two-lane "Which Team Do You Need?" selector so visitors
 * immediately reach the right business without reading a repeated banner card.
 */
const SisterContactRouting = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 84%",
            once: true,
          },
        });

        tl.from(".dk-lane-left", {
          x: -36,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
        })
          .from(
            ".dk-lane-right",
            {
              x: 36,
              opacity: 0,
              duration: 0.65,
              ease: "power3.out",
            },
            "<"
          )
          .from(
            ".dk-or-badge",
            {
              scale: 0,
              rotate: -25,
              duration: 0.45,
              ease: "back.out(1.9)",
            },
            "-=0.35"
          );
      }, el);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const scrollToForm = () => {
    scrollToQuoteForm(true);
  };

  return (
    <section
      ref={ref}
      aria-label="Route your enquiry to the right team"
      className="py-12 lg:py-16 bg-white border-t border-[#DDE5F0] overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
            Quick Enquiry Routing
          </span>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-2 rounded-3xl overflow-hidden shadow-md border border-[#DDE5F0]">
          {/* Left Lane: Primary — MJ Fabrication */}
          <div className="dk-lane-left bg-[#1558B0] text-white p-7 sm:p-9 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#DBEAFE]">
                <Hammer className="w-4 h-4 text-[#FDBA74]" />
                Use the Form Above
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                MJ Fabrication
              </h2>
              <p className="text-sm text-[#EFF6FF] leading-relaxed">
                Industrial &amp; govt sheds, petrol pump canopies, parking shades, farmhouse gazebos, AMC/GMC &amp; school steelwork, grills, doors, railings, gates &amp; warehouse racks.
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToForm}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#1558B0] hover:bg-[#EAF2FD] text-sm font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowUp className="w-4 h-4" />
              Go to Quote Form
            </button>
          </div>

          {/* Center Elastic "OR" Badge */}
          <span
            aria-hidden="true"
            className="dk-or-badge hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white border-2 border-[#DDE5F0] text-[#0F172A] text-xs font-extrabold items-center justify-center shadow-lg"
          >
            OR
          </span>

          {/* Right Lane: Secondary — D & K Scientific */}
          <div className="dk-lane-right bg-[#0F172A] text-white p-7 sm:p-9 lg:p-10 flex flex-col justify-between gap-6 border-t md:border-t-0 md:border-l border-white/10">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#93C5FD]">
                <Compass className="w-4 h-4 text-[#EA6A1A]" />
                Sister Engineering Venture
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                D &amp; K Scientific
              </h2>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Engineering design, 2D/3D CAD modeling &amp; technical development (plus CFD/FEA &amp; CNC/VMC). Feeds production drawings directly to MJ Fabrication in <CountryFlag code="IN" className="w-[15px] h-[10px] mx-0.5" /> India for <CountryFlag code="US" className="w-[15px] h-[10px] mx-0.5" /> Houston &amp; Dallas–Fort Worth, TX inquiries.
              </p>
            </div>

            <a
              href="https://dandkscientific.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="group self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-transparent border border-white/35 hover:bg-[#C2410C] hover:border-[#C2410C] text-white text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Visit dandkscientific.com</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SisterContactRouting;
