import { useState } from "react";
import type { FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import axios from "axios";

import {
  ScanLine,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Layers3,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import ParticlesBackground from "@/components/ui/particles-bg";
import TiltCard from "@/components/ui/tilt-card";
import FeatureCard from "@/components/ui/feature-card";
import api from "@/services/api";

interface LoginProps {
  onLogin?: () => void;
  onRegister?: () => void;
}

export default function Login({
  onLogin,
  onRegister,
}: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const reducedMotion = useReducedMotion();

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading || success) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      if (!response.data.success || !response.data.token) {
        throw new Error("Invalid authentication response.");
      }

      sessionStorage.setItem(
        "defectra_token",
        response.data.token
      );

      sessionStorage.setItem(
        "defectra_user",
        JSON.stringify(response.data.user)
      );

      setSuccess(true);
      onLogin?.();

    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
          (err.response
            ? "Unable to sign in. Please try again."
            : "Unable to connect to the server.")
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-x-clip bg-[#030711] px-5 py-6 text-white sm:px-10 lg:px-16">

      {/* Interactive particle background */}
      <ParticlesBackground />

      {/* Cursor-responsive 3D login card */}
      <TiltCard className="z-10">

        <motion.div
          initial={
            reducedMotion
              ? false
              : { opacity: 0, y: 20, scale: 0.97 }
          }
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.8,
          }}
          className="relative grid w-full rounded-[32px] border border-cyan-400/20 bg-[#08111e]/90 shadow-[0_0_80px_#00e5ff12] backdrop-blur-xl lg:grid-cols-2"
        >

          {/* LEFT SIDE - INDUSTRIAL BRANDING */}
          <section className="relative hidden min-h-[580px] flex-col justify-between rounded-l-[32px] border-r border-white/10 bg-gradient-to-br from-[#0b2638] via-[#071521] to-[#030711] p-8 lg:flex">

            {/* Decorative grid */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-l-[32px] opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(#00e5ff20 1px, transparent 1px), linear-gradient(90deg, #00e5ff20 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
            />

            {/* Ambient lighting */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[80px]" />

            {/* Brand */}
            <div className="relative flex items-center gap-3">

              <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-3">
                <ScanLine
                  className="text-cyan-400"
                  size={26}
                />
              </div>

              <span className="text-xl font-bold tracking-[0.22em]">
                DEFECTRA
              </span>

            </div>

            {/* Animated inspection visualization */}
            <div className="relative flex flex-col items-center justify-center py-6">

              <div className="relative flex h-52 w-52 items-center justify-center">

                {/* Outer rotating ring */}
                <motion.div
                  animate={
                    reducedMotion
                      ? {}
                      : { rotate: 360 }
                  }
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute inset-0 rounded-full border border-dashed border-cyan-400/40"
                />

                {/* Inner rotating ring */}
                <motion.div
                  animate={
                    reducedMotion
                      ? {}
                      : { rotate: -360 }
                  }
                  transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute inset-5 rounded-full border border-cyan-400/20 border-t-cyan-400 border-b-cyan-400"
                />

                {/* Inner glow */}
                <div className="absolute inset-10 rounded-full border border-cyan-400/10 bg-cyan-400/5" />

                {/* Central vision icon */}
                <motion.div
                  animate={
                    reducedMotion
                      ? {}
                      : { scale: [1, 1.08, 1] }
                  }
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-cyan-400/30 bg-[#092a3c] shadow-[0_0_45px_#00e5ff33]"
                >
                  <ScanLine
                    size={55}
                    className="text-cyan-300"
                  />
                </motion.div>

                {/* Status nodes */}
                <div className="absolute left-0 top-1/2 h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_15px_#00e5ff]" />

                <div className="absolute right-0 top-1/2 h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_15px_#00e5ff]" />

                <div className="absolute left-1/2 top-0 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_15px_#22c55e]" />

              </div>

              {/* Inspection badge */}
              <div className="mt-5 flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2">

                <span className="h-2 w-2 rounded-full bg-cyan-400" />

                <span className="font-mono text-[10px] tracking-widest text-cyan-300">
                  INTELLIGENT QUALITY INSPECTION
                </span>

              </div>

            </div>

            {/* Branding content */}
            <div className="relative">

              <h1 className="text-3xl font-semibold leading-tight xl:text-4xl">
                Intelligence Behind

                <span className="block text-cyan-400">
                  Every Inspection.
                </span>
              </h1>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
                Transform industrial quality control through
                AI-powered defect detection and adaptive human
                inspection.
              </p>

              {/* Interactive feature cards */}
              <div className="relative z-30 mt-6 grid grid-cols-3 gap-3">

                <FeatureCard
                  icon={Cpu}
                  label="AI Vision"
                  description="Detects industrial surface anomalies using deep-learning features and generates visual anomaly heatmaps to highlight suspicious regions."
                />

                <FeatureCard
                  icon={ShieldCheck}
                  label="Quality Control"
                  description="Identifies defective products and supports consistent, data-driven industrial quality inspection through intelligent automated analysis."
                />

                <FeatureCard
                  icon={Layers3}
                  label="Human + AI"
                  description="Routes uncertain predictions to human inspectors, combining artificial intelligence with human judgment to help reduce unnecessary manual inspections."
                />

              </div>

            </div>

          </section>

          {/* RIGHT SIDE - LOGIN FORM */}
          <section className="relative flex min-w-0 flex-col justify-center rounded-[32px] px-7 py-8 sm:px-10 lg:rounded-l-none lg:px-12">

            {/* Mobile branding */}
            <div className="mb-6 flex items-center gap-3 lg:hidden">

              <ScanLine
                size={30}
                className="text-cyan-400"
              />

              <span className="font-bold tracking-[0.2em]">
                DEFECTRA
              </span>

            </div>

            {/* Login heading */}
            <div className="mb-6">

              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-1 font-mono text-[10px] tracking-widest text-cyan-300">
                INSPECTOR PORTAL
              </span>

              <h2 className="mt-5 text-3xl font-semibold tracking-tight xl:text-4xl">
                Welcome back.
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Sign in to your intelligent inspection workspace.
              </p>

            </div>

            {/* Authentication form */}
            <form
              onSubmit={handleLogin}
              className="space-y-4"
            >

              {/* Email */}
              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Email address
                </label>

                <div className="relative">

                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="you@company.com"
                    autoComplete="email"
                    required
                    disabled={loading || success}
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/10"
                  />

                </div>

              </div>

              {/* Password */}
              <div>

                <label
                  htmlFor="password"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={loading || success}
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-12 pr-12 text-sm outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/10"
                  />

                  {/* Password visibility */}
                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    aria-pressed={showPassword}
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-cyan-400"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>

              </div>

              {/* Authentication error */}
              {error && (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
                >
                  <AlertCircle
                    size={18}
                    className="shrink-0"
                  />

                  {error}

                </motion.div>
              )}

              {/* Authentication success */}
              {success && (
                <motion.div
                  role="status"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300"
                >
                  <CheckCircle2 size={18} />

                  Authentication successful.

                </motion.div>
              )}

              {/* Login button */}
              <motion.button
                whileHover={
                  reducedMotion
                    ? {}
                    : { scale: 1.02 }
                }
                whileTap={
                  reducedMotion
                    ? {}
                    : { scale: 0.98 }
                }
                type="submit"
                disabled={loading || success}
                className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 font-semibold text-[#03101a] shadow-[0_0_25px_#00e5ff22] transition hover:shadow-[0_0_35px_#00e5ff44] disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />

                    Authenticating...
                  </>
                ) : success ? (
                  <>
                    <CheckCircle2 size={20} />

                    Signed in
                  </>
                ) : (
                  <>
                    Sign in

                    <ArrowRight size={19} />
                  </>
                )}

              </motion.button>

            </form>

            {/* Registration link */}
            <div className="mt-6 text-center text-sm text-slate-400">

              New to Defectra?{" "}

              <button
                type="button"
                disabled={!onRegister}
                onClick={onRegister}
                className="font-medium text-cyan-400 transition hover:text-cyan-200 disabled:opacity-50"
              >
                Create an account
              </button>

            </div>

            {/* Footer */}
            <div className="mt-8 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-xs text-slate-500">

              <ShieldCheck size={15} />

              Defectra Inspection Workspace

            </div>

          </section>

        </motion.div>

      </TiltCard>

    </main>
  );
}