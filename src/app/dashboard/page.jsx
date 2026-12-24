"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiShoppingBag,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiPackage,
  FiUsers,
  FiBriefcase,
  FiAward,
  FiCreditCard,
  FiArrowRight,
  FiLoader,
  FiAlertCircle,
} from "react-icons/fi";
import { apiGet } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function DashboardOverviewPage() {
  const { profile } = useUserProfile();
  const role = profile?.role || "user";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!profile) return;
    let active = true;

    const endpoint =
      role === "admin"
        ? "/api/admin/stats"
        : role === "vendor"
          ? "/api/dashboard/vendor-stats"
          : "/api/dashboard/user-stats";

    apiGet(endpoint)
      .then((res) => {
        if (!active) return;
        setError("");
        setData(res?.data || null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Failed to load dashboard statistics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [profile, role]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-[var(--muted)]">
        <FiLoader size={22} className="animate-spin text-[#e63924]" />
        Loading overview...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/50 dark:bg-red-950/30">
        <FiAlertCircle size={26} className="mx-auto text-red-600" />
        <p className="mt-2 text-sm font-semibold text-red-700 dark:text-red-300">
          {error}
        </p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentOrders = data?.recentOrders || [];

  if (role === "admin") {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={FiUsers} label="Total Users" value={stats.totalUsers ?? 0} accent="blue" />
          <StatCard icon={FiBriefcase} label="Total Vendors" value={stats.totalVendors ?? 0} hint={`${stats.totalPremiumVendors ?? 0} Premium`} accent="red" />
          <StatCard icon={FiShoppingBag} label="Total Customers" value={stats.totalCustomers ?? 0} accent="purple" />
          <StatCard icon={FiAward} label="Premium Vendors" value={stats.totalPremiumVendors ?? 0} accent="amber" />
          <StatCard icon={FiPackage} label="Total Products" value={stats.totalProducts ?? 0} hint={`${stats.approvedProducts ?? 0} approved`} accent="blue" />
          <StatCard icon={FiClock} label="Pending Approvals" value={stats.pendingProducts ?? 0} accent="amber" />
          <StatCard icon={FiCheckCircle} label="Completed Orders" value={stats.completedOrders ?? 0} hint={`${stats.totalOrders ?? 0} total orders`} accent="green" />
          <StatCard
            icon={FiCreditCard}
            label="Verified Payments"
            value={stats.totalPaidPayments ?? 0}
            hint={stats.totalPremiumRevenueCents ? `$${(stats.totalPremiumRevenueCents / 100).toFixed(2)} collected` : "No paid records yet"}
            accent="green"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/dashboard/admin/approvals" className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[#e63924]">
            <p className="text-sm font-bold group-hover:text-[#e63924]">Review Pending Products</p>
            <p className="mt-1 text-xs text-[var(--muted)]">{stats.pendingProducts ?? 0} awaiting approval</p>
          </Link>
          <Link href="/dashboard/admin/users" className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[#e63924]">
            <p className="text-sm font-bold group-hover:text-[#e63924]">Manage Registered Users</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Search, filter by role or Premium status</p>
          </Link>
          <Link href="/dashboard/admin/payments" className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[#e63924]">
            <p className="text-sm font-bold group-hover:text-[#e63924]">Inspect Stripe Payments</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Review verified vendor Premium transactions</p>
          </Link>
        </div>
      </div>
    );
  }

  if (role === "vendor") {
    return (
      <div className="space-y-6">
        {!profile.premium && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#e63924] to-[#b91c1c] p-6 text-white shadow-lg sm:flex-row sm:items-center">
            <div>
              <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                One-Time Upgrade
              </span>
              <h2 className="mt-2 text-xl font-black">
                Unlock Lifetime Product Publishing
              </h2>
              <p className="mt-1 text-sm text-white/85">
                Purchase Vendor Premium once via Stripe to start publishing your
                pizza menu on PizzaHub.
              </p>
            </div>
            <Link
              href="/dashboard/vendor/premium"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#e63924] shadow transition hover:scale-[1.02]"
            >
              Upgrade Now
              <FiArrowRight size={16} />
            </Link>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={FiPackage} label="Total Products" value={stats.totalProducts ?? 0} accent="blue" />
          <StatCard icon={FiCheckCircle} label="Approved Products" value={stats.approvedProducts ?? 0} accent="green" />
          <StatCard icon={FiClock} label="Pending Products" value={stats.pendingProducts ?? 0} accent="amber" />
          <StatCard icon={FiShoppingBag} label="Incoming Orders" value={stats.totalOrders ?? 0} accent="red" />
          <StatCard icon={FiClock} label="Pending Orders" value={stats.pendingOrders ?? 0} accent="amber" />
          <StatCard icon={FiCheckCircle} label="Accepted Orders" value={stats.acceptedOrders ?? 0} accent="blue" />
          <StatCard icon={FiXCircle} label="Cancelled Orders" value={stats.cancelledOrders ?? 0} accent="red" />
          <StatCard icon={FiAward} label="Premium Status" value={profile.premium ? "Active" : "Free"} accent={profile.premium ? "green" : "amber"} />
        </div>

        <RecentOrdersTable orders={recentOrders} role="vendor" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={FiShoppingBag} label="Total Orders" value={stats.totalOrders ?? 0} accent="red" />
        <StatCard icon={FiClock} label="Pending Orders" value={stats.pendingOrders ?? 0} accent="amber" />
        <StatCard icon={FiCheckCircle} label="Accepted Orders" value={stats.acceptedOrders ?? 0} accent="blue" />
        <StatCard icon={FiXCircle} label="Cancelled Orders" value={stats.cancelledOrders ?? 0} accent="red" />
      </div>

      <RecentOrdersTable orders={recentOrders} role="user" />
    </div>
  );
}

function RecentOrdersTable({ orders, role }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
        <h2 className="text-base font-black">Recent Orders</h2>
        <Link
          href={role === "vendor" ? "/dashboard/vendor/orders" : "/dashboard/orders"}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#e63924] hover:underline"
        >
          View All
          <FiArrowRight size={13} />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-[var(--muted)]">
          No orders yet.
          {role === "user" && (
            <div className="mt-4">
              <Link href="/menu" className="btn-primary inline-flex text-xs">
                Browse Menu
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
              <tr>
                <th className="px-5 py-3">Item</th>
                <th className="px-5 py-3">{role === "vendor" ? "Customer" : "Vendor"}</th>
                <th className="px-5 py-3">Qty</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[var(--surface-soft)]/50">
                  <td className="px-5 py-3.5 font-semibold">{order.productName}</td>
                  <td className="px-5 py-3.5 text-[var(--muted)]">
                    {role === "vendor" ? order.customer?.name : order.vendor?.name}
                  </td>
                  <td className="px-5 py-3.5">{order.quantity}</td>
                  <td className="px-5 py-3.5 font-bold">৳{Number(order.totalAmount).toLocaleString()}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
