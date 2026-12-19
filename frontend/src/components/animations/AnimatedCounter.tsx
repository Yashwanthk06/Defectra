import { useEffect, useRef, useState } from "react";

import {
  animate,
  useInView,
  useReducedMotion,
} from "motion/react";

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export default function AnimatedCounter({
  value,
  duration = 1.5,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const currentValue = useRef(0);

  const [displayValue, setDisplayValue] =
    useState(0);

  const inView = useInView(ref, {
    once: true,
    amount: 0.3,
  });

  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!inView || reducedMotion) return;

    const controls = animate(
      currentValue.current,
      value,
      {
        duration,
        ease: "easeOut",

        onUpdate(latest) {
          currentValue.current = latest;
          setDisplayValue(latest);
        },
      }
    );

    return () => controls.stop();
  }, [value, duration, inView, reducedMotion]);

  const formattedValue = (
    reducedMotion ? value : displayValue
  ).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span
      ref={ref}
      className={`tabular-nums ${className}`}
      aria-label={`${prefix}${value}${suffix}`}
    >
      {prefix}
      {formattedValue}
      {suffix}
    </span>
  );
}