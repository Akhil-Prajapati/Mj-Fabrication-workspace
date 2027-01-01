import React, { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { Bookmark, BookmarkCheck, MapPin } from "lucide-react";
import { renderWithSvgFlags } from "@/components/ui/CountryFlag";
import { cn } from "@/lib/utils";
import { TACTILE_SPRING } from "@/components/motion/IndustrialMotion";

export interface ChromaGridItem {
  id: number;
  title: string;
  description: string;
  subtitle: string;
  category: string;
  clientType: string;
  location: string;
  image: string;
  alt: string;
}

export interface ChromaGridProps {
  items: ChromaGridItem[];
  savedIds?: number[];
  onToggleSave?: (id: number, title: string) => void;
  className?: string;
  radius?: number;
}

/**
 * React Bits Inspired: ChromaGrid (TS + TW, Framer Motion)
 * True dual-layer masked spotlight reveal on desktop fine-pointer hover:
 * muted monochrome base reveals crisp full daylight color under cursor.
 * Zero CSS filter animation repaint, zero blue haze over text, full Bookmark parity.
 */
export const ChromaGrid: React.FC<ChromaGridProps> = ({
  items,
  savedIds = [],
  onToggleSave,
  className,
  radius = 280,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const mx = useMotionValue(-999);
  const my = useMotionValue(-999);
  const [spotlightActive, setSpotlightActive] = useState(false);

  const maskImage = useMotionTemplate`radial-gradient(${radius}px circle at ${mx}px ${my}px, black 0%, black 42%, transparent 100%)`;

  const renderCards = (isColorLayer: boolean) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {items.map((item) => {
        const isSaved = savedIds.includes(item.id);
        return (
          <article
            key={item.id}
            className={cn(
              "group relative rounded-2xl overflow-hidden border",
              isColorLayer
                ? "border-transparent bg-transparent"
                : "border-[#DDE5F0] bg-[#0F172A] shadow-sm hover:shadow-lg transition-shadow"
            )}
          >
            <div className="relative aspect-[16/10] sm:aspect-[4/3] overflow-hidden">
              <img
                src={item.image}
                alt={isColorLayer ? "" : item.alt}
                aria-hidden={isColorLayer ? "true" : undefined}
                loading="lazy"
                className={cn(
                  "w-full h-full object-cover",
                  !isColorLayer &&
                    !shouldReduce &&
                    "[@media(hover:hover)_and_(pointer:fine)]:grayscale [@media(hover:hover)_and_(pointer:fine)]:contrast-[1.04]"
                )}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/45 to-[#0F172A]/15"
              />

              <span className="absolute top-3.5 left-3.5 z-20 max-w-[calc(100%-76px)] truncate px-3 py-1 rounded-full bg-white/95 text-[#1558B0] text-xs font-bold shadow-sm">
                {item.category}
              </span>

              {onToggleSave &&
                (isColorLayer ? (
                  <span
                    aria-hidden="true"
                    className={`absolute top-3 right-3 z-20 w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                      isSaved
                        ? "bg-[#C2410C] text-white"
                        : "bg-white/95 text-[#0F172A]"
                    }`}
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </span>
                ) : (
                  <motion.button
                    type="button"
                    aria-pressed={isSaved}
                    whileTap={{ scale: 0.88 }}
                    transition={TACTILE_SPRING}
                    onClick={() => onToggleSave(item.id, item.title)}
                    aria-label={isSaved ? "Remove saved idea" : "Save idea"}
                    className={`absolute top-3 right-3 z-20 w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isSaved
                        ? "bg-[#C2410C] text-white"
                        : "bg-white/95 text-[#0F172A] hover:bg-[#1558B0] hover:text-white"
                    }`}
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </motion.button>
                ))}

              <div className="absolute inset-x-0 bottom-0 z-20 p-5 text-white space-y-1.5">
                <h3 className="font-display text-base sm:text-lg font-bold leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-[#E2E8F0] line-clamp-2">
                  {item.description}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#FDBA74]">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {renderWithSvgFlags(item.location)}
                  </span>
                  <span className="text-[#CBD5E1]">{item.clientType}</span>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );

  return (
    <div
      ref={containerRef}
      onPointerEnter={(e) => {
        if (!shouldReduce && e.pointerType === "mouse") setSpotlightActive(true);
      }}
      onPointerLeave={() => setSpotlightActive(false)}
      onPointerMove={(e) => {
        if (shouldReduce || e.pointerType !== "mouse" || !containerRef.current)
          return;
        const r = containerRef.current.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      className={cn("relative rounded-2xl", className)}
    >
      {/* Interactive monochrome base layer (shows full color on touch/reduced-motion) */}
      {renderCards(false)}

      {/* True full-color duplicate layer clipped strictly to cursor spotlight */}
      {!shouldReduce && (
        <motion.div
          aria-hidden="true"
          style={{
            WebkitMaskImage: maskImage,
            maskImage,
          }}
          className={cn(
            "pointer-events-none hidden [@media(hover:hover)_and_(pointer:fine)]:block absolute inset-0 z-10 transition-opacity duration-300",
            spotlightActive ? "opacity-100" : "opacity-0"
          )}
        >
          {renderCards(true)}
        </motion.div>
      )}
    </div>
  );
};
