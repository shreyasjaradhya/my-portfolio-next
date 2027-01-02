"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import styles from "./ThemeToggle.module.css";

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

/**
 * Apple-style Optical Theme Toggle:
 * - Native View Transitions API circular reveal expanding seamlessly from the button
 * - Whisper-soft frosted specular rim along the expanding transition boundary
 * - Precision SF-Symbol-inspired Sun <-> Moon fluid spring morph
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const current = root.getAttribute("data-theme") as "light" | "dark" | null;
    if (current) {
      setTheme(current);
    } else {
      const isLight = window.matchMedia("(prefers-color-scheme: light)").matches;
      setTheme(isLight ? "light" : "dark");
    }
  }, []);

  const applyTheme = (nextTheme: "light" | "dark") => {
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(
      new CustomEvent("portfolio-theme-change", { detail: { theme: nextTheme } })
    );
  };

  const toggleTheme = async () => {
    const nextTheme: "light" | "dark" = theme === "light" ? "dark" : "light";
    setPulseKey((k) => k + 1);

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => ViewTransitionLike;
    };
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const btn = btnRef.current;

    if (!doc.startViewTransition || prefersReduced || !btn) {
      applyTheme(nextTheme);
      return;
    }

    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy)
    );

    const rimColor =
      nextTheme === "light"
        ? "rgba(255, 255, 255, 0.55)"
        : "rgba(255, 255, 255, 0.24)";

    try {
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          applyTheme(nextTheme);
        });
      });

      await transition.ready;

      document.documentElement.animate(
        [
          {
            clipPath: `circle(0px at ${cx}px ${cy}px)`,
            filter: `drop-shadow(0 0 12px ${rimColor})`,
          },
          {
            clipPath: `circle(${endRadius * 0.55}px at ${cx}px ${cy}px)`,
            filter: `drop-shadow(0 0 8px ${rimColor})`,
            offset: 0.55,
          },
          {
            clipPath: `circle(${endRadius}px at ${cx}px ${cy}px)`,
            filter: "drop-shadow(0 0 0px transparent)",
          },
        ],
        {
          duration: 640,
          easing: "cubic-bezier(0.28, 0.11, 0.32, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    } catch {
      applyTheme(nextTheme);
    }
  };

  if (!theme) return <div className={styles.placeholder} />;

  return (
    <motion.button
      ref={btnRef}
      type="button"
      data-magnetic="true"
      onClick={toggleTheme}
      className={styles.toggleBtn}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: "spring", stiffness: 440, damping: 28 }}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    >
      {/* Single subtle optical halo ring on click */}
      {pulseKey > 0 && (
        <motion.span
          key={pulseKey}
          aria-hidden="true"
          className={styles.pulseRing}
          initial={{ scale: 0.72, opacity: 0.48 }}
          animate={{ scale: 1.95, opacity: 0 }}
          transition={{ duration: 0.52, ease: [0.28, 0.11, 0.32, 1] }}
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        {theme === "light" ? (
          <motion.span
            key="moon"
            className={styles.iconWrap}
            initial={{ rotate: -60, scale: 0.65, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 50, scale: 0.65, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.28, 0.11, 0.32, 1] }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            className={styles.iconWrap}
            initial={{ rotate: 60, scale: 0.65, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -60, scale: 0.65, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.28, 0.11, 0.32, 1] }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="4.5" />
              <line x1="12" y1="2" x2="12" y2="4" />
              <line x1="12" y1="20" x2="12" y2="22" />
              <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
              <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
              <line x1="2" y1="12" x2="4" y2="12" />
              <line x1="20" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
              <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
