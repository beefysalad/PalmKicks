import type { Transition, Variants } from "framer-motion";

/** Shared motion tokens so every section moves with the same feel. */
export const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const spring: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 28,
  mass: 0.8,
};

export const springBouncy: Transition = {
  type: "spring",
  stiffness: 520,
  damping: 17,
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: easeOut },
  },
};

export const stagger = (staggerChildren = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } },
});

/** Once-only scroll reveal; the margin triggers just before the element enters. */
export const viewportOnce = { once: true, margin: "-80px" } as const;
