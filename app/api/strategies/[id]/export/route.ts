import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { StrategyParametersSchema } from "@/lib/schemas/strategyPreset";
import { canAccessPresetAndExport } from "@/lib/guards/tierAccess";
import { generateMql5ExpertAdvisor } from "@/lib/compilers/mql5Generator";

export async function POST(
 req: Request,
 { params }: { params: Promise<{ id: string }> }
) {
 const { id } = await params;
 const supabase = await createClient();
 const {
 data: { user },
 } = await supabase.auth.getUser();

 if (!user) {
 return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
 }

 const requestedFormat = (await req.json().catch(() => null))?.requestedFormat;
 if (requestedFormat !== "mq5_source") return NextResponse.json({error:"INVALID_EXPORT_FORMAT"}, {status:400});

 // 1. Verify timestamped click-wrap legal consent
 const { data: consent } = await supabase
 .from("legal_consents")
 .select("id")
 .eq("user_id", user.id)
 .eq("accepted_terms", true).eq("accepted_no_advice", true).eq("accepted_hypothetical_risk", true)
 .limit(1)
 .maybeSingle();

 // 2. Load user strategy + subscription tier
 const { data: strategy } = await supabase
 .from("user_strategies")
 .select("*")
 .eq("id", id)
 .eq("user_id", user.id)
 .single();

 const { data: profile } = await supabase
 .from("credit_wallets")
 .select("subscription_tier")
 .eq("user_id", user.id)
 .single();

 if (!strategy || !profile) {
 return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
 }

 // 3. Enforce $99 Advanced gate on raw .mq5 source & Tier 3 multi-pair strategies
 const gate = canAccessPresetAndExport({
 subscriptionTier: profile.subscription_tier,
 riskTier: strategy.tier_code,
 requestedFormat,
 hasAcceptedLegalConsent: Boolean(consent),
 });

 if (!gate.allowed) {
 return NextResponse.json({ error: gate.reason }, { status: 403 });
 }

 // 4. Compile deterministic .mq5 source
 const validatedParams = StrategyParametersSchema.parse(strategy.strategy_params);
 const mq5Source = generateMql5ExpertAdvisor(validatedParams, {
 strategyName: strategy.name,
 magicNumber: Math.floor(100000 + Math.random() * 899999),
 userIdWatermark: user.id.slice(0, 8),
 });

 return NextResponse.json({
 filename: `${strategy.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.mq5`,
 code: mq5Source,
 });
}
