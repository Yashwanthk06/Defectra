import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import axios from "axios";

import {
  ScanLine,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import IndustrialIntro from "@/components/cinematic/IndustrialIntro";
import DashboardLayout from "@/components/layout/DashboardLayout";

import Login from "@/pages/Login";
import Register from "@/pages/Register";

import api from "@/services/api";

type Page =
  | "intro"
  | "checking"
  | "login"
  | "register"
  | "dashboard";

export default function App() {
  const reducedMotion = useReducedMotion();

  const [page, setPage] =
    useState<Page>("intro");

  const [sessionError, setSessionError] =
    useState("");

  // Complete the cinematic introduction
  const handleIntroComplete = useCallback(() => {
    const token = sessionStorage.getItem(
      "defectra_token"
    );

    setPage(token ? "checking" : "login");
  }, []);

  // Navigate after successful login or registration
  const handleAuthentication = useCallback(() => {
    setPage("dashboard");
  }, []);

  // Clear authentication on logout
  const handleLogout = useCallback(() => {
    sessionStorage.removeItem("defectra_token");
    sessionStorage.removeItem("defectra_user");

    setSessionError("");
    setPage("login");
  }, []);

  // Verify existing authentication session
  useEffect(() => {
    if (page !== "checking") return;

    const controller = new AbortController();

    async function verifySession() {
      try {
        const response = await api.get(
          "/auth/me",
          {
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        if (
          response.data.success &&
          response.data.user
        ) {
          sessionStorage.setItem(
            "defectra_user",
            JSON.stringify(response.data.user)
          );

          setSessionError("");
          setPage("dashboard");
        } else {
          handleLogout();
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401
        ) {
          handleLogout();
          return;
        }

        setSessionError(
          "Unable to verify your session. Please sign in again."
        );

        setPage("login");
      }
    }

    verifySession();

    return () => controller.abort();
  }, [page, handleLogout]);

  return (
    <div className="relative min-h-dvh bg-[#030711] text-white">

      <AnimatePresence
        mode="wait"
        initial={false}
      >

        <motion.div
          key={page}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reducedMotion
              ? 0
              : page === "intro"
                ? 0.5
                : 0.2,
            ease: "easeInOut",
          }}
          className="min-h-dvh bg-[#030711]"
        >

          {/* Cinematic introduction */}
          {page === "intro" && (

            <IndustrialIntro
              onComplete={handleIntroComplete}
            />

          )}

          {/* Session verification */}
          {page === "checking" && (

            <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#030711]">

              <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />

              <div className="relative flex h-24 w-24 items-center justify-center">

                <motion.div
                  animate={
                    reducedMotion
                      ? {}
                      : { rotate: 360 }
                  }
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute inset-0 rounded-full border border-cyan-400/10 border-t-cyan-400"
                />

                <ScanLine
                  size={42}
                  className="text-cyan-300"
                />

              </div>

              <h2 className="relative mt-7 text-xl font-semibold tracking-[0.15em]">

                DEFECTRA

              </h2>

              <div className="relative mt-4 flex items-center gap-2 text-xs text-slate-400">

                <LoaderCircle
                  size={14}
                  className={
                    reducedMotion
                      ? ""
                      : "animate-spin"
                  }
                />

                Verifying workspace session...

              </div>

            </div>

          )}

          {/* Login */}
          {page === "login" && (

            <>

              {sessionError && (

                <div
                  role="alert"
                  className="fixed left-1/2 top-4 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border border-amber-400/20 bg-[#201b14] p-4 text-xs text-amber-300"
                >

                  <AlertCircle
                    size={18}
                    className="shrink-0"
                  />

                  {sessionError}

                </div>

              )}

              <Login
                onLogin={() => {
                  setSessionError("");
                  handleAuthentication();
                }}
                onRegister={() => {
                  setSessionError("");
                  setPage("register");
                }}
              />

            </>

          )}

          {/* Registration */}
          {page === "register" && (

            <Register
              onRegister={handleAuthentication}
              onLogin={() => setPage("login")}
            />

          )}

          {/* Authenticated dashboard */}
          {page === "dashboard" && (

            <DashboardLayout
              onLogout={handleLogout}
            />

          )}

        </motion.div>

      </AnimatePresence>

    </div>
  );
}