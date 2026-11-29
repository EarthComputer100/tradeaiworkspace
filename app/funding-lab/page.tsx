'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useBuilderStore } from '@/store/useBuilderStore';
import {
  PROP_PROGRAM_RULES,
  evaluateFundingReadiness,
  type PropProgramId,
} from '@/lib/funding/prop-rules';

const ACCOUNT_SIZES = [10000, 25000, 50000, 100000, 200000];

export default function FundingReadinessLabPage() {
  const { robotName, nodes, intelligence, passport } = useBuilderStore();

  const riskNodeData = useMemo(
    () => (nodes.find((n) => n.type === 'riskPortfolioNode')?.data as any) || {},
    [nodes]
  );

  const initialRiskPerTrade = Number(riskNodeData.riskPerTradePct ?? 1.0);
  const initialSlPips = intelligence.riskConfig.stopLossPips;
  const initialDdAlert = intelligence.riskConfig.drawdownAlertPct;
  const autoCloseOptIn = Boolean(riskNodeData.userOptInAutoClose);

  const [programId, setProgramId] = useState<PropProgramId>('ftmo-1step');
  const [accountSizeUsd, setAccountSizeUsd] = useState<number>(100000);
  const [riskPerTradePct, setRiskPerTradePct] = useState<number>(initialRiskPerTrade);
  const [worstDayLossStreak, setWorstDayLossStreak] = useState<number>(3);
  const [observedMaxDrawdownPct, setObservedMaxDrawdownPct] = useState<number>(
    passport.mt5Metrics ? passport.mt5Metrics.maxDrawdownPct : 4.2
  );
  const [bestDayProfitSharePct, setBestDayProfitSharePct] = useState<number>(35);
  const [tradingDaysCount, setTradingDaysCount] = useState<number>(8);

  const diagnostics = useMemo(
    () =>
      evaluateFundingReadiness({
        programId,
        accountSizeUsd,
        riskPerTradePct,
        stopLossPips: initialSlPips,
        drawdownAlertPct: initialDdAlert,
        autoCloseOptIn,
        worstDayLossStreak,
        observedMaxDrawdownPct,
        bestDayProfitSharePct,
        tradingDaysCount,
        hasMt5Evidence: Boolean(passport.mt5Metrics),
      }),
    [
      programId,
      accountSizeUsd,
      riskPerTradePct,
      initialSlPips,
      initialDdAlert,
      autoCloseOptIn,
      worstDayLossStreak,
      observedMaxDrawdownPct,
      bestDayProfitSharePct,
      tradingDaysCount,
      passport.mt5Metrics,
    ]
  );

  return (
    <div className="min-h-screen bg-[#0F1115] text-[#E2E8F0]">
      <header className="border-b border-[#2A2F38] bg-[#14171C] px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#D99B26]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#D99B26] uppercase">
                Advanced Workspace · Versioned Rules Engine
              </span>
              <span className="rounded bg-[#22262E] px-2 py-0.5 font-mono text-[10px] text-[#38BDF8]">
                Passport {passport.passportId} · v{passport.version}
              </span>
            </div>
            <h1 className="mt-1 text-xl font-semibold text-white">
              Funding Readiness Laboratory
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/builder"
              className="rounded-lg border border-[#2A2F38] bg-[#181B20] px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#2EBD85]/50 hover:text-white"
            >
              ← Back to Strategy Canvas
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {(Object.keys(PROP_PROGRAM_RULES) as PropProgramId[]).map((key) => {
            const spec = PROP_PROGRAM_RULES[key];
            const selected = programId === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setProgramId(key)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  selected
                    ? 'border-[#2EBD85] bg-[#181B20] shadow-lg'
                    : 'border-[#2A2F38] bg-[#14171C] hover:border-[#475569]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold text-[#2EBD85] uppercase">
                    {spec.provider} · {spec.ruleVersion}
                  </span>
                  <span className="rounded bg-[#22262E] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]">
                    {spec.drawdownType}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-semibold text-white">
                  {spec.programName}
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 border-t border-[#2A2F38]/70 pt-2 font-mono text-[11px]">
                  <div>
                    <div className="text-[9px] text-[#64748B]">Daily Loss</div>
                    <div className="text-white">{spec.maxDailyLossPct}%</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[#64748B]">Max Loss</div>
                    <div className="text-white">{spec.maxOverallLossPct}%</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[#64748B]">Target</div>
                    <div className="text-[#2EBD85]">{spec.profitTargetPct}%</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-[#2A2F38] bg-[#14171C] p-5 lg:col-span-5">
            <div>
              <div className="text-xs font-semibold tracking-wider text-[#94A3B8] uppercase">
                1. Stress & Sizing Parameters
              </div>
              <p className="mt-1 text-xs text-[#64748B]">
                Pre-filled from <span className="font-mono text-[#CBD5E1]">{robotName}</span>. Adjust stress inputs to inspect breach thresholds.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#CBD5E1]">
                Simulated Account Size (USD)
              </label>
              <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                {ACCOUNT_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setAccountSizeUsd(sz)}
                    className={`rounded border py-1.5 font-mono text-[11px] ${
                      accountSizeUsd === sz
                        ? 'border-[#2EBD85] bg-[#2EBD85]/15 font-semibold text-[#2EBD85]'
                        : 'border-[#2A2F38] bg-[#181B20] text-[#94A3B8]'
                    }`}
                  >
                    ${sz / 1000}k
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#CBD5E1]">Risk Per Trade</span>
                <span className="font-mono font-semibold text-[#2EBD85]">
                  {riskPerTradePct.toFixed(2)}% ($
                  {((accountSizeUsd * riskPerTradePct) / 100).toLocaleString()})
                </span>
              </div>
              <input
                type="range"
                min="0.25"
                max="3.0"
                step="0.25"
                value={riskPerTradePct}
                onChange={(e) => setRiskPerTradePct(parseFloat(e.target.value))}
                className="mt-1.5 w-full accent-[#2EBD85]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#CBD5E1]">Worst-Day Consecutive Losses</span>
                <span className="font-mono font-semibold text-white">
                  {worstDayLossStreak} trades ({diagnostics.worstDaySimulatedLossPct}%)
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={worstDayLossStreak}
                onChange={(e) => setWorstDayLossStreak(parseInt(e.target.value, 10))}
                className="mt-1.5 w-full accent-[#38BDF8]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#CBD5E1]">
                  {passport.mt5Metrics ? 'MT5-Verified Max Drawdown' : 'Simulated Max Drawdown'}
                </span>
                <span className="font-mono font-semibold text-[#38BDF8]">
                  {observedMaxDrawdownPct.toFixed(2)}%
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="15.0"
                step="0.5"
                value={observedMaxDrawdownPct}
                onChange={(e) => setObservedMaxDrawdownPct(parseFloat(e.target.value))}
                className="mt-1.5 w-full accent-[#38BDF8]"
              />
            </div>

            {diagnostics.program.maxSingleDayProfitSharePct !== null ? (
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#CBD5E1]">Best Single-Day Profit Share</span>
                  <span className="font-mono font-semibold text-[#D99B26]">
                    {bestDayProfitSharePct}% (Cap: {diagnostics.program.maxSingleDayProfitSharePct}%)
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="90"
                  step="5"
                  value={bestDayProfitSharePct}
                  onChange={(e) => setBestDayProfitSharePct(parseInt(e.target.value, 10))}
                  className="mt-1.5 w-full accent-[#D99B26]"
                />
              </div>
            ) : (
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#CBD5E1]">Active Calendar Trading Days</span>
                  <span className="font-mono font-semibold text-white">
                    {tradingDaysCount} days (Min: {diagnostics.program.minTradingDays})
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="1"
                  value={tradingDaysCount}
                  onChange={(e) => setTradingDaysCount(parseInt(e.target.value, 10))}
                  className="mt-1.5 w-full accent-[#2EBD85]"
                />
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-xl border border-[#2A2F38] bg-[#14171C] p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2F38] pb-3">
              <div>
                <div className="text-xs font-semibold tracking-wider text-[#94A3B8] uppercase">
                  2. Programme Rule Alignment Audit
                </div>
                <div className="mt-0.5 text-xs text-[#64748B]">
                  {diagnostics.program.notes}
                </div>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  diagnostics.overallStatus === 'Technically Aligned'
                    ? 'bg-[#2EBD85]/15 text-[#2EBD85] border border-[#2EBD85]/40'
                    : diagnostics.overallStatus === 'Review Warnings'
                      ? 'bg-[#D99B26]/15 text-[#D99B26] border border-[#D99B26]/40'
                      : 'bg-[#D9534F]/15 text-[#D9534F] border border-[#D9534F]/40'
                }`}
              >
                {diagnostics.overallStatus}
              </span>
            </div>

            <div className="space-y-3">
              {diagnostics.checks.map((chk) => (
                <div
                  key={chk.id}
                  className="rounded-lg border border-[#2A2F38] bg-[#181B20] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{chk.ruleLabel}</span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        chk.status === 'Aligned'
                          ? 'bg-[#2EBD85]/15 text-[#2EBD85]'
                          : chk.status === 'Warning'
                            ? 'bg-[#D99B26]/15 text-[#D99B26]'
                            : 'bg-[#D9534F]/15 text-[#D9534F]'
                      }`}
                    >
                      {chk.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-[#64748B]">Rule Spec: </span>
                      <span className="font-mono text-[#CBD5E1]">{chk.programThreshold}</span>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Strategy: </span>
                      <span className="font-mono text-white">{chk.strategyObserved}</span>
                    </div>
                  </div>

                  <p className="text-[11px] leading-relaxed text-[#94A3B8]">
                    {chk.explanation}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-[#2A2F38] bg-[#121417] p-3 text-[11px] leading-relaxed text-[#64748B]">
              <strong className="text-[#94A3B8]">Software Compliance Notice:</strong> TradeaiWorkSpace is a non-custodial algorithmic development utility, not a proprietary trading firm or financial advisor. Technical rule alignment checks verify configuration parameters and user-supplied test metrics only; they do not predict or guarantee passing any evaluation challenge.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}