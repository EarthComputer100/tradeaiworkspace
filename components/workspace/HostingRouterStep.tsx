"use client";
import React from "react";
import type { HostingChoice } from "@/lib/workspace/routing-types";

interface HostingRouterStepProps {
  selected: HostingChoice | null;
  onSelect: (choice: HostingChoice) => void;
  onContinueLocalExport: () => void;
  onStartVpsCheckout: () => void;
}

export function HostingRouterStep({
  selected,
  onSelect,
  onContinueLocalExport,
  onStartVpsCheckout,
}: HostingRouterStepProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950 p-6 text-slate-100">
      <div className="mb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-sky-400">Step 7 · Execution Routing</p>
        <h2 className="mt-1 text-xl font-semibold">Do you have a PC you can run 24/7?</h2>
        <p className="mt-1 text-sm text-slate-400">
          Export locally for self-managed terminals, or launch on our managed cloud VPS with the Gold (XAUUSD) Risk Guard included.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onSelect("local_pc")}
          className={`rounded-lg border p-4 text-left transition ${
            selected === "local_pc" ? "border-sky-400 bg-slate-900" : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-medium text-white">Yes — Run on my PC</span>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">Export</span>
          </div>
          <p className="mt-2 text-sm text-slate-400">Download MQL5 / Pine Script files and manage execution on your own MetaTrader 5 or TradingView setup.</p>
        </button>
        <button
          type="button"
          onClick={() => onSelect("cloud_vps")}
          className={`rounded-lg border p-4 text-left transition ${
            selected === "cloud_vps" ? "border-amber-400 bg-slate-900" : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-medium text-white">No — Managed Cloud VPS</span>
            <span className="rounded bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-300">$19/mo</span>
          </div>
          <p className="mt-2 text-sm text-slate-400">24/7 cloud hosting with Gold (XAUUSD) Risk Guard included across short-, medium-, and long-term horizons.</p>
        </button>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        {selected === "local_pc" && (
          <button type="button" onClick={onContinueLocalExport} className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400">
            Continue to Code Export
          </button>
        )}
        {selected === "cloud_vps" && (
          <button type="button" onClick={onStartVpsCheckout} className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-amber-300">
            Activate Cloud VPS ($19/mo) + Risk Guard
          </button>
        )}
      </div>
    </section>
  );
}