import { z } from 'zod';

// Supported technical indicators across MT5 (MQL5) & TradingView (Pine Script v6)
export const IndicatorTypeEnum = z.enum([
  'EMA',
  'SMA',
  'RSI',
  'MACD',
  'BBANDS',
  'ADX',
  'ATR',
  'PSAR',
  'ICHIMOKU',
  'LINEAR_REG',
  'AO',
  'STDDEV',
  'DEMARKER',
  'STOCHASTIC',
  'OBV',
  'MFI',
]);

export const AppliedPriceEnum = z.enum([
  'CLOSE',
  'OPEN',
  'HIGH',
  'LOW',
  'MEDIAN',
  'TYPICAL',
]);

export const ComparisonOperatorEnum = z.enum([
  'CROSSES_ABOVE',
  'CROSSES_BELOW',
  'GREATER_THAN',
  'LESS_THAN',
  'EQUALS',
]);

export const TimeframeEnum = z.enum([
  'M1',
  'M5',
  'M15',
  'M30',
  'H1',
  'H4',
  'D1',
  'W1',
]);

// Optional indicator-specific overrides (e.g., Bollinger deviation or MACD signal)
export const IndicatorParamsSchema = z.object({
  timeframe: TimeframeEnum.optional(),
  period: z.number().int().positive().default(14),
  fastPeriod: z.number().int().positive().optional(),   // MACD
  slowPeriod: z.number().int().positive().optional(),   // MACD
  signalPeriod: z.number().int().positive().optional(), // MACD
  deviation: z.number().positive().optional(),          // Bollinger Bands
  step: z.number().positive().optional(),               // Parabolic SAR
  maximum: z.number().positive().optional(),            // Parabolic SAR
  kPeriod: z.number().int().positive().optional(),      // Stochastic %K
  dPeriod: z.number().int().positive().optional(),      // Stochastic %D
  slowing: z.number().int().positive().optional(),      // Stochastic Slowing
  appliedPrice: AppliedPriceEnum.default('CLOSE'),
  shift: z.number().int().nonnegative().default(1),     // Default 1 (closed bar) to avoid repainting
});

// Right-hand side of a condition (either a static threshold like RSI > 70 or another indicator/price)
export const ComparisonTargetSchema = z.union([
  z.number(),
  z.object({
    source: z.enum([
      'PRICE_CLOSE',
      'PRICE_OPEN',
      'PRICE_HIGH',
      'PRICE_LOW',
      'EMA',
      'SMA',
      'BBANDS_UPPER',
      'BBANDS_MIDDLE',
      'BBANDS_LOWER',
      'MACD_MAIN',
      'MACD_SIGNAL',
      'ICHIMOKU_TENKAN',
      'ICHIMOKU_KIJUN',
    ]),
    params: IndicatorParamsSchema.optional(),
  }),
]);

// Individual rule block (maps 1-to-1 with a condition node on the Strategy Canvas)
export const IndicatorRuleSchema = z.object({
  id: z.string(),
  label: z.string().optional(),
  indicator: IndicatorTypeEnum,
  params: IndicatorParamsSchema,
  operator: ComparisonOperatorEnum,
  compareTo: ComparisonTargetSchema,
  // Optional React Flow coordinates so parsed rules auto-layout cleanly on the canvas
  position: z
    .object({
      x: z.number(),
      y: z.number(),
    })
    .optional(),
});

// Risk & Execution configuration (strictly alert-only for equity/drawdown thresholds)
export const RiskManagementSchema = z.object({
  lotSize: z.number().positive().default(0.01),
  takeProfitPips: z.number().nonnegative().default(50),
  stopLossPips: z.number().nonnegative().default(30),
  trailingStopPips: z.number().nonnegative().default(0),
  maxSpreadPips: z.number().nonnegative().default(3),
  // User-selected stop-loss warning threshold (1% to 15%) — sends MT5 notification/email only, never auto-closes
  riskAlertPct: z.number().min(1).max(15).default(5),
  notifyPopup: z.boolean().optional(),
  notifyEmail: z.boolean().default(true),
  notifyPush: z.boolean().default(true),
});
// Root Strategy Schema shared by AI Parser, Zustand Store, and MQL5/Pine Compilers
export const ParsedStrategySchema = z.object({
  name: z.string().min(1).default('Untitled Strategy'),
  description: z.string().optional(),
  symbol: z.string().min(1).default('XAUUSD'),
  timeframe: TimeframeEnum.default('H1'),
  magicNumber: z.number().int().positive().default(202601),
  logicCombinator: z.enum(['AND', 'OR']).default('AND'),
  entryLong: z.array(IndicatorRuleSchema).default([]),
  entryShort: z.array(IndicatorRuleSchema).default([]),
  exitLong: z.array(IndicatorRuleSchema).default([]),
  exitShort: z.array(IndicatorRuleSchema).default([]),
  risk: RiskManagementSchema.default({
    lotSize: 0.01,
    takeProfitPips: 50,
    stopLossPips: 30,
    trailingStopPips: 0,
    maxSpreadPips: 3,
    riskAlertPct: 5,
    notifyEmail: true,
    notifyPush: true,
  }),
});

// Export inferred TypeScript types
export type IndicatorType = z.infer<typeof IndicatorTypeEnum>;
export type AppliedPrice = z.infer<typeof AppliedPriceEnum>;
export type ComparisonOperator = z.infer<typeof ComparisonOperatorEnum>;
export type Timeframe = z.infer<typeof TimeframeEnum>;
export type IndicatorParams = z.infer<typeof IndicatorParamsSchema>;
export type ComparisonTarget = z.infer<typeof ComparisonTargetSchema>;
export type IndicatorRule = z.infer<typeof IndicatorRuleSchema>;
export type RiskManagement = z.infer<typeof RiskManagementSchema>;
export type ParsedStrategy = z.infer<typeof ParsedStrategySchema>;

// Backwards-compatible aliases for your existing MQL5 & Pine compilers
export type StrategySpec = ParsedStrategy;
export type RuleCondition = IndicatorRule;