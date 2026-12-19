import type { ReactNode } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  direction?: "up" | "down" | "left" | "right" | "scale";
  distance?: number;
  duration?: number;
  delay?: number;
  stagger?: number;
  once?: boolean;
}

export default function ScrollReveal({
  children,
  className = "",
  direction = "up",
  distance = 30,
  duration = 0.65,
  delay = 0,
  stagger = 0,
  once = true,
}: ScrollRevealProps) {

  const reducedMotion = useReducedMotion();

  const initialX =
    direction === "left"
      ? -distance
      : direction === "right"
        ? distance
        : 0;

  const initialY =
    direction === "up"
      ? distance
      : direction === "down"
        ? -distance
        : 0;

  if (reducedMotion) {
    return (
      <div className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{
        opacity: 0.35,
        x: initialX,
        y: initialY,
        scale: direction === "scale" ? 0.97 : 1,
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      }}
      viewport={{
        once,
        amount: "some",
        margin: "0px 0px -20px 0px",
      }}
      transition={{
        duration: Math.min(duration, 0.85),
        delay: Math.min(delay + stagger, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}