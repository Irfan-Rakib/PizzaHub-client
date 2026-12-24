"use client";

import { useEffect, useState, useCallback } from "react";
import { FiLoader, FiInbox, FiCheck, FiX, FiCheckCircle } from "react-icons/fi";
import { apiGet, apiPatch } from "@/lib/api";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

const TABS = ["all", "pending", "accepted", "completed", "cancelled"];

export default function VendorIncomingOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = filter === "all" ? "" : `?status=${filter}`;
      const res = await apiGet(`/api/vendor/orders${qs}`);
      setOrders(res?.data?.orders || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load incoming orders.");
    } finally {
      setLoading(false);
    }
  }, [filter, toast]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      loadOrders();
    });
    return () => cancelAnimationFrame(id);
  }, [loadOrders]);

  const updateStatus = async (orderId, status) => {
    setBusyId(orderId);
    try {
      const res = await apiPatch(`/api/vendor/orders/${orderId}/status`, {
        status,
      });
      toast.success(res?.message || `Order marked as ${status}.`);
      await loadOrders();
    } catch (err) {
      toast.error(err?.message || "Failed to update order status.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-xl px-4 py-2 text-xs font-bold capitalize transition ${
              filter === tab
                ? "bg-[#e63924] text-white"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[#e63924]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[35vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
          <FiLoader className="animate-spin text-[#e63924]" size={20} />
          Loading incoming orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
          <FiInbox size={32} className="mx-auto text-[#e63924]" />
          <h3 className="mt-4 text-lg font-bold">No incoming orders</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Customer orders for your approved menu items will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Qty / Total</th>
                  <th className="px-5 py-3.5">Delivery</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-[var(--surface-soft)]/50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={order.productImage}
                          alt={order.productName}
                          className="h-11 w-11 rounded-xl object-cover"
                        />
                        <div>
                          <p className="font-bold">{order.productName}</p>
                          <p className="text-xs text-[var(--muted)]">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{order.customer?.name}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {order.customer?.email}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#e63924]">
                        ৳{Number(order.totalAmount).toLocaleString()}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        Qty: {order.quantity}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[var(--muted)]">
                      <p className="max-w-[180px] truncate">
                        {order.deliveryAddress || "—"}
                      </p>
                      <p>{order.deliveryPhone || ""}</p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {order.status === "pending" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === order.id}
                              onClick={() => updateStatus(order.id, "accepted")}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <FiCheck size={13} />
                              Accept
                            </button>
                            <button
                              type="button"
                              disabled={busyId === order.id}
                              onClick={() => updateStatus(order.id, "cancelled")}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-400"
                            >
                              <FiX size={13} />
                              Cancel
                            </button>
                          </>
                        )}
                        {order.status === "accepted" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === order.id}
                              onClick={() => updateStatus(order.id, "completed")}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#e63924] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#c92d1c] disabled:opacity-50"
                            >
                              <FiCheckCircle size={13} />
                              Complete
                            </button>
                            <button
                              type="button"
                              disabled={busyId === order.id}
                              onClick={() => updateStatus(order.id, "cancelled")}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-400"
                            >
                              <FiX size={13} />
                              Cancel
                            </button>
                          </>
                        )}
                        {(order.status === "completed" ||
                          order.status === "cancelled") && (
                          <span className="text-xs text-[var(--muted)]">
                            Closed
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
