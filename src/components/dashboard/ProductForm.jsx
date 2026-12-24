"use client";

import { useState, useRef } from "react";
import { FiUpload, FiLoader, FiTrash2, FiSave } from "react-icons/fi";
import { apiUpload } from "@/lib/api";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { useToast } from "@/components/providers/ToastProvider";

export default function ProductForm({
  initialValues = null,
  onSubmit,
  submitting = false,
  submitLabel = "Submit for Approval",
}) {
  const toast = useToast();
  const fileRef = useRef(null);

  const [name, setName] = useState(initialValues?.name || "");
  const [category, setCategory] = useState(initialValues?.category || "Classic");
  const [price, setPrice] = useState(
    initialValues?.price !== undefined ? String(initialValues.price) : ""
  );
  const [description, setDescription] = useState(initialValues?.description || "");
  const [image, setImage] = useState(initialValues?.image || "");
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Product image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const res = await apiUpload("/api/uploads/product-image", file, {
        auth: true,
      });
      const url = res?.data?.url;
      if (!url) throw new Error("Upload succeeded but returned no URL.");
      setImage(url);
      toast.success("Product image uploaded.");
    } catch (err) {
      toast.error(err?.message || "Failed to upload product image.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!image.trim()) {
      toast.error("Please upload or provide a valid product image URL.");
      return;
    }
    onSubmit({
      name: name.trim(),
      category,
      price: Number(price),
      description: description.trim(),
      image: image.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold">
            Product Name
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Smoky BBQ Chicken Pizza"
            className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:border-[#e63924]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:border-[#e63924]"
          >
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold">
            Price (৳)
          </label>
          <input
            type="number"
            required
            min="1"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 650"
            className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:border-[#e63924]"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold">
            Description
          </label>
          <textarea
            required
            minLength={10}
            maxLength={1500}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe toppings, crust, portion size, and flavors..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#e63924]"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-semibold">
            Product Image
          </label>

          <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-soft)] p-4 sm:flex-row sm:items-center">
            {image ? (
              <img
                src={image}
                alt="Product preview"
                className="h-28 w-40 shrink-0 rounded-xl border border-[var(--border)] object-cover"
              />
            ) : (
              <div className="flex h-28 w-40 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-xs font-semibold text-[var(--muted)]">
                No image yet
              </div>
            )}

            <div className="flex-1 space-y-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-bold transition hover:border-[#e63924] hover:text-[#e63924] disabled:opacity-60"
                >
                  {uploading ? (
                    <>
                      <FiLoader className="animate-spin" size={14} />
                      Uploading to ImgBB...
                    </>
                  ) : (
                    <>
                      <FiUpload size={14} />
                      Upload Image
                    </>
                  )}
                </button>
                {image && (
                  <button
                    type="button"
                    onClick={() => setImage("")}
                    className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <FiTrash2 size={14} />
                    Remove
                  </button>
                )}
              </div>

              <div>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Or paste a direct image URL (https://...)"
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs outline-none focus:border-[#e63924]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-[var(--border)] pt-5">
        <button
          type="submit"
          disabled={submitting || uploading}
          className="btn-primary rounded-xl px-6 py-3 text-sm font-bold"
        >
          {submitting ? (
            <>
              <FiLoader className="animate-spin" size={16} />
              Saving...
            </>
          ) : (
            <>
              <FiSave size={16} />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
