import { useState, useEffect } from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ScanLine,
  ScanSearch,
  ArrowUpRight,
  History as HistoryIcon,
  ClipboardCheck,
  ChartNoAxesCombined,
  Sparkles,
  Settings,
} from "lucide-react";

import Sidebar from "./Sidebar";
import Header from "./Header";

import Dashboard from "@/pages/Dashboard";
import Inspection from "@/pages/Inspection";
import History from "@/pages/History";
import HumanReview from "@/pages/HumanReview";
import ModelAnalytics from "@/pages/ModelAnalytics";

import PageTransition from "@/components/animations/PageTransition";
import MagneticButton from "@/components/animations/MagneticButton";

import type { DashboardPage } from "./Sidebar";

interface DashboardLayoutProps {
  onLogout: () => void;
}

const pageDetails = {
  dashboard: {
    title: "Industrial Command Center",
    description: "Your intelligent quality inspection workspace.",
    icon: ScanLine,
  },
  inspection: {
    title: "Inspection Workstation",
    description: "Analyze industrial products using the vision engine.",
    icon: ScanSearch,
  },
  history: {
    title: "Inspection History",
    description: "Explore your previous inspection records.",
    icon: HistoryIcon,
  },
  review: {
    title: "Human Review",
    description: "Review uncertain machine learning predictions.",
    icon: ClipboardCheck,
  },
  analytics: {
    title: "Model Intelligence",
    description: "Explore machine learning performance and evaluation.",
    icon: ChartNoAxesCombined,
  },
  copilot: {
    title: "Defectra Copilot",
    description: "Your intelligent quality control assistant.",
    icon: Sparkles,
  },
  settings: {
    title: "Workspace Settings",
    description: "Manage your Defectra workspace.",
    icon: Settings,
  },
};

