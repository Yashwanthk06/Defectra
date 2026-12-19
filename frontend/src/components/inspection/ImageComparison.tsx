import { useState } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  Layers3,
  ChevronsLeftRight,
  ScanLine,
  Flame,
  ImageIcon,
} from "lucide-react";

import type {
  InspectionVisualizations,
} from "@/types/inspection";

interface Props {
  visualizations: InspectionVisualizations;
}

type ComparisonMode = "overlay" | "heatmap";

export default function ImageComparison({
  visualizations,
}: Props) {
  const [position, setPosition] = useState(50);

  const [mode, setMode] =
    useState<ComparisonMode>("overlay");

  const reducedMotion = useReducedMotion();

  const comparisonImage =
    mode === "overlay"
      ? visualizations.overlay
      : visualizations.heatmap;

  return (
    <section className="overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#0b1420] p-6 lg:p-8">

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>

          <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-400">
            VISUAL ANOMALY LOCALIZATION
          </p>

          <h2 className="mt-3 text-2xl font-semibold">
            Explore the inspection
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            Drag the divider to compare image regions.
          </p>

        </div>

        <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/5 p-3">

          <Layers3
            size={22}
            className="text-cyan-300"
          />

        </div>

      </div>

      {/* Comparison mode controls */}
      <div
        role="group"
        aria-label="Comparison mode"
        className="mt-6 inline-flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#08111b] p-1"
      >

        {[
          {
            id: "overlay" as const,
            label: "Anomaly overlay",
            icon: Layers3,
          },
          {
            id: "heatmap" as const,
            label: "Heatmap",
            icon: Flame,
          },
        ].map((item) => {

          const Icon = item.icon;
          const active = mode === item.id;

          return (

            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(item.id)}
              className={`relative flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs transition ${
                active
                  ? "text-cyan-300"
                  : "text-slate-500 hover:text-white"
              }`}
            >

              {active && (

                <motion.div
                  layoutId="comparison-mode"
                  transition={{
                    duration: reducedMotion ? 0 : 0.2,
                  }}
                  className="absolute inset-0 rounded-lg border border-cyan-400/20 bg-cyan-400/10"
                />

              )}

              <Icon size={15} className="relative" />

              <span className="relative">
                {item.label}
              </span>

            </button>

          );
        })}

      </div>

      {/* Interactive comparison viewport */}
      <div className="relative mx-auto mt-7 aspect-square w-full max-w-[520px] select-none overflow-hidden rounded-2xl border border-white/10 bg-black">

        {/* Bottom image */}
        <img
          src={comparisonImage}
          alt={
            mode === "overlay"
              ? "Anomaly overlay"
              : "Anomaly heatmap"
          }
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />

        {/* Original image clipped at slider position */}
        <img
          src={visualizations.original_image}
          alt="Original processed product image"
          draggable={false}
          style={{
            clipPath: `inset(0 ${100 - position}% 0 0)`,
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />

        {/* Comparison labels */}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-lg bg-black/75 px-3 py-2 text-[10px] text-white">

          <ImageIcon size={13} />

          ORIGINAL

        </div>

        <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 rounded-lg bg-black/75 px-3 py-2 text-[10px] text-white">

          <ScanLine size={13} />

          {mode === "overlay"
            ? "OVERLAY"
            : "HEATMAP"}

        </div>

        {/* Slider divider */}
        <div
          style={{ left: `${position}%` }}
          className="pointer-events-none absolute bottom-0 top-0 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_12px_#000000]"
        >

          <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0b1420] text-cyan-300 shadow-xl">

            <ChevronsLeftRight size={23} />

          </div>

        </div>

        {/* Native accessible slider */}
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          aria-label="Original and anomaly image comparison"
          aria-valuetext={`${position}% original image`}
          onChange={(event) =>
            setPosition(Number(event.target.value))
          }
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        />

      </div>

      {/* Visible keyboard-accessible slider */}
      <div className="mx-auto mt-5 max-w-[520px]">

        <div className="mb-3 flex justify-between text-[11px] text-slate-500">

          <span>Original image</span>

          <span>{position}%</span>

          <span>Anomaly visualization</span>

        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={position}
          aria-label="Adjust image comparison"
          onChange={(event) =>
            setPosition(Number(event.target.value))
          }
          className="w-full cursor-ew-resize accent-cyan-400"
        />

      </div>

      {/* Heatmap legend */}
      <div className="mt-7 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5">

        <p className="text-xs font-medium text-slate-300">
          Relative anomaly intensity
        </p>

        <div
          className="mt-4 h-2.5 rounded-full"
          style={{
            background:
              "linear-gradient(to right, #000080, #0000ff, #00ffff, #ffff00, #ff0000, #800000)",
          }}
        />

        <div className="mt-2 flex justify-between text-[10px] text-slate-500">

          <span>Lower anomaly response</span>

          <span>Higher anomaly response</span>

        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-slate-500">

          The heatmap represents relative anomaly scores
          within this image. Red regions indicate stronger
          model responses, not necessarily confirmed defects.

        </p>

      </div>

    </section>
  );
}