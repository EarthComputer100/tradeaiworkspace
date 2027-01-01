export type PlanId = "preview" | "base" | "pro";

export interface PlanEntitlements {
  id: PlanId;
  name: string;
  monthlyPriceUsd: number;
  includedCredits: number;
  canViewRawSource: boolean;
  canExportCompiledEx5: boolean;
  maxActiveArenaSlots: number;
  presetModeOnly: boolean;
}

export interface CreditActionCost {
  id: string;
  label: string;
  credits: number;
  note: string;
}

export interface CreditTopUpPack {
  id: string;
  name: string;
  credits: number;
  priceUsd: number;
  badge?: string;
}

export interface AddOnProduct {
  id: string;
  name: string;
  monthlyPriceUsd: number;
  description: string;
}

export const PLAN_ENTITLEMENTS: Record<PlanId, PlanEntitlements> = {
  preview: {
    id: "preview",
    name: "7-Day Free Preview",
    monthlyPriceUsd: 0,
    includedCredits: 10,
    canViewRawSource: false,
    canExportCompiledEx5: false,
    maxActiveArenaSlots: 0,
    presetModeOnly: true,
  },
  base: {
    id: "base",
    name: "Base / Builder",
    monthlyPriceUsd: 29,
    includedCredits: 100,
    canViewRawSource: false, // Unlock per-strategy via workspace credits
    canExportCompiledEx5: true,
    maxActiveArenaSlots: 1,
    presetModeOnly: false,
  },
  pro: {
    id: "pro",
    name: "Pro / Advanced",
    monthlyPriceUsd: 79,
    includedCredits: 400,
    canViewRawSource: true,
    canExportCompiledEx5: true,
    maxActiveArenaSlots: 5,
    presetModeOnly: false,
  },
};

export const CREDIT_ACTION_COSTS: CreditActionCost[] = [
  {
    id: "import_notepad",
    label: "Plain-text / Notepad strategy import",
    credits: 2,
    note: "Convert raw notes into structured rule JSON",
  },
  {
    id: "import_blog",
    label: "Blog / Article URL import",
    credits: 4,
    note: "Extract entry, exit, and risk rules from a web page",
  },
  {
    id: "import_pdf",
    label: "PDF document import",
    credits: 8,
    note: "Parse trading guides, PDFs, or course notes",
  },
  {
    id: "import_youtube",
    label: "YouTube link import",
    credits: 10,
    note: "Transcribe and convert video strategies into testable rules",
  },
  {
    id: "build_ex5",
    label: "Compiled .ex5 build (license-checked)",
    credits: 5,
    note: "Subscription-bound MT5 executable export",
  },
  {
    id: "unlock_raw_source",
    label: "One-time raw .mq5 / Pine Script v6 unlock",
    credits: 45,
    note: "Base tier only; included with Pro / Advanced",
  },
];

export const CREDIT_TOPUP_PACKS: CreditTopUpPack[] = [
  {
    id: "pack_starter",
    name: "Starter Pack",
    credits: 50,
    priceUsd: 9,
  },
  {
    id: "pack_growth",
    name: "Growth Pack",
    credits: 150,
    priceUsd: 22,
    badge: "Best value",
  },
  {
    id: "pack_studio",
    name: "Studio Pack",
    credits: 500,
    priceUsd: 59,
  },
];

export const WORKSPACE_ADDONS: AddOnProduct[] = [
  {
    id: "addon_managed_vps",
    name: "Managed Cloud VPS",
    monthlyPriceUsd: 19,
    description: "24/7 hosted MT5 uptime, auto-reconnect, and low-latency execution.",
  },
  {
    id: "addon_gold_risk_guard",
    name: "Gold Risk Guard",
    monthlyPriceUsd: 14.99,
    description: "1%-15% drawdown alert thresholds, 3-chime alerts, and regime-pause hooks.",
  },
];

export const RAW_SOURCE_UNLOCK_CREDITS = 45;

export function canAccessRawSource(
  plan: PlanId,
  hasPaidUnlockForStrategy: boolean
): boolean {
  if (PLAN_ENTITLEMENTS[plan].canViewRawSource) return true;
  return plan === "base" && hasPaidUnlockForStrategy;
}
