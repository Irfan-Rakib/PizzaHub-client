"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  FiArrowLeft,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiLoader,
  FiMapPin,
  FiPhone,
  FiFileText,
  FiCheckCircle,
  FiInfo,
} from "react-icons/fi";
import { apiGet, apiPost } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";

function ProductDetailsContent() {
  const { id } = useParams();
  const router = useRouter();
  const { profile, loading: authLoading } = useUserProfile();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    apiGet(`/api/products/${id}`, { auth: false })
      .then((res) => {
        if (!active) return;
        setError("");
        setProduct(res?.data?.product || null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Product not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!profile) return;
    const rafId = requestAnimationFrame(() => {
      if (profile.address && !deliveryAddress) setDeliveryAddress(profile.address);
      if (profile.phone && !deliveryPhone) setDeliveryPhone(profile.phone);
    });
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!profile) {
      toast.info("Please sign in as a customer to place an order.");
      router.push(`/login?next=/menu/${id}`);
      return;
    }
    if (profile.role !== "user") {
      toast.error("Only Customer accounts can place orders.");
      return;
    }

    setPlacingOrder(true);
    try {
      await apiPost("/api/orders", {
        productId: product.id,
        quantity,
        deliveryAddress: deliveryAddress.trim(),
        deliveryPhone: deliveryPhone.trim(),
        notes: notes.trim(),
      });
      toast.success("Order placed! Track it in your dashboard.");
      router.push("/dashboard/orders");
    } catch (err) {
      toast.error(err?.message || "Could not place order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="container-custom py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="h-[420px] animate-pulse rounded-3xl bg-[var(--border)]/60" />
          <div className="space-y-4">
            <div className="h-6 w-28 animate-pulse rounded bg-[var(--border)]/60" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-[var(--border)]/60" />
            <div className="h-24 w-full animate-pulse rounded bg-[var(--border)]/60" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="text-2xl font-black text-[var(--foreground)]">
          Menu Item Unavailable
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {error || "This product could not be found."}
        </p>
        <Link href="/menu" className="btn-primary mt-6 inline-flex">
          <FiArrowLeft size={16} />
          Back to Menu
        </Link>
      </div>
    );
  }

  const estimatedTotal = Math.round(product.price * quantity * 100) / 100;

  return (
    <div className="min-h-screen bg-[var(--background)] py-10 sm:py-14">
      <div className="container-custom">
        <Link
          href="/menu"
          className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-[var(--muted)] transition hover:text-[#e63924]"
        >
          <FiArrowLeft size={16} />
          Back to Menu
        </Link>

        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Product Image */}
          <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
            <img
              src={product.image}
              alt={product.name}
              className="h-[340px] w-full object-cover sm:h-[480px]"
            />
          </div>

          {/* Details + Order Form */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#fff0e9] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#e63924] dark:bg-[#2f1814]">
                {product.category}
              </span>
              {product.status === "approved" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <FiCheckCircle size={13} />
                  Available
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-black text-[var(--foreground)] sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-center gap-3">
              {product.vendor?.image ? (
                <img
                  src={product.vendor.image}
                  alt={product.vendor.name}
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e63924] text-sm font-bold text-white">
                  {(product.vendor?.name || "V").charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-xs text-[var(--muted)]">Sold by</p>
                <p className="text-sm font-bold text-[var(--foreground)]">
                  {product.vendor?.name || "Local Pizza Shop"}
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-[var(--muted)] sm:text-base">
              {product.description}
            </p>

            <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] p-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Unit Price
                  </p>
                  <p className="text-3xl font-black text-[#e63924]">
                    ৳{Number(product.price).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-soft)] transition hover:bg-[#e63924] hover:text-white"
                  >
                    <FiMinus size={16} />
                  </button>
                  <span className="w-10 text-center text-base font-black">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-soft)] transition hover:bg-[#e63924] hover:text-white"
                  >
                    <FiPlus size={16} />
                  </button>
                </div>
              </div>
            </div>

            <form onSubmit={handleOrder} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
                  <FiMapPin size={15} className="text-[#e63924]" />
                  Delivery Address
                </label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House, road, area..."
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm outline-none focus:border-[#e63924]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
                    <FiPhone size={15} className="text-[#e63924]" />
                    Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    value={deliveryPhone}
                    onChange={(e) => setDeliveryPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm outline-none focus:border-[#e63924]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
                    <FiFileText size={15} className="text-[#e63924]" />
                    Order Note (optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Extra cheese, less spicy..."
                    className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm outline-none focus:border-[#e63924]"
                  />
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <FiInfo size={16} className="mt-0.5 shrink-0" />
                <p>
                  <strong>Demo Payment / Cash on Delivery:</strong> No online
                  payment is charged for customer orders. Final total is
                  verified securely on our Express server from MongoDB pricing.
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
                <span className="text-sm font-semibold text-[var(--muted)]">
                  Estimated Total ({quantity}x)
                </span>
                <span className="text-2xl font-black text-[var(--foreground)]">
                  ৳{estimatedTotal.toLocaleString()}
                </span>
              </div>

              <button
                type="submit"
                disabled={placingOrder || authLoading || product.status !== "approved"}
                className="btn-primary w-full rounded-xl py-4 text-base font-bold"
              >
                {placingOrder ? (
                  <>
                    <FiLoader className="animate-spin" size={18} />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <FiShoppingBag size={18} />
                    {profile ? "Place Order (Demo COD)" : "Sign In to Order"}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <FiLoader className="animate-spin text-[#e63924]" size={28} />
        </div>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
