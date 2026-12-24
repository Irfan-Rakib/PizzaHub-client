"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { FiLoader, FiShoppingBag, FiXCircle } from "react-icons/fi";
import { apiGet, apiPatch } from "@/lib/api";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

const TABS = ["all", "pending", "accepted", "completed", "cancelled"];

export default function CustomerOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = filter === "all" ? "" : `?status=${filter}`;
      const res = await apiGet(`/api/orders/my${qs}`);
      setOrders(res?.data?.orders || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load orders.");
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

  const handleCancel = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setBusyId(orderId);
    try {
      await apiPatch(`/api/orders/${orderId}/cancel`, {});
      toast.success("Order cancelled.");
      await loadOrders();
    } catch (err) {
      toast.error(err?.message || "Could not cancel order.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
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

        <Link href="/menu" className="btn-primary rounded-xl px-4 py-2 text-xs">
          Order More Pizza
        </Link>
      </div>

      {loading ? (
        <div className="flex min-h-[35vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
          <FiLoader className="animate-spin text-[#e63924]" size={20} />
          Loading your orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
          <FiShoppingBag size={30} className="mx-auto text-[#e63924]" />
          <h3 className="mt-4 text-lg font-bold">No orders found</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Browse approved pizzas and place your first order.
          </p>
          <Link href="/menu" className="btn-primary mt-5 inline-flex text-xs">
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Vendor</th>
                  <th className="px-5 py-3.5">Qty</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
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
                            {order.paymentMethod}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {order.vendor?.name || "Pizza Shop"}
                    </td>
                    <td className="px-5 py-4 font-semibold">{order.quantity}</td>
                    <td className="px-5 py-4 font-black text-[#e63924]">
                      ৳{Number(order.totalAmount).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-xs text-[var(--muted)]">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {order.status === "pending" ? (
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => handleCancel(order.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          <FiXCircle size={14} />
                          {busyId === order.id ? "Cancelling..." : "Cancel"}
                        </button>
                      ) : (
                        <span className="text-xs text-[var(--muted)]">—</span>
                      )}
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
