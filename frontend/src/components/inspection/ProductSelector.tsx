import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  CheckCircle2,
  ScanLine,
  ArrowUpRight,
  Layers3,
  Crosshair,
  Box,
} from "lucide-react";

import ProductModel from "./ProductModel";

import SpotlightCard from "@/components/animations/SpotlightCard";

import type { ProductType } from "@/types/inspection";

interface Props {
  selected: ProductType | null;
  onSelect: (product: ProductType) => void;
  disabled?: boolean;
}

const products = [
  {
    id: "bottle" as const,
    name: "Bottle",
    code: "PRD-001",
    category: "Packaging",
    description: "Industrial bottle quality inspection.",
    defects: [
      "Large breakage",
      "Small breakage",
      "Contamination",
    ],
    color: "#22d3ee",
  },
  {
    id: "metal_nut" as const,
    name: "Metal Nut",
    code: "PRD-002",
    category: "Mechanical",
    description: "Metal component surface inspection.",
    defects: [
      "Bending",
      "Discoloration",
      "Scratches",
      "Orientation",
    ],
    color: "#a78bfa",
  },
  {
    id: "tile" as const,
    name: "Ceramic Tile",
    code: "PRD-003",
    category: "Manufacturing",
    description: "Ceramic surface quality inspection.",
    defects: [
      "Cracks",
      "Glue strips",
      "Gray strokes",
      "Oil",
      "Rough surfaces",
    ],
    color: "#34d399",
  },
];

