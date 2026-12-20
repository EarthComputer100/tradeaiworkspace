"use client";

import { useState } from "react";
import { ArenaPresetId, computeArenaScore } from "@/lib/arena-config";

interface ArenaSubmitModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted?: (entry: {
    displayName: string;
    strategyName: string;
    presetId: ArenaPresetId;
    netReturnPct: number;
    maxDrawdownPct: number;
    dailyLossMaxPct: number;
    riskPerTradePct: number;
    consistencyScore: number;
    robustnessScore: number;
    tradeCount: number;
    finalScore: number;
  }) => void;
}

export function ArenaSubmitModal({
  open,
  onClose,
  onSubmitted,
}: ArenaSubmitModalProps) {
  const [displayName, setDisplayName] = useState("");
  const [strategyName, setStrategyName] = useState("");
  const [presetId, setPresetId] = useState<ArenaPresetId>("gold_macd_30m_10m");
  const [netReturnPct, setNetReturnPct] = useState(6.5);
  const [maxDrawdownPct, setMaxDrawdownPct] = useState(3.2);
  const [dailyLossMaxPct, setDailyLossMaxPct] = useState(1.8);
  const [riskPerTradePct, setRiskPerTradePct] = useState(1.0);
  const [consistencyScore, setConsistencyScore] = useState(78);
  const [robustnessScore, setRobustnessScore] = useState(72);
  const [tradeCount, setTradeCount] = useState(18);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const compliant =
    maxDrawdownPct <= 10 &&
    dailyLossMaxPct <= 5 &&
    riskPerTradePct > 0 &&
    riskPerTradePct <= 2 &&
    tradeCount >= 10;

  const previewScore = computeArenaScore({
    netReturnPct,
    maxDrawdownPct,
    consistencyScore,
    robustnessScore,
    compliant,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (displayName.trim().length < 2) {
      setError("Display name must be at least 2 characters.");
      return;
    }
    if (strategyName.trim().length < 2) {
      setError("Strategy name must be at least 2 characters.");
      return;
    }
    if (!compliant) {
      setError(
        "Entry must stay within rules: Max 10% DD, Max 5% Daily Loss, Max 2% Risk/Trade, and at least 10 trades."
      );
      return;
    }
    if (!confirmed) {
      setError("Please confirm this is simulated research data only.");
      return;
    }

    onSubmitted?.({
      displayName: displayName.trim(),
      strategyName: strategyName.trim(),
      presetId,
      netReturnPct,
      maxDrawdownPct,
      dailyLossMaxPct,
      riskPerTradePct,
      consistencyScore,
      robustnessScore,
      tradeCount,
      finalScore: previewScore,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-emerald-500/30 bg-[#0b1220] p-6 text-slate-100 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">
              Submit Founding Challenge Entry
            </h2>
            <p className="text-xs text-slate-400">
              Free entry • Simulated XAUUSD research only
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-slate-300">Trader Display Name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. GoldPilot"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              />
            </label>

            <label className="block">
              <span className="text-slate-300">Strategy Name</span>
              <input
                type="text"
                value={strategyName}
                onChange={(e) => setStrategyName(e.target.value)}
                placeholder="e.g. MACD Pullback v1"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-slate-300">Gold MACD Preset</span>
            <select
              value={presetId}
              onChange={(e) => setPresetId(e.target.value as ArenaPresetId)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
            >
              <option value="gold_macd_30m_10m">
                30M &amp; 10M Gold MACD (Testing)
              </option>
              <option value="gold_macd_1h_2h">
                1H &amp; 2H Gold MACD (Responsive)
              </option>
              <option value="gold_macd_1h_4h">
                1H &amp; 4H Gold MACD (Macro)
              </option>
            </select>
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label className="block">
              <span className="text-slate-400">Return %</span>
              <input
                type="number"
                step="0.1"
                value={netReturnPct}
                onChange={(e) => setNetReturnPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono"
              />
            </label>
            <label className="block">
              <span className="text-slate-400">Max DD %</span>
              <input
                type="number"
                step="0.1"
                value={maxDrawdownPct}
                onChange={(e) => setMaxDrawdownPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono"
              />
            </label>
            <label className="block">
              <span className="text-slate-400">Daily Loss %</span>
              <input
                type="number"
                step="0.1"
                value={dailyLossMaxPct}
                onChange={(e) => setDailyLossMaxPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono"
              />
            </label>
            <label className="block">
              <span className="text-slate-400">Risk/Trade %</span>
              <input
                type="number"
                step="0.1"
                value={riskPerTradePct}
                onChange={(e) => setRiskPerTradePct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="block">
              <span className="text-slate-400">Consistency</span>
              <input
                type="number"
                min={0}
                max={100}
                value={consistencyScore}
                onChange={(e) => setConsistencyScore(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono"
              />
            </label>
            <label className="block">
              <span className="text-slate-400">Robustness</span>
              <input
                type="number"
                min={0}
                max={100}
                value={robustnessScore}
                onChange={(e) => setRobustnessScore(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono"
              />
            </label>
            <label className="block">
              <span className="text-slate-400">Trades</span>
              <input
                type="number"
                min={1}
                value={tradeCount}
                onChange={(e) => setTradeCount(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono"
              />
            </label>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2">
            <span className="text-slate-300">Estimated Risk-Adjusted Score</span>
            <span
              className={`font-mono text-sm font-bold ${
                compliant ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {previewScore.toFixed(2)} {compliant ? "(Compliant)" : "(Out of bounds)"}
            </span>
          </div>

          <label className="flex items-start gap-2 text-[11px] text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 accent-emerald-500"
            />
            <span>
              I confirm this entry is simulated research data only and follows
              the 10% max drawdown, 5% daily loss, and 2% risk-per-trade rules.
            </span>
          </label>

          {error && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-[11px] text-rose-300">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Submit Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
