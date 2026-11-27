export const SUBSCRIPTION_MONTHLY_CREDITS = {
  free: 5,
  starter_9: 40,
  pro_29: 200,
  advanced_99: 1000,
} as const;

export const TOPUP_PACKS = {
  pack_10: { usd: 10, thb: 350, credits: 80 },
  pack_25: { usd: 25, thb: 875, credits: 225 },
  pack_50: { usd: 50, thb: 1750, credits: 500 },
} as const;

export const ACTION_CREDIT_COSTS = {
  ai_strategy_parse: 2,
  multi_pair_backtest: 5,
} as const;