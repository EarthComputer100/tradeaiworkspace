"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { PaddleCheckoutButton } from "@/components/PaddleCheckoutButton";

const ADD_ONS = [
  {
    name: "Managed Cloud VPS",
    price: "$19",
    period: "/month",
    badge: "Includes Gold Risk Guard",
    description: "24/7 managed cloud execution for your compiled strategies without leaving a home PC running.",
    priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_CLOUD_VPS,
    features: [
      "24/7 managed Cloud VPS instance",
      "Gold (XAUUSD) Risk Guard included",
      "3-horizon monitoring (Short-Term Intraday, Swing Structure & Macro Trend)",
      "Signal Execution Log & canvas alert toggles",
    ],
  },
  {
    name: "Gold (XAUUSD) Risk Guard",
    price: "$14.99",
    period: "/month",
    badge: "Standalone Add-On",
    description: "Add the 3-tier Gold Risk Guard dashboard and alerts to strategies running on your own PC.",
    priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_RISK_GUARD,
    features: [
      "Short-Term Intraday, Swing Structure & Macro Trend presets (with suggested TP/SL)",
      "WAIT / BUY / SELL status & confidence notes",
      "Timestamped Signal Execution Log",
      "Email, Push, Messaging, Sound & Vibration alerts",
    ],
  },
];

const PLANS = [
 {
 name: "Free",
 price: "$0",
 period: "/month",
 description: "Explore visual node workflows and basic logic structuring.",
 priceId: null,
 features: [
 "Visual React Flow Logic Builder",
 "Plain-English logic summary preview",
 "15 one-time starter workspace credits",
 "Preview only — upgrade or use workspace credits to export",
 ],
 },
 {
 name: "Starter",
 price: "$9",
 period: "/month",
 description: "For developers compiling deterministic MQL5 and Pine Script v6 source code.",
 priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER,
 features: [
 "Everything in Free",
 "120 monthly workspace credits",
 "10 visual builder downloads per month",
 "Canvas source previews and Pine Script exports",
 "1%–15% informational alert threshold config",
 ],
 },
 {
 name: "Pro",
 price: "$29",
 period: "/month",
 popular: true,
 description: "Full multi-source logic parsing and expanded compilation capacity.",
 priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_PRO,
 features: [
 "Everything in Starter",
 "450 monthly workspace credits",
 "Unlimited visual builder downloads",
 "Strategy Reader for pasted transcripts and PDF text",
 "Saved strategy revisions",
 ],
 },
 {
 name: "Enterprise",
 price: "$99",
 period: "/month",
 description: "High-volume workspace compute for intensive code generation workflows.",
 priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_ENTERPRISE ?? process.env.NEXT_PUBLIC_PADDLE_PRICE_ADVANCED,
 features: [
 "Everything in Pro",
 "1,800 monthly workspace credits",
 "Editable preset MQ5 source",
 "Advanced multi-asset presets",
 "Priority email engineering support",
 ],
 },
];

const TOPUPS = [
 {
 name: "Small Credit Pack",
 credits: "60 Workspace Credits",
 price: "$5",
 priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_TOPUP_SMALL,
 badge: "Starter Boost",
 description: "One-time pack. Never expires.",
 },
 {
 name: "Standard Credit Pack",
 credits: "220 Workspace Credits",
 price: "$15",
 priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_TOPUP_STANDARD,
 badge: "Most Popular",
 description: "One-time pack. Never expires.",
 },
 {
 name: "Bulk Credit Pack",
 credits: "650 Workspace Credits",
 price: "$39",
 priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_TOPUP_BULK,
 badge: "Best Value",
 description: "High-capacity pack. Never expires.",
 },
];

