import { useEffect, useState } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Activity,
  Database,
} from "lucide-react";

import api from "@/services/api";

import DashboardHero from "@/components/dashboard/DashboardHero";
import InspectionOverview from "@/components/dashboard/InspectionOverview";
import ProductivityMeter from "@/components/dashboard/ProductivityMeter";
import ProductMonitoring from "@/components/dashboard/ProductMonitoring";
import InspectionTimeline from "@/components/dashboard/InspectionTimeline";
import ReviewPriority from "@/components/dashboard/ReviewPriority";
import CopilotBanner from "@/components/dashboard/CopilotBanner";

import ScrollReveal from "@/components/animations/ScrollReveal";
import ScrollProgress from "@/components/animations/ScrollProgress";
import AnimatedSection from "@/components/animations/AnimatedSection";
import SpotlightCard from "@/components/animations/SpotlightCard";
import MagneticButton from "@/components/animations/MagneticButton";

import type {
  DashboardResponse,
} from "@/types/dashboard";

import type {
  DashboardPage,
} from "@/components/layout/Sidebar";

interface Props {
  onNavigate: (page: DashboardPage) => void;
}

export default function Dashboard({
  onNavigate,
}: Props) {
  const [data, setData] =
    useState<DashboardResponse | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  const reducedMotion = useReducedMotion();

  // Retrieve actual dashboard data.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchDashboard() {
      setLoading(true);
      setError("");

      try {
        const response =
          await api.get<DashboardResponse>(
            "/dashboard",
            {
              signal: controller.signal,
            }
          );

        if (controller.signal.aborted) return;

        if (
          !response.data.success ||
          !response.data.summary
        ) {
          throw new Error("Invalid dashboard response");
        }

        setData(response.data);
        setLastUpdated(new Date());

      } catch {
        if (controller.signal.aborted) return;

        setError(
          "Unable to retrieve dashboard data. Check your backend connection."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => controller.abort();

  }, [refreshKey]);

  // Initial loading state.
  if (loading && !data) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center">

        <div className="relative flex h-28 w-28 items-center justify-center">

          <motion.div
            animate={
              reducedMotion
                ? {}
                : { rotate: 360 }
            }
            transition={{
              duration: 5,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 rounded-full border border-dashed border-cyan-400/40"
          />

          <LoaderCircle
            size={42}
            className="animate-spin text-cyan-300 motion-reduce:animate-none"
          />

        </div>

        <p className="mt-7 font-mono text-xs tracking-[0.25em] text-cyan-300">
          INITIALIZING COMMAND CENTER
        </p>

        <p className="mt-3 text-sm text-slate-500">
          Retrieving inspection intelligence...
        </p>

      </div>
    );
  }

  // Initial connection failure.
  if (!data) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center text-center">

        <AlertCircle
          size={45}
          className="text-red-400"
        />

        <h2 className="mt-5 text-xl font-semibold">
          Dashboard unavailable
        </h2>

        <p className="mt-3 max-w-md text-sm text-slate-500">
          {error}
        </p>

        <MagneticButton
          onClick={() =>
            setRefreshKey((current) => current + 1)
          }
          className="mt-7 rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-6 py-4 text-sm text-cyan-300"
        >
          <RefreshCw size={16} />
          Retry connection
        </MagneticButton>

      </div>
    );
  }

  const { summary, productStatistics, recentInspections } =
    data;

  return (
    <div className="space-y-12 pb-12 lg:space-y-20">

      <ScrollProgress />

      {/* Workspace metadata */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex flex-wrap items-center gap-4">

          <div className="flex items-center gap-2">

            <span
              className={`h-2 w-2 rounded-full ${
                error
                  ? "bg-amber-400"
                  : "bg-emerald-400"
              }`}
            />

            <span className="font-mono text-[10px] tracking-widest text-slate-400">

              {error
                ? "CACHED DATA"
                : loading
                  ? "REFRESHING DATA"
                  : "DATA RETRIEVED"}

            </span>

          </div>

          <span className="text-xs text-slate-600">

            Last updated:{" "}

            {lastUpdated?.toLocaleTimeString("en-IN") ||
              "—"}

          </span>

        </div>

        <MagneticButton
          disabled={loading}
          strength={0.1}
          onClick={() =>
            setRefreshKey((current) => current + 1)
          }
          className="rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-xs text-slate-400 hover:text-cyan-300 disabled:opacity-50"
        >

          <RefreshCw
            size={15}
            className={
              loading
                ? "animate-spin motion-reduce:animate-none"
                : ""
            }
          />

          Refresh workspace

        </MagneticButton>

      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs text-amber-300"
        >
          {error} Showing previously retrieved data.
        </div>
      )}

      {/* Chapter 1 — Hero */}
      <DashboardHero
        summary={summary}
        onNavigate={onNavigate}
      />

      {/* Chapter 2 — Performance */}
      <div
        id="dashboard-overview"
        className="scroll-mt-[110px]"
      >

        <AnimatedSection
          number="01"
          title="Performance intelligence."
          subtitle="Understand inspection outcomes and the estimated impact of adaptive human review."
        >

          <div className="grid items-start gap-6 xl:grid-cols-[1.2fr_0.8fr]">

            <ScrollReveal
              direction="left"
              distance={60}
              duration={1}
            >

              <SpotlightCard
                color="rgba(34,211,238,0.08)"
                radius={450}
                className="rounded-[28px]"
              >

                <InspectionOverview
                  summary={summary}
                />

              </SpotlightCard>

            </ScrollReveal>

            <ScrollReveal
              direction="right"
              distance={60}
              duration={1}
              delay={0.15}
            >

              <SpotlightCard
                color="rgba(52,211,153,0.08)"
                radius={400}
                className="rounded-[28px]"
              >

                <ProductivityMeter
                  summary={summary}
                />

              </SpotlightCard>

            </ScrollReveal>

          </div>

        </AnimatedSection>

      </div>

      {/* Chapter 3 — Product intelligence */}
      <AnimatedSection
        number="02"
        title="Every product matters."
        subtitle="Monitor supported industrial product categories and their recorded inspection outcomes."
        color="#a78bfa"
      >

        <ProductMonitoring
          statistics={productStatistics}
          onInspect={() => onNavigate("inspection")}
        />

      </AnimatedSection>

      {/* Chapter 4 — Operational intelligence */}
      <AnimatedSection
        number="03"
        title="Decisions in motion."
        subtitle="Explore recent inspections and prioritize cases that require human judgment."
        color="#fbbf24"
      >

        <div className="grid items-start gap-6 xl:grid-cols-[1.2fr_0.8fr]">

          <ScrollReveal
            direction="left"
            distance={50}
            duration={0.9}
          >

            <InspectionTimeline
              inspections={recentInspections}
              onViewHistory={() =>
                onNavigate("history")
              }
            />

          </ScrollReveal>

          <ScrollReveal
            direction="right"
            distance={50}
            duration={0.9}
            delay={0.15}
          >

            <ReviewPriority
              summary={summary}
              onReview={() =>
                onNavigate("review")
              }
            />

          </ScrollReveal>

        </div>

      </AnimatedSection>

      {/* Chapter 5 — AI assistant */}
      <AnimatedSection
        number="04"
        title="Beyond inspection."
        subtitle="Explore the upcoming intelligent quality control assistant."
        color="#c084fc"
      >

        <CopilotBanner
          onOpen={() => onNavigate("copilot")}
        />

      </AnimatedSection>

      {/* Workspace footer */}
      <ScrollReveal direction="up" distance={20}>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] py-7">

          <div className="flex items-center gap-3">

            <Activity
              size={16}
              className="text-cyan-400"
            />

            <span className="font-mono text-[10px] tracking-widest text-slate-500">
              DEFECTRA / INDUSTRIAL INTELLIGENCE
            </span>

          </div>

          <div className="flex items-center gap-2">

            <Database
              size={14}
              className="text-slate-600"
            />

            <span className="font-mono text-[10px] text-slate-600">
              HUMAN-AI INSPECTION SYSTEM
            </span>

          </div>

        </footer>

      </ScrollReveal>

    </div>
  );
}