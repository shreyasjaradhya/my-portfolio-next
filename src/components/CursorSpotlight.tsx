"use client";

import { useEffect, useRef } from "react";

/**
 * Apple visionOS Ambient Specular Light:
 * Keeps the crisp native OS cursor completely unobstructed — no chasing rings
 * or dots — while casting a feather-soft studio illumination across surfaces.
 * Fine-pointer desktop only, sleeps at 0% CPU when idle, respects reduced motion.
 */
export default function CursorSpotlight() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let targetX = -500;
    let targetY = -500;
    let currentX = -500;
    let currentY = -500;
    let visible = false;
    let rafId: number | null = null;

    const tick = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

      if (Math.hypot(targetX - currentX, targetY - currentY) > 0.35) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        currentX = e.clientX;
        currentY = e.clientY;
        glow.style.opacity = "1";
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onLeave = () => {
      visible = false;
      glow.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return <div ref={glowRef} aria-hidden="true" className="cursor-spotlight-orb" />;
}
