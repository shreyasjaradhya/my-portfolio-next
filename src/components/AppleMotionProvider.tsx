"use client";

import React from "react";
import { MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import ClickSpark from "./ClickSpark";
import CursorSpotlight from "./CursorSpotlight";
import KineticInteractions from "./KineticInteractions";

/**
 * Global Apple Liquid Glass motion provider:
 * - Respects OS prefers-reduced-motion automatically across all Motion elements
 * - Ultra-thin (2px) pure Apple Blue scroll progress hairline along the top edge
 * - Soft visionOS ambient specular illumination (native cursor preserved)
 * - Optical glass tap ripple on click (zero neon confetti)
 * - Delegated Fresnel glass card light & gentle magnetic pill pull
 */
export default function AppleMotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background:
            "linear-gradient(90deg, #0071E3 0%, #2997FF 65%, #5AC8FA 100%)",
          transformOrigin: "0% 50%",
          scaleX,
          zIndex: 2000,
          pointerEvents: "none",
          opacity: 0.85,
        }}
      />
      <CursorSpotlight />
      <KineticInteractions />
      <ClickSpark />
      {children}
    </MotionConfig>
  );
}
