export const metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <div className="container-custom max-w-3xl py-16 sm:py-20">
      <h1 className="text-4xl font-black">Privacy Policy</h1>
      <p className="mt-6 text-sm leading-7 text-[var(--muted)]">
        PizzaHub stores only the account, menu, order, and payment verification
        records required to operate the marketplace. Passwords are handled
        exclusively by Better Auth inside the Next.js runtime, and sensitive
        credentials such as Stripe secret keys and ImgBB API keys are kept
        strictly on the server.
      </p>
    </div>
  );
}
