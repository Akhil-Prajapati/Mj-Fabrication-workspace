import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { EASE_OUT } from "@/components/motion/IndustrialMotion";
import { renderWithSvgFlags } from "@/components/ui/CountryFlag";

export interface AccordionGalleryItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  location: string;
  href: string;
}

export interface AccordionGalleryProps {
  items: AccordionGalleryItem[];
  className?: string;
}

/**
 * React Bits Inspired: AccordionGallery (TS + TW, Framer Motion)
 * Expanding horizontal photo panels on desktop/laptop, clean vertical accordion on mobile/tablet.
 * Non-nested button + Link semantics, Arrow-key support, WCAG contrast & reduced-motion safe.
 */
export const AccordionGallery: React.FC<AccordionGalleryProps> = ({
  items,
  className,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const shouldReduce = useReducedMotion();
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (idx + 1) % items.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (idx - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = items.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setActiveIdx(nextIdx);
      triggerRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col lg:flex-row gap-3.5 lg:gap-4 w-full",
        className
      )}
      role="region"
      aria-label="Signature fabrication work categories"
    >
      {items.map((item, idx) => {
        const isActive = idx === activeIdx;
        const panelId = `accordion-panel-${item.id}`;
        const indexLabel = String(idx + 1).padStart(2, "0");

        return (
          <div
            key={item.id}
            onMouseEnter={() => setActiveIdx(idx)}
            className={cn(
              "relative text-left rounded-3xl overflow-hidden border border-[#DDE5F0] bg-[#0F172A] shadow-sm transition-[flex-grow,height] ease-out",
              shouldReduce ? "transition-none" : "duration-500",
              isActive
                ? "h-[340px] sm:h-[360px] lg:h-[420px] lg:flex-[3.2]"
                : "h-[88px] sm:h-[96px] lg:h-[420px] lg:flex-[0.85]"
            )}
          >
            <img
              src={item.image}
              alt={item.alt}
              loading="lazy"
              className={cn(
                "w-full h-full object-cover pointer-events-none",
                shouldReduce
                  ? "opacity-90"
                  : cn(
                      "transition-transform duration-700 ease-out",
                      isActive ? "scale-105" : "scale-100 opacity-85"
                    )
              )}
            />
            <div
              aria-hidden="true"
              className={cn(
                "absolute inset-0 pointer-events-none",
                shouldReduce ? "" : "transition-opacity duration-500",
                isActive
                  ? "bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/55 to-transparent"
                  : "bg-[#0F172A]/70"
              )}
            />

            {/* Full-panel click/keyboard expand trigger (sibling to CTA link) */}
            <button
              ref={(el) => {
                triggerRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => setActiveIdx(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              aria-expanded={isActive}
              aria-controls={panelId}
              aria-label={
                isActive ? `${item.title} expanded` : `Expand ${item.title}`
              }
              className="absolute inset-0 z-10 w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#60A5FA]"
            />

            {/* Index tag — vertically centered on collapsed mobile panels */}
            <span
              className={cn(
                "pointer-events-none absolute left-4 z-20 px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums transition-colors",
                isActive
                  ? "top-4 bg-[#C2410C] text-white"
                  : "top-1/2 -translate-y-1/2 lg:top-4 lg:translate-y-0 bg-[#0F172A]/75 border border-white/25 text-white backdrop-blur-sm"
              )}
            >
              {indexLabel}
            </span>

            {/* Collapsed desktop vertical caption */}
            {!isActive && (
              <div className="pointer-events-none hidden lg:flex absolute inset-x-0 bottom-5 z-20 justify-center px-2">
                <span className="text-xs font-bold text-white tracking-wide [writing-mode:vertical-rl] rotate-180 max-h-[260px] truncate">
                  {item.eyebrow}
                </span>
              </div>
            )}

            {/* Collapsed mobile/tablet compact title */}
            {!isActive && (
              <div className="pointer-events-none flex lg:hidden absolute inset-0 z-20 items-center justify-between pl-14 pr-5 text-white gap-3">
                <span className="font-display text-base font-bold truncate">
                  {item.title}
                </span>
                <span className="text-xs font-semibold text-white/90 shrink-0">
                  View
                </span>
              </div>
            )}

            {/* Active expanded copy */}
            {isActive && (
              <motion.div
                id={panelId}
                initial={shouldReduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 sm:p-7 text-white space-y-2"
              >
                <div className="text-xs font-semibold text-[#FDBA74]">
                  {item.eyebrow}
                  <span className="hidden sm:inline"> · {renderWithSvgFlags(item.location)}</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold leading-tight">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#E2E8F0] leading-relaxed max-w-md line-clamp-2 sm:line-clamp-3">
                  {item.description}
                </p>
                <Link
                  to={item.href}
                  aria-label={`Request quote for ${item.title}`}
                  className="pointer-events-auto inline-flex items-center gap-1.5 pt-1 text-xs font-bold text-white hover:text-[#FDBA74] underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded"
                >
                  Request quote for this work
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
};
