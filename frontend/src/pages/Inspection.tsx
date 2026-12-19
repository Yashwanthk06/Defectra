import { useState, useRef, useEffect } from "react";
import axios from "axios";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ScanLine,
  Cpu,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
  RotateCcw,
  Database,
  CheckCircle2,
  Info,
} from "lucide-react";

import api from "@/services/api";

import ProductSelector from "@/components/inspection/ProductSelector";
import ImageUploader from "@/components/inspection/ImageUploader";
import ScanningAnimation from "@/components/inspection/ScanningAnimation";
import ImageComparison from "@/components/inspection/ImageComparison";
import InspectionResult from "@/components/inspection/InspectionResult";

import ScrollReveal from "@/components/animations/ScrollReveal";

import type {
  ProductType,
  InspectionResponse,
  InspectionResult as Result,
} from "@/types/inspection";

import type {
  DashboardPage,
} from "@/components/layout/Sidebar";

interface Props {
  onNavigate: (page: DashboardPage) => void;
}

const productNames: Record<ProductType, string> = {
  bottle: "Bottle",
  metal_nut: "Metal Nut",
  tile: "Ceramic Tile",
};

export default function Inspection({
  onNavigate,
}: Props) {
  const [product, setProduct] =
    useState<ProductType | null>(null);

  const [file, setFile] =
    useState<File | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [result, setResult] =
    useState<Result | null>(null);

  const [requestTime, setRequestTime] =
    useState<number | null>(null);

  const resultRef =
    useRef<HTMLDivElement>(null);

  const scanRef =
    useRef<HTMLDivElement>(null);

  const requestRef =
    useRef<AbortController | null>(null);

  const reducedMotion = useReducedMotion();

  const canInspect =
    Boolean(product && file) && !loading;

  // Cancel the browser request when leaving this page.
  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

  // Scroll to the scanning section.
  useEffect(() => {
    if (loading) {
      scanRef.current?.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "start",
      });
    }
  }, [loading, reducedMotion]);

  // Scroll to the completed inspection.
  useEffect(() => {
    if (result && !loading) {
      const timer = window.setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: reducedMotion ? "instant" : "smooth",
          block: "start",
        });
      }, 300);

      return () => window.clearTimeout(timer);
    }
  }, [result, loading, reducedMotion]);

  function handleProductChange(
    selected: ProductType
  ) {
    if (loading) return;

    setProduct(selected);
    setResult(null);
    setRequestTime(null);
    setError("");
  }

  function handleFileChange(
    selectedFile: File | null
  ) {
    if (loading) return;

    setFile(selectedFile);
    setResult(null);
    setRequestTime(null);
    setError("");
  }

  async function handleInspection() {
    if (loading || requestRef.current) return;

    if (!product) {
      setError("Please select a product category.");
      return;
    }

    if (!file) {
      setError("Please upload a product image.");
      return;
    }

    const controller = new AbortController();

    requestRef.current = controller;

    setLoading(true);
    setError("");
    setResult(null);
    setRequestTime(null);

    const startTime = performance.now();

    try {
      const formData = new FormData();

      formData.append("product", product);
      formData.append("file", file);

      const response =
        await api.post<InspectionResponse>(
          "/inspections",
          formData,
          {
            signal: controller.signal,
            timeout: 60000,
          }
        );

      if (controller.signal.aborted) return;

      if (
        !response.data.success ||
        !response.data.inspection
      ) {
        throw new Error(
          response.data.message ||
            "Invalid inspection response."
        );
      }

      const inspection =
        response.data.inspection;

      if (
        !inspection.visualizations?.original_image ||
        !inspection.visualizations?.heatmap ||
        !inspection.visualizations?.overlay
      ) {
        throw new Error(
          "Inspection saved, but visualization data is missing. Check inspection history."
        );
      }

      setRequestTime(
        performance.now() - startTime
      );

      setResult(inspection);

    } catch (err) {
      if (controller.signal.aborted) return;

      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          setError(
            "Your session has expired. Please sign in again."
          );

        } else if (err.response?.status === 413) {
          setError(
            "The uploaded image exceeds the allowed file size."
          );

        } else if (err.code === "ECONNABORTED") {
          setError(
            "The inspection request timed out. Check inspection history before retrying."
          );

        } else {
          setError(
            err.response?.data?.message ||
              "Unable to complete the inspection. Check the backend and ML engine."
          );
        }

      } else {
        setError(
          err instanceof Error
            ? err.message
            : "An unexpected inspection error occurred."
        );
      }

    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
      }

      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  function resetInspection() {
    if (loading) return;

    setProduct(null);
    setFile(null);
    setResult(null);
    setRequestTime(null);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  return (
    <div className="space-y-9 pb-12">

      {/* Workstation hero */}
      <section className="relative isolate overflow-hidden rounded-[30px] border border-cyan-400/15 bg-[#0b1420] p-7 lg:p-10">

        <div className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full bg-cyan-400/[0.06] blur-[120px]" />

        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(#22d3ee12 1px, transparent 1px), linear-gradient(90deg, #22d3ee12 1px, transparent 1px)",
            backgroundSize: "35px 35px",
            maskImage:
              "linear-gradient(to left, black, transparent)",
          }}
        />

        <div className="relative grid items-center gap-8 xl:grid-cols-[1.4fr_0.6fr]">

          <div>

            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-2">

              <ScanLine
                size={14}
                className="text-cyan-300"
              />

              <span className="font-mono text-[10px] tracking-widest text-cyan-300">
                INDUSTRIAL VISION WORKSTATION
              </span>

            </div>

            <motion.h1
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 25 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mt-6 text-4xl font-semibold leading-tight tracking-tight lg:text-6xl"
            >

              Inspect beyond

              <span className="block text-cyan-300">
                human vision.
              </span>

            </motion.h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-400">

              Analyze industrial products using visual anomaly
              detection, localized heatmaps and adaptive
              human–AI decision support.

            </p>

            <div className="mt-7 flex flex-wrap gap-3">

              {[
                {
                  icon: Cpu,
                  label: "PatchCore-inspired",
                },
                {
                  icon: ShieldCheck,
                  label: "Human-AI decisions",
                },
                {
                  icon: Database,
                  label: "Inspection records",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.025] px-3 py-2 text-[11px] text-slate-400"
                  >
                    <Icon
                      size={14}
                      className="text-cyan-400"
                    />

                    {item.label}
                  </div>
                );
              })}

            </div>

          </div>

          {/* Animated optical scanner */}
          <div className="relative hidden h-52 items-center justify-center xl:flex">

            <motion.div
              animate={
                reducedMotion ? {} : { rotate: 360 }
              }
              transition={{
                duration: 30,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute h-52 w-52 rounded-full border border-dashed border-cyan-400/30"
            />

            <motion.div
              animate={
                reducedMotion ? {} : { rotate: -360 }
              }
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute h-40 w-40 rounded-full border border-cyan-400/20"
            >

              <span className="absolute left-1/2 top-0 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_15px_#22d3ee]" />

            </motion.div>

            <div className="absolute h-28 w-28 rounded-full border border-cyan-400/15" />

            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/5">

              <ScanLine
                size={48}
                strokeWidth={1.2}
                className="text-cyan-300"
              />

            </div>

          </div>

        </div>

      </section>

      {/* Product selection */}
      <ScrollReveal>

        <ProductSelector
          selected={product}
          onSelect={handleProductChange}
          disabled={loading}
        />

      </ScrollReveal>

      {/* Upload and configuration */}
      <div className="grid items-start gap-6 xl:grid-cols-[1.4fr_0.6fr]">

        <ScrollReveal direction="left">

          <ImageUploader
            file={file}
            onFileChange={handleFileChange}
            disabled={loading}
          />

        </ScrollReveal>

        <ScrollReveal direction="right">

          <section className="rounded-[28px] border border-white/[0.07] bg-[#0b1420] p-6">

            <div className="flex items-center gap-3">

              <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3">

                <Cpu
                  size={21}
                  className="text-cyan-300"
                />

              </div>

              <div>

                <p className="font-mono text-[10px] tracking-widest text-cyan-400">
                  STEP 03
                </p>

                <h2 className="mt-1 text-lg font-semibold">
                  Configuration
                </h2>

              </div>

            </div>

            <div className="mt-7 space-y-5">

              {[
                {
                  label: "Selected product",
                  value: product
                    ? productNames[product]
                    : "Not selected",
                },
                {
                  label: "Input image",
                  value: file
                    ? file.name
                    : "Not uploaded",
                },
                {
                  label: "Vision architecture",
                  value: "PatchCore-inspired",
                },
                {
                  label: "Feature extractor",
                  value: "ResNet18",
                },
                {
                  label: "Processing device",
                  value: "CPU",
                },
                {
                  label: "Decision strategy",
                  value: "Adaptive Human-AI",
                },
              ].map((item) => (

                <div
                  key={item.label}
                  className="border-b border-white/[0.06] pb-4"
                >

                  <p className="text-[11px] text-slate-500">
                    {item.label}
                  </p>

                  <p
                    title={item.value}
                    className="mt-2 truncate text-sm font-medium text-slate-200"
                  >
                    {item.value}
                  </p>

                </div>

              ))}

            </div>

            {/* Readiness checklist */}
            <div className="mt-6 space-y-3">

              {[
                {
                  ready: Boolean(product),
                  label: "Product category selected",
                },
                {
                  ready: Boolean(file),
                  label: "Inspection image selected",
                },
              ].map((item) => (

                <div
                  key={item.label}
                  className={`flex items-center gap-2 text-xs ${
                    item.ready
                      ? "text-emerald-400"
                      : "text-slate-600"
                  }`}
                >

                  <CheckCircle2 size={15} />

                  {item.label}

                </div>

              ))}

            </div>

            {/* Inspection action */}
            <motion.button
              type="button"
              disabled={!canInspect}
              onClick={handleInspection}
              whileHover={
                canInspect && !reducedMotion
                  ? { y: -3 }
                  : {}
              }
              whileTap={
                canInspect && !reducedMotion
                  ? { scale: 0.98 }
                  : {}
              }
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-cyan-300 px-5 py-4 text-sm font-semibold text-[#041019] transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-35"
            >

              {loading ? (

                <>

                  <LoaderCircle
                    size={19}
                    className="animate-spin motion-reduce:animate-none"
                  />

                  Analyzing image...

                </>

              ) : (

                <>

                  <ScanLine size={19} />

                  Start AI inspection

                  <ArrowRight size={17} />

                </>

              )}

            </motion.button>

            <p className="mt-4 text-center text-[10px] leading-relaxed text-slate-600">

              Inspection results are automatically
              recorded in your workspace.

            </p>

          </section>

        </ScrollReveal>

      </div>

      {/* Model usage notice */}
      <div className="flex items-start gap-3 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.025] p-4">

        <Info
          size={18}
          className="shrink-0 text-cyan-400"
        />

        <p className="text-xs leading-relaxed text-slate-400">

          Select the correct product category and use an image
          resembling the model's training conditions. Images
          captured under unfamiliar lighting, angles or backgrounds
          may produce unreliable results.

        </p>

      </div>

      {/* Error message */}
      <AnimatePresence>

        {error && (

          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-3 rounded-2xl border border-red-400/20 bg-red-400/[0.06] p-5"
          >

            <AlertCircle
              size={21}
              className="shrink-0 text-red-400"
            />

            <div>

              <h3 className="text-sm font-medium text-red-300">
                Inspection unsuccessful
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-red-300/70">
                {error}
              </p>

            </div>

          </motion.div>

        )}

      </AnimatePresence>

      {/* Actual request scanning animation */}
      {loading && file && (

        <div
          ref={scanRef}
          className="scroll-mt-[110px]"
        >

          <ScanningAnimation file={file} />

        </div>

      )}

      {/* Completed inspection */}
      {result && !loading && (

        <motion.div
          ref={resultRef}
          initial={
            reducedMotion
              ? false
              : { opacity: 0, y: 30 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.6,
          }}
          className="scroll-mt-[110px] space-y-6"
        >

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>

              <div className="flex items-center gap-2 text-emerald-400">

                <CheckCircle2 size={17} />

                <span className="font-mono text-[10px] tracking-widest">
                  INSPECTION COMPLETE
                </span>

              </div>

              <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                Inspection intelligence
              </h2>

              <p className="mt-2 text-xs text-slate-500">

                Record ID: {result._id}

              </p>

            </div>

            <button
              type="button"
              onClick={resetInspection}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-xs text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
            >

              <RotateCcw size={16} />

              New inspection

            </button>

          </div>

          {/* Actual response timing */}
          {requestTime !== null && (

            <div className="flex flex-wrap gap-5 rounded-xl border border-white/[0.07] bg-[#0b1420] p-4 text-xs text-slate-400">

              <span>

                Model inference:{" "}

                <strong className="text-cyan-300">
                  {result.inspection_time_ms.toFixed(1)} ms
                </strong>

              </span>

              <span>

                Total request time:{" "}

                <strong className="text-cyan-300">
                  {requestTime.toFixed(1)} ms
                </strong>

              </span>

            </div>

          )}

          {/* Visualization and decision results */}
          <div className="grid items-start gap-6 xl:grid-cols-[1.1fr_0.9fr]">

            <ImageComparison
              key={result._id}
              visualizations={result.visualizations}
            />

            <InspectionResult
              result={result}
              onReview={() => onNavigate("review")}
              onHistory={() => onNavigate("history")}
            />

          </div>

        </motion.div>

      )}

      <footer className="flex flex-wrap justify-between gap-3 border-t border-white/[0.06] pt-6 font-mono text-[10px] tracking-widest text-slate-600">

        <span>DEFECTRA / VISION WORKSTATION</span>

        <span>HUMAN-AI QUALITY INTELLIGENCE</span>

      </footer>

    </div>
  );
}