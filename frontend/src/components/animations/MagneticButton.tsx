import type {
  ReactNode,
  MouseEvent,
} from "react";

import { useRef } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";

interface Props {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  strength?: number;
}

export default function MagneticButton({
  children,
  className = "",
  onClick,
  disabled = false,
  strength = 0.2,
}: Props) {
  const ref = useRef<HTMLButtonElement>(null);

  const reducedMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, {
    stiffness: 200,
    damping: 18,
    mass: 0.4,
  });

  const springY = useSpring(y, {
    stiffness: 200,
    damping: 18,
    mass: 0.4,
  });

  function handleMouseMove(
    event: MouseEvent<HTMLButtonElement>
  ) {
    if (
      !ref.current ||
      disabled ||
      reducedMotion
    ) {
      return;
    }

    const rect =
      ref.current.getBoundingClientRect();

    const centerX =
      rect.left + rect.width / 2;

    const centerY =
      rect.top + rect.height / 2;

    x.set(
      (event.clientX - centerX) * strength
    );

    y.set(
      (event.clientY - centerY) * strength
    );
  }

  function resetPosition() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.button
      ref={ref}
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetPosition}
      onBlur={resetPosition}
      style={{
        x: reducedMotion ? 0 : springX,
        y: reducedMotion ? 0 : springY,
      }}
      whileTap={
        disabled || reducedMotion
          ? {}
          : { scale: 0.96 }
      }
      className={`group relative isolate overflow-hidden ${className}`}
    >

      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>

      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:transition-none"
      />

    </motion.button>
  );
}