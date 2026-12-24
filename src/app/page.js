"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiClock,
  FiMapPin,
  FiShield,
  FiStar,
  FiTruck,
  FiShoppingBag,
} from "react-icons/fi";
import { MdLocalFireDepartment, MdRestaurant } from "react-icons/md";
import { apiGet } from "@/lib/api";
import ProductCard from "@/components/shared/ProductCard";

const categories = [
  {
    name: "Classic",
    description: "Timeless pizza favorites",
    image:
      "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=700&q=85",
  },
  {
    name: "Chicken",
    description: "Loaded with juicy chicken",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=700&q=85",
  },
  {
    name: "Beef",
    description: "Rich and savory flavors",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&q=85",
  },
  {
    name: "Vegetarian",
    description: "Fresh and colorful toppings",
    image:
      "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=700&q=85",
  },
];

const benefits = [
  {
    icon: FiTruck,
    title: "Fast Delivery",
    description: "Get your favorite pizza delivered fresh from local shops.",
  },
  {
    icon: FiShield,
    title: "Admin Reviewed",
    description: "Every published menu item is reviewed before going live.",
  },
  {
    icon: MdRestaurant,
    title: "Local Vendors",
    description: "Discover unique flavors across independent pizza makers.",
  },
  {
    icon: FiClock,
    title: "Live Order Tracking",
    description: "Place demo COD orders and follow status updates in real time.",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    let active = true;
    apiGet("/api/products/featured?limit=4", { auth: false })
      .then((res) => {
        if (!active) return;
        setFeatured(res?.data?.products || []);
      })
      .catch(() => {
        if (!active) return;
        setFeatured([]);
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div id="top" className="overflow-hidden">
      {/* ================= HERO SECTION ================= */}
      <section className="relative bg-[var(--surface-soft)]">
        <div className="pointer-events-none absolute -left-32 -top-24 h-80 w-80 rounded-full bg-[#e63924]/15 blur-3xl" />
        <div className="container-custom grid min-h-[600px] items-center gap-12 py-16 lg:grid-cols-2 lg:py-20">
          <div className="relative z-10">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-200 bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[#e63924] dark:border-red-900/50">
              <MdLocalFireDepartment size={20} />
              Freshly Baked, Always Delicious
            </span>

            <h1 className="max-w-2xl text-5xl font-black leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-6xl lg:text-7xl">
              Every Slice
              <br />
              Tells a{" "}
              <span className="bg-gradient-to-r from-[#e63924] to-[#f97316] bg-clip-text text-transparent">
                Story.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-[var(--muted)] sm:text-lg">
              Discover local pizza shops, browse freshly approved menus, and
              order your favorite slices online with PizzaHub.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/menu"
                className="btn-primary rounded-xl px-7 py-4 text-base font-bold"
              >
                Browse Menu
                <FiArrowRight size={19} />
              </Link>

              <Link
                href="/register?role=vendor"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-7 py-4 font-bold text-[var(--foreground)] transition hover:border-[#e63924] hover:text-[#e63924]"
              >
                Sell on PizzaHub
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-8">
              <div>
                <p className="text-2xl font-black text-[var(--foreground)]">
                  100%
                </p>
                <p className="text-sm text-[var(--muted)]">Pizza Marketplace</p>
              </div>
              <div className="h-10 w-px bg-[var(--border)]" />
              <div>
                <p className="text-2xl font-black text-[var(--foreground)]">
                  Verified
                </p>
                <p className="text-sm text-[var(--muted)]">Menu Approvals</p>
              </div>
              <div className="h-10 w-px bg-[var(--border)]" />
              <div>
                <p className="text-2xl font-black text-[var(--foreground)]">
                  COD
                </p>
                <p className="text-sm text-[var(--muted)]">Demo Ordering</p>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute inset-8 rounded-full bg-[#ffb703]/30 blur-3xl" />

            <div className="relative rotate-2 overflow-hidden rounded-[34px] border-[8px] border-[var(--surface)] shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1100&q=90"
                alt="Freshly baked delicious pizza"
                className="h-[400px] w-full object-cover sm:h-[490px]"
              />
            </div>

            <div className="absolute -bottom-5 -left-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl sm:-left-8 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#fff1e8] p-3 text-[#e63924] dark:bg-[#2f1814]">
                  <FiStar size={22} />
                </div>
                <div>
                  <p className="font-black text-[var(--foreground)]">
                    Local Favorites
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    Hot from neighborhood ovens
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -right-2 top-8 rounded-xl bg-gradient-to-r from-[#e63924] to-[#c92519] px-5 py-3 text-sm font-bold text-white shadow-lg sm:-right-6">
              Fresh & Approved
            </div>
          </div>
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-subtitle">Explore Categories</p>
              <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                Find Your Perfect <span className="text-[#e63924]">Slice</span>
              </h2>
              <p className="mt-2 text-[var(--muted)]">
                Browse pizzas, sides, and drinks from local shops.
              </p>
            </div>

            <Link
              href="/menu"
              className="inline-flex items-center gap-2 font-bold text-[#e63924] transition hover:gap-3"
            >
              All Categories
              <FiArrowUpRight size={18} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={`/menu?category=${encodeURIComponent(category.name)}`}
                className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-40 w-full object-cover transition duration-500 group-hover:scale-110 sm:h-52"
                  />
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="font-bold text-[var(--foreground)] transition group-hover:text-[#e63924]">
                    {category.name} Pizza
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)] sm:text-sm">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED MENU (LIVE FROM EXPRESS API) ================= */}
      <section className="section-padding bg-[var(--surface-soft)]">
        <div className="container-custom">
          <div className="mb-10 text-center">
            <p className="section-subtitle">Fresh From Our Vendors</p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              Featured <span className="text-[#e63924]">Menu Items</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[var(--muted)]">
              Live admin-approved dishes straight from registered PizzaHub
              vendors.
            </p>
          </div>

          {loadingFeatured ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                >
                  <div className="h-52 animate-pulse bg-[var(--border)]/60" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-24 animate-pulse rounded bg-[var(--border)]/60" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--border)]/60" />
                    <div className="h-4 w-full animate-pulse rounded bg-[var(--border)]/60" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0e9] text-[#e63924] dark:bg-[#2f1814]">
                <FiShoppingBag size={26} />
              </div>
              <h3 className="mt-4 text-xl font-bold">
                New menu items are baking!
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
                No approved pizzas have been published yet. Become a vendor to
                publish the first slice on PizzaHub.
              </p>
              <Link
                href="/register?role=vendor"
                className="btn-primary mt-6 inline-flex"
              >
                Become a Vendor
                <FiArrowRight size={16} />
              </Link>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link href="/menu" className="btn-primary inline-flex">
              Explore Full Menu
              <FiArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="section-subtitle">Why PizzaHub?</p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              More Than Just <span className="text-[#e63924]">Pizza</span>
            </h2>
            <p className="mt-3 text-[var(--muted)]">
              Built for customers, independent pizza shops, and platform admins.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 text-center transition hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff0e9] text-[#e63924] dark:bg-[#2f1814]">
                    <Icon size={28} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{benefit.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= VENDOR SECTION ================= */}
      <section className="pb-20">
        <div className="container-custom">
          <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#24211e] to-[#3c1410] px-7 py-14 text-white sm:px-12 lg:px-16">
            <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#e63924]/30 blur-3xl" />

            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-2">
              <div>
                <span className="inline-block rounded-full bg-[#e63924]/25 px-4 py-2 text-sm font-bold text-[#ffb703]">
                  For Pizza Businesses
                </span>
                <h2 className="mt-5 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
                  Have a Pizza Shop?{" "}
                  <span className="text-[#ffb703]">Grow With Us.</span>
                </h2>
                <p className="mt-5 max-w-lg leading-8 text-white/70">
                  Register as a vendor, unlock lifetime publishing with a single
                  one-time Premium pass, submit your menu, and manage incoming
                  orders from one dashboard.
                </p>
                <Link
                  href="/register?role=vendor"
                  className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#e63924] px-7 py-4 font-bold text-white transition hover:bg-[#c92d1c]"
                >
                  Become a Vendor
                  <FiArrowRight size={18} />
                </Link>
              </div>

              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=1000&q=85"
                  alt="Fresh pizza prepared by a local shop"
                  className="h-72 w-full rounded-2xl object-cover shadow-2xl sm:h-80"
                />
                <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-xl bg-white p-4 text-[#24211e] shadow-xl sm:-left-6">
                  <div className="rounded-lg bg-[#fff0e9] p-3 text-[#e63924]">
                    <FiMapPin size={22} />
                  </div>
                  <div>
                    <p className="font-bold">Local Pizza Vendors</p>
                    <p className="text-xs text-[#77716b]">
                      Verified shops & menus
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="border-t border-[var(--border)] bg-[var(--surface-soft)] py-16">
        <div className="container-custom text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface)] text-[#e63924] shadow-sm">
            <FiShoppingBag size={30} />
          </div>
          <h2 className="mt-5 text-3xl font-black sm:text-4xl">
            Ready for Your Next <span className="text-[#e63924]">Pizza?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[var(--muted)]">
            Explore approved pizzas from local vendors and place your order in
            seconds.
          </p>
          <Link href="/menu" className="btn-primary mt-8 inline-flex">
            Order Now
            <FiArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
