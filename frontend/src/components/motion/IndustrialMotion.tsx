import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  AnimatePresence,
  type HTMLMotionProps,
} from "framer-motion";
import { cn } from "@/lib/utils";

/** Clean, natural, interruptible spring curves */
export const SMOOTH_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.9,
};

export const TACTILE_SPRING = {
  type: "spring" as const,
  stiffness: 520,
  damping: 30,
  mass: 0.7,
};

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/* Scroll Progress Bar (subtle blue-to-orange hairline) */
export const ScrollProgressRule: React.FC<{ className?: string }> = ({
  className,
}) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className={cn(
        "h-[3px] w-full bg-gradient-to-r from-[#1558B0] via-[#2B7AE4] to-[#EA6A1A] pointer-events-none",
        className
      )}
    />
  );
};

/* Clean Masked Heading Reveal */
export const RevealHeading: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className, delay = 0 }) => (
  <motion.span
    className={cn("inline-block", className)}
    initial={{ y: 18, opacity: 0 }}
    whileInView={{ y: 0, opacity: 1 }}
    viewport={{ once: true, amount: "some" }}
    transition={{ duration: 0.52, delay, ease: EASE_OUT }}
  >
    {children}
  </motion.span>
);

/* RULE 01: Tactile Button Press */
export const TactileButton: React.FC<HTMLMotionProps<"button">> = ({
  children,
  className,
  ...props
}) => (
  <motion.button
    whileHover={{ y: -1 }}
    whileTap={{ scale: 0.96, y: 1 }}
    transition={TACTILE_SPRING}
    className={cn("inline-flex items-center justify-center", className)}
    {...props}
  >
    {children}
  </motion.button>
);

/* RULE 05: Magnetic Button (subtle, desktop mouse only) */
export const MagneticButton: React.FC<{
  children: React.ReactNode;
  className?: string;
  strength?: number;
}> = ({ children, className, strength = 0.2 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.5 });

  return (
    <motion.div
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        rawX.set(Math.max(-8, Math.min(8, dx * strength)));
        rawY.set(Math.max(-8, Math.min(8, dy * strength)));
      }}
      onPointerLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      style={{ x, y }}
      whileTap={{ scale: 0.96 }}
      transition={TACTILE_SPRING}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
};

