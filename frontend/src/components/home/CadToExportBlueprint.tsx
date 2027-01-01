import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { CountryFlag, renderWithSvgFlags } from "@/components/ui/CountryFlag";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const STAGES = [
  { num: "01", label: "CAD · D & K", cls: "ce-step-1" },
  { num: "02", label: "Manufacture · MJ", cls: "ce-step-2" },
  { num: "03", label: "Export Crate", cls: "ce-step-3" },
  { num: "04", label: "Runway · 🇺🇸 TX, USA", cls: "ce-step-4" },
];

/**
 * Borderless, cinematic scroll-linked engineering timeline using CSS `position: sticky`
 * (zero GSAP pin-offset shifting!) + MotionPathPlugin for the airplane takeoff.
 *   01 CAD Design -> 02 Manufacture -> 03 Export Crate -> 04 Runway Takeoff (AMD -> TX, USA)
 */
const CadToExportBlueprint = () => {
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const wrap = scrollWrapRef.current;
    const track = trackRef.current;
    const svg = svgRef.current;
    if (!wrap || !track || !svg) return;

    const mm = gsap.matchMedia();

    const buildTimeline = (isMobile: boolean) => {
      const ctx = gsap.context(() => {
        const prepDraw = (selector: string) => {
          const nodes = svg.querySelectorAll<SVGGeometryElement>(selector);
          nodes.forEach((node) => {
            if (typeof node.getTotalLength === "function") {
              const len = node.getTotalLength();
              gsap.set(node, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len });
            }
          });
          return nodes;
        };

        const cadLines = prepDraw(".ce-cad-draw");
        const cadDims = svg.querySelectorAll(".ce-cad-dim");
        const arrow1 = prepDraw(".ce-arrow-1");
        const fabOutline = prepDraw(".ce-fab-draw");
        const fabWelds = svg.querySelectorAll(".ce-fab-weld");
        const fabSolid = svg.querySelectorAll(".ce-fab-solid");
        const fabSparks = svg.querySelectorAll(".ce-fab-spark");
        const arrow2 = prepDraw(".ce-arrow-2");
        const crateLines = prepDraw(".ce-crate-draw");
        const crateFill = svg.querySelectorAll(".ce-crate-fill");
        const arrow3 = prepDraw(".ce-arrow-3");
        const runwayLines = prepDraw(".ce-runway-draw");
        const runwayDashes = svg.querySelectorAll(".ce-runway-dash");
        const runwayLights = svg.querySelectorAll(".ce-runway-light");
        const flightClipRect = svg.querySelector("#ce-flight-clip-rect");
        const flightPath = svg.querySelector<SVGPathElement>("#ce-flight-path");
        const plane = svg.querySelector<SVGGElement>(".ce-plane");
        const routeLabels = svg.querySelectorAll(".ce-route-label");
        const progressBar = wrap.querySelector(".ce-progress-bar");
        const marqueeLine = wrap.querySelector(".ce-marquee-line");
        const step1 = wrap.querySelector(".ce-step-1");
        const step2 = wrap.querySelector(".ce-step-2");
        const step3 = wrap.querySelector(".ce-step-3");
        const step4 = wrap.querySelector(".ce-step-4");

        // Ensure everything starts cleanly hidden until its stage plays
        gsap.set(cadDims, { opacity: 0 });
        gsap.set(fabWelds, { opacity: 0, scaleX: 0, transformOrigin: "left center" });
        gsap.set(fabSolid, { opacity: 0, scale: 0.94, transformOrigin: "418px 128px" });
        gsap.set(fabSparks, { opacity: 0, scale: 0, transformOrigin: "center center" });
        gsap.set(crateFill, { opacity: 0 });
        gsap.set(runwayDashes, { opacity: 0 });
        gsap.set(runwayLights, { opacity: 0 });
        gsap.set(routeLabels, { opacity: 0, y: 6 });
        if (flightClipRect) gsap.set(flightClipRect, { attr: { width: 0 } });
        if (plane) gsap.set(plane, { opacity: 0 });
        if (progressBar) gsap.set(progressBar, { scaleX: 0, transformOrigin: "left center" });

        if (isMobile) {
          gsap.set(track, { x: 0 });
        } else {
          gsap.set(track, { clearProps: "x" });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrap,
            start: "top top+=80",
            end: "bottom bottom-=40",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });

        // Continuous thin progress bar across all 4 stages
        if (progressBar) {
          tl.to(progressBar, { scaleX: 1, duration: 4.4, ease: "none" }, 0);
        }

        // Single giant horizontal brand ticker scrolling cleanly BELOW the schematic
        if (marqueeLine) {
          tl.fromTo(
            marqueeLine,
            { xPercent: 4 },
            { xPercent: -48, duration: 4.4, ease: "none" },
            0
          );
        }

        // On mobile: smoothly pan horizontally across the wide 960px SVG track
        if (isMobile) {
          tl.to(
            track,
            {
              x: () => {
                const container = wrap.querySelector(".ce-viewport") as HTMLElement | null;
                const vw = container ? container.clientWidth : wrap.clientWidth;
                return -Math.max(0, track.scrollWidth - vw);
              },
              duration: 4.4,
              ease: "none",
            },
            0
          );
        }

        // STAGE 01: CAD Blueprint Draws
        if (step1) tl.to(step1, { color: "#FFFFFF", opacity: 1, duration: 0.25 }, 0);
        tl.to(cadLines, { strokeDashoffset: 0, duration: 0.95, stagger: 0.04, ease: "none" }, 0.05);
        tl.to(cadDims, { opacity: 1, duration: 0.35, stagger: 0.06, ease: "power1.out" }, 0.7);

        // Connector 1 -> 2
        tl.to(arrow1, { strokeDashoffset: 0, duration: 0.28, ease: "none" }, 1.0);

        // STAGE 02: Manufacture (Solidifies + Dashed Orange Weld Seams + Sparks)
        if (step2) tl.to(step2, { color: "#FFFFFF", opacity: 1, duration: 0.25 }, 1.12);
        tl.to(fabOutline, { strokeDashoffset: 0, duration: 0.55, stagger: 0.04, ease: "none" }, 1.14);
        tl.to(fabSolid, { opacity: 1, scale: 1, duration: 0.45, stagger: 0.05, ease: "power2.out" }, 1.42);
        tl.to(fabWelds, { opacity: 1, scaleX: 1, duration: 0.35, stagger: 0.06, ease: "power1.out" }, 1.6);
        tl.to(fabSparks, { opacity: 1, scale: 1.35, duration: 0.2, stagger: 0.04, ease: "power2.out" }, 1.78)
          .to(fabSparks, { opacity: 0.35, scale: 0.75, duration: 0.25, stagger: 0.04 }, 1.98);

        // Connector 2 -> 3
        tl.to(arrow2, { strokeDashoffset: 0, duration: 0.28, ease: "none" }, 2.1);

        // STAGE 03: Export Crate
        if (step3) tl.to(step3, { color: "#FDBA74", opacity: 1, duration: 0.25 }, 2.22);
        tl.to(crateLines, { strokeDashoffset: 0, duration: 0.65, stagger: 0.04, ease: "none" }, 2.24);
        tl.to(crateFill, { opacity: 1, duration: 0.35, ease: "power1.out" }, 2.62);

        // Connector 3 -> 4
        tl.to(arrow3, { strokeDashoffset: 0, duration: 0.28, ease: "none" }, 2.84);

        // STAGE 04: Runway Lights & Plane Takeoff locked cleanly on flight arc
        if (step4) tl.to(step4, { color: "#FDBA74", opacity: 1, duration: 0.25 }, 2.95);
        tl.to(runwayLines, { strokeDashoffset: 0, duration: 0.45, stagger: 0.04, ease: "none" }, 2.95);
        tl.to(runwayDashes, { opacity: 1, duration: 0.25 }, 3.12);
        tl.to(runwayLights, { opacity: 1, duration: 0.25, stagger: 0.03 }, 3.15);
        tl.to(routeLabels, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08 }, 3.2);

        if (flightClipRect) {
          tl.to(flightClipRect, { attr: { width: 290 }, duration: 1.15, ease: "none" }, 3.22);
        }

        if (plane && flightPath) {
          tl.to(plane, { opacity: 1, duration: 0.1 }, 3.2);
          tl.to(
            plane,
            {
              duration: 1.15,
              ease: "none",
              motionPath: {
                path: flightPath,
                align: flightPath,
                alignOrigin: [0.5, 0.5],
                autoRotate: true,
              },
            },
            3.22
          );
        }
      }, wrap);

      return () => ctx.revert();
    };

    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => buildTimeline(false));
    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => buildTimeline(true));

    return () => mm.revert();
  }, []);

  return (
    /* Tall outer scroll runway enables CSS sticky — stays 100% centered with zero JS pin offset bugs */
    <div ref={scrollWrapRef} className="relative w-full h-[215vh] md:h-[220vh]">
      <div
        role="img"
        aria-label="Cinematic scroll-linked engineering timeline: 01 CAD design at D and K Scientific, 02 steel fabrication at MJ Fabrication, 03 export crating, and 04 runway takeoff air freight from Ahmedabad to Texas, USA."
        className="sticky top-20 md:top-24 w-full py-6 sm:py-8 border-y border-white/15 bg-[#0F172A]"
      >
        {/* Minimal editorial header */}
        <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-3 mb-4 sm:mb-6">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#EA6A1A]" aria-hidden="true" />
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#93C5FD] inline-flex items-center gap-1.5 flex-wrap">
              <span>End-to-End Export Pipeline ·</span>
              <CountryFlag code="IN" className="w-[15px] h-[10px]" />
              <span>AMD →</span>
              <CountryFlag code="US" className="w-[15px] h-[10px]" />
              <span>TX, USA</span>
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#64748B]">
            Scroll to play sequence
          </span>
        </div>

        {/* Viewport clips horizontal pan cleanly on mobile */}
        <div className="ce-viewport relative z-10 w-full overflow-hidden">
          <div ref={trackRef} className="w-[960px] md:w-full will-change-transform">
            <svg
              ref={svgRef}
              viewBox="0 0 1120 248"
              className="w-full h-auto block"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="ce-steel-grad-w" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="50%" stopColor="#1D4ED8" />
                  <stop offset="100%" stopColor="#1E3A8A" />
                </linearGradient>
                <linearGradient id="ce-metal-pipe-w" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#CBD5E1" />
                  <stop offset="45%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#1E293B" />
                </linearGradient>
                <linearGradient id="ce-crate-side-w" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EA6A1A" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#9A3412" stopOpacity="0.14" />
                </linearGradient>
                <linearGradient id="ce-runway-surface" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#1E293B" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#0F172A" stopOpacity="0.4" />
                </linearGradient>
                {/* ClipPath reveals dashed flight path cleanly behind the plane */}
                <clipPath id="ce-flight-clip">
                  <rect id="ce-flight-clip-rect" x="790" y="40" width="290" height="160" />
                </clipPath>
              </defs>

              {/* Hairline stage dividers */}
              <line x1="278" y1="22" x2="278" y2="226" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 6" />
              <line x1="556" y1="22" x2="556" y2="226" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 6" />
              <line x1="772" y1="22" x2="772" y2="226" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 6" />

              {/* ========================= STAGE 01: CAD DESIGN ========================= */}
              <g>
                <text x="140" y="34" textAnchor="middle" fill="#93C5FD" fontSize="10" fontWeight="700" letterSpacing="1.6">
                  01 · CAD DESIGN
                </text>

                <line className="ce-cad-draw" x1="70" y1="126" x2="210" y2="126" stroke="#60A5FA" strokeWidth="0.9" opacity="0.5" />
                <line className="ce-cad-draw" x1="140" y1="58" x2="140" y2="194" stroke="#60A5FA" strokeWidth="0.9" opacity="0.5" />

                <circle className="ce-cad-draw" cx="140" cy="126" r="52" fill="none" stroke="#60A5FA" strokeWidth="2.2" />
                <circle className="ce-cad-draw" cx="140" cy="126" r="39" fill="none" stroke="#93C5FD" strokeWidth="1" opacity="0.65" />
                <circle className="ce-cad-draw" cx="140" cy="126" r="27" fill="none" stroke="#93C5FD" strokeWidth="1" opacity="0.78" />
                <circle className="ce-cad-draw" cx="140" cy="126" r="20" fill="none" stroke="#60A5FA" strokeWidth="2" />

                {[0, 60, 120, 180, 240, 300].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const bx = 140 + Math.cos(rad) * 39;
                  const by = 126 + Math.sin(rad) * 39;
                  return (
                    <circle
                      key={deg}
                      className="ce-cad-draw"
                      cx={bx.toFixed(1)}
                      cy={by.toFixed(1)}
                      r="4.8"
                      fill="none"
                      stroke="#FDBA74"
                      strokeWidth="1.5"
                    />
                  );
                })}

                <g className="ce-cad-dim" fontSize="9" fill="#CBD5E1" fontFamily="monospace">
                  <line x1="88" y1="56" x2="192" y2="56" stroke="#94A3B8" strokeWidth="1" />
                  <line x1="88" y1="50" x2="88" y2="62" stroke="#94A3B8" strokeWidth="1" />
                  <line x1="192" y1="50" x2="192" y2="62" stroke="#94A3B8" strokeWidth="1" />
                  <rect x="119" y="48" width="42" height="14" fill="#0F172A" />
                  <text x="140" y="58" textAnchor="middle" fill="#93C5FD" fontWeight="700">Ø160</text>
                  <text x="140" y="204" textAnchor="middle" fill="#94A3B8">ASME / AISC · 6×Ø12</text>
                  <text x="140" y="220" textAnchor="middle" fill="#FFFFFF" fontWeight="700" fontSize="10" fontFamily="sans-serif">
                    D &amp; K Scientific
                  </text>
                </g>
              </g>

              {/* Connector 1 -> 2 */}
              <path className="ce-arrow-1" d="M 244 126 L 304 126 M 297 119 L 305 126 L 297 133" fill="none" stroke="#EA6A1A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

              {/* ========================= STAGE 02: MANUFACTURE ========================= */}
              <g>
                <text x="418" y="34" textAnchor="middle" fill="#93C5FD" fontSize="10" fontWeight="700" letterSpacing="1.6">
                  02 · MANUFACTURE
                </text>

                <g className="ce-fab-solid">
                  <rect x="356" y="164" width="124" height="12" fill="#334155" stroke="#60A5FA" strokeWidth="1.2" />
                  <rect x="388" y="84" width="60" height="80" fill="url(#ce-metal-pipe-w)" stroke="#94A3B8" strokeWidth="1.1" />
                  <rect x="364" y="72" width="108" height="17" fill="url(#ce-steel-grad-w)" stroke="#93C5FD" strokeWidth="1.3" />
                  {[376, 396, 440, 460].map((x) => (
                    <rect key={x} x={x - 3.5} y="66" width="7" height="6" fill="#E2E8F0" />
                  ))}
                  <polygon points="368,164 388,164 388,130" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="1" />
                  <polygon points="468,164 448,164 448,130" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="1" />
                </g>

                <rect className="ce-fab-draw" x="364" y="72" width="108" height="17" fill="none" stroke="#93C5FD" strokeWidth="1.7" />
                <rect className="ce-fab-draw" x="388" y="89" width="60" height="75" fill="none" stroke="#CBD5E1" strokeWidth="1.5" />
                <line className="ce-fab-draw" x1="356" y1="164" x2="480" y2="164" stroke="#93C5FD" strokeWidth="2" />

                {/* Dashed orange weld seams animated via opacity + scaleX (never fights dasharray!) */}
                <line className="ce-fab-weld" x1="386" y1="89" x2="450" y2="89" stroke="#EA6A1A" strokeWidth="3.2" strokeDasharray="5 2.5" />
                <line className="ce-fab-weld" x1="382" y1="164" x2="454" y2="164" stroke="#EA6A1A" strokeWidth="3.2" strokeDasharray="5 2.5" />

                <g className="ce-fab-spark">
                  <circle cx="452" cy="87" r="3" fill="#FDBA74" />
                  <circle cx="462" cy="77" r="2" fill="#FB923C" />
                  <circle cx="464" cy="91" r="1.6" fill="#FEF08A" />
                  <circle cx="380" cy="158" r="2.6" fill="#FDBA74" />
                  <circle cx="371" cy="150" r="1.7" fill="#FB923C" />
                </g>

                <g className="ce-fab-solid" fontSize="9" fontFamily="monospace">
                  <text x="418" y="204" textAnchor="middle" fill="#94A3B8">SS 304 · WELD · COAT</text>
                  <text x="418" y="220" textAnchor="middle" fill="#FFFFFF" fontWeight="700" fontSize="10" fontFamily="sans-serif">
                    MJ Fabrication
                  </text>
                </g>
              </g>

              {/* Connector 2 -> 3 */}
              <path className="ce-arrow-2" d="M 520 126 L 580 126 M 573 119 L 581 126 L 573 133" fill="none" stroke="#EA6A1A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

              {/* ========================= STAGE 03: EXPORT CRATE ========================= */}
              <g>
                <text x="664" y="34" textAnchor="middle" fill="#FDBA74" fontSize="10" fontWeight="700" letterSpacing="1.6">
                  03 · EXPORT CRATE
                </text>

                <g className="ce-crate-fill">
                  <polygon points="616,100 664,74 712,100 664,126" fill="rgba(234,106,26,0.16)" />
                  <polygon points="616,100 664,126 664,176 616,150" fill="url(#ce-crate-side-w)" />
                  <polygon points="712,100 664,126 664,176 712,150" fill="rgba(21,88,176,0.26)" />
                </g>

                <polygon className="ce-crate-draw" points="616,100 664,74 712,100 712,150 664,176 616,150" fill="none" stroke="#FDBA74" strokeWidth="2" strokeLinejoin="round" />
                <line className="ce-crate-draw" x1="616" y1="100" x2="664" y2="126" stroke="#FDBA74" strokeWidth="1.5" />
                <line className="ce-crate-draw" x1="712" y1="100" x2="664" y2="126" stroke="#FDBA74" strokeWidth="1.5" />
                <line className="ce-crate-draw" x1="664" y1="126" x2="664" y2="176" stroke="#FDBA74" strokeWidth="1.5" />
                <line className="ce-crate-draw" x1="616" y1="150" x2="664" y2="126" stroke="#FB923C" strokeWidth="1" opacity="0.7" />
                <line className="ce-crate-draw" x1="664" y1="176" x2="712" y2="100" stroke="#93C5FD" strokeWidth="0.9" opacity="0.45" />

                <g className="ce-crate-fill">
                  <rect x="670" y="130" width="35" height="17" fill="#0B1322" fillOpacity="0.9" stroke="#93C5FD" strokeWidth="0.9" />
                  <text x="687.5" y="141.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="800" fontFamily="monospace">
                    TX·US
                  </text>
                  <text x="664" y="204" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">PACKED · ISPM-15</text>
                  <text x="664" y="220" textAnchor="middle" fill="#FFFFFF" fontWeight="700" fontSize="10" fontFamily="sans-serif">
                    Ready to Dispatch
                  </text>
                </g>
              </g>

              {/* Connector 3 -> 4 */}
              <path className="ce-arrow-3" d="M 738 126 L 784 126 M 777 119 L 785 126 L 777 133" fill="none" stroke="#EA6A1A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

              {/* ========================= STAGE 04: RUNWAY & AIR EXPORT ========================= */}
              <g>
                <text x="946" y="34" textAnchor="middle" fill="#FDBA74" fontSize="10" fontWeight="700" letterSpacing="1.6">
                  04 · RUNWAY TO TEXAS
                </text>

                {/* Destination beacon + crisp Texas Lone Star flag */}
                <g className="ce-route-label">
                  <circle cx="1074" cy="78" r="16" fill="#EA6A1A" opacity="0.16" />
                  <circle cx="1074" cy="78" r="5" fill="#EA6A1A" stroke="#FFFFFF" strokeWidth="1.4" />
                  {/* Mini SVG Texas Lone Star Flag */}
                  <g transform="translate(1041, 45)">
                    <rect x="0" y="0" width="16" height="11" rx="1" fill="#FFFFFF" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5" />
                    <rect x="0" y="5.5" width="16" height="5.5" fill="#BF0A30" />
                    <rect x="0" y="0" width="5.5" height="11" fill="#002868" />
                    <polygon points="2.75,3.2 3.3,4.85 5,4.85 3.6,5.85 4.15,7.5 2.75,6.5 1.35,7.5 1.9,5.85 0.5,4.85 2.2,4.85" fill="#FFFFFF" />
                  </g>
                  <text x="1062" y="54" textAnchor="start" fill="#FDBA74" fontSize="9.5" fontWeight="800" fontFamily="monospace">
                    TX, USA
                  </text>
                </g>

                {/* Tarmac runway */}
                <rect x="790" y="160" width="150" height="24" fill="url(#ce-runway-surface)" />
                <line className="ce-runway-draw" x1="790" y1="160" x2="940" y2="160" stroke="#64748B" strokeWidth="1.2" />
                <line className="ce-runway-draw" x1="790" y1="184" x2="940" y2="184" stroke="#64748B" strokeWidth="1.2" />
                <line className="ce-runway-dash" x1="802" y1="172" x2="932" y2="172" stroke="#E2E8F0" strokeWidth="1.8" strokeDasharray="10 8" />
                <g className="ce-runway-light" fill="#CBD5E1" opacity="0.75">
                  <rect x="795" y="164" width="3" height="3" />
                  <rect x="795" y="170.5" width="3" height="3" />
                  <rect x="795" y="177" width="3" height="3" />
                </g>
                {[816, 842, 868, 894, 920].map((lx) => (
                  <circle key={lx} className="ce-runway-light" cx={lx} cy="189" r="1.8" fill="#FDBA74" />
                ))}

                {/* Dashed flight arc revealed cleanly by clip-rect (never fights MotionPathPlugin!) */}
                <g clipPath="url(#ce-flight-clip)">
                  <path
                    id="ce-flight-path"
                    d="M 806 172 L 882 172 C 942 172, 956 102, 1070 78"
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                </g>

                {/* Airplane locked dead-center on flight arc via MotionPathPlugin */}
                <g className="ce-plane">
                  <line x1="-28" y1="0" x2="-10" y2="0" stroke="#FDBA74" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
                  <path
                    d="M -14 -2.2 L 10 -2.2 Q 19 -1 19 0 Q 19 1 10 2.2 L -14 2.2 Z"
                    fill="#FFFFFF"
                  />
                  <polygon points="-14,-2 -19,-9.5 -10,-9.5 -6,-2" fill="#EA6A1A" />
                  <polygon points="-2,1.5 4,1.5 -5,10 -9.5,10" fill="#60A5FA" />
                  <polygon points="-1,-1.5 4,-1.5 -4,-9 -7.5,-9" fill="#93C5FD" opacity="0.9" />
                  <path d="M 11 -1.2 L 15 0 L 11 0 Z" fill="#0F172A" />
                </g>

                {/* Route labels */}
                <g className="ce-route-label" fontSize="9" fontFamily="monospace">
                  <circle cx="806" cy="172" r="3" fill="#93C5FD" />
                  {/* Mini SVG Indian Tricolor Flag */}
                  <g transform="translate(806, 195)">
                    <rect x="0" y="0" width="16" height="11" rx="1" fill="#FFFFFF" stroke="rgba(255,255,255,0.35)" strokeWidth="0.4" />
                    <rect x="0" y="0" width="16" height="3.67" fill="#FF9933" />
                    <rect x="0" y="7.33" width="16" height="3.67" fill="#138808" />
                    <circle cx="8" cy="5.5" r="1.45" fill="none" stroke="#000080" strokeWidth="0.55" />
                  </g>
                  <text x="826" y="204" textAnchor="start" fill="#CBD5E1" fontWeight="700">AMD · Runway</text>
                  <text x="1074" y="204" textAnchor="end" fill="#FDBA74" fontWeight="700">IAH / DFW / AUS</text>
                  <text x="946" y="220" textAnchor="middle" fill="#FFFFFF" fontWeight="700" fontSize="10" fontFamily="sans-serif">
                    Ahmedabad (IN) → Texas, USA
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </div>

        {/* Open typographic timeline rail */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/10">
          <div
            aria-hidden="true"
            className="ce-progress-bar absolute top-[-1px] left-0 right-0 h-[2px] bg-gradient-to-r from-[#1558B0] via-[#60A5FA] to-[#EA6A1A]"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] sm:text-xs font-semibold tracking-wide">
            {STAGES.map((stage) => (
              <div
                key={stage.num}
                className={`${stage.cls} flex items-center gap-2 text-[#64748B] opacity-70`}
              >
                <span className="font-mono text-[10px] text-[#EA6A1A]">{stage.num}</span>
                <span>{renderWithSvgFlags(stage.label)}</span>
              </div>
            ))}
          </div>
        </div>
        {/* Full-bleed edge-to-edge crisp single-line horizontal scroll ticker BELOW the timeline rail */}
        <div
          aria-hidden="true"
          className="relative left-1/2 -translate-x-1/2 w-screen mt-7 pt-6 border-t border-white/15 overflow-hidden select-none pointer-events-none"
        >
          <div className="ce-marquee-line font-display font-extrabold uppercase tracking-[-0.03em] text-[78px] sm:text-[136px] lg:text-[184px] leading-[0.9] py-1 whitespace-nowrap text-white/95 antialiased">
            <span>D &amp; K SCIENTIFIC</span>
            <span className="mx-8 text-[#EA6A1A]">·</span>
            <span>MJ FABRICATION</span>
            <span className="mx-8 text-[#60A5FA]">·</span>
            <span>CAD TO EXPORT</span>
            <span className="mx-8 text-[#EA6A1A]">·</span>
            <span className="inline-flex items-center gap-3">
              <CountryFlag code="US" className="w-[0.95em] h-[0.65em] rounded-[4px]" />
              <span>TX, USA</span>
            </span>
            <span className="mx-8 text-[#60A5FA]">·</span>
            <span>D &amp; K SCIENTIFIC</span>
            <span className="mx-8 text-[#EA6A1A]">·</span>
            <span>MJ FABRICATION</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CadToExportBlueprint;
