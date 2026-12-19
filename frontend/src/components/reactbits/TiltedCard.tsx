import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface TiltedCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}

/**
 * React Bits Inspired: TiltedCard (TS + TW, Framer Motion)
 * Subtle mouse-only 3D perspective tilt with rounded-corner-clipped metallic sheen.
 */
export const TiltedCard: React.FC<TiltedCardProps> = ({
  children,
  className,
  maxTilt = 4.5,
  glare = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [maxTilt, -maxTilt]), {
    stiffness: 240,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-maxTilt, maxTilt]), {
    stiffness: 240,
    damping: 26,
  });
  const glareX = useTransform(mx, [-0.5, 0.5], ["18%", "82%"]);
  const glareY = useTransform(my, [-0.5, 0.5], ["18%", "82%"]);
  const glareBackground = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(280px circle at ${x} ${y}, rgba(255,255,255,0.2), transparent 65%)`
  );

  const resetTilt = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        if (shouldReduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      className={cn("[perspective:1000px]", className)}
    >
      <motion.div
        style={shouldReduce ? undefined : { rotateX, rotateY }}
        className="relative w-full h-full rounded-[inherit] overflow-hidden group/tilt"
      >
        {children}
        {glare && !shouldReduce && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBackground }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover/tilt:opacity-100 transition-opacity duration-300 z-20"
          />
        )}
      </motion.div>
    </div>
  );
};
