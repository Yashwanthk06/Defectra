import { motion, useReducedMotion } from "motion/react";

import {
  Sparkles,
  ArrowUpRight,
  BrainCircuit,
  ChartNoAxesCombined,
  FileText,
  Activity,
} from "lucide-react";

import MagneticButton from "@/components/animations/MagneticButton";
import SpotlightCard from "@/components/animations/SpotlightCard";

interface Props {
  onOpen: () => void;
}

export default function CopilotBanner({
  onOpen,
}: Props) {
  const reducedMotion = useReducedMotion();

  const features = [
    {
      icon: ChartNoAxesCombined,
      title: "Quality trends",
    },
    {
      icon: Activity,
      title: "Inspection insights",
    },
    {
      icon: FileText,
      title: "Quality reports",
    },
  ];

  return (
    <SpotlightCard
      color="rgba(168,85,247,0.13)"
      radius={600}
      className="rounded-[32px] border border-violet-400/15 bg-[#100d1c]"
    >

      <div className="relative isolate overflow-hidden p-8 lg:p-12">

        {/* Background grid */}

        <motion.div
          aria-hidden="true"
          animate={
            reducedMotion
              ? {}
              : {
                  backgroundPosition: [
                    "0px 0px",
                    "40px 40px",
                  ],
                }
          }
          transition={{
            duration: 10,
            repeat: reducedMotion ? 0 : Infinity,
            ease: "linear",
          }}
          style={{
            backgroundImage:
              "linear-gradient(#a855f710 1px, transparent 1px), linear-gradient(90deg, #a855f710 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage:
              "radial-gradient(ellipse at right, black, transparent 80%)",
          }}
          className="pointer-events-none absolute inset-0"
        />

        <div className="relative grid items-center gap-12 xl:grid-cols-[1.2fr_0.8fr]">

          <div>

            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/5 px-4 py-2 text-[10px] tracking-widest text-violet-300">

              <Sparkles size={14} />

              NEXT GENERATION INTELLIGENCE

            </div>

            <h2 className="mt-7 text-4xl font-semibold tracking-tight lg:text-6xl">

              Meet your

              <span className="mt-2 block bg-gradient-to-r from-violet-300 via-purple-400 to-cyan-300 bg-clip-text text-transparent">

                quality copilot.

              </span>

            </h2>

            <p className="mt-6 max-w-lg text-sm leading-relaxed text-slate-400">

              A planned intelligent assistant for exploring
              inspection records, understanding quality trends
              and generating operational insights.

            </p>

            <div className="mt-7 flex flex-wrap gap-3">

              {features.map((feature, index) => {

                const Icon = feature.icon;

                return (

                  <motion.div
                    key={feature.title}
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: 15 }
                    }
                    whileInView={{
                      opacity: 1,
                      y: 0,
                    }}
                    viewport={{ once: true }}
                    transition={{
                      delay: reducedMotion ? 0 : index * 0.15,
                    }}
                    className="flex items-center gap-2 rounded-xl border border-violet-400/10 bg-violet-400/5 px-4 py-3 text-xs text-violet-200"
                  >

                    <Icon size={16} />

                    {feature.title}

                  </motion.div>

                );
              })}

            </div>

            <MagneticButton
              onClick={onOpen}
              className="mt-8 rounded-xl bg-violet-400 px-6 py-4 text-sm font-semibold text-[#100d1c]"
            >

              <Sparkles size={18} />

              Explore Copilot

              <ArrowUpRight size={17} />

            </MagneticButton>

            <p className="mt-4 text-[11px] text-slate-500">

              Assistant module currently under development.

            </p>

          </div>

          {/* Animated intelligence core */}

          <div className="relative mx-auto hidden h-[280px] w-[280px] items-center justify-center xl:flex">

            {[0, 1, 2].map((ring) => (

              <motion.div
                key={ring}
                animate={
                  reducedMotion
                    ? {}
                    : {
                        rotate: ring % 2 === 0 ? 360 : -360,
                      }
                }
                transition={{
                  duration: 15 + ring * 8,
                  repeat: reducedMotion ? 0 : Infinity,
                  ease: "linear",
                }}
                style={{
                  inset: ring * 23,
                }}
                className="absolute rounded-full border border-violet-400/20 border-t-violet-300/70"
              >

                <div className="absolute left-1/2 top-0 h-2 w-2 rounded-full bg-violet-300 shadow-[0_0_15px_#c084fc]" />

              </motion.div>

            ))}

            <motion.div
              animate={
                reducedMotion
                  ? {}
                  : {
                      y: [0, -8, 0],
                      scale: [1, 1.05, 1],
                    }
              }
              transition={{
                duration: 5,
                repeat: reducedMotion ? 0 : Infinity,
                ease: "easeInOut",
              }}
              className="relative flex h-28 w-28 items-center justify-center rounded-[32px] border border-violet-400/30 bg-violet-400/10 shadow-[0_0_70px_#a855f730]"
            >

              <BrainCircuit
                size={55}
                strokeWidth={1.2}
                className="text-violet-300"
              />

            </motion.div>

          </div>

        </div>

      </div>

    </SpotlightCard>
  );
}