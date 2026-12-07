/**
 * Shared Apple-style motion constants & transitions.
 * Uses high-damping quintic/expo deceleration ([0.22, 1, 0.36, 1])
 * matching apple.com product reveal choreography without cartoony bounce.
 */

export const APPLE_EASE = [0.22, 1, 0.36, 1] as const;

export const APPLE_CSS_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export const APPLE_VIEWPORT = {
  once: true,
  amount: 0.14,
} as const;

export const APPLE_HEADER_INITIAL = {
  opacity: 0,
  y: 26,
  filter: "blur(8px)",
};

export const APPLE_HEADER_ANIMATE = {
  opacity: 1,
  y: 0,
  filter: "blur(0px)",
};

export const APPLE_HEADER_TRANSITION = {
  duration: 0.85,
  ease: APPLE_EASE,
};

export const APPLE_CARD_INITIAL = {
  opacity: 0,
  y: 34,
  scale: 0.96,
};

export const APPLE_CARD_ANIMATE = {
  opacity: 1,
  y: 0,
  scale: 1,
};

export function appleCardTransition(index = 0, baseDelay = 0) {
  return {
    duration: 0.78,
    delay: baseDelay + Math.min(index, 5) * 0.08,
    ease: APPLE_EASE,
  };
}
