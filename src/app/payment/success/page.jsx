"use client";

import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FiCheckCircle,
  FiLoader,
  FiAlertCircle,
  FiClock,
  FiArrowRight,
  FiRefreshCw,
} from "react-icons/fi";
import { apiPost } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const { profile, loading: authLoading, refreshProfile } = useUserProfile();

  const [state, setState] = useState("verifying"); // verifying | verified | pending | error
  const [message, setMessage] = useState(
    "Verifying your payment directly with Stripe..."
  );

  const verifyPayment = useCallback(async () => {
    if (!sessionId) {
      setState("error");
      setMessage("Missing Stripe Checkout Session ID in URL.");
      return;
    }

    setState("verifying");
    setMessage("Verifying your payment directly with Stripe...");

    try {
      const res = await apiPost("/api/stripe/verify-payment", { sessionId });
      if (res?.data?.verified) {
        await refreshProfile();
        setState("verified");
        setMessage(
          res.message ||
            "Your one-time Vendor Premium payment is verified and active!"
        );
      } else {
        setState("pending");
        setMessage(
          res?.message ||
            "Your payment is still processing. Please retry verification in a moment."
        );
      }
    } catch (err) {
      setState("error");
      setMessage(
        err?.message ||
          "Could not verify payment right now. If you were charged, please try again."
      );
    }
  }, [sessionId, refreshProfile]);

  const autoVerifiedRef = useRef("");

  useEffect(() => {
    if (authLoading) return;
    const rafId = requestAnimationFrame(() => {
      if (!profile) {
        setState("error");
        setMessage("Please sign in to your vendor account to verify payment.");
        return;
      }
      const key = `${profile.id}:${sessionId}`;
      if (autoVerifiedRef.current === key) return;
      autoVerifiedRef.current = key;
      verifyPayment();
    });
    return () => cancelAnimationFrame(rafId);
  }, [authLoading, profile, sessionId, verifyPayment]);

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-[var(--surface-soft)] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-2xl sm:p-10">
        {state === "verifying" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff0e9] text-[#e63924] dark:bg-[#2f1814]">
              <FiLoader size={30} className="animate-spin" />
            </div>
            <h1 className="mt-6 text-2xl font-black">Verifying Payment</h1>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {message}
            </p>
          </>
        )}

        {state === "verified" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <FiCheckCircle size={32} />
            </div>
            <h1 className="mt-6 text-3xl font-black text-[var(--foreground)]">
              Premium Activated!
            </h1>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {message}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/dashboard/vendor/products/new"
                className="btn-primary rounded-xl px-6 py-3.5 text-sm font-bold"
              >
                Add Your First Pizza
                <FiArrowRight size={16} />
              </Link>
              <Link
                href="/dashboard/vendor/premium"
                className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] px-6 py-3.5 text-sm font-bold hover:border-[#e63924]"
              >
                View Premium Status
              </Link>
            </div>
          </>
        )}

        {state === "pending" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <FiClock size={30} />
            </div>
            <h1 className="mt-6 text-2xl font-black">Payment Pending</h1>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {message}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={verifyPayment}
                className="btn-primary rounded-xl px-6 py-3 text-sm font-bold"
              >
                <FiRefreshCw size={16} />
                Retry Verification
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center rounded-xl border border-[var(--border)] px-6 py-3 text-sm font-bold"
              >
                Go to Dashboard
              </Link>
            </div>
          </>
        )}

        {state === "error" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
              <FiAlertCircle size={30} />
            </div>
            <h1 className="mt-6 text-2xl font-black">Verification Issue</h1>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {message}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {profile ? (
                <button
                  type="button"
                  onClick={verifyPayment}
                  className="btn-primary rounded-xl px-6 py-3 text-sm font-bold"
                >
                  <FiRefreshCw size={16} />
                  Retry Verification
                </button>
              ) : (
                <Link
                  href={`/login?next=/payment/success?session_id=${encodeURIComponent(sessionId)}`}
                  className="btn-primary rounded-xl px-6 py-3 text-sm font-bold"
                >
                  Sign In
                </Link>
              )}
              <Link
                href="/dashboard/vendor/premium"
                className="inline-flex items-center rounded-xl border border-[var(--border)] px-6 py-3 text-sm font-bold"
              >
                Back to Premium Page
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <FiLoader className="animate-spin text-[#e63924]" size={28} />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
