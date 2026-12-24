"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiLoader,
} from "react-icons/fi";
import { FaPizzaSlice } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { signIn } from "@/lib/auth-client";
import { clearCachedToken } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedNext = searchParams.get("next") || "/dashboard";
  const nextUrl =
    requestedNext.startsWith("/") && !requestedNext.startsWith("//")
      ? requestedNext
      : "/dashboard";
  const { refreshProfile } = useUserProfile();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      clearCachedToken();
      const res = await signIn.email({
        email: email.trim(),
        password,
      });

      if (res?.error) {
        setError(res.error.message || "Invalid email or password.");
        return;
      }

      await refreshProfile();
      toast.success("Welcome back to PizzaHub!");
      const safeNext = nextUrl.startsWith("/") ? nextUrl : "/dashboard";
      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setError(err?.message || "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      const safeNext = nextUrl.startsWith("/") ? nextUrl : "/dashboard";
      const res = await signIn.social({
        provider: "google",
        callbackURL: safeNext,
      });
      if (res?.error) {
        setError(res.error.message || "Google sign-in failed.");
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err?.message || "Unable to start Google sign-in.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-76px)] bg-[var(--surface-soft)] px-4 py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl lg:grid-cols-2">
        {/* Left Brand Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#e63924] via-[#c92519] to-[#7f1d1d] p-12 text-white lg:flex">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#ffb703]/25 blur-3xl" />
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <FaPizzaSlice size={24} />
              </div>
              <span className="text-2xl font-black tracking-tight">PizzaHub</span>
            </Link>

            <h1 className="mt-12 text-4xl font-black leading-tight">
              Welcome Back,
              <br />
              Pizza Lover.
            </h1>
            <p className="mt-4 text-sm leading-7 text-white/80">
              Sign in to browse local pizza shops, track your orders live, or
              manage your restaurant menu and incoming orders.
            </p>
          </div>

          <div className="relative z-10 overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=85"
              alt="Fresh pizza"
              className="h-56 w-full object-cover"
            />
          </div>
        </div>

        {/* Right Form */}
        <div className="p-7 sm:p-10 lg:p-12">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#e63924]">
              Account Access
            </span>
            <h2 className="mt-2 text-3xl font-black text-[var(--foreground)]">
              Sign In
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-[#e63924] hover:underline"
              >
                Create one now
              </Link>
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || submitting}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3.5 text-sm font-bold text-[var(--foreground)] transition hover:border-[#e63924] disabled:opacity-60"
          >
            {googleLoading ? (
              <FiLoader className="animate-spin" size={18} />
            ) : (
              <FcGoogle size={20} />
            )}
            Continue with Google
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--border)]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              or with email
            </span>
            <div className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-semibold text-[var(--foreground)]"
              >
                Email Address
              </label>
              <div className="relative">
                <FiMail
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-11 pr-4 text-sm text-[var(--foreground)] outline-none transition focus:border-[#e63924] focus:ring-4 focus:ring-red-500/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block text-sm font-semibold text-[var(--foreground)]"
              >
                Password
              </label>
              <div className="relative">
                <FiLock
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-11 pr-12 text-sm text-[var(--foreground)] outline-none transition focus:border-[#e63924] focus:ring-4 focus:ring-red-500/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="btn-primary w-full rounded-xl py-3.5 text-sm font-bold"
            >
              {submitting ? (
                <>
                  <FiLoader className="animate-spin" size={18} />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <FiArrowRight size={17} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <FiLoader className="animate-spin text-[#e63924]" size={28} />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
