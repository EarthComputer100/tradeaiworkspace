"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Activity,
  Sliders,
  X,
  Play,
  HelpCircle,
} from "lucide-react";

function RiskGuardWhyCallout({ onClose }: { onClose: () => void }) {
  return (
    <div className="mt-4 text-left rounded-xl bg-slate-950 border border-emerald-500/40 p-4 sm:p-5 shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs sm:text-sm">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>What Are Pre-Flight Risk Guards—and Why Every Robot Needs Them</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close explanation"
          className="text-slate-400 hover:text-white p-1 rounded-md transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed mt-2">
        An automated robot executes rules literally—even when broker spreads widen 5x during
        rollover or a sudden volatility shock breaks normal market liquidity.{" "}
        <strong className="text-white">Pre-Flight Risk Guards</strong> are deterministic
        circuit-breaker modules compiled directly into your MQL5 or Pine Script v6 code to block
        bad fills before they happen:
      </p>

      <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-300">
        <li className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
          <strong className="text-emerald-400 block mb-0.5">1. Stops Spread-Spike Fills</strong>
          Blocks entries when broker spread exceeds your ceiling during illiquid hours or news spikes.
        </li>
        <li className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
          <strong className="text-emerald-400 block mb-0.5">2. Caps Single-Day Drawdown</strong>
          Pauses new trades for the server day if losses hit your preset equity threshold.
        </li>
        <li className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
          <strong className="text-emerald-400 block mb-0.5">3. Normalizes Volatility Sizing</strong>
          Adjusts position size inversely to ATR so sudden volatility spikes don&apos;t over-leverage your account.
        </li>
        <li className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
          <strong className="text-emerald-400 block mb-0.5">4. Enforces Session Discipline</strong>
          Restricts execution strictly to the liquid trading windows your strategy was backtested on.
        </li>
      </ul>
    </div>
  );
}

export function PreFlightRiskTrigger() {
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const [showHeaderCallout, setShowHeaderCallout] = useState(false);
  const [showModalCallout, setShowModalCallout] = useState(false);

  const [guardsEnabled, setGuardsEnabled] = useState(true);
  const [spreadSpikePts, setSpreadSpikePts] = useState(45);

  const maxDrawdown = guardsEnabled ? "3.1%" : "18.7%";
  const blockedBadFills = guardsEnabled ? 6 : 0;
  const worstSlippageLoss = guardsEnabled ? "-$140" : "-$1,420";

  return (
    <>
      {/* Trigger Button + ? Help Icon */}
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setIsSandboxOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-500/50 text-xs sm:text-sm font-medium text-emerald-400 transition"
        >
          <Play className="w-3.5 h-3.5 fill-emerald-400" />
          <span>Preview Risk Guard Sandbox</span>
        </button>

        <button
          type="button"
          onClick={() => setShowHeaderCallout((prev) => !prev)}
          aria-expanded={showHeaderCallout}
          title="Why is this important for a trading robot?"
          className={`p-2 rounded-xl border transition ${
            showHeaderCallout
              ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
              : "bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-emerald-400"
          }`}
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {/* Expandable ? Callout under Header */}
      {showHeaderCallout && (
        <div className="max-w-3xl mx-auto">
          <RiskGuardWhyCallout onClose={() => setShowHeaderCallout(false)} />
        </div>
      )}

      {/* Interactive Sandbox Modal */}
      {isSandboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setIsSandboxOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl bg-slate-900 border border-slate-700 p-6 sm:p-8 shadow-2xl my-auto text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsSandboxOpen(false)}
              aria-label="Close sandbox preview"
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pb-6 border-b border-slate-800 pr-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                    <Activity className="w-4 h-4" />
                    <span>Interactive Pre-Flight Risk Sandbox</span>
                    <button
                      type="button"
                      onClick={() => setShowModalCallout((prev) => !prev)}
                      aria-expanded={showModalCallout}
                      aria-label="Explain Pre-Flight Risk Guards"
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-full border transition ${
                        showModalCallout
                          ? "bg-emerald-500 text-slate-950 border-emerald-400"
                          : "bg-slate-800 text-emerald-400 border-slate-600 hover:border-emerald-400"
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-white">
                    Simulated Volatility &amp; Spread Gate Telemetry
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Toggle the deterministic guard layer during a{" "}
                    <span className="text-slate-200 font-medium">{spreadSpikePts}-point</span>{" "}
                    spread spike.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setGuardsEnabled(!guardsEnabled)}
                  className={`px-5 py-3 rounded-xl font-semibold text-sm flex items-center gap-2.5 transition shrink-0 ${
                    guardsEnabled
                      ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                      : "bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30"
                  }`}
                >
                  {guardsEnabled ? (
                    <>
                      <ShieldCheck className="w-5 h-5" />
                      <span>Pre-Flight Guards: ON</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-5 h-5" />
                      <span>Pre-Flight Guards: OFF</span>
                    </>
                  )}
                </button>
              </div>

              {showModalCallout && (
                <RiskGuardWhyCallout onClose={() => setShowModalCallout(false)} />
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-6 items-center">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span className="flex items-center gap-1.5 font-medium text-slate-200">
                    <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                    Broker Spread Spike
                  </span>
                  <span className="font-mono text-emerald-400 font-semibold">
                    {spreadSpikePts} pts
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={90}
                  step={5}
                  value={spreadSpikePts}
                  onChange={(e) => setSpreadSpikePts(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <p className="text-[11px] text-slate-500 mt-2">
                  Max Spread Gate: <span className="text-slate-300">25 pts</span> | Daily Drawdown
                  Breaker: <span className="text-slate-300">3.0%</span>
                </p>
              </div>

              <div className="lg:col-span-2 grid grid-cols-3 gap-3 sm:gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">Simulated Max DD</div>
                  <div
                    className={`text-2xl sm:text-3xl font-bold mt-1 ${
                      guardsEnabled ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {maxDrawdown}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {guardsEnabled ? "Capped by breaker" : "Uncapped losses"}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">Blocked Bad Fills</div>
                  <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
                    {blockedBadFills}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {guardsEnabled ? "Filtered pre-entry" : "Filled wide spread"}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">Shock Impact</div>
                  <div
                    className={`text-2xl sm:text-3xl font-bold mt-1 ${
                      guardsEnabled ? "text-slate-200" : "text-rose-400"
                    }`}
                  >
                    {worstSlippageLoss}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">$10k sandbox test</div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-400">
                Included with 1-click auto-attach on{" "}
                <strong className="text-white">Pro ($29/mo)</strong> and{" "}
                <strong className="text-white">Advanced ($99/mo)</strong>.
              </span>
              <button
                type="button"
                onClick={() => setIsSandboxOpen(false)}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition"
              >
                Choose a Plan Below
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}