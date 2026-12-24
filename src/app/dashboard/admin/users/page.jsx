"use client";

import { useEffect, useState, useCallback } from "react";
import { FiSearch, FiLoader, FiEye, FiX } from "react-icons/fi";
import { apiGet } from "@/lib/api";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [premiumFilter, setPremiumFilter] = useState("");
  const [selected, setSelected] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (roleFilter) params.set("role", roleFilter);
      if (premiumFilter) params.set("premium", premiumFilter);
      const res = await apiGet(`/api/admin/users?${params.toString()}`);
      setUsers(res?.data?.users || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, premiumFilter, toast]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 250);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const openDetails = async (userId) => {
    try {
      const res = await apiGet(`/api/admin/users/${userId}`);
      setSelected(res?.data || null);
    } catch (err) {
      toast.error(err?.message || "Could not load user details.");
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
            placeholder="Search by name, email, or shop..."
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 text-sm outline-none focus:border-[#e63924]"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold outline-none"
        >
          <option value="">All Roles</option>
          <option value="user">Customers</option>
          <option value="vendor">Vendors</option>
          <option value="admin">Admins</option>
        </select>

        <select
          value={premiumFilter}
          onChange={(e) => setPremiumFilter(e.target.value)}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold outline-none"
        >
          <option value="">All Tiers</option>
          <option value="true">Premium Only</option>
          <option value="false">Standard Only</option>
        </select>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
          <FiLoader className="animate-spin text-[#e63924]" size={20} />
          Loading users...
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Premium</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[var(--surface-soft)]/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {u.image ? (
                          <img
                            src={u.image}
                            alt={u.name}
                            className="h-10 w-10 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e63924] text-xs font-bold text-white">
                            {(u.name || u.email || "U").charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-bold">{u.name || "Unnamed"}</p>
                          <p className="text-xs text-[var(--muted)]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        status={u.role === "admin" ? "approved" : u.role === "vendor" ? "accepted" : "open"}
                        label={u.role}
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      {u.premium ? (
                        <StatusBadge status="premium" label="Premium" />
                      ) : (
                        <span className="text-xs text-[var(--muted)]">Standard</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--muted)]">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openDetails(u.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-bold hover:border-[#e63924] hover:text-[#e63924]"
                      >
                        <FiEye size={13} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-[var(--muted)]">
                      No matching users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {selected.user.image ? (
                  <img
                    src={selected.user.image}
                    alt={selected.user.name}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e63924] text-lg font-bold text-white">
                    {(selected.user.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-black">{selected.user.name}</h3>
                  <p className="text-xs text-[var(--muted)]">{selected.user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 hover:bg-[var(--surface-soft)]"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-[var(--surface-soft)] p-3">
                <p className="text-xs text-[var(--muted)]">Role</p>
                <p className="font-bold capitalize">{selected.user.role}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-soft)] p-3">
                <p className="text-xs text-[var(--muted)]">Premium</p>
                <p className="font-bold">{selected.user.premium ? "Active" : "No"}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-soft)] p-3">
                <p className="text-xs text-[var(--muted)]">Products</p>
                <p className="font-bold">{selected.metrics?.productCount ?? 0}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-soft)] p-3">
                <p className="text-xs text-[var(--muted)]">Orders</p>
                <p className="font-bold">{selected.metrics?.orderCount ?? 0}</p>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-[var(--muted)]">
              <p><strong>Phone:</strong> {selected.user.phone || "Not set"}</p>
              <p><strong>Address:</strong> {selected.user.address || "Not set"}</p>
              {selected.user.shopName && (
                <p><strong>Shop:</strong> {selected.user.shopName}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
