import Link from "next/link";
import { FiArrowLeft, FiXCircle } from "react-icons/fi";

export default function PaymentCancelPage() {
  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-[var(--surface-soft)] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-2xl sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
          <FiXCircle size={32} />
        </div>
        <h1 className="mt-6 text-3xl font-black text-[var(--foreground)]">
          Checkout Cancelled
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          No payment was processed. You can upgrade to lifetime Vendor Premium
          anytime from your dashboard to unlock menu publishing.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/vendor/premium"
            className="btn-primary rounded-xl px-6 py-3.5 text-sm font-bold"
          >
            Back to Upgrade Page
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-6 py-3.5 text-sm font-bold"
          >
            <FiArrowLeft size={16} />
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
