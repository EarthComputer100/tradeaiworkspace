"use client";

import Link from "next/link";

interface AdSlotProps {
  variant?: "banner" | "sidebar";
  hidden?: boolean;
  href?: string;
  headline?: string;
  subtext?: string;
}

export function AdSlot({
  variant = "banner",
  hidden = false,
  href = "/pricing",
  headline = "Sponsor TradeaiWorkSpace",
  subtext = "Reach algorithmic traders researching Gold and automated strategies. Swap this slot with AdSense or a direct partner.",
}: AdSlotProps) {
  if (hidden) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`rounded-xl border border-white/10 bg-[#0d1420]/80 p-4 text-left ${
        variant === "sidebar" ? "w-full" : "w-full my-4"
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
          Sponsored
        </span>
        <Link
          href="/pricing"
          className="text-[11px] text-slate-400 underline-offset-2 transition hover:text-emerald-300 hover:underline"
        >
          Remove ads
        </Link>
      </div>
      <Link href={href} className="block group">
        <p className="text-sm font-medium text-slate-100 transition group-hover:text-emerald-300">
          {headline}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">{subtext}</p>
      </Link>
    </aside>
  );
}