import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ensureGsapRegistered, gsap, GSAP_MEDIA } from "@/lib/gsapSetup";

/**
 * Pinned scroll-controlled industrial visual transformation:
 * Act 01: CAD Blueprint truss elevation draws itself in precision strokes.
 * Act 02: Camera pushes in & tilts plane into dimensional engineering view.
 * Act 03: Cinematic shutter wipe reveals the real completed steel shed.
 *
 * Fully reversible on scroll up. Non-pinned responsive layout on mobile/tablet.
 */
export const BlueprintTransformSequence = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const blueprintLayerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const photoRevealRef = useRef<HTMLDivElement>(null);
  const photoImgRef = useRef<HTMLImageElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const act1Ref = useRef<HTMLDivElement>(null);
  const act2Ref = useRef<HTMLDivElement>(null);
  const act3Ref = useRef<HTMLDivElement>(null);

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

        const paths = svgRef.current
          ? Array.from(svgRef.current.querySelectorAll<SVGGeometryElement>(".bp-stroke"))
          : [];

        if (reduced) {
          paths.forEach((p) => {
            p.style.strokeDasharray = "none";
            p.style.strokeDashoffset = "0";
          });
          gsap.set([photoRevealRef.current, act3Ref.current], {
            clearProps: "all",
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
          });
          return;
        }

        // Prepare stroke dash lengths for precision CAD drawing
        paths.forEach((path) => {
          const length = path.getTotalLength ? path.getTotalLength() : 600;
          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
        });

        if (!isDesktop) {
          // Mobile/tablet: clean unpinned scroll-linked reveal
          paths.forEach((p) => {
            gsap.set(p, { strokeDashoffset: 0 });
          });
          if (photoRevealRef.current) {
            gsap.fromTo(
              photoRevealRef.current,
              { clipPath: "inset(12% 0% 0% 0%)", opacity: 0.35 },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top 78%",
                  end: "center 55%",
                  scrub: 0.5,
                },
              }
            );
          }
          return;
        }

        // Desktop: pinned 3-act cinematic sequence
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 75px",
            end: "+=145%",
            scrub: 0.65,
            pin: true,
            anticipatePin: 1,
          },
        });

        // Progress track across entire transformation
        if (progressFillRef.current) {
          tl.fromTo(
            progressFillRef.current,
            { scaleX: 0 },
            { scaleX: 1, ease: "none", duration: 1 },
            0
          );
        }

        // ACT 01 (0.00 -> 0.36): Blueprint lines draw in with technical precision
        if (paths.length > 0) {
          tl.to(
            paths,
            {
              strokeDashoffset: 0,
              duration: 0.34,
              stagger: 0.025,
              ease: "power2.inOut",
            },
            0.02
          );
        }
        if (act1Ref.current) {
          tl.to(
            act1Ref.current,
            { opacity: 0, y: -16, duration: 0.14, ease: "power2.in" },
            0.3
          );
        }

        // ACT 02 (0.34 -> 0.68): Camera pushes closer & tilts CAD plane into perspective
        if (act2Ref.current) {
          tl.fromTo(
            act2Ref.current,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" },
            0.36
          );
          tl.to(
            act2Ref.current,
            { opacity: 0, y: -16, duration: 0.12, ease: "power2.in" },
            0.62
          );
        }
        if (blueprintLayerRef.current) {
          tl.to(
            blueprintLayerRef.current,
            {
              scale: 1.18,
              rotateX: 12,
              yPercent: -3,
              duration: 0.38,
              ease: "power2.inOut",
            },
            0.32
          );
        }

        // ACT 03 (0.62 -> 1.00): Shutter iris wipe reveals the completed fabricated shed
        if (photoRevealRef.current) {
          tl.fromTo(
            photoRevealRef.current,
            { clipPath: "inset(0% 50% 0% 50%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.34,
              ease: "power3.inOut",
            },
            0.6
          );
        }
        if (photoImgRef.current) {
          tl.fromTo(
            photoImgRef.current,
            { scale: 1.18 },
            { scale: 1.0, duration: 0.4, ease: "power2.out" },
            0.6
          );
        }
        if (act3Ref.current) {
          tl.fromTo(
            act3Ref.current,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.2, ease: "power3.out" },
            0.76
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
    <section
      ref={sectionRef}
      aria-label="Blueprint to completed structure transformation"
      className="relative bg-[#0B1220] text-white overflow-hidden"
    >
      <div
        ref={stageRef}
        className="relative w-full min-h-[600px] lg:h-[calc(100svh-75px)] lg:min-h-[600px] flex flex-col justify-center"
        style={{ perspective: "1200px" }}
      >
        {/* Blueprint Background Layer */}
        <div
          ref={blueprintLayerRef}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(96,165,250,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(96,165,250,0.08) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        >
          <div className="w-full max-w-5xl px-6 sm:px-10">
            <svg
              ref={svgRef}
              viewBox="0 0 900 380"
              className="w-full h-auto drop-shadow-[0_0_24px_rgba(96,165,250,0.22)]"
              role="img"
              aria-label="Structural steel truss blueprint transforming into a completed industrial shed"
            >
              {/* Ground Datum */}
              <line
                className="bp-stroke"
                x1="40"
                y1="310"
                x2="860"
                y2="310"
                stroke="rgba(148,163,184,0.45)"
                strokeWidth="1.5"
              />
              {/* Outer Columns & Roof Profile */}
              <path
                className="bp-stroke"
                d="M110,310 L110,155 L450,58 L790,155 L790,310"
                fill="none"
                stroke="#60A5FA"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Inner Truss Chord */}
              <line
                className="bp-stroke"
                x1="110"
                y1="155"
                x2="790"
                y2="155"
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />
              {/* Diagonal Web Bracing */}
              <path
                className="bp-stroke"
                d="M110,155 L195,131 L195,155 L280,107 L280,155 L365,83 L365,155 L450,58 L535,155 L535,83 L620,155 L620,107 L705,155 L705,131 L790,155"
                fill="none"
                stroke="rgba(226,232,240,0.75)"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Safety Orange Roof Ridge Highlight */}
              <path
                className="bp-stroke"
                d="M78,164 L450,48 L822,164"
                fill="none"
                stroke="#EA6A1A"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Side Portal Bracing */}
              <path
                className="bp-stroke"
                d="M110,235 L165,310 M790,235 L735,310 M110,155 L110,310 M790,155 L790,310"
                fill="none"
                stroke="rgba(96,165,250,0.5)"
                strokeWidth="1.5"
              />
              {/* Span Dimension Line */}
              <path
                className="bp-stroke"
                d="M110,342 L790,342 M110,332 L110,352 M790,332 L790,352"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.4"
              />
              <text
                x="450"
                y="366"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="13"
                fontFamily="monospace"
                letterSpacing="3"
              >
                CLEAR SPAN · 24.0 M · IS-2062 STRUCTURAL STEEL
              </text>
            </svg>
          </div>
        </div>

        {/* Real Completed Structure Shutter Reveal Layer */}
        <div
          ref={photoRevealRef}
          className="absolute inset-0 overflow-hidden will-change-[clip-path]"
          style={{ clipPath: "inset(0% 50% 0% 50%)" }}
        >
          <img
            ref={photoImgRef}
            src="/assets/hero/mj-industrial-shed.webp"
            alt="Completed wide-span industrial steel shed fabricated by MJ Fabrication in Ahmedabad"
            width={1344}
            height={756}
            loading="lazy"
            className="w-full h-full object-cover object-center will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/90 via-[#0B1220]/45 to-[#0B1220]/30"
          />
        </div>

        {/* Act Copy Overlay */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-full py-20 flex flex-col justify-between pointer-events-none">
          {/* Top Datum Bar */}
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0F172A]/80 border border-white/20 text-xs font-bold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-[#EA6A1A]" />
              Blueprint to Steel
            </span>
            <div className="hidden sm:flex items-center gap-3 text-xs font-mono text-white/75">
              <span>01 DRAFT</span>
              <span className="w-6 h-[1px] bg-white/30" />
              <span>02 ENGINEER</span>
              <span className="w-6 h-[1px] bg-white/30" />
              <span>03 BUILD</span>
            </div>
          </div>

          {/* Center-bottom Narrative Acts */}
          <div className="relative mt-auto pt-36 sm:pt-48 max-w-2xl">
            <div ref={act1Ref} className="space-y-2">
              <p className="text-xs font-mono tracking-[0.22em] text-[#60A5FA] uppercase">
                01 / Technical Drafting
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Every Span Starts on a Precision Grid
              </h2>
            </div>

            <div
              ref={act2Ref}
              className="hidden lg:block absolute inset-x-0 bottom-0 space-y-2 opacity-0"
            >
              <p className="text-xs font-mono tracking-[0.22em] text-[#EA6A1A] uppercase">
                02 / Structural Engineering
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Load-Tested Trusses. Right-Gauge Steel.
              </h2>
            </div>

            <div
              ref={act3Ref}
              className="lg:absolute lg:inset-x-0 lg:bottom-0 space-y-4 pointer-events-auto lg:opacity-0"
            >
              <p className="text-xs font-mono tracking-[0.22em] text-[#FDBA74] uppercase">
                03 / Completed Fabrication
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                From Drawing Line to Finished Shed
              </h2>
              <p className="text-sm sm:text-base text-[#E2E8F0] leading-relaxed max-w-xl">
                Built, welded, and erected by our Nava Naroda team — engineered for Gujarat heat, monsoon winds, and decades of industrial use.
              </p>
              <div className="pt-1">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#EA6A1A] hover:bg-[#C2410C] text-white font-bold text-sm shadow-lg transition-colors"
                >
                  Explore Steel Capabilities
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Scroll Progress Track */}
          <div className="mt-10 w-full h-[2px] bg-white/15 rounded-full overflow-hidden">
            <div
              ref={progressFillRef}
              className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#60A5FA] via-white to-[#EA6A1A]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
