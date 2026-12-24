"use client";

import { useEffect, useState, useCallback } from "react";
import { FiSearch, FiLoader } from "react-icons/fi";
import { apiGet } from "@/lib/api";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function AdminPaymentsPage() {
  const toast = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const res = await apiGet(`/api/admin/payments?${params.toString()}`);
      setPayments(res?.data?.payments || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load payment records.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const t = setTimeout(loadPayments, 250);
    return () => clearTimeout(t);
  }, [loadPayments]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-xs text-[var(--muted)]">
        Read-only view of Vendor Premium Stripe Checkout records (verified directly via Stripe API without webhooks).
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[240px] flex-1">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by vendor email, name, or Stripe ID..."
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 text-sm outline-none focus:border-[#e63924]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold outline-none"
        >
          <option value="">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="open">Open</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
          <FiLoader className="animate-spin text-[#e63924]" size={20} />
          Loading payment records...
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3.5">Vendor</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Stripe Session</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Activation</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--surface-soft)]/50">
                    <td className="px-5 py-3.5">
                      <p className="font-bold">{p.userName || "Vendor"}</p>
                      <p className="text-xs text-[var(--muted)]">{p.userEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 font-black uppercase">
                      {(Number(p.amount || 0) / 100).toFixed(2)} {p.currency}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[var(--muted)]">
                      {p.stripeSessionId?.slice(0, 26)}...
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={p.paymentStatus} /></td>
                    <td className="px-5 py-3.5">
                      {p.duplicatePaymentReview ? (
                        <StatusBadge status="pending" label="Duplicate Review" />
                      ) : p.premiumActivated ? (
                        <StatusBadge status="approved" label="Activated" />
                      ) : (
                        <span className="text-xs text-[var(--muted)]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--muted)]">
                      {p.createdAt ? new Date(p.createdAt).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[var(--muted)]">
                      No payment records yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
