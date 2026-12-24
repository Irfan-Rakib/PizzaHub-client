"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiGrid,
  FiShoppingBag,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
  FiPackage,
  FiPlusCircle,
  FiInbox,
  FiAward,
  FiUsers,
  FiBriefcase,
  FiCheckSquare,
  FiCreditCard,
  FiSettings,
  FiArrowLeft,
  FiLoader,
} from "react-icons/fi";
import { FaPizzaSlice } from "react-icons/fa";
import { signOut } from "@/lib/auth-client";
import { clearCachedToken } from "@/lib/api";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useToast } from "@/components/providers/ToastProvider";

const NAV_BY_ROLE = {
  user: [
    { label: "Overview", href: "/dashboard", icon: FiGrid },
    { label: "My Orders", href: "/dashboard/orders", icon: FiShoppingBag },
    { label: "Profile Settings", href: "/dashboard/profile", icon: FiUser },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard", icon: FiGrid },
    { label: "My Products", href: "/dashboard/vendor/products", icon: FiPackage },
    {
      label: "Add Product",
      href: "/dashboard/vendor/products/new",
      icon: FiPlusCircle,
    },
    {
      label: "Incoming Orders",
      href: "/dashboard/vendor/orders",
      icon: FiInbox,
    },
    {
      label: "Premium Status",
      href: "/dashboard/vendor/premium",
      icon: FiAward,
    },
    { label: "Profile Settings", href: "/dashboard/profile", icon: FiUser },
  ],
  admin: [
    { label: "Overview", href: "/dashboard", icon: FiGrid },
    { label: "All Users", href: "/dashboard/admin/users", icon: FiUsers },
    { label: "All Vendors", href: "/dashboard/admin/vendors", icon: FiBriefcase },
    {
      label: "All Customers",
      href: "/dashboard/admin/customers",
      icon: FiShoppingBag,
    },
    {
      label: "Product Approvals",
      href: "/dashboard/admin/approvals",
      icon: FiCheckSquare,
    },
    { label: "All Products", href: "/dashboard/admin/products", icon: FiPackage },
    { label: "All Orders", href: "/dashboard/admin/orders", icon: FiInbox },
    {
      label: "Payment Records",
      href: "/dashboard/admin/payments",
      icon: FiCreditCard,
    },
    { label: "Settings", href: "/dashboard/profile", icon: FiSettings },
  ],
};

function getPageTitle(pathname) {
  const map = {
    "/dashboard": "Dashboard Overview",
    "/dashboard/orders": "My Orders",
    "/dashboard/profile": "Profile Settings",
    "/dashboard/vendor/products": "My Products",
    "/dashboard/vendor/products/new": "Add Menu Item",
    "/dashboard/vendor/orders": "Incoming Orders",
    "/dashboard/vendor/premium": "Vendor Premium",
    "/dashboard/admin/users": "All Users",
    "/dashboard/admin/vendors": "All Vendors",
    "/dashboard/admin/customers": "All Customers",
    "/dashboard/admin/approvals": "Product Approvals",
    "/dashboard/admin/products": "All Products",
    "/dashboard/admin/orders": "All Orders",
    "/dashboard/admin/payments": "Payment Records",
  };
  if (map[pathname]) return map[pathname];
  if (pathname?.includes("/vendor/products/") && pathname?.endsWith("/edit")) {
    return "Edit Menu Item";
  }
  return "Dashboard";
}

function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, loading } = useUserProfile();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !profile) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [loading, profile, router, pathname]);

  if (loading || !profile) {
    return (
      <>
        <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
          <div className="flex items-center gap-3 text-sm font-semibold text-[var(--muted)]">
            <FiLoader size={22} className="animate-spin text-[#e63924]" />
            Loading your dashboard...
          </div>
        </div>
        <div style={{ display: "none" }}>{children}</div>
      </>
    );
  }

  const role = profile.role || "user";
  const navItems = NAV_BY_ROLE[role] || NAV_BY_ROLE.user;

  const isForbiddenRoute =
    (pathname?.startsWith("/dashboard/admin") && role !== "admin") ||
    (pathname?.startsWith("/dashboard/vendor") && role !== "vendor") ||
    (pathname === "/dashboard/orders" && role !== "user");

  const isActive = (href) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/dashboard/vendor/products") {
      return (
        pathname === href ||
        (pathname?.startsWith(`${href}/`) &&
          !pathname?.startsWith(`${href}/new`))
      );
    }
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    try {
      clearCachedToken();
      await signOut();
      toast.success("Signed out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out.");
    }
  };

  const roleLabel =
    role === "admin"
      ? "Administrator"
      : role === "vendor"
        ? profile.premium
          ? "Vendor • Premium"
          : "Vendor"
        : "Customer";

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-[72px] items-center justify-between border-b border-[var(--border)] px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#e63924] to-[#b91c1c] text-white shadow-md shadow-red-500/20">
            <FaPizzaSlice size={18} />
          </div>
          <div>
            <span className="block text-lg font-black leading-none">
              Pizza<span className="text-[#e63924]">Hub</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">
              {role} Panel
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-soft)] lg:hidden"
          aria-label="Close sidebar"
        >
          <FiX size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-[#e63924] to-[#c92519] text-white shadow-md shadow-red-500/20"
                  : "text-[var(--foreground)]/80 hover:bg-[var(--surface-soft)] hover:text-[#e63924]"
              }`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="my-4 border-t border-[var(--border)] pt-4">
          <Link
            href="/menu"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[#e63924]"
          >
            <FiArrowLeft size={17} />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </nav>

      {/* Bottom Profile Summary */}
      <div className="border-t border-[var(--border)] p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface-soft)] p-3">
          {profile.image ? (
            <img
              src={profile.image}
              alt={profile.name || "User"}
              className="h-10 w-10 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e63924] text-sm font-bold text-white">
              {(profile.name || profile.email || "U").charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-[var(--foreground)]">
              {profile.name}
            </p>
            <p className="truncate text-[11px] text-[var(--muted)]">
              {profile.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <FiLogOut size={15} />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[var(--border)] bg-[var(--surface)] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)]/92 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] lg:hidden"
            >
              <FiMenu size={20} />
            </button>
            <div>
              <h1 className="text-lg font-black leading-tight sm:text-xl">
                {getPageTitle(pathname)}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-[#fff0e9] px-3 py-1 text-xs font-bold text-[#e63924] dark:bg-[#2f1814] sm:inline-flex">
              {roleLabel}
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] transition hover:border-[#e63924] hover:text-[#e63924]"
            >
              {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>

            <Link
              href="/dashboard/profile"
              className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)]"
            >
              {profile.image ? (
                <img
                  src={profile.image}
                  alt={profile.name || "Profile"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#e63924] text-sm font-bold text-white">
                  {(profile.name || "U").charAt(0).toUpperCase()}
                </div>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isForbiddenRoute ? (
            <div className="mx-auto mt-12 max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-lg">
              <h2 className="text-2xl font-black text-[var(--foreground)]">
                Access Denied
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Your current role (<strong>{role}</strong>) does not have
                permission to view this section.
              </p>
              <Link
                href="/dashboard"
                className="btn-primary mt-6 inline-flex rounded-xl px-5 py-2.5 text-sm font-bold"
              >
                Back to Overview
              </Link>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
          <FiLoader size={24} className="animate-spin text-[#e63924]" />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
