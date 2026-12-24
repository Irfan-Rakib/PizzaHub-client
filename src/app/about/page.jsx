import Link from "next/link";
import { FiArrowRight, FiShield, FiTruck, FiUsers } from "react-icons/fi";

export const metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <div className="container-custom py-16 sm:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="section-subtitle">About PizzaHub</p>
        <h1 className="mt-3 text-4xl font-black sm:text-5xl">
          Connecting Pizza Lovers With{" "}
          <span className="text-[#e63924]">Local Shops</span>
        </h1>
        <p className="mt-5 text-base leading-8 text-[var(--muted)]">
          PizzaHub is a dedicated pizza ordering and delivery marketplace where
          customers discover local pizzerias, vendors grow their business with
          lifetime publishing tools, and administrators verify menu quality.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: FiUsers,
            title: "Three Role Ecosystem",
            text: "Purpose-built dashboards for Customers, Vendors, and Administrators.",
          },
          {
            icon: FiShield,
            title: "Approved Quality",
            text: "Every new or edited vendor menu item is reviewed by an admin before going public.",
          },
          {
            icon: FiTruck,
            title: "Seamless Ordering",
            text: "Place Cash-on-Delivery demo orders with live status updates from vendors.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0e9] text-[#e63924] dark:bg-[#2f1814]">
                <Icon size={22} />
              </div>
              <h2 className="mt-5 text-lg font-bold">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {item.text}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-14 text-center">
        <Link href="/menu" className="btn-primary inline-flex">
          Browse Menu
          <FiArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
