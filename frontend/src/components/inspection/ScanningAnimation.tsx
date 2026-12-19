import { useEffect, useState } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ScanLine,
  Cpu,
  Crosshair,
  Activity,
  Layers3,
  Timer,
  LoaderCircle,
} from "lucide-react";

interface Props {
  file: File;
}

export default function ScanningAnimation({
  file,
}: Props) {
  const reducedMotion = useReducedMotion();

  const [preview, setPreview] = useState("");
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const url = URL.createObjectURL(file);

    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const start = performance.now();

    const interval = window.setInterval(() => {
      setElapsed((performance.now() - start) / 1000);
    }, 100);

    return () => window.clearInterval(interval);
  }, []);

  const engineDetails = [
    {
      icon: Layers3,
      title: "Feature extractor",
      value: "ResNet18",
    },
    {
      icon: Cpu,
      title: "Anomaly engine",
      value: "PatchCore-inspired",
    },
    {
      icon: Crosshair,
      title: "Spatial analysis",
      value: "28 × 28 patches",
    },
    {
      icon: Activity,
      title: "Feature dimensions",
      value: "384D",
    },
  ];

  return (
    <motion.section
      initial={
        reducedMotion
          ? false
          : { opacity: 0, y: 25 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.6 }}
      className="relative isolate overflow-hidden rounded-[30px] border border-cyan-400/20 bg-[#070f19] p-6 lg:p-9"
    >

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-5">

        <div className="flex items-center gap-4">

          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/5">

            <motion.div
              animate={
                reducedMotion
                  ? {}
                  : { rotate: 360 }
              }
              transition={{
                duration: 5,
                repeat: reducedMotion ? 0 : Infinity,
                ease: "linear",
              }}
              className="absolute inset-1 rounded-xl border border-dashed border-cyan-400/40"
            />

            <ScanLine
              size={27}
              className="text-cyan-300"
            />

          </div>

          <div>

            <h2 className="text-xl font-semibold text-white">

              AI inspection in progress

            </h2>

            <p className="mt-2 text-xs text-slate-500">

              Waiting for the anomaly detection engine

            </p>

          </div>

        </div>

        <div
          role="status"
          className="flex items-center gap-3 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2"
        >

          <LoaderCircle
            size={15}
            className="animate-spin text-cyan-300 motion-reduce:animate-none"
          />

          <span className="font-mono text-[10px] tracking-widest text-cyan-300">

            PROCESSING REQUEST

          </span>

        </div>

      </div>

      {/* Inspection workspace */}

      <div className="mt-8 grid items-center gap-8 xl:grid-cols-[1.2fr_0.8fr]">

        {/* Image scanning chamber */}

        <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-[24px] border border-cyan-400/15 bg-[#030810] p-8">

          {/* Background grid */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(#22d3ee15 1px, transparent 1px), linear-gradient(90deg, #22d3ee15 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          {/* Image */}

          <div className="relative w-full max-w-[340px] overflow-hidden rounded-xl border border-cyan-400/30">

            {preview && (

              <img
                src={preview}
                alt="Uploaded product being inspected"
                className="aspect-square w-full object-contain"
              />

            )}

            {/* Feature grid overlay */}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "linear-gradient(#22d3ee40 1px, transparent 1px), linear-gradient(90deg, #22d3ee40 1px, transparent 1px)",
                backgroundSize: "calc(100% / 28) calc(100% / 28)",
              }}
            />

            {/* Animated scanning beam */}

            {!reducedMotion && (

              <motion.div
                aria-hidden="true"
                initial={{ top: "0%" }}
                animate={{
                  top: ["0%", "100%", "0%"],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute left-0 right-0 h-[2px] bg-cyan-300 shadow-[0_0_25px_5px_#22d3ee70]"
              >

                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-cyan-400/25 to-transparent" />

              </motion.div>

            )}

            {/* Tracking corners */}

            <div className="absolute left-2 top-2 h-7 w-7 border-l-2 border-t-2 border-cyan-300" />

            <div className="absolute right-2 top-2 h-7 w-7 border-r-2 border-t-2 border-cyan-300" />

            <div className="absolute bottom-2 left-2 h-7 w-7 border-b-2 border-l-2 border-cyan-300" />

            <div className="absolute bottom-2 right-2 h-7 w-7 border-b-2 border-r-2 border-cyan-300" />

          </div>

          <span className="absolute left-4 top-4 font-mono text-[9px] tracking-widest text-cyan-400">

            INPUT IMAGE

          </span>

          <span className="absolute bottom-4 right-4 font-mono text-[9px] tracking-widest text-slate-500">

            ILLUSTRATIVE SCAN

          </span>

        </div>

        {/* Engine information */}

        <div>

          <p className="font-mono text-[10px] tracking-[0.25em] text-cyan-400">

            VISION ENGINE CONFIGURATION

          </p>

          <h3 className="mt-4 text-3xl font-semibold tracking-tight">

            Analyzing product quality.

          </h3>

          <p className="mt-4 text-sm leading-relaxed text-slate-400">

            The inspection engine evaluates image features
            against learned normal product patterns.

          </p>

          <div className="mt-7 space-y-3">

            {engineDetails.map((detail, index) => {

              const Icon = detail.icon;

              return (

                <motion.div
                  key={detail.title}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: 20 }
                  }
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    delay: reducedMotion ? 0 : index * 0.12,
                  }}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
                >

                  <div className="flex items-center gap-3">

                    <Icon
                      size={17}
                      className="text-cyan-400"
                    />

                    <span className="text-xs text-slate-400">

                      {detail.title}

                    </span>

                  </div>

                  <span className="text-right font-mono text-[11px] text-cyan-200">

                    {detail.value}

                  </span>

                </motion.div>

              );
            })}

          </div>

          {/* Actual elapsed UI time */}

          <div className="mt-6 flex items-center justify-between rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.035] p-5">

            <div className="flex items-center gap-3">

              <Timer
                size={22}
                className="text-cyan-300"
              />

              <div>

                <p className="text-xs text-slate-400">

                  Elapsed waiting time

                </p>

                <p className="mt-1 text-[10px] text-slate-600">

                  Frontend processing timer

                </p>

              </div>

            </div>

            <span className="font-mono text-2xl tabular-nums text-cyan-300">

              {elapsed.toFixed(1)}s

            </span>

          </div>

        </div>

      </div>

      {/* Indeterminate processing indicator */}

      <div className="mt-8">

        <div className="mb-3 flex items-center justify-between">

          <span className="font-mono text-[10px] tracking-widest text-slate-500">

            AWAITING INSPECTION RESULT

          </span>

          <span className="text-[10px] text-cyan-400">

            Processing

          </span>

        </div>

        <div
          role="progressbar"
          aria-label="Inspection processing"
          className="relative h-2 overflow-hidden rounded-full bg-white/[0.05]"
        >

          <motion.div
            initial={{ x: "-100%" }}
            animate={
              reducedMotion
                ? { x: "0%" }
                : { x: ["-100%", "350%"] }
            }
            transition={{
              duration: reducedMotion ? 0 : 2,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "linear",
            }}
            className="absolute h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
          />

        </div>

      </div>

    </motion.section>
  );
}