export default function DashboardLayout({
  onLogout,
}: DashboardLayoutProps) {
  const [activePage, setActivePage] =
    useState<DashboardPage>("dashboard");

  const reducedMotion = useReducedMotion();

  const currentPage = pageDetails[activePage];

  const PageIcon = currentPage.icon;

  function handleNavigate(page: DashboardPage) {
    setActivePage(page);
  }

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [activePage]);

  function renderPage() {
    switch (activePage) {
      case "dashboard":
        return (
          <Dashboard onNavigate={handleNavigate} />
        );

      case "inspection":
        return (
          <Inspection onNavigate={handleNavigate} />
        );

      case "history":
        return (
          <History onNavigate={handleNavigate} />
        );

      case "review":
        return (
          <HumanReview onNavigate={handleNavigate} />
        );

      case "analytics":
        return <ModelAnalytics />;

      default:
        return (
          <div className="relative isolate flex min-h-[500px] flex-col items-center justify-center overflow-hidden rounded-[30px] border border-white/[0.07] bg-[#0b1420] px-6 text-center">

            {/* Animated industrial grid */}

            <motion.div
              aria-hidden="true"
              animate={
                reducedMotion
                  ? {}
                  : {
                      backgroundPosition: [
                        "0px 0px",
                        "42px 42px",
                      ],
                    }
              }
              transition={{
                duration: 5,
                repeat: reducedMotion ? 0 : Infinity,
                ease: "linear",
              }}
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "linear-gradient(#00e5ff12 1px, transparent 1px), linear-gradient(90deg, #00e5ff12 1px, transparent 1px)",
                backgroundSize: "42px 42px",
                maskImage:
                  "radial-gradient(ellipse at center, black, transparent 75%)",
              }}
            />

            {/* Ambient glow */}

            <motion.div
              aria-hidden="true"
              animate={
                reducedMotion
                  ? {}
                  : {
                      scale: [1, 1.3, 1],
                      opacity: [0.3, 0.7, 0.3],
                    }
              }
              transition={{
                duration: 5,
                repeat: reducedMotion ? 0 : Infinity,
              }}
              className="pointer-events-none absolute h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]"
            />

            {/* Animated module core */}

            <div className="relative mb-10 flex h-40 w-40 items-center justify-center">

              <motion.div
                aria-hidden="true"
                animate={
                  reducedMotion
                    ? {}
                    : { rotate: 360 }
                }
                transition={{
                  duration: 20,
                  repeat: reducedMotion ? 0 : Infinity,
                  ease: "linear",
                }}
                className="absolute inset-0 rounded-full border border-dashed border-cyan-400/30"
              />

              <motion.div
                aria-hidden="true"
                animate={
                  reducedMotion
                    ? {}
                    : { rotate: -360 }
                }
                transition={{
                  duration: 15,
                  repeat: reducedMotion ? 0 : Infinity,
                  ease: "linear",
                }}
                className="absolute inset-3 rounded-full border border-cyan-400/10 border-t-cyan-300/70"
              />

              <motion.div
                animate={
                  reducedMotion
                    ? {}
                    : { y: [0, -6, 0] }
                }
                transition={{
                  duration: 4,
                  repeat: reducedMotion ? 0 : Infinity,
                  ease: "easeInOut",
                }}
                className="relative flex h-24 w-24 items-center justify-center rounded-[28px] border border-cyan-400/25 bg-[#0b1824] shadow-[0_0_40px_#00e5ff18]"
              >

                <PageIcon
                  size={43}
                  strokeWidth={1.5}
                  className="text-cyan-300"
                />

              </motion.div>

            </div>

            <span className="relative mb-5 rounded-full border border-cyan-400/15 bg-cyan-400/[0.04] px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-cyan-300">

              DEFECTRA WORKSPACE

            </span>

            <motion.h1
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.6,
              }}
              className="relative text-3xl font-semibold tracking-tight lg:text-5xl"
            >

              {currentPage.title}

            </motion.h1>

            <p className="relative mt-5 max-w-md text-sm leading-relaxed text-slate-400">

              {currentPage.description}

            </p>

            <p className="relative mt-3 text-xs text-slate-600">

              Workspace module under development

            </p>

            <MagneticButton
              onClick={() => handleNavigate("dashboard")}
              className="mt-8 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] px-6 py-4 text-xs font-medium text-cyan-300 hover:bg-cyan-400/10"
            >

              Return to Command Center

              <ArrowUpRight size={16} />

            </MagneticButton>

          </div>
        );
    }
  }

  return (
    <div className="relative flex min-h-dvh bg-[#060b13] text-white">

      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={onLogout}
      />

      <div className="relative min-w-0 flex-1 overflow-x-clip">

        {/* Global ambient lighting */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >

          <motion.div
            animate={
              reducedMotion
                ? {}
                : {
                    x: [0, -60, 0],
                    y: [0, 80, 0],
                  }
            }
            transition={{
              duration: 18,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.035] blur-[150px]"
          />

          <motion.div
            animate={
              reducedMotion
                ? {}
                : {
                    x: [0, 70, 0],
                    y: [0, -50, 0],
                  }
            }
            transition={{
              duration: 22,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="absolute left-0 top-[600px] h-[400px] w-[400px] rounded-full bg-blue-600/[0.035] blur-[150px]"
          />

        </div>

        <Header
          activePage={activePage}
          onNavigate={handleNavigate}
        />

        <main className="relative min-h-[calc(100dvh-88px)]">

          <AnimatePresence mode="wait" initial={true}>

            <motion.div
              key={activePage}
              initial={{
                opacity: reducedMotion ? 1 : 0,
              }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.15,
              }}
              className="mx-auto w-full max-w-[1800px] px-5 py-6 lg:px-8 lg:py-8"
            >

              <PageTransition title={currentPage.title}>

                {renderPage()}

              </PageTransition>

            </motion.div>

          </AnimatePresence>

        </main>

      </div>

    </div>
  );
}