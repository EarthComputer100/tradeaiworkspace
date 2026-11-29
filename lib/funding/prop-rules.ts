export type PropProgramId = 'ftmo-1step' | 'ftmo-2step-p1' | 'ftmo-2step-p2';

export interface PropProgramSpec {
  id: PropProgramId;
  provider: string;
  programName: string;
  ruleVersion: string;
  maxDailyLossPct: number;
  maxOverallLossPct: number;
  drawdownType: 'EOD Trailing' | 'Static Initial Balance';
  profitTargetPct: number;
  maxSingleDayProfitSharePct: number | null;
  minTradingDays: number;
  notes: string;
}

export const PROP_PROGRAM_RULES: Record<PropProgramId, PropProgramSpec> = {
  'ftmo-1step': {
    id: 'ftmo-1step',
    provider: 'FTMO',
    programName: 'FTMO 1-Step Challenge',
    ruleVersion: 'v2026.11',
    maxDailyLossPct: 3.0,
    maxOverallLossPct: 10.0,
    drawdownType: 'EOD Trailing',
    profitTargetPct: 10.0,
    maxSingleDayProfitSharePct: 50.0,
    minTradingDays: 0,
    notes:
      'Features a tighter 3% daily loss ceiling, 10% end-of-day trailing drawdown floor, and a 50% best-day consistency rule.',
  },
  'ftmo-2step-p1': {
    id: 'ftmo-2step-p1',
    provider: 'FTMO',
    programName: 'FTMO 2-Step · Phase 1 (Challenge)',
    ruleVersion: 'v2026.11',
    maxDailyLossPct: 5.0,
    maxOverallLossPct: 10.0,
    drawdownType: 'Static Initial Balance',
    profitTargetPct: 10.0,
    maxSingleDayProfitSharePct: null,
    minTradingDays: 4,
    notes:
      'Standard 5% daily loss limit and 10% static maximum loss measured from initial account balance across at least 4 trading days.',
  },
  'ftmo-2step-p2': {
    id: 'ftmo-2step-p2',
    provider: 'FTMO',
    programName: 'FTMO 2-Step · Phase 2 (Verification)',
    ruleVersion: 'v2026.11',
    maxDailyLossPct: 5.0,
    maxOverallLossPct: 10.0,
    drawdownType: 'Static Initial Balance',
    profitTargetPct: 5.0,
    maxSingleDayProfitSharePct: null,
    minTradingDays: 4,
    notes:
      'Verification phase halves the profit target to 5% while maintaining 5% daily loss and 10% static maximum loss limits.',
  },
};

export interface RuleCheckItem {
  id: string;
  ruleLabel: string;
  programThreshold: string;
  strategyObserved: string;
  status: 'Aligned' | 'Warning' | 'Breach Risk';
  explanation: string;
}

export interface FundingDiagnosticsInput {
  programId: PropProgramId;
  accountSizeUsd: number;
  riskPerTradePct: number;
  stopLossPips: number | null;
  drawdownAlertPct: number;
  autoCloseOptIn: boolean;
  worstDayLossStreak: number;
  observedMaxDrawdownPct: number;
  bestDayProfitSharePct: number;
  tradingDaysCount: number;
  hasMt5Evidence: boolean;
}

export interface FundingDiagnosticsResult {
  program: PropProgramSpec;
  overallStatus: 'Technically Aligned' | 'Review Warnings' | 'Breach Risk Detected';
  dailyLossDollarCap: number;
  overallLossDollarCap: number;
  profitTargetDollar: number;
  worstDaySimulatedLossPct: number;
  checks: RuleCheckItem[];
}

