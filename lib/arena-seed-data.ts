export type ArenaPlayer = {
  id: string;
  rank: number;
  displayName: string;
  region: string;
  robotName: string;
  strategyType: string;
  symbol: string;
  holdingDuration: "Daily" | "1 - 3 days" | "1 - 7 days";
  historicalReturnPct: number;
  winRatePct: number;
  maxDrawdownPct: number;
  clarityScore: number;
  isSimulated: true;
};

export type LuckyDrawBonus = {
  id: string;
  slot: number;
  title: string;
  reward: string;
  winnerAlias: string;
  tier: "Common" | "Rare" | "Featured";
  status: "Claimed" | "Active Pool";
};

export const SIMULATED_ARENA_PLAYERS: ArenaPlayer[] = [
  {
    id: "sim-01",
    rank: 1,
    displayName: "Nattapon K.",
    region: "TH",
    robotName: "Aurum Pulse v3",
    strategyType: "MACD Momentum",
    symbol: "XAUUSD",
    holdingDuration: "1 - 3 days",
    historicalReturnPct: 14.8,
    winRatePct: 64.2,
    maxDrawdownPct: 4.1,
    clarityScore: 92,
    isSimulated: true,
  },
  {
    id: "sim-02",
    rank: 2,
    displayName: "Hannah Mercer",
    region: "UK",
    robotName: "SteadyWave EMA",
    strategyType: "MA Crossover (9/21)",
    symbol: "XAUUSD",
    holdingDuration: "1 - 7 days",
    historicalReturnPct: 12.4,
    winRatePct: 58.6,
    maxDrawdownPct: 3.4,
    clarityScore: 95,
    isSimulated: true,
  },
  {
    id: "sim-03",
    rank: 3,
    displayName: "David Kowalski",
    region: "US",
    robotName: "LondonOpen ORB",
    strategyType: "Breakout",
    symbol: "GBPUSD",
    holdingDuration: "Daily",
    historicalReturnPct: 11.1,
    winRatePct: 53.9,
    maxDrawdownPct: 5.2,
    clarityScore: 88,
    isSimulated: true,
  },
  {
    id: "sim-04",
    rank: 4,
    displayName: "Ploy S.",
    region: "TH",
    robotName: "CalmRange RSI",
    strategyType: "Ranging / Mean Reversion",
    symbol: "XAUUSD",
    holdingDuration: "Daily",
    historicalReturnPct: 9.7,
    winRatePct: 68.4,
    maxDrawdownPct: 2.9,
    clarityScore: 91,
    isSimulated: true,
  },
  {
    id: "sim-05",
    rank: 5,
    displayName: "Marco Bianchi",
    region: "EU",
    robotName: "DAX Drift Guard",
    strategyType: "MA Crossover (20/50)",
    symbol: "DE40",
    holdingDuration: "1 - 3 days",
    historicalReturnPct: 8.9,
    winRatePct: 55.1,
    maxDrawdownPct: 4.8,
    clarityScore: 89,
    isSimulated: true,
  },
  {
    id: "sim-06",
    rank: 6,
    displayName: "Kenji Takahashi",
    region: "JP",
    robotName: "KumoBreak ATR",
    strategyType: "Volatility Breakout",
    symbol: "NAS100",
    holdingDuration: "1 - 3 days",
    historicalReturnPct: 8.2,
    winRatePct: 51.7,
    maxDrawdownPct: 6.0,
    clarityScore: 84,
    isSimulated: true,
  },
  {
    id: "sim-07",
    rank: 7,
    displayName: "Priya Nair",
    region: "SG",
    robotName: "GoldDip Saver",
    strategyType: "RSI Pullback",
    symbol: "XAUUSD",
    holdingDuration: "1 - 7 days",
    historicalReturnPct: 7.6,
    winRatePct: 66.0,
    maxDrawdownPct: 2.5,
    clarityScore: 94,
    isSimulated: true,
  },
  {
    id: "sim-08",
    rank: 8,
    displayName: "Liam O'Connor",
    region: "AU",
    robotName: "EuroBand Fade",
    strategyType: "Bollinger Ranging",
    symbol: "EURUSD",
    holdingDuration: "Daily",
    historicalReturnPct: 6.5,
    winRatePct: 62.8,
    maxDrawdownPct: 3.1,
    clarityScore: 87,
    isSimulated: true,
  },
  {
    id: "sim-09",
    rank: 9,
    displayName: "Somchai P.",
    region: "TH",
    robotName: "MacroGold MACD",
    strategyType: "Default MACD",
    symbol: "XAUUSD",
    holdingDuration: "1 - 7 days",
    historicalReturnPct: 5.9,
    winRatePct: 57.4,
    maxDrawdownPct: 3.8,
    clarityScore: 90,
    isSimulated: true,
  },
  {
    id: "sim-10",
    rank: 10,
    displayName: "Sofia Alvarez",
    region: "US",
    robotName: "CalmSwing 20/50",
    strategyType: "Trend Continuation",
    symbol: "XAUUSD",
    holdingDuration: "1 - 3 days",
    historicalReturnPct: 5.3,
    winRatePct: 59.5,
    maxDrawdownPct: 2.7,
    clarityScore: 93,
    isSimulated: true,
  },
];

export const LUCKY_DRAW_BONUSES: LuckyDrawBonus[] = [
  { id: "ld-01", slot: 1, title: "Workspace Credits Drop", reward: "+500 workspace credits", winnerAlias: "Nattapon K.", tier: "Featured", status: "Claimed" },
  { id: "ld-02", slot: 2, title: "Cloud VPS Trial", reward: "14-Day Managed Cloud VPS", winnerAlias: "Hannah Mercer", tier: "Featured", status: "Claimed" },
  { id: "ld-03", slot: 3, title: "Risk Guard Pass", reward: "1-Month Gold Risk Guard", winnerAlias: "Ploy S.", tier: "Rare", status: "Claimed" },
  { id: "ld-04", slot: 4, title: "Workspace Credits Boost", reward: "+250 workspace credits", winnerAlias: "David Kowalski", tier: "Rare", status: "Claimed" },
  { id: "ld-05", slot: 5, title: "Arena Entry Token", reward: "3 Free Arena Submissions", winnerAlias: "Priya Nair", tier: "Common", status: "Active Pool" },
  { id: "ld-06", slot: 6, title: "Workspace Credits Pack", reward: "+150 workspace credits", winnerAlias: "Marco Bianchi", tier: "Common", status: "Claimed" },
  { id: "ld-07", slot: 7, title: "Template Unlock", reward: "Breakout Preset Pack", winnerAlias: "Kenji Takahashi", tier: "Common", status: "Active Pool" },
  { id: "ld-08", slot: 8, title: "Workspace Credits Mini", reward: "+100 workspace credits", winnerAlias: "Liam O'Connor", tier: "Common", status: "Active Pool" },
  { id: "ld-09", slot: 9, title: "Strategy X-Ray Boost", reward: "10 Priority Rule Parses", winnerAlias: "Somchai P.", tier: "Rare", status: "Active Pool" },
  { id: "ld-10", slot: 10, title: "Starter Credit Bonus", reward: "+50 workspace credits", winnerAlias: "Sofia Alvarez", tier: "Common", status: "Active Pool" },
];