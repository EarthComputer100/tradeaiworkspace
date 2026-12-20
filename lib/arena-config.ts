export type ArenaPresetId =
  | "gold_macd_30m_10m"
  | "gold_macd_1h_2h"
  | "gold_macd_1h_4h";

export interface ArenaRuleSet {
  slug: string;
  title: string;
  subtitle: string;
  windowLabel: string;
  virtualBalanceUsd: number;
  maxDrawdownPct: number;
  maxDailyLossPct: number;
  maxRiskPerTradePct: number;
  minTrades: number;
  scoringWeights: {
    label: string;
    weightPct: number;
    note: string;
  }[];
  rewards: {
    rank: string;
    reward: string;
  }[];
}

export const ACTIVE_CHALLENGE: ArenaRuleSet = {
  slug: "founding-xauusd-dec-2026",
  title: "Founding XAUUSD Research Challenge",
  subtitle:
    "100% free skill-based strategy backtesting challenge. Simulated virtual trading only — separate from paid subscriptions.",
  windowLabel: "Dec 2026 – Jan 2027 (Monthly Cohort)",
  virtualBalanceUsd: 10000,
  maxDrawdownPct: 10,
  maxDailyLossPct: 5,
  maxRiskPerTradePct: 2,
  minTrades: 10,
  scoringWeights: [
    { label: "Risk-adjusted return", weightPct: 30, note: "Return relative to volatility" },
    { label: "Drawdown control", weightPct: 25, note: "Lower peak-to-trough drop scores higher" },
    { label: "Consistency", weightPct: 20, note: "Steady results across sessions" },
    { label: "Robustness", weightPct: 15, note: "Out-of-sample stability" },
    { label: "Risk compliance", weightPct: 10, note: "Within 2% risk & 10% DD caps" },
  ],
  rewards: [
    { rank: "1st Place", reward: "Founding Champion Badge + 1 mo $29 Plan + 300 Workspace Credits" },
    { rank: "2nd – 3rd", reward: "Risk Guardian Badge + 1 mo $9 Plan + 150 Workspace Credits" },
    { rank: "Top 10", reward: "Founding Finalist Badge + 75 Workspace Credits" },
    { rank: "All Eligible", reward: "Participant Badge + Strategy Report" },
  ],
};

export interface ArenaLeaderboardEntry {
  id: string;
  rank: number;
  displayName: string;
  strategyName: string;
  presetLabel: string;
  netReturnPct: number;
  maxDrawdownPct: number;
  consistencyScore: number;
  tradeCount: number;
  finalScore: number;
  badge: string;
}

export function computeArenaScore(input: {
  netReturnPct: number;
  maxDrawdownPct: number;
  consistencyScore: number;
  robustnessScore: number;
  compliant: boolean;
}): number {
  const safeDd = Math.max(input.maxDrawdownPct, 0.5);
  const riskAdj = Math.min(100, Math.max(0, (input.netReturnPct / safeDd) * 20));
  const ddControl = Math.min(100, Math.max(0, (1 - input.maxDrawdownPct / 10) * 100));
  const consistency = Math.min(100, Math.max(0, input.consistencyScore));
  const robustness = Math.min(100, Math.max(0, input.robustnessScore));
  const compliance = input.compliant ? 100 : 0;

  return Number(
    (
      riskAdj * 0.3 +
      ddControl * 0.25 +
      consistency * 0.2 +
      robustness * 0.15 +
      compliance * 0.1
    ).toFixed(2)
  );
}

export const SAMPLE_LEADERBOARD: ArenaLeaderboardEntry[] = [
  {
    id: "sample-1",
    rank: 1,
    displayName: "Demo_ApexGold",
    strategyName: "Gold MACD Clean Pullback",
    presetLabel: "1H / 2H Responsive",
    netReturnPct: 11.4,
    maxDrawdownPct: 3.2,
    consistencyScore: 86,
    tradeCount: 28,
    finalScore: 84.3,
    badge: "Founding Champion",
  },
  {
    id: "sample-2",
    rank: 2,
    displayName: "Demo_QuietTrend",
    strategyName: "Macro Swing Filter",
    presetLabel: "1H / 4H Macro",
    netReturnPct: 14.8,
    maxDrawdownPct: 4.9,
    consistencyScore: 79,
    tradeCount: 19,
    finalScore: 78.6,
    badge: "Risk Guardian",
  },
  {
    id: "sample-3",
    rank: 3,
    displayName: "Demo_FastM10",
    strategyName: "Session Momentum Test",
    presetLabel: "30M / 10M Testing",
    netReturnPct: 6.2,
    maxDrawdownPct: 2.1,
    consistencyScore: 82,
    tradeCount: 41,
    finalScore: 76.9,
    badge: "Risk Guardian",
  },
];
