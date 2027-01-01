import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { BrandHomeBar } from "@/components/BrandHomeBar";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  robots: process.env.NEXT_PUBLIC_STAGE === "production" ? undefined : { index:false, follow:false },
  title: "TradeaiWorkSpace — Non-Custodial Strategy Builder & MQL5 / Pine Script v6 Compiler",
  description:
    "Structure trading logic, visualize rule flows, and compile deterministic MQL5 and Pine Script v6 source code. Non-custodial software engineering platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {process.env.NEXT_PUBLIC_STAGE === "demo" && <div className="bg-teal-950 px-3 py-1.5 text-center text-xs text-teal-100">Private demo · Sample data only · Payments off · <a className="underline" href="/login">Try the demo account</a></div>}
        {process.env.NEXT_PUBLIC_STAGE === "staging" && <div className="bg-amber-100 p-2 text-center text-xs text-amber-950">Staging · Test accounts only · No live payments</div>}
        <BrandHomeBar />
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
