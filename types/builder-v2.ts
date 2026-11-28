export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type PlanTier = 'free' | 'assisted_9' | 'pro_29' | 'studio_49' | 'advanced_99';

export type Timeframe =
  | 'CHART' | 'M1' | 'M5' | 'M15' | 'M30'
  | 'H1' | 'H4' | 'D1' | 'W1' | 'MN1';

export type BlockCategoryId =
  | '01_market_strategy'
  | '02_technical_indicators'
  | '03_conditions_signals'
  | '04_filters_utilities'
  | '05_risk_portfolio'
  | '06_trade_execution'
  | '07_position_management'
  | '08_validation_testing'
  | '09_deployment_monitoring';

export interface IndicatorNodeData {
  group: 'core' | 'advanced';
  indicatorCode: 'EMA' | 'SMA' | 'RSI' | 'MACD' | 'ATR' | 'BBANDS' | 'BB' | 'PSAR' | 'AO' | 'STDDEV' | 'DEMARKER' | 'STOCHASTIC' | 'OBV' | 'MFI' | 'ADX' | 'ICHIMOKU' | 'VWAP' | 'SUPERTREND';
  timeframeOverride: Timeframe; // Independent per-node timeframe
  params: Record<string, number | string>;
  shift: number;
}

export interface RiskPortfolioNodeData {
  riskPerTradePct: number; // Advisory warning if > 2.0%
  maxOpenPositions: number;
  maxConsecutiveLosses: number;
  maxLotSize: number;
  // 1% to 15% Drawdown Guardrail
  drawdownAlertPct: number; // Clamped 1..15
  notifyEmail: boolean;
  notifyPush: boolean;
  // User-configured opt-in auto-close (OFF by default)
  userOptInAutoClose: boolean;
  userLiabilityAcceptedAt?: string; // ISO timestamp required when userOptInAutoClose === true
}

export interface ExecutionSettingsNodeData {
  orderType: 'MARKET' | 'LIMIT' | 'STOP';
  brokerSymbolMapping: string; // e.g., "EURUSD.a" or "XAUUSD.m"
  maxSpreadPoints: number;
  slippageTolerancePoints: number;
  orderRetryAttempts: number;
}

export interface PositionManagementNodeData {
  stopLossPips: number;
  takeProfitPips: number;
  breakEven?: {
    enabled: boolean;
    triggerPips: number;
    lockPips: number;
  };
  trailingStop?: {
    enabled: boolean;
    trailStartPips: number;
    trailStepPips: number;
  };
  partialClose?: {
    enabled: boolean;
    triggerPips: number;
    closePercent: number; // e.g., 50%
  };
  oppositeSignalExit: boolean;
  maxHoldingMinutes?: number; // 0 = disabled
}

export interface ValidationStageState {
  logicPassed: boolean;
  riskPolicyPassed: boolean;
  backtestCompleted: boolean;
  codeCompiled: boolean;
}