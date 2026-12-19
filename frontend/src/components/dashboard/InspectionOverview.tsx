import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";

import { Activity, ArrowUpRight } from "lucide-react";

import AnimatedCounter from "@/components/animations/AnimatedCounter";

import type { DashboardSummary } from "@/types/dashboard";

interface Props {
  summary: DashboardSummary;
}

export default function InspectionOverview({
  summary,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const inView = useInView(ref, {
    once: true,
    amount: 0.3,
  });

  const reducedMotion = useReducedMotion();

  const data = [
    {
      name: "Normal",
      value: summary.aiNormal,
      color: "#22c55e",
    },
    {
      name: "Defective",
      value: summary.aiDefective,
      color: "#f87171",
    },
  ];

  const hasData = summary.totalInspections > 0;

  const chartData = hasData
    ? data
    : [{ name: "No inspections", value: 1, color: "#243344" }];

  return (
    <section
      ref={ref}
      className="relative h-full overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#0b1420] p-7"
    >
      <div className="flex items-start justify-between">

        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-400">
            01 / INSPECTION INTELLIGENCE
          </p>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight">
            Quality distribution
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            AI classification across your inspections
          </p>
        </div>

        <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/5 p-3">
          <Activity size={21} className="text-cyan-300" />
        </div>

      </div>

      <div className="grid items-center gap-5 2xl:grid-cols-2">

        {/* Interactive donut chart */}
        <div className="relative h-[280px]">

          {inView && (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>

                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={82}
                  outerRadius={112}
                  paddingAngle={hasData ? 5 : 0}
                  cornerRadius={8}
                  stroke="none"
                  startAngle={90}
                  endAngle={-270}
                  isAnimationActive={!reducedMotion}
                  animationDuration={1500}
                >
                  {chartData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                {hasData && (
                  <Tooltip
                    contentStyle={{
                      background: "#101d2b",
                      border: "1px solid #26394b",
                      borderRadius: "12px",
                      color: "#ffffff",
                    }}
                    itemStyle={{ color: "#ffffff" }}
                  />
                )}

              </PieChart>
            </ResponsiveContainer>
          )}

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

            <span className="text-4xl font-semibold">
              <AnimatedCounter
                value={summary.totalInspections}
              />
            </span>

            <span className="mt-2 font-mono text-[10px] tracking-widest text-slate-500">
              INSPECTIONS
            </span>

          </div>

        </div>

        {/* Classification breakdown */}
        <div className="space-y-4">

          {data.map((item) => (

            <div
              key={item.name}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4"
            >

              <div className="flex items-center gap-2">

                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: item.color }}
                />

                <span className="text-xs text-slate-400">
                  {item.name}
                </span>

              </div>

              <div className="mt-3 flex items-end justify-between">

                <span className="text-3xl font-semibold">
                  <AnimatedCounter value={item.value} />
                </span>

                <span
                  className="text-sm"
                  style={{ color: item.color }}
                >
                  {hasData
                    ? (
                        (item.value / summary.totalInspections) *
                        100
                      ).toFixed(1)
                    : "0.0"}
                  %
                </span>

              </div>

            </div>

          ))}

        </div>

      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-white/[0.06] pt-4 text-xs text-slate-500">

        <ArrowUpRight size={15} />

        Classification results from recorded inspections

      </div>

    </section>
  );
}