export default function ProductSelector({
  selected,
  onSelect,
  disabled = false,
}: Props) {
  const reducedMotion = useReducedMotion();

  const selectedProduct = products.find(
    (product) => product.id === selected
  );

  return (
    <section className="space-y-6">

      {/* Section heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-4">

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/5">

            <Box
              size={24}
              className="text-cyan-300"
            />

          </div>

          <div>

            <h2 className="text-xl font-semibold text-white">
              Select inspection target
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Explore supported product categories
            </p>

          </div>

        </div>

        <span className="rounded-full border border-cyan-400/15 bg-cyan-400/5 px-4 py-2 font-mono text-[10px] tracking-widest text-cyan-300">

          03 SUPPORTED MODELS

        </span>

      </div>

      {/* Product cards */}

      <div className="grid gap-5 xl:grid-cols-3">

        {products.map((product, index) => {
          const active = selected === product.id;

          return (
            <motion.div
              key={product.id}
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 35,
                      scale: 0.95,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.7,
                delay: reducedMotion ? 0 : index * 0.15,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={
                reducedMotion || disabled
                  ? {}
                  : { y: -5 }
              }
              className="relative min-w-0"
            >

              <SpotlightCard
                color={`${product.color}15`}
                radius={350}
                className={`h-full rounded-[28px] border bg-[#0b1420] transition-colors duration-300 ${
                  active
                    ? "border-cyan-400/60"
                    : "border-white/[0.08]"
                }`}
              >

                <div className="relative overflow-hidden">

                  {/* Product identification */}

                  <div className="flex items-center justify-between px-5 pt-5">

                    <span className="font-mono text-[10px] tracking-widest text-slate-500">

                      {product.code}

                    </span>

                    <AnimatePresence mode="wait">

                      {active ? (

                        <motion.span
                          key="selected"
                          initial={
                            reducedMotion
                              ? false
                              : { scale: 0.7, opacity: 0 }
                          }
                          animate={{
                            scale: 1,
                            opacity: 1,
                          }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1.5 text-[9px] text-cyan-300"
                        >

                          <CheckCircle2 size={12} />

                          SELECTED

                        </motion.span>

                      ) : (

                        <motion.span
                          key="available"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="rounded-full border border-white/10 px-3 py-1.5 text-[9px] text-slate-500"
                        >

                          AVAILABLE

                        </motion.span>

                      )}

                    </AnimatePresence>

                  </div>

                  {/* 3D visualization */}

                  <div className="relative mx-4 mt-4 overflow-hidden rounded-[20px] border border-white/[0.04] bg-[#060d16]">

                    {/* Grid backdrop */}

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-40"
                      style={{
                        backgroundImage:
                          "linear-gradient(#22d3ee10 1px, transparent 1px), linear-gradient(90deg, #22d3ee10 1px, transparent 1px)",
                        backgroundSize: "25px 25px",
                        maskImage:
                          "radial-gradient(ellipse, black, transparent 85%)",
                      }}
                    />

                    {/* Model illumination */}

                    <motion.div
                      aria-hidden="true"
                      animate={{
                        opacity: active ? 0.8 : 0.3,
                        scale: active ? 1.2 : 1,
                      }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.5,
                      }}
                      style={{
                        backgroundColor: product.color,
                      }}
                      className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[65px]"
                    />

                    <ProductModel
                      product={product.id}
                      selected={active}
                    />

                    {/* Selection scanning beam */}

                    {active && !reducedMotion && (

                      <motion.div
                        aria-hidden="true"
                        initial={{ top: "5%" }}
                        animate={{
                          top: ["5%", "90%", "5%"],
                        }}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="pointer-events-none absolute left-3 right-3 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_15px_#22d3ee]"
                      />

                    )}

                    <Crosshair
                      size={14}
                      className="pointer-events-none absolute left-3 top-3 text-slate-600"
                    />

                    <Crosshair
                      size={14}
                      className="pointer-events-none absolute bottom-3 right-3 text-slate-600"
                    />

                  </div>

                  {/* Product information */}

                  <div className="p-5">

                    <span
                      style={{ color: product.color }}
                      className="font-mono text-[10px] uppercase tracking-[0.2em]"
                    >

                      {product.category}

                    </span>

                    <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">

                      {product.name}

                    </h3>

                    <p className="mt-2 min-h-10 text-xs leading-relaxed text-slate-400">

                      {product.description}

                    </p>

                    <div className="mt-5 border-t border-white/[0.06] pt-4">

                      <p className="mb-3 text-[10px] uppercase tracking-widest text-slate-500">

                        Dataset defect categories

                      </p>

                      <div className="flex min-h-[65px] flex-wrap content-start gap-2">

                        {product.defects.map((defect) => (

                          <span
                            key={defect}
                            className="rounded-md border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-[10px] text-slate-400"
                          >

                            {defect}

                          </span>

                        ))}

                      </div>

                    </div>

                    {/* Product selection button */}

                    <motion.button
                      type="button"
                      disabled={disabled}
                      aria-pressed={active}
                      onClick={() => onSelect(product.id)}
                      whileTap={
                        reducedMotion || disabled
                          ? {}
                          : { scale: 0.97 }
                      }
                      className={`mt-5 flex w-full items-center justify-between rounded-xl border px-4 py-4 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        active
                          ? "border-cyan-300 bg-cyan-300 text-[#061019]"
                          : "border-white/10 bg-white/[0.025] text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
                      }`}
                    >

                      <span className="flex items-center gap-2">

                        {active ? (

                          <CheckCircle2 size={17} />

                        ) : (

                          <ScanLine size={17} />

                        )}

                        {active
                          ? "Product selected"
                          : "Select product"}

                      </span>

                      <ArrowUpRight size={16} />

                    </motion.button>

                  </div>

                  {/* Animated bottom border */}

                  {active && (

                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.6,
                      }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
                    />

                  )}

                </div>

              </SpotlightCard>

            </motion.div>
          );
        })}

      </div>

      {/* Selected model information */}

      <AnimatePresence mode="wait">

        {selectedProduct && (

          <motion.div
            key={selectedProduct.id}
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: 15 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.3,
            }}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.035] p-5"
          >

            <div className="flex items-center gap-4">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10">

                <Layers3
                  size={22}
                  className="text-cyan-300"
                />

              </div>

              <div>

                <p className="text-sm font-medium text-cyan-300">

                  {selectedProduct.name} selected

                </p>

                <p className="mt-1 text-xs text-slate-500">

                  Ready for image upload and anomaly detection.

                </p>

              </div>

            </div>

            <div
              role="status"
              className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-emerald-400"
            >

              <span className="relative flex h-2 w-2">

                <span className="absolute h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />

                <span className="relative h-2 w-2 rounded-full bg-emerald-400" />

              </span>

              TARGET CONFIGURED

            </div>

          </motion.div>

        )}

      </AnimatePresence>

    </section>
  );
}