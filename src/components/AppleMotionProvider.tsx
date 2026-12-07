"use client";

import React from "react";
import { MotionConfig, motion, useScroll, useSpring } from "framer-motion";

/**
 * Global Apple motion config:
 * - Respects OS prefers-reduced-motion automatically across all Motion elements
 * - Renders an ultra-thin (2px) Apple Blue scroll progress hairline along the top edge
 */
export default function AppleMotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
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
          background: "linear-gradient(90deg, #0071E3 0%, #2997FF 60%, #64B5FF 100%)",
          transformOrigin: "0% 50%",
          scaleX,
          zIndex: 2000,
          pointerEvents: "none",
          opacity: 0.85,
        }}
      />
      {children}
    </MotionConfig>
  );
}
