"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiFacebook,
  FiInstagram,
  FiTwitter,
  FiMail,
  FiMapPin,
  FiClock,
  FiChevronRight,
  FiPhone,
  FiHeart,
} from "react-icons/fi";
import { FaPizzaSlice } from "react-icons/fa";
import CurrentYear from "./CurrentYear";

const footerLinks = {
  Explore: [
    { label: "Home", href: "/" },
    { label: "Explore Menu", href: "/menu" },
    { label: "About PizzaHub", href: "/about" },
    { label: "Contact Us", href: "/contact" },
  ],

  Account: [
    { label: "Sign In", href: "/login" },
    { label: "Create Account", href: "/register" },
    { label: "My Orders", href: "/dashboard/orders" },
    { label: "Become a Vendor", href: "/register?role=vendor" },
  ],

  Support: [
    { label: "Help Center", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms" },
    { label: "FAQs", href: "/faq" },
  ],
};

const socialLinks = [
  {
    icon: FiFacebook,
    href: "https://facebook.com",
    label: "Facebook",
  },
  {
    icon: FiInstagram,
    href: "https://instagram.com",
    label: "Instagram",
  },
  {
    icon: FiTwitter,
    href: "https://twitter.com",
    label: "Twitter",
  },
];

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/dashboard")) return null;

  return (
    <footer className="relative overflow-hidden bg-[#191715] text-white">
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-[#e63924]/10 blur-[100px]" />

      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#ffb703]/10 blur-[120px]" />

      {/* Top CTA Section */}
      <div className="relative border-b border-white/[0.08]">
        <div className="container-custom flex flex-col justify-between gap-8 py-12 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ffb703]/20 bg-[#ffb703]/10 px-4 py-2">
              <FaPizzaSlice className="text-[#ffb703]" size={13} />
              <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#ffb703]">
                Made for Pizza Lovers
              </span>
            </div>

            <h2 className="mt-5 text-2xl font-black leading-tight sm:text-3xl lg:text-4xl">
              Good Food. Great Moments.
              <span className="text-[#e63924]"> Every Slice.</span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-7 text-white/50">
              Your next favorite pizza is just a few clicks away. Discover
              amazing flavors from your favorite local pizza shops with
              PizzaHub.
            </p>
          </div>

          <Link
            href="/menu"
            className="group inline-flex w-fit shrink-0 items-center gap-3 rounded-xl bg-[#e63924] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition duration-300 hover:-translate-y-1 hover:bg-[#c92d1c]"
          >
            Explore Our Menu
            <FiArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>

      {/* Main Footer */}
      <div className="relative">
        <div className="container-custom grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.3fr]">
          {/* Brand Section */}
          <div className="lg:pr-8">
            <Link
              href="/"
              aria-label="PizzaHub Home"
              className="group inline-flex items-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e63924] text-white shadow-lg shadow-red-950/30 transition duration-300 group-hover:rotate-6 group-hover:scale-105">
                <FaPizzaSlice size={24} />
              </div>

              <div>
                <span className="text-2xl font-black tracking-tight">
                  Pizza<span className="text-[#ffb703]">Hub</span>
                </span>

                <p className="text-[9px] font-bold uppercase tracking-[3px] text-white/40">
                  Slice of Happiness
                </p>
              </div>
            </Link>

            <p className="mt-6 max-w-xs text-sm leading-7 text-white/50">
              Bringing pizza lovers and local pizza businesses together.
              Discover delicious varieties, support local vendors, and enjoy
              every slice.
            </p>

            {/* Social Media */}
            <div className="mt-7">
              <p className="mb-4 text-xs font-bold uppercase tracking-[2px] text-white/40">
                Follow Our Journey
              </p>

              <div className="flex items-center gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit PizzaHub on ${social.label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/60 transition duration-300 hover:-translate-y-1 hover:border-[#e63924] hover:bg-[#e63924] hover:text-white"
                    >
                      <Icon size={18} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Navigation Columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="mb-7 text-sm font-bold uppercase tracking-[1.5px] text-white">
                {heading}
              </h3>

              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group flex w-fit items-center gap-2 text-sm text-white/50 transition duration-300 hover:translate-x-1 hover:text-[#ffb703]"
                    >
                      <FiChevronRight
                        size={14}
                        className="text-[#e63924] transition-transform group-hover:translate-x-1"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact Section */}
          <div>
            <h3 className="mb-7 text-sm font-bold uppercase tracking-[1.5px] text-white">
              Get In Touch
            </h3>

            <div className="space-y-5">
              {/* Location */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e63924]/10 text-[#ffb703]">
                  <FiMapPin size={17} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-white/80">
                    Our Location
                  </p>

                  <p className="mt-1 text-sm leading-6 text-white/45">
                    Dhaka, Bangladesh
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e63924]/10 text-[#ffb703]">
                  <FiMail size={17} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-white/80">
                    Email Us
                  </p>

                  <a
                    href="mailto:support@pizzahub.com"
                    className="mt-1 block break-all text-sm text-white/45 transition hover:text-[#ffb703]"
                  >
                    support@pizzahub.com
                  </a>
                </div>
              </div>

              {/* Service Hours */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e63924]/10 text-[#ffb703]">
                  <FiClock size={17} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-white/80">Service</p>

                  <p className="mt-1 text-sm leading-6 text-white/45">
                    Browse and order online anytime.
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/contact"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#ffb703] transition-all duration-300 hover:gap-3"
            >
              Contact Support
              <FiArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="relative border-t border-white/[0.08] bg-black/20">
        <div className="container-custom flex flex-col items-center justify-between gap-5 py-6 md:flex-row">
          <p className="text-center text-xs text-white/40 md:text-left">
            © <CurrentYear />{" "}
            <span className="font-bold text-white/70">PizzaHub</span>. All
            rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-white/40">
            <Link
              href="/privacy-policy"
              className="transition hover:text-[#ffb703]"
            >
              Privacy Policy
            </Link>

            <span className="h-3 w-px bg-white/15" />

            <Link href="/terms" className="transition hover:text-[#ffb703]">
              Terms & Conditions
            </Link>

            <span className="h-3 w-px bg-white/15" />

            <Link href="/contact" className="transition hover:text-[#ffb703]">
              Support
            </Link>
          </div>

          <p className="flex items-center gap-2 text-xs text-white/40">
            Crafted with
            <FiHeart className="text-[#e63924]" size={13} />
            for Pizza Lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
