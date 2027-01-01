import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";

interface ThankYouCelebrationModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  referenceId?: string;
  preferredMethod?: string;
  whatsappUrl?: string;
}

const CONFETTI_COLORS = [
  "#1558B0", // MJ royal blue
  "#3B82F6", // bright steel blue
  "#F59E0B", // celebration gold
  "#FBBF24", // warm amber
  "#15803D", // emerald
  "#EA6A1A", // MJ industrial orange
  "#FFFFFF", // crisp paper
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rot: number;
  vRot: number;
  wobble: number;
  wobbleSpeed: number;
  alpha: number;
  shape: "rect" | "ribbon" | "circle";
}

/**
 * Zero-dependency canvas paper-spray confetti cannons for inquiry confirmations.
 * Respects `prefers-reduced-motion`.
 */
const ConfettiCanvas = ({ active }: { active: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = [];
    const spawnBurst = (
      originX: number,
      originY: number,
      dirX: number,
      count: number
    ) => {
      for (let i = 0; i < count; i++) {
        const angle =
          -Math.PI / 2 +
          dirX * (0.28 + Math.random() * 0.58) +
          (Math.random() - 0.5) * 0.35;
        const speed = 7 + Math.random() * 11;
        const roll = Math.random();
        const shape: Particle["shape"] =
          roll < 0.55 ? "rect" : roll < 0.85 ? "ribbon" : "circle";
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 3,
          w: shape === "ribbon" ? 4 : 6 + Math.random() * 5,
          h: shape === "ribbon" ? 14 + Math.random() * 8 : 5 + Math.random() * 5,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.08 + Math.random() * 0.08,
          alpha: 1,
          shape,
        });
      }
    };

    const W = window.innerWidth;
    const H = window.innerHeight;
    spawnBurst(W * 0.14, H * 0.88, 1, 55);
    spawnBurst(W * 0.86, H * 0.88, -1, 55);
    spawnBurst(W * 0.5, H * 0.38, 0, 40);

    const puffTimer = window.setTimeout(() => {
      spawnBurst(window.innerWidth * 0.28, window.innerHeight * 0.72, 0.7, 32);
      spawnBurst(window.innerWidth * 0.72, window.innerHeight * 0.72, -0.7, 32);
    }, 350);

    let rafId = 0;
    const start = performance.now();
    const MAX_DURATION = 4600;

    const tick = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.vy += 0.22;
        pt.vx *= 0.986;
        pt.vy *= 0.992;
        pt.wobble += pt.wobbleSpeed;
        pt.x += pt.vx + Math.sin(pt.wobble) * 0.9;
        pt.y += pt.vy;
        pt.rot += pt.vRot;

        if (elapsed > 2600) {
          pt.alpha = Math.max(0, pt.alpha - 0.015);
        }

        if (pt.alpha <= 0.01 || pt.y > window.innerHeight + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.scale(Math.cos(pt.wobble * 1.4), 1);
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        if (pt.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, pt.w * 0.48, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-pt.w / 2, -pt.h / 2, pt.w, pt.h);
        }
        ctx.restore();
      }

      if (particles.length > 0 && elapsed < MAX_DURATION) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(puffTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[10001] pointer-events-none"
    />
  );
};

export const ThankYouCelebrationModal = ({
  open,
  onClose,
  title = "Thank You! Inquiry Received",
  subtitle = "All set! Our team at MJ Fabrication has received your request and will contact you ASAP.",
  referenceId,
  preferredMethod,
  whatsappUrl,
}: ThankYouCelebrationModalProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleCopy = () => {
    if (!referenceId) return;
    navigator.clipboard?.writeText(referenceId).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const fallbackWaUrl = COMPANY.buildWhatsAppUrl(
    `Hello MJ Fabrication! I just submitted an inquiry on your website${
      referenceId ? ` (Ref: ${referenceId})` : ""
    }. Looking forward to hearing from you.`
  );

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mjf-thankyou-title"
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 sm:p-6"
        >
          {/* Blurred backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-md"
          />

          {/* Celebratory paper-spray confetti cannons */}
          <ConfettiCanvas active={open} />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="relative z-[10002] w-full max-w-md rounded-3xl bg-white border border-[#DDE5F0] shadow-[0_32px_90px_rgba(15,23,42,0.45)] p-7 sm:p-8 text-center overflow-hidden"
          >
            {/* Top brand accent bar */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#1558B0] via-[#3B82F6] to-[#F59E0B]"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close confirmation"
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Pulsing Success Checkmark */}
            <div className="relative mx-auto w-20 h-20 mb-5 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-[#1558B0]/15 animate-ping" />
              <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#1558B0] to-[#15803D] text-white flex items-center justify-center shadow-[0_12px_28px_rgba(21,88,176,0.35)]">
                <CheckCircle2 className="w-8 h-8 stroke-[2.4]" />
              </div>
              <Sparkles className="absolute -top-0.5 right-0 w-5 h-5 text-[#F59E0B]" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF2FD] border border-[#BFDBFE] text-[#1558B0] text-[10.5px] font-bold uppercase tracking-widest mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              All Set · Submitted
            </div>

            <h3
              id="mjf-thankyou-title"
              className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#0F172A]"
            >
              {title}
            </h3>

            <p className="mt-2.5 text-sm text-[#475569] leading-relaxed">
              {subtitle}
            </p>

            {referenceId && (
              <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F4F7FC] border border-[#DDE5F0] font-mono text-xs text-[#334155]">
                <span>Ref:</span>
                <strong className="text-[#1558B0] font-bold">{referenceId}</strong>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="ml-1 text-slate-500 hover:text-[#1558B0] transition-colors"
                  title="Copy reference ID"
                  aria-label="Copy reference ID"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#15803D]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}

            <div className="mt-5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-left space-y-2 text-xs text-[#334155]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                <span>Saved securely with the MJ Fabrication workshop team</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#1558B0] shrink-0" />
                <span>
                  We will review your details and contact you ASAP
                  {preferredMethod ? ` (preferred: ${preferredMethod})` : ""}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-11 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white text-sm font-bold transition-colors shadow-md cursor-pointer"
              >
                Done
              </button>
              <a
                href={whatsappUrl || fallbackWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("click_whatsapp", { source: "thankyou_modal" })
                }
                className="flex-1 h-11 rounded-full bg-[#15803D] hover:bg-[#116932] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Now</span>
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default ThankYouCelebrationModal;
