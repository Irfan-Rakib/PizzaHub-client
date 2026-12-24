"use client";

import { useEffect, useState, useCallback } from "react";
import { FiCheck, FiX, FiLoader, FiCheckSquare } from "react-icons/fi";
import { apiGet, apiPatch } from "@/lib/api";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function AdminApprovalsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadPending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiGet("/api/admin/products/pending");
      setProducts(res?.data?.products || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load pending products.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      loadPending();
    });
    return () => cancelAnimationFrame(id);
  }, [loadPending]);

  const handleApprove = async (id) => {
    setBusyId(id);
    try {
      await apiPatch(`/api/admin/products/${id}/approve`, {});
      toast.success("Product approved and published to the menu.");
      await loadPending();
    } catch (err) {
      toast.error(err?.message || "Approval failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt(
      "Optional rejection reason shown to the vendor:",
      "Please update product details or photo quality."
    );
    if (reason === null) return;
    setBusyId(id);
    try {
      await apiPatch(`/api/admin/products/${id}/reject`, { reason });
      toast.success("Product rejected.");
      await loadPending();
    } catch (err) {
      toast.error(err?.message || "Rejection failed.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[35vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
        <FiLoader className="animate-spin text-[#e63924]" size={20} />
        Loading pending approvals...
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-20 text-center">
        <FiCheckSquare size={32} className="mx-auto text-emerald-500" />
        <h3 className="mt-4 text-lg font-bold">All caught up!</h3>
        <p className="mt-1 text-sm text-[var(--muted)]">
          There are no pending products awaiting review right now.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <article
          key={product.id}
          className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm"
        >
          <img
            src={product.image}
            alt={product.name}
            className="h-48 w-full object-cover"
          />
          <div className="flex flex-1 flex-col p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#e63924]">
                {product.category}
              </span>
              <StatusBadge status={product.status} />
            </div>
            <h3 className="mt-2 text-lg font-black">{product.name}</h3>
            <p className="mt-1 text-sm text-[var(--muted)] line-clamp-3">
              {product.description}
            </p>
            <div className="mt-4 rounded-xl bg-[var(--surface-soft)] p-3 text-xs">
              <p className="font-bold">{product.vendor?.name || "Vendor"}</p>
              <p className="text-[var(--muted)]">{product.vendor?.email}</p>
            </div>
            <p className="mt-3 text-xl font-black text-[#e63924]">
              ৳{Number(product.price).toLocaleString()}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                disabled={busyId === product.id}
                onClick={() => handleApprove(product.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <FiCheck size={15} />
                Approve
              </button>
              <button
                type="button"
                disabled={busyId === product.id}
                onClick={() => handleReject(product.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-400"
              >
                <FiX size={15} />
                Reject
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
