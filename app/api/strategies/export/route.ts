import { presetWithAlerts } from "@/lib/guards/presetRisk";
import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateMql5ExpertAdvisor } from "@/lib/compilers/mql5Generator";
import { SubscriptionTierEnum } from "@/lib/schemas/strategyPreset";

export async function POST(req: Request) {
 try {
 const supabase = await createClient();
 const {
 data: { user },
 } = await supabase.auth.getUser();

 const body = await req.json();
 const { strategyName = "TradeaiWorkSpace_EA", format = "ex5_compiled", config } = body;

 if (!config || typeof config !== "object") {
 return NextResponse.json({ error: "MISSING_STRATEGY_CONFIG" }, { status: 400 });
 }

 if (format !== "ex5_compiled" && format !== "mq5_source") {
 return NextResponse.json({ error: "INVALID_EXPORT_FORMAT" }, { status: 400 });
 }

 // Default unauthenticated or missing wallet records strictly to "free"
 let userTier: "free" | "starter_9" | "pro_29" | "advanced_99" = "free";
 if (user) {
 const { data: wallet } = await supabase
 .from("credit_wallets")
 .select("subscription_tier")
 .eq("user_id", user.id)
 .maybeSingle();

 const parsedTier = SubscriptionTierEnum.safeParse(wallet?.subscription_tier);
 if (parsedTier.success) {
 userTier = parsedTier.data;
 }
 }

 // Enforce $99 Advanced tier on the backend for raw .MQ5 source exports
 if (format === "mq5_source" && userTier !== "advanced_99") {
 return NextResponse.json(
 { error: "UPGRADE_REQUIRED_ADVANCED_99" },
 { status: 403 }
 );
 }

 // Enforce preset tier gates on the backend
 const tierCode = (config as Record<string, unknown>).tierCode;
 if (
 tierCode === "tier_1_capital_preservation" &&
 userTier !== "pro_29" &&
 userTier !== "advanced_99"
 ) {
 return NextResponse.json(
 { error: "UPGRADE_REQUIRED_PRO_29" },
 { status: 403 }
 );
 }

 if (tierCode === "tier_3_multi_asset_divergence" && userTier !== "advanced_99") {
 return NextResponse.json(
 { error: "UPGRADE_REQUIRED_ADVANCED_99" },
 { status: 403 }
 );
 }

 if (format === "ex5_compiled") {
   return NextResponse.json({ error: "EX5 compilation requires MetaEditor and is unavailable." }, { status: 501 });
 }
 const hardenedConfig = presetWithAlerts(config);

 const safeName =
 String(strategyName).replace(/[^a-zA-Z0-9_-]/g, "_") || "TradeaiWorkSpace_EA";

 const mq5Source = generateMql5ExpertAdvisor(hardenedConfig, {
 strategyName: safeName,
 magicNumber: Math.floor(100000 + Math.random() * 900000),
 userIdWatermark: user ? user.id.slice(0, 8) : "tws_free",
 });

 const ext = "mq5";

 return new NextResponse(mq5Source, {
 status: 200,
 headers: {
 "Content-Type": "text/plain; charset=utf-8",
 "Content-Disposition": `attachment; filename="${safeName}.${ext}"`,
 },
 });
 } catch (err: unknown) {
 if (err instanceof ZodError) return NextResponse.json({ error: "Invalid preset drawdown settings" }, { status: 422 });
 const message = err instanceof Error ? err.message : "EXPORT_INTERNAL_ERROR";
 return NextResponse.json({ error: message }, { status: 500 });
 }
}
