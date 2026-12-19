import { useRef } from "react";

import {
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";

import {
  Zap,
  ShieldCheck,
  UsersRound,
  AlertTriangle,
} from "lucide-react";

import AnimatedCounter from "@/components/animations/AnimatedCounter";

import type { DashboardSummary } from "@/types/dashboard";

interface Props {
  summary: DashboardSummary;
}

export default function ProductivityMeter({
  summary,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const inView = useInView(ref, {
    once: true,
    amount: 0.3,
  });

  const reducedMotion = useReducedMotion();

  const percentage = Math.min(
    100,
    Math.max(0, summary.potentialWorkloadReduction)
  );

  const radius = 92;
  const circumference = 2 * Math.PI * radius;

  const offset =
    circumference * (1 - percentage / 100);

  const items = [
    {
      label: "Auto passed",
      value: summary.autoPassed,
      icon: ShieldCheck,
      color: "text-emerald-400",
    },
    {
      label: "Defect flagged",
      value: summary.defectFlagged,
      icon: AlertTriangle,
      color: "text-red-400",
    },
    {
      label: "Human review required",
      value: summary.humanReviewRequired,
      icon: UsersRound,
      color: "text-amber-400",
    },
  ];

  return (
    <section
      ref={ref}
      className="relative h-full overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#0b1420] p-7"
    >

      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-400/[0.04] blur-[80px]" />

      <div className="relative flex items-start justify-between">

        <div>

          <p className="font-mono text-[10px] tracking-[0.2em] text-emerald-400">
            02 / HUMAN-AI OPTIMIZATION
          </p>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight">
            Productivity
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            Estimated manual review reduction
          </p>

        </div>

        <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/5 p-3">

          <Zap size={21} className="text-emerald-400" />

        </div>

      </div>

      {/* Animated circular meter */}
      <div className="relative mx-auto my-5 h-[240px] w-[240px]">

        <svg
          viewBox="0 0 240 240"
          className="h-full w-full"
          aria-hidden="true"
        >

          <circle
            cx="120"
            cy="120"
            r={108}
            fill="none"
            stroke="#22c55e"
            strokeOpacity="0.12"
            strokeDasharray="2 7"
          />

          <circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke="#1c2b37"
            strokeWidth="12"
          />

          <motion.circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke="#34d399"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            transform="rotate(-90 120 120)"
            initial={false}
            animate={{
              strokeDashoffset:
                inView || reducedMotion
                  ? offset
                  : circumference,
            }}
            transition={{
              duration: reducedMotion ? 0 : 1.8,
              ease: "easeOut",
            }}
          />

        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">

          <span className="text-4xl font-semibold tracking-tight text-emerald-400">

            <AnimatedCounter
              value={percentage}
              decimals={1}
              suffix="%"
            />

          </span>

          <span className="mt-2 text-[10px] tracking-widest text-slate-500">
            POTENTIAL REDUCTION
          </span>

        </div>

      </div>

      {/* Decision breakdown */}
      <div className="relative space-y-3">

        {items.map((item) => {

          const Icon = item.icon;

          return (

            <div
              key={item.label}
              className="flex items-center gap-3 border-b border-white/[0.05] pb-3"
            >

              <Icon size={17} className={item.color} />

              <span className="flex-1 text-xs text-slate-400">
                {item.label}
              </span>

              <span className={`font-mono text-sm ${item.color}`}>
                <AnimatedCounter value={item.value} />
              </span>

            </div>

          );
        })}

      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
        Estimated reduction assumes automatically passed and flagged
        products do not require additional manual review.
      </p>

    </section>
  );
}