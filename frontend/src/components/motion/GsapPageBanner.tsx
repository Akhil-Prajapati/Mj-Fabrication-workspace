import React, { useLayoutEffect, useRef } from "react";
import {
  ensureGsapRegistered,
  gsap,
  GSAP_EASE,
  GSAP_MEDIA,
  SplitText,
} from "@/lib/gsapSetup";
import { cn } from "@/lib/utils";
import { renderWithSvgFlags } from "@/components/ui/CountryFlag";

export type BannerPreset =
  | "shutter-vertical"
  | "bevel-diagonal"
  | "aperture-center"
  | "curtain-left";

export interface GsapPageBannerProps {
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imageOpacityClass?: string;
  badge: string;
  title: string;
  description: string;
  preset: BannerPreset;
  rightSlot?: React.ReactNode;
  className?: string;
}

const MASK_FROM: Record<BannerPreset, string> = {
  "shutter-vertical": "inset(14% 0% 0% 0%)",
  "bevel-diagonal": "polygon(0% 0%, 88% 0%, 100% 100%, 0% 100%)",
  "aperture-center": "inset(8% 6% 8% 6%)",
  "curtain-left": "inset(0% 12% 0% 0%)",
};

const MASK_TO: Record<BannerPreset, string> = {
  "shutter-vertical": "inset(0% 0% 0% 0%)",
  "bevel-diagonal": "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
  "aperture-center": "inset(0% 0% 0% 0%)",
  "curtain-left": "inset(0% 0% 0% 0%)",
};

/**
 * Reusable GSAP-orchestrated subpage banner with distinct choreography presets,
 * SplitText masked heading (aria: "auto"), drafting hairline accent, ScrollTrigger
 * camera parallax, responsive matchMedia tuning, and full cleanup on unmount.
 */
export const GsapPageBanner: React.FC<GsapPageBannerProps> = ({
  imageSrc,
  imageAlt,
  imageWidth,
  imageHeight,
  imageOpacityClass = "opacity-35",
  badge,
  title,
  description,
  preset,
  rightSlot,
  className,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgWrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const tickLeftRef = useRef<HTMLSpanElement>(null);
  const tickRightRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    ensureGsapRegistered();
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: GSAP_MEDIA.desktop,
        isMobile: GSAP_MEDIA.mobile,
        motionOk: GSAP_MEDIA.motionOk,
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
              bgWrapRef.current,
              imgRef.current,
              badgeRef.current,
              headingRef.current,
              descRef.current,
              ruleRef.current,
            ],
            { clearProps: "all" }
          );
          return;
        }

        const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.shutter } });

        // 1. Background image mask reveal + subtle camera settle
        if (bgWrapRef.current) {
          tl.fromTo(
            bgWrapRef.current,
            { clipPath: MASK_FROM[preset] },
            {
              clipPath: MASK_TO[preset],
              duration: isDesktop ? 0.95 : 0.65,
              ease: GSAP_EASE.shutter,
            },
            0
          );
        }

        if (imgRef.current) {
          tl.fromTo(
            imgRef.current,
            { scale: isDesktop ? 1.09 : 1.04 },
            {
              scale: 1.0,
              duration: isDesktop ? 1.15 : 0.75,
              ease: GSAP_EASE.draft,
            },
            0
          );
        }

        // 2. Drafting hairline rule + subtle datum ticks
        if (ruleRef.current) {
          tl.fromTo(
            ruleRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.7,
              ease: GSAP_EASE.draft,
            },
            0.12
          );
        }
        if (tickLeftRef.current && tickRightRef.current) {
          tl.fromTo(
            [tickLeftRef.current, tickRightRef.current],
            { scaleY: 0, opacity: 0 },
            {
              scaleY: 1,
              opacity: 1,
              duration: 0.45,
              stagger: 0.08,
              ease: GSAP_EASE.draft,
            },
            0.22
          );
        }

        // 3. Badge
        if (badgeRef.current) {
          tl.fromTo(
            badgeRef.current,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: GSAP_EASE.draft },
            0.08
          );
        }

        // 4. GSAP SplitText heading (distinct line vs word treatment per preset)
        let split: SplitText | null = null;
        if (headingRef.current) {
          const splitType = preset === "bevel-diagonal" ? "lines,words" : "lines";
          const maskMode = preset === "bevel-diagonal" ? "words" : "lines";
          split = SplitText.create(headingRef.current, {
            type: splitType,
            mask: maskMode,
            aria: "auto",
            autoSplit: true,
            onSplit: (self) => {
              const targets =
                preset === "bevel-diagonal" ? self.words : self.lines;
              return gsap.fromTo(
                targets,
                {
                  yPercent: 105,
                  opacity: 0,
                },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: isDesktop ? 0.68 : 0.5,
                  stagger: preset === "bevel-diagonal" ? 0.045 : 0.08,
                  ease: GSAP_EASE.shutter,
                  clearProps: "opacity",
                }
              );
            },
          });
        }

        // 5. Supporting copy
        if (descRef.current) {
          tl.fromTo(
            descRef.current,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.58, ease: GSAP_EASE.settle },
            0.28
          );
        }

        // 6. ScrollTrigger independent depth parallax (desktop & lighter tablet)
        if (imgRef.current && isDesktop) {
          gsap.to(imgRef.current, {
            yPercent: preset === "curtain-left" ? 6 : 10,
            scale: preset === "aperture-center" ? 1.06 : 1.04,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.55,
            },
          });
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
  }, [preset, title]);

  return (
    <section
      ref={sectionRef}
      className={cn("relative bg-[#0F172A] text-white overflow-hidden", className)}
    >
      {/* Masked image layer owned solely by GSAP */}
      <div
        ref={bgWrapRef}
        className="absolute inset-0 overflow-hidden will-change-[clip-path]"
      >
        <img
          ref={imgRef}
          src={imageSrc}
          alt={imageAlt}
          width={imageWidth}
          height={imageHeight}
          loading="eager"
          className={cn(
            "w-full h-full object-cover object-center will-change-transform",
            imageOpacityClass
          )}
        />
      </div>

      {/* Consistent DESIGN.md dark charcoal readability scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0B1220]/95 via-[#0B1220]/80 to-[#0B1220]/35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B1220]/75 to-transparent"
      />

      {/* Subtle architectural hairline datum bar along bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div
          ref={ruleRef}
          className="h-[2px] origin-left bg-gradient-to-r from-[#EA6A1A] via-[#60A5FA]/70 to-transparent"
        />
        <span
          ref={tickLeftRef}
          className="hidden sm:block absolute left-4 lg:left-8 bottom-0 w-[1px] h-4 bg-[#EA6A1A]/80 origin-bottom"
        />
        <span
          ref={tickRightRef}
          className="hidden sm:block absolute right-4 lg:right-8 bottom-0 w-[1px] h-4 bg-white/35 origin-bottom"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28 flex items-end justify-between gap-10">
        <div className="max-w-3xl space-y-5">
          <span
            ref={badgeRef}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F172A]/65 border border-white/25 text-xs font-bold text-white backdrop-blur-sm"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#EA6A1A]" />
            {renderWithSvgFlags(badge)}
          </span>
          <h1
            ref={headingRef}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white [text-shadow:0_2px_18px_rgba(11,18,32,0.5)]"
          >
            {title}
          </h1>
          <p
            ref={descRef}
            className="text-base sm:text-lg text-[#E2E8F0] leading-relaxed max-w-2xl [text-shadow:0_1px_12px_rgba(11,18,32,0.45)]"
          >
            {description}
          </p>
        </div>

        {rightSlot}
      </div>
    </section>
  );
};
