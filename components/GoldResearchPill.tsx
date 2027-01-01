"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useGoldPreviewTrial } from "@/lib/trial-preview";

export type RegimeColor = "green" | "yellow" | "red";

const STATUS_STYLES: Record<RegimeColor, { dot: string; glow: string; label: string }> = {
  green: {
    dot: "bg-emerald-400",
    glow: "shadow-[0_0_8px_rgba(52,211,153,0.75)]",
    label: "Aligned regime",
  },
  yellow: {
    dot: "bg-amber-400",
    glow: "shadow-[0_0_8px_rgba(251,191,36,0.75)]",
    label: "Mixed / consolidating",
  },
  red: {
    dot: "bg-rose-500",
    glow: "shadow-[0_0_8px_rgba(244,63,94,0.75)]",
    label: "Elevated volatility",
  },
};

export function GoldResearchPill({ initialStatus = "yellow" }: { initialStatus?: RegimeColor }) {
  const [status, setStatus] = useState<RegimeColor>(initialStatus);
  const { ready, daysLeft, expired } = useGoldPreviewTrial();

  useEffect(() => {
    let active = true;
    fetch("/api/gold-research/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.regime && data.regime in STATUS_STYLES) {
          setStatus(data.regime as RegimeColor);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const s = STATUS_STYLES[status];

  return (
    <Link
      href="/dashboard#gold-risk-guard"
      title={`Free gold market research - ${s.label} (informational only)`}
      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-emerald-500/35 bg-emerald-950/30 px-3 py-1.5 text-xs font-medium text-emerald-100 transition hover:border-emerald-400/60 hover:bg-emerald-900/40"
    >
      <span className={`h-2 w-2 rounded-full ${s.dot} ${s.glow}`} aria-hidden="true" />
      <span>Gold Market Research</span>
      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-300">
        {ready && !expired ? `FREE · ${daysLeft}d` : expired ? "SIGN IN" : "FREE"}
      </span>
    </Link>
  );
}