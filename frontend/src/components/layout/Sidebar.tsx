import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ScanLine,
  LayoutDashboard,
  ScanSearch,
  History,
  ClipboardCheck,
  ChartNoAxesCombined,
  Sparkles,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Activity,
  ChevronRight,
} from "lucide-react";

import api from "@/services/api";

export type DashboardPage =
  | "dashboard"
  | "inspection"
  | "history"
  | "review"
  | "analytics"
  | "copilot"
  | "settings";

interface SidebarProps {
  activePage: DashboardPage;
  onNavigate: (page: DashboardPage) => void;
  onLogout: () => void;
}

const navigationGroups = [
  {
    title: "WORKSPACE",
    items: [
      {
        id: "dashboard",
        label: "Command Center",
        icon: LayoutDashboard,
      },
      {
        id: "inspection",
        label: "New Inspection",
        icon: ScanSearch,
      },
      {
        id: "history",
        label: "Inspection History",
        icon: History,
      },
      {
        id: "review",
        label: "Human Review",
        icon: ClipboardCheck,
      },
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      {
        id: "analytics",
        label: "Model Analytics",
        icon: ChartNoAxesCombined,
      },
      {
        id: "copilot",
        label: "Defectra Copilot",
        icon: Sparkles,
      },
    ],
  },
  {
    title: "PREFERENCES",
    items: [
      {
        id: "settings",
        label: "Settings",
        icon: Settings,
      },
    ],
  },
] as const;

function getUser() {
  try {
    return JSON.parse(
      sessionStorage.getItem("defectra_user") || "{}"
    );
  } catch {
    return {};
  }
}

export default function Sidebar({
  activePage,
  onNavigate,
  onLogout,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const [hoveredItem, setHoveredItem] =
    useState<string | null>(null);

  const [engineStatus, setEngineStatus] = useState<
    "checking" | "online" | "offline"
  >("checking");

  const reducedMotion = useReducedMotion();

  const user = getUser();

  const userName = user.name || "Inspector";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word: string) => word[0]?.toUpperCase())
    .join("");

  // Check the actual ML API connection
  useEffect(() => {
    let mounted = true;
    let checking = false;

    async function checkEngine() {
      if (checking) return;

      checking = true;

      try {
        const response = await api.get("/ml/health");

        const data = response.data;
        const health = data.data || data;

        const healthy =
          health.model_loaded === true &&
          health.status === "healthy";

        if (mounted) {
          setEngineStatus(
            healthy ? "online" : "offline"
          );
        }
      } catch {
        if (mounted) {
          setEngineStatus("offline");
        }
      } finally {
        checking = false;
      }
    }

    checkEngine();

    const interval = window.setInterval(
      checkEngine,
      30000
    );

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const statusColor =
    engineStatus === "online"
      ? "bg-emerald-400"
      : engineStatus === "offline"
        ? "bg-red-400"
        : "bg-amber-400";

  const statusText =
    engineStatus === "online"
      ? "Engine operational"
      : engineStatus === "offline"
        ? "Engine unavailable"
        : "Checking connection";

  return (
    <motion.aside
      initial={false}
      animate={{
        width: collapsed ? 84 : 272,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.28,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="sticky top-0 z-40 flex h-dvh shrink-0 flex-col border-r border-white/[0.07] bg-[#080e18] text-white"
    >

      {/* Decorative top accent */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      {/* Brand header */}
      <div className="relative flex h-[88px] shrink-0 items-center gap-3 border-b border-white/[0.06] px-5">

        <motion.div
          whileHover={
            reducedMotion ? {} : { rotate: 8 }
          }
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/[0.07]"
        >

          <ScanLine
            size={25}
            strokeWidth={1.8}
            className="text-cyan-300"
          />

          <div className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[#080e18] bg-cyan-400" />

        </motion.div>

        <AnimatePresence initial={false}>

          {!collapsed && (

            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="min-w-0 whitespace-nowrap"
            >

              <h1 className="text-[17px] font-bold tracking-[0.18em]">
                DEFECTRA
              </h1>

              <p className="mt-1 font-mono text-[9px] tracking-[0.14em] text-slate-500">
                INDUSTRIAL INTELLIGENCE
              </p>

            </motion.div>

          )}

        </AnimatePresence>

        {/* Collapse button */}
        <button
          type="button"
          aria-label={
            collapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-1/2 z-50 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-[#142130] text-slate-400 transition hover:border-cyan-400/40 hover:text-cyan-300"
        >

          {collapsed ? (
            <ChevronsRight size={14} />
          ) : (
            <ChevronsLeft size={14} />
          )}

        </button>

      </div>

      {/* Navigation */}
      <nav
        aria-label="Dashboard navigation"
        className="relative flex-1 overflow-y-auto overflow-x-hidden px-3 py-6"
      >

        {navigationGroups.map((group) => (

          <div
            key={group.title}
            className="mb-7"
          >

            {/* Group heading */}
            <div className="mb-3 flex h-4 items-center px-3">

              {collapsed ? (

                <div className="h-px w-full bg-white/[0.07]" />

              ) : (

                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="whitespace-nowrap font-mono text-[10px] font-medium tracking-[0.18em] text-slate-500"
                >
                  {group.title}
                </motion.span>

              )}

            </div>

            <div className="space-y-1.5">

              {group.items.map((item) => {
                const Icon = item.icon;

                const active =
                  activePage === item.id;

                const isCopilot =
                  item.id === "copilot";

                return (

                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() =>
                      setHoveredItem(item.id)
                    }
                    onMouseLeave={() =>
                      setHoveredItem(null)
                    }
                  >

                    <motion.button
                      type="button"
                      title={
                        collapsed
                          ? item.label
                          : undefined
                      }
                      aria-label={item.label}
                      aria-current={
                        active ? "page" : undefined
                      }
                      onClick={() =>
                        onNavigate(item.id)
                      }
                      whileTap={
                        reducedMotion
                          ? {}
                          : { scale: 0.97 }
                      }
                      className={`relative flex h-[48px] w-full items-center gap-3 rounded-xl text-left transition-colors ${
                        collapsed
                          ? "justify-center"
                          : "px-3"
                      } ${
                        active
                          ? "text-cyan-300"
                          : "text-slate-400 hover:bg-white/[0.035] hover:text-slate-100"
                      }`}
                    >

                      {/* Shared animated active background */}
                      {active && (

                        <motion.div
                          layoutId="sidebar-active-background"
                          transition={{
                            duration: reducedMotion
                              ? 0
                              : 0.25,
                          }}
                          className="absolute inset-0 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.07]"
                        />

                      )}

                      {/* Sliding active indicator */}
                      {active && (

                        <motion.div
                          layoutId="sidebar-active-indicator"
                          transition={{
                            duration: reducedMotion
                              ? 0
                              : 0.25,
                          }}
                          className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-cyan-400 shadow-[0_0_12px_#00e5ff66]"
                        />

                      )}

                      {/* Icon */}
                      <motion.div
                        animate={{
                          scale:
                            hoveredItem === item.id &&
                            !reducedMotion
                              ? 1.12
                              : 1,
                        }}
                        transition={{ duration: 0.15 }}
                        className={`relative z-10 shrink-0 ${
                          isCopilot
                            ? "text-violet-400"
                            : ""
                        }`}
                      >

                        <Icon
                          size={20}
                          strokeWidth={1.7}
                        />

                      </motion.div>

                      {/* Navigation label */}
                      <AnimatePresence initial={false}>

                        {!collapsed && (

                          <motion.span
                            initial={{
                              opacity: 0,
                              x: -5,
                            }}
                            animate={{
                              opacity: 1,
                              x: 0,
                            }}
                            exit={{ opacity: 0 }}
                            transition={{
                              duration: 0.12,
                            }}
                            className="relative z-10 flex-1 whitespace-nowrap text-[13px] font-medium"
                          >
                            {item.label}
                          </motion.span>

                        )}

                      </AnimatePresence>

                      {/* Active arrow */}
                      {!collapsed && active && (

                        <ChevronRight
                          size={14}
                          className="relative z-10 shrink-0 text-cyan-400/70"
                        />

                      )}

                    </motion.button>

                  </div>

                );
              })}

            </div>

          </div>

        ))}

      </nav>

      {/* ML engine status */}
      <div className="shrink-0 px-3 pb-4">

        <div
          title={statusText}
          className={`relative rounded-2xl border border-white/[0.06] bg-white/[0.025] ${
            collapsed ? "p-3" : "p-4"
          }`}
        >

          <div
            className={`flex items-center ${
              collapsed
                ? "justify-center"
                : "gap-3"
            }`}
          >

            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04]">

              <Activity
                size={17}
                className={
                  engineStatus === "online"
                    ? "text-emerald-400"
                    : "text-slate-400"
                }
              />

              <span
                className={`absolute right-0 top-0 h-2 w-2 rounded-full ${statusColor}`}
              >

                {engineStatus === "online" &&
                  !reducedMotion && (

                    <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60" />

                  )}

              </span>

            </div>

            {!collapsed && (

              <div className="min-w-0">

                <p className="whitespace-nowrap text-xs font-medium text-slate-200">
                  Vision Engine
                </p>

                <p className="mt-1 whitespace-nowrap text-[10px] text-slate-500">
                  {statusText}
                </p>

              </div>

            )}

          </div>

          {!collapsed && (

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 font-mono text-[9px] tracking-wider text-slate-500">

              <span>PATCHCORE</span>

              <span>CPU MODE</span>

            </div>

          )}

        </div>

      </div>

      {/* Inspector profile */}
      <div className="shrink-0 border-t border-white/[0.07] p-4">

        <div
          className={`flex items-center ${
            collapsed
              ? "flex-col gap-4"
              : "gap-3"
          }`}
        >

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-[#102635] text-sm font-semibold text-cyan-300">

            {initials || "IN"}

          </div>

          {!collapsed && (

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-medium text-slate-200">
                {userName}
              </p>

              <p className="mt-1 truncate text-[11px] capitalize text-slate-500">
                {user.role || "Inspector"}
              </p>

            </div>

          )}

          <button
            type="button"
            title="Logout"
            aria-label="Logout"
            onClick={onLogout}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
          >

            <LogOut size={17} />

          </button>

        </div>

      </div>

    </motion.aside>
  );
}