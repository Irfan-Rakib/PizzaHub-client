"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  FiPlusCircle,
  FiEdit2,
  FiTrash2,
  FiLoader,
  FiPackage,
  FiAward,
} from "react-icons/fi";
import { apiGet, apiDelete } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function VendorProductsPage() {
  const { profile } = useUserProfile();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiGet("/api/vendor/products");
      setProducts(res?.data?.products || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      loadProducts();
    });
    return () => cancelAnimationFrame(id);
  }, [loadProducts]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this menu item permanently?")) return;
    setDeletingId(id);
    try {
      await apiDelete(`/api/vendor/products/${id}`);
      toast.success("Product deleted.");
      await loadProducts();
    } catch (err) {
      toast.error(err?.message || "Could not delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--muted)]">
            Manage your pizzas, sides, and drinks. New or edited items require
            admin approval.
          </p>
        </div>

        {profile?.premium ? (
          <Link
            href="/dashboard/vendor/products/new"
            className="btn-primary rounded-xl px-5 py-2.5 text-sm font-bold"
          >
            <FiPlusCircle size={16} />
            Add Product
          </Link>
        ) : (
          <Link
            href="/dashboard/vendor/premium"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ffb703] to-[#fb8500] px-5 py-2.5 text-sm font-bold text-[#24211e]"
          >
            <FiAward size={16} />
            Upgrade to Add Products
          </Link>
        )}
      </div>

      {loading ? (
        <div className="flex min-h-[35vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
          <FiLoader className="animate-spin text-[#e63924]" size={20} />
          Loading your menu...
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
          <FiPackage size={32} className="mx-auto text-[#e63924]" />
          <h3 className="mt-4 text-lg font-bold">No products yet</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {profile?.premium
              ? "Add your first pizza to submit it for admin review."
              : "Upgrade to Vendor Premium once to unlock product creation."}
          </p>
          <Link
            href={
              profile?.premium
                ? "/dashboard/vendor/products/new"
                : "/dashboard/vendor/premium"
            }
            className="btn-primary mt-5 inline-flex text-xs"
          >
            {profile?.premium ? "Add Your First Product" : "Upgrade to Premium"}
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Approval Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-[var(--surface-soft)]/50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-12 w-12 rounded-xl object-cover"
                        />
                        <div>
                          <p className="font-bold">{product.name}</p>
                          {product.rejectionReason && (
                            <p className="text-xs text-red-600 dark:text-red-400">
                              Reason: {product.rejectionReason}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {product.category}
                    </td>
                    <td className="px-5 py-4 font-black text-[#e63924]">
                      ৳{Number(product.price).toLocaleString()}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={product.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/dashboard/vendor/products/${product.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-bold transition hover:border-[#e63924] hover:text-[#e63924]"
                        >
                          <FiEdit2 size={13} />
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={deletingId === product.id}
                          onClick={() => handleDelete(product.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          <FiTrash2 size={13} />
                          Delete
                        </button>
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
