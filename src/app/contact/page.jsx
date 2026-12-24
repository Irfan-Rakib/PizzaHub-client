import { FiMail, FiMapPin, FiClock } from "react-icons/fi";

export const metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <div className="container-custom py-16 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="section-subtitle">Get In Touch</p>
        <h1 className="mt-3 text-4xl font-black sm:text-5xl">
          Contact <span className="text-[#e63924]">PizzaHub</span>
        </h1>
        <p className="mt-4 text-sm leading-7 text-[var(--muted)] sm:text-base">
          Questions about ordering, becoming a vendor, or your account? Reach
          out to our support team.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-3">
        {[
          { icon: FiMail, title: "Email", value: "support@pizzahub.com" },
          { icon: FiMapPin, title: "Location", value: "Dhaka, Bangladesh" },
          { icon: FiClock, title: "Availability", value: "Online 24/7" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0e9] text-[#e63924] dark:bg-[#2f1814]">
                <Icon size={22} />
              </div>
              <h2 className="mt-4 font-bold">{item.title}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">{item.value}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
