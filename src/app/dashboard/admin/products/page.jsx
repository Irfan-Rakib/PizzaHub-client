"use client";

import { useEffect, useState, useCallback } from "react";
import { FiSearch, FiLoader, FiCheck, FiX } from "react-icons/fi";
import { apiGet, apiPatch } from "@/lib/api";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function AdminAllProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const res = await apiGet(`/api/admin/products?${params.toString()}`);
      setProducts(res?.data?.products || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 250);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const act = async (id, action) => {
    setBusyId(id);
    try {
      if (action === "approve") {
        await apiPatch(`/api/admin/products/${id}/approve`, {});
        toast.success("Product approved.");
      } else {
        const reason = window.prompt("Rejection reason:", "Needs updates.");
        if (reason === null) {
          setBusyId(null);
          return;
        }
        await apiPatch(`/api/admin/products/${id}/reject`, { reason });
        toast.success("Product rejected.");
      }
      await loadProducts();
    } catch (err) {
      toast.error(err?.message || "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[240px] flex-1">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 text-sm outline-none focus:border-[#e63924]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold outline-none"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
          <FiLoader className="animate-spin text-[#e63924]" size={20} />
          Loading products...
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Vendor</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--surface-soft)]/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="h-11 w-11 rounded-xl object-cover" />
                        <span className="font-bold">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--muted)]">{p.vendor?.name}</td>
                    <td className="px-5 py-3.5 text-[var(--muted)]">{p.category}</td>
                    <td className="px-5 py-3.5 font-black text-[#e63924]">৳{Number(p.price).toLocaleString()}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        {p.status !== "approved" && (
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => act(p.id, "approve")}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white"
                          >
                            <FiCheck size={12} /> Approve
                          </button>
                        )}
                        {p.status !== "rejected" && (
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => act(p.id, "reject")}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-bold text-red-600 dark:border-red-900/50 dark:text-red-400"
                          >
                            <FiX size={12} /> Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[var(--muted)]">
                      No products found.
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
