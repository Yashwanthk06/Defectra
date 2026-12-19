import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";

interface FeatureCardProps {
  icon: LucideIcon;
  label: string;
  description: string;
}

export default function FeatureCard({
  icon: Icon,
  label,
  description,
}: FeatureCardProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const active = hovered || focused;
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      tabIndex={0}
      aria-label={`${label}: ${description}`}
    >
      <motion.div
        animate={{
          y: active && !reducedMotion ? -5 : 0,
          borderColor: active
            ? "rgba(0,229,255,0.65)"
            : "rgba(255,255,255,0.1)",
          boxShadow: active
            ? "0 0 30px rgba(0,229,255,0.18)"
            : "0 0 0px transparent",
        }}
        transition={{
          duration: reducedMotion ? 0 : 0.25,
        }}
        className="rounded-xl border bg-white/5 p-3 text-center"
      >
        <motion.div
          animate={{
            scale: active && !reducedMotion ? 1.15 : 1,
          }}
        >
          <Icon
            size={24}
            className="mx-auto mb-2 text-cyan-400"
          />
        </motion.div>

        <p className="text-[11px] text-slate-300">
          {label}
        </p>
      </motion.div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{
              opacity: 0,
              y: reducedMotion ? 0 : 12,
              scale: reducedMotion ? 1 : 0.94,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: reducedMotion ? 0 : 8,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.25,
            }}
            className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-4 w-52 -translate-x-1/2 rounded-2xl border border-cyan-400/30 bg-[#091a29]/95 p-4 text-left shadow-[0_0_35px_#00e5ff22] backdrop-blur-xl"
          >
            <div className="mb-3 flex items-center gap-2">
              <Icon size={18} className="text-cyan-400" />

              <h3 className="text-sm font-semibold text-cyan-300">
                {label}
              </h3>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              {description}
            </p>

            <div className="absolute -bottom-[6px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-cyan-400/30 bg-[#091a29]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}