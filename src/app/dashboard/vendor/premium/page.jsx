"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  FiAward,
  FiCheckCircle,
  FiCreditCard,
  FiLoader,
  FiArrowRight,
  FiShield,
} from "react-icons/fi";
import { apiGet, apiPost } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function VendorPremiumPage() {
  const { profile, refreshProfile } = useUserProfile();
  const toast = useToast();

  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startingCheckout, setStartingCheckout] = useState(false);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiGet("/api/stripe/status");
      setStatusData(res?.data || null);
    } catch (err) {
      toast.error(err?.message || "Could not load payment status.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      loadStatus();
    });
    return () => cancelAnimationFrame(id);
  }, [loadStatus]);

  const handleUpgrade = async () => {
    setStartingCheckout(true);
    try {
      const res = await apiPost("/api/stripe/create-checkout-session", {});
      const checkoutUrl = res?.data?.url;
      if (!checkoutUrl) {
        throw new Error("Stripe Checkout URL was not returned.");
      }
      window.location.href = checkoutUrl;
    } catch (err) {
      toast.error(err?.message || "Could not start Stripe Checkout.");
      await refreshProfile();
      setStartingCheckout(false);
    }
  };

  const isPremium = Boolean(statusData?.premium ?? profile?.premium);
  const payments = statusData?.payments || [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {isPremium ? (
        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-8 dark:border-emerald-900/60 dark:from-emerald-950/40 dark:to-[var(--surface)]">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg">
                <FiAward size={28} />
              </div>
              <div>
                <StatusBadge status="premium" label="Lifetime Premium Active" />
                <h2 className="mt-2 text-2xl font-black">
                  Your Vendor Account Is Upgraded
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  You have permanent access to create and manage pizzas, sides,
                  and drinks on PizzaHub. No further payments needed.
                </p>
                {statusData?.premiumActivatedAt && (
                  <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    Activated on{" "}
                    {new Date(statusData.premiumActivatedAt).toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <Link
              href="/dashboard/vendor/products/new"
              className="btn-primary rounded-xl px-6 py-3 text-sm font-bold"
            >
              Add Menu Item
              <FiArrowRight size={16} />
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
          <div className="bg-gradient-to-r from-[#e63924] to-[#b91c1c] p-8 text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <FiAward size={14} />
              One-Time Payment
            </span>
            <h2 className="mt-3 text-3xl font-black">
              PizzaHub Vendor Premium
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/85">
              Pay once via Stripe Checkout to permanently unlock menu publishing
              for your pizza shop. No monthly or yearly subscription.
            </p>
          </div>

          <div className="grid gap-8 p-8 md:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              <h3 className="text-base font-black">What&apos;s Included</h3>
              <ul className="space-y-3 text-sm">
                {[
                  "Publish unlimited pizzas, sides, and drinks",
                  "ImgBB-powered product image uploads",
                  "Admin approval workflow for buyer trust",
                  "Full incoming order management panel",
                  "Direct Stripe receipt sent to your registered email",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <FiCheckCircle
                      size={17}
                      className="mt-0.5 shrink-0 text-emerald-500"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                  Lifetime Access
                </p>
                <p className="mt-2 text-lg font-black">
                  Single One-Time Stripe Payment
                </p>
                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                  Checkout email is pre-filled automatically as{" "}
                  <strong>{profile?.email}</strong>. Final payment is verified
                  directly through Stripe on our Express backend (no webhooks).
                </p>
              </div>

              <button
                type="button"
                disabled={startingCheckout}
                onClick={handleUpgrade}
                className="btn-primary mt-6 w-full rounded-xl py-3.5 text-sm font-bold"
              >
                {startingCheckout ? (
                  <>
                    <FiLoader className="animate-spin" size={17} />
                    Opening Stripe Checkout...
                  </>
                ) : (
                  <>
                    <FiCreditCard size={17} />
                    Upgrade with Stripe
                  </>
                )}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[var(--muted)]">
                <FiShield size={12} />
                Secured by Stripe Checkout
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Payment History */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] px-6 py-4">
          <h3 className="text-base font-black">Payment History</h3>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--muted)]">
            <FiLoader className="animate-spin text-[#e63924]" size={18} />
            Loading payment records...
          </div>
        ) : payments.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[var(--muted)]">
            No Premium payment attempts yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Session Reference</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Premium</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3.5 text-xs text-[var(--muted)]">
                      {new Date(p.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      {p.stripeSessionId?.slice(0, 22)}...
                    </td>
                    <td className="px-5 py-3.5 font-bold uppercase">
                      {(Number(p.amount || 0) / 100).toFixed(2)} {p.currency}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={p.paymentStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {p.duplicatePaymentReview ? (
                        <StatusBadge status="pending" label="Flagged Review" />
                      ) : p.premiumActivated ? (
                        <StatusBadge status="approved" label="Activated" />
                      ) : (
                        <span className="text-[var(--muted)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
