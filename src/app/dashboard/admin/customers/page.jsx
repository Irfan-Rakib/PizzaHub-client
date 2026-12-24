"use client";

import { useEffect, useState, useCallback } from "react";
import { FiSearch, FiLoader } from "react-icons/fi";
import { apiGet } from "@/lib/api";
import { useToast } from "@/components/providers/ToastProvider";

export default function AdminCustomersPage() {
  const toast = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = search.trim()
        ? `?search=${encodeURIComponent(search.trim())}`
        : "";
      const res = await apiGet(`/api/admin/customers${qs}`);
      setCustomers(res?.data?.customers || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load customers.");
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    const t = setTimeout(loadCustomers, 250);
    return () => clearTimeout(t);
  }, [loadCustomers]);

  return (
    <div className="space-y-5">
      <div className="relative max-w-md">
        <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name or email..."
          className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 text-sm outline-none focus:border-[#e63924]"
        />
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
          <FiLoader className="animate-spin text-[#e63924]" size={20} />
          Loading customers...
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Orders</th>
                  <th className="px-5 py-3.5">Order Total (Demo)</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--surface-soft)]/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {c.image ? (
                          <img src={c.image} alt={c.name} className="h-10 w-10 rounded-xl object-cover" />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e63924] text-xs font-bold text-white">
                            {(c.name || "C").charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-bold">{c.name}</p>
                          <p className="text-xs text-[var(--muted)]">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--muted)]">{c.phone || "—"}</td>
                    <td className="px-5 py-3.5 font-semibold">{c.orderStats?.orderCount ?? 0}</td>
                    <td className="px-5 py-3.5 font-bold text-[#e63924]">
                      ৳{Number(c.orderStats?.totalSpent ?? 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--muted)]">
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-[var(--muted)]">
                      No customers found.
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
