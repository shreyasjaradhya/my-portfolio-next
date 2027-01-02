"use client";

import { useEffect } from "react";

/**
 * Apple Liquid Glass Interactions Engine:
 * - Cursor-tracked Fresnel specular glass light & border catch-light on cards
 *   via CSS custom properties (--spot-x / --spot-y / --spot-alpha)
 * - Subtle, poised magnetic pull on primary pills via CSS individual `translate`
 *   (never conflicts with Framer Motion's `transform`, zero visual clutter)
 */
export default function KineticInteractions() {
  useEffect(() => {
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let activeCard: HTMLElement | null = null;
    let activeMagnet: HTMLElement | null = null;

    const clearCard = (card: HTMLElement | null) => {
      if (!card) return;
      card.style.setProperty("--spot-alpha", "0");
      card.dataset.spotActive = "false";
    };

    const clearMagnet = (btn: HTMLElement | null) => {
      if (!btn) return;
      btn.style.setProperty("--mag-x", "0px");
      btn.style.setProperty("--mag-y", "0px");
      btn.dataset.magActive = "false";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = e.target as HTMLElement | null;

      // Specular glass card illumination tracking
      const card = target?.closest('[data-spotlight="card"]') as HTMLElement | null;
      if (card !== activeCard) {
        clearCard(activeCard);
        activeCard = card;
      }
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
        card.style.setProperty("--spot-alpha", "1");
        card.dataset.spotActive = "true";
      }

      // Gentle Apple-poised magnetic pull on pills
      const magnet = target?.closest('[data-magnetic="true"]') as HTMLElement | null;
      if (magnet !== activeMagnet) {
        clearMagnet(activeMagnet);
        activeMagnet = magnet;
      }
      if (magnet) {
        const rect = magnet.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        const pullX = Math.max(-4, Math.min(4, relX * 0.14));
        const pullY = Math.max(-3.5, Math.min(3.5, relY * 0.16));
        magnet.style.setProperty("--mag-x", `${pullX.toFixed(2)}px`);
        magnet.style.setProperty("--mag-y", `${pullY.toFixed(2)}px`);
        magnet.dataset.magActive = "true";
      }
    };

    const onPointerLeave = () => {
      clearCard(activeCard);
      clearMagnet(activeMagnet);
      activeCard = null;
      activeMagnet = null;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      clearCard(activeCard);
      clearMagnet(activeMagnet);
    };
  }, []);

  return null;
}
