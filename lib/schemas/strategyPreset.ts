import { z } from "zod";

export const SubscriptionTierEnum = z.enum([
  "free",
  "starter_9",
  "pro_29",
  "advanced_99",
]);

export const RiskTierCodeEnum = z.enum([
  "tier_1_capital_preservation",
  "tier_2_core_session",
  "tier_3_multi_asset_divergence",
  "tier_4_high_freq_volatility",
]);

export const TimeframeEnum = z.enum(["M5", "M15", "M30", "H1", "H4", "D1"]);

export const ExecutionVenueEnum = z.enum([
  "ic_markets_mt5_raw",
  "pepperstone_mt5_razor",
  "pepperstone_mt5_standard",
  "binance_spot_api",
  "tradingview_pine_v6",
]);

// Core Mechanical Strategy Parameters (Excludes performance/return promises)
export const StrategyParametersSchema = z
  .object({
    tierCode: RiskTierCodeEnum,
    displayName: z.string().min(3).max(64),
    archetype: z.string().min(3).max(120),

    // Parameter #1: Reference Account Band (USD)
    referenceCapitalBand: z.object({
      minUsd: z.number().nonnegative(),
      maxUsd: z.number().positive(),
    }),

    // Parameter #2: Risk % per Trade
    riskPerTradePct: z.object({
      min: z.number().min(0.1).max(2.0),
      default: z.number().min(0.1).max(2.0),
      max: z.number().min(0.1).max(2.0),
    }),

    // Parameter #4: Volatility & Stop-Loss Engine
    volatilityUnit: z.discriminatedUnion("type", [
      z.object({
        type: z.literal("atr"),
        period: z.number().int().min(5).max(50).default(14),
        timeframe: TimeframeEnum,
        stopMultiplier: z.number().min(0.5).max(4.0),
      }),
      z.object({
        type: z.literal("rolling_zscore_atr"),
        zScoreThreshold: z.number().min(1.5).max(3.5).default(2.0),
        atrPeriod: z.number().int().default(14),
        timeframes: z.array(TimeframeEnum).min(1),
      }),
    ]),

    // Parameter #5 & #12: Evaluation Horizon & Holding Window
    evaluationHorizonMonths: z.object({
      min: z.number().int().positive(),
      max: z.number().int().positive(),
    }),
    typicalHoldingHours: z.object({
      min: z.number().positive(),
      max: z.number().positive(),
    }),

    // Parameter #7: Allowed Symbols
    symbols: z.array(z.string().min(3).max(20)).min(1),
    isMultiPairCorrelation: z.boolean().default(false),

    // Parameter #8 & #11: Frequency & Target R:R Profile
    expectedTradesPerMonth: z.object({
      min: z.number().int().nonnegative(),
      max: z.number().int().positive(),
    }),
    targetRiskRewardRatio: z.number().min(1.0).max(5.0),

    // Parameter #9: Non-Custodial Drawdown Alert Guardrail (1% to 15% only)
    drawdownGuardrail: z.object({
      alertPctMin: z.number().min(1.0).max(15.0),
      alertPctDefault: z.number().min(1.0).max(15.0),
      alertPctMax: z.number().min(1.0).max(15.0),
      // Strictly locked to alert_only — never auto-closes user positions
      enforcementMode: z.literal("alert_only").default("alert_only"),
      channels: z.array(z.enum(["mt5_push", "email", "webhook"])).min(1),
    }),

    // Parameter #10: Execution & Trend Filter Timeframes
    executionTimeframe: TimeframeEnum,
    trendFilterTimeframe: TimeframeEnum.nullable(),

    // Parameter #13: Venue Routing & Execution Guards
    preferredVenues: z.array(ExecutionVenueEnum).min(1),
    executionGuards: z.object({
      maxSpreadPoints: z.number().int().min(5).max(200).default(25),
      rolloverQuietWindowUtc: z.object({
        startHour: z.number().int().min(0).max(23).default(21),
        startMinute: z.number().int().min(0).max(59).default(50),
        durationMinutes: z.number().int().min(5).max(60).default(20),
      }),
      enforceMicroLotCap: z.boolean().default(false),
    }),
  })
  .refine(
    (data) =>
      data.drawdownGuardrail.alertPctMin <= data.drawdownGuardrail.alertPctDefault &&
      data.drawdownGuardrail.alertPctDefault <= data.drawdownGuardrail.alertPctMax,
    {
      message: "Default drawdown alert % must sit between min and max bounds (1%-15%).",
      path: ["drawdownGuardrail", "alertPctDefault"],
    }
  );

export type StrategyParameters = z.infer<typeof StrategyParametersSchema>;