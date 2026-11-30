'use client';

import React, { useState } from 'react';
import {
  STARTER_STRATEGY_TEMPLATES,
  type StrategyTemplate,
} from '@/lib/templates/starter-strategies';

export type TradingGoal =
  | 'prop_discipline'
  | 'trend_following'
  | 'gold_momentum'
  | 'mean_reversion'
  | 'swing_trading';

export type MarketChoice = 'XAUUSD' | 'EURUSD' | 'GBPUSD' | 'USDJPY' | 'NAS100';
export type StyleChoice = 'scalping' | 'intraday' | 'swing';
export type RiskProfileChoice = 'conservative' | 'balanced' | 'active';

interface StartHereOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: StrategyTemplate) => void;
  onOpenStrategyReader: () => void;
  onOpenCloudLibrary: () => void;
  onApplyWizardGraph: (payload: {
    name: string;
    nodes: any[];
    edges: any[];
    experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  }) => void;
}

const GOALS: Array<{ id: TradingGoal; title: string; desc: string }> = [
  {
    id: 'prop_discipline',
    title: 'Prop-Rule Discipline & Drawdown Guard',
    desc: 'Strict stop-loss, session control, and alert-only drawdown monitoring.',
  },
  {
    id: 'gold_momentum',
    title: 'Gold (XAUUSD) Volatility Momentum',
    desc: 'Captures directional XAUUSD moves using trend + ATR volatility filters.',
  },
  {
    id: 'trend_following',
    title: 'Multi-Timeframe Trend Following',
    desc: 'Aligns higher-timeframe trend direction with lower-timeframe entries.',
  },
  {
    id: 'mean_reversion',
    title: 'Range & Mean Reversion',
    desc: 'Identifies overextended RSI / Bollinger Band conditions.',
  },
  {
    id: 'swing_trading',
    title: 'Multi-Day Swing Structure',
    desc: 'Lower trade frequency on H4/D1 with wider ATR-scaled protection.',
  },
];

const MARKETS: Array<{ symbol: MarketChoice; label: string; category: string }> = [
  { symbol: 'XAUUSD', label: 'Gold (XAUUSD)', category: 'Metals' },
  { symbol: 'EURUSD', label: 'EUR / USD', category: 'Forex Major' },
  { symbol: 'GBPUSD', label: 'GBP / USD', category: 'Forex Major' },
  { symbol: 'USDJPY', label: 'USD / JPY', category: 'Forex Major' },
  { symbol: 'NAS100', label: 'US Tech 100 (NAS100)', category: 'Indices' },
];

