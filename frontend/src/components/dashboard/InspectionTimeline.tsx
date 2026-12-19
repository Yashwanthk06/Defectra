import { motion, useReducedMotion } from "motion/react";

import {
  History,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  ScanLine,
  Clock,
} from "lucide-react";

import SpotlightCard from "@/components/animations/SpotlightCard";
import MagneticButton from "@/components/animations/MagneticButton";

import type { InspectionRecord } from "@/types/dashboard";

interface Props {
  inspections: InspectionRecord[];
  onViewHistory: () => void;
}

export default function InspectionTimeline({
  inspections,
  onViewHistory,
}: Props) {
  const reducedMotion = useReducedMotion();

  const configurations = {
    AUTO_PASS: {
      label: "Auto passed",
      color: "#34d399",
      icon: CheckCircle2,
    },
    HUMAN_REVIEW: {
      label: "Human review",
      color: "#fbbf24",
      icon: ScanLine,
    },
    DEFECT_FLAGGED: {
      label: "Defect flagged",
      color: "#f87171",
      icon: AlertTriangle,
    },
  };

  return (
    <SpotlightCard
      radius={450}
      className="rounded-[28px] border border-white/[0.08] bg-[#0b1420]"
    >
      <div className="p-6 lg:p-8">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/5">

              <History
                size={23}
                className="text-cyan-300"
              />

            </div>

            <div>

              <h3 className="text-lg font-semibold">
                Inspection activity
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Latest recorded inspections
              </p>

            </div>

          </div>

          <MagneticButton
            onClick={onViewHistory}
            className="rounded-xl border border-white/10 px-4 py-3 text-xs text-cyan-300"
          >
            View history
            <ArrowUpRight size={15} />
          </MagneticButton>

        </div>

        <div className="relative mt-9">

          {inspections.length === 0 ? (

            <div className="flex min-h-52 flex-col items-center justify-center text-center">

              <ScanLine
                size={38}
                className="text-slate-600"
              />

              <p className="mt-4 text-sm text-slate-400">
                No inspections recorded yet
              </p>

            </div>

          ) : (

            <>

              <motion.div
                initial={{
                  scaleY: reducedMotion ? 1 : 0,
                }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: reducedMotion ? 0 : 1.2 }}
                style={{ transformOrigin: "top" }}
                className="absolute bottom-6 left-[19px] top-6 w-px bg-gradient-to-b from-cyan-400/50 to-transparent"
              />

              <div className="space-y-4">

                {inspections.map((inspection, index) => {

                  const config =
                    configurations[inspection.decision];

                  const Icon = config.icon;

                  return (

                    <motion.div
                      key={inspection._id}
                      initial={
                        reducedMotion
                          ? false
                          : { opacity: 0, x: -25 }
                      }
                      whileInView={{
                        opacity: 1,
                        x: 0,
                      }}
                      viewport={{ once: true }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.5,
                        delay: reducedMotion ? 0 : index * 0.12,
                      }}
                      className="relative flex items-center gap-4"
                    >

                      <div
                        style={{
                          color: config.color,
                          borderColor: `${config.color}40`,
                        }}
                        className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-[#0b1420]"
                      >

                        <Icon size={18} />

                      </div>

                      <motion.div
                        whileHover={
                          reducedMotion ? {} : { x: 5 }
                        }
                        className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4"
                      >

                        <div>

                          <p className="text-sm font-medium capitalize text-white">

                            {inspection.product.replace(/_/g, " ")}

                          </p>

                          <p className="mt-2 flex items-center gap-2 text-[10px] text-slate-500">

                            <Clock size={11} />

                            {new Date(
                              inspection.createdAt
                            ).toLocaleString("en-IN")}

                          </p>

                        </div>

                        <span
                          style={{
                            color: config.color,
                            background: `${config.color}10`,
                            borderColor: `${config.color}25`,
                          }}
                          className="rounded-lg border px-3 py-2 text-[10px]"
                        >

                          {config.label}

                        </span>

                      </motion.div>

                    </motion.div>

                  );
                })}

              </div>

            </>

          )}

        </div>

      </div>

    </SpotlightCard>
  );
}