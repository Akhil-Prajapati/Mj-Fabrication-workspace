import React from "react";
import { cn } from "@/lib/utils";

export interface GlareHoverProps {
  children: React.ReactNode;
  className?: string;
  glareOpacity?: number;
  durationMs?: number;
}

/**
 * React Bits Inspired: GlareHover (TS + TW, CSS GPU Sweep)
 * Restrained daylight sheen across coated steel imagery on fine-pointer hover only.
 */
export const GlareHover: React.FC<GlareHoverProps> = ({
  children,
  className,
  glareOpacity = 0.22,
  durationMs = 700,
}) => (
  <div className={cn("relative overflow-hidden group/glare", className)}>
    {children}
    <div
      aria-hidden="true"
      style={{
        transitionDuration: `${durationMs}ms`,
        background: `linear-gradient(115deg, transparent 30%, rgba(255,255,255,${glareOpacity}) 50%, transparent 70%)`,
      }}
      className="pointer-events-none absolute inset-0 z-[5] -translate-x-full [@media(hover:hover)_and_(pointer:fine)]:group-hover/glare:translate-x-full transition-transform ease-out motion-reduce:hidden"
    />
  </div>
);
