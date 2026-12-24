"use client";

import { useState, useRef, useEffect } from "react";
import { FiUpload, FiLoader, FiSave, FiUser, FiTrash2 } from "react-icons/fi";
import { apiPatch, apiUpload } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function ProfileSettingsPage() {
  const { profile, refreshProfile, setProfile } = useUserProfile();
  const toast = useToast();
  const fileRef = useRef(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [shopName, setShopName] = useState("");
  const [shopDescription, setShopDescription] = useState("");
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const id = requestAnimationFrame(() => {
      setName(profile.name || "");
      setPhone(profile.phone || "");
      setAddress(profile.address || "");
      setShopName(profile.shopName || "");
      setShopDescription(profile.shopDescription || "");
      setImage(profile.image || "");
    });
    return () => cancelAnimationFrame(id);
  }, [profile]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await apiUpload("/api/uploads/profile-image", file, {
        auth: true,
      });
      setImage(res?.data?.url || "");
      toast.success("Photo uploaded. Click Save Changes to persist.");
    } catch (err) {
      toast.error(err?.message || "Failed to upload photo.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiPatch("/api/users/me", {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        image: image.trim() || null,
        ...(profile?.role === "vendor"
          ? {
              shopName: shopName.trim(),
              shopDescription: shopDescription.trim(),
            }
          : {}),
      });
      if (res?.data?.user) {
        setProfile(res.data.user);
      } else {
        await refreshProfile();
      }
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5 border-b border-[var(--border)] pb-6">
          {image ? (
            <img
              src={image}
              alt={name || "User"}
              className="h-20 w-20 rounded-2xl border border-[var(--border)] object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[var(--muted)]">
              <FiUser size={30} />
            </div>
          )}

          <div className="flex-1">
            <h2 className="text-xl font-black">{profile?.name}</h2>
            <p className="text-sm text-[var(--muted)]">{profile?.email}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <StatusBadge
                status={profile?.role === "admin" ? "approved" : "open"}
                label={`Role: ${profile?.role}`}
              />
              {profile?.role === "vendor" && (
                <StatusBadge
                  status={profile?.premium ? "premium" : "pending"}
                  label={profile?.premium ? "Lifetime Premium" : "Free Vendor"}
                />
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2.5 text-xs font-bold transition hover:border-[#e63924]"
            >
              {uploading ? (
                <FiLoader className="animate-spin" size={14} />
              ) : (
                <FiUpload size={14} />
              )}
              {uploading ? "Uploading..." : "Change Photo"}
            </button>
            {image && (
              <button
                type="button"
                onClick={() => setImage("")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                <FiTrash2 size={14} />
                Remove
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:border-[#e63924]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:border-[#e63924]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold">
                Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Your delivery or shop address"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:border-[#e63924]"
              />
            </div>

            {profile?.role === "vendor" && (
              <>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Pizza Shop Name
                  </label>
                  <input
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="Your restaurant or brand name"
                    className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:border-[#e63924]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Shop Description
                  </label>
                  <textarea
                    rows={3}
                    value={shopDescription}
                    onChange={(e) => setShopDescription(e.target.value)}
                    placeholder="Tell customers about your specialty pizzas..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#e63924]"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end border-t border-[var(--border)] pt-5">
            <button
              type="submit"
              disabled={saving || uploading}
              className="btn-primary rounded-xl px-6 py-3 text-sm font-bold"
            >
              {saving ? (
                <>
                  <FiLoader className="animate-spin" size={16} />
                  Saving...
                </>
              ) : (
                <>
                  <FiSave size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
