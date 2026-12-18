import { z } from "zod";

export const TIMEFRAMES = [
  "M1",
  "M5",
  "M15",
  "M30",
  "H1",
  "H2",
  "H4",
  "D1",
] as const;

export const TRADE_SIDES = ["Both", "Long", "Short"] as const;
export const SIZING_MODES = ["Percent", "Cash", "Lots"] as const;

// 2 explicit RiskGuard options
export const RISK_GUARD_MODES = ["alert_only", "hard_stop"] as const;
export type RiskGuardMode = (typeof RISK_GUARD_MODES)[number];

export const StrategyPresetSchema = z.object({
  id: z.enum(["xauusd_1h_2h", "xauusd_1h_4h"]),
  label: z.string(),
  structureFrame: z.enum(TIMEFRAMES),
  entryFrame: z.enum(TIMEFRAMES),
  description: z.string(),
});

export type StrategyPreset = z.infer<typeof StrategyPresetSchema>;

export const XAUUSD_MTF_PRESETS = [
  {
    id: "xauusd_1h_2h",
    label: "XAUUSD 1H / 2H",
    structureFrame: "H2",
    entryFrame: "H1",
    description:
      "Faster session alignment and more responsive structure bias on gold.",
  },
  {
    id: "xauusd_1h_4h",
    label: "XAUUSD 1H / 4H",
    structureFrame: "H4",
    entryFrame: "H1",
    description:
      "Wider macro structure filter with fewer, higher-timeframe signals.",
  },
] as const satisfies readonly StrategyPreset[];

export const RiskGuardSchema = z.object({
  mode: z.enum(RISK_GUARD_MODES).default("alert_only"),
  dailyLossPct: z.number().positive().max(100).default(5),
  maxDrawdownPct: z.number().positive().max(100).default(15),
  maxTradesPerDay: z.number().int().positive().default(5),
  maxLossStreak: z.number().int().positive().default(4),
  liveHardStopConsent: z.boolean().default(false),
});

export type RiskGuardConfig = z.infer<typeof RiskGuardSchema>;

export function shouldEmitPineMaxDrawdown(mode: RiskGuardMode): boolean {
  return mode === "hard_stop";
}

export const StrategyConfigSchema = z
  .object({
    presetId: z.enum(["xauusd_1h_2h", "xauusd_1h_4h"]).default("xauusd_1h_2h"),
    symbol: z.string().min(1).regex(/^[A-Za-z0-9._-]+$/, "Invalid symbol"),
    structureFrame: z.enum(TIMEFRAMES).default("H2"),
    frame: z.enum(TIMEFRAMES), // Entry timeframe
    fast: z.number().int().positive(),
    slow: z.number().int().positive(),
    atr: z.number().int().positive(),
    stop: z.number().positive(),
    reward: z.number().positive(),
    side: z.enum(TRADE_SIDES),
    capital: z.number().positive(),
    risk: z.number().min(0.1).max(2.0),
    sizing: z.enum(SIZING_MODES),
    amount: z.number().positive(),
    contract: z.number().positive(),
    step: z.number().positive(),
    minimum: z.number().positive(),
    maximum: z.number().positive(),
    leverage: z.number().positive(),
    spread: z.number().min(0),
    slippage: z.number().min(0),
    fee: z.number().min(0),
    riskGuard: RiskGuardSchema,
    start: z.number().int().min(0).max(23),
    end: z.number().int().min(1).max(24),
    target: z.number().min(0),
    days: z.number().int().min(0),
    reset: z.number().int().min(0),
    profile: z.string().min(1),
    fromDate: z.string(),
    toDate: z.string(),
    consentLiveOverride: z.boolean().default(false),
  })
  .refine((v) => v.fast < v.slow, {
    message: "fast EMA must be strictly less than slow EMA",
    path: ["fast"],
  })
  .refine((v) => v.start < v.end, {
    message: "session start hour must be less than end hour",
    path: ["start"],
  })
  .refine((v) => v.minimum <= v.maximum, {
    message: "minimum lot must be <= maximum lot",
    path: ["minimum"],
  });

export type StrategyConfig = z.infer<typeof StrategyConfigSchema>;

export const DEFAULT_XAUUSD_CONFIG: StrategyConfig = {
  presetId: "xauusd_1h_2h",
  symbol: "XAUUSD",
  structureFrame: "H2",
  frame: "H1",
  fast: 50,
  slow: 200,
  atr: 14,
  stop: 1.5,
  reward: 2,
  side: "Both",
  capital: 10000,
  risk: 1,
  sizing: "Percent",
  amount: 100,
  contract: 100,
  step: 0.01,
  minimum: 0.01,
  maximum: 10,
  leverage: 20,
  spread: 0.25,
  slippage: 0.05,
  fee: 5,
  riskGuard: {
    mode: "alert_only",
    dailyLossPct: 5,
    maxDrawdownPct: 15,
    maxTradesPerDay: 5,
    maxLossStreak: 4,
    liveHardStopConsent: false,
  },
  start: 0,
  end: 24,
  target: 10,
  days: 5,
  reset: 0,
  profile: "Custom",
  fromDate: "",
  toDate: "",
  consentLiveOverride: false,
};

export const EXPORT_RESEARCH_DISCLAIMER =
  "// Research only. Approximate backtest — verify symbol, spread, commission, and slippage manually.\n" +
  "// Hypothetical/simulated performance does not guarantee live results. No live automation without explicit user consent.\n";
