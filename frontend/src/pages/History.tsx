import { useEffect, useState } from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  History as HistoryIcon,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  BottleWine,
  Hexagon,
  Grid2X2,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  LoaderCircle,
  AlertCircle,
  ScanLine,
  X,
  Clock3,
  Database,
} from "lucide-react";

import api from "@/services/api";

import ImageComparison from "@/components/inspection/ImageComparison";
import ScrollReveal from "@/components/animations/ScrollReveal";

import type {
  InspectionResult,
  ProductType,
} from "@/types/inspection";

import type {
  DashboardPage,
} from "@/components/layout/Sidebar";

interface Props {
  onNavigate: (page: DashboardPage) => void;
}

type HistoryRecord = Omit<
  InspectionResult,
  "visualizations"
>;

interface HistoryResponse {
  success: boolean;
  total: number;
  page: number;
  totalPages: number;
  inspections: HistoryRecord[];
}

interface DetailResponse {
  success: boolean;
  inspection: InspectionResult;
}

const productConfig = {
  bottle: {
    name: "Bottle",
    icon: BottleWine,
    color: "#22d3ee",
  },
  metal_nut: {
    name: "Metal Nut",
    icon: Hexagon,
    color: "#a78bfa",
  },
  tile: {
    name: "Ceramic Tile",
    icon: Grid2X2,
    color: "#fbbf24",
  },
};

const decisionConfig = {
  AUTO_PASS: {
    label: "Auto passed",
    icon: ShieldCheck,
    color: "#34d399",
  },
  HUMAN_REVIEW: {
    label: "Human review",
    icon: AlertTriangle,
    color: "#fbbf24",
  },
  DEFECT_FLAGGED: {
    label: "Defect flagged",
    icon: ShieldAlert,
    color: "#f87171",
  },
};

const filters = [
  { value: "all", label: "All products" },
  { value: "bottle", label: "Bottle" },
  { value: "metal_nut", label: "Metal Nut" },
  { value: "tile", label: "Ceramic Tile" },
] as const;

