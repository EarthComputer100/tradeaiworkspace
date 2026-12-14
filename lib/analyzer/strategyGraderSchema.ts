import { z } from 'zod';

export const StrategyAnalysisRequestSchema = z.object({
  rawPrompt: z.string().min(15, 'Describe at least an entry trigger and instrument.').max(1500),
  browsingEdition: z.enum(['US', 'GLOBAL']),
});

export const StrategyScorecardSchema = z.object({
  overallScore: z.number().min(0).max(100),
  detectedInstrument: z.string(),
  detectedTimeframe: z.string(),
  archetype: z.enum(['Trend Following', 'Volatility Breakout', 'Mean Reversion', 'Multi-Timeframe', 'Hybrid']),
  dimensions: z.object({
    entryClarity: z.object({
      score: z.number().min(0).max(25),
      status: z.enum(['Complete', 'Partial', 'Missing']),
      note: z.string(),
    }),
    exitAndStopLoss: z.object({
      score: z.number().min(0).max(30),
      status: z.enum(['Complete', 'Partial', 'Missing']),
      note: z.string(),
    }),
    positionSizingAndRisk: z.object({
      score: z.number().min(0).max(25),
      status: z.enum(['Complete', 'Partial', 'Missing']),
      note: z.string(),
    }),
    volatilityAndSessionFilter: z.object({
      score: z.number().min(0).max(20),
      status: z.enum(['Complete', 'Partial', 'Missing']),
      note: z.string(),
    }),
  }),
  engineeringSuggestions: z.array(z.string()).min(1).max(3),
  regionalCompatibilityNote: z.string(),
});

export type StrategyScorecard = z.infer<typeof StrategyScorecardSchema>;