export function StartHereOverlay({
  isOpen,
  onClose,
  onSelectTemplate,
  onOpenStrategyReader,
  onOpenCloudLibrary,
  onApplyWizardGraph,
}: StartHereOverlayProps) {
  const [view, setView] = useState<'hub' | 'wizard' | 'templates'>('hub');
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [goal, setGoal] = useState<TradingGoal>('prop_discipline');
  const [market, setMarket] = useState<MarketChoice>('XAUUSD');
  const [style, setStyle] = useState<StyleChoice>('intraday');
  const [riskProfile, setRiskProfile] = useState<RiskProfileChoice>('conservative');

  if (!isOpen) return null;

  const handleGenerateFromWizard = () => {
    const timeframe = style === 'scalping' ? 'M15' : style === 'intraday' ? 'H1' : 'H4';
    const htf = style === 'scalping' ? 'H1' : style === 'intraday' ? 'H4' : 'D1';

    const riskPerTradePct =
      riskProfile === 'conservative' ? 0.5 : riskProfile === 'balanced' ? 1.0 : 1.5;
    const drawdownAlertPct =
      riskProfile === 'conservative' ? 3.0 : riskProfile === 'balanced' ? 5.0 : 8.0;
    const stopLossPips = style === 'scalping' ? 25 : style === 'intraday' ? 45 : 90;
    const takeProfitPips = stopLossPips * 2;

    const primaryIndicator =
      goal === 'mean_reversion'
        ? {
            indicatorCode: 'BBANDS',
            label: 'Bollinger Bands (20, 2.0)',
            params: { period: 20, deviation: 2.0 },
          }
        : goal === 'gold_momentum'
          ? {
              indicatorCode: 'PSAR',
              label: 'Parabolic SAR (0.02, 0.2)',
              params: { step: 0.02, maximum: 0.2 },
            }
          : {
              indicatorCode: 'EMA',
              label: 'Trend EMA (50)',
              params: { period: 50 },
            };

    const secondaryIndicator =
      goal === 'mean_reversion'
        ? {
            indicatorCode: 'RSI',
            label: 'RSI Filter (14)',
            params: { period: 14, oversold: 30, overbought: 70 },
          }
        : {
            indicatorCode: 'ATR',
            label: 'ATR Volatility (14)',
            params: { period: 14 },
          };

    const strategyTitle = `${market}_${timeframe}_${goal.toUpperCase()}`;

    const nodes = [
      {
        id: 'wiz-market-1',
        type: 'marketNode',
        position: { x: 60, y: 150 },
        data: {
          label: `${market} (${timeframe})`,
          symbol: market,
          timeframe,
          magicNumber: 20261129,
        },
      },
      {
        id: 'wiz-ind-1',
        type: 'indicatorNode',
        position: { x: 320, y: 70 },
        data: {
          group: 'core',
          label: primaryIndicator.label,
          indicatorCode: primaryIndicator.indicatorCode,
          timeframeOverride: htf,
          params: primaryIndicator.params,
          shift: 1,
        },
      },
      {
        id: 'wiz-ind-2',
        type: 'indicatorNode',
        position: { x: 320, y: 230 },
        data: {
          group: 'core',
          label: secondaryIndicator.label,
          indicatorCode: secondaryIndicator.indicatorCode,
          timeframeOverride: 'CHART',
          params: secondaryIndicator.params,
          shift: 1,
        },
      },
      {
        id: 'wiz-cond-1',
        type: 'conditionNode',
        position: { x: 590, y: 150 },
        data: {
          label: 'AND Confirmation Gate',
          operator: 'AND_GATE',
          signalDirection: 'LONG',
        },
      },
      {
        id: 'wiz-pos-1',
        type: 'positionManagementNode',
        position: { x: 850, y: 80 },
        data: {
          label: `SL ${stopLossPips} / TP ${takeProfitPips} Pips`,
          stopLossPips,
          takeProfitPips,
          breakEven: { enabled: true, triggerPips: Math.round(stopLossPips * 0.6), lockPips: 2 },
          trailingStop: { enabled: false, trailStartPips: stopLossPips, trailStepPips: 10 },
          partialClose: { enabled: true, triggerPips: stopLossPips, closePercent: 50 },
          oppositeSignalExit: true,
          maxHoldingMinutes: 0,
        },
      },
      {
        id: 'wiz-risk-1',
        type: 'riskPortfolioNode',
        position: { x: 850, y: 240 },
        data: {
          label: `Alert-Only DD (${drawdownAlertPct}%)`,
          riskPerTradePct,
          maxOpenPositions: 1,
          maxConsecutiveLosses: 3,
          maxLotSize: 0.05,
          drawdownAlertPct,
          notifyEmail: true,
          notifyPush: true,
          userOptInAutoClose: false,
        },
      },
    ];

    const edges = [
      { id: 'e-wiz-1', source: 'wiz-market-1', target: 'wiz-ind-1' },
      { id: 'e-wiz-2', source: 'wiz-market-1', target: 'wiz-ind-2' },
      { id: 'e-wiz-3', source: 'wiz-ind-1', target: 'wiz-cond-1' },
      { id: 'e-wiz-4', source: 'wiz-ind-2', target: 'wiz-cond-1' },
      { id: 'e-wiz-5', source: 'wiz-cond-1', target: 'wiz-pos-1' },
      { id: 'e-wiz-6', source: 'wiz-pos-1', target: 'wiz-risk-1' },
    ];

    onApplyWizardGraph({
      name: strategyTitle,
      nodes,
      edges,
      experienceLevel: 'beginner',
    });
    onClose();
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0B0D10]/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-4xl rounded-xl border border-[#2A2F38] bg-[#14171C] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#181B20] px-6 py-4">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-[#2EBD85] uppercase">
              TradeaiWorkSpace ยท Discover ยท Build ยท Validate ยท Test ยท Automate
            </div>
            <h2 className="mt-0.5 text-lg font-semibold text-white">
              {view === 'hub' && 'Choose how you would like to build your strategy'}
              {view === 'wizard' && `Guided Strategy Architect ยท Step ${step} of 4`}
              {view === 'templates' && 'Verified Starter Blueprints'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {view !== 'hub' && (
              <button
                type="button"
                onClick={() => {
                  setView('hub');
                  setStep(1);
                }}
                className="rounded border border-[#2A2F38] bg-[#121417] px-3 py-1.5 text-xs text-[#CBD5E1] hover:border-[#2EBD85]/50 hover:text-white"
              >
                โ All Modes
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 text-xs text-[#94A3B8] hover:text-white"
              title="Close welcome overlay"
            >
              โ•
            </button>
          </div>
        </div>

        {/* VIEW 1: 3-MODE HUB */}
        {view === 'hub' && (
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Mode 1: AI Guided Builder */}
              <button
                type="button"
                onClick={() => {
                  setView('wizard');
                  setStep(1);
                }}
                className="group flex flex-col justify-between rounded-xl border border-[#2EBD85]/50 bg-[#181B20] p-5 text-left transition-all hover:border-[#2EBD85] hover:bg-[#1C2128]"
              >
                <div>
                  <span className="inline-block rounded bg-[#2EBD85]/15 px-2 py-0.5 text-[10px] font-semibold text-[#2EBD85] uppercase">
                    Recommended for Beginners
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-white group-hover:text-[#2EBD85]">
                    Guided Strategy Wizard
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    Answer 4 quick questions about your market, style, and risk tolerance. Builds a complete visual strategy with alert-only drawdown guardrails.
                  </p>
                </div>
                <div className="mt-5 text-xs font-semibold text-[#2EBD85]">
                  Start 4-Step Wizard โ’
                </div>
              </button>

              {/* Mode 2: Starter Template Library */}
              <button
                type="button"
                onClick={() => setView('templates')}
                className="group flex flex-col justify-between rounded-xl border border-[#2A2F38] bg-[#181B20] p-5 text-left transition-all hover:border-[#38BDF8]/60 hover:bg-[#1C2128]"
              >
                <div>
                  <span className="inline-block rounded bg-[#38BDF8]/15 px-2 py-0.5 text-[10px] font-semibold text-[#38BDF8] uppercase">
                    Beginner to Intermediate
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-white group-hover:text-[#38BDF8]">
                    Strategy Template Library
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    Load pre-wired trend, breakout, or mean-reversion blueprints in one click, inspect every rule in plain English, and customize parameters.
                  </p>
                </div>
                <div className="mt-5 text-xs font-semibold text-[#38BDF8]">
                  Browse {STARTER_STRATEGY_TEMPLATES.length} Templates โ’
                </div>
              </button>

              {/* Mode 3: Professional Strategy Canvas */}
              <button
                type="button"
                onClick={onClose}
                className="group flex flex-col justify-between rounded-xl border border-[#2A2F38] bg-[#181B20] p-5 text-left transition-all hover:border-[#D99B26]/60 hover:bg-[#1C2128]"
              >
                <div>
                  <span className="inline-block rounded bg-[#D99B26]/15 px-2 py-0.5 text-[10px] font-semibold text-[#D99B26] uppercase">
                    Intermediate to Advanced
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-white group-hover:text-[#D99B26]">
                    Professional Strategy Canvas
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    Full manual control across all 9 block categories, 16 technical indicators, independent per-node timeframes, and MQL5 / Pine v6 export.
                  </p>
                </div>
                <div className="mt-5 text-xs font-semibold text-[#D99B26]">
                  Open Visual Canvas โ’
                </div>
              </button>
            </div>

            {/* Universal Bridge Row: AI Strategy Reader + Cloud Library */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2A2F38] bg-[#121417] px-4 py-3 text-xs">
              <div className="text-[#94A3B8]">
                Have trading notes, a YouTube breakdown, or a saved cloud strategy?
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStrategyReader();
                  }}
                  className="rounded border border-[#2EBD85]/40 bg-[#2EBD85]/10 px-3 py-1.5 font-medium text-[#2EBD85] hover:bg-[#2EBD85]/20"
                >
                  Import via AI Strategy Reader
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCloudLibrary();
                  }}
                  className="rounded border border-[#2A2F38] bg-[#181B20] px-3 py-1.5 font-medium text-[#CBD5E1] hover:text-white"
                >
                  Continue Saved Strategy
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: 4-STEP GUIDED WIZARD */}
        {view === 'wizard' && (
          <div className="p-6 space-y-5">
            {/* Progress Bar */}
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((num) => (
                <div
                  key={num}
                  className={`h-1.5 rounded-full ${
                    num <= step ? 'bg-[#2EBD85]' : 'bg-[#2A2F38]'
                  }`}
                />
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-3">
                <div className="text-sm font-medium text-white">
                  1. What is your primary strategy objective?
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {GOALS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGoal(g.id)}
                      className={`rounded-lg border p-3.5 text-left transition-colors ${
                        goal === g.id
                          ? 'border-[#2EBD85] bg-[#2EBD85]/10'
                          : 'border-[#2A2F38] bg-[#181B20] hover:border-[#475569]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-white">{g.title}</div>
                      <div className="mt-1 text-[11px] text-[#94A3B8]">{g.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <div className="text-sm font-medium text-white">
                  2. Which instrument do you want to trade?
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {MARKETS.map((m) => (
                    <button
                      key={m.symbol}
                      type="button"
                      onClick={() => setMarket(m.symbol)}
                      className={`rounded-lg border p-3.5 text-left transition-colors ${
                        market === m.symbol
                          ? 'border-[#2EBD85] bg-[#2EBD85]/10'
                          : 'border-[#2A2F38] bg-[#181B20] hover:border-[#475569]'
                      }`}
                    >
                      <div className="text-[10px] uppercase text-[#94A3B8]">{m.category}</div>
                      <div className="mt-1 font-mono text-sm font-semibold text-white">
                        {m.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <div className="text-sm font-medium text-white">
                  3. Select your trading cadence & timeframe alignment
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      id: 'scalping' as StyleChoice,
                      title: 'Active Intraday (M15)',
                      desc: 'M15 execution filtered by H1 higher-timeframe structure.',
                    },
                    {
                      id: 'intraday' as StyleChoice,
                      title: 'Standard Intraday (H1)',
                      desc: 'Balanced H1 entries confirmed by H4 trend direction.',
                    },
                    {
                      id: 'swing' as StyleChoice,
                      title: 'Multi-Day Swing (H4)',
                      desc: 'Lower-noise H4 signals aligned with D1 macro trend.',
                    },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStyle(s.id)}
                      className={`rounded-lg border p-4 text-left transition-colors ${
                        style === s.id
                          ? 'border-[#2EBD85] bg-[#2EBD85]/10'
                          : 'border-[#2A2F38] bg-[#181B20] hover:border-[#475569]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-white">{s.title}</div>
                      <div className="mt-1.5 text-[11px] text-[#94A3B8]">{s.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-3">
                <div className="text-sm font-medium text-white">
                  4. Configure non-custodial risk & drawdown alert threshold
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      id: 'conservative' as RiskProfileChoice,
                      title: 'Conservative (0.5% / Trade)',
                      desc: '3.0% alert-only drawdown threshold + strict break-even lock.',
                    },
                    {
                      id: 'balanced' as RiskProfileChoice,
                      title: 'Balanced (1.0% / Trade)',
                      desc: '5.0% alert-only drawdown threshold + 1:2 risk-reward target.',
                    },
                    {
                      id: 'active' as RiskProfileChoice,
                      title: 'Active (1.5% / Trade)',
                      desc: '8.0% alert-only drawdown threshold (within 1%โ€“15% limit).',
                    },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRiskProfile(r.id)}
                      className={`rounded-lg border p-4 text-left transition-colors ${
                        riskProfile === r.id
                          ? 'border-[#2EBD85] bg-[#2EBD85]/10'
                          : 'border-[#2A2F38] bg-[#181B20] hover:border-[#475569]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-white">{r.title}</div>
                      <div className="mt-1.5 text-[11px] text-[#94A3B8]">{r.desc}</div>
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#64748B]">
                  Note: Drawdown alerts notify you via MT5 / TradingView without automatically closing positions unless you explicitly opt in.
                </p>
              </div>
            )}

            {/* Wizard Navigation Footer */}
            <div className="flex items-center justify-between border-t border-[#2A2F38] pt-4">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
                className="rounded border border-[#2A2F38] bg-[#181B20] px-4 py-1.5 text-xs text-[#CBD5E1] disabled:opacity-40"
              >
                โ Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => ((s + 1) as 1 | 2 | 3 | 4))}
                  className="rounded bg-[#2EBD85] px-5 py-1.5 text-xs font-semibold text-[#0B0D10] hover:bg-[#34D399]"
                >
                  Next Step โ’
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerateFromWizard}
                  className="rounded bg-[#2EBD85] px-5 py-1.5 text-xs font-semibold text-[#0B0D10] hover:bg-[#34D399]"
                >
                  Build Strategy on Canvas โ“
                </button>
              )}
            </div>
          </div>
        )}

        {/* VIEW 3: ONE-CLICK STARTER TEMPLATES */}
        {view === 'templates' && (
          <div className="p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {STARTER_STRATEGY_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex flex-col justify-between rounded-lg border border-[#2A2F38] bg-[#181B20] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{tpl.name}</span>
                      <span className="rounded bg-[#22262E] px-2 py-0.5 font-mono text-[10px] text-[#2EBD85]">
                        {tpl.recommendedSymbol} ยท {tpl.defaultTimeframe}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                      {tpl.plainEnglishSummary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTemplate(tpl);
                      onClose();
                    }}
                    className="mt-4 w-full rounded border border-[#2EBD85]/50 bg-[#2EBD85]/15 py-1.5 text-xs font-semibold text-[#2EBD85] hover:bg-[#2EBD85]/25"
                  >
                    Load Blueprint onto Canvas
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