export default function History({
  onNavigate,
}: Props) {
  const [records, setRecords] =
    useState<HistoryRecord[]>([]);

  const [product, setProduct] =
    useState<ProductType | "all">("all");

  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  const [totalPages, setTotalPages] =
    useState(1);

  const [total, setTotal] = useState(0);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [detail, setDetail] =
    useState<InspectionResult | null>(null);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [detailError, setDetailError] =
    useState("");

  const reducedMotion = useReducedMotion();

  // Retrieve paginated inspection records.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchHistory() {
      setLoading(true);
      setError("");

      try {
        const response =
          await api.get<HistoryResponse>(
            "/inspections",
            {
              params: {
                page,
                limit: 10,
                ...(product !== "all"
                  ? { product }
                  : {}),
              },
              signal: controller.signal,
            }
          );

        if (controller.signal.aborted) return;

        if (!response.data.success) {
          throw new Error("Invalid history response");
        }

        setRecords(response.data.inspections);
        setTotal(response.data.total);

        setTotalPages(
          Math.max(1, response.data.totalPages)
        );

      } catch {
        if (controller.signal.aborted) return;

        setRecords([]);

        setError(
          "Unable to retrieve inspection records. Please check the backend connection."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchHistory();

    return () => controller.abort();

  }, [page, product, refreshKey]);

  // Retrieve full inspection details only when needed.
  useEffect(() => {
    if (!selectedId) return;

    const controller = new AbortController();

    async function fetchDetail() {
      setDetailLoading(true);
      setDetail(null);
      setDetailError("");

      try {
        const response =
          await api.get<DetailResponse>(
            `/inspections/${selectedId}`,
            {
              signal: controller.signal,
            }
          );

        if (controller.signal.aborted) return;

        if (!response.data.success) {
          throw new Error("Invalid inspection response");
        }

        setDetail(response.data.inspection);

      } catch {
        if (controller.signal.aborted) return;

        setDetailError(
          "Unable to retrieve inspection details."
        );

      } finally {
        if (!controller.signal.aborted) {
          setDetailLoading(false);
        }
      }
    }

    fetchDetail();

    return () => controller.abort();

  }, [selectedId]);

  // Close inspection viewer with Escape.
  useEffect(() => {
    if (!selectedId) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedId(null);
      }
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKey
      );
    };
  }, [selectedId]);

  const filteredRecords = records.filter(
    (record) => {
      const query = search.trim().toLowerCase();

      if (!query) return true;

      const searchable = [
        record._id,
        record.product,
        productConfig[record.product].name,
        record.prediction,
        decisionConfig[record.decision].label,
        record.humanReview?.status || "",
        record.humanReview?.finalDecision || "",
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    }
  );

  function changeProduct(
    value: ProductType | "all"
  ) {
    setProduct(value);
    setPage(1);
    setSearch("");
  }

  return (
    <div className="space-y-8 pb-12">

      {/* History hero */}
      <section className="relative isolate overflow-hidden rounded-[30px] border border-cyan-400/15 bg-[#0b1420] p-8 lg:p-10">

        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-cyan-400/[0.06] blur-[100px]" />

        <div className="relative flex flex-wrap items-center justify-between gap-8">

          <div>

            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-2">

              <Database
                size={14}
                className="text-cyan-300"
              />

              <span className="font-mono text-[10px] tracking-widest text-cyan-300">
                INSPECTION ARCHIVE
              </span>

            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight lg:text-6xl">

              Every inspection.

              <span className="block text-cyan-300">
                Every decision.
              </span>

            </h1>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate-400">
              Explore recorded inspections, revisit anomaly
              visualizations and track human review outcomes.
            </p>

          </div>

          <div className="rounded-[24px] border border-white/10 bg-white/[0.025] p-7">

            <HistoryIcon
              size={28}
              className="text-cyan-300"
            />

            <p className="mt-4 text-5xl font-semibold">

              {loading ? "—" : total}

            </p>

            <p className="mt-2 text-xs text-slate-500">
              {product === "all"
                ? "Recorded inspections"
                : "Matching product records"}
            </p>

          </div>

        </div>

      </section>

      {/* Search and filters */}
      <ScrollReveal>

        <section className="rounded-[24px] border border-white/[0.07] bg-[#0b1420] p-5">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="relative min-w-[200px] flex-1">

              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search current page..."
                aria-label="Search current page"
                className="w-full rounded-xl border border-white/10 bg-[#08111b] py-3.5 pl-12 pr-4 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-400/40"
              />

            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                setRefreshKey((key) => key + 1)
              }
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3.5 text-xs text-slate-400 hover:text-cyan-300 disabled:opacity-50"
            >

              <RefreshCw
                size={16}
                className={
                  loading
                    ? "animate-spin motion-reduce:animate-none"
                    : ""
                }
              />

              Refresh

            </button>

            <button
              type="button"
              onClick={() => onNavigate("inspection")}
              className="flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-3.5 text-xs font-semibold text-[#041019]"
            >

              <ScanLine size={16} />

              New inspection

            </button>

          </div>

          {/* Product filters */}
          <div
            role="group"
            aria-label="Filter by product"
            className="mt-5 flex flex-wrap gap-2"
          >

            {filters.map((filter) => {

              const active =
                product === filter.value;

              return (

                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    changeProduct(filter.value)
                  }
                  className={`relative rounded-lg px-4 py-2.5 text-xs transition ${
                    active
                      ? "text-cyan-300"
                      : "text-slate-500 hover:text-white"
                  }`}
                >

                  {active && (

                    <motion.div
                      layoutId="history-filter"
                      transition={{
                        duration: reducedMotion
                          ? 0
                          : 0.25,
                      }}
                      className="absolute inset-0 rounded-lg border border-cyan-400/20 bg-cyan-400/10"
                    />

                  )}

                  <span className="relative">
                    {filter.label}
                  </span>

                </button>

              );
            })}

          </div>

        </section>

      </ScrollReveal>

      {/* Records */}
      <section>

        <div className="mb-5 flex items-center justify-between">

          <h2 className="text-xl font-semibold">
            Inspection records
          </h2>

          <span className="font-mono text-[10px] text-slate-500">

            {filteredRecords.length} VISIBLE

          </span>

        </div>

        {loading ? (

          <div className="flex min-h-[300px] flex-col items-center justify-center">

            <LoaderCircle
              size={38}
              className="animate-spin text-cyan-300 motion-reduce:animate-none"
            />

            <p className="mt-4 text-sm text-slate-500">
              Retrieving inspection archive...
            </p>

          </div>

        ) : error ? (

          <div
            role="alert"
            className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6 text-sm text-red-300"
          >

            <AlertCircle
              size={25}
              className="mb-3"
            />

            {error}

          </div>

        ) : filteredRecords.length === 0 ? (

          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[28px] border border-white/[0.07] bg-[#0b1420] text-center">

            <HistoryIcon
              size={48}
              strokeWidth={1.2}
              className="text-slate-600"
            />

            <h3 className="mt-5 text-lg font-medium">
              No matching inspections
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Try another filter or perform a new inspection.
            </p>

          </div>

        ) : (

          <div className="space-y-3">

            {filteredRecords.map((record, index) => {

              const productInfo =
                productConfig[record.product];

              const decision =
                decisionConfig[record.decision];

              const ProductIcon = productInfo.icon;

              const DecisionIcon = decision.icon;

              return (

                <motion.button
                  key={record._id}
                  type="button"
                  onClick={() =>
                    setSelectedId(record._id)
                  }
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 15 }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay: reducedMotion
                      ? 0
                      : index * 0.045,
                  }}
                  whileHover={
                    reducedMotion
                      ? {}
                      : { x: 4 }
                  }
                  className="group grid w-full items-center gap-5 rounded-[22px] border border-white/[0.07] bg-[#0b1420] p-5 text-left transition-colors hover:border-cyan-400/25 xl:grid-cols-[1.4fr_1fr_1fr_1fr_auto]"
                >

                  {/* Product information */}
                  <div className="flex min-w-0 items-center gap-4">

                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border"
                      style={{
                        color: productInfo.color,
                        background:
                          `${productInfo.color}10`,
                        borderColor:
                          `${productInfo.color}25`,
                      }}
                    >

                      <ProductIcon
                        size={28}
                        strokeWidth={1.5}
                      />

                    </div>

                    <div>

                      <h3 className="text-sm font-semibold">

                        {productInfo.name}

                      </h3>

                      <p className="mt-2 font-mono text-[10px] text-slate-500">

                        #{record._id
                          .slice(-8)
                          .toUpperCase()}

                      </p>

                    </div>

                  </div>

                  {/* Prediction */}
                  <div>

                    <p className="text-[10px] text-slate-500">
                      AI PREDICTION
                    </p>

                    <p
                      className={`mt-2 text-sm font-medium ${
                        record.prediction === "Defective"
                          ? "text-red-400"
                          : "text-emerald-400"
                      }`}
                    >

                      {record.prediction}

                    </p>

                  </div>

                  {/* Adaptive decision */}
                  <div>

                    <span
                      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-[11px]"
                      style={{
                        color: decision.color,
                        background:
                          `${decision.color}10`,
                        borderColor:
                          `${decision.color}25`,
                      }}
                    >

                      <DecisionIcon size={14} />

                      {decision.label}

                    </span>

                    {record.humanReview?.status ===
                      "COMPLETED" && (

                      <p className="mt-2 text-[10px] text-emerald-400">

                        Reviewed:{" "}
                        {record.humanReview.finalDecision}

                      </p>

                    )}

                  </div>

                  {/* Timestamp */}
                  <div>

                    <p className="flex items-center gap-2 text-xs text-slate-400">

                      <Clock3 size={13} />

                      {record.inspection_time_ms.toFixed(1)} ms

                    </p>

                    <p className="mt-2 text-[10px] text-slate-500">

                      {new Date(
                        record.createdAt
                      ).toLocaleString("en-IN")}

                    </p>

                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-500 transition group-hover:border-cyan-400/25 group-hover:text-cyan-300">

                    <ArrowUpRight size={19} />

                  </div>

                </motion.button>

              );
            })}

          </div>

        )}

      </section>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6">

        <p className="text-xs text-slate-500">

          Page {page} of {totalPages}

        </p>

        <div className="flex items-center gap-3">

          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => {
              setPage((current) => current - 1);
              setSearch("");
            }}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs text-slate-300 disabled:opacity-30"
          >

            <ChevronLeft size={16} />

            Previous

          </button>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => {
              setPage((current) => current + 1);
              setSearch("");
            }}
            className="flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-3 text-xs text-cyan-300 disabled:opacity-30"
          >

            Next

            <ChevronRight size={16} />

          </button>

        </div>

      </div>

      {/* Detailed inspection viewer */}
      <AnimatePresence>

        {selectedId && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex justify-end bg-black/70 backdrop-blur-sm"
            onClick={() => setSelectedId(null)}
          >

            <motion.section
              role="dialog"
              aria-label="Inspection details"
              aria-modal="true"
              initial={
                reducedMotion
                  ? false
                  : { x: "100%" }
              }
              animate={{ x: 0 }}
              exit={{
                x: reducedMotion ? 0 : "100%",
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.35,
                ease: "easeOut",
              }}
              onClick={(event) =>
                event.stopPropagation()
              }
              className="h-full w-full max-w-[850px] overflow-y-auto border-l border-white/10 bg-[#08111b] shadow-2xl"
            >

              {/* Viewer header */}
              <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#08111b]/95 p-6 backdrop-blur-xl">

                <div>

                  <p className="font-mono text-[10px] tracking-widest text-cyan-400">
                    INSPECTION ARCHIVE
                  </p>

                  <h2 className="mt-2 text-xl font-semibold">
                    Inspection details
                  </h2>

                </div>

                <button
                  type="button"
                  autoFocus
                  aria-label="Close inspection details"
                  onClick={() => setSelectedId(null)}
                  className="rounded-xl border border-white/10 p-3 text-slate-400 hover:text-white"
                >

                  <X size={20} />

                </button>

              </div>

              <div className="space-y-6 p-6">

                {detailLoading ? (

                  <div className="flex min-h-[400px] items-center justify-center">

                    <LoaderCircle
                      size={40}
                      className="animate-spin text-cyan-300 motion-reduce:animate-none"
                    />

                  </div>

                ) : detailError ? (

                  <p
                    role="alert"
                    className="rounded-xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-300"
                  >

                    {detailError}

                  </p>

                ) : detail && (

                  <>

                    {/* Record metadata */}
                    <div className="rounded-[24px] border border-white/[0.07] bg-[#0b1420] p-6">

                      <p className="text-xs text-slate-500">
                        Product category
                      </p>

                      <h3 className="mt-2 text-3xl font-semibold">

                        {productConfig[detail.product].name}

                      </h3>

                      <p className="mt-3 break-all font-mono text-[10px] text-slate-500">

                        ID: {detail._id}

                      </p>

                      <div className="mt-6 grid grid-cols-2 gap-3">

                        {[
                          {
                            label: "Prediction",
                            value: detail.prediction,
                          },
                          {
                            label: "Decision",
                            value:
                              decisionConfig[detail.decision].label,
                          },
                          {
                            label: "Anomaly score",
                            value:
                              detail.anomaly_score.toFixed(4),
                          },
                          {
                            label: "Threshold",
                            value:
                              detail.threshold.toFixed(4),
                          },
                          {
                            label: "Normalized score",
                            value:
                              detail.normalized_score.toFixed(3),
                          },
                          {
                            label: "Inference time",
                            value:
                              `${detail.inspection_time_ms.toFixed(1)} ms`,
                          },
                        ].map((item) => (

                          <div
                            key={item.label}
                            className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4"
                          >

                            <p className="text-[11px] text-slate-500">

                              {item.label}

                            </p>

                            <p className="mt-2 text-sm font-semibold text-slate-200">

                              {item.value}

                            </p>

                          </div>

                        ))}

                      </div>

                    </div>

                    {/* Saved anomaly visualization */}
                    {detail.visualizations?.original_image &&
                      detail.visualizations?.overlay &&
                      detail.visualizations?.heatmap && (

                      <ImageComparison
                        key={detail._id}
                        visualizations={
                          detail.visualizations
                        }
                      />

                    )}

                    {/* Human review information */}
                    <div className="rounded-[24px] border border-amber-400/15 bg-[#0b1420] p-6">

                      <h3 className="text-lg font-semibold">
                        Human review outcome
                      </h3>

                      <p className="mt-4 text-xs text-slate-500">
                        Review status
                      </p>

                      <p className="mt-2 text-sm text-amber-300">

                        {detail.humanReview?.status
                          ?.replaceAll("_", " ") ||
                          "Unavailable"}

                      </p>

                      {detail.humanReview?.status ===
                        "COMPLETED" && (

                        <div className="mt-5 space-y-4">

                          <p className="text-sm">

                            Final decision:{" "}

                            <strong
                              className={
                                detail.humanReview.finalDecision ===
                                "Defective"
                                  ? "text-red-400"
                                  : "text-emerald-400"
                              }
                            >

                              {detail.humanReview.finalDecision}

                            </strong>

                          </p>

                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-400">

                            {detail.humanReview.remarks ||
                              "No remarks recorded."}

                          </p>

                          {detail.humanReview.reviewTimeMs != null && (

                            <p className="text-xs text-slate-500">

                              Recorded review duration:{" "}

                              {(
                                detail.humanReview.reviewTimeMs /
                                1000
                              ).toFixed(2)} seconds

                            </p>

                          )}

                        </div>

                      )}

                      {detail.humanReview?.status ===
                        "PENDING" && (

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(null);
                            onNavigate("review");
                          }}
                          className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/10 px-5 py-3 text-sm text-amber-300"
                        >

                          Open human review workspace

                        </button>

                      )}

                    </div>

                  </>

                )}

              </div>

            </motion.section>

          </motion.div>

        )}

      </AnimatePresence>

    </div>
  );
}