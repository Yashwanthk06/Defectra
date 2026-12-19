import { useEffect, useState, useRef } from "react";
import axios from "axios";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ClipboardCheck,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Clock3,
  RefreshCw,
  LoaderCircle,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  ScanLine,
  Fingerprint,
  Activity,
  ListChecks,
  Eye,
} from "lucide-react";

import api from "@/services/api";

import ImageComparison from "@/components/inspection/ImageComparison";
import AnimatedCounter from "@/components/animations/AnimatedCounter";

import type {
  InspectionResult,
  Prediction,
  ProductType,
} from "@/types/inspection";

import type {
  DashboardPage,
} from "@/components/layout/Sidebar";

interface Props {
  onNavigate: (page: DashboardPage) => void;
}

type ReviewRecord = Omit<
  InspectionResult,
  "visualizations"
>;

interface QueueResponse {
  success: boolean;
  total: number;
  reviews: ReviewRecord[];
}

interface DetailResponse {
  success: boolean;
  inspection: InspectionResult;
}

interface SubmitResponse {
  success: boolean;
  message: string;
  inspection: ReviewRecord;
}

const productNames: Record<ProductType, string> = {
  bottle: "Bottle",
  metal_nut: "Metal Nut",
  tile: "Ceramic Tile",
};

function formatDuration(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);

  const minutes = Math.floor(seconds / 60);

  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

