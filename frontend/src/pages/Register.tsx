import { useState } from "react";
import type { FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import axios from "axios";

import {
  ScanLine,
  UserRound,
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
  Check,
  X,
} from "lucide-react";

import ParticlesBackground from "@/components/ui/particles-bg";
import TiltCard from "@/components/ui/tilt-card";
import FeatureCard from "@/components/ui/feature-card";
import api from "@/services/api";

interface RegisterProps {
  onRegister?: () => void;
  onLogin?: () => void;
}

export default function Register({
  onRegister,
  onLogin,
}: RegisterProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const reducedMotion = useReducedMotion();

  // Password strength indicators
  const passwordChecks = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "Uppercase and lowercase",
      valid: /[A-Z]/.test(password) && /[a-z]/.test(password),
    },
    {
      label: "Contains a number",
      valid: /\d/.test(password),
    },
    {
      label: "Contains a special character",
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const strength = passwordChecks.filter(
    (check) => check.valid
  ).length;

  const strengthLabels = [
    "Very weak",
    "Weak",
    "Fair",
    "Strong",
    "Very strong",
  ];

  const strengthColors = [
    "#ef4444",
    "#ef4444",
    "#f59e0b",
    "#22d3ee",
    "#22c55e",
  ];

  const passwordsMatch =
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const inputClass =
    "h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/10 disabled:opacity-60";

  async function handleRegister(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || success) return;

    setError("");

    if (!name.trim() || !email.trim() || !password) {
      setError("Please complete all required fields.");
      return;
    }

    if (name.trim().length > 100) {
      setError("Name cannot exceed 100 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password is too long. Please use a shorter password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      if (!response.data.success || !response.data.token) {
        throw new Error("Invalid registration response.");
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
      onRegister?.();

    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
          (err.response
            ? "Unable to create your account."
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

      <ParticlesBackground />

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
            duration: reducedMotion ? 0 : 0.6,
          }}
          className="relative grid w-full rounded-[32px] border border-cyan-400/20 bg-[#08111e]/90 shadow-[0_0_80px_#00e5ff12] backdrop-blur-xl lg:grid-cols-2"
        >

          {/* LEFT SIDE - BRANDING */}
          <section className="relative hidden min-h-[580px] flex-col justify-between rounded-l-[32px] border-r border-white/10 bg-gradient-to-br from-[#0b2638] via-[#071521] to-[#030711] p-8 lg:flex">

            {/* Decorative grid */}
            <div
              className="pointer-events-none absolute inset-0 rounded-l-[32px] opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(#00e5ff20 1px, transparent 1px), linear-gradient(90deg, #00e5ff20 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
            />

            {/* Ambient glow */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[80px]" />

            {/* Brand */}
            <div className="relative flex items-center gap-3">

              <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-3">
                <ScanLine
                  size={26}
                  className="text-cyan-400"
                />
              </div>

              <span className="text-xl font-bold tracking-[0.22em]">
                DEFECTRA
              </span>

            </div>

            {/* Animated registration visualization */}
            <div className="relative flex flex-col items-center justify-center py-6">

              <div className="relative flex h-52 w-52 items-center justify-center">

                {/* Outer ring */}
                <motion.div
                  animate={
                    reducedMotion ? {} : { rotate: 360 }
                  }
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute inset-0 rounded-full border border-dashed border-cyan-400/40"
                />

                {/* Inner ring */}
                <motion.div
                  animate={
                    reducedMotion ? {} : { rotate: -360 }
                  }
                  transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute inset-5 rounded-full border border-cyan-400/20 border-t-cyan-400 border-b-cyan-400"
                />

                <div className="absolute inset-10 rounded-full border border-cyan-400/10 bg-cyan-400/5" />

                {/* Central security icon */}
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
                  <ShieldCheck
                    size={55}
                    className="text-cyan-300"
                  />
                </motion.div>

                {/* Status nodes */}
                <div className="absolute left-0 top-1/2 h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_15px_#00e5ff]" />

                <div className="absolute right-0 top-1/2 h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_15px_#00e5ff]" />

                <div className="absolute left-1/2 top-0 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_15px_#22c55e]" />

              </div>

              {/* Badge */}
              <div className="mt-5 flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2">

                <span className="h-2 w-2 rounded-full bg-emerald-400" />

                <span className="font-mono text-[10px] tracking-widest text-cyan-300">
                  INSPECTOR ONBOARDING
                </span>

              </div>

            </div>

            {/* Branding content */}
            <div className="relative">

              <h1 className="text-3xl font-semibold leading-tight xl:text-4xl">
                A Smarter Way to

                <span className="block text-cyan-400">
                  Inspect Quality.
                </span>
              </h1>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
                Create your Defectra workspace and explore
                intelligent defect detection, automated analysis
                and adaptive human inspection.
              </p>

              {/* Animated feature cards */}
              <div className="relative z-30 mt-6 grid grid-cols-3 gap-3">

                <FeatureCard
                  icon={Cpu}
                  label="AI Vision"
                  description="Detects industrial surface anomalies using deep-learning features and visual anomaly heatmaps."
                />

                <FeatureCard
                  icon={ShieldCheck}
                  label="Quality Control"
                  description="Supports consistent industrial quality inspection through automated defect analysis."
                />

                <FeatureCard
                  icon={Layers3}
                  label="Human + AI"
                  description="Combines automated inspection with human judgment for uncertain predictions."
                />

              </div>

            </div>

          </section>

          {/* RIGHT SIDE - REGISTRATION FORM */}
          <section className="relative flex min-w-0 flex-col justify-center rounded-[32px] px-6 py-7 sm:px-10 lg:rounded-l-none lg:px-10">

            {/* Mobile branding */}
            <div className="mb-5 flex items-center gap-3 lg:hidden">

              <ScanLine
                size={30}
                className="text-cyan-400"
              />

              <span className="font-bold tracking-[0.2em]">
                DEFECTRA
              </span>

            </div>

            {/* Registration heading */}
            <div className="mb-5">

              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-1 font-mono text-[10px] tracking-widest text-cyan-300">
                JOIN DEFECTRA
              </span>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                Create your account.
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Begin your intelligent inspection journey.
              </p>

            </div>

            <form
              onSubmit={handleRegister}
              className="space-y-3"
            >

              {/* Full name */}
              <div>

                <label
                  htmlFor="name"
                  className="mb-1.5 block text-sm text-slate-300"
                >
                  Full name
                </label>

                <div className="relative">

                  <UserRound
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(event) =>
                      setName(event.target.value)
                    }
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={100}
                    required
                    disabled={loading || success}
                    className={inputClass}
                  />

                </div>

              </div>

              {/* Email */}
              <div>

                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm text-slate-300"
                >
                  Email address
                </label>

                <div className="relative">

                  <Mail
                    size={17}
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
                    maxLength={254}
                    required
                    disabled={loading || success}
                    className={inputClass}
                  />

                </div>

              </div>

              {/* Password */}
              <div>

                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm text-slate-300"
                >
                  Password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="Create a password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    disabled={loading || success}
                    className={`${inputClass} !pr-12`}
                  />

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
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>

                {/* Animated password strength indicator */}
                {password.length > 0 && (

                  <motion.div
                    initial={{
                      opacity: 0,
                      y: reducedMotion ? 0 : -5,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    className="mt-3"
                  >

                    <div className="flex gap-1.5">

                      {[1, 2, 3, 4].map((level) => (

                        <motion.div
                          key={level}
                          animate={{
                            backgroundColor:
                              strength >= level
                                ? strengthColors[strength]
                                : "#ffffff12",
                          }}
                          transition={{
                            duration: reducedMotion ? 0 : 0.25,
                          }}
                          className="h-1 flex-1 rounded-full"
                        />

                      ))}

                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px]">

                      <span className="text-slate-500">
                        Password strength
                      </span>

                      <span
                        style={{
                          color: strengthColors[strength],
                        }}
                        className="font-medium"
                      >
                        {strengthLabels[strength]}
                      </span>

                    </div>

                    {/* Password recommendations */}
                    <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1">

                      {passwordChecks.map((check) => (

                        <div
                          key={check.label}
                          className={`flex items-center gap-1.5 text-[10px] ${
                            check.valid
                              ? "text-emerald-400"
                              : "text-slate-500"
                          }`}
                        >

                          {check.valid ? (
                            <Check size={12} className="shrink-0" />
                          ) : (
                            <X size={12} className="shrink-0" />
                          )}

                          {check.label}

                        </div>

                      ))}

                    </div>

                  </motion.div>

                )}

              </div>

              {/* Confirm password */}
              <div>

                <label
                  htmlFor="confirmPassword"
                  className="mb-1.5 block text-sm text-slate-300"
                >
                  Confirm password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="confirmPassword"
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                    disabled={loading || success}
                    className={`${inputClass} !pr-12 ${
                      confirmPassword
                        ? passwordsMatch
                          ? "!border-emerald-400/50"
                          : "!border-red-400/50"
                        : ""
                    }`}
                  />

                  <button
                    type="button"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                    aria-pressed={showConfirmPassword}
                    onClick={() =>
                      setShowConfirmPassword(
                        !showConfirmPassword
                      )
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-cyan-400"
                  >

                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}

                  </button>

                </div>

                {/* Password matching feedback */}
                {confirmPassword.length > 0 && (

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`mt-1.5 flex items-center gap-1.5 text-[11px] ${
                      passwordsMatch
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >

                    {passwordsMatch ? (
                      <>
                        <CheckCircle2 size={13} />
                        Passwords match
                      </>
                    ) : (
                      <>
                        <AlertCircle size={13} />
                        Passwords do not match
                      </>
                    )}

                  </motion.div>

                )}

              </div>

              {/* Error message */}
              {error && (

                <motion.div
                  role="alert"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300"
                >

                  <AlertCircle
                    size={17}
                    className="shrink-0"
                  />

                  {error}

                </motion.div>

              )}

              {/* Success message */}
              {success && (

                <motion.div
                  role="status"
                  initial={{
                    opacity: 0,
                    scale: reducedMotion ? 1 : 0.95,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300"
                >

                  <CheckCircle2 size={18} />

                  Account created successfully.

                </motion.div>

              )}

              {/* Create account button */}
              <motion.button
                type="submit"
                disabled={loading || success}
                whileHover={
                  reducedMotion ? {} : { scale: 1.02 }
                }
                whileTap={
                  reducedMotion ? {} : { scale: 0.98 }
                }
                className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 font-semibold text-[#03101a] shadow-[0_0_25px_#00e5ff22] transition hover:shadow-[0_0_35px_#00e5ff44] disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />

                    Creating account...
                  </>
                ) : success ? (
                  <>
                    <CheckCircle2 size={20} />

                    Account created
                  </>
                ) : (
                  <>
                    Create account

                    <ArrowRight size={19} />
                  </>
                )}

              </motion.button>

            </form>

            {/* Login link */}
            <div className="mt-5 text-center text-sm text-slate-400">

              Already have an account?{" "}

              <button
                type="button"
                onClick={onLogin}
                disabled={!onLogin}
                className="font-medium text-cyan-400 transition hover:text-cyan-200 disabled:opacity-50"
              >
                Sign in
              </button>

            </div>

            {/* Footer */}
            <div className="mt-5 flex items-center justify-center gap-2 border-t border-white/10 pt-4 text-xs text-slate-500">

              <ShieldCheck size={15} />

              Defectra Inspection Workspace

            </div>

          </section>

        </motion.div>

      </TiltCard>

    </main>
  );
}