"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiAward, FiArrowRight, FiCheckCircle, FiLock } from "react-icons/fi";
import { apiPost } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";
import ProductForm from "@/components/dashboard/ProductForm";

export default function AddProductPage() {
  const { profile } = useUserProfile();
  const router = useRouter();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  if (profile?.role !== "vendor") {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
        <p className="font-bold">Only vendor accounts can add menu items.</p>
      </div>
    );
  }

  if (!profile?.premium) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-lg sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
          <FiLock size={28} />
        </div>
        <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#fff0e9] px-3.5 py-1 text-xs font-bold text-[#e63924] dark:bg-[#2f1814]">
          <FiAward size={14} />
          Vendor Premium Required
        </span>
        <h2 className="mt-4 text-3xl font-black">
          Unlock Lifetime Product Creation
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--muted)]">
          Upgrade your vendor account with a single one-time Stripe payment.
          No recurring subscription — publish unlimited pizzas, sides, and
          drinks.
        </p>

        <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm">
          {[
            "One-time lifetime payment (no monthly fees)",
            "Upload menu images directly via ImgBB",
            "Admin review badge for customer trust",
            "Full incoming order management panel",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <FiCheckCircle className="shrink-0 text-emerald-500" size={16} />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <Link
          href="/dashboard/vendor/premium"
          className="btn-primary mt-8 inline-flex rounded-xl px-7 py-3.5 text-sm font-bold"
        >
          Upgrade to Vendor Premium
          <FiArrowRight size={17} />
        </Link>
      </div>
    );
  }

  const handleCreate = async (values) => {
    setSubmitting(true);
    try {
      await apiPost("/api/vendor/products", values);
      toast.success("Product submitted! Waiting for admin approval.");
      router.push("/dashboard/vendor/products");
    } catch (err) {
      toast.error(err?.message || "Failed to submit product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        All newly submitted products start with status <strong>pending</strong>{" "}
        and become publicly visible on the menu once approved by an admin.
      </div>

      <ProductForm
        onSubmit={handleCreate}
        submitting={submitting}
        submitLabel="Submit for Approval"
      />
    </div>
  );
}
