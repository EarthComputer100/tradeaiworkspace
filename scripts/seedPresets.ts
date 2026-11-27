import { createClient } from "@supabase/supabase-js";
import { RISK_TIER_PRESETS } from "../lib/seeds/riskTierPresets";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing env vars:", {
    hasUrl: Boolean(supabaseUrl),
    hasServiceRoleKey: Boolean(serviceRoleKey),
  });
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function seed() {
  const rows = Object.values(RISK_TIER_PRESETS).map((preset) => ({
    tier_code: preset.tierCode,
    display_name: preset.displayName,
    archetype: preset.archetype,
    min_subscription_tier:
      preset.tierCode === "tier_3_multi_asset_divergence"
        ? "advanced_99"
        : preset.tierCode === "tier_1_capital_preservation"
        ? "pro_29"
        : "free",
    is_multi_pair: preset.isMultiPairCorrelation,
    config_json: preset,
  }));

  const { data, error } = await supabase
    .from("strategy_presets")
    .upsert(rows, { onConflict: "tier_code" })
    .select("tier_code, display_name, min_subscription_tier");

  if (error) {
    console.error("Supabase Error:\n", JSON.stringify(error, null, 2));
    process.exit(1);
  }

  console.table(data);
}

seed().catch((err) => {
  console.error("Unexpected Error:", err);
  process.exit(1);
});
