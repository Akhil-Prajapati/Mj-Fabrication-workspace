import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ensureGsapRegistered, gsap, GSAP_EASE } from "@/lib/gsapSetup";
import { HERO_SLIDES } from "@/data/companyData";

const SESSION_KEY = "mj_intro_played_v1";

interface CinematicLoaderProps {
  /** Called right as the split-panel curtain begins parting so the hero pushes in seamlessly */
  onRevealStart?: () => void;
  /** Called after the loader finishes and unmounts */
  onComplete?: () => void;
}

/**
 * Premium brand-film opening sequence for MJ Fabrication.
 * - Authentic MJ palette: deep industrial navy, MJ logo blue, metallic charcoal, clean white, restrained amber micro-accent.
 * - Session-aware: plays once per browser session so repeat navigations stay instant.
 * - Real readiness: preloads primary hero image + tracks live numeric % with hard safety timeout.
 * - Accessible: immediately skipped under prefers-reduced-motion.
 */
export const CinematicLoader = ({
  onRevealStart,
  onComplete,
}: CinematicLoaderProps) => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return false;
    // Skip splash loader on mobile for instant hero paint and faster Mobile LCP
    if (window.matchMedia("(max-width: 767px)").matches) return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const [progress, setProgress] = useState(0);
  const [assetsReady, setAssetsReady] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const topPanelRef = useRef<HTMLDivElement>(null);
  const botPanelRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const hAxisRef = useRef<HTMLDivElement>(null);
  const vAxisRef = useRef<HTMLDivElement>(null);
  const centerWrapRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const seamGlowRef = useRef<HTMLDivElement>(null);
  const hasExitedRef = useRef(false);

  // If skipped (repeat session or reduced motion), notify parent immediately
  useEffect(() => {
    if (!visible) {
      onRevealStart?.();
      onComplete?.();
    }
  }, [visible, onRevealStart, onComplete]);

  // Real critical asset preload (primary hero image only, with hard safety timeout)
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let completed = false;

    const markReady = () => {
      if (cancelled || completed) return;
      completed = true;
      setProgress(100);
      setAssetsReady(true);
    };

    const primarySrc = HERO_SLIDES[0]?.image;
    const img = new Image();

    setProgress(24);

    if (primarySrc) {
      img.onload = () => {
        if (!cancelled) setProgress(92);
        window.setTimeout(markReady, 130);
      };
      img.onerror = markReady;
      img.src = primarySrc;
    } else {
      markReady();
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled && !completed) {
          setProgress((p) => Math.max(p, 64));
        }
      });
    }

    // Hard safety timeout: never stall even on slow/failed networks
    const safetyTimer = window.setTimeout(markReady, 1900);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      img.onload = null;
      img.onerror = null;
    };
  }, [visible]);

  // Act 1: Drafting crosshairs -> corner reticles -> logo reveal -> wordmark settle -> metallic sheen
  useLayoutEffect(() => {
    if (!visible) return;
    ensureGsapRegistered();
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.shutter } });

      if (gridRef.current) {
        tl.fromTo(
          gridRef.current,
          { opacity: 0, scale: 1.05 },
          { opacity: 0.42, scale: 1, duration: 0.75, ease: "power2.out" },
          0
        );
      }

      if (hAxisRef.current) {
        tl.fromTo(
          hAxisRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.65, ease: "power3.inOut" },
          0
        );
      }
      if (vAxisRef.current) {
        tl.fromTo(
          vAxisRef.current,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, duration: 0.65, ease: "power3.inOut" },
          0.05
        );
      }

      if (frameRef.current) {
        tl.fromTo(
          frameRef.current.children,
          { opacity: 0, scale: 0.72 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.5,
            stagger: 0.04,
            ease: "power3.out",
          },
          0.08
        );
      }

      if (logoRef.current) {
        tl.fromTo(
          logoRef.current,
          { clipPath: "inset(100% 0% 0% 0%)", y: 14, opacity: 0 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: "expo.out",
          },
          0.12
        );
      }

      if (wordmarkRef.current) {
        tl.fromTo(
          wordmarkRef.current,
          {
            clipPath: "inset(0% 100% 0% 0%)",
            letterSpacing: "0.28em",
            opacity: 0,
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            letterSpacing: "0.18em",
            opacity: 1,
            duration: 0.78,
            ease: "expo.out",
          },
          0.22
        );
      }

      if (sheenRef.current) {
        tl.fromTo(
          sheenRef.current,
          { xPercent: -150, opacity: 0 },
          {
            xPercent: 210,
            opacity: 0.75,
            duration: 0.9,
            ease: "power2.inOut",
          },
          0.38
        );
      }

      if (metaRef.current) {
        tl.fromTo(
          metaRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.48, ease: "power3.out" },
          0.42
        );
      }
    }, root);

    return () => {
      ctx.revert();
    };
  }, [visible]);

  // Smooth progress bar update driven by real asset readiness
  useEffect(() => {
    if (!visible || !progressBarRef.current) return;
    gsap.to(progressBarRef.current, {
      scaleX: progress / 100,
      duration: 0.28,
      ease: "power2.out",
    });
  }, [progress, visible]);

  // Act 2: Precision steel shutter exit synced tightly with hero handoff
  useEffect(() => {
    if (!visible || !assetsReady || hasExitedRef.current) return;
    hasExitedRef.current = true;

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore restricted storage
    }

    const root = rootRef.current;
    if (!root) {
      onRevealStart?.();
      onComplete?.();
      setVisible(false);
      return;
    }

    const ctx = gsap.context(() => {
      const exitTl = gsap.timeline({
        delay: 0.22,
        onComplete: () => {
          setVisible(false);
          onComplete?.();
        },
      });

      // Fade crosshairs & frame corners cleanly
      if (frameRef.current || hAxisRef.current || vAxisRef.current) {
        exitTl.to(
          [frameRef.current, hAxisRef.current, vAxisRef.current].filter(Boolean),
          { opacity: 0, duration: 0.22, ease: "power2.in" },
          0
        );
      }

      // Gently retract center brand composition as seam ignites
      if (centerWrapRef.current) {
        exitTl.to(
          centerWrapRef.current,
          { scale: 0.96, opacity: 0, duration: 0.3, ease: "power2.in" },
          0.08
        );
      }

      // Steel-blue horizontal split seam + focused welding-amber spark core
      if (seamGlowRef.current) {
        exitTl.fromTo(
          seamGlowRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.36, ease: "expo.inOut" },
          0.06
        );
        exitTl.to(
          seamGlowRef.current,
          { opacity: 0, duration: 0.26, ease: "power2.out" },
          0.42
        );
      }

      // Sync hero camera settle right as panels begin to part
      exitTl.call(() => onRevealStart?.(), [], 0.32);

      // Part top & bottom steel shutter panels with physical metallic rims
      if (topPanelRef.current && botPanelRef.current) {
        exitTl.to(
          topPanelRef.current,
          { yPercent: -100, duration: 0.72, ease: "expo.inOut" },
          0.3
        );
        exitTl.to(
          botPanelRef.current,
          { yPercent: 100, duration: 0.72, ease: "expo.inOut" },
          0.3
        );
      }
    }, root);

    return () => {
      ctx.revert();
    };
  }, [visible, assetsReady, onRevealStart, onComplete]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading MJ Fabrication"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
    >
      {/* Top Metallic Shutter Panel */}
      <div
        ref={topPanelRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#0B1220] border-b border-[#334155]/60 will-change-transform"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#060B14] to-[#0B1220]"
        />
      </div>

      {/* Bottom Metallic Shutter Panel */}
      <div
        ref={botPanelRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0B1220] border-t border-[#334155]/60 will-change-transform"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#060B14] to-[#0B1220]"
        />
      </div>

      {/* Subtle Metallic Charcoal Blueprint Grid */}
      <div
        ref={gridRef}
        aria-hidden="true"
        className="absolute inset-0 opacity-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.075) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Precision Center Drafting Axes */}
      <div
        ref={hAxisRef}
        aria-hidden="true"
        className="absolute inset-x-10 sm:inset-x-20 top-1/2 -translate-y-1/2 h-[1px] origin-center bg-gradient-to-r from-transparent via-[#334155]/70 to-transparent opacity-0"
      />
      <div
        ref={vAxisRef}
        aria-hidden="true"
        className="absolute inset-y-14 sm:inset-y-20 left-1/2 -translate-x-1/2 w-[1px] origin-center bg-gradient-to-b from-transparent via-[#334155]/55 to-transparent opacity-0"
      />

      {/* Architectural Corner Framing Reticles */}
      <div
        ref={frameRef}
        aria-hidden="true"
        className="absolute inset-6 sm:inset-10"
      >
        <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-[#94A3B8]/55" />
        <span className="absolute top-0 right-0 w-5 h-5 border-t border-r border-[#94A3B8]/55" />
        <span className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-[#94A3B8]/55" />
        <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-[#94A3B8]/55" />
      </div>

      {/* Horizontal Split Seam — MJ steel blue core with focused welding amber flash */}
      <div
        ref={seamGlowRef}
        aria-hidden="true"
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] origin-center opacity-0 bg-gradient-to-r from-transparent via-[#0077E6] to-transparent"
      >
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-[2px] bg-gradient-to-r from-transparent via-[#EA6A1A] to-transparent shadow-[0_0_16px_rgba(234,106,26,0.65)]"
        />
      </div>

      {/* Centered Authentic MJ Mark, Wordmark & Real Progress Datum */}
      <div
        ref={centerWrapRef}
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center will-change-transform"
      >
        <div className="relative overflow-hidden py-2 flex flex-col items-center gap-4">
          <img
            ref={logoRef}
            src="/images/mj-logo-clean.webp"
            alt="MJ Fabrication logo"
            width={381}
            height={131}
            className="h-11 sm:h-14 md:h-16 w-auto object-contain opacity-0 drop-shadow-[0_4px_22px_rgba(0,119,230,0.3)]"
          />
          <div
            ref={wordmarkRef}
            className="font-display text-2xl sm:text-4xl md:text-[42px] font-semibold tracking-[0.18em] text-white uppercase select-none opacity-0"
          >
            MJ Fabrication
          </div>
          {/* Metallic Light Sweep */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg] opacity-0"
          />
        </div>

        <div
          ref={metaRef}
          className="mt-5 flex flex-col items-center gap-3 opacity-0"
        >
          <span className="text-[11px] sm:text-xs font-medium tracking-[0.26em] text-[#94A3B8] uppercase">
            Est. 2003 · Precision Steelwork · Ahmedabad
          </span>

          {/* Integrated Real Asset Readiness Bar + Monospace Percentage */}
          <div className="flex items-center gap-3">
            <div className="w-40 sm:w-52 h-[2px] bg-[#1E293B] overflow-hidden rounded-full">
              <div
                ref={progressBarRef}
                className="relative h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#1558B0] to-[#0077E6]"
              >
                <span
                  aria-hidden="true"
                  className="absolute right-0 inset-y-0 w-2 bg-[#EA6A1A]"
                />
              </div>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[#94A3B8] w-9 text-right">
              {String(progress).padStart(2, "0")}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
