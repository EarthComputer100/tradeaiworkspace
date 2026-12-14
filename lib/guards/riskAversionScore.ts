export interface RiskAversionInput {
  guidanceEnabled: boolean;
  riskPercent: number;          // 0.5 - 2.0
  drawdownAlertPct: number;     // 1.0 - 15.0
  circuitBreakerAlert: boolean;
  regimeScore?: number;         // 0-100 internal score computed server-side (optional on client)
  volatilityScore?: number;     // 0-100 internal score computed server-side (optional on client)
}

export interface RiskScoreSummary {
  score: number;                // 0 (lowest risk) to 100 (highest risk)
  band: 'Low Risk' | 'Moderate' | 'Elevated' | 'High Exposure';
  guidanceMode: 'ON' | 'OFF';
  summaryText: string;
}

export function calculateWorkspaceRiskScore(input: RiskAversionInput): RiskScoreSummary {
  const riskWeight = Math.min(35, Math.max(5, ((input.riskPercent - 0.5) / 1.5) * 35));
  const ddWeight = Math.min(25, Math.max(5, ((input.drawdownAlertPct - 1.0) / 14.0) * 25));
  const cbPenalty = input.circuitBreakerAlert ? 0 : 12;

  // When Guidance is ON, regime & volatility gating reduces exposure score;
  // when OFF, add unscreened regime uncertainty penalty without revealing internals.
  const regimePenalty = input.guidanceEnabled
    ? Math.max(0, 15 - Math.round((input.regimeScore ?? 80) * 0.15))
    : 22;

  const volPenalty = input.guidanceEnabled
    ? Math.max(0, 13 - Math.round((input.volatilityScore ?? 75) * 0.13))
    : 18;

  const rawScore = Math.round(
    Math.min(100, Math.max(1, riskWeight + ddWeight + cbPenalty + regimePenalty + volPenalty))
  );

  let band: RiskScoreSummary['band'] = 'Moderate';
  if (rawScore <= 30) band = 'Low Risk';
  else if (rawScore <= 55) band = 'Moderate';
  else if (rawScore <= 75) band = 'Elevated';
  else band = 'High Exposure';

  const summaryText = input.guidanceEnabled
    ? 'Risk Aversion Guidance is ON: multi-horizon regime screening, volatility gating, and bounded drawdown alerts are active.'
    : 'Risk Aversion Guidance is OFF: your strategy executes without regime filtering. Higher chop and tail-volatility exposure.';

  return {
    score: rawScore,
    band,
    guidanceMode: input.guidanceEnabled ? 'ON' : 'OFF',
    summaryText,
  };
}