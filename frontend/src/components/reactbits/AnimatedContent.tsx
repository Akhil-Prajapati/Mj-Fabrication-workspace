import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { EASE_OUT } from "@/components/motion/IndustrialMotion";

export interface AnimatedContentProps {
  children: React.ReactNode;
  className?: string;
  distance?: number;
  direction?: "vertical" | "horizontal";
  reverse?: boolean;
  delay?: number;
  duration?: number;
}

/**
 * React Bits Inspired: AnimatedContent (TS + TW, Framer Motion)
 * Clean scroll-triggered reveal wrapper using safe viewport={{ amount: "some" }}.
 */
export const AnimatedContent: React.FC<AnimatedContentProps> = ({
  children,
  className,
  distance = 18,
  direction = "vertical",
  reverse = false,
  delay = 0,
  duration = 0.48,
}) => {
  const shouldReduce = useReducedMotion();
  const offset = reverse ? -distance : distance;

  if (shouldReduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={cn(className)}
      initial={{
        opacity: 0,
        x: direction === "horizontal" ? offset : 0,
        y: direction === "vertical" ? offset : 0,
      }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
};
