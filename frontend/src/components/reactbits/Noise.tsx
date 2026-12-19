import React from "react";
import { cn } from "@/lib/utils";

export interface NoiseProps {
  opacity?: number;
  className?: string;
}

const SVG_NOISE_PATTERN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";

/**
 * React Bits Inspired: Noise (TS + TW, Zero-JS Monochrome SVG Grain Overlay)
 * Ultra-subtle architectural matte-steel photographic grain with zero CPU loop.
 */
export const Noise: React.FC<NoiseProps> = ({ opacity = 0.036, className }) => (
  <div
    aria-hidden="true"
    className={cn("pointer-events-none absolute inset-0 z-0", className)}
    style={{
      opacity,
      backgroundImage: SVG_NOISE_PATTERN,
      backgroundRepeat: "repeat",
      backgroundSize: "180px 180px",
    }}
  />
);
