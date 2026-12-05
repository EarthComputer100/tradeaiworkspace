"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  gradeStrategyLogic,
  BrowsingEdition,
} from "@/lib/analyzer/gradeStrategyLogic";
import {
  REFERENCE_SHOWCASES,
  HYPOTHETICAL_PERFORMANCE_DISCLAIMER,
} from "@/data/referenceShowcases";
import { downloadStrategyPassport } from "@/lib/exportStrategyPassport";

const DEFAULT_PROMPTS: Record<BrowsingEdition, string> = {
  us: "Trade MGC on M15 during COMEX session using Bollinger Band mean reversion to VWAP when ADX is below 22, hard stop loss 18 ticks, 0.5% risk per trade.",
  global:
    "Trade XAUUSD on H1/M15 Asian range breakout with ATR(14) confirmation, hard stop loss 1.5x ATR, take profit 2.5R, 0.75% risk per trade.",
};

export function RegionalProofAndAnalyzerSection({
  edition,
}: {
  edition: BrowsingEdition;
}) {
  const [promptText, setPromptText] = useState<string>(DEFAULT_PROMPTS[edition]);
  const [isSignedIn] = useState<boolean>(false);

  const analysis = useMemo(
    () => gradeStrategyLogic(promptText, edition, isSignedIn),
    [promptText, edition, isSignedIn]
  );

  const filteredShowcases = useMemo(
    () =>
      REFERENCE_SHOWCASES.filter((item) =>
        item.editionAvailability.includes(edition)
      ),
    [edition]
  );

  const accentBadge =
    edition === "us"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
      : "border-sky-500/40 bg-sky-500/10 text-sky-700";

  return (
    <section className="space-y-10 pt-4">
      {/* Free AI Strategy Logic & Risk Analyzer */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <span
              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${accentBadge}`}
            >
              Free Diagnostic Tool
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              AI Strategy Logic &amp; Risk Analyzer
            </h2>
            <p className="text-xs text-slate-600">
              Grades rule clarity, hard stop-loss presence, and jurisdictional risk exposure in real time.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-slate-900 px-4 py-2 text-white">
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Readiness Score
              </div>
              <div className="text-xl font-bold">
                {analysis.totalScore}/100{" "}
                <span className="text-sm font-semibold text-emerald-400">
                  (Grade {analysis.grade})
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor={`strategy-analyzer-${edition}`}
            className="block text-xs font-semibold text-slate-700"
          >
            Paste or edit your trading rules ({edition.toUpperCase()} Edition Guardrails Active)
          </label>
          <textarea
            id={`strategy-analyzer-${edition}`}
            rows={3}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Describe entry trigger, timeframe, hard stop-loss, take-profit, and % risk per trade..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Score Breakdown Grid */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Rule Clarity</span>
              <span>
                {analysis.breakdown.ruleClarity.score}/{analysis.breakdown.ruleClarity.max}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              {analysis.breakdown.ruleClarity.notes[0] ??
                "Entry trigger, timeframe, and exit logic detected."}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Hard Stop-Loss</span>
              <span>
                {analysis.breakdown.stopLoss.score}/{analysis.breakdown.stopLoss.max}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              {analysis.breakdown.stopLoss.notes[0] ??
                "Explicit stop-loss invalidation guardrail verified."}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Risk Exposure</span>
              <span>
                {analysis.breakdown.riskExposure.score}/{analysis.breakdown.riskExposure.max}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              {analysis.breakdown.riskExposure.notes[0] ??
                "Within 0.5%–1.0% per-trade risk and regional parameters."}
            </p>
          </div>
        </div>

        {/* Gated Code Export CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-900 px-4 py-3 text-white">
          <div className="space-y-0.5">
            <div className="text-xs font-semibold">
              Deterministic MQL5 &amp; Pine Script v6 Blueprint Export
            </div>
            <div className="text-[11px] text-slate-300">
              {analysis.exportLocked
                ? "Create a free workspace account to unlock compiled .mq5 and .pine code exports."
                : "Unlocked: Export standalone MQL5 or Pine Script v6 source files."}
            </div>
          </div>

          {analysis.exportLocked ? (
            <Link
              href="/login"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Sign Up Free to Export Code
            </Link>
          ) : (
            <Link
              href="/builder"
              className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100"
            >
              Open in Strategy Builder
            </Link>
          )}
        </div>
      </div>

      {/* Reference Strategy Showcases & Strategy Passports */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900">
            Reference Strategy Showcases ({edition.toUpperCase()} Edition)
          </h2>
          <p className="text-xs text-slate-600">
            Pre-audited deterministic logic templates with downloadable Strategy Passports and embedded risk parameters.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredShowcases.map((passport) => (
            <div
              key={passport.passportId}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                    {passport.passportId}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {passport.rules.timeframes.join(" / ")} · Risk {passport.rules.riskPerTradePct}%
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">
                  {passport.name}
                </h3>

                <p className="text-xs text-slate-600">
                  <strong>{passport.instrument.symbol}:</strong> {passport.instrument.contractUnit} ({passport.instrument.tickValueNote})
                </p>

                <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
                  {passport.rules.entryConditions.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                  <li>
                    <strong>Stop-Loss:</strong> {passport.rules.stopLossRule}
                  </li>
                </ul>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-500">
                  Outputs: {passport.architecture.targetOutputs.join(", ")}
                </span>
                <button
                  type="button"
                  onClick={() => downloadStrategyPassport(passport)}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                >
                  Download Strategy Passport (.json)
                </button>
              </div>
            </div>
          ))}
        </div>

        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
          {HYPOTHETICAL_PERFORMANCE_DISCLAIMER}
        </p>
      </div>
    </section>
  );
}
