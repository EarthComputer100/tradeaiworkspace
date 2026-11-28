import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey);
}

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const {
      strategyId,
      secret,
      symbol = "XAUUSD",
      equity = 0,
      peakBalance = 0,
      drawdownPct = 0,
      drawdownLimitPct = 5.0,
      openPositions = 0,
      lastError = 0,
    } = payload;

    if (!strategyId) {
      return NextResponse.json({ error: "MISSING_STRATEGY_ID" }, { status: 400 });
    }

    const supabase = getAdminClient();
    const clampedLimit = Math.min(15.0, Math.max(1.0, Number(drawdownLimitPct) || 5.0));
    const numericDd = Number(drawdownPct) || 0;
    const isAlertTriggered = numericDd >= clampedLimit;

    if (supabase) {
      // Verify webhook_secret if strategy row already exists
      const { data: existing } = await supabase
        .from("ea_status_pings")
        .select("user_id, webhook_secret, alert_triggered")
        .eq("strategy_id", String(strategyId))
        .maybeSingle();

      if (existing && existing.webhook_secret && secret && existing.webhook_secret !== secret) {
        return NextResponse.json({ error: "INVALID_WEBHOOK_SECRET" }, { status: 401 });
      }

      const nowIso = new Date().toISOString();

      await supabase.from("ea_status_pings").upsert(
        {
          strategy_id: String(strategyId),
          user_id: existing?.user_id ?? null,
          webhook_secret: String(secret || existing?.webhook_secret || "tws_live_secret"),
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
        },
        { onConflict: "strategy_id" }
      );

      // Trigger non-custodial drawdown alert log on first breach
      if (isAlertTriggered && !existing?.alert_triggered) {
        await supabase.from("support_tickets").insert({
          user_id: existing?.user_id ?? null,
          category: "drawdown_alert",
          status: "ai_attempted",
          user_issue: `Non-Custodial Drawdown Alert [${symbol}]: Equity drawdown reached ${numericDd.toFixed(2)}% (Limit: ${clampedLimit.toFixed(1)}%).`,
          ai_first_response: "Warning alert dispatched. Per non-custodial architecture, no open positions were auto-closed unless user opted in locally.",
          workspace_snapshot: { strategyId, symbol, equity, peakBalance, drawdownPct: numericDd, openPositions },
          backoffice_action_plan: {
            severity: "high",
            detectedCategory: "drawdown_alert",
            rootCauseHypothesis: `Live equity on ${symbol} crossed user-configured ${clampedLimit.toFixed(1)}% threshold.`,
            actionableSteps: ["Verify push/email delivery log for user.", "Confirm EA remained in notification-only mode."],
          },
        });
      }
    }

    return NextResponse.json({
      ok: true,
      alertTriggered: isAlertTriggered,
      receivedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "INVALID_JSON_PAYLOAD" }, { status: 400 });
  }
}
