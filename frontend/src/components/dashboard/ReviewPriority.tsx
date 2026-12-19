import { motion, useReducedMotion } from "motion/react";

import {
  ClipboardCheck,
  ArrowUpRight,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import AnimatedCounter from "@/components/animations/AnimatedCounter";
import SpotlightCard from "@/components/animations/SpotlightCard";
import MagneticButton from "@/components/animations/MagneticButton";

import type { DashboardSummary } from "@/types/dashboard";

interface Props {
  summary: DashboardSummary;
  onReview: () => void;
}

export default function ReviewPriority({
  summary,
  onReview,
}: Props) {
  const reducedMotion = useReducedMotion();

  const pending = summary.pendingReviews;
  const completed = summary.completedReviews;

  const total = pending + completed;

  const completionRate =
    total > 0 ? (completed / total) * 100 : 0;

  const color = pending > 0 ? "#fbbf24" : "#34d399";

  return (
    <SpotlightCard
      color={`${color}12`}
      radius={400}
      className="rounded-[28px] border border-white/[0.08] bg-[#0b1420]"
    >

      <div className="relative overflow-hidden p-6 lg:p-8">

        <div className="flex items-center gap-4">

          <div
            style={{
              color,
              borderColor: `${color}30`,
              background: `${color}10`,
            }}
            className="flex h-12 w-12 items-center justify-center rounded-2xl border"
          >

            <ClipboardCheck size={24} />

          </div>

          <div>

            <h3 className="text-lg font-semibold">
              Human review
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Adaptive inspection workflow
            </p>

          </div>

        </div>

        {/* Animated review core */}

        <div className="relative mx-auto my-9 flex h-48 w-48 items-center justify-center">

          <motion.div
            animate={
              reducedMotion ? {} : { rotate: 360 }
            }
            transition={{
              duration: 25,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "linear",
            }}
            style={{ borderColor: `${color}40` }}
            className="absolute inset-0 rounded-full border border-dashed"
          />

          <motion.div
            animate={
              reducedMotion
                ? {}
                : {
                    scale: [1, 1.08, 1],
                    opacity: [0.5, 1, 0.5],
                  }
            }
            transition={{
              duration: 4,
              repeat: reducedMotion ? 0 : Infinity,
            }}
            style={{
              borderColor: `${color}30`,
              boxShadow: `0 0 35px ${color}12`,
            }}
            className="absolute inset-3 rounded-full border"
          />

          <div className="relative text-center">

            <div
              style={{ color }}
              className="text-6xl font-semibold tracking-tight"
            >

              <AnimatedCounter
                value={pending}
                duration={1.5}
              />

            </div>

            <p className="mt-3 font-mono text-[10px] tracking-widest text-slate-500">
              PENDING REVIEWS
            </p>

          </div>

        </div>

        {/* Actual queue status */}

        <div
          style={{
            borderColor: `${color}20`,
            background: `${color}08`,
          }}
          className="flex items-center gap-3 rounded-xl border p-4"
        >

          {pending > 0 ? (

            <AlertCircle
              size={20}
              className="shrink-0 text-amber-400"
            />

          ) : (

            <ShieldCheck
              size={20}
              className="shrink-0 text-emerald-400"
            />

          )}

          <p className="text-xs leading-relaxed text-slate-400">

            {pending > 0
              ? "Some inspections require human judgment before a final decision."
              : "There are no inspections awaiting human review."}

          </p>

        </div>

        {/* Completion progress */}

        <div className="mt-7">

          <div className="flex items-center justify-between text-xs">

            <span className="text-slate-400">
              Review completion
            </span>

            <span className="text-emerald-300">

              <AnimatedCounter
                value={completionRate}
                decimals={1}
                suffix="%"
              />

            </span>

          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.05]">

            <motion.div
              initial={{ width: 0 }}
              whileInView={{
                width: `${completionRate}%`,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reducedMotion ? 0 : 1.4,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-300"
            />

          </div>

          <p className="mt-3 text-[11px] text-slate-500">

            {completed} of {total} reviews completed

          </p>

        </div>

        <MagneticButton
          onClick={onReview}
          strength={0.08}
          className="mt-7 w-full rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-5 py-4 text-sm font-medium text-cyan-300 hover:bg-cyan-400/10"
        >

          Open review workspace

          <ArrowUpRight size={17} />

        </MagneticButton>

      </div>

    </SpotlightCard>
  );
}