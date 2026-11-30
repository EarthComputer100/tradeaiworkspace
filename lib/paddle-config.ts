export type PlanTier = "free" | "starter_9" | "pro_29" | "enterprise_99";

export const PADDLE_SUBSCRIPTION_PRICES: Record<string, PlanTier> = {
  pri_01_replace_with_9_usd_id: "starter_9",
  pri_01_replace_with_29_usd_id: "pro_29",
  pri_01_replace_with_99_usd_id: "enterprise_99",
};

export const PADDLE_TOPUP_CREDITS: Record<string, number> = {
  pri_01_replace_with_topup_small_id: 50,
  pri_01_replace_with_topup_large_id: 200,
};