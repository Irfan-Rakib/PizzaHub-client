"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiMenu,
  FiX,
  FiUser,
  FiArrowRight,
  FiSun,
  FiMoon,
  FiLogOut,
  FiGrid,
  FiChevronDown,
  FiShoppingBag,
} from "react-icons/fi";
import { FaPizzaSlice } from "react-icons/fa";
import { signOut } from "@/lib/auth-client";
import { clearCachedToken } from "@/lib/api";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useUserProfile } from "@/components/providers/UserProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Menu", href: "/menu" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { profile, loading } = useUserProfile();
  const toast = useToast();

  // Hide public navbar on dashboard pages (dashboard has its own sidebar header)
  const isDashboard = pathname?.startsWith("/dashboard");

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  if (isDashboard) return null;

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMenu = () => setIsOpen(false);

  const handleLogout = async () => {
    try {
      clearCachedToken();
      await signOut();
      setMenuOpen(false);
      closeMenu();
      toast.success("Signed out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
    }
  };

  const roleBadge =
    profile?.role === "admin"
      ? "Admin"
      : profile?.role === "vendor"
        ? profile?.premium
          ? "Vendor • Pro"
          : "Vendor"
        : "Customer";

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface)]/92 shadow-sm backdrop-blur-xl">
      <nav className="container-custom flex h-[76px] items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/#top"
          onClick={closeMenu}
          className="group flex shrink-0 items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#e63924] to-[#b91c1c] text-white shadow-lg shadow-red-500/25 transition duration-300 group-hover:rotate-6">
            <FaPizzaSlice size={22} />
          </div>

          <div>
            <span className="block text-2xl font-black tracking-tight text-[var(--foreground)]">
              Pizza<span className="text-[#e63924]">Hub</span>
            </span>
            <p className="-mt-1 text-[9px] font-bold uppercase tracking-[2.5px] text-[var(--muted)]">
              Slice of Happiness
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-2 text-sm font-semibold transition duration-300 ${
                  active
                    ? "text-[#e63924]"
                    : "text-[var(--foreground)]/80 hover:text-[#e63924]"
                }`}
              >
                {link.name}
                <span
                  className={`absolute -bottom-1 left-0 h-[2px] rounded-full bg-[#e63924] transition-all duration-300 ${
                    active ? "w-full" : "w-0"
                  }`}
                />
              </Link>
            );
          })}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--foreground)] transition hover:border-[#e63924] hover:text-[#e63924]"
          >
            {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>

          {loading ? (
            <div className="h-10 w-28 animate-pulse rounded-xl bg-[var(--surface-soft)]" />
          ) : profile ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] py-1.5 pl-1.5 pr-3 transition hover:border-[#e63924]"
              >
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt={profile.name || "Profile"}
                    className="h-8 w-8 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e63924] text-xs font-bold text-white">
                    {(profile.name || profile.email || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}
                <div className="max-w-[130px] text-left">
                  <p className="truncate text-xs font-bold leading-tight text-[var(--foreground)]">
                    {profile.name || "Account"}
                  </p>
                  <p className="truncate text-[10px] font-semibold text-[#e63924]">
                    {roleBadge}
                  </p>
                </div>
                <FiChevronDown size={15} className="text-[var(--muted)]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl">
                  <div className="border-b border-[var(--border)] px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-[var(--foreground)]">
                      {profile.name}
                    </p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      {profile.email}
                    </p>
                  </div>
                  <div className="mt-1 space-y-1">
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface-soft)] hover:text-[#e63924]"
                    >
                      <FiGrid size={16} />
                      Dashboard
                    </Link>
                    {profile.role === "user" && (
                      <Link
                        href="/dashboard/orders"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface-soft)] hover:text-[#e63924]"
                      >
                        <FiShoppingBag size={16} />
                        My Orders
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <FiLogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[var(--foreground)] transition hover:bg-[var(--surface-soft)] hover:text-[#e63924]"
              >
                <FiUser size={17} />
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2.5 text-sm font-bold text-[var(--foreground)] transition hover:border-[#e63924] hover:text-[#e63924]"
              >
                Sign Up
              </Link>
            </>
          )}

          <Link
            href="/menu"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#e63924] to-[#c92519] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-500/20 transition duration-300 hover:-translate-y-0.5"
          >
            Order Now
            <FiArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--foreground)]"
          >
            {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0e9] text-[#e63924] transition dark:bg-[#2c1916]"
          >
            {isOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div
        className={`overflow-hidden border-t border-[var(--border)] bg-[var(--surface)] transition-all duration-300 lg:hidden ${
          isOpen
            ? "max-h-[560px] opacity-100"
            : "max-h-0 border-t-transparent opacity-0"
        }`}
      >
        <div className="container-custom py-5">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-[#fff0e9] text-[#e63924] dark:bg-[#2d1815]"
                      : "text-[var(--foreground)] hover:bg-[var(--surface-soft)] hover:text-[#e63924]"
                  }`}
                >
                  {link.name}
                  {active && <span className="h-2 w-2 rounded-full bg-[#e63924]" />}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
            {profile ? (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-soft)] p-3">
                  {profile.image ? (
                    <img
                      src={profile.image}
                      alt={profile.name || "User"}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e63924] font-bold text-white">
                      {(profile.name || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{profile.name}</p>
                    <p className="truncate text-xs text-[#e63924]">{roleBadge}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/dashboard"
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#e63924] px-4 py-3 text-sm font-bold text-white"
                  >
                    <FiGrid size={16} />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-bold text-red-600 dark:text-red-400"
                  >
                    <FiLogOut size={16} />
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-bold text-[var(--foreground)]"
                >
                  <FiUser size={16} />
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#e63924] px-4 py-3 text-sm font-bold text-white"
                >
                  Sign Up
                  <FiArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
