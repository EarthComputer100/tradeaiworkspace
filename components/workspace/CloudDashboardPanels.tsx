"use client";
import React, { useEffect, useState } from "react";
import type { AlertPreferences, RegionMode, RiskGuardTier, StrategySignalLogEntry } from "@/lib/workspace/routing-types";

interface CloudDashboardPanelsProps {
  strategyName: string;
  symbol: string;
  parametersSummary: string;
  tiers: RiskGuardTier[];
  logs: StrategySignalLogEntry[];
  regionMode: RegionMode;
  onRegionModeChange: (mode: RegionMode) => void;
  alerts: AlertPreferences;
  onToggleAlert: (key: keyof AlertPreferences) => void;
  onSubmitAdjustmentRequest: (message: string) => void;
}

function formatElapsed(isoString: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - Date.parse(isoString)) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  return `${hours} hr${hours === 1 ? "" : "s"} ago`;
}

export function CloudDashboardPanels({
  strategyName, symbol, parametersSummary, tiers, logs, regionMode, onRegionModeChange, alerts, onToggleAlert, onSubmitAdjustmentRequest,
}: CloudDashboardPanelsProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [note, setNote] = useState("");
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3">
        <div>
          <span className="text-xs text-slate-400">Routing Context: </span>
          <span className="text-sm font-medium text-white">
            {regionMode === "auto" ? "Auto-Detected" : regionMode === "us" ? "US Regulated Preview" : "Non-US Preview"}
          </span>
        </div>
        <div className="flex gap-1.5">
          {(["auto", "us", "non_us"] as RegionMode[]).map((mode) => (
            <button key={mode} type="button" onClick={() => onRegionModeChange(mode)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${regionMode === mode ? "bg-slate-100 text-slate-950" : "bg-slate-900 text-slate-300 hover:bg-slate-800"}`}>
              {mode === "auto" ? "Auto" : mode === "us" ? "US" : "Non-US"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">Gold (XAUUSD) Risk Guard</h3>
              <p className="text-xs text-slate-400">Included with Cloud VPS subscription</p>
            </div>
            <span className="rounded bg-slate-900 px-2.5 py-1 text-xs text-amber-300">XAUUSD</span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {tiers.map((tier) => (
              <div key={tier.id} className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <div className="text-xs text-slate-400">{tier.label}</div>
                <div className="text-xs font-medium text-slate-300">{tier.timeframes}</div>
                <div className={`mt-2 inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                  tier.signal === "BUY" ? "bg-emerald-500/20 text-emerald-300" : tier.signal === "SELL" ? "bg-rose-500/20 text-rose-300" : "bg-slate-700/60 text-slate-200"
                }`}>{tier.signal}</div>
                <p className="mt-2 text-[11px] text-slate-400">{tier.confidenceNote}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">{strategyName}</h3>
              <p className="text-xs text-slate-400">Active Strategy · {symbol}</p>
            </div>
            <span className="rounded bg-emerald-500/15 px-2.5 py-1 text-xs text-emerald-300">Monitoring</span>
          </div>
          <p className="mt-3 rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-300">{parametersSummary}</p>
          <div className="mt-4">
            <div className="mb-2 text-xs font-medium text-slate-300">Canvas Alert Channels</div>
            <div className="flex flex-wrap gap-2">
              {([["email", "Email"], ["messaging", "LINE / Messenger"], ["push", "Push"], ["sound", "Sound"], ["vibration", "Vibration"]] as [keyof AlertPreferences, string][]).map(([key, label]) => (
                <button key={key} type="button" onClick={() => onToggleAlert(key)}
                  className={`rounded-md border px-2.5 py-1 text-xs ${alerts[key] ? "border-sky-400 bg-sky-500/15 text-sky-200" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-slate-800 bg-slate-950 p-5">
        <h3 className="text-base font-semibold text-white">Signal Execution Log</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-4">Strategy</th>
                <th className="py-2 pr-4">Signal</th>
                <th className="py-2 pr-4">Generated At</th>
                <th className="py-2 pr-4">Elapsed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {logs.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-2 pr-4 text-slate-200">{entry.strategyName} ({entry.symbol} {entry.timeframe})</td>
                  <td className="py-2 pr-4 font-medium text-sky-300">{entry.action}</td>
                  <td className="py-2 pr-4 text-slate-300">{new Date(entry.generatedAtIso).toLocaleTimeString()}</td>
                  <td className="py-2 pr-4 text-slate-400">{formatElapsed(entry.generatedAtIso, nowMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-950 p-5">
        <p className="text-xs text-slate-400">
          TradeaiWorkSpace provides automation, signals, and dashboard views. Broker custody, liquidity routing, and statutory e-accounting remain with your broker and local accounting firm.
        </p>
        <div className="mt-3 flex gap-2">
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Request a strategy/display adjustment..."
            className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500" />
          <button type="button" onClick={() => { if (!note.trim()) return; onSubmitAdjustmentRequest(note.trim()); setNote(""); }}
            className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-950 hover:bg-white">
            Send Request
          </button>
        </div>
      </section>
    </div>
  );
}