export default function HumanReview({
  onNavigate,
}: Props) {
  const [queue, setQueue] =
    useState<ReviewRecord[]>([]);

  const [total, setTotal] = useState(0);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [detail, setDetail] =
    useState<InspectionResult | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const [detailError, setDetailError] =
    useState("");

  const [submitError, setSubmitError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [finalDecision, setFinalDecision] =
    useState<Prediction | null>(null);

  const [remarks, setRemarks] =
    useState("");

  const [elapsed, setElapsed] =
    useState(0);

  const [reviewedThisSession, setReviewedThisSession] =
    useState(0);

  const startTime = useRef<number | null>(null);

  const submittingRef = useRef(false);

  const reducedMotion = useReducedMotion();

  // Retrieve pending human review records.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchQueue() {
      setLoading(true);
      setError("");

      try {
        const response =
          await api.get<QueueResponse>(
            "/reviews/pending",
            {
              signal: controller.signal,
            }
          );

        if (controller.signal.aborted) return;

        if (!response.data.success) {
          throw new Error("Invalid review queue response");
        }

        const reviews = response.data.reviews;

        setQueue(reviews);
        setTotal(response.data.total);

        setSelectedId((current) => {
          if (
            current &&
            reviews.some(
              (record) => record._id === current
            )
          ) {
            return current;
          }

          return reviews[0]?._id || null;
        });

      } catch {
        if (controller.signal.aborted) return;

        setError(
          "Unable to retrieve the human review queue."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchQueue();

    return () => controller.abort();

  }, [refreshKey]);

  // Retrieve the selected inspection and its visualizations.
  useEffect(() => {
    setDetail(null);
    setFinalDecision(null);
    setRemarks("");
    setElapsed(0);
    setDetailError("");
    setSubmitError("");

    startTime.current = null;

    if (!selectedId) {
      setDetailLoading(false);
      return;
    }

    const controller = new AbortController();

    async function fetchDetail() {
      setDetailLoading(true);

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

        const inspection = response.data.inspection;

        if (
          inspection.humanReview?.status !== "PENDING"
        ) {
          setDetailError(
            "This inspection is no longer pending review. Refresh the queue."
          );

          return;
        }

        setDetail(inspection);

        // Start measuring review duration after loading.
        startTime.current = performance.now();

      } catch {
        if (controller.signal.aborted) return;

        setDetailError(
          "Unable to load the selected inspection."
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

  // Actual elapsed review time.
  useEffect(() => {
    if (!detail || submitting) return;

    const timer = window.setInterval(() => {
      if (startTime.current !== null) {
        setElapsed(
          performance.now() - startTime.current
        );
      }
    }, 250);

    return () => window.clearInterval(timer);

  }, [detail, submitting]);

  async function submitReview() {
    if (
      !detail ||
      !finalDecision ||
      submittingRef.current ||
      startTime.current === null
    ) {
      return;
    }

    const reviewTimeMs = Math.round(
      performance.now() - startTime.current
    );

    submittingRef.current = true;

    setSubmitting(true);
    setSubmitError("");
    setSuccess("");

    try {
      const response =
        await api.patch<SubmitResponse>(
          `/reviews/${detail._id}`,
          {
            finalDecision,
            remarks: remarks.trim(),
            reviewTimeMs,
          }
        );

      if (!response.data.success) {
        throw new Error(
          response.data.message ||
            "Unable to submit review."
        );
      }

      setSuccess(
        `Review completed successfully. Final decision: ${finalDecision}.`
      );

      setReviewedThisSession(
        (current) => current + 1
      );

      setQueue((current) =>
        current.filter(
          (record) => record._id !== detail._id
        )
      );

      setTotal((current) =>
        Math.max(0, current - 1)
      );

      setSelectedId(null);
      setDetail(null);
      setFinalDecision(null);
      setRemarks("");
      setElapsed(0);

      startTime.current = null;

      // Retrieve the updated queue from MongoDB.
      setRefreshKey((current) => current + 1);

    } catch (err) {
      if (axios.isAxiosError(err)) {
        setSubmitError(
          err.response?.data?.message ||
            "Unable to submit the review. Check the queue before retrying."
        );

      } else {
        setSubmitError(
          err instanceof Error
            ? err.message
            : "An unexpected error occurred."
        );
      }

    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  function selectInspection(id: string) {
    if (submitting) return;

    setSuccess("");
    setSelectedId(id);
  }

  return (
    <div className="space-y-8 pb-12">

      {/* Human review hero */}
      <section className="relative isolate overflow-hidden rounded-[30px] border border-amber-400/15 bg-[#0b1420] p-8 lg:p-10">

        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-amber-400/[0.06] blur-[120px]" />

        <div className="relative flex flex-wrap items-center justify-between gap-8">

          <div>

            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/5 px-3 py-2">

              <ClipboardCheck
                size={14}
                className="text-amber-300"
              />

              <span className="font-mono text-[10px] tracking-widest text-amber-300">
                HUMAN-IN-THE-LOOP
              </span>

            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight lg:text-6xl">

              Machine intelligence.

              <span className="block text-amber-300">
                Human judgment.
              </span>

            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-400">

              Review uncertain AI predictions, examine
              anomaly visualizations and record independent
              quality inspection decisions.

            </p>

          </div>

          <div className="relative flex h-36 w-36 items-center justify-center">

            <motion.div
              animate={
                reducedMotion ? {} : { rotate: 360 }
              }
              transition={{
                duration: 25,
                repeat: reducedMotion ? 0 : Infinity,
                ease: "linear",
              }}
              className="absolute inset-0 rounded-full border border-dashed border-amber-400/30"
            />

            <div className="flex h-24 w-24 items-center justify-center rounded-[28px] border border-amber-400/20 bg-amber-400/5">

              <Eye
                size={43}
                strokeWidth={1.3}
                className="text-amber-300"
              />

            </div>

          </div>

        </div>

      </section>

      {/* Review metrics */}
      <div className="grid gap-4 md:grid-cols-3">

        {[
          {
            label: "Pending reviews",
            value: total,
            icon: AlertTriangle,
            color: "#fbbf24",
          },
          {
            label: "Completed this session",
            value: reviewedThisSession,
            icon: CheckCircle2,
            color: "#34d399",
          },
          {
            label: "Records loaded",
            value: queue.length,
            icon: ListChecks,
            color: "#22d3ee",
          },
        ].map((item, index) => {

          const Icon = item.icon;

          return (

            <motion.div
              key={item.label}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: reducedMotion ? 0 : index * 0.1,
              }}
              className="rounded-[24px] border border-white/[0.07] bg-[#0b1420] p-6"
            >

              <Icon
                size={23}
                style={{ color: item.color }}
              />

              <p
                className="mt-5 text-4xl font-semibold"
                style={{ color: item.color }}
              >

                <AnimatedCounter value={item.value} />

              </p>

              <p className="mt-2 text-xs text-slate-500">
                {item.label}
              </p>

            </motion.div>

          );
        })}

      </div>

      {/* Success notification */}
      <AnimatePresence>

        {success && (

          <motion.div
            role="status"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5 text-sm text-emerald-300"
          >

            <CheckCircle2 size={21} />

            {success}

          </motion.div>

        )}

      </AnimatePresence>

      {/* Review workspace */}
      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">

        {/* Pending review queue */}
        <section className="rounded-[28px] border border-white/[0.07] bg-[#0b1420] p-5">

          <div className="flex items-center justify-between gap-3">

            <div>

              <p className="font-mono text-[10px] tracking-widest text-amber-400">
                REVIEW QUEUE
              </p>

              <h2 className="mt-2 text-lg font-semibold">
                Awaiting inspection
              </h2>

            </div>

            <button
              type="button"
              aria-label="Refresh review queue"
              disabled={loading || submitting}
              onClick={() =>
                setRefreshKey((current) => current + 1)
              }
              className="rounded-xl border border-white/10 p-3 text-slate-400 hover:text-amber-300 disabled:opacity-40"
            >

              <RefreshCw
                size={17}
                className={
                  loading
                    ? "animate-spin motion-reduce:animate-none"
                    : ""
                }
              />

            </button>

          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Oldest pending inspections are displayed first.
          </p>

          {total > queue.length && (

            <p className="mt-3 text-xs text-amber-300">
              Showing the first {queue.length} of {total} reviews.
            </p>

          )}

          <div className="mt-6 max-h-[720px] space-y-3 overflow-y-auto">

            {loading ? (

              <div className="flex min-h-48 items-center justify-center">

                <LoaderCircle
                  size={30}
                  className="animate-spin text-amber-300 motion-reduce:animate-none"
                />

              </div>

            ) : error ? (

              <p
                role="alert"
                className="rounded-xl bg-red-400/5 p-4 text-xs text-red-300"
              >
                {error}
              </p>

            ) : queue.length === 0 ? (

              <div className="py-12 text-center">

                <ShieldCheck
                  size={40}
                  className="mx-auto text-emerald-400"
                />

                <p className="mt-4 text-sm font-medium">
                  Queue cleared
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  No pending inspections.
                </p>

              </div>

            ) : (

              queue.map((record) => {

                const active =
                  selectedId === record._id;

                return (

                  <motion.button
                    key={record._id}
                    type="button"
                    disabled={submitting}
                    aria-pressed={active}
                    onClick={() =>
                      selectInspection(record._id)
                    }
                    whileHover={
                      reducedMotion || submitting
                        ? {}
                        : { x: 3 }
                    }
                    className={`relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-colors disabled:opacity-50 ${
                      active
                        ? "border-amber-400/30 bg-amber-400/[0.06]"
                        : "border-white/[0.07] bg-[#08111b] hover:border-white/20"
                    }`}
                  >

                    {active && (

                      <motion.div
                        layoutId="active-review"
                        className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-amber-400"
                      />

                    )}

                    <div className="flex items-center justify-between gap-2">

                      <p className="text-sm font-semibold">

                        {productNames[record.product]}

                      </p>

                      <AlertTriangle
                        size={16}
                        className="text-amber-400"
                      />

                    </div>

                    <p className="mt-2 font-mono text-[10px] text-slate-500">

                      #{record._id.slice(-8).toUpperCase()}

                    </p>

                    <div className="mt-4 flex items-center justify-between gap-2">

                      <span className="text-[10px] text-slate-500">
                        Normalized score
                      </span>

                      <span className="font-mono text-xs text-amber-300">

                        {record.normalized_score.toFixed(3)}

                      </span>

                    </div>

                    <p className="mt-3 text-[10px] text-slate-600">

                      {new Date(
                        record.createdAt
                      ).toLocaleString("en-IN")}

                    </p>

                  </motion.button>

                );
              })

            )}

          </div>

        </section>

        {/* Selected inspection */}
        <div className="min-w-0 space-y-6">

          {detailLoading ? (

            <div className="flex min-h-[450px] flex-col items-center justify-center rounded-[28px] border border-white/[0.07] bg-[#0b1420]">

              <LoaderCircle
                size={40}
                className="animate-spin text-amber-300 motion-reduce:animate-none"
              />

              <p className="mt-4 text-sm text-slate-500">
                Loading inspection details...
              </p>

            </div>

          ) : detailError ? (

            <div
              role="alert"
              className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6 text-sm text-red-300"
            >

              <AlertCircle
                size={24}
                className="mb-3"
              />

              {detailError}

            </div>

          ) : detail ? (

            <motion.div
              key={detail._id}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 15 }
              }
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >

              {/* Inspection metadata */}
              <section className="rounded-[28px] border border-amber-400/15 bg-[#0b1420] p-6">

                <div className="flex flex-wrap items-center justify-between gap-4">

                  <div>

                    <p className="font-mono text-[10px] tracking-widest text-amber-400">
                      ACTIVE HUMAN REVIEW
                    </p>

                    <h2 className="mt-3 text-3xl font-semibold">

                      {productNames[detail.product]}

                    </h2>

                    <p className="mt-2 break-all font-mono text-[10px] text-slate-500">

                      {detail._id}

                    </p>

                  </div>

                  {/* Real review timer */}
                  <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-5 py-4">

                    <div className="flex items-center gap-2 text-xs text-amber-300">

                      <Clock3 size={15} />

                      Review timer

                    </div>

                    <p className="mt-2 font-mono text-3xl text-amber-300">

                      {formatDuration(elapsed)}

                    </p>

                  </div>

                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">

                  {[
                    {
                      label: "AI prediction",
                      value: detail.prediction,
                      icon: ScanLine,
                    },
                    {
                      label: "Anomaly score",
                      value: detail.anomaly_score.toFixed(4),
                      icon: Activity,
                    },
                    {
                      label: "Normalized score",
                      value: detail.normalized_score.toFixed(3),
                      icon: Fingerprint,
                    },
                  ].map((item) => {

                    const Icon = item.icon;

                    return (

                      <div
                        key={item.label}
                        className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4"
                      >

                        <Icon
                          size={18}
                          className="text-amber-400"
                        />

                        <p className="mt-3 text-lg font-semibold">

                          {item.value}

                        </p>

                        <p className="mt-2 text-[11px] text-slate-500">

                          {item.label}

                        </p>

                      </div>

                    );
                  })}

                </div>

                <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/10 bg-amber-400/[0.04] p-4">

                  <AlertTriangle
                    size={18}
                    className="shrink-0 text-amber-400"
                  />

                  <p className="text-xs leading-relaxed text-slate-400">

                    {detail.reason}. Examine the product
                    image before making your final decision.
                    The AI prediction is advisory.

                  </p>

                </div>

              </section>

              {/* Interactive image comparison */}
              {detail.visualizations?.original_image &&
              detail.visualizations?.heatmap &&
              detail.visualizations?.overlay ? (

                <ImageComparison
                  key={detail._id}
                  visualizations={detail.visualizations}
                />

              ) : (

                <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-300">

                  Inspection visualizations are unavailable.
                  Do not submit a decision without examining
                  the product image.

                </div>

              )}

              {/* Final human decision */}
              <section className="rounded-[28px] border border-white/[0.07] bg-[#0b1420] p-6 lg:p-8">

                <div className="flex items-center gap-3">

                  <ClipboardCheck
                    size={26}
                    className="text-amber-300"
                  />

                  <div>

                    <h2 className="text-xl font-semibold">
                      Final quality decision
                    </h2>

                    <p className="mt-2 text-xs text-slate-500">
                      Record your assessment of this product.
                    </p>

                  </div>

                </div>

                <div
                  role="group"
                  aria-label="Final quality decision"
                  className="mt-7 grid gap-4 sm:grid-cols-2"
                >

                  {[
                    {
                      value: "Normal" as const,
                      label: "Accept product",
                      description:
                        "No visible defect requiring rejection.",
                      icon: ShieldCheck,
                      color: "#34d399",
                    },
                    {
                      value: "Defective" as const,
                      label: "Reject product",
                      description:
                        "A visible defect requires rejection.",
                      icon: ShieldAlert,
                      color: "#f87171",
                    },
                  ].map((option) => {

                    const Icon = option.icon;

                    const active =
                      finalDecision === option.value;

                    return (

                      <motion.button
                        key={option.value}
                        type="button"
                        disabled={submitting}
                        aria-pressed={active}
                        onClick={() =>
                          setFinalDecision(option.value)
                        }
                        whileHover={
                          reducedMotion || submitting
                            ? {}
                            : { y: -3 }
                        }
                        className="relative rounded-[24px] border p-6 text-left disabled:opacity-50"
                        style={{
                          borderColor: active
                            ? `${option.color}80`
                            : "#ffffff12",
                          background: active
                            ? `${option.color}10`
                            : "#08111b",
                        }}
                      >

                        <Icon
                          size={36}
                          strokeWidth={1.5}
                          style={{ color: option.color }}
                        />

                        <h3
                          className="mt-5 text-lg font-semibold"
                          style={{
                            color: active
                              ? option.color
                              : "#f1f5f9",
                          }}
                        >

                          {option.label}

                        </h3>

                        <p className="mt-3 text-xs leading-relaxed text-slate-500">

                          {option.description}

                        </p>

                        {active && (

                          <CheckCircle2
                            size={20}
                            className="absolute right-5 top-5"
                            style={{ color: option.color }}
                          />

                        )}

                      </motion.button>

                    );
                  })}

                </div>

                {/* Inspector remarks */}
                <div className="mt-7">

                  <label
                    htmlFor="review-remarks"
                    className="text-sm font-medium text-slate-300"
                  >

                    Inspection remarks

                    <span className="ml-2 text-xs text-slate-600">
                      Optional
                    </span>

                  </label>

                  <textarea
                    id="review-remarks"
                    value={remarks}
                    disabled={submitting}
                    maxLength={1000}
                    onChange={(event) =>
                      setRemarks(event.target.value)
                    }
                    placeholder="Describe the observed defect or explain your decision..."
                    rows={5}
                    className="mt-3 w-full resize-y rounded-2xl border border-white/10 bg-[#08111b] p-4 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-amber-400/30"
                  />

                  <p className="mt-2 text-right text-[10px] text-slate-600">

                    {remarks.length}/1000

                  </p>

                </div>

                {/* AI and human agreement */}
                {finalDecision && (

                  <div
                    className={`mt-5 rounded-xl border p-4 text-xs ${
                      finalDecision === detail.prediction
                        ? "border-emerald-400/15 bg-emerald-400/5 text-emerald-300"
                        : "border-amber-400/15 bg-amber-400/5 text-amber-300"
                    }`}
                  >

                    {finalDecision === detail.prediction
                      ? "Your decision agrees with the AI prediction."
                      : "Your decision differs from the AI prediction. Both decisions will be preserved in the inspection record."}

                  </div>

                )}

                {submitError && (

                  <p
                    role="alert"
                    className="mt-5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-xs text-red-300"
                  >

                    {submitError}

                  </p>

                )}

                {/* Save review */}
                <motion.button
                  type="button"
                  disabled={
                    !finalDecision ||
                    submitting ||
                    !detail.visualizations?.original_image
                  }
                  onClick={submitReview}
                  whileHover={
                    finalDecision && !submitting && !reducedMotion
                      ? { y: -2 }
                      : {}
                  }
                  className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-amber-300 px-6 py-4 text-sm font-semibold text-[#181104] transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-30"
                >

                  {submitting ? (

                    <>

                      <LoaderCircle
                        size={19}
                        className="animate-spin motion-reduce:animate-none"
                      />

                      Saving review...

                    </>

                  ) : (

                    <>

                      <ClipboardCheck size={19} />

                      Submit final decision

                      <ArrowRight size={17} />

                    </>

                  )}

                </motion.button>

                <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-600">

                  The final decision, remarks and elapsed
                  review duration will be saved to MongoDB.

                </p>

              </section>

            </motion.div>

          ) : (

            <div className="flex min-h-[450px] flex-col items-center justify-center rounded-[28px] border border-white/[0.07] bg-[#0b1420] p-8 text-center">

              <div className="flex h-24 w-24 items-center justify-center rounded-[28px] border border-emerald-400/20 bg-emerald-400/5">

                <ShieldCheck
                  size={44}
                  strokeWidth={1.3}
                  className="text-emerald-400"
                />

              </div>

              <h2 className="mt-6 text-2xl font-semibold">

                {loading
                  ? "Loading review workspace"
                  : "No active inspection"}

              </h2>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">

                Inspections requiring human judgment
                will appear in this workspace.

              </p>

              <button
                type="button"
                onClick={() => onNavigate("inspection")}
                className="mt-7 flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-5 py-3 text-sm text-cyan-300"
              >

                <ScanLine size={17} />

                Start new inspection

              </button>

            </div>

          )}

        </div>

      </div>

      <footer className="flex flex-wrap justify-between gap-3 border-t border-white/[0.06] pt-6 font-mono text-[10px] tracking-widest text-slate-600">

        <span>DEFECTRA / HUMAN REVIEW</span>

        <span>HUMAN-AI QUALITY INTELLIGENCE</span>

      </footer>

    </div>
  );
}