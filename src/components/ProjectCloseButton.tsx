"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "@/app/projects/[slug]/page.module.css";

interface ProjectCloseButtonProps {
  fallbackHref?: string;
}

/**
 * Prominent Close / ESC button for standalone `/projects/[slug]` report pages.
 * Navigates back to the portfolio Projects section on click or Escape key.
 */
export default function ProjectCloseButton({
  fallbackHref = "/#projects",
}: ProjectCloseButtonProps) {
  const router = useRouter();

  const handleClose = () => {
    router.push(fallbackHref);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        router.push(fallbackHref);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fallbackHref, router]);

  return (
    <button
      type="button"
      onClick={handleClose}
      className={styles.closeBtn}
      aria-label="Close project report and return to projects (Esc)"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
      <span>Close</span>
      <kbd className={styles.escBadge}>ESC</kbd>
    </button>
  );
}
