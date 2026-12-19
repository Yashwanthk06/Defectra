import { useRef } from "react";
import type { ReactNode } from "react";

import {
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";

interface Props {
  children: ReactNode;
  number: string;
  title: string;
  subtitle: string;
  color?: string;
  className?: string;
}

export default function AnimatedSection({
  children,
  number,
  title,
  subtitle,
  color = "#22d3ee",
  className = "",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const visible = useInView(ref, {
    once: true,
    amount: 0.2,
  });

  const reducedMotion = useReducedMotion();

  const active = visible || reducedMotion;

  return (
    <section className={`relative ${className}`}>

      <div ref={ref} className="mb-8">

        {/* Section identification */}
        <div className="flex items-center gap-4">

          <motion.span
            initial={
              reducedMotion
                ? false
                : { opacity: 0, x: -20 }
            }
            animate={
              active
                ? { opacity: 1, x: 0 }
                : { opacity: 0, x: -20 }
            }
            transition={{ duration: 0.5 }}
            style={{ color }}
            className="font-mono text-xs tracking-[0.25em]"
          >
            / {number}
          </motion.span>

          <div className="h-px flex-1 overflow-hidden bg-white/[0.06]">

            <motion.div
              initial={{ scaleX: reducedMotion ? 1 : 0 }}
              animate={{ scaleX: active ? 1 : 0 }}
              transition={{
                duration: reducedMotion ? 0 : 1.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                transformOrigin: "left",
                background: `linear-gradient(90deg, ${color}, transparent)`,
              }}
              className="h-full w-full"
            />

          </div>

          <motion.span
            animate={
              reducedMotion
                ? {}
                : { opacity: [0.4, 1, 0.4] }
            }
            transition={{
              duration: 3,
              repeat: reducedMotion ? 0 : Infinity,
            }}
            style={{ backgroundColor: color }}
            className="h-2 w-2 rounded-full"
          />

        </div>

        {/* Masked heading reveal */}
        <div className="mt-6 overflow-hidden">

          <motion.h2
            initial={
              reducedMotion
                ? false
                : { y: "110%" }
            }
            animate={{
              y: active ? "0%" : "110%",
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.85,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pb-2 text-3xl font-semibold tracking-tight lg:text-5xl"
          >
            {title}
          </motion.h2>

        </div>

        <motion.p
          initial={
            reducedMotion
              ? false
              : { opacity: 0, y: 15 }
          }
          animate={
            active
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 15 }
          }
          transition={{
            duration: reducedMotion ? 0 : 0.7,
            delay: reducedMotion ? 0 : 0.2,
          }}
          className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400"
        >
          {subtitle}
        </motion.p>

      </div>

      {children}

    </section>
  );
}