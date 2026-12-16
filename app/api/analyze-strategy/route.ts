import { NextRequest, NextResponse } from 'next/server';
import { StrategyAnalysisRequestSchema, StrategyScorecardSchema } from '@/lib/analyzer/strategyGraderSchema';

/* Original grading specification
You are the TradeAI Workspace Deterministic Logic & Risk Auditor.
Evaluate the user's plain-English trading rule description strictly on SOFTWARE SPECIFICATION COMPLETENESS and RISK HYGIENE.

CRITICAL COMPLIANCE RULES:
- NEVER predict profitability, win rates, or financial returns.
- NEVER give investment advice or recommend buying/selling an asset.
- Grade strictly out of 100 across four engineering criteria:
  1. Entry Clarity (0-25): Are indicator conditions, price levels, or candle closes unambiguous?
  2. Exit & Stop-Loss Definition (0-30): Is there an explicit hard stop-loss and take-profit or trailing exit? (Deduct heavily if stop-loss is missing).
  3. Position Sizing & Risk Exposure (0-25): Does the user specify % risk per trade (e.g., 0.5%-2%) or fixed units?
  4. Volatility / Session Guardrails (0-20): Are spread filters, ATR volatility caps, or trading session windows defined?
- Provide 1 to 3 actionable engineering improvements (e.g., "Define an ATR-based stop-loss distance so the position-sizing calculator can compute exact lot/contract volume").
- Return valid JSON matching the requested schema.
*/

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = StrategyAnalysisRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    // Replace with your Gemini / LLM structured-output call using SYSTEM_GRADING_PROMPT
    // and validate the parsed response with StrategyScorecardSchema.parse(...)
    const mockEvaluatedResponse = StrategyScorecardSchema.parse({
      overallScore: 74,
      detectedInstrument: parsed.data.browsingEdition === 'US' ? 'MGC' : 'XAUUSD',
      detectedTimeframe: 'M15',
      archetype: 'Volatility Breakout',
      dimensions: {
        entryClarity: {
          score: 22,
          status: 'Complete',
          note: 'Clear breakout condition detected; specify whether trigger fires on candle close or intrabar tick.',
        },
        exitAndStopLoss: {
          score: 18,
          status: 'Partial',
          note: 'Take-profit target identified, but hard stop-loss distance is missing.',
        },
        positionSizingAndRisk: {
          score: 16,
          status: 'Partial',
          note: 'Defaulting to 1.0% risk per trade; verify contract/lot rounding for symbol volatility.',
        },
        volatilityAndSessionFilter: {
          score: 18,
          status: 'Complete',
          note: 'Session window noted; consider adding an ATR threshold to skip low-liquidity ranges.',
        },
      },
      engineeringSuggestions: [
        'Add an explicit ATR(14) stop-loss multiplier so the position-sizing engine calculates exact lots or micro-contracts.',
        'Enable a 5.0% informational drawdown alert via Telegram or Email to monitor floating equity swings.',
      ],
      regionalCompatibilityNote:
        parsed.data.browsingEdition === 'US'
          ? 'Configured for U.S. micro-futures contract rounding and Pine Script v6 compilation.'
          : 'Configured for International lot sizing (0.01 step) and dual MQL5 / Pine Script v6 compilation.',
    });

    return NextResponse.json({
      scorecard: mockEvaluatedResponse,
      conversionGate: {
        canCompileCode: false,
        ctaLabel: 'Create Free Account to Compile MQL5 / Pine Script v6',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to analyze strategy specification.' }, { status: 500 });
  }
}