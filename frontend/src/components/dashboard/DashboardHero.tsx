import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";

import type { MouseEvent } from "react";

import {
  ScanLine,
  ArrowUpRight,
  ArrowDown,
  Activity,
  ShieldAlert,
  ClipboardCheck,
  Timer,
  Cpu,
  Layers3,
  Crosshair,
} from "lucide-react";

import InspectionRadar from "./InspectionRadar";

import AnimatedCounter from "@/components/animations/AnimatedCounter";
import MagneticButton from "@/components/animations/MagneticButton";
import SpotlightCard from "@/components/animations/SpotlightCard";

import type { DashboardSummary } from "@/types/dashboard";

import type {
  DashboardPage,
} from "@/components/layout/Sidebar";

interface Props {
  summary: DashboardSummary;
  onNavigate: (page: DashboardPage) => void;
}

export default function DashboardHero({
  summary,
  onNavigate,
}: Props) {
  const reducedMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, {
    stiffness: 80,
    damping: 25,
  });

  const smoothY = useSpring(pointerY, {
    stiffness: 80,
    damping: 25,
  });

  const radarX = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-22, 22]
  );

  const radarY = useTransform(
    smoothY,
    [-0.5, 0.5],
    [-18, 18]
  );

  const spotlight = useMotionTemplate`
    radial-gradient(
      650px circle at ${mouseX}px ${mouseY}px,
      rgba(34,211,238,0.10),
      transparent 75%
    )
  `;

  let firstName = "Inspector";

  try {
    const user = JSON.parse(
      sessionStorage.getItem("defectra_user") || "{}"
    );

    firstName =
      user.name?.trim().split(" ")[0] || "Inspector";

  } catch {
    firstName = "Inspector";
  }

  function handleMouseMove(
    event: MouseEvent<HTMLElement>
  ) {
    if (reducedMotion) return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    pointerX.set(x / rect.width - 0.5);
    pointerY.set(y / rect.height - 0.5);
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  const metrics = [
    {
      label: "Total inspections",
      value: summary.totalInspections,
      icon: Activity,
      color: "#22d3ee",
      suffix: "",
      decimals: 0,
      description: "Recorded inspections",
      code: "01",
    },
    {
      label: "AI detected defects",
      value: summary.aiDefective,
      icon: ShieldAlert,
      color: "#f87171",
      suffix: "",
      decimals: 0,
      description: "AI classifications",
      code: "02",
    },
    {
      label: "Pending reviews",
      value: summary.pendingReviews,
      icon: ClipboardCheck,
      color: "#fbbf24",
      suffix: "",
      decimals: 0,
      description: "Awaiting human judgment",
      code: "03",
    },
    {
      label: "Average inference",
      value: summary.averageInferenceTime,
      icon: Timer,
      color: "#a78bfa",
      suffix: " ms",
      decimals: 1,
      description: "Model processing time",
      code: "04",
    },
  ];

  const headline = [
    {
      text: "Precision.",
      color: "text-white",
    },
    {
      text: "Intelligence.",
      color: "text-cyan-300",
    },
    {
      text: "Quality.",
      color: "text-white",
    },
  ];

  return (
    <div className="space-y-5">

      {/* Main cinematic hero */}
      <section
        onMouseMove={handleMouseMove}
        onMouseLeave={resetPointer}
        className="relative isolate min-h-[580px] overflow-hidden rounded-[32px] border border-cyan-400/15 bg-[#070f1a]"
      >

        {/* Animated industrial grid */}
        <motion.div
          aria-hidden="true"
          animate={
            reducedMotion
              ? {}
              : {
                  backgroundPosition: [
                    "0px 0px",
                    "48px 48px",
                  ],
                }
          }
          transition={{
            duration: 12,
            repeat: reducedMotion ? 0 : Infinity,
            ease: "linear",
          }}
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(#22d3ee0b 1px, transparent 1px), linear-gradient(90deg, #22d3ee0b 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse at 70% 50%, black, transparent 85%)",
          }}
        />

        {/* Cursor-responsive lighting */}
        {!reducedMotion && (

          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0"
          />

        )}

        {/* Ambient lighting */}
        <motion.div
          aria-hidden="true"
          animate={
            reducedMotion
              ? {}
              : {
                  scale: [1, 1.2, 1],
                  opacity: [0.4, 0.8, 0.4],
                }
          }
          transition={{
            duration: 7,
            repeat: reducedMotion ? 0 : Infinity,
          }}
          className="pointer-events-none absolute -right-20 top-10 h-[450px] w-[450px] rounded-full bg-cyan-400/[0.07] blur-[120px]"
        />

        {/* Decorative corner markers */}
        <div className="pointer-events-none absolute left-5 top-5 h-6 w-6 border-l border-t border-cyan-400/40" />

        <div className="pointer-events-none absolute bottom-5 right-5 h-6 w-6 border-b border-r border-cyan-400/40" />

        {/* Main content */}
        <div className="relative grid min-h-[580px] items-center gap-8 p-8 lg:p-12 xl:grid-cols-[1.1fr_0.9fr]">

          <div className="relative z-10">

            {/* Welcome badge */}
            <motion.div
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, x: -25 }
              }
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-3 rounded-full border border-cyan-400/20 bg-cyan-400/[0.05] px-4 py-2"
            >

              <span className="relative flex h-2 w-2">

                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-60 motion-reduce:animate-none" />

                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />

              </span>

              <span className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">

                DEFECTRA COMMAND CENTER

              </span>

            </motion.div>

            <motion.p
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 15 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: reducedMotion ? 0 : 0.15,
              }}
              className="mt-7 text-sm text-slate-400"
            >

              Welcome back, {firstName}.

            </motion.p>

            {/* Masked typography reveal */}
            <h1 className="mt-5 text-[clamp(3rem,5vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.065em]">

              {headline.map((word, index) => (

                <span
                  key={word.text}
                  className="block overflow-hidden pb-2"
                >

                  <motion.span
                    initial={
                      reducedMotion
                        ? false
                        : {
                            y: "110%",
                            opacity: 0,
                          }
                    }
                    animate={{
                      y: "0%",
                      opacity: 1,
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.85,
                      delay: reducedMotion
                        ? 0
                        : 0.15 + index * 0.15,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`block ${word.color}`}
                  >

                    {word.text}

                  </motion.span>

                </span>

              ))}

            </h1>

            {/* Description */}
            <motion.p
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: reducedMotion ? 0 : 0.55,
              }}
              className="mt-6 max-w-lg text-sm leading-[1.9] text-slate-400 lg:text-base"
            >

              Industrial anomaly detection meets human
              expertise. Inspect products, visualize defects
              and make informed quality decisions through
              one intelligent workspace.

            </motion.p>

            {/* Magnetic action buttons */}
            <motion.div
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: reducedMotion ? 0 : 0.7,
              }}
              className="mt-8 flex flex-wrap gap-4"
            >

              <MagneticButton
                onClick={() => onNavigate("inspection")}
                strength={0.12}
                className="rounded-xl bg-cyan-300 px-6 py-4 text-sm font-semibold text-[#041019] shadow-[0_0_30px_#22d3ee20]"
              >

                <ScanLine size={19} />

                Start inspection

                <ArrowUpRight size={17} />

              </MagneticButton>

              <MagneticButton
                onClick={() => onNavigate("analytics")}
                strength={0.12}
                className="rounded-xl border border-white/15 bg-white/[0.025] px-6 py-4 text-sm text-slate-300 hover:border-cyan-400/30"
              >

                Explore model intelligence

                <ArrowUpRight size={17} />

              </MagneticButton>

            </motion.div>

            {/* Technical metadata */}
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3">

              {[
                {
                  icon: Cpu,
                  label: "CPU optimized",
                },
                {
                  icon: Layers3,
                  label: "PatchCore-inspired",
                },
                {
                  icon: Crosshair,
                  label: "Anomaly localization",
                },
              ].map((item) => {

                const Icon = item.icon;

                return (

                  <div
                    key={item.label}
                    className="flex items-center gap-2 text-[10px] text-slate-500"
                  >

                    <Icon
                      size={14}
                      className="text-cyan-400/70"
                    />

                    {item.label}

                  </div>

                );
              })}

            </div>

          </div>

          {/* Interactive radar visualization */}
          <motion.div
            initial={
              reducedMotion
                ? false
                : {
                    opacity: 0,
                    scale: 0.8,
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: reducedMotion ? 0 : 1.2,
              delay: reducedMotion ? 0 : 0.2,
            }}
            className="relative hidden min-w-0 xl:block"
          >

            <motion.div
              style={{
                x: reducedMotion ? 0 : radarX,
                y: reducedMotion ? 0 : radarY,
              }}
              className="relative mx-auto max-w-[460px]"
            >

              {/* Outer rotating ring */}
              <motion.div
                aria-hidden="true"
                animate={
                  reducedMotion
                    ? {}
                    : { rotate: 360 }
                }
                transition={{
                  duration: 35,
                  repeat: reducedMotion ? 0 : Infinity,
                  ease: "linear",
                }}
                className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-cyan-400/15"
              />

              <InspectionRadar />

              {/* Floating technical label */}
              <motion.div
                animate={
                  reducedMotion
                    ? {}
                    : { y: [0, -8, 0] }
                }
                transition={{
                  duration: 5,
                  repeat: reducedMotion ? 0 : Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -right-3 top-12 rounded-xl border border-cyan-400/20 bg-[#08111b]/95 px-4 py-3 backdrop-blur-xl"
              >

                <p className="font-mono text-[9px] tracking-widest text-cyan-400">

                  VISION ENGINE

                </p>

                <p className="mt-2 text-xs text-white">

                  Feature extraction

                </p>

              </motion.div>

              <motion.div
                animate={
                  reducedMotion
                    ? {}
                    : { y: [0, 8, 0] }
                }
                transition={{
                  duration: 6,
                  repeat: reducedMotion ? 0 : Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -left-3 bottom-12 rounded-xl border border-white/10 bg-[#08111b]/95 px-4 py-3 backdrop-blur-xl"
              >

                <p className="font-mono text-[9px] tracking-widest text-slate-500">

                  ARCHITECTURE

                </p>

                <p className="mt-2 text-xs text-cyan-300">

                  ResNet18 · 384D

                </p>

              </motion.div>

            </motion.div>

            <p className="mt-6 text-center font-mono text-[9px] tracking-[0.3em] text-slate-600">

              ILLUSTRATIVE VISION SYSTEM

            </p>

          </motion.div>

        </div>

      </section>

      {/* Interactive metric cards */}
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">

        {metrics.map((metric, index) => {

          const Icon = metric.icon;

          return (

            <motion.div
              key={metric.label}
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 35,
                      scale: 0.96,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.7,
                delay: reducedMotion
                  ? 0
                  : 0.3 + index * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={
                reducedMotion
                  ? {}
                  : { y: -6 }
              }
            >

              <SpotlightCard
                color={`${metric.color}18`}
                radius={280}
                className="h-full rounded-[24px] border border-white/[0.08] bg-[#0b1420]"
              >

                <div className="relative p-6">

                  <div className="flex items-center justify-between">

                    <div
                      style={{
                        color: metric.color,
                        background: `${metric.color}10`,
                        borderColor: `${metric.color}25`,
                      }}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border"
                    >

                      <Icon size={23} strokeWidth={1.6} />

                    </div>

                    <span className="font-mono text-[10px] text-slate-600">

                      / {metric.code}

                    </span>

                  </div>

                  <p className="mt-7 text-xs text-slate-400">

                    {metric.label}

                  </p>

                  <div
                    style={{ color: metric.color }}
                    className="mt-3 text-4xl font-semibold tracking-tight"
                  >

                    <AnimatedCounter
                      value={metric.value}
                      decimals={metric.decimals}
                      suffix={metric.suffix}
                      duration={1.8}
                    />

                  </div>

                  <p className="mt-3 text-[11px] text-slate-600">

                    {metric.description}

                  </p>

                  {/* Decorative animated accent */}
                  <div className="mt-6 h-[2px] overflow-hidden rounded-full bg-white/5">

                    <motion.div
                      initial={
                        reducedMotion
                          ? false
                          : { scaleX: 0 }
                      }
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: reducedMotion ? 0 : 1.2,
                        delay: reducedMotion
                          ? 0
                          : 0.5 + index * 0.1,
                      }}
                      style={{
                        background: `linear-gradient(90deg, ${metric.color}, transparent)`,
                        transformOrigin: "left",
                      }}
                      className="h-full w-full"
                    />

                  </div>

                </div>

              </SpotlightCard>

            </motion.div>

          );
        })}

      </div>

      {/* Scroll indicator */}
      <button
        type="button"
        onClick={() =>
          document
            .getElementById("dashboard-overview")
            ?.scrollIntoView({
              behavior: reducedMotion
                ? "instant"
                : "smooth",
            })
        }
        className="mx-auto flex items-center gap-3 py-5 text-xs text-slate-500 transition hover:text-cyan-300"
      >

        <span className="font-mono text-[10px] tracking-[0.2em]">

          EXPLORE WORKSPACE

        </span>

        <motion.span
          animate={
            reducedMotion
              ? {}
              : { y: [0, 5, 0] }
          }
          transition={{
            duration: 1.8,
            repeat: reducedMotion ? 0 : Infinity,
          }}
        >

          <ArrowDown size={17} />

        </motion.span>

      </button>

    </div>
  );
}