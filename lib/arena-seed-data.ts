export type LeaderboardPeriod = "week" | "month" | "quarter";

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
  tradeCount: number;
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

export const PERIOD_META: Record<LeaderboardPeriod, { label: string; window: string }> = {
  week: { label: "Week", window: "Last 7 Days Replay" },
  month: { label: "Month", window: "Dec 2026 Replay" },
  quarter: { label: "Quarter", window: "Q4 2026 Replay" },
};

export const HISTORICAL_LEADERBOARDS: Record<LeaderboardPeriod, ArenaPlayer[]> = {
  week: [
    { id: "wk-01", rank: 1, displayName: "Ploy S.", region: "TH", robotName: "CalmRange RSI", strategyType: "Ranging / Mean Reversion", symbol: "XAUUSD", holdingDuration: "Daily", historicalReturnPct: 3.4, winRatePct: 71.4, maxDrawdownPct: 1.2, clarityScore: 93, tradeCount: 14, isSimulated: true },
    { id: "wk-02", rank: 2, displayName: "Nattapon K.", region: "TH", robotName: "Aurum Pulse v3", strategyType: "MACD Momentum", symbol: "XAUUSD", holdingDuration: "1 - 3 days", historicalReturnPct: 2.9, winRatePct: 66.7, maxDrawdownPct: 1.6, clarityScore: 91, tradeCount: 12, isSimulated: true },
    { id: "wk-03", rank: 3, displayName: "David Kowalski", region: "US", robotName: "LondonOpen ORB", strategyType: "Breakout", symbol: "GBPUSD", holdingDuration: "Daily", historicalReturnPct: 2.6, winRatePct: 58.3, maxDrawdownPct: 2.1, clarityScore: 88, tradeCount: 16, isSimulated: true },
    { id: "wk-04", rank: 4, displayName: "Priya Nair", region: "SG", robotName: "GoldDip Saver", strategyType: "RSI Pullback", symbol: "XAUUSD", holdingDuration: "1 - 7 days", historicalReturnPct: 2.2, winRatePct: 68.0, maxDrawdownPct: 1.1, clarityScore: 94, tradeCount: 9, isSimulated: true },
    { id: "wk-05", rank: 5, displayName: "Hannah Mercer", region: "UK", robotName: "SteadyWave EMA", strategyType: "MA Crossover (9/21)", symbol: "XAUUSD", holdingDuration: "1 - 7 days", historicalReturnPct: 1.9, winRatePct: 60.0, maxDrawdownPct: 1.4, clarityScore: 92, tradeCount: 10, isSimulated: true },
    { id: "wk-06", rank: 6, displayName: "Liam O'Connor", region: "AU", robotName: "EuroBand Fade", strategyType: "Bollinger Ranging", symbol: "EURUSD", holdingDuration: "Daily", historicalReturnPct: 1.7, winRatePct: 63.6, maxDrawdownPct: 1.5, clarityScore: 87, tradeCount: 11, isSimulated: true },
    { id: "wk-07", rank: 7, displayName: "Kenji Takahashi", region: "JP", robotName: "KumoBreak ATR", strategyType: "Volatility Breakout", symbol: "NAS100", holdingDuration: "1 - 3 days", historicalReturnPct: 1.5, winRatePct: 54.5, maxDrawdownPct: 2.4, clarityScore: 84, tradeCount: 11, isSimulated: true },
    { id: "wk-08", rank: 8, displayName: "Marco Bianchi", region: "EU", robotName: "DAX Drift Guard", strategyType: "MA Crossover (20/50)", symbol: "DE40", holdingDuration: "1 - 3 days", historicalReturnPct: 1.2, winRatePct: 56.3, maxDrawdownPct: 1.8, clarityScore: 89, tradeCount: 8, isSimulated: true },
    { id: "wk-09", rank: 9, displayName: "Sofia Alvarez", region: "US", robotName: "CalmSwing 20/50", strategyType: "Trend Continuation", symbol: "XAUUSD", holdingDuration: "1 - 3 days", historicalReturnPct: 1.1, winRatePct: 62.5, maxDrawdownPct: 1.0, clarityScore: 92, tradeCount: 8, isSimulated: true },
    { id: "wk-10", rank: 10, displayName: "Somchai P.", region: "TH", robotName: "MacroGold MACD", strategyType: "Default MACD", symbol: "XAUUSD", holdingDuration: "1 - 7 days", historicalReturnPct: 0.9, winRatePct: 57.1, maxDrawdownPct: 1.3, clarityScore: 90, tradeCount: 7, isSimulated: true },
  ],
  month: [
    { id: "mo-01", rank: 1, displayName: "Nattapon K.", region: "TH", robotName: "Aurum Pulse v3", strategyType: "MACD Momentum", symbol: "XAUUSD", holdingDuration: "1 - 3 days", historicalReturnPct: 7.4, winRatePct: 64.9, maxDrawdownPct: 2.9, clarityScore: 93, tradeCount: 38, isSimulated: true },
    { id: "mo-02", rank: 2, displayName: "Hannah Mercer", region: "UK", robotName: "SteadyWave EMA", strategyType: "MA Crossover (9/21)", symbol: "XAUUSD", holdingDuration: "1 - 7 days", historicalReturnPct: 6.2, winRatePct: 59.4, maxDrawdownPct: 2.4, clarityScore: 95, tradeCount: 32, isSimulated: true },
    { id: "mo-03", rank: 3, displayName: "Ploy S.", region: "TH", robotName: "CalmRange RSI", strategyType: "Ranging / Mean Reversion", symbol: "XAUUSD", holdingDuration: "Daily", historicalReturnPct: 5.8, winRatePct: 68.8, maxDrawdownPct: 2.1, clarityScore: 92, tradeCount: 44, isSimulated: true },
    { id: "mo-04", rank: 4, displayName: "David Kowalski", region: "US", robotName: "LondonOpen ORB", strategyType: "Breakout", symbol: "GBPUSD", holdingDuration: "Daily", historicalReturnPct: 5.1, winRatePct: 54.8, maxDrawdownPct: 3.6, clarityScore: 88, tradeCount: 41, isSimulated: true },
    { id: "mo-05", rank: 5, displayName: "Marco Bianchi", region: "EU", robotName: "DAX Drift Guard", strategyType: "MA Crossover (20/50)", symbol: "DE40", holdingDuration: "1 - 3 days", historicalReturnPct: 4.5, winRatePct: 56.0, maxDrawdownPct: 3.1, clarityScore: 89, tradeCount: 29, isSimulated: true },
    { id: "mo-06", rank: 6, displayName: "Priya Nair", region: "SG", robotName: "GoldDip Saver", strategyType: "RSI Pullback", symbol: "XAUUSD", holdingDuration: "1 - 7 days", historicalReturnPct: 4.1, winRatePct: 66.7, maxDrawdownPct: 1.9, clarityScore: 94, tradeCount: 26, isSimulated: true },
    { id: "mo-07", rank: 7, displayName: "Kenji Takahashi", region: "JP", robotName: "KumoBreak ATR", strategyType: "Volatility Breakout", symbol: "NAS100", holdingDuration: "1 - 3 days", historicalReturnPct: 3.8, winRatePct: 52.2, maxDrawdownPct: 4.0, clarityScore: 84, tradeCount: 34, isSimulated: true },
    { id: "mo-08", rank: 8, displayName: "Liam O'Connor", region: "AU", robotName: "EuroBand Fade", strategyType: "Bollinger Ranging", symbol: "EURUSD", holdingDuration: "Daily", historicalReturnPct: 3.2, winRatePct: 62.1, maxDrawdownPct: 2.3, clarityScore: 87, tradeCount: 37, isSimulated: true },
    { id: "mo-09", rank: 9, displayName: "Somchai P.", region: "TH", robotName: "MacroGold MACD", strategyType: "Default MACD", symbol: "XAUUSD", holdingDuration: "1 - 7 days", historicalReturnPct: 2.8, winRatePct: 57.9, maxDrawdownPct: 2.6, clarityScore: 90, tradeCount: 24, isSimulated: true },
    { id: "mo-10", rank: 10, displayName: "Sofia Alvarez", region: "US", robotName: "CalmSwing 20/50", strategyType: "Trend Continuation", symbol: "XAUUSD", holdingDuration: "1 - 3 days", historicalReturnPct: 2.5, winRatePct: 60.0, maxDrawdownPct: 2.0, clarityScore: 93, tradeCount: 25, isSimulated: true },
  ],
  quarter: [
    { id: "qtr-01", rank: 1, displayName: "Nattapon K.", region: "TH", robotName: "Aurum Pulse v3", strategyType: "MACD Momentum", symbol: "XAUUSD", holdingDuration: "1 - 3 days", historicalReturnPct: 14.8, winRatePct: 64.2, maxDrawdownPct: 4.1, clarityScore: 92, tradeCount: 94, isSimulated: true },
    { id: "qtr-02", rank: 2, displayName: "Hannah Mercer", region: "UK", robotName: "SteadyWave EMA", strategyType: "MA Crossover (9/21)", symbol: "XAUUSD", holdingDuration: "1 - 7 days", historicalReturnPct: 12.4, winRatePct: 58.6, maxDrawdownPct: 3.4, clarityScore: 95, tradeCount: 82, isSimulated: true },
    { id: "qtr-03", rank: 3, displayName: "David Kowalski", region: "US", robotName: "LondonOpen ORB", strategyType: "Breakout", symbol: "GBPUSD", holdingDuration: "Daily", historicalReturnPct: 11.1, winRatePct: 53.9, maxDrawdownPct: 5.2, clarityScore: 88, tradeCount: 112, isSimulated: true },
    { id: "qtr-04", rank: 4, displayName: "Ploy S.", region: "TH", robotName: "CalmRange RSI", strategyType: "Ranging / Mean Reversion", symbol: "XAUUSD", holdingDuration: "Daily", historicalReturnPct: 9.7, winRatePct: 68.4, maxDrawdownPct: 2.9, clarityScore: 91, tradeCount: 108, isSimulated: true },
    { id: "qtr-05", rank: 5, displayName: "Marco Bianchi", region: "EU", robotName: "DAX Drift Guard", strategyType: "MA Crossover (20/50)", symbol: "DE40", holdingDuration: "1 - 3 days", historicalReturnPct: 8.9, winRatePct: 55.1, maxDrawdownPct: 4.8, clarityScore: 89, tradeCount: 76, isSimulated: true },
    { id: "qtr-06", rank: 6, displayName: "Kenji Takahashi", region: "JP", robotName: "KumoBreak ATR", strategyType: "Volatility Breakout", symbol: "NAS100", holdingDuration: "1 - 3 days", historicalReturnPct: 8.2, winRatePct: 51.7, maxDrawdownPct: 6.0, clarityScore: 84, tradeCount: 89, isSimulated: true },
    { id: "qtr-07", rank: 7, displayName: "Priya Nair", region: "SG", robotName: "GoldDip Saver", strategyType: "RSI Pullback", symbol: "XAUUSD", holdingDuration: "1 - 7 days", historicalReturnPct: 7.6, winRatePct: 66.0, maxDrawdownPct: 2.5, clarityScore: 94, tradeCount: 68, isSimulated: true },
    { id: "qtr-08", rank: 8, displayName: "Liam O'Connor", region: "AU", robotName: "EuroBand Fade", strategyType: "Bollinger Ranging", symbol: "EURUSD", holdingDuration: "Daily", historicalReturnPct: 6.5, winRatePct: 62.8, maxDrawdownPct: 3.1, clarityScore: 87, tradeCount: 95, isSimulated: true },
    { id: "qtr-09", rank: 9, displayName: "Somchai P.", region: "TH", robotName: "MacroGold MACD", strategyType: "Default MACD", symbol: "XAUUSD", holdingDuration: "1 - 7 days", historicalReturnPct: 5.9, winRatePct: 57.4, maxDrawdownPct: 3.8, clarityScore: 90, tradeCount: 61, isSimulated: true },
    { id: "qtr-10", rank: 10, displayName: "Sofia Alvarez", region: "US", robotName: "CalmSwing 20/50", strategyType: "Trend Continuation", symbol: "XAUUSD", holdingDuration: "1 - 3 days", historicalReturnPct: 5.3, winRatePct: 59.5, maxDrawdownPct: 2.7, clarityScore: 93, tradeCount: 64, isSimulated: true },
  ],
};

export const SIMULATED_ARENA_PLAYERS: ArenaPlayer[] = HISTORICAL_LEADERBOARDS.quarter;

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