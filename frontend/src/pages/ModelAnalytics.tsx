import { useEffect, useState } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  Activity,
  BrainCircuit,
  Target,
  ShieldCheck,
  Crosshair,
  Cpu,
  Layers3,
  AlertTriangle,
  ClipboardCheck,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import AnimatedCounter from "@/components/animations/AnimatedCounter";
import ScrollReveal from "@/components/animations/ScrollReveal";

interface Metrics {
  product: string;
  test_images: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  auroc?: number | null;
  pixel_auroc?: number | null;
  TP: number;
  TN: number;
  FP: number;
  FN: number;
  average_time_ms: number;
}

interface AdaptiveMetrics {
  product: string;
  total_inspections: number;
  auto_pass: number;
  human_review: number;
  defect_flagged: number;
  review_rate_percent: number;
  potential_workload_reduction_percent: number;
  baseline_missed_defects: number;
  recovered_missed_defects: number;
  escaped_defects: number;
  incorrect_flags: number;
  defect_capture_percent: number;
}

interface AnalyticsData {
  patchcore: Metrics[];
  ssim: Metrics[];
  ssimOverall: Metrics;
  adaptive: AdaptiveMetrics[];
}

const productNames: Record<string, string> = {
  bottle: "Bottle",
  metal_nut: "Metal Nut",
  tile: "Ceramic Tile",
};

const tooltipStyle = {
  backgroundColor: "#0b1420",
  border: "1px solid #243447",
  borderRadius: "12px",
  color: "#ffffff",
};

const panelClass =
  "rounded-[26px] border border-white/[0.08] bg-[#0b1420] p-6";

