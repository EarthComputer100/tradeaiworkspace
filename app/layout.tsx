import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { RegionNavTrigger } from "@/components/workspace/RegionNavTrigger";

const geistSans = Geist({
 variable: "--font-geist-sans",
 subsets: ["latin"],
});

const geistMono = Geist_Mono({
 variable: "--font-geist-mono",
 subsets: ["latin"],
});

export const metadata: Metadata = {
 title: "TradeaiWorkSpace Non-Custodial Strategy Builder & MQL5 / Pine Script v6 Compiler",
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
 <div className="flex-1 flex flex-col"> <header className="flex items-center justify-end border-b border-slate-800 bg-slate-950/80 px-6 py-3">
 <RegionNavTrigger />
 </header>
 {children}</div>
 <Footer />
 </body>
 </html>
 );
}

