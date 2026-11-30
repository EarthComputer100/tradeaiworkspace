"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { PaddleCheckoutButton } from "@/components/PaddleCheckoutButton";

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
      "15 one-time starter compute credits",
      "Up to 2 active workspace projects",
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
      "120 monthly compute credits",
      "Up to 10 active workspace projects",
      "Deterministic .mq5 & .pine code exports",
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
      "450 monthly compute credits",
      "Up to 50 active workspace projects",
      "Strategy Reader (URLs, transcripts, & PDF parsing)",
      "Priority compilation & version history",
    ],
  },
  {
    name: "Enterprise",
    price: "$99",
    period: "/month",
    description: "High-volume workspace compute for intensive code generation workflows.",
    priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_ENTERPRISE,
    features: [
      "Everything in Pro",
      "1,800 monthly compute credits",
      "Unlimited active workspace projects",
      "Full Strategy Reader & bulk exports",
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
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email });
      }
    });
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl">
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
                        Price ID Not Configured
                      </button>
                    ) : user && user.email ? (
                      <PaddleCheckoutButton
                        priceId={pack.priceId}
                        label={`Buy ${pack.name}`}
                        userId={user.id}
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
                    Price ID Not Configured
                  </button>
                ) : user && user.email ? (
                  <PaddleCheckoutButton
                    priceId={plan.priceId}
                    label={`Subscribe to ${plan.name}`}
                    userId={user.id}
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
            <Link href="/refund" className="underline hover:text-slate-300">
              Refund Policy
            </Link>
          </p>
        </footer>
      </div>
    </main>
  );
}
