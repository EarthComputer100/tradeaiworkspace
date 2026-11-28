'use client';

import React, { useState } from 'react';
import type { BlockCategoryId, ExperienceLevel } from '@/types/builder-v2';
import {
  STARTER_STRATEGY_TEMPLATES,
  type StrategyTemplate,
} from '@/lib/templates/starter-strategies';

interface BlockDefinition {
  id: string;
  label: string;
  nodeType: string;
  minLevel: ExperienceLevel;
  subGroup?: 'core' | 'advanced';
  defaultData: Record<string, unknown>;
}

interface CategoryGroup {
  id: BlockCategoryId;
  number: string;
  title: string;
  blocks: BlockDefinition[];
}

const LEVEL_WEIGHT: Record<ExperienceLevel, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

const BLOCK_CATEGORIES: CategoryGroup[] = [
  {
    id: '01_market_strategy',
    number: '01',
    title: 'Market & Strategy',
    blocks: [
      {
        id: 'market_anchor',
        label: 'Symbol & Timeframe Anchor',
        nodeType: 'marketNode',
        minLevel: 'beginner',
        defaultData: { symbol: 'EURUSD', timeframe: 'H1', magicNumber: 20261128 },
      },
    ],
  },
  {
    id: '02_technical_indicators',
    number: '02',
    title: 'Technical Indicators',
    blocks: [
      // Core Indicators
      {
        id: 'ind_ema',
        label: 'EMA (Exponential MA)',
        nodeType: 'indicatorNode',
        minLevel: 'beginner',
        subGroup: 'core',
        defaultData: { group: 'core', indicatorCode: 'EMA', timeframeOverride: 'CHART', params: { period: 200 }, shift: 1 },
      },
      {
        id: 'ind_rsi',
        label: 'RSI (Relative Strength)',
        nodeType: 'indicatorNode',
        minLevel: 'beginner',
        subGroup: 'core',
        defaultData: { group: 'core', indicatorCode: 'RSI', timeframeOverride: 'CHART', params: { period: 14, oversold: 30, overbought: 70 }, shift: 1 },
      },
      {
        id: 'ind_macd',
        label: 'MACD Crossover',
        nodeType: 'indicatorNode',
        minLevel: 'beginner',
        subGroup: 'core',
        defaultData: { group: 'core', indicatorCode: 'MACD', timeframeOverride: 'CHART', params: { fast: 12, slow: 26, signal: 9 }, shift: 1 },
      },
      {
        id: 'ind_atr',
        label: 'ATR (Volatility)',
        nodeType: 'indicatorNode',
        minLevel: 'beginner',
        subGroup: 'core',
        defaultData: { group: 'core', indicatorCode: 'ATR', timeframeOverride: 'CHART', params: { period: 14 }, shift: 1 },
      },
      {
        id: 'ind_bbands',
        label: 'Bollinger Bands (BB)',
        nodeType: 'indicatorNode',
        minLevel: 'beginner',
        subGroup: 'core',
        defaultData: { group: 'core', indicatorCode: 'BBANDS', timeframeOverride: 'CHART', params: { period: 20, deviation: 2.0 }, shift: 1 },
      },
      {
        id: 'ind_stochastic',
        label: 'Stochastic Oscillator',
        nodeType: 'indicatorNode',
        minLevel: 'beginner',
        subGroup: 'core',
        defaultData: { group: 'core', indicatorCode: 'STOCHASTIC', timeframeOverride: 'CHART', params: { kPeriod: 14, dPeriod: 3, slowing: 3, oversold: 20, overbought: 80 }, shift: 1 },
      },
      {
        id: 'ind_psar',
        label: 'Parabolic SAR',
        nodeType: 'indicatorNode',
        minLevel: 'beginner',
        subGroup: 'core',
        defaultData: { group: 'core', indicatorCode: 'PSAR', timeframeOverride: 'CHART', params: { step: 0.02, maximum: 0.2 }, shift: 1 },
      },
      // Advanced Indicators
      {
        id: 'ind_ao',
        label: 'Awesome Oscillator (AO)',
        nodeType: 'indicatorNode',
        minLevel: 'intermediate',
        subGroup: 'advanced',
        defaultData: { group: 'advanced', indicatorCode: 'AO', timeframeOverride: 'CHART', params: {}, shift: 1 },
      },
      {
        id: 'ind_stddev',
        label: 'Standard Deviation',
        nodeType: 'indicatorNode',
        minLevel: 'intermediate',
        subGroup: 'advanced',
        defaultData: { group: 'advanced', indicatorCode: 'STDDEV', timeframeOverride: 'CHART', params: { period: 20 }, shift: 1 },
      },
      {
        id: 'ind_demarker',
        label: 'DeMarker (DeM)',
        nodeType: 'indicatorNode',
        minLevel: 'intermediate',
        subGroup: 'advanced',
        defaultData: { group: 'advanced', indicatorCode: 'DEMARKER', timeframeOverride: 'CHART', params: { period: 14, oversold: 0.3, overbought: 0.7 }, shift: 1 },
      },
      {
        id: 'ind_obv',
        label: 'On-Balance Volume (OBV)',
        nodeType: 'indicatorNode',
        minLevel: 'intermediate',
        subGroup: 'advanced',
        defaultData: { group: 'advanced', indicatorCode: 'OBV', timeframeOverride: 'CHART', params: {}, shift: 1 },
      },
      {
        id: 'ind_mfi',
        label: 'Money Flow Index (MFI)',
        nodeType: 'indicatorNode',
        minLevel: 'intermediate',
        subGroup: 'advanced',
        defaultData: { group: 'advanced', indicatorCode: 'MFI', timeframeOverride: 'CHART', params: { period: 14, oversold: 20, overbought: 80 }, shift: 1 },
      },
      {
        id: 'ind_adx',
        label: 'ADX Trend Strength',
        nodeType: 'indicatorNode',
        minLevel: 'intermediate',
        subGroup: 'advanced',
        defaultData: { group: 'advanced', indicatorCode: 'ADX', timeframeOverride: 'H1', params: { period: 14, threshold: 25 }, shift: 1 },
      },
      {
        id: 'ind_ichimoku',
        label: 'Ichimoku Cloud',
        nodeType: 'indicatorNode',
        minLevel: 'intermediate',
        subGroup: 'advanced',
        defaultData: { group: 'advanced', indicatorCode: 'ICHIMOKU', timeframeOverride: 'H4', params: { tenkan: 9, kijun: 26, senkou: 52 }, shift: 1 },
      },
      {
        id: 'ind_vwap',
        label: 'VWAP Session Anchor',
        nodeType: 'indicatorNode',
        minLevel: 'intermediate',
        subGroup: 'advanced',
        defaultData: { group: 'advanced', indicatorCode: 'VWAP', timeframeOverride: 'M15', params: {}, shift: 1 },
      },
      {
        id: 'ind_supertrend',
        label: 'SuperTrend ATR',
        nodeType: 'indicatorNode',
        minLevel: 'intermediate',
        subGroup: 'advanced',
        defaultData: { group: 'advanced', indicatorCode: 'SUPERTREND', timeframeOverride: 'H1', params: { period: 10, multiplier: 3 }, shift: 1 },
      },
    ],
  },
  {
    id: '03_conditions_signals',
    number: '03',
    title: 'Conditions & Signals',
    blocks: [
      {
        id: 'cond_cross_up',
        label: 'Crossover Above -> Long',
        nodeType: 'conditionNode',
        minLevel: 'beginner',
        defaultData: { operator: 'CROSSOVER_ABOVE', signalDirection: 'LONG' },
      },
      {
        id: 'cond_cross_down',
        label: 'Crossunder Below -> Short',
        nodeType: 'conditionNode',
        minLevel: 'beginner',
        defaultData: { operator: 'CROSSUNDER_BELOW', signalDirection: 'SHORT' },
      },
      {
        id: 'cond_and_gate',
        label: 'AND Multi-Signal Gate',
        nodeType: 'conditionNode',
        minLevel: 'intermediate',
        defaultData: { operator: 'AND_GATE', signalDirection: 'LONG' },
      },
    ],
  },
  {
    id: '04_filters_utilities',
    number: '04',
    title: 'Filters & Utilities',
    blocks: [
      {
        id: 'filter_session',
        label: 'Trading Session Guard',
        nodeType: 'filterNode',
        minLevel: 'intermediate',
        defaultData: { filterType: 'SESSION_GUARD', sessionStartUtc: '07:00', sessionEndUtc: '16:00' },
      },
      {
        id: 'filter_cooldown',
        label: 'Post-Trade Cooldown',
        nodeType: 'filterNode',
        minLevel: 'intermediate',
        defaultData: { filterType: 'COOLDOWN', cooldownMinutes: 30 },
      },
    ],
  },
  {
    id: '05_risk_portfolio',
    number: '05',
    title: 'Risk & Portfolio',
    blocks: [
      {
        id: 'risk_guardrail',
        label: 'Risk & 1%-15% DD Guard',
        nodeType: 'riskPortfolioNode',
        minLevel: 'beginner',
        defaultData: {
          riskPerTradePct: 1.0,
          maxOpenPositions: 2,
          maxConsecutiveLosses: 3,
          maxLotSize: 1.0,
          drawdownAlertPct: 5.0,
          notifyEmail: true,
          notifyPush: true,
          userOptInAutoClose: false,
        },
      },
    ],
  },
  {
    id: '06_trade_execution',
    number: '06',
    title: 'Trade Execution',
    blocks: [
      {
        id: 'exec_market',
        label: 'Market Order & Broker Map',
        nodeType: 'tradeExecutionNode',
        minLevel: 'intermediate',
        defaultData: {
          orderType: 'MARKET',
          brokerSymbolMapping: '',
          maxSpreadPoints: 35,
          slippageTolerancePoints: 10,
          orderRetryAttempts: 3,
        },
      },
    ],
  },
  {
    id: '07_position_management',
    number: '07',
    title: 'Position Management',
    blocks: [
      {
        id: 'pos_lifecycle',
        label: 'SL/TP + Break-Even + Partial',
        nodeType: 'positionManagementNode',
        minLevel: 'beginner',
        defaultData: {
          stopLossPips: 40,
          takeProfitPips: 80,
          breakEven: { enabled: true, triggerPips: 20, lockPips: 2 },
          trailingStop: { enabled: false, trailStartPips: 35, trailStepPips: 10 },
          partialClose: { enabled: true, triggerPips: 30, closePercent: 50 },
          oppositeSignalExit: true,
          maxHoldingMinutes: 0,
        },
      },
    ],
  },
  {
    id: '08_validation_testing',
    number: '08',
    title: 'Validation & Testing',
    blocks: [
      {
        id: 'val_walkforward',
        label: 'Walk-Forward & Monte Carlo',
        nodeType: 'validationNode',
        minLevel: 'advanced',
        defaultData: { inSamplePct: 70, monteCarloRuns: 500 },
      },
    ],
  },
  {
    id: '09_deployment_monitoring',
    number: '09',
    title: 'Deployment & Monitoring',
    blocks: [
      {
        id: 'dep_heartbeat',
        label: 'EA Heartbeat & Push Alerts',
        nodeType: 'deploymentNode',
        minLevel: 'intermediate',
        defaultData: { enableHeartbeat: true, pushNotifications: true },
      },
    ],
  },
];

interface BlockLibrarySidebarProps {
  experienceLevel: ExperienceLevel;
  onAddBlock: (nodeType: string, data: Record<string, unknown>) => void;
  onSelectTemplate: (template: StrategyTemplate) => void;
}

export function BlockLibrarySidebar({
  experienceLevel,
  onAddBlock,
  onSelectTemplate,
}: BlockLibrarySidebarProps) {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'blocks' | 'templates'>('blocks');

  const userWeight = LEVEL_WEIGHT[experienceLevel];

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-[#2A2F38] bg-[#14171C] text-xs text-[#E2E8F0]">
      {/* Mode Tabs: Blocks vs Starter Templates */}
      <div className="grid grid-cols-2 border-b border-[#2A2F38] bg-[#181B20] p-1">
        <button
          type="button"
          onClick={() => setActiveTab('blocks')}
          className={`rounded py-1.5 font-medium transition-colors ${
            activeTab === 'blocks'
              ? 'bg-[#22262E] text-[#2EBD85]'
              : 'text-[#94A3B8] hover:text-[#E2E8F0]'
          }`}
        >
          9-Block Library
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('templates')}
          className={`rounded py-1.5 font-medium transition-colors ${
            activeTab === 'templates'
              ? 'bg-[#22262E] text-[#2EBD85]'
              : 'text-[#94A3B8] hover:text-[#E2E8F0]'
          }`}
        >
          Templates ({STARTER_STRATEGY_TEMPLATES.length})
        </button>
      </div>

      {activeTab === 'blocks' ? (
        <>
          <div className="p-2.5 border-b border-[#2A2F38]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search indicators or blocks..."
              className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 text-xs text-[#E2E8F0] placeholder-[#64748B] focus:border-[#2EBD85] focus:outline-none"
            />
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#2A2F38]">
            {BLOCK_CATEGORIES.map((cat) => {
              const visibleBlocks = cat.blocks.filter(
                (b) =>
                  LEVEL_WEIGHT[b.minLevel] <= userWeight &&
                  b.label.toLowerCase().includes(search.toLowerCase())
              );

              if (visibleBlocks.length === 0) return null;

              const coreBlocks = visibleBlocks.filter((b) => b.subGroup === 'core');
              const advBlocks = visibleBlocks.filter((b) => b.subGroup === 'advanced');
              const standardBlocks = visibleBlocks.filter((b) => !b.subGroup);

              return (
                <div key={cat.id} className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold tracking-wider text-[#94A3B8] uppercase text-[10px]">
                      {cat.number} · {cat.title}
                    </span>
                  </div>

                  {/* Category 02 Special Split: Core Indicators vs Advanced Indicators */}
                  {cat.id === '02_technical_indicators' ? (
                    <div className="space-y-2.5">
                      {coreBlocks.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[10px] font-medium text-[#2EBD85]">
                            Core Indicators
                          </div>
                          {coreBlocks.map((b) => (
                            <BlockButton key={b.id} block={b} onAdd={onAddBlock} />
                          ))}
                        </div>
                      )}
                      {advBlocks.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[10px] font-medium text-[#D99B26]">
                            Advanced Indicators
                          </div>
                          {advBlocks.map((b) => (
                            <BlockButton key={b.id} block={b} onAdd={onAddBlock} />
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {standardBlocks.map((b) => (
                        <BlockButton key={b.id} block={b} onAdd={onAddBlock} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-2.5 p-3">
          {STARTER_STRATEGY_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-lg border border-[#2A2F38] bg-[#181B20] p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#E2E8F0]">{tpl.name}</span>
                <span className="rounded bg-[#22262E] px-1.5 py-0.5 font-mono text-[10px] text-[#2EBD85]">
                  {tpl.recommendedSymbol} · {tpl.defaultTimeframe}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#94A3B8]">
                {tpl.plainEnglishSummary}
              </p>
              <button
                type="button"
                onClick={() => onSelectTemplate(tpl)}
                className="mt-1 w-full rounded border border-[#2EBD85]/40 bg-[#2EBD85]/10 py-1 font-medium text-[#2EBD85] hover:bg-[#2EBD85]/20"
              >
                Load onto Canvas
              </button>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}

function BlockButton({
  block,
  onAdd,
}: {
  block: BlockDefinition;
  onAdd: (nodeType: string, data: Record<string, unknown>) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onAdd(block.nodeType, { ...block.defaultData })}
      className="flex w-full items-center justify-between rounded border border-[#2A2F38] bg-[#181B20] px-2.5 py-1.5 text-left text-[11px] text-[#CBD5E1] transition-colors hover:border-[#2EBD85]/60 hover:text-white"
    >
      <span>{block.label}</span>
      <span className="text-[#64748B]">+</span>
    </button>
  );
}