export default function ModelAnalytics() {
  const reducedMotion = useReducedMotion();

  const [data, setData] =
    useState<AnalyticsData | null>(null);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAnalytics() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}analytics/metrics.json`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Analytics file unavailable.");
        }

        const result: AnalyticsData =
          await response.json();

        if (
          !result.patchcore?.some(
            (item) => item.product === "OVERALL"
          ) ||
          !result.adaptive?.some(
            (item) => item.product === "OVERALL"
          ) ||
          !result.ssimOverall
        ) {
          throw new Error("Invalid analytics data.");
        }

        setData(result);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load analytics."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => controller.abort();
  }, [refresh]);

  if (loading) {
    return (
      <div className="flex min-h-[500px] flex-col items-center justify-center gap-4">
        <LoaderCircle
          size={36}
          className="animate-spin text-cyan-300 motion-reduce:animate-none"
        />
        <p className="text-sm text-slate-400">
          Loading model evaluation data...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`${panelClass} text-center`}>
        <AlertTriangle
          className="mx-auto text-amber-400"
          size={36}
        />

        <p className="mt-4 text-white">
          {error || "Analytics unavailable"}
        </p>

        <button
          onClick={() => setRefresh((value) => value + 1)}
          className="mt-5 rounded-xl bg-cyan-400/10 px-5 py-3 text-sm text-cyan-300"
        >
          Retry
        </button>
      </div>
    );
  }

  const overall = data.patchcore.find(
    (item) => item.product === "OVERALL"
  )!;

  const adaptive = data.adaptive.find(
    (item) => item.product === "OVERALL"
  )!;

  const baseline = data.ssimOverall;

  const products = data.patchcore.filter(
    (item) => item.product !== "OVERALL"
  );

  const metrics = [
    {
      label: "Accuracy",
      value: overall.accuracy * 100,
      icon: Target,
      color: "#22d3ee",
    },
    {
      label: "Precision",
      value: overall.precision * 100,
      icon: ShieldCheck,
      color: "#22c55e",
    },
    {
      label: "Recall",
      value: overall.recall * 100,
      icon: Crosshair,
      color: "#a78bfa",
    },
    {
      label: "F1 Score",
      value: overall.f1_score * 100,
      icon: Activity,
      color: "#f59e0b",
    },
    {
      label: "AUROC",
      value: (overall.auroc ?? 0) * 100,
      icon: BrainCircuit,
      color: "#38bdf8",
    },
  ];

  const comparisonData = [
    {
      metric: "Accuracy",
      SSIM: baseline.accuracy * 100,
      PatchCore: overall.accuracy * 100,
    },
    {
      metric: "Precision",
      SSIM: baseline.precision * 100,
      PatchCore: overall.precision * 100,
    },
    {
      metric: "Recall",
      SSIM: baseline.recall * 100,
      PatchCore: overall.recall * 100,
    },
    {
      metric: "F1 Score",
      SSIM: baseline.f1_score * 100,
      PatchCore: overall.f1_score * 100,
    },
  ];

  const productData = products.map((item) => ({
    product: productNames[item.product] || item.product,
    Accuracy: item.accuracy * 100,
    Recall: item.recall * 100,
    "Pixel AUROC": (item.pixel_auroc ?? 0) * 100,
  }));

  const decisionData = [
    {
      name: "Auto Pass",
      value: adaptive.auto_pass,
      color: "#22c55e",
    },
    {
      name: "Human Review",
      value: adaptive.human_review,
      color: "#f59e0b",
    },
    {
      name: "Defect Flagged",
      value: adaptive.defect_flagged,
      color: "#ef4444",
    },
  ];

  const missedReduction =
    baseline.FN > 0
      ? ((baseline.FN - overall.FN) / baseline.FN) * 100
      : 0;

  return (
    <div className="space-y-8 pb-12">

      {/* Hero */}

      <section className="relative overflow-hidden rounded-[30px] border border-cyan-400/15 bg-[#091522] p-8 lg:p-12">

        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-[100px]" />

        <div className="relative flex flex-wrap items-start justify-between gap-5">

          <div>

            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 font-mono text-[10px] tracking-widest text-cyan-300">
              <BrainCircuit size={15} />
              MODEL INTELLIGENCE
            </span>

            <motion.h1
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.7,
              }}
              className="mt-6 text-4xl font-semibold tracking-tight lg:text-6xl"
            >
              Intelligence.
              <br />
              <span className="text-cyan-300">
                Measured.
              </span>
            </motion.h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-400">
              Evaluate Defectra's anomaly detection
              performance against labelled industrial
              test images and compare the baseline
              with the PatchCore-inspired engine.
            </p>

          </div>

          <button
            onClick={() => setRefresh((value) => value + 1)}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs text-slate-300 hover:bg-white/5"
          >
            <RefreshCw size={15} />
            Reload metrics
          </button>

        </div>

        <div className="relative mt-8 flex flex-wrap gap-3">

          {[
            `${overall.test_images} test images`,
            `${products.length} product categories`,
            "ResNet18 feature extractor",
            "CPU evaluation",
          ].map((label) => (
            <span
              key={label}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs text-slate-400"
            >
              {label}
            </span>
          ))}

        </div>

      </section>

      {/* Performance metrics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

        {metrics.map((metric, index) => {
          const Icon = metric.icon;

          return (
            <motion.div
              key={metric.label}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: reducedMotion ? 0 : index * 0.08,
              }}
              className={panelClass}
            >

              <Icon
                size={23}
                style={{ color: metric.color }}
              />

              <p className="mt-5 text-xs text-slate-400">
                {metric.label}
              </p>

              <div
                className="mt-2 text-3xl font-semibold tabular-nums"
                style={{ color: metric.color }}
              >
                <AnimatedCounter
                  value={metric.value}
                  decimals={2}
                  suffix="%"
                />
              </div>

              <p className="mt-3 text-[10px] text-slate-600">
                PatchCore-inspired
              </p>

            </motion.div>
          );
        })}

      </div>

      {/* Model comparison */}

      <ScrollReveal>

        <section className={panelClass}>

          <h2 className="text-xl font-semibold">
            Model Performance Comparison
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            SSIM baseline versus PatchCore-inspired
            anomaly detection
          </p>

          <div className="mt-8 h-[340px]">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={comparisonData}>

                <CartesianGrid
                  stroke="#ffffff0b"
                  vertical={false}
                />

                <XAxis
                  dataKey="metric"
                  stroke="#64748b"
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  domain={[0, 100]}
                  stroke="#64748b"
                  unit="%"
                  tick={{ fontSize: 11 }}
                />

                <Tooltip contentStyle={tooltipStyle} />

                <Legend />

                <Bar
                  dataKey="SSIM"
                  fill="#64748b"
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={!reducedMotion}
                />

                <Bar
                  dataKey="PatchCore"
                  fill="#22d3ee"
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={!reducedMotion}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

          <div className="mt-6 rounded-xl border border-green-400/15 bg-green-400/5 p-5">

            <p className="text-sm text-green-400">
              {missedReduction.toFixed(2)}% reduction
              in missed defects compared with SSIM.
            </p>

            <p className="mt-2 text-xs text-slate-400">
              False negatives decreased from
              {" "}{baseline.FN} to {overall.FN}
              {" "}on the same test dataset.
            </p>

          </div>

        </section>

      </ScrollReveal>

      {/* Confusion matrix */}

      <ScrollReveal>

        <section className={panelClass}>

          <h2 className="text-xl font-semibold">
            Confusion Matrix
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            PatchCore-inspired binary classification.
            Defective is the positive class.
          </p>

          <div className="mx-auto mt-8 grid max-w-2xl grid-cols-[90px_1fr_1fr] gap-3">

            <div />

            <div className="text-center text-xs text-slate-400">
              Predicted Normal
            </div>

            <div className="text-center text-xs text-slate-400">
              Predicted Defective
            </div>

            <div className="flex items-center text-xs text-slate-400">
              Actual Normal
            </div>

            <div className="rounded-2xl border border-green-400/20 bg-green-400/10 p-6 text-center">

              <p className="text-3xl font-bold text-green-400">
                {overall.TN}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                True Negative
              </p>

            </div>

            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-6 text-center">

              <p className="text-3xl font-bold text-amber-400">
                {overall.FP}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                False Positive
              </p>

            </div>

            <div className="flex items-center text-xs text-slate-400">
              Actual Defective
            </div>

            <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-6 text-center">

              <p className="text-3xl font-bold text-red-400">
                {overall.FN}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                False Negative
              </p>

            </div>

            <div className="rounded-2xl border border-green-400/20 bg-green-400/10 p-6 text-center">

              <p className="text-3xl font-bold text-green-400">
                {overall.TP}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                True Positive
              </p>

            </div>

          </div>

        </section>

      </ScrollReveal>

      {/* Product performance */}

      <ScrollReveal>

        <section className={panelClass}>

          <div className="flex items-center gap-3">

            <Layers3
              className="text-cyan-300"
              size={24}
            />

            <h2 className="text-xl font-semibold">
              Product-wise Intelligence
            </h2>

          </div>

          <div className="mt-8 h-[320px]">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={productData}>

                <CartesianGrid
                  stroke="#ffffff0b"
                  vertical={false}
                />

                <XAxis
                  dataKey="product"
                  stroke="#64748b"
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  stroke="#64748b"
                />

                <Tooltip contentStyle={tooltipStyle} />

                <Legend />

                <Bar
                  dataKey="Accuracy"
                  fill="#22d3ee"
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={!reducedMotion}
                />

                <Bar
                  dataKey="Recall"
                  fill="#22c55e"
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={!reducedMotion}
                />

                <Bar
                  dataKey="Pixel AUROC"
                  fill="#a78bfa"
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={!reducedMotion}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">

            {products.map((product) => (

              <div
                key={product.product}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"
              >

                <h3 className="font-medium">
                  {productNames[product.product]}
                </h3>

                <p className="mt-3 text-3xl font-semibold text-cyan-300">
                  {(product.accuracy * 100).toFixed(2)}%
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Accuracy · {product.test_images} images
                </p>

                <p className="mt-4 text-xs text-slate-400">
                  F1 Score:
                  {" "}
                  {(product.f1_score * 100).toFixed(2)}%
                </p>

              </div>

            ))}

          </div>

        </section>

      </ScrollReveal>

      {/* Adaptive inspection */}

      <ScrollReveal>

        <section className={panelClass}>

          <div className="flex items-center gap-3">

            <ClipboardCheck
              className="text-amber-400"
              size={24}
            />

            <h2 className="text-xl font-semibold">
              Adaptive Human–AI Inspection
            </h2>

          </div>

          <p className="mt-3 text-xs text-slate-500">
            Offline evaluation of the proposed
            adaptive decision policy.
          </p>

          <div className="mt-6 grid items-center gap-8 lg:grid-cols-2">

            <div className="h-[300px]">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={decisionData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={75}
                    outerRadius={110}
                    paddingAngle={4}
                    isAnimationActive={!reducedMotion}
                  >

                    {decisionData.map((item) => (

                      <Cell
                        key={item.name}
                        fill={item.color}
                        stroke="none"
                      />

                    ))}

                  </Pie>

                  <Tooltip contentStyle={tooltipStyle} />

                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            </div>

            <div className="space-y-4">

              {decisionData.map((item) => (

                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-xl border border-white/[0.07] p-4"
                >

                  <div className="flex items-center gap-3">

                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />

                    <span className="text-sm text-slate-300">
                      {item.name}
                    </span>

                  </div>

                  <span className="font-mono text-lg">
                    {item.value}
                  </span>

                </div>

              ))}

              <div className="rounded-2xl border border-green-400/20 bg-green-400/5 p-5">

                <p className="text-4xl font-semibold text-green-400">

                  <AnimatedCounter
                    value={
                      adaptive.potential_workload_reduction_percent
                    }
                    decimals={2}
                    suffix="%"
                  />

                </p>

                <p className="mt-3 text-xs text-slate-400">
                  Potential manual inspection workload reduction
                </p>

              </div>

            </div>

          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">

            <div className="rounded-xl border border-white/10 p-5">

              <p className="text-2xl font-semibold text-amber-400">
                {adaptive.recovered_missed_defects}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Previously missed defects routed to review
              </p>

            </div>

            <div className="rounded-xl border border-white/10 p-5">

              <p className="text-2xl font-semibold text-green-400">
                {adaptive.escaped_defects}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Defects automatically passed
              </p>

            </div>

            <div className="rounded-xl border border-white/10 p-5">

              <p className="text-2xl font-semibold text-cyan-300">
                {adaptive.review_rate_percent.toFixed(2)}%
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Human review rate
              </p>

            </div>

          </div>

          <div className="mt-6 rounded-xl border border-amber-400/15 bg-amber-400/5 p-4 text-xs leading-relaxed text-slate-400">

            This is an exploratory offline evaluation.
            Workload reduction assumes flagged defects
            do not require manual confirmation.
            Human review accuracy and actual productivity
            improvements have not been experimentally measured.

          </div>

        </section>

      </ScrollReveal>

      {/* CPU performance */}

      <ScrollReveal>

        <section className={panelClass}>

          <div className="flex items-center gap-3">

            <Cpu size={24} className="text-cyan-300" />

            <h2 className="text-xl font-semibold">
              CPU Inference Performance
            </h2>

          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {[...products, overall].map((item) => (

              <div
                key={item.product}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"
              >

                <p className="text-xs text-slate-400">
                  {productNames[item.product] || "Overall"}
                </p>

                <p className="mt-3 text-3xl font-semibold text-cyan-300">

                  <AnimatedCounter
                    value={item.average_time_ms}
                    decimals={2}
                    suffix=" ms"
                  />

                </p>

                <p className="mt-3 text-[10px] text-slate-500">
                  Mean measured inference time
                </p>

              </div>

            ))}

          </div>

          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            Local CPU benchmark results. These values
            exclude full frontend and network latency.
            Actual performance depends on hardware
            and runtime conditions.
          </p>

        </section>

      </ScrollReveal>

      <footer className="border-t border-white/[0.07] pt-6 text-center text-xs text-slate-600">
        Defectra Model Intelligence · MVTec AD Evaluation ·
        PatchCore-inspired anomaly detection
      </footer>

    </div>
  );
}