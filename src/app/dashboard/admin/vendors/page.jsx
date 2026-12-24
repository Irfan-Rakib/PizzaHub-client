"use client";

import { useEffect, useState, useCallback } from "react";
import { FiSearch, FiLoader } from "react-icons/fi";
import { apiGet } from "@/lib/api";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function AdminVendorsPage() {
  const toast = useToast();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [premium, setPremium] = useState("");

  const loadVendors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (premium) params.set("premium", premium);
      const res = await apiGet(`/api/admin/vendors?${params.toString()}`);
      setVendors(res?.data?.vendors || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load vendors.");
    } finally {
      setLoading(false);
    }
  }, [search, premium, toast]);

  useEffect(() => {
    const t = setTimeout(loadVendors, 250);
    return () => clearTimeout(t);
  }, [loadVendors]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[240px] flex-1">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendors by name, shop, or email..."
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 text-sm outline-none focus:border-[#e63924]"
          />
        </div>
        <select
          value={premium}
          onChange={(e) => setPremium(e.target.value)}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold outline-none"
        >
          <option value="">All Vendors</option>
          <option value="true">Premium Vendors</option>
          <option value="false">Free Vendors</option>
        </select>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
          <FiLoader className="animate-spin text-[#e63924]" size={20} />
          Loading vendors...
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3.5">Vendor</th>
                  <th className="px-5 py-3.5">Shop</th>
                  <th className="px-5 py-3.5">Premium</th>
                  <th className="px-5 py-3.5">Products (A/P/R)</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {vendors.map((v) => (
                  <tr key={v.id} className="hover:bg-[var(--surface-soft)]/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {v.image ? (
                          <img src={v.image} alt={v.name} className="h-10 w-10 rounded-xl object-cover" />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e63924] text-xs font-bold text-white">
                            {(v.name || "V").charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-bold">{v.name}</p>
                          <p className="text-xs text-[var(--muted)]">{v.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--muted)]">{v.shopName || "—"}</td>
                    <td className="px-5 py-3.5">
                      {v.premium ? (
                        <StatusBadge status="premium" label="Premium" />
                      ) : (
                        <StatusBadge status="pending" label="Free" />
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      {v.productStats?.total ?? 0}{" "}
                      <span className="text-xs font-normal text-[var(--muted)]">
                        ({v.productStats?.approved ?? 0}/{v.productStats?.pending ?? 0}/{v.productStats?.rejected ?? 0})
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--muted)]">
                      {v.createdAt ? new Date(v.createdAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
                {vendors.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-[var(--muted)]">
                      No vendors found.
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
