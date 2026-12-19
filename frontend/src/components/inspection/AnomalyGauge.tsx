import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  Activity,
  ShieldCheck,
  AlertTriangle,
  ScanLine,
} from "lucide-react";

interface Props {
  score: number;
  threshold: number;
  lowerBoundary?: number;
  upperBoundary?: number;
}

export default function AnomalyGauge({
  score,
  threshold,
  lowerBoundary = 0.8,
  upperBoundary = 1.2,
}: Props) {
  const reducedMotion = useReducedMotion();

  const ratio = threshold > 0 ? score / threshold : 0;

  const maximum = Math.max(2, ratio * 1.1);

  const progress = Math.min(
    Math.max(ratio / maximum, 0),
    1
  );

  const isLow = ratio < lowerBoundary;
  const isHigh = ratio > upperBoundary;

  const color = isLow
    ? "#22c55e"
    : isHigh
      ? "#ef4444"
      : "#f59e0b";

  const status = isLow
    ? "AUTO PASS"
    : isHigh
      ? "DEFECT FLAGGED"
      : "HUMAN REVIEW";

  const StatusIcon = isLow
    ? ShieldCheck
    : isHigh
      ? AlertTriangle
      : ScanLine;

  const radius = 95;
  const circumference = 2 * Math.PI * radius;

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#09121e] p-6">

      {/* Header */}

      <div className="flex items-center gap-3">

        <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3">

          <Activity
            size={20}
            className="text-cyan-300"
          />

        </div>

        <div>

          <h3 className="font-semibold text-white">
            Anomaly Intelligence
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Adaptive inspection score
          </p>

        </div>

      </div>

      {/* Animated circular gauge */}

      <div className="relative mx-auto mt-6 aspect-square w-full max-w-[280px]">

        <div
          className="pointer-events-none absolute inset-12 rounded-full blur-[60px]"
          style={{
            backgroundColor: `${color}18`,
          }}
        />

        <svg
          viewBox="0 0 240 240"
          className="h-full w-full -rotate-90"
          aria-hidden="true"
        >

          <circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke="#ffffff0d"
            strokeWidth="12"
          />

          <motion.circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{
              strokeDashoffset: reducedMotion
                ? circumference * (1 - progress)
                : circumference,
            }}
            animate={{
              strokeDashoffset:
                circumference * (1 - progress),
            }}
            transition={{
              duration: reducedMotion ? 0 : 1.4,
              ease: "easeOut",
            }}
            style={{
              filter: `drop-shadow(0 0 7px ${color})`,
            }}
          />

          <circle
            cx="120"
            cy="120"
            r="78"
            fill="none"
            stroke="#ffffff10"
            strokeDasharray="2 7"
          />

        </svg>

        {/* Gauge value */}

        <div className="absolute inset-0 flex flex-col items-center justify-center">

          <motion.div
            initial={
              reducedMotion
                ? false
                : { opacity: 0, scale: 0.8 }
            }
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.7,
            }}
          >

            <StatusIcon
              size={28}
              style={{ color }}
              className="mx-auto mb-3"
            />

            <p
              className="text-center font-mono text-5xl font-semibold tabular-nums"
              style={{ color }}
            >
              {ratio.toFixed(2)}x
            </p>

            <p className="mt-2 text-center text-[10px] tracking-widest text-slate-500">
              NORMALIZED SCORE
            </p>

          </motion.div>

        </div>

      </div>

      {/* Decision badge */}

      <motion.div
        initial={
          reducedMotion
            ? false
            : { opacity: 0, y: 10 }
        }
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          delay: reducedMotion ? 0 : 0.4,
        }}
        className="mx-auto w-fit rounded-full border px-5 py-2 font-mono text-xs tracking-widest"
        style={{
          color,
          borderColor: `${color}40`,
          backgroundColor: `${color}10`,
        }}
      >
        {status}
      </motion.div>

      {/* Score details */}

      <div className="mt-7 grid grid-cols-2 gap-3">

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">

          <p className="text-xs text-slate-500">
            Anomaly score
          </p>

          <p className="mt-2 font-mono text-xl text-white">
            {score.toFixed(4)}
          </p>

        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">

          <p className="text-xs text-slate-500">
            Model threshold
          </p>

          <p className="mt-2 font-mono text-xl text-cyan-300">
            {threshold.toFixed(4)}
          </p>

        </div>

      </div>

      {/* Adaptive decision spectrum */}

      <div className="mt-8">

        <p className="mb-5 text-xs font-medium text-slate-400">
          Adaptive decision spectrum
        </p>

        <div className="relative flex h-3 rounded-full">

          <div
            className="rounded-l-full bg-green-500/70"
            style={{
              width: `${(lowerBoundary / maximum) * 100}%`,
            }}
          />

          <div
            className="bg-amber-500/70"
            style={{
              width: `${((upperBoundary - lowerBoundary) / maximum) * 100}%`,
            }}
          />

          <div className="flex-1 rounded-r-full bg-red-500/70" />

          {/* Actual score indicator */}

          <motion.div
            initial={{
              left: reducedMotion
                ? `${progress * 100}%`
                : "0%",
            }}
            animate={{
              left: `${progress * 100}%`,
            }}
            transition={{
              duration: reducedMotion ? 0 : 1.2,
              ease: "easeOut",
            }}
            className="absolute -top-1.5 h-6 w-1 -translate-x-1/2 rounded-full bg-white shadow-[0_0_12px_white]"
          />

        </div>

        <div className="mt-4 flex justify-between text-[10px]">

          <span className="text-green-400">
            Auto pass
          </span>

          <span className="text-amber-400">
            Review
          </span>

          <span className="text-red-400">
            Flagged
          </span>

        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 font-mono text-[10px] text-slate-500">

          <span>
            Lower: {lowerBoundary.toFixed(2)}x
          </span>

          <span className="text-right">
            Upper: {upperBoundary.toFixed(2)}x
          </span>

        </div>

      </div>

      <p className="mt-6 text-[11px] leading-relaxed text-slate-500">

        The normalized anomaly score represents the ratio
        between the detected anomaly score and the calibrated
        model threshold. It is not a probability of defects.

      </p>

    </section>
  );
}