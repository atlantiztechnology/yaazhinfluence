import type { Transition, Variants } from "motion/react";

export const EASE_ENTRANCE = [0.22, 1, 0.36, 1] as const;
export const EASE_TRANSITION = [0.65, 0, 0.35, 1] as const;

export const SPRING_INTERACTIVE = {
  type: "spring" as const,
  stiffness: 260,
  damping: 28,
};

export const SPRING_MAGNETIC = {
  stiffness: 280,
  damping: 24,
  mass: 0.45,
};

export const DURATIONS = {
  micro: 0.15,
  ui: 0.3,
  section: 0.6,
  hero: 0.95,
} as const;

export const REVEAL_VIEWPORT = {
  once: true,
  amount: 0.02,
} as const;

export const TRANSITION_ENTRANCE: Transition = {
  duration: DURATIONS.section,
  ease: EASE_ENTRANCE,
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATIONS.section, ease: EASE_ENTRANCE },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.97 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: DURATIONS.ui, ease: EASE_ENTRANCE },
  },
};

export const maskLine: Variants = {
  hidden: { y: "105%" },
  visible: {
    y: "0%",
    transition: { duration: DURATIONS.section, ease: EASE_ENTRANCE },
  },
};

export const clipMaskReveal: Variants = {
  hidden: { clipPath: "inset(8% 4% 8% 4% round 12px)", opacity: 0.85 },
  visible: {
    clipPath: "inset(0% 0% 0% 0% round 12px)",
    opacity: 1,
    transition: { duration: DURATIONS.section, ease: EASE_ENTRANCE },
  },
};

export const staggerParent: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const cardReveal: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: EASE_ENTRANCE },
  },
};