export default function PricingPage() {
  const [highlightVps, setHighlightVps] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("addon") === "vps" || window.location.hash === "#vps-addon") {
      setHighlightVps(true);
      const timer = window.setTimeout(() => {
        const el = document.getElementById("vps-addon");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, []);
 const [user, setUser] = useState<{ id: string; email?: string } | null>(null);

 useEffect(() => {
 const supabase = createClient();
 supabase.auth.getUser().then(({ data }) => {
 if (data.user) {
 setUser({ id: data.user.id, email: data.user.email });
 }
 });
 }, []);

 return (
 <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
 <div className="mx-auto max-w-6xl">
 <div className="mb-6 flex justify-between text-sm text-teal-300">
 <Link href="/workspace">← Dashboard</Link>
 {user && <Link href="/workspace/billing">Manage billing &amp; referrals →</Link>}
 </div>
 <div className="mb-8 text-center">
 <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
 Simple, Transparent Software Pricing
 </h1>
 <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
 Build visual logic workflows and compile MQL5 and Pine Script v6
 source code. TradeaiWorkSpace is a non-custodial software engineering
 utility—we never hold funds, provide financial advice, or execute trades.
 </p>
 </div>

 <section
 aria-label="Workspace Credits Top-Ups"
 className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
 >
 <div className="flex flex-col justify-between gap-4">
 <div className="max-w-2xl">
 <div className="flex items-center gap-2">
 <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
 <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
 One-Time Workspace Credits
 </h2>
 </div>
 <p className="mt-1 text-xs text-slate-300">
 Prefer pay-as-you-go or need extra Strategy Reader and code
 export capacity? Add non-expiring Workspace Credits anytime—no
 subscription change required.
 </p>
 </div>

 <div className="grid gap-4 sm:grid-cols-3">
 {TOPUPS.map((pack) => (
 <div
 key={pack.name}
 className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4"
 >
 <div>
 <div className="flex items-center justify-between gap-2">
 <span className="text-sm font-semibold text-slate-100">
 {pack.name}
 </span>
 <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
 {pack.badge}
 </span>
 </div>
 <p className="mt-1 text-xs font-medium text-emerald-400">
 {pack.credits}
 </p>
 <div className="mt-1 flex items-baseline gap-2">
 <span className="text-xl font-bold text-slate-100">
 {pack.price}
 </span>
 <span className="text-xs text-slate-400">
 {pack.description}
 </span>
 </div>
 </div>

 <div className="mt-3">
 {!pack.priceId ? (
 <button
 disabled
 className="w-full rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-500"
 >
 Checkout unavailable
 </button>
 ) : user && user.email ? (
 <PaddleCheckoutButton
 priceId={pack.priceId}
 label={`Buy ${pack.name}`}
 userEmail={user.email}
 />
 ) : (
 <Link
 href="/login?redirect=/pricing"
 className="block w-full rounded-lg border border-emerald-500/40 px-3 py-2 text-center text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/10"
 >
 Sign In to Buy Top-Up
 </Link>
 )}
 </div>
 </div>
 ))}
 </div>
 </div>
 </section>

 <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
 {PLANS.map((plan) => (
 <div
 key={plan.name}
 className={`flex flex-col justify-between rounded-2xl border p-5 ${
 plan.popular
 ? "border-emerald-500 bg-slate-900"
 : "border-slate-800 bg-slate-900/60"
 }`}
 >
 <div>
 <div className="flex items-center justify-between">
 <h2 className="text-lg font-semibold">{plan.name}</h2>
 {plan.popular && (
 <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
 Popular
 </span>
 )}
 </div>

 <div className="mt-3 flex items-baseline">
 <span className="text-3xl font-bold">{plan.price}</span>
 <span className="ml-1 text-sm text-slate-400">
 {plan.period}
 </span>
 </div>

 <p className="mt-2 text-xs text-slate-400">{plan.description}</p>

 <ul className="mt-5 space-y-2 text-xs text-slate-300">
 {plan.features.map((feat) => (
 <li key={feat} className="flex items-start gap-2">
 <span className="text-emerald-400">✓</span>
 <span>{feat}</span>
 </li>
 ))}
 </ul>
 </div>

 <div className="mt-6">
 {plan.priceId === null ? (
 <Link
 href={user ? "/workspace" : "/login"}
 className="block w-full rounded-lg border border-slate-700 px-4 py-2.5 text-center text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
 >
 {user ? "Go to Workspace" : "Get Started Free"}
 </Link>
 ) : !plan.priceId ? (
 <button
 disabled
 className="w-full rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-500"
 >
 Checkout unavailable
 </button>
 ) : user && user.email ? (
 <PaddleCheckoutButton
 priceId={plan.priceId}
 label={`Subscribe to ${plan.name}`}
 userEmail={user.email}
 />
 ) : (
 <Link
 href="/login?redirect=/pricing"
 className="block w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-center text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
 >
 Sign In to Subscribe
 </Link>
 )}
 </div>
 </div>
 ))}
 </div>

  <section className="mt-14">
   <div className="mb-6 text-center">
     <h2 className="text-2xl font-bold text-white">Hosting &amp; Risk Guard Add-Ons</h2>
     <p className="mt-1 text-sm text-slate-400">
       Run 24/7 on a Managed Cloud VPS or add Gold (XAUUSD) Risk Guard to your local PC setup.
     </p>
   </div>
   <div className="grid gap-6 md:grid-cols-2">
     {ADD_ONS.map((addon) => (
       <div
         key={addon.name}
         id={addon.name === "Managed Cloud VPS" ? "vps-addon" : undefined}
         className={`flex flex-col justify-between rounded-2xl border bg-slate-900/60 p-6 scroll-mt-24 transition ${
           addon.name === "Managed Cloud VPS" && highlightVps
             ? "border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/10"
             : "border-slate-800"
         }`}
       >
         <div>
           <span className="inline-block rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
             {addon.badge}
           </span>
           <h3 className="mt-3 text-xl font-semibold text-white">{addon.name}</h3>
           <div className="mt-2 flex items-baseline gap-1">
             <span className="text-3xl font-bold text-white">{addon.price}</span>
             <span className="text-sm text-slate-400">{addon.period}</span>
           </div>
           <p className="mt-2 text-sm text-slate-400">{addon.description}</p>
           <ul className="mt-5 space-y-2 text-sm text-slate-300">
             {addon.features.map((feat) => (
               <li key={feat} className="flex items-start gap-2">
                 <span className="text-emerald-400">✓</span>
                 <span>{feat}</span>
               </li>
             ))}
           </ul>
         </div>
         <div className="mt-6">
           {user && user.email && addon.priceId ? (
             <PaddleCheckoutButton
               priceId={addon.priceId}
               label={`Subscribe to ${addon.name}`}
               userEmail={user.email}
             />
           ) : (
             <Link
               href="/login?redirect=/pricing"
               className="block w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-center text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
             >
               {addon.priceId ? "Sign In to Subscribe" : "Configure Paddle Price ID"}
             </Link>
           )}
         </div>
       </div>
     ))}
   </div>
 </section>

 <footer className="mt-14 border-t border-slate-800/80 pt-6 text-center text-xs text-slate-500">
 <p>
 Payments, subscriptions, and applicable taxes are processed by{" "}
 <span className="text-slate-400">Paddle.com</span> as Merchant of Record.
 </p>
 <p className="mt-1">
 TradeaiWorkSpace is a software engineering and code-generation utility and does not provide financial advice, trading signals, or brokerage services.{" "}
 <Link href="/terms" className="underline hover:text-slate-300">
 Terms of Service
 </Link>{" "}
 ·{" "}
 <Link href="/refund-policy" className="underline hover:text-slate-300">
 Refund Policy
 </Link>
 </p>
 </footer>
 </div>
 </main>
 );
}






