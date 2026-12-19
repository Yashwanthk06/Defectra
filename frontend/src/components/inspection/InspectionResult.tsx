import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Activity,
  Timer,
  Fingerprint,
  ClipboardCheck,
  ArrowUpRight,
  Cpu,
} from "lucide-react";

import AnimatedCounter from "@/components/animations/AnimatedCounter";

import type {
  InspectionResult as Result,
} from "@/types/inspection";

interface Props {
  result: Result;
  onReview: () => void;
  onHistory: () => void;
}

const decisionConfig = {
  AUTO_PASS: {
    title: "Automatic pass",
    icon: ShieldCheck,
    color: "#34d399",
    description:
      "The anomaly score is below the human review boundary.",
  },

  HUMAN_REVIEW: {
    title: "Human review required",
    icon: AlertTriangle,
    color: "#fbbf24",
    description:
      "The anomaly score falls within the uncertainty region.",
  },

  DEFECT_FLAGGED: {
    title: "Defect flagged",
    icon: ShieldAlert,
    color: "#f87171",
    description:
      "The anomaly score exceeds the upper decision boundary.",
  },
};

export default function InspectionResult({
  result,
  onReview,
  onHistory,
}: Props) {
  const reducedMotion = useReducedMotion();

  const config = decisionConfig[result.decision];

  const DecisionIcon = config.icon;

  const defective = result.prediction === "Defective";

  const scaleMaximum = Math.max(
    2,
    result.normalized_score * 1.15,
    result.upper_boundary * 1.2
  );

  const lowerPosition =
    (result.lower_boundary / scaleMaximum) * 100;

  const upperPosition =
    (result.upper_boundary / scaleMaximum) * 100;

  const thresholdPosition =
    (1 / scaleMaximum) * 100;

  const scorePosition =
    (result.normalized_score / scaleMaximum) * 100;

  const metrics = [
    {
      label: "Anomaly score",
      value: result.anomaly_score,
      decimals: 4,
      suffix: "",
      icon: Activity,
    },
    {
      label: "Model threshold",
      value: result.threshold,
      decimals: 4,
      suffix: "",
      icon: Fingerprint,
    },
    {
      label: "Normalized score",
      value: result.normalized_score,
      decimals: 3,
      suffix: "",
      icon: Cpu,
    },
    {
      label: "Inference time",
      value: result.inspection_time_ms,
      decimals: 1,
      suffix: " ms",
      icon: Timer,
    },
  ];

  return (
    <div className="space-y-6">

      {/* Main prediction */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#0b1420] p-7">

        <div
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-10 blur-[90px]"
          style={{ background: config.color }}
        />

        <p className="relative font-mono text-[10px] tracking-[0.2em] text-cyan-400">
          AI INSPECTION RESULT
        </p>

        <div className="relative mt-6 flex flex-wrap items-center gap-5">

          <motion.div
            initial={
              reducedMotion
                ? false
                : { scale: 0.7, opacity: 0 }
            }
            animate={{
              scale: 1,
              opacity: 1,
            }}
            transition={{
              type: "spring",
              stiffness: 180,
              damping: 14,
            }}
            className="flex h-20 w-20 items-center justify-center rounded-[24px] border"
            style={{
              color: defective
                ? "#f87171"
                : "#34d399",

              background: defective
                ? "#f8717110"
                : "#34d39910",

              borderColor: defective
                ? "#f8717130"
                : "#34d39930",
            }}
          >

            {defective ? (

              <ShieldAlert size={38} strokeWidth={1.5} />

            ) : (

              <ShieldCheck size={38} strokeWidth={1.5} />

            )}

          </motion.div>

          <div>

            <p className="text-xs text-slate-500">
              Model classification
            </p>

            <h2
              className={`mt-1 text-4xl font-semibold tracking-tight ${
                defective
                  ? "text-red-400"
                  : "text-emerald-400"
              }`}
            >
              {result.prediction}
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              {result.model}
            </p>

          </div>

        </div>

        {/* Actual model metrics */}
        <div className="relative mt-7 grid grid-cols-2 gap-3">

          {metrics.map((metric) => {

            const Icon = metric.icon;

            return (

              <div
                key={metric.label}
                className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4"
              >

                <Icon
                  size={18}
                  className="text-cyan-400"
                />

                <p className="mt-4 text-xl font-semibold text-slate-100">

                  <AnimatedCounter
                    value={metric.value}
                    decimals={metric.decimals}
                    suffix={metric.suffix}
                  />

                </p>

                <p className="mt-2 text-[11px] text-slate-500">
                  {metric.label}
                </p>

              </div>

            );
          })}

        </div>

      </section>

      {/* Adaptive decision panel */}
      <section
        className="relative overflow-hidden rounded-[28px] border bg-[#0b1420] p-7"
        style={{
          borderColor: `${config.color}30`,
        }}
      >

        <p className="font-mono text-[10px] tracking-[0.2em] text-slate-500">
          ADAPTIVE HUMAN-AI DECISION
        </p>

        <div className="mt-6 flex items-center gap-4">

          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border"
            style={{
              background: `${config.color}10`,
              borderColor: `${config.color}30`,
              color: config.color,
            }}
          >

            <DecisionIcon size={28} />

          </div>

          <div>

            <h3
              className="text-xl font-semibold"
              style={{ color: config.color }}
            >
              {config.title}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Risk level: {result.risk_level}
            </p>

          </div>

        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-400">

          {result.reason || config.description}

        </p>

        {/* Adaptive decision scale */}
        <div className="mt-8 rounded-2xl border border-white/[0.07] bg-[#08111b] p-5">

          <div className="flex items-center justify-between gap-3">

            <p className="text-xs font-medium text-slate-300">
              Normalized anomaly score
            </p>

            <span
              className="font-mono text-sm"
              style={{ color: config.color }}
            >
              {result.normalized_score.toFixed(3)}
            </span>

          </div>

          {/* Score marker */}
          <div className="relative mt-9 h-5">

            <div className="absolute inset-0 flex overflow-hidden rounded-md">

              <div
                className="bg-emerald-500/35"
                style={{
                  width: `${lowerPosition}%`,
                }}
              />

              <div
                className="bg-amber-500/40"
                style={{
                  width: `${upperPosition - lowerPosition}%`,
                }}
              />

              <div
                className="bg-red-500/35"
                style={{
                  width: `${100 - upperPosition}%`,
                }}
              />

            </div>

            {/* Model classification threshold */}
            <div
              title="Model threshold: 1.0"
              className="absolute bottom-0 top-0 border-l border-dashed border-white/70"
              style={{
                left: `${thresholdPosition}%`,
              }}
            />

            <motion.div
              initial={{
                left: reducedMotion
                  ? `${scorePosition}%`
                  : "0%",
              }}
              whileInView={{
                left: `${scorePosition}%`,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reducedMotion ? 0 : 1.4,
                ease: "easeOut",
              }}
              className="absolute -top-2 h-9 w-[3px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_10px_#ffffff80]"
            >

              <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] text-white">
                SCORE
              </div>

            </motion.div>

          </div>

          <div className="mt-4 flex justify-between text-[10px]">

            <span className="text-emerald-400">
              Auto pass
            </span>

            <span className="text-amber-400">
              Review
            </span>

            <span className="text-red-400">
              Flagged
            </span>

          </div>

          <div className="mt-5 space-y-2 border-t border-white/[0.06] pt-4 text-[11px] text-slate-500">

            <p>
              Lower boundary: {result.lower_boundary}
            </p>

            <p>
              Classification threshold: 1.0
            </p>

            <p>
              Upper boundary: {result.upper_boundary}
            </p>

          </div>

          <p className="mt-4 text-[10px] leading-relaxed text-slate-600">

            The normalized score is the anomaly score
            divided by the model threshold. It is not
            a probability or confidence percentage.

          </p>

        </div>

        {/* Review action */}
        {result.requires_human_review &&
          result.humanReview.status === "PENDING" && (

          <motion.button
            type="button"
            onClick={onReview}
            whileHover={
              reducedMotion ? {} : { y: -2 }
            }
            className="mt-6 flex w-full items-center justify-between rounded-xl border border-amber-400/25 bg-amber-400/10 px-5 py-4 text-sm font-medium text-amber-300"
          >

            <span className="flex items-center gap-2">

              <ClipboardCheck size={18} />

              Open human review

            </span>

            <ArrowUpRight size={17} />

          </motion.button>

        )}

        {/* Saved record */}
        <div className="mt-6 flex items-center gap-2 text-xs text-emerald-400">

          <ShieldCheck size={16} />

          Inspection saved to database

        </div>

        <button
          type="button"
          onClick={onHistory}
          className="mt-5 flex w-full items-center justify-between border-t border-white/[0.07] pt-5 text-xs text-slate-400 transition hover:text-cyan-300"
        >

          View inspection history

          <ArrowUpRight size={16} />

        </button>

      </section>

    </div>
  );
}