import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { UserProfileProvider } from "@/components/providers/UserProfileProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "PizzaHub | Pizza Ordering & Delivery Platform",
    template: "%s | PizzaHub",
  },
  description:
    "Discover local pizza shops, browse freshly baked menus, and order delicious pizzas online with PizzaHub.",
  keywords: [
    "PizzaHub",
    "Pizza Delivery",
    "Online Pizza Ordering",
    "Pizza Marketplace",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <ThemeProvider>
          <ToastProvider>
            <UserProfileProvider>
              <Suspense fallback={<div className="h-[76px]" />}>
                <Navbar />
              </Suspense>
              <main className="flex-1">{children}</main>
              <Suspense fallback={null}>
                <Footer />
              </Suspense>
            </UserProfileProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
