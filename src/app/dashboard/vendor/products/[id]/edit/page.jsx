"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { FiLoader } from "react-icons/fi";
import { apiGet, apiPatch } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";
import ProductForm from "@/components/dashboard/ProductForm";

function EditProductContent() {
  const { id } = useParams();
  const router = useRouter();
  const { profile } = useUserProfile();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id || !profile) return;
    apiGet(`/api/products/${id}`)
      .then((res) => {
        const fetched = res?.data?.product || null;
        if (fetched && fetched.vendorId !== profile.id) {
          toast.error("You can only edit your own products.");
          router.replace("/dashboard/vendor/products");
          return;
        }
        setProduct(fetched);
      })
      .catch((err) => {
        toast.error(err?.message || "Product not found.");
        router.replace("/dashboard/vendor/products");
      })
      .finally(() => setLoading(false));
  }, [id, profile, router, toast]);

  const handleUpdate = async (values) => {
    setSubmitting(true);
    try {
      const res = await apiPatch(`/api/vendor/products/${id}`, values);
      toast.success(res?.message || "Product updated.");
      router.push("/dashboard/vendor/products");
    } catch (err) {
      toast.error(err?.message || "Failed to update product.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !product) {
    return (
      <div className="flex min-h-[35vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
        <FiLoader className="animate-spin text-[#e63924]" size={20} />
        Loading product...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {product.status === "approved" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          Editing an already approved product will return its status to{" "}
          <strong>pending</strong> so an admin can re-approve the updated details.
        </div>
      )}

      <ProductForm
        initialValues={product}
        onSubmit={handleUpdate}
        submitting={submitting}
        submitLabel="Save Changes"
      />
    </div>
  );
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[35vh] items-center justify-center gap-2 text-sm text-[var(--muted)]">
          <FiLoader className="animate-spin text-[#e63924]" size={20} />
          Loading product...
        </div>
      }
    >
      <EditProductContent />
    </Suspense>
  );
}
