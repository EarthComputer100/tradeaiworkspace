export type BrowsingEdition = 'us' | 'global';

export interface AnalyzerResult {
  totalScore: number;
  grade: 'A' | 'B' | 'C' | 'D';
  breakdown: {
    ruleClarity: { score: number; max: 40; notes: string[] };
    stopLoss: { score: number; max: 35; hasHardSL: boolean; notes: string[] };
    riskExposure: { score: number; max: 25; notes: string[] };
  };
  exportLocked: boolean;
}

export function gradeStrategyLogic(
  rawPrompt: string,
  edition: BrowsingEdition,
  isAuthenticated: boolean
): AnalyzerResult {
  const text = rawPrompt.toLowerCase();

  // 1. Rule Clarity (40 pts)
  const clarityNotes: string[] = [];
  let clarityScore = 10;
  if (/\b(ema|sma|rsi|atr|macd|bollinger|vwap|breakout|cross)\b/.test(text)) {
    clarityScore += 12;
  } else {
    clarityNotes.push('Specify a concrete indicator or price-action trigger.');
  }
  if (/\b(m5|m15|m30|h1|h4|d1|1m|5m|15m|1h|4h|daily|session|london|ny)\b/.test(text)) {
    clarityScore += 10;
  } else {
    clarityNotes.push('Define an explicit chart timeframe or session window.');
  }
  if (/\b(take profit|tp|target|trailing|exit|close when)\b/.test(text)) {
    clarityScore += 8;
  } else {
    clarityNotes.push('Add a take-profit target or deterministic exit condition.');
  }

  // 2. Stop-Loss Presence (35 pts)
  const slNotes: string[] = [];
  const hasHardSL = /\b(stop loss|stop-loss|\bsl\b|invalidation|atr stop|max loss)\b/.test(text);
  const slScore = hasHardSL ? 35 : 0;
  if (!hasHardSL) {
    slNotes.push('Critical: No hard stop-loss detected. Unprotected positions risk rapid account drawdown.');
  }

  // 3. Risk Exposure & Regional Guardrails (25 pts)
  const riskNotes: string[] = [];
  let riskScore = 10;
  const riskMatch = text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:risk|per trade)/);
  const parsedRisk = riskMatch ? parseFloat(riskMatch[1]) : null;

  if (parsedRisk !== null && parsedRisk <= 1.0) {
    riskScore += 15;
  } else if (parsedRisk !== null && parsedRisk <= 2.0) {
    riskScore += 8;
    riskNotes.push(`Stated ${parsedRisk}% risk exceeds the 0.5%–1.0% institutional guardrail.`);
  } else {
    riskNotes.push('Explicitly cap risk at 0.5%–1.0% per trade to stay within drawdown limits.');
  }

  if (edition === 'us' && /\b(hedge|hedging|grid|martingale|scale in)\b/.test(text)) {
    riskScore = Math.max(0, riskScore - 10);
    riskNotes.push('US Edition Alert: Hedging and multi-order grid/martingale logic may conflict with US FIFO rules.');
  }

  const rawTotal = clarityScore + slScore + riskScore;
  const totalScore = hasHardSL ? rawTotal : Math.min(rawTotal, 65);
  const grade = totalScore >= 85 ? 'A' : totalScore >= 70 ? 'B' : totalScore >= 55 ? 'C' : 'D';

  return {
    totalScore,
    grade,
    breakdown: {
      ruleClarity: { score: clarityScore, max: 40, notes: clarityNotes },
      stopLoss: { score: slScore, max: 35, hasHardSL, notes: slNotes },
      riskExposure: { score: riskScore, max: 25, notes: riskNotes },
    },
    exportLocked: !isAuthenticated,
  };
}