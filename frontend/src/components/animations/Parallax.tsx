import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";

gsap.registerPlugin(ScrollTrigger);

interface ParallaxProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export default function Parallax({
  children,
  className = "",
  strength = 40,
}: ParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (
      !containerRef.current ||
      !contentRef.current ||
      reducedMotion
    ) {
      return;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        {
          y: -strength,
        },
        {
          y: strength,
          ease: "none",

          scrollTrigger: {
            trigger: containerRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        }
      );
    }, containerRef);

    return () => context.revert();
  }, [strength, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
    >
      <div ref={contentRef}>
        {children}
      </div>
    </div>
  );
}