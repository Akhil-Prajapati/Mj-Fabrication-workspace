import React, { useEffect, useRef } from "react";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

/**
 * Lightweight hardware-friendly canvas welding spark embers.
 * - Uses ResizeObserver (no layout thrash)
 * - Normalizes physics by clamped dt (consistent on 60/120/144Hz displays)
 * - Pauses when offscreen or tab hidden
 * - Subscribes to prefers-reduced-motion live changes
 */
export const WeldingSparksCanvas: React.FC<{
  intensity?: number;
  originX?: number;
  originY?: number;
  className?: string;
}> = ({ intensity = 0.6, originX = 0.72, originY = 0.56, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mql.matches;
    let isVisible = true;
    let isTabActive = !document.hidden;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastTime = performance.now();
    const sparks: Spark[] = [];

    const resize = (rect?: DOMRectReadOnly) => {
      const r = rect || canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = r.width;
      height = r.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver((entries) => {
      if (entries[0]) resize(entries[0].contentRect);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && isTabActive && !reduced && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      isTabActive = !document.hidden;
      if (isVisible && isTabActive && !reduced && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onMql = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        sparks.length = 0;
        ctx.clearRect(0, 0, width, height);
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (isVisible && isTabActive && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    mql.addEventListener("change", onMql);

    const spawn = () => {
      const isBurst = intensity > 0.7;
      const sx = isBurst
        ? width * originX + (Math.random() - 0.5) * 32
        : Math.random() * width;
      const sy = isBurst
        ? height * originY + (Math.random() - 0.5) * 20
        : height * (0.45 + Math.random() * 0.55);

      const angle = isBurst
        ? -Math.PI * (0.18 + Math.random() * 0.75)
        : -Math.PI * (0.35 + Math.random() * 0.3);
      const speed = isBurst
        ? 1.4 + Math.random() * 4.2
        : 0.45 + Math.random() * 1.1;

      sparks.push({
        x: sx,
        y: sy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: isBurst ? 36 + Math.random() * 38 : 70 + Math.random() * 80,
        size: isBurst ? 1.2 + Math.random() * 1.8 : 0.9 + Math.random() * 1.4,
      });
    };

    const tick = (now: number) => {
      rafId = 0;
      if (reduced || !isVisible || !isTabActive) return;

      const dt = Math.min(now - lastTime, 50) / 16.6667;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      const targetCount = Math.round(intensity > 0.7 ? 52 : 22);
      if (
        sparks.length < targetCount &&
        Math.random() < (intensity > 0.7 ? 0.85 : 0.35) * dt
      ) {
        spawn();
      }

      const damping = Math.pow(0.992, dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const px = s.x;
        const py = s.y;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += (intensity > 0.7 ? 0.085 : -0.004) * dt;
        s.vx *= damping;

        const alpha =
          (1 - s.life / s.maxLife) * (intensity > 0.7 ? 0.95 : 0.55);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle =
          s.life < s.maxLife * 0.3
            ? `rgba(255, 240, 200, ${alpha})`
            : `rgba(234, 106, 26, ${alpha})`;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      rafId = requestAnimationFrame(tick);
    };

    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      mql.removeEventListener("change", onMql);
    };
  }, [intensity, originX, originY]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
};
