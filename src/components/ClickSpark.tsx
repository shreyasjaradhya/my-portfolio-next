"use client";

import { useEffect, useRef } from "react";

interface GlassRipple {
  x: number;
  y: number;
  startTime: number;
  maxRadius: number;
  color: string;
  innerColor: string;
}

const RIPPLE_DURATION_MS = 520;

function appleEaseOut(t: number): number {
  return 1 - Math.pow(1 - t, 3.6);
}

/**
 * Apple Liquid Glass Touch Ripple:
 * Emits a calm, razor-thin optical refraction ripple + whisper-soft inner bloom
 * on every click/tap (zero neon sparks or gaming confetti).
 * Sleeps at 0% CPU when idle and honors prefers-reduced-motion.
 */
export default function ClickSpark() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let ripples: GlassRipple[] = [];
    let rafId: number | null = null;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      ripples = ripples.filter((r) => {
        const elapsed = now - r.startTime;
        if (elapsed < 0) return true;
        const progress = elapsed / RIPPLE_DURATION_MS;
        if (progress >= 1) return false;

        const eased = appleEaseOut(progress);
        const radius = 6 + r.maxRadius * eased;
        const fade = Math.pow(1 - progress, 1.8);

        // 1. Subtle frosted interior bloom (early press feel)
        if (progress < 0.55) {
          const bloomFade = (1 - progress / 0.55) * 0.2;
          const grad = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, radius * 0.88);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(0.65, r.innerColor);
          grad.addColorStop(1, "transparent");
          ctx.save();
          ctx.globalAlpha = bloomFade;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(r.x, r.y, radius * 0.88, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 2. Primary crisp glass rim
        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = fade * 0.48;
        ctx.lineWidth = Math.max(0.7, 1.35 * (1 - progress * 0.5));
        ctx.stroke();
        ctx.restore();

        // 3. Soft secondary specular hairline right behind primary rim
        if (radius > 14) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(r.x, r.y, radius - 7 * eased, 0, Math.PI * 2);
          ctx.strokeStyle = r.innerColor;
          ctx.globalAlpha = fade * 0.22;
          ctx.lineWidth = 0.75;
          ctx.stroke();
          ctx.restore();
        }

        return true;
      });

      if (ripples.length > 0) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const isLight =
        document.documentElement.getAttribute("data-theme") === "light";

      ripples.push({
        x: e.clientX,
        y: e.clientY,
        startTime: performance.now(),
        maxRadius: 38,
        color: isLight ? "#0071E3" : "#FFFFFF",
        innerColor: isLight ? "#5AC8FA" : "#2997FF",
      });

      if (ripples.length > 10) ripples = ripples.slice(-10);

      if (rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}
