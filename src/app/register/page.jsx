"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FiUser,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiLoader,
  FiUpload,
  FiTrash2,
  FiShoppingBag,
  FiBriefcase,
} from "react-icons/fi";
import { FaPizzaSlice } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { signIn, signUp } from "@/lib/auth-client";
import { apiUpload, clearCachedToken } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRole =
    searchParams.get("role")?.toLowerCase() === "vendor" ? "vendor" : "user";

  const { refreshProfile } = useUserProfile();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [role, setRole] = useState(requestedRole);
  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Optional ImgBB profile image state
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setImageError("Please choose a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setImageError("Profile image must be 2 MB or smaller.");
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setUploadingImage(true);
    setUploadedImageUrl(null);

    try {
      const res = await apiUpload("/api/uploads/profile-image", file, {
        auth: false,
      });
      const url = res?.data?.url;
      if (!url) throw new Error("Upload succeeded but no image URL returned.");
      setUploadedImageUrl(url);
      toast.success("Profile photo uploaded.");
    } catch (err) {
      setImageError(err?.message || "Failed to upload profile photo.");
      URL.revokeObjectURL(previewUrl);
      setImagePreview(null);
      setUploadedImageUrl(null);
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
    setUploadedImageUrl(null);
    setImageError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2 || name.trim().length > 80) {
      setError("Name must be between 2 and 80 characters.");
      return;
    }
    if (role === "vendor" && shopName.trim().length > 200) {
      setError("Shop name must be 200 characters or fewer.");
      return;
    }
    if (uploadingImage) {
      setError("Please wait for your profile image to finish uploading.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    // Only user or vendor allowed — never admin.
    const safeRole = role === "vendor" ? "vendor" : "user";

    setSubmitting(true);
    try {
      clearCachedToken();
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role: safeRole,
        ...(uploadedImageUrl ? { image: uploadedImageUrl } : {}),
        ...(safeRole === "vendor" && shopName.trim()
          ? { shopName: shopName.trim() }
          : {}),
      };

      const res = await signUp.email(payload);

      if (res?.error) {
        setError(res.error.message || "Could not create account.");
        return;
      }

      await refreshProfile();
      toast.success(
        safeRole === "vendor"
          ? "Vendor account created! Welcome to PizzaHub."
          : "Account created! Welcome to PizzaHub."
      );
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err?.message || "Unable to register. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    if (role === "vendor") {
      setError(
        "Google sign-in creates Customer accounts. Choose email/password to register a Vendor account."
      );
      return;
    }
    setGoogleLoading(true);
    try {
      const res = await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (res?.error) {
        setError(res.error.message || "Google sign-in failed.");
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err?.message || "Unable to start Google sign-in.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-76px)] bg-[var(--surface-soft)] px-4 py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl lg:grid-cols-[0.95fr_1.15fr]">
        {/* Left Brand Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#24211e] via-[#1c1714] to-[#3f1612] p-12 text-white lg:flex">
          <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-[#e63924]/30 blur-3xl" />
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e63924]">
                <FaPizzaSlice size={24} />
              </div>
              <span className="text-2xl font-black tracking-tight">PizzaHub</span>
            </Link>

            <h1 className="mt-12 text-4xl font-black leading-tight">
              Join Our Pizza <span className="text-[#ffb703]">Marketplace</span>
            </h1>
            <p className="mt-4 text-sm leading-7 text-white/70">
              Order fresh pizzas from local shops as a Customer, or register as
              a Vendor to publish your menu and manage incoming orders.
            </p>

            <div className="mt-8 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-bold text-[#ffb703]">Customers</p>
                <p className="mt-1 text-xs leading-5 text-white/65">
                  Browse approved pizzas, place COD demo orders, and track order
                  updates in real time.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-bold text-[#ffb703]">Vendors</p>
                <p className="mt-1 text-xs leading-5 text-white/65">
                  Unlock lifetime menu publishing with a one-time Premium pass
                  and grow your pizza business.
                </p>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-white/40">
            Protected by Better Auth + JWT verification.
          </p>
        </div>

        {/* Right Form */}
        <div className="p-7 sm:p-10">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#e63924]">
              Get Started
            </span>
            <h2 className="mt-1.5 text-3xl font-black text-[var(--foreground)]">
              Create Account
            </h2>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Already registered?{" "}
              <Link
                href="/login"
                className="font-bold text-[#e63924] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Role Selector — strictly User or Vendor */}
          <div className="mb-5">
            <p className="mb-2 text-sm font-semibold text-[var(--foreground)]">
              I want to join as a
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  role === "user"
                    ? "border-[#e63924] bg-[#fff0e9] text-[#e63924] dark:bg-[#2f1814]"
                    : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[#e63924]/50"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#e63924] shadow-sm dark:bg-[#1b1714]">
                  <FiShoppingBag size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">Customer</p>
                  <p className="text-[11px] opacity-75">Browse & order</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("vendor")}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  role === "vendor"
                    ? "border-[#e63924] bg-[#fff0e9] text-[#e63924] dark:bg-[#2f1814]"
                    : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[#e63924]/50"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#e63924] shadow-sm dark:bg-[#1b1714]">
                  <FiBriefcase size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">Vendor</p>
                  <p className="text-[11px] opacity-75">Sell your pizzas</p>
                </div>
              </button>
            </div>
          </div>

          {/* Optional Profile Image Upload (ImgBB via Express) */}
          <div className="mb-5 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-soft)] p-4">
            <div className="flex flex-wrap items-center gap-4">
              {imagePreview || uploadedImageUrl ? (
                <img
                  src={uploadedImageUrl || imagePreview}
                  alt="Profile preview"
                  className="h-16 w-16 rounded-2xl border border-[var(--border)] object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--muted)]">
                  <FiUser size={24} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--foreground)]">
                  Profile Photo{" "}
                  <span className="font-normal text-[var(--muted)]">
                    (optional)
                  </span>
                </p>
                <p className="text-xs text-[var(--muted)]">
                  JPEG, PNG, WebP or GIF up to 2 MB.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--foreground)] transition hover:border-[#e63924] hover:text-[#e63924] disabled:opacity-60"
                  >
                    {uploadingImage ? (
                      <>
                        <FiLoader className="animate-spin" size={14} />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <FiUpload size={14} />
                        {uploadedImageUrl ? "Change Photo" : "Upload Photo"}
                      </>
                    )}
                  </button>

                  {(imagePreview || uploadedImageUrl) && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <FiTrash2 size={14} />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
            {imageError && (
              <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                {imageError}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className={role === "vendor" ? "" : "sm:col-span-2"}>
                <label
                  htmlFor="reg-name"
                  className="mb-1.5 block text-sm font-semibold"
                >
                  Full Name
                </label>
                <div className="relative">
                  <FiUser
                    size={17}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />
                  <input
                    id="reg-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm outline-none transition focus:border-[#e63924]"
                  />
                </div>
              </div>

              {role === "vendor" && (
                <div>
                  <label
                    htmlFor="reg-shop"
                    className="mb-1.5 block text-sm font-semibold"
                  >
                    Pizza Shop Name
                  </label>
                  <input
                    id="reg-shop"
                    type="text"
                    maxLength={200}
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Crust & Fire"
                    className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none transition focus:border-[#e63924]"
                  />
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-sm font-semibold"
              >
                Email Address
              </label>
              <div className="relative">
                <FiMail
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm outline-none transition focus:border-[#e63924]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-sm font-semibold"
              >
                Password
              </label>
              <div className="relative">
                <FiLock
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-11 text-sm outline-none transition focus:border-[#e63924]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || uploadingImage || googleLoading}
              className="btn-primary w-full rounded-xl py-3.5 text-sm font-bold"
            >
              {submitting ? (
                <>
                  <FiLoader className="animate-spin" size={18} />
                  Creating Account...
                </>
              ) : (
                <>
                  Create {role === "vendor" ? "Vendor" : "Customer"} Account
                  <FiArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--border)]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              or
            </span>
            <div className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || submitting}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-sm font-bold text-[var(--foreground)] transition hover:border-[#e63924] disabled:opacity-60"
          >
            {googleLoading ? (
              <FiLoader className="animate-spin" size={18} />
            ) : (
              <FcGoogle size={20} />
            )}
            Sign up with Google
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <FiLoader className="animate-spin text-[#e63924]" size={28} />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
