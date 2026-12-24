export const metadata = {
  title: "FAQs",
};

const faqs = [
  {
    q: "Do customers pay online?",
    a: "No. Customer orders currently use Cash on Delivery (Demo Payment). No online card charge is made for food orders.",
  },
  {
    q: "How do vendors publish menu items?",
    a: "Register as a Vendor, upgrade once to lifetime Vendor Premium via Stripe Checkout, and submit your menu items. Once approved by an Admin, they appear on the public menu.",
  },
  {
    q: "Is Vendor Premium a subscription?",
    a: "No. It is a single one-time lifetime payment processed via Stripe Checkout without webhooks.",
  },
  {
    q: "Can anyone sign up as an Admin?",
    a: "No. Public registration only permits Customer (user) and Vendor accounts.",
  },
];

export default function FaqPage() {
  return (
    <div className="container-custom max-w-3xl py-16 sm:py-20">
      <div className="text-center">
        <p className="section-subtitle">Help Center</p>
        <h1 className="mt-3 text-4xl font-black">
          Frequently Asked <span className="text-[#e63924]">Questions</span>
        </h1>
      </div>

      <div className="mt-10 space-y-4">
        {faqs.map((item) => (
          <div
            key={item.q}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
          >
            <h2 className="text-base font-bold">{item.q}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              {item.a}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
