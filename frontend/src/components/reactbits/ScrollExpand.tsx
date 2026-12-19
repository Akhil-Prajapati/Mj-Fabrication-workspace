import React, { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface ScrollExpandProps {
  imageSrc: string;
  imageAlt: string;
  children?: React.ReactNode;
  className?: string;
  aspectClassName?: string;
}

/**
 * React Bits Inspired: ScrollExpand (TS + TW, Framer Motion)
 * Smoothly grows a framed industrial photograph into a wide cinema showcase on scroll.
 * Zero scroll hijacking; GPU scale + opacity only; keeps focused links visible.
 */
export const ScrollExpand: React.FC<ScrollExpandProps> = ({
  imageSrc,
  imageAlt,
  children,
  className,
  aspectClassName = "min-h-[430px] sm:min-h-[440px] lg:h-[520px]",
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const [hasFocus, setHasFocus] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });

  const frameScale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.1, 1.0]);
  const captionY = useTransform(scrollYProgress, [0.08, 0.72], [18, 0]);
  const captionOpacity = useTransform(scrollYProgress, [0.08, 0.6], [0.35, 1]);

  return (
    <div ref={ref} className={cn("relative w-full", className)}>
      <motion.div
        style={shouldReduce ? undefined : { scale: frameScale }}
        className={cn(
          "relative isolate w-full overflow-hidden rounded-3xl shadow-2xl border border-[#DDE5F0] bg-[#0F172A] flex flex-col justify-end",
          !shouldReduce && "will-change-transform",
          aspectClassName
        )}
      >
        <motion.img
          src={imageSrc}
          alt={imageAlt}
          style={shouldReduce ? undefined : { scale: imgScale }}
          className={cn(
            "absolute inset-0 w-full h-full object-cover",
            !shouldReduce && "will-change-transform"
          )}
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/65 sm:via-[#0F172A]/45 to-[#0F172A]/20"
        />
        {children && (
          <motion.div
            onFocusCapture={() => setHasFocus(true)}
            onBlurCapture={() => setHasFocus(false)}
            style={
              shouldReduce || hasFocus
                ? undefined
                : { y: captionY, opacity: captionOpacity }
            }
            className="relative z-10 w-full p-5 sm:p-10 lg:p-12"
          >
            {children}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
