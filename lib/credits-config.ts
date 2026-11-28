export type PlanTier = "free" | "pro_29" | "advanced_99" | string;

export interface ActionCostSpec {
  creditCost: number;
  minTier: PlanTier;
  estimatedComputeUsd: number;
}

export const ACTION_COST_CATALOG = {
  health_check: { creditCost: 0, minTier: "free", estimatedComputeUsd: 0 },
  youtube_extract: { creditCost: 5, minTier: "free", estimatedComputeUsd: 0.02 },
  pdf_extract: { creditCost: 5, minTier: "free", estimatedComputeUsd: 0.02 },
  ai_strategy_gen: { creditCost: 5, minTier: "free", estimatedComputeUsd: 0.02 },
  ai_strategy_parse: { creditCost: 5, minTier: "free", estimatedComputeUsd: 0.02 },
  ai_rule_extract: { creditCost: 5, minTier: "free", estimatedComputeUsd: 0.02 },
  mql5_compile: { creditCost: 2, minTier: "free", estimatedComputeUsd: 0.01 },
  pine_compile: { creditCost: 2, minTier: "free", estimatedComputeUsd: 0.01 },
  backtest_verify: { creditCost: 3, minTier: "pro_29", estimatedComputeUsd: 0.015 },
} as const satisfies Record<string, ActionCostSpec>;

export type MeteredActionType = keyof typeof ACTION_COST_CATALOG;

const TIER_RANK: Record<string, number> = {
  free: 0,
  pro_29: 1,
  advanced_99: 2,
};

export function hasTierAccess(userTier: string | null | undefined, minTier: string): boolean {
  const uRank = TIER_RANK[String(userTier || "free").toLowerCase()] ?? 0;
  const mRank = TIER_RANK[String(minTier || "free").toLowerCase()] ?? 0;
  return uRank >= mRank;
}
