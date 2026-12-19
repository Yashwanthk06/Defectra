import type {
  ReactNode,
  MouseEvent,
} from "react";

import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useReducedMotion,
} from "motion/react";

interface Props {
  children: ReactNode;
  className?: string;
  color?: string;
  radius?: number;
}

export default function SpotlightCard({
  children,
  className = "",
  color = "rgba(34, 211, 238, 0.12)",
  radius = 350,
}: Props) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const reducedMotion = useReducedMotion();

  const background = useMotionTemplate`
    radial-gradient(
      ${radius}px circle
      at ${mouseX}px ${mouseY}px,
      ${color},
      transparent 80%
    )
  `;

  function handleMouseMove(
    event: MouseEvent<HTMLDivElement>
  ) {
    if (reducedMotion) return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`group relative isolate overflow-hidden ${className}`}
    >

      {!reducedMotion && (

        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background }}
        />

      )}

      <div className="relative z-10">
        {children}
      </div>

    </div>
  );
}