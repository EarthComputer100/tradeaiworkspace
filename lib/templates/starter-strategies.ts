import type { Node, Edge } from '@xyflow/react';

export interface StrategyTemplate {
  id: string;
  name: string;
  category: 'Trend' | 'Mean Reversion' | 'Breakout';
  difficulty: 'beginner' | 'intermediate';
  recommendedSymbol: string;
  defaultTimeframe: string;
  plainEnglishSummary: string;
  nodes: Node[];
  edges: Edge[];
}

export const STARTER_STRATEGY_TEMPLATES: StrategyTemplate[] = [
  {
    id: 'tpl_macd_crossover',
    name: 'MACD Momentum Crossover',
    category: 'Trend',
    difficulty: 'beginner',
    recommendedSymbol: 'EURUSD',
    defaultTimeframe: 'H1',
    plainEnglishSummary:
      'Enters a Long position on H1 when the MACD main line crosses above the signal line above zero, risking 1.0% per trade with a 40-pip Stop Loss, 80-pip Take Profit, Break-Even lock at +20 pips, and a 5% alert-only drawdown guardrail.',
    nodes: [
      {
        id: 'n1',
        type: 'indicatorNode',
        position: { x: 80, y: 120 },
        data: {
          group: 'core',
          indicatorCode: 'MACD',
          timeframeOverride: 'CHART',
          params: { fast: 12, slow: 26, signal: 9 },
          shift: 1,
        },
      },
      {
        id: 'n2',
        type: 'conditionNode',
        position: { x: 360, y: 120 },
        data: {
          operator: 'CROSSOVER_ABOVE',
          signalDirection: 'LONG',
        },
      },
      {
        id: 'n3',
        type: 'riskPortfolioNode',
        position: { x: 640, y: 60 },
        data: {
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
      {
        id: 'n4',
        type: 'positionManagementNode',
        position: { x: 640, y: 260 },
        data: {
          stopLossPips: 40,
          takeProfitPips: 80,
          breakEven: { enabled: true, triggerPips: 20, lockPips: 2 },
          trailingStop: { enabled: false, trailStartPips: 30, trailStepPips: 10 },
          partialClose: { enabled: false, triggerPips: 40, closePercent: 50 },
          oppositeSignalExit: true,
          maxHoldingMinutes: 0,
        },
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2', animated: true },
      { id: 'e2-3', source: 'n2', target: 'n3', animated: true },
      { id: 'e3-4', source: 'n3', target: 'n4', animated: true },
    ],
  },
  {
    id: 'tpl_rsi_mean_reversion',
    name: 'Multi-Timeframe RSI Mean Reversion',
    category: 'Mean Reversion',
    difficulty: 'intermediate',
    recommendedSymbol: 'GBPUSD',
    defaultTimeframe: 'M15',
    plainEnglishSummary:
      'Confirms an H4 uptrend using EMA(200) while triggering M15 Long entries when RSI(14) rebounds from below 30. Manages trades with 1.0% risk, 50% partial close at +25 pips, and a 5% alert-only drawdown guardrail.',
    nodes: [
      {
        id: 'r1',
        type: 'indicatorNode',
        position: { x: 80, y: 60 },
        data: {
          group: 'core',
          indicatorCode: 'EMA',
          timeframeOverride: 'H4',
          params: { period: 200 },
          shift: 1,
        },
      },
      {
        id: 'r2',
        type: 'indicatorNode',
        position: { x: 80, y: 240 },
        data: {
          group: 'core',
          indicatorCode: 'RSI',
          timeframeOverride: 'M15',
          params: { period: 14, oversold: 30, overbought: 70 },
          shift: 1,
        },
      },
      {
        id: 'r3',
        type: 'conditionNode',
        position: { x: 380, y: 150 },
        data: {
          operator: 'AND_GATE',
          signalDirection: 'LONG',
        },
      },
      {
        id: 'r4',
        type: 'positionManagementNode',
        position: { x: 680, y: 150 },
        data: {
          stopLossPips: 30,
          takeProfitPips: 60,
          breakEven: { enabled: true, triggerPips: 15, lockPips: 1 },
          partialClose: { enabled: true, triggerPips: 25, closePercent: 50 },
          oppositeSignalExit: false,
          maxHoldingMinutes: 480,
        },
      },
    ],
    edges: [
      { id: 'er1-3', source: 'r1', target: 'r3', animated: true },
      { id: 'er2-3', source: 'r2', target: 'r3', animated: true },
      { id: 'er3-4', source: 'r3', target: 'r4', animated: true },
    ],
  },
  {
    id: 'tpl_london_breakout',
    name: 'London Session Range Breakout',
    category: 'Breakout',
    difficulty: 'intermediate',
    recommendedSymbol: 'XAUUSD',
    defaultTimeframe: 'M15',
    plainEnglishSummary:
      'Captures breakouts of the Asian session high/low at the London open (08:00–11:00 London time) with a 35-point max spread guard, trailing stop protection, automatic time exit before session close, and a 5% alert-only drawdown guardrail.',
    nodes: [
      {
        id: 'l1',
        type: 'filterNode',
        position: { x: 80, y: 140 },
        data: {
          filterType: 'SESSION_GUARD',
          sessionStartUtc: '07:00',
          sessionEndUtc: '10:00',
        },
      },
      {
        id: 'l2',
        type: 'tradeExecutionNode',
        position: { x: 380, y: 140 },
        data: {
          orderType: 'STOP',
          brokerSymbolMapping: 'XAUUSD',
          maxSpreadPoints: 35,
          slippageTolerancePoints: 15,
          orderRetryAttempts: 3,
        },
      },
      {
        id: 'l3',
        type: 'positionManagementNode',
        position: { x: 680, y: 140 },
        data: {
          stopLossPips: 50,
          takeProfitPips: 120,
          breakEven: { enabled: true, triggerPips: 30, lockPips: 5 },
          trailingStop: { enabled: true, trailStartPips: 45, trailStepPips: 15 },
          oppositeSignalExit: false,
          maxHoldingMinutes: 360,
        },
      },
    ],
    edges: [
      { id: 'el1-2', source: 'l1', target: 'l2', animated: true },
      { id: 'el2-3', source: 'l2', target: 'l3', animated: true },
    ],
  },
];