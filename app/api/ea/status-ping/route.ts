import { matchesSecret } from "@/lib/auth/telemetry";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getAdminClient() {
 const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
 const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
 if (!url || !serviceKey) return null;
 return createClient(url, serviceKey);
}

const ping = z.object({
 strategyId: z.string().min(1).max(128),
 secret: z.string().min(1).max(512),
 symbol: z.string().min(1).max(40),
 equity: z.number().finite(),
 peakBalance: z.number().finite().nonnegative(),
 drawdownPct: z.number().finite().nonnegative(),
 drawdownLimitPct: z.number().min(1).max(15).optional(),
 openPositions: z.number().int().nonnegative().default(0),
 lastError: z.number().int().default(0),
});

export async function POST(req: NextRequest) {
 const parsed = ping.safeParse(await req.json().catch(() => null));
 if (!parsed.success) return NextResponse.json({error:"INVALID_PING"}, {status:400});
 const {strategyId,secret,symbol,equity,peakBalance,drawdownPct:numericDd,openPositions,lastError,drawdownLimitPct} = parsed.data;
 const supabase = getAdminClient();
 const unavailable = () => NextResponse.json({error:"TELEMETRY_UNAVAILABLE"}, {status:503});
 if (!supabase) return unavailable();
 const { data: existing, error } = await supabase.from("ea_status_pings")
 .select("user_id, webhook_secret, alert_triggered, drawdown_limit_pct, updated_at")
 .eq("strategy_id", strategyId).maybeSingle();
 if (error) return unavailable();
 if (!existing?.user_id || !matchesSecret(existing.webhook_secret,secret)) {
   return NextResponse.json({error:"INVALID_CREDENTIALS"}, {status:401});
 }
 const clampedLimit = Math.min(15,Math.max(1,Number(existing.drawdown_limit_pct) || drawdownLimitPct || 5));
 const isAlertTriggered = numericDd >= clampedLimit;
 const nowIso = new Date().toISOString();
 const update = supabase.from("ea_status_pings").update({
 broker_symbol: String(symbol),
 current_equity: Number(equity) || 0,
 peak_equity: Number(peakBalance) || 0,
 current_drawdown_pct: numericDd,
 drawdown_limit_pct: clampedLimit,
 open_positions_count: Number(openPositions) || 0,
 last_mt5_error: Number(lastError) || 0,
 alert_triggered: isAlertTriggered,
 last_ping_at: nowIso,
 updated_at: nowIso,
 }).eq("strategy_id",strategyId).eq("user_id",existing.user_id);
 const guarded = existing.updated_at ? update.eq("updated_at", existing.updated_at) : update.is("updated_at",null);
 const {error: writeError, data: saved} = await guarded.select("strategy_id").maybeSingle();
 if (writeError || !saved) return unavailable();
 let alertLogged = false;
 // Trigger non-custodial drawdown alert log on first breach
 if (isAlertTriggered && !existing?.alert_triggered) {
 const {error: ticketError} = await supabase.from("support_tickets").insert({
 user_id: existing?.user_id ?? null,
 category: "drawdown_alert",
 status: "ai_attempted",
 user_issue: `Non-Custodial Drawdown Alert [${symbol}]: Equity drawdown reached ${numericDd.toFixed(2)}% (Limit: ${clampedLimit.toFixed(1)}%).`,
 ai_first_response: "Threshold reached. Delivery is unconfirmed. No broker orders were changed.",
 workspace_snapshot: { strategyId, symbol, equity, peakBalance, drawdownPct: numericDd, openPositions },
 backoffice_action_plan: {
 severity: "high",
 detectedCategory: "drawdown_alert",
 rootCauseHypothesis: `Live equity on ${symbol} crossed user-configured ${clampedLimit.toFixed(1)}% threshold.`,
 actionableSteps: ["Verify push/email delivery log for user.", "Confirm EA remained in notification-only mode."],
 },
 });
 alertLogged = !ticketError;
 }

 return NextResponse.json({
 ok: true, alertLogged,
 alertTriggered: isAlertTriggered,
 receivedAt: new Date().toISOString(),
 });
}
