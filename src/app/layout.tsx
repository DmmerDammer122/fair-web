import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { CitySwitcher } from "@/components/CitySwitcher";
import { getCities } from "@/lib/api";
import { APP_ENV } from "@/lib/env";
import "./globals.css";

/** Loads the city list on the server and hands it to the dropdown. */
async function HeaderCitySwitcher() {
  const cities = await getCities();
  return <CitySwitcher cities={cities.map(({ slug, name }) => ({ slug, name }))} />;
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: APP_ENV === "qa" ? "[QA] Pop-up Fairs" : "Pop-up Fairs",
    template: APP_ENV === "qa" ? "[QA] %s · Pop-up Fairs" : "%s · Pop-up Fairs",
  },
  description: "Find flea markets, food festivals and craft melas in your city, and contact organisers for a stall.",
  // Keep the test site out of search engines.
  robots: APP_ENV === "qa" ? { index: false, follow: false } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        {APP_ENV === "qa" ? (
          <div className="bg-amber-400 px-4 py-1.5 text-center text-sm font-semibold text-black">
            QA environment: test data only. Real listings are on the live site.
          </div>
        ) : null}
        <header className="border-b border-line bg-card/80 backdrop-blur sticky top-0 z-20">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <span aria-hidden>🎪</span> Pop-up Fairs
            </Link>
            <Suspense fallback={<div className="h-9 w-36 animate-pulse rounded-full bg-line" />}>
              <HeaderCitySwitcher />
            </Suspense>
          </div>
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
        <footer className="border-t border-line py-6 text-center text-xs text-muted">
          Listings are provided by organisers. Contact them directly to book a stall.
        </footer>
      </body>
    </html>
  );
}
