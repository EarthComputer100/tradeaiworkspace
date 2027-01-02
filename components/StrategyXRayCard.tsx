"use client";

import React from "react";
import Link from "next/link";

interface StrategyXRayCardProps {
  robotName: string;
  symbol: string;
  timeframe: string;
  logicEngine: "ema" | "rsi" | string;
  fastPeriod: number;
  slowPeriod: number;
  rsiPeriod: number;
  atrThreshold: number;
  drawdownPct: number;
  sourceLabel?: string;
  brokerDemoUrl?: string;
}

export function StrategyXRayCard({
  robotName,
  symbol,
  timeframe,
  logicEngine,
  fastPeriod,
  slowPeriod,
  rsiPeriod,
  atrThreshold,
  drawdownPct,
  sourceLabel = "Imported Strategy Rule",
  brokerDemoUrl = process.env.NEXT_PUBLIC_BROKER_DEMO_URL,
}: StrategyXRayCardProps) {
  const isRsi = logicEngine === "rsi";
  const actualRule = isRsi
    ? `RSI(${rsiPeriod}) mean-reversion + volatility filter`
    : `Moving Average Crossover (${fastPeriod} / ${slowPeriod}) + volatility filter`;

  const hasTightGap = !isRsi && slowPeriod - fastPeriod < 6;
  const realityScore = hasTightGap ? 72 : 86;

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0b1323] p-5 sm:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
            Strategy X-Ray
          </span>
          <h3 className="mt-2 text-lg font-bold text-white">
            {robotName || "Decoded Strategy"}
          </h3>
          <p className="text-xs text-slate-400">
            Source: {sourceLabel} · {symbol} ({timeframe})
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[#050912] px-4 py-2 text-right">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Clarity Score
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            {realityScore}
            <span className="text-xs font-normal text-slate-500">/100</span>
          </div>
        </div>
      </div>

      {/* Claim vs Reality Grid */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#050912] p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Core Mechanical Rule
          </div>
          <p className="mt-1.5 text-sm font-medium text-white">{actualRule}</p>
          <p className="mt-1 text-xs text-slate-400">
            Noise guard: ATR(14) minimum {atrThreshold}. No hidden magic—just clean, testable logic.
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
            Auto-Added Safety Guardrails
          </div>
          <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
            <li>• Non-custodial alert at {drawdownPct}% drawdown (alert only)</li>
            <li>• Max 1%–15% drawdown range enforced</li>
            {hasTightGap && (
              <li className="text-amber-300">
                • Fast/slow periods are very close—higher whipsaw risk
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Pre-flight Checklist + Broker Handoff */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#050912] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-semibold text-white">
            Ready to test on a demo account?
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Compare this rule in the Robot Research Arena or forward it to a broker demo setup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/arena"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:text-white"
          >
            Send to Arena
          </Link>
          {brokerDemoUrl && (
            <a
              href={brokerDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 px-3.5 py-2 text-xs font-bold text-[#050912] transition hover:opacity-90"
            >
              Open Broker Demo ↗
            </a>
          )}
        </div>
      </div>
    </section>
  );
}