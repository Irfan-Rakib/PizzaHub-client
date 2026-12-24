import Link from "next/link";
import { FiArrowRight, FiShoppingBag } from "react-icons/fi";

export default function ProductCard({ product }) {
  const vendorName = product.vendor?.name || "Local Pizza Shop";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <Link
        href={`/menu/${product.id}`}
        className="relative block overflow-hidden bg-[var(--surface-soft)]"
      >
        <img
          src={product.image}
          alt={product.name}
          className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#e63924] px-3 py-1 text-[11px] font-bold text-white shadow">
          {product.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
          {product.vendor?.image ? (
            <img
              src={product.vendor.image}
              alt={vendorName}
              className="h-5 w-5 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#fff0e9] text-[10px] font-bold text-[#e63924] dark:bg-[#2f1814]">
              {vendorName.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="truncate">{vendorName}</span>
        </div>

        <Link href={`/menu/${product.id}`}>
          <h3 className="mt-2.5 text-lg font-bold text-[var(--foreground)] transition group-hover:text-[#e63924]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-6 text-[var(--muted)]">
          {product.description}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
          <div>
            <p className="text-[11px] font-medium text-[var(--muted)]">Price</p>
            <p className="text-xl font-black text-[#e63924]">
              ৳{Number(product.price).toLocaleString()}
            </p>
          </div>

          <Link
            href={`/menu/${product.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#fff0e9] px-4 py-2.5 text-xs font-bold text-[#e63924] transition hover:bg-[#e63924] hover:text-white dark:bg-[#2d1815] dark:hover:bg-[#e63924]"
          >
            <FiShoppingBag size={14} />
            Order
            <FiArrowRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}
