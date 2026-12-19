import { useEffect, useRef, useState } from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  Search,
  ScanLine,
  ChevronRight,
  Command,
  ArrowUpRight,
  LayoutDashboard,
  ScanSearch,
  History,
  ClipboardCheck,
  ChartNoAxesCombined,
  Sparkles,
  Settings,
  Clock3,
  X,
  CornerDownLeft,
} from "lucide-react";

import type { DashboardPage } from "./Sidebar";

interface HeaderProps {
  activePage: DashboardPage;
  onNavigate: (page: DashboardPage) => void;
}

const commands = [
  {
    id: "dashboard",
    title: "Command Center",
    description: "Overview and inspection statistics",
    icon: LayoutDashboard,
    category: "Workspace",
  },
  {
    id: "inspection",
    title: "New Inspection",
    description: "Upload and analyze a product",
    icon: ScanSearch,
    category: "Workspace",
  },
  {
    id: "history",
    title: "Inspection History",
    description: "Explore previous inspection records",
    icon: History,
    category: "Workspace",
  },
  {
    id: "review",
    title: "Human Review",
    description: "Review uncertain AI predictions",
    icon: ClipboardCheck,
    category: "Workspace",
  },
  {
    id: "analytics",
    title: "Model Analytics",
    description: "Explore machine learning performance",
    icon: ChartNoAxesCombined,
    category: "Intelligence",
  },
  {
    id: "copilot",
    title: "Defectra Copilot",
    description: "Intelligent quality control assistant",
    icon: Sparkles,
    category: "Intelligence",
  },
  {
    id: "settings",
    title: "Settings",
    description: "Manage workspace preferences",
    icon: Settings,
    category: "Preferences",
  },
] as const;

export default function Header({
  activePage,
  onNavigate,
}: HeaderProps) {
  const [now, setNow] = useState(new Date());

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [query, setQuery] = useState("");

  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const inputRef = useRef<HTMLInputElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const reducedMotion = useReducedMotion();

  const currentPage = commands.find(
    (item) => item.id === activePage
  );

  const filteredCommands = commands.filter(
    (item) =>
      `${item.title} ${item.description} ${item.category}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );

  // Live system clock
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  function openSearch() {
    setQuery("");
    setSelectedIndex(0);
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
    triggerRef.current?.focus();
  }

  function navigateTo(page: DashboardPage) {
    closeSearch();
    onNavigate(page);
  }

  // Global keyboard shortcut
  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        setSearchOpen((previous) => !previous);
        setQuery("");
        setSelectedIndex(0);
      }

      if (event.key === "Escape") {
        setSearchOpen(false);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener(
      "keydown",
      handleShortcut
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleShortcut
      );
    };
  }, []);

  // Focus the command input
  useEffect(() => {
    if (!searchOpen) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  // Prevent background scrolling
  useEffect(() => {
    if (!searchOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [searchOpen]);

  // Scroll selected command into view
  useEffect(() => {
    if (!searchOpen) return;

    document
      .getElementById(
        `command-item-${selectedIndex}`
      )
      ?.scrollIntoView({
        block: "nearest",
      });
  }, [selectedIndex, searchOpen]);

  const formattedTime = now.toLocaleTimeString(
    "en-IN",
    {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }
  );

  const formattedDate = now.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  return (
    <>
      {/* Main command bar */}
      <header className="sticky top-0 z-30 flex min-h-[88px] items-center justify-between gap-4 border-b border-white/[0.06] bg-[#070d17]/95 px-5 backdrop-blur-xl lg:px-8">

        {/* Breadcrumb navigation */}
        <div className="min-w-0">

          <div className="flex items-center gap-2 text-[11px] text-slate-500">

            <span>Workspace</span>

            <ChevronRight size={12} />

            <span className="truncate text-slate-400">
              {currentPage?.category}
            </span>

          </div>

          <AnimatePresence mode="wait">

            <motion.h2
              key={activePage}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 6 }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: reducedMotion ? 0 : -6,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.15,
              }}
              className="mt-1 truncate text-xl font-semibold tracking-tight text-slate-100"
            >

              {currentPage?.title ||
                "Command Center"}

            </motion.h2>

          </AnimatePresence>

        </div>

        {/* Right command controls */}
        <div className="flex shrink-0 items-center gap-3 lg:gap-5">

          {/* Search trigger */}
          <motion.button
            ref={triggerRef}
            type="button"
            aria-label="Open command search"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            onClick={openSearch}
            whileTap={
              reducedMotion
                ? {}
                : { scale: 0.97 }
            }
            className="group flex h-10 items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 text-slate-400 transition hover:border-cyan-400/30 hover:bg-cyan-400/[0.04]"
          >

            <Search
              size={17}
              className="transition group-hover:text-cyan-300"
            />

            <span className="hidden text-xs xl:block">
              Search anything...
            </span>

            <span className="hidden items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-slate-500 xl:flex">

              Ctrl + K

            </span>

          </motion.button>

          {/* Live clock */}
          <div className="hidden items-center gap-3 border-l border-white/[0.08] pl-5 xl:flex">

            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.025]">

              <Clock3
                size={17}
                className="text-slate-400"
              />

            </div>

            <div>

              <p className="font-mono text-sm tabular-nums tracking-wider text-slate-200">
                {formattedTime}
              </p>

              <p className="mt-1 text-[10px] text-slate-500">
                {formattedDate}
              </p>

            </div>

          </div>

          {/* Quick inspection action */}
          <motion.button
            type="button"
            aria-label="Start new inspection"
            onClick={() =>
              onNavigate("inspection")
            }
            whileHover={
              reducedMotion
                ? {}
                : { y: -2 }
            }
            whileTap={
              reducedMotion
                ? {}
                : { scale: 0.97 }
            }
            className="group relative flex h-10 items-center gap-2 overflow-hidden rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 text-cyan-300 transition hover:bg-cyan-400/15 lg:px-4"
          >

            <ScanLine
              size={18}
              className="shrink-0"
            />

            <span className="hidden whitespace-nowrap text-xs font-semibold sm:block">
              New Inspection
            </span>

            <ArrowUpRight
              size={15}
              className="hidden transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 lg:block"
            />

          </motion.button>

        </div>

      </header>

      {/* Command palette overlay */}
      <AnimatePresence>

        {searchOpen && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.18,
            }}
            onClick={closeSearch}
            className="fixed inset-0 z-[100] flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-md"
          >

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Defectra command palette"
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      scale: 0.96,
                      y: -15,
                    }
              }
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: reducedMotion ? 1 : 0.98,
                y: reducedMotion ? 0 : -8,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.2,
                ease: "easeOut",
              }}
              onClick={(event) =>
                event.stopPropagation()
              }
              className="relative flex max-h-[75dvh] w-full max-w-[620px] flex-col overflow-hidden rounded-3xl border border-cyan-400/15 bg-[#0c1421] shadow-[0_30px_100px_#00000080]"
            >

              {/* Top accent */}
              <div className="absolute left-10 right-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />

              {/* Command search input */}
              <div className="flex items-center gap-4 border-b border-white/[0.07] px-5 py-5">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.06]">

                  <Search
                    size={21}
                    className="text-cyan-300"
                  />

                </div>

                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSelectedIndex(0);
                  }}
                  aria-label="Search workspace commands"
                  placeholder="Where would you like to go?"
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();

                      setSelectedIndex((previous) =>
                        Math.min(
                          previous + 1,
                          Math.max(
                            0,
                            filteredCommands.length - 1
                          )
                        )
                      );
                    }

                    if (event.key === "ArrowUp") {
                      event.preventDefault();

                      setSelectedIndex((previous) =>
                        Math.max(0, previous - 1)
                      );
                    }

                    if (event.key === "Enter") {
                      event.preventDefault();

                      const selected =
                        filteredCommands[selectedIndex];

                      if (selected) {
                        navigateTo(selected.id);
                      }
                    }

                    if (event.key === "Tab") {
                      event.preventDefault();
                    }
                  }}
                  className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />

                <button
                  type="button"
                  aria-label="Close command palette"
                  onClick={closeSearch}
                  className="rounded-lg border border-white/[0.08] p-2 text-slate-500 transition hover:text-white"
                >

                  <X size={16} />

                </button>

              </div>

              {/* Search results */}
              <div className="min-h-0 flex-1 overflow-y-auto p-3">

                <p className="mb-3 px-3 pt-2 font-mono text-[10px] tracking-[0.18em] text-slate-500">

                  {query
                    ? "SEARCH RESULTS"
                    : "QUICK NAVIGATION"}

                </p>

                {filteredCommands.length === 0 && (

                  <div className="py-12 text-center">

                    <Search
                      size={30}
                      className="mx-auto mb-4 text-slate-600"
                    />

                    <p className="text-sm text-slate-300">
                      No matching commands
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Try searching for another page.
                    </p>

                  </div>

                )}

                {filteredCommands.map(
                  (item, index) => {
                    const Icon = item.icon;

                    const selected =
                      index === selectedIndex;

                    return (

                      <button
                        key={item.id}
                        id={`command-item-${index}`}
                        type="button"
                        onMouseEnter={() =>
                          setSelectedIndex(index)
                        }
                        onClick={() =>
                          navigateTo(item.id)
                        }
                        className={`relative mb-1 flex w-full items-center gap-4 rounded-xl p-3 text-left transition-colors ${
                          selected
                            ? "bg-cyan-400/[0.07]"
                            : "hover:bg-white/[0.03]"
                        }`}
                      >

                        {selected && (

                          <motion.div
                            layoutId="command-selection"
                            transition={{
                              duration:
                                reducedMotion
                                  ? 0
                                  : 0.15,
                            }}
                            className="pointer-events-none absolute inset-0 rounded-xl border border-cyan-400/20"
                          />

                        )}

                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                            selected
                              ? "border-cyan-400/20 bg-cyan-400/[0.08] text-cyan-300"
                              : "border-white/[0.06] bg-white/[0.025] text-slate-400"
                          }`}
                        >

                          <Icon size={19} />

                        </div>

                        <div className="min-w-0 flex-1">

                          <p className="text-sm font-medium text-slate-200">
                            {item.title}
                          </p>

                          <p className="mt-1 truncate text-[11px] text-slate-500">
                            {item.description}
                          </p>

                        </div>

                        {selected && (

                          <CornerDownLeft
                            size={16}
                            className="shrink-0 text-cyan-400"
                          />

                        )}

                      </button>

                    );
                  }
                )}

              </div>

              {/* Keyboard shortcut footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-white/[0.015] px-5 py-4">

                <div className="flex items-center gap-4 text-[10px] text-slate-500">

                  <span className="flex items-center gap-2">

                    <kbd className="rounded border border-white/10 px-1.5 py-1">
                      ↑ ↓
                    </kbd>

                    Navigate

                  </span>

                  <span className="flex items-center gap-2">

                    <kbd className="rounded border border-white/10 px-1.5 py-1">
                      Enter
                    </kbd>

                    Select

                  </span>

                  <span className="flex items-center gap-2">

                    <kbd className="rounded border border-white/10 px-1.5 py-1">
                      Esc
                    </kbd>

                    Close

                  </span>

                </div>

                <div className="flex items-center gap-2 text-[10px] tracking-wider text-cyan-400/70">

                  <Command size={12} />

                  DEFECTRA COMMAND

                </div>

              </div>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

    </>
  );
}