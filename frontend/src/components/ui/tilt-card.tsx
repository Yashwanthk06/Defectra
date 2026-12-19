import { useRef } from "react";
import type { ReactNode, PointerEvent } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
} from "motion/react";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

export default function TiltCard({
  children,
  className = "",
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const reducedMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glowOpacity = useMotionValue(0);

  // Faster and more responsive card movement
  const springConfig = {
    stiffness: 450,
    damping: 30,
    mass: 0.35,
  };

  const smoothX = useSpring(rotateX, springConfig);
  const smoothY = useSpring(rotateY, springConfig);

  const smoothOpacity = useSpring(glowOpacity, {
    stiffness: 500,
    damping: 35,
    mass: 0.3,
  });

  // Direct cursor tracking without spring delay
  const background = useMotionTemplate`
    radial-gradient(
      100px circle at ${glowX}% ${glowY}%,
      rgba(0,229,255,0.08),
      transparent 100%
    )
  `;

  function handlePointerMove(
    event: PointerEvent<HTMLDivElement>
  ) {
    if (
      !cardRef.current ||
      reducedMotion ||
      event.pointerType === "touch"
    ) {
      return;
    }

    const rect = cardRef.current.getBoundingClientRect();

    const percentX = Math.max(
      0,
      Math.min(
        1,
        (event.clientX - rect.left) / rect.width
      )
    );

    const percentY = Math.max(
      0,
      Math.min(
        1,
        (event.clientY - rect.top) / rect.height
      )
    );

    // Maximum tilt of 2.5 degrees
    rotateX.set((0.5 - percentY) * 5);
    rotateY.set((percentX - 0.5) * 5);

    // Light follows the cursor immediately
    glowX.set(percentX * 100);
    glowY.set(percentY * 100);

    glowOpacity.set(1);
  }

  function handlePointerLeave() {
    rotateX.set(0);
    rotateY.set(0);
    glowOpacity.set(0);
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className="relative z-10 w-full max-w-[1080px]"
      style={{
        perspective: 2000,
      }}
    >

      <motion.div
        style={{
          rotateX: reducedMotion ? 0 : smoothX,
          rotateY: reducedMotion ? 0 : smoothY,
          transformStyle: "preserve-3d",
          willChange: reducedMotion ? "auto" : "transform",
        }}
        className={`relative ${className}`}
      >

        {children}

        {/* Instant cursor lighting */}
        <motion.div
          aria-hidden="true"
          style={{
            background,
            opacity: smoothOpacity,
          }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[32px]"
        />

      </motion.div>

    </div>
  );
}