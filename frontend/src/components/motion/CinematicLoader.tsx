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
 * Brand-film opening sequence for MJ Fabrication.
 * - Session-aware: plays once per browser session so repeat navigations stay instant.
 * - Real readiness: preloads the primary hero image with a hard safety timeout.
 * - Accessible: immediately skipped under prefers-reduced-motion.
 * - Continuous handoff: split steel shutter panels part to uncover the live hero scene.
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
  const centerWrapRef = useRef<HTMLDivElement>(null);
  const brandMaskRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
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

    // Small initial tick so bar reflects real start
    setProgress(28);

    if (primarySrc) {
      img.onload = () => {
        if (!cancelled) setProgress(92);
        // Tiny settle so 100% aligns with decode
        window.setTimeout(markReady, 120);
      };
      img.onerror = markReady;
      img.src = primarySrc;
    } else {
      markReady();
    }

    // Track fonts ready as a bonus signal
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled && !completed) {
          setProgress((p) => Math.max(p, 65));
        }
      });
    }

    // Hard safety timeout: never stall the user even on poor/failed networks
    const safetyTimer = window.setTimeout(markReady, 1900);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      img.onload = null;
      img.onerror = null;
    };
  }, [visible]);

  // Opening choreography: blueprint ambience -> masked wordmark -> sheen sweep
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
          { opacity: 0, scale: 1.04 },
          { opacity: 0.35, scale: 1, duration: 0.65, ease: "power2.out" },
          0
        );
      }

      if (brandMaskRef.current) {
        tl.fromTo(
          brandMaskRef.current,
          { clipPath: "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.72,
            ease: "expo.out",
          },
          0.1
        );
      }

      if (sheenRef.current) {
        tl.fromTo(
          sheenRef.current,
          { xPercent: -130, opacity: 0 },
          {
            xPercent: 180,
            opacity: 0.7,
            duration: 0.85,
            ease: "power2.inOut",
          },
          0.32
        );
      }

      if (metaRef.current) {
        tl.fromTo(
          metaRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
          0.38
        );
      }
    }, root);

    return () => {
      ctx.revert();
    };
  }, [visible]);

  // Smooth progress bar update driven by real readiness
  useEffect(() => {
    if (!visible || !progressBarRef.current) return;
    gsap.to(progressBarRef.current, {
      scaleX: progress / 100,
      duration: 0.28,
      ease: "power2.out",
    });
  }, [progress, visible]);

  // Split-panel steel shutter exit once assets are ready
  useEffect(() => {
    if (!visible || !assetsReady || hasExitedRef.current) return;
    hasExitedRef.current = true;

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors in restricted environments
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
        delay: 0.18,
        onComplete: () => {
          setVisible(false);
          onComplete?.();
        },
      });

      // Welding amber seam flashes briefly along the horizontal split line
      if (seamGlowRef.current) {
        exitTl.fromTo(
          seamGlowRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.34, ease: "power3.inOut" },
          0
        );
        exitTl.to(
          seamGlowRef.current,
          { opacity: 0, duration: 0.25, ease: "power2.out" },
          0.38
        );
      }

      // Fade out center wordmark just as the panels begin to part
      if (centerWrapRef.current) {
        exitTl.to(
          centerWrapRef.current,
          {
            scale: 1.04,
            opacity: 0,
            duration: 0.28,
            ease: "power2.in",
          },
          0.16
        );
      }

      // Trigger hero camera push-in in exact sync with panel parting
      exitTl.call(() => onRevealStart?.(), [], 0.28);

      // Part top & bottom steel shutter panels
      if (topPanelRef.current && botPanelRef.current) {
        exitTl.to(
          topPanelRef.current,
          { yPercent: -100, duration: 0.68, ease: "expo.inOut" },
          0.26
        );
        exitTl.to(
          botPanelRef.current,
          { yPercent: 100, duration: 0.68, ease: "expo.inOut" },
          0.26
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
      {/* Top Shutter Panel — deep industrial navy aligned to hero tone */}
      <div
        ref={topPanelRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#0B1220] will-change-transform"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#080E1A] to-[#0B1220]"
        />
      </div>

      {/* Bottom Shutter Panel */}
      <div
        ref={botPanelRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0B1220] will-change-transform"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080E1A] to-[#0B1220]"
        />
      </div>

      {/* Subtle Metallic Charcoal Blueprint Grid */}
      <div
        ref={gridRef}
        aria-hidden="true"
        className="absolute inset-0 opacity-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Horizontal Split Seam — steel blue & white core with restrained welding amber accent */}
      <div
        ref={seamGlowRef}
        aria-hidden="true"
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] origin-center opacity-0 bg-gradient-to-r from-transparent via-[#0077E6] to-transparent"
      >
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-[2px] bg-gradient-to-r from-transparent via-[#EA6A1A] to-transparent shadow-[0_0_12px_rgba(234,106,26,0.55)]"
        />
      </div>

      {/* Centered Authentic MJ Brand Mark, Clean White Wordmark & Real Progress Datum */}
      <div
        ref={centerWrapRef}
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center will-change-transform"
      >
        <div className="relative overflow-hidden py-1 flex flex-col items-center gap-4">
          <div
            ref={brandMaskRef}
            className="flex flex-col items-center gap-4 select-none"
          >
            <img
              src="/images/mj-logo-clean.webp"
              alt="MJ Fabrication logo"
              width={381}
              height={131}
              className="h-10 sm:h-12 md:h-14 w-auto object-contain drop-shadow-[0_2px_18px_rgba(0,119,230,0.28)]"
            />
            <div className="font-display text-2xl sm:text-4xl md:text-[42px] font-semibold tracking-[0.18em] text-white uppercase">
              MJ Fabrication
            </div>
          </div>
          {/* Restrained Metallic Light Sweep */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg] opacity-0"
          />
        </div>

        <div ref={metaRef} className="mt-4 flex flex-col items-center gap-3 opacity-0">
          <span className="text-[11px] sm:text-xs font-medium tracking-[0.26em] text-[#94A3B8] uppercase">
            Est. 2003 · Precision Steelwork · Ahmedabad
          </span>

          {/* Thin Integrated Progress Bar — MJ brand blue with minimal amber leading spark */}
          <div className="w-44 sm:w-56 h-[2px] bg-[#1E293B] overflow-hidden rounded-full">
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
        </div>
      </div>
    </div>
  );
};