export function evaluateFundingReadiness(
  input: FundingDiagnosticsInput
): FundingDiagnosticsResult {
  const program = PROP_PROGRAM_RULES[input.programId];
  const dailyLossDollarCap = (input.accountSizeUsd * program.maxDailyLossPct) / 100;
  const overallLossDollarCap = (input.accountSizeUsd * program.maxOverallLossPct) / 100;
  const profitTargetDollar = (input.accountSizeUsd * program.profitTargetPct) / 100;

  const hasStopLoss = Boolean(input.stopLossPips && input.stopLossPips > 0);
  const worstDaySimulatedLossPct = Number(
    (input.riskPerTradePct * input.worstDayLossStreak).toFixed(2)
  );

  const checks: RuleCheckItem[] = [];

  checks.push({
    id: 'stop-loss-check',
    ruleLabel: 'Enforced Trade Stop-Loss',
    programThreshold: 'Hard per-trade risk cap required',
    strategyObserved: hasStopLoss
      ? `${input.stopLossPips} pips SL (${input.riskPerTradePct}% risk/trade)`
      : 'No Stop-Loss block attached',
    status: !hasStopLoss
      ? 'Breach Risk'
      : input.riskPerTradePct <= program.maxDailyLossPct / 3
        ? 'Aligned'
        : 'Warning',
    explanation: !hasStopLoss
      ? 'Without a fixed Stop-Loss block, a single volatile candle can breach both daily and overall drawdown limits.'
      : `At ${input.riskPerTradePct}% risk per trade, it takes ${Math.floor(program.maxDailyLossPct / Math.max(0.1, input.riskPerTradePct))} consecutive full stop-outs to reach the ${program.maxDailyLossPct}% daily limit.`,
  });

  checks.push({
    id: 'daily-loss-check',
    ruleLabel: 'Maximum Daily Loss Ceiling',
    programThreshold: `<= ${program.maxDailyLossPct.toFixed(1)}% ($${dailyLossDollarCap.toLocaleString()})`,
    strategyObserved: `${worstDaySimulatedLossPct.toFixed(2)}% across ${input.worstDayLossStreak} losing trades`,
    status:
      worstDaySimulatedLossPct >= program.maxDailyLossPct
        ? 'Breach Risk'
        : worstDaySimulatedLossPct >= program.maxDailyLossPct * 0.75
          ? 'Warning'
          : 'Aligned',
    explanation:
      worstDaySimulatedLossPct >= program.maxDailyLossPct
        ? `A ${input.worstDayLossStreak}-loss streak at ${input.riskPerTradePct}% risk (${worstDaySimulatedLossPct}%) breaches the ${program.maxDailyLossPct}% daily loss limit.`
        : `Simulated worst-day streak stays below the ${program.maxDailyLossPct}% daily limit (includes open floating equity + commissions).`,
  });

  checks.push({
    id: 'alert-guardrail-check',
    ruleLabel: 'EA Drawdown Guardrail Calibration',
    programThreshold: `Alert <= ${program.maxDailyLossPct.toFixed(1)}% daily / ${program.maxOverallLossPct.toFixed(1)}% max`,
    strategyObserved: `${input.drawdownAlertPct.toFixed(1)}% (${input.autoCloseOptIn ? 'Auto-Close Opt-In' : 'Alert-Only Notification'})`,
    status:
      input.drawdownAlertPct > program.maxOverallLossPct
        ? 'Breach Risk'
        : input.drawdownAlertPct > program.maxDailyLossPct
          ? 'Warning'
          : 'Aligned',
    explanation: input.autoCloseOptIn
      ? `Alert threshold (${input.drawdownAlertPct}%) is paired with user-opted-in position closure.`
      : `Configured as non-custodial Alert-Only at ${input.drawdownAlertPct}%. Remember: an alert notifies you on MT5/TradingView but does NOT automatically close open trades.`,
  });

  checks.push({
    id: 'overall-dd-check',
    ruleLabel: `Maximum Loss (${program.drawdownType})`,
    programThreshold: `<= ${program.maxOverallLossPct.toFixed(1)}% ($${overallLossDollarCap.toLocaleString()})`,
    strategyObserved: `${input.observedMaxDrawdownPct.toFixed(2)}% (${input.hasMt5Evidence ? 'MT5-Verified' : 'Simulated Input'})`,
    status:
      input.observedMaxDrawdownPct >= program.maxOverallLossPct
        ? 'Breach Risk'
        : input.observedMaxDrawdownPct >= program.maxOverallLossPct * 0.75
          ? 'Warning'
          : 'Aligned',
    explanation:
      program.drawdownType === 'EOD Trailing'
        ? 'EOD Trailing trails your end-of-day closed high-water mark upward until locked at initial balance.'
        : 'Static drawdown remains fixed at 10% below your initial starting balance.',
  });

  if (program.maxSingleDayProfitSharePct !== null) {
    checks.push({
      id: 'consistency-check',
      ruleLabel: 'Single-Day Consistency Rule',
      programThreshold: `Best day <= ${program.maxSingleDayProfitSharePct}% of total profit`,
      strategyObserved: `${input.bestDayProfitSharePct.toFixed(0)}% best-day share`,
      status:
        input.bestDayProfitSharePct > program.maxSingleDayProfitSharePct
          ? 'Breach Risk'
          : input.bestDayProfitSharePct >= 40
            ? 'Warning'
            : 'Aligned',
      explanation: `In ${program.programName}, no single trading day may account for more than ${program.maxSingleDayProfitSharePct}% of total challenge profit.`,
    });
  } else {
    checks.push({
      id: 'min-days-check',
      ruleLabel: 'Minimum Trading Days',
      programThreshold: `>= ${program.minTradingDays} distinct trading days`,
      strategyObserved: `${input.tradingDaysCount} trading days`,
      status: input.tradingDaysCount >= program.minTradingDays ? 'Aligned' : 'Warning',
      explanation: `Requires executing at least one position on ${program.minTradingDays} separate calendar trading days.`,
    });
  }

  const hasBreach = checks.some((c) => c.status === 'Breach Risk');
  const hasWarning = checks.some((c) => c.status === 'Warning');

  return {
    program,
    overallStatus: hasBreach
      ? 'Breach Risk Detected'
      : hasWarning
        ? 'Review Warnings'
        : 'Technically Aligned',
    dailyLossDollarCap,
    overallLossDollarCap,
    profitTargetDollar,
    worstDaySimulatedLossPct,
    checks,
  };
}