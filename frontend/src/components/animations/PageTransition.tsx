import type { ReactNode } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import { ScanLine } from "lucide-react";

interface Props {
  children: ReactNode;
  title: string;
}

export default function PageTransition({
  children,
  title,
}: Props) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative">

      {/* Keep page content independent of animations */}

      <div>{children}</div>

      {/* Lightweight cinematic overlay */}

      {!reducedMotion && (

        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{
            duration: 0.85,
            ease: "easeOut",
          }}
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[min(600px,75vh)] overflow-hidden rounded-[28px]"
        >

          {/* Digital grid */}

          <motion.div
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(#22d3ee18 1px, transparent 1px), linear-gradient(90deg, #22d3ee18 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />

          {/* Scanning beam */}

          <motion.div
            initial={{ y: "0%" }}
            animate={{ y: "100%" }}
            transition={{
              duration: 0.8,
              ease: "easeInOut",
            }}
            className="absolute inset-0"
          >

            <div className="absolute left-0 right-0 top-0 h-[2px] bg-cyan-300 shadow-[0_0_20px_#22d3ee]" />

          </motion.div>

          {/* Module identification */}

          <motion.div
            initial={{
              opacity: 0,
              x: 15,
            }}
            animate={{
              opacity: [0, 1, 1, 0],
              x: 0,
            }}
            transition={{
              duration: 0.85,
            }}
            className="absolute right-5 top-5 flex items-center gap-3 rounded-xl border border-cyan-400/30 bg-[#030711] px-4 py-3"
          >

            <ScanLine
              size={18}
              className="text-cyan-300"
            />

            <div>

              <p className="font-mono text-[9px] tracking-widest text-cyan-400">
                MODULE INITIALIZED
              </p>

              <p className="mt-1 text-xs text-white">
                {title}
              </p>

            </div>

          </motion.div>

        </motion.div>

      )}

    </div>
  );
}