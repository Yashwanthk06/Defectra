import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  BottleWine,
  Hexagon,
  Grid2X2,
  ArrowUpRight,
} from "lucide-react";

import ScrollReveal from "@/components/animations/ScrollReveal";
import AnimatedCounter from "@/components/animations/AnimatedCounter";

import type { ProductStatistics } from "@/types/dashboard";

interface Props {
  statistics: ProductStatistics[];
  onInspect: () => void;
}

const products = [
  {
    id: "bottle",
    name: "Bottle",
    code: "PRD-001",
    description: "Surface integrity and contamination",
    icon: BottleWine,
    color: "#22d3ee",
  },
  {
    id: "metal_nut",
    name: "Metal Nut",
    code: "PRD-002",
    description: "Structural and surface anomalies",
    icon: Hexagon,
    color: "#a78bfa",
  },
  {
    id: "tile",
    name: "Ceramic Tile",
    code: "PRD-003",
    description: "Texture and surface irregularities",
    icon: Grid2X2,
    color: "#fbbf24",
  },
];

export default function ProductMonitoring({
  statistics,
  onInspect,
}: Props) {
  const reducedMotion = useReducedMotion();

  return (
    <section>

      <ScrollReveal>

        <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-400">
          03 / PRODUCT MONITORING
        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight">
          Inspection capabilities
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Dedicated anomaly detection models for each product category.
        </p>

      </ScrollReveal>

      <ScrollReveal
        stagger={0.18}
        distance={65}
        className="mt-7 grid gap-5 xl:grid-cols-3"
      >

        {products.map((product) => {

          const Icon = product.icon;

          const stats = statistics.find(
            (item) => item._id === product.id
          );

          const total = stats?.total ?? 0;
          const defective = stats?.defective ?? 0;
          const normal = stats?.normal ?? 0;

          const defectRate =
            total > 0 ? (defective / total) * 100 : 0;

          return (

            <motion.article
              key={product.id}
              whileHover={
                reducedMotion ? {} : { y: -6 }
              }
              className="group relative overflow-hidden rounded-[26px] border border-white/[0.07] bg-[#0b1420] transition-colors hover:border-white/20"
            >

              {/* Product visualization */}
              <div className="relative flex h-[210px] items-center justify-center overflow-hidden border-b border-white/[0.06] bg-[#08111b]">

                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      "linear-gradient(#ffffff0a 1px, transparent 1px), linear-gradient(90deg, #ffffff0a 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />

                <div
                  className="absolute h-40 w-40 rounded-full opacity-10 blur-[60px]"
                  style={{
                    background: product.color,
                  }}
                />

                <div className="absolute left-5 top-5 font-mono text-[10px] tracking-widest text-slate-500">
                  {product.code}
                </div>

                <div className="absolute right-5 top-5 rounded-full border border-white/10 px-3 py-1 text-[9px] tracking-wider text-slate-400">
                  SUPPORTED
                </div>

                <motion.div
                  whileHover={
                    reducedMotion
                      ? {}
                      : { rotate: 8, scale: 1.12 }
                  }
                  transition={{
                    type: "spring",
                    stiffness: 180,
                    damping: 15,
                  }}
                  className="relative flex h-32 w-32 items-center justify-center rounded-full border border-dashed border-white/15"
                >

                  <div className="absolute inset-3 rounded-full border border-white/[0.07]" />

                  <Icon
                    size={74}
                    strokeWidth={1.1}
                    style={{ color: product.color }}
                  />

                </motion.div>

                <div
                  className="absolute bottom-5 h-px w-24 opacity-50"
                  style={{
                    background: product.color,
                  }}
                />

              </div>

              <div className="p-6">

                <h3 className="text-xl font-semibold">
                  {product.name}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {product.description}
                </p>

                <div className="mt-6 grid grid-cols-3 gap-3">

                  {[
                    {
                      label: "Inspected",
                      value: total,
                      color: "text-white",
                    },
                    {
                      label: "Normal",
                      value: normal,
                      color: "text-emerald-400",
                    },
                    {
                      label: "Defective",
                      value: defective,
                      color: "text-red-400",
                    },
                  ].map((metric) => (

                    <div key={metric.label}>

                      <p className={`text-2xl font-semibold ${metric.color}`}>
                        <AnimatedCounter value={metric.value} />
                      </p>

                      <p className="mt-1 text-[10px] text-slate-500">
                        {metric.label}
                      </p>

                    </div>

                  ))}

                </div>

                <div className="mt-6">

                  <div className="mb-2 flex justify-between text-[10px] text-slate-500">

                    <span>AI defect rate</span>

                    <span>{defectRate.toFixed(1)}%</span>

                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">

                    <motion.div
                      initial={{
                        width: reducedMotion
                          ? `${defectRate}%`
                          : 0,
                      }}
                      whileInView={{
                        width: `${defectRate}%`,
                      }}
                      viewport={{ once: true }}
                      transition={{
                        duration: reducedMotion ? 0 : 1.3,
                      }}
                      className="h-full rounded-full bg-red-400"
                    />

                  </div>

                </div>

                <button
                  type="button"
                  onClick={onInspect}
                  className="mt-6 flex w-full items-center justify-between border-t border-white/[0.07] pt-4 text-xs font-medium text-slate-400 transition hover:text-white"
                >

                  Start inspection

                  <ArrowUpRight
                    size={17}
                    style={{ color: product.color }}
                  />

                </button>

              </div>

            </motion.article>

          );
        })}

      </ScrollReveal>

    </section>
  );
}