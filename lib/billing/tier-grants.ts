import type { PlanTier } from '@/types/builder-v2';

export interface TierGrantSpec {
  planTier: PlanTier;
  monthlyCredits: number;
}

export const STRIPE_PRICE_TO_TIER: Record<string, TierGrantSpec> = {
  [process.env.STRIPE_PRICE_ASSISTED_9 ?? 'price_assisted_9']:   { planTier: 'assisted_9',  monthlyCredits: 100 },
  [process.env.STRIPE_PRICE_PRO_29 ?? 'price_pro_29']:             { planTier: 'pro_29',      monthlyCredits: 350 },
  [process.env.STRIPE_PRICE_STUDIO_49 ?? 'price_studio_49']:       { planTier: 'studio_49',   monthlyCredits: 800 },
  [process.env.STRIPE_PRICE_ADVANCED_99 ?? 'price_advanced_99']:   { planTier: 'advanced_99', monthlyCredits: 2000 },
};