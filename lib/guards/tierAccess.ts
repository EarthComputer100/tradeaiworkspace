import { z } from "zod";
import { SubscriptionTierEnum, RiskTierCodeEnum } from "../schemas/strategyPreset";

type SubTier = z.infer<typeof SubscriptionTierEnum>;
type RiskTier = z.infer<typeof RiskTierCodeEnum>;

export function canAccessPresetAndExport(params: {
  subscriptionTier: SubTier;
  riskTier: RiskTier;
  requestedFormat: "ex5_compiled" | "mq5_source" | "pine_script_v6";
  hasAcceptedLegalConsent: boolean;
}): { allowed: boolean; reason?: string } {
  if (!params.hasAcceptedLegalConsent) {
    return { allowed: false, reason: "LEGAL_CONSENT_REQUIRED" };
  }

  // Tier 3 multi-pair correlation requires $99 Advanced
  if (
    params.riskTier === "tier_3_multi_asset_divergence" &&
    params.subscriptionTier !== "advanced_99"
  ) {
    return { allowed: false, reason: "UPGRADE_TO_ADVANCED_99_FOR_MULTI_PAIR" };
  }

  // Tier 1 macro templates require at least $29 Pro
  if (
    params.riskTier === "tier_1_capital_preservation" &&
    (params.subscriptionTier === "free" || params.subscriptionTier === "starter_9")
  ) {
    return { allowed: false, reason: "UPGRADE_TO_PRO_29_FOR_TIER_1" };
  }

  // Raw editable .mq5 source code is gated to $99 Advanced to protect IP
  if (
    params.requestedFormat === "mq5_source" &&
    params.subscriptionTier !== "advanced_99"
  ) {
    return { allowed: false, reason: "RAW_MQ5_SOURCE_REQUIRES_ADVANCED_99" };
  }

  return { allowed: true };
}