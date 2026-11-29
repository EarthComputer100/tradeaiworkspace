export type SubscriptionTierId = 'free' | 'assisted_9' | 'pro_29' | 'advanced_99';

export type GatedFeatureKey =
  | 'ai_wizard'
  | 'ai_reader'
  | 'code_export'
  | 'unlimited_exports'
  | 'mt5_passport_verification'
  | 'funding_readiness_lab';

export interface TierSpec {
  id: SubscriptionTierId;
  name: string;
  priceMonthlyUsd: number;
  includedCredits: number;
  maxExportsPerMonth: number | null; // null = unlimited
  badgeColor: string;
  tagline: string;
  highlights: string[];
  features: Record<GatedFeatureKey, boolean>;
}

export const SUBSCRIPTION_TIERS: Record<SubscriptionTierId, TierSpec> = {
  free: {
    id: 'free',
    name: 'Free Explorer',
    priceMonthlyUsd: 0,
    includedCredits: 10,
    maxExportsPerMonth: 1,
    badgeColor: '#94A3B8',
    tagline: 'Discover, build on the visual canvas, and validate strategy logic.',
    highlights: [
      'Visual Strategy Canvas & Starter Templates',
      'Deterministic 4-Pillar Strategy Intelligence Report',
      'Strategy Passport (TAW-XXXXXX) creation',
      '1 trial MQL5 or Pine Script v6 export',
    ],
    features: {
      ai_wizard: false,
      ai_reader: false,
      code_export: true,
      unlimited_exports: false,
      mt5_passport_verification: false,
      funding_readiness_lab: false,
    },
  },
  assisted_9: {
    id: 'assisted_9',
    name: 'Assisted AI',
    priceMonthlyUsd: 9,
    includedCredits: 50,
    maxExportsPerMonth: 10,
    badgeColor: '#2EBD85',
    tagline: 'Guided strategy construction and AI rule extraction for beginners.',
    highlights: [
      '4-Step Guided Strategy Wizard',
      'AI Strategy Reader (YouTube / Notes / PDF parsing)',
      '50 Workspace Credits / month included',
      'Up to 10 MQL5 & Pine Script v6 exports / month',
    ],
    features: {
      ai_wizard: true,
      ai_reader: true,
      code_export: true,
      unlimited_exports: false,
      mt5_passport_verification: false,
      funding_readiness_lab: false,
    },
  },
  pro_29: {
    id: 'pro_29',
    name: 'Pro Builder',
    priceMonthlyUsd: 29,
    includedCredits: 200,
    maxExportsPerMonth: null,
    badgeColor: '#38BDF8',
    tagline: 'Unlimited code exports and MT5 Strategy Tester Passport verification.',
    highlights: [
      'Unlimited MQL5 (.mq5) & Pine Script v6 (.pine) exports',
      'MT5 Strategy Tester HTML/XML Passport Verification',
      '200 Workspace Credits / month included',
      'Full Strategy Passport audit metadata',
    ],
    features: {
      ai_wizard: true,
      ai_reader: true,
      code_export: true,
      unlimited_exports: true,
      mt5_passport_verification: true,
      funding_readiness_lab: false,
    },
  },
  advanced_99: {
    id: 'advanced_99',
    name: 'Advanced Workspace',
    priceMonthlyUsd: 99,
    includedCredits: 600,
    maxExportsPerMonth: null,
    badgeColor: '#D99B26',
    tagline: 'Full Funding Readiness Laboratory and version-controlled prop-rule diagnostics.',
    highlights: [
      'Funding Readiness Laboratory (/funding-lab)',
      'Versioned FTMO 1-Step & 2-Step rule diagnostics',
      '600 Workspace Credits / month + priority top-ups',
      'Everything in Pro Builder',
    ],
    features: {
      ai_wizard: true,
      ai_reader: true,
      code_export: true,
      unlimited_exports: true,
      mt5_passport_verification: true,
      funding_readiness_lab: true,
    },
  },
};

export function hasTierAccess(
  currentTier: SubscriptionTierId,
  feature: GatedFeatureKey,
  exportsUsed = 0
): { allowed: boolean; requiredTier: SubscriptionTierId; reason?: string } {
  const spec = SUBSCRIPTION_TIERS[currentTier];

  if (feature === 'code_export') {
    if (spec.maxExportsPerMonth === null || exportsUsed < spec.maxExportsPerMonth) {
      return { allowed: true, requiredTier: currentTier };
    }
    return {
      allowed: false,
      requiredTier: currentTier === 'free' ? 'assisted_9' : 'pro_29',
      reason: `You have used ${exportsUsed}/${spec.maxExportsPerMonth} monthly exports on ${spec.name}.`,
    };
  }

  if (spec.features[feature]) {
    return { allowed: true, requiredTier: currentTier };
  }

  const requiredTier: SubscriptionTierId =
    feature === 'funding_readiness_lab'
      ? 'advanced_99'
      : feature === 'mt5_passport_verification' || feature === 'unlimited_exports'
        ? 'pro_29'
        : 'assisted_9';

  return {
    allowed: false,
    requiredTier,
    reason: `Requires ${SUBSCRIPTION_TIERS[requiredTier].name} ($${SUBSCRIPTION_TIERS[requiredTier].priceMonthlyUsd}/mo) or higher.`,
  };
}

export function resolveTierFromStripePriceId(priceId: string | null | undefined): SubscriptionTierId {
  if (!priceId) return 'free';
  if (priceId === process.env.STRIPE_PRICE_ADVANCED_99) return 'advanced_99';
  if (priceId === process.env.STRIPE_PRICE_PRO_29) return 'pro_29';
  if (priceId === process.env.STRIPE_PRICE_ASSISTED_9) return 'assisted_9';
  return 'free';
}