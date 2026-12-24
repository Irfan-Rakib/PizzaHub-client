"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  FiSearch,
  FiSliders,
  FiX,
  FiFilter,
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiAlertCircle,
  FiLoader,
} from "react-icons/fi";
import { FaPizzaSlice } from "react-icons/fa";
import { apiGet } from "@/lib/api";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import ProductCard from "@/components/shared/ProductCard";

const CATEGORIES = ["All", ...PRODUCT_CATEGORIES];

const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
];

function MenuContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const safeInitial = CATEGORIES.includes(initialCategory)
    ? initialCategory
    : "All";

  const [category, setCategory] = useState(safeInitial);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Debounce search typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "9");
      params.set("sort", sortBy);
      if (category && category !== "All") params.set("category", category);
      if (search) params.set("search", search);
      if (minPrice !== "") params.set("minPrice", minPrice);
      if (maxPrice !== "") params.set("maxPrice", maxPrice);

      const res = await apiGet(`/api/products?${params.toString()}`, {
        auth: false,
      });
      setProducts(res?.data?.products || []);
      setPagination(
        res?.data?.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 }
      );
    } catch (err) {
      setError(err?.message || "Unable to load menu items right now.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, category, search, minPrice, maxPrice]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      fetchProducts();
    });
    return () => cancelAnimationFrame(id);
  }, [fetchProducts]);

  const clearFilters = () => {
    setCategory("All");
    setSearchInput("");
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("newest");
    setPage(1);
  };

  const hasFilters =
    category !== "All" ||
    search ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sortBy !== "newest";

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-[var(--surface-soft)] py-14 sm:py-18">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#ffb703]/20 blur-3xl" />
        <div className="container-custom relative z-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-[var(--surface)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#e63924] dark:border-red-900/60">
            <FaPizzaSlice />
            Approved Marketplace Menu
          </span>

          <h1 className="mt-5 text-4xl font-black text-[var(--foreground)] sm:text-5xl">
            Browse <span className="text-[#e63924]">Pizzas &amp; Menu</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base">
            Every item listed below has been reviewed and approved by PizzaHub
            administrators.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="section-padding">
        <div className="container-custom">
          {/* Search + Sort Bar */}
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <FiSearch
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search pizzas, sides, or drinks..."
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-11 pr-4 text-sm text-[var(--foreground)] outline-none transition focus:border-[#e63924] focus:ring-4 focus:ring-red-500/10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowFilters((s) => !s)}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] lg:hidden"
              >
                <FiFilter size={16} />
                Filters
              </button>

              <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
                <FiSliders size={16} className="text-[#e63924]" />
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort menu items"
                  className="cursor-pointer bg-transparent text-sm font-semibold text-[var(--foreground)] outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-[var(--surface)] text-[var(--foreground)]"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[260px_1fr]">
            {/* Sidebar Filters */}
            <aside
              className={`space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:sticky lg:top-24 ${
                showFilters ? "block" : "hidden lg:block"
              }`}
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--foreground)]">
                    <FiFilter className="text-[#e63924]" />
                    Categories
                  </h2>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-xs font-bold text-[#e63924] hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategory(cat);
                        setPage(1);
                        setShowFilters(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                        category === cat
                          ? "bg-[#e63924] text-white shadow-md shadow-red-500/20"
                          : "text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[#e63924]"
                      }`}
                    >
                      <span>{cat === "All" ? "All Menu Items" : cat}</span>
                      {category === cat && <FiArrowRight size={15} />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div className="border-t border-[var(--border)] pt-5">
                <h3 className="mb-3 text-sm font-bold text-[var(--foreground)]">
                  Price Range (৳)
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm outline-none focus:border-[#e63924]"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm outline-none focus:border-[#e63924]"
                  />
                </div>
              </div>
            </aside>

            {/* Results */}
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-[var(--foreground)] sm:text-2xl">
                    {category === "All" ? "All Menu Items" : category}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {loading
                      ? "Loading menu items..."
                      : `${pagination.total} approved item${pagination.total !== 1 ? "s" : ""} found`}
                  </p>
                </div>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#e63924] hover:underline"
                  >
                    <FiX size={16} />
                    Clear filters
                  </button>
                )}
              </div>

              {error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-14 text-center dark:border-red-900/50 dark:bg-red-950/30">
                  <FiAlertCircle
                    size={32}
                    className="mx-auto text-red-600 dark:text-red-400"
                  />
                  <h3 className="mt-4 text-lg font-bold text-red-700 dark:text-red-300">
                    Could not load menu items
                  </h3>
                  <p className="mt-2 text-sm text-red-600/80 dark:text-red-300/80">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={fetchProducts}
                    className="btn-primary mt-5"
                  >
                    Try Again
                  </button>
                </div>
              ) : loading ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                    >
                      <div className="h-52 animate-pulse bg-[var(--border)]/60" />
                      <div className="space-y-3 p-5">
                        <div className="h-3 w-24 animate-pulse rounded bg-[var(--border)]/60" />
                        <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--border)]/60" />
                        <div className="h-4 w-full animate-pulse rounded bg-[var(--border)]/60" />
                        <div className="h-9 w-24 animate-pulse rounded bg-[var(--border)]/60" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : products.length > 0 ? (
                <>
                  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex h-10 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold transition hover:border-[#e63924] disabled:opacity-40"
                      >
                        <FiChevronLeft size={16} />
                        Prev
                      </button>

                      <span className="px-4 text-sm font-semibold text-[var(--muted)]">
                        Page {pagination.page} of {pagination.totalPages}
                      </span>

                      <button
                        type="button"
                        disabled={page >= pagination.totalPages}
                        onClick={() =>
                          setPage((p) => Math.min(pagination.totalPages, p + 1))
                        }
                        className="inline-flex h-10 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold transition hover:border-[#e63924] disabled:opacity-40"
                      >
                        Next
                        <FiChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-20 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff0e9] text-[#e63924] dark:bg-[#2f1814]">
                    <FiSearch size={26} />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-[var(--foreground)]">
                    No matching menu items
                  </h3>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    Try adjusting your search or filter criteria.
                  </p>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="btn-primary mt-6"
                    >
                      Clear All Filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <FiLoader className="animate-spin text-[#e63924]" size={28} />
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}