/* RULE 06: Mouse Spotlight Surface (soft blue or warm accent light) */
export const SpotlightSurface: React.FC<{
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}> = ({
  children,
  className,
  spotlightColor = "rgba(21, 88, 176, 0.08)",
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const [hovered, setHovered] = useState(false);

  const background = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 70%)`;

  return (
    <div
      ref={ref}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        mouseX.set(e.clientX - r.left);
        mouseY.set(e.clientY - r.top);
      }}
      className={cn("relative overflow-hidden", className)}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{ background, opacity: hovered ? 1 : 0 }}
      />
      <div className="relative z-20 h-full">{children}</div>
    </div>
  );
};

/* RULE 02: Shared-Element Sliding Tabs */
export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export const SlidingTabs: React.FC<{
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId: string;
  variant?: "light" | "blue" | "dark";
  className?: string;
}> = ({ items, activeId, onChange, layoutId, variant = "light", className }) => (
  <div
    role="tablist"
    className={cn(
      "inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full",
      variant === "light" && "bg-[#EAF2FD] border border-[#CFE0F7]",
      variant === "blue" && "bg-white/15 border border-white/25",
      variant === "dark" && "bg-white/10 border border-white/15",
      className
    )}
  >
    {items.map((item) => {
      const isActive = item.id === activeId;
      return (
        <motion.button
          key={item.id}
          role="tab"
          type="button"
          aria-selected={isActive}
          onClick={() => onChange(item.id)}
          whileTap={{ scale: 0.96 }}
          transition={TACTILE_SPRING}
          className={cn(
            "relative px-4 py-2 rounded-full text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0]",
            variant === "light" &&
              (isActive ? "text-white" : "text-[#334155] hover:text-[#1558B0]"),
            variant !== "light" &&
              (isActive ? "text-[#0F172A]" : "text-white/85 hover:text-white")
          )}
        >
          {isActive && (
            <motion.span
              layoutId={layoutId}
              transition={SMOOTH_SPRING}
              className={cn(
                "absolute inset-0 rounded-full shadow-sm",
                variant === "light" ? "bg-[#1558B0]" : "bg-white"
              )}
            />
          )}
          <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
            {item.label}
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "text-xs tabular-nums",
                  isActive ? "opacity-80" : "opacity-55"
                )}
              >
                {item.count}
              </span>
            )}
          </span>
        </motion.button>
      );
    })}
  </div>
);

/* RULE 03: Number Counter */
export const AnimatedCounter: React.FC<{
  value: number;
  suffix?: string;
  className?: string;
}> = ({ value, suffix = "", className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 90, damping: 22, mass: 1 });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);

  useEffect(() => {
    return spring.on("change", (v) =>
      setDisplay(Math.round(v).toLocaleString("en-IN"))
    );
  }, [spring]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {display}
      {suffix}
    </span>
  );
};

/* RULE 07: Icon Morphing */
export const MorphPlusMinus: React.FC<{
  open: boolean;
  className?: string;
}> = ({ open, className }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <line
      x1="2.5"
      y1="8"
      x2="13.5"
      y2="8"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <motion.line
      x1="8"
      y1="2.5"
      x2="8"
      y2="13.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      animate={{ rotate: open ? 90 : 0, opacity: open ? 0 : 1 }}
      style={{ originX: "8px", originY: "8px" }}
      transition={TACTILE_SPRING}
    />
  </svg>
);

export const MorphMenuIcon: React.FC<{
  open: boolean;
  className?: string;
}> = ({ open, className }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <motion.line
      x1="3"
      y1="7"
      x2="21"
      y2="7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      animate={open ? { y: 5, rotate: 45 } : { y: 0, rotate: 0 }}
      style={{ originX: "12px", originY: "7px" }}
      transition={TACTILE_SPRING}
    />
    <motion.line
      x1="3"
      y1="12"
      x2="21"
      y2="12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      animate={open ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.14 }}
    />
    <motion.line
      x1="3"
      y1="17"
      x2="21"
      y2="17"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      animate={open ? { y: -5, rotate: -45 } : { y: 0, rotate: 0 }}
      style={{ originX: "12px", originY: "17px" }}
      transition={TACTILE_SPRING}
    />
  </svg>
);

/* RULE 08: Expanding Action Button */
export const ExpandingActionButton: React.FC<{
  href?: string;
  onClick?: () => void;
  icon: React.ReactNode;
  label: string;
  external?: boolean;
  className?: string;
  ariaLabel?: string;
}> = ({ href, onClick, icon, label, external, className, ariaLabel }) => {
  const [expanded, setExpanded] = useState(false);

  const inner = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center">
        {icon}
      </span>
      <motion.span
        initial={false}
        animate={{
          width: expanded ? "auto" : 0,
          opacity: expanded ? 1 : 0,
          paddingRight: expanded ? 14 : 0,
        }}
        transition={{ type: "spring", stiffness: 360, damping: 30 }}
        className="overflow-hidden whitespace-nowrap text-sm font-semibold"
      >
        {label}
      </motion.span>
    </>
  );

  const cls = cn(
    "inline-flex h-10 items-center rounded-full overflow-hidden transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0]",
    className
  );

  if (href) {
    return (
      <motion.a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        aria-label={ariaLabel || label}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        onFocus={() => setExpanded(true)}
        onBlur={() => setExpanded(false)}
        whileTap={{ scale: 0.95 }}
        transition={TACTILE_SPRING}
        className={cls}
      >
        {inner}
      </motion.a>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || label}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={() => setExpanded(false)}
      whileTap={{ scale: 0.95 }}
      transition={TACTILE_SPRING}
      className={cls}
    >
      {inner}
    </motion.button>
  );
};

/* RULE 09: Directional Slide */
const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 44 : -44,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction >= 0 ? -44 : 44,
    opacity: 0,
  }),
};

export const DirectionalSlide: React.FC<{
  slideKey: string | number;
  direction: number;
  children: React.ReactNode;
  className?: string;
}> = ({ slideKey, direction, children, className }) => (
  <AnimatePresence mode="popLayout" custom={direction} initial={false}>
    <motion.div
      key={slideKey}
      custom={direction}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.34, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  </AnimatePresence>
);

/* RULE 13: Animated Undo Bar */
export const UndoToast: React.FC<{
  visible: boolean;
  message: string;
  durationMs?: number;
  onUndo: () => void;
  onDismiss: () => void;
}> = ({ visible, message, durationMs = 5500, onUndo, onDismiss }) => {
  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(t);
  }, [visible, message, durationMs, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ y: 24, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 20, opacity: 0, scale: 0.96 }}
          transition={SMOOTH_SPRING}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[min(92vw,440px)] bg-[#0F172A] text-white shadow-2xl rounded-xl overflow-hidden border border-white/10"
        >
          <div className="px-4 py-3.5 flex items-center justify-between gap-4">
            <span className="text-sm font-medium truncate">{message}</span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              transition={TACTILE_SPRING}
              onClick={onUndo}
              className="shrink-0 px-3.5 py-1.5 bg-[#EA6A1A] hover:bg-[#CF5810] text-white text-xs font-bold rounded-lg transition-colors"
            >
              Undo
            </motion.button>
          </div>
          <motion.div
            key={message}
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: durationMs / 1000, ease: "linear" }}
            style={{ transformOrigin: "0% 50%" }}
            className="h-[3px] w-full bg-[#EA6A1A]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
