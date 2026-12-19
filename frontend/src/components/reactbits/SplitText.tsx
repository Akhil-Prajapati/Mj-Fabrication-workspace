import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { EASE_OUT } from "@/components/motion/IndustrialMotion";

export interface SplitTextProps {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  mode?: "mount" | "view";
}

/**
 * React Bits Inspired: SplitText (TS + TW, Framer Motion)
 * Word-level masked reveal with valid sr-only accessible text and descender headroom.
 */
export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.04,
  duration = 0.46,
  mode = "mount",
}) => {
  const shouldReduce = useReducedMotion();
  const words = text.trim().split(/\s+/);

  if (shouldReduce) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={cn("inline", className)}>
      <span className="sr-only">{text}</span>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className={cn(
            "inline-block overflow-hidden align-bottom pb-[0.18em] -mb-[0.18em]",
            idx < words.length - 1 && "mr-[0.26em]"
          )}
        >
          <motion.span
            className={cn("inline-block", wordClassName)}
            initial={{ y: "105%", opacity: 0 }}
            {...(mode === "view"
              ? {
                  whileInView: { y: "0%", opacity: 1 },
                  viewport: { once: true, amount: "some" },
                }
              : {
                  animate: { y: "0%", opacity: 1 },
                })}
            transition={{
              duration,
              delay: delay + idx * stagger,
              ease: EASE_OUT,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
};
