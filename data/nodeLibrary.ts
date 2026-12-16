import { NodeCategory } from '../types/canvas';

export interface LibraryItem {
  type: string;
  label: string;
  category: NodeCategory;
  indicatorType?: string;
  isAdvanced?: boolean;
  stepOrder: number;
  params?: Record<string, unknown>;
}

export const NODE_LIBRARY: {
  templates: { id: string; name: string; description: string; recommendedNext: string }[];
  categories: { title: string; stepHint: string; items: LibraryItem[] }[];
} = {
  templates: [
    {
      id: 'tpl_ema_rsi',
      name: 'Starter: EMA Crossover + RSI Filter',
      description: 'Pre-wired XAUUSD H1 trend strategy with expandable filter slots.',
      recommendedNext: 'Drop an ATR or Session Filter into the Condition Zone.',
    },
    {
      id: 'tpl_adaptive_breakout',
      name: 'Intermediate: Price Channel + Adaptive ATR',
      description: 'Volatility breakout setup using DEMA and dynamic ATR exits.',
      recommendedNext: 'Connect a 5% Drawdown Alert Guard to the Execution node.',
    },
  ],
  categories: [
    {
      title: '1. Market & Triggers',
      stepHint: 'Start here: Define symbol, timeframe, or session.',
      items: [
        { type: 'symbolNode', label: 'Symbol & Timeframe', category: 'TRIGGER', stepOrder: 1, params: { symbol: 'XAUUSD', timeframe: 'H1' } },
      ],
    },
    {
      title: '2. MT5 Standard Indicators',
      stepHint: 'Connect to Triggers or Logic gates.',
      items: [
        { type: 'indicatorNode', label: 'Moving Average (EMA/SMA/TEMA)', category: 'INDICATOR', indicatorType: 'EMA', stepOrder: 2, params: { period: 20 } },
        { type: 'indicatorNode', label: 'RSI (Relative Strength)', category: 'INDICATOR', indicatorType: 'RSI', stepOrder: 2, params: { period: 14 } },
        { type: 'indicatorNode', label: 'Bollinger Bands', category: 'INDICATOR', indicatorType: 'BB', stepOrder: 2, params: { period: 20, deviation: 2 } },
        { type: 'indicatorNode', label: 'ADX / Parabolic SAR', category: 'INDICATOR', indicatorType: 'ADX', stepOrder: 2, params: { period: 14 } },
        { type: 'indicatorNode', label: 'Ichimoku Kinko Hyo', category: 'INDICATOR', indicatorType: 'ICHIMOKU', stepOrder: 2, params: { tenkan: 9, kijun: 26, senkou: 52 } },
        { type: 'indicatorNode', label: 'Stochastic / Williams %R', category: 'INDICATOR', indicatorType: 'WPR', stepOrder: 2, params: { period: 14 } },
        { type: 'indicatorNode', label: 'ATR / MFI / Momentum', category: 'INDICATOR', indicatorType: 'ATR', stepOrder: 2, params: { period: 14 } },
      ],
    },
    {
      title: '3. Advanced & Broker Tools',
      stepHint: 'Custom smoothing and price action modules.',
      items: [
        { type: 'indicatorNode', label: 'Heikin Ashi Candles', category: 'INDICATOR', indicatorType: 'HEIKIN_ASHI', isAdvanced: true, stepOrder: 2 },
        { type: 'indicatorNode', label: 'DEMA (Double EMA)', category: 'INDICATOR', indicatorType: 'DEMA', isAdvanced: true, stepOrder: 2, params: { period: 21 } },
        { type: 'indicatorNode', label: 'Price Channel / ROC', category: 'INDICATOR', indicatorType: 'PRICE_CHANNEL', isAdvanced: true, stepOrder: 2, params: { period: 20 } },
        { type: 'indicatorNode', label: 'Linear Regression (Multi-SMA)', category: 'INDICATOR', indicatorType: 'LINREG', isAdvanced: true, stepOrder: 2 },
      ],
    },
    {
      title: '4. Logic & Conditions',
      stepHint: 'Combine indicators before executing.',
      items: [
        { type: 'logicNode', label: 'Condition Gate (AND / OR)', category: 'LOGIC', stepOrder: 3, params: { combinator: 'AND' } },
      ],
    },
    {
      title: '5. Execution & Dynamic Exits',
      stepHint: 'Final step: Order sizing, indicator TP, and non-custodial alerts.',
      items: [
        { type: 'executionNode', label: 'Execute Order (Buy/Sell)', category: 'EXECUTION', stepOrder: 4, params: { lotSize: 0.01 } },
        { type: 'exitNode', label: 'Indicator Exit (BB / RSI / SAR)', category: 'RISK_EXIT', stepOrder: 5, params: { exitCondition: 'RSI > 70' } },
        { type: 'guardNode', label: 'Drawdown Alert Guard (1-15%)', category: 'RISK_EXIT', stepOrder: 5, params: { riskAlertPct: 5, action: 'ALERT_ONLY' } },
      ],
    },
  ],
};
