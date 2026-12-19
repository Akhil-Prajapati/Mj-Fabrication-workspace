import React from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ShinyTextProps {
  text?: string;
  children?: React.ReactNode;
  className?: string;
  baseColor?: string;
  shineColor?: string;
  speedSeconds?: number;
  disabled?: boolean;
}

/**
 * React Bits Inspired: ShinyText (TS + TW, Pure CSS)
 * Subtle brushed-steel metallic sheen — falls back cleanly to solid text under reduced motion.
 */
export const ShinyText: React.FC<ShinyTextProps> = ({
  text,
  children,
  className,
  baseColor = "rgba(255, 255, 255, 0.88)",
  shineColor = "#FFFFFF",
  speedSeconds = 5.5,
  disabled = false,
}) => {
  const shouldReduce = useReducedMotion();
  const content = children ?? text;

  if (disabled || shouldReduce) {
    return (
      <span className={className} style={{ color: baseColor }}>
        {content}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-block bg-clip-text text-transparent animate-shiny-sweep motion-reduce:text-current motion-reduce:bg-none",
        className
      )}
      style={{
        backgroundImage: `linear-gradient(120deg, ${baseColor} 38%, ${shineColor} 50%, ${baseColor} 62%)`,
        backgroundSize: "240% 100%",
        animationDuration: `${speedSeconds}s`,
      }}
    >
      {content}
    </span>
  );
};
