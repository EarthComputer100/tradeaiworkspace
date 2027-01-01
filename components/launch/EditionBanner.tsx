"use client";

import Link from "next/link";

interface EditionBannerProps {
  edition: "US" | "GLOBAL";
  verifiedCountry?: string | null;
}

export function EditionBanner({ edition, verifiedCountry }: EditionBannerProps) {
  const isUS = edition === "US";
  return (
    <section className="rounded-xl border border-slate-700/70 bg-slate-900/80 p-4 text-sm text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-semibold text-white">
            {isUS ? "US Edition (/us)" : "Global Edition (/global)"}
          </span>
          <span className="ml-2 text-xs text-slate-400">
            {verifiedCountry ? `Verified: ${verifiedCountry}` : "Residency unverified — exports restricted until verified"}
          </span>
        </div>
        <div className="flex gap-2">
          <Link href="/us" className="rounded bg-slate-800 px-3 py-1.5 hover:bg-slate-700">US (/us)</Link>
          <Link href="/global" className="rounded bg-slate-800 px-3 py-1.5 hover:bg-slate-700">Global (/global)</Link>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {isUS
          ? "Micro-futures & Pine Script v6 focus; CFD/MQL5 exports gated by server policy."
          : "Spot/metals/CFD & MQL5/Pine Script v6 eligibility enforced per verified jurisdiction; drawdown alerts are informational only."}
      </p>
    </section>
  );
}
