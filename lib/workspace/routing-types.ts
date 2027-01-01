export type HostingChoice = "local_pc" | "cloud_vps";
export type RiskSignal = "BUY" | "WAIT" | "SELL";
export type RegionMode = "auto" | "us" | "non_us";

export interface RiskGuardTier {
  id: "short" | "medium" | "long";
  label: "Short-Term Intraday" | "Swing Structure" | "Macro Trend";
  timeframes: string;
  signal: RiskSignal;
  confidenceNote: string;
}

export interface StrategySignalLogEntry {
  id: string;
  strategyName: string;
  symbol: string;
  action: "BUY" | "SELL";
  generatedAtIso: string;
  timeframe: string;
}

export interface AlertPreferences {
  email: boolean;
  messaging: boolean;
  push: boolean;
  sound: boolean;
  vibration: boolean;
}
