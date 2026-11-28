import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface TriagePayload {
  action: "triage" | "escalate";
  ticketId?: string;
  userIssue: string;
  workspaceContext?: {
    tier?: string;
    market?: string;
    timeframe?: string;
    drawdownPct?: number;
    lastError?: string | null;
  };
}

function generateAiResolutionAndPlan(issue: string, ctx: TriagePayload["workspaceContext"]) {
  const lower = issue.toLowerCase();
  const tier = ctx?.tier ?? "free";
  const market = ctx?.market ?? "XAUUSD";
  const dd = ctx?.drawdownPct ?? 4;

  // 1. Classify Issue & Build Tier-1 Frontline Fix
  let category = "general";
  let frontlineFix = "";
  let rootCause = "";
  let adminSteps: string[] = [];
  let severity: "low" | "medium" | "high" = "medium";

  if (lower.includes("mq5") || lower.includes("upgrade_required") || lower.includes("99") || lower.includes("plan") || lower.includes("billing")) {
    category = "billing_tier";
    severity = "high";
    frontlineFix =
      `Your account is currently on the **${tier.toUpperCase()}** plan. Compiled **.ex5** and **TradingView (.pine)** exports are unlocked on Free, while raw editable **.mq5** source code requires the **Advanced ($99/mo)** tier. If you already upgraded, sign out and back in to refresh your wallet token—or click **Escalate to Backoffice** below so our team can sync your subscription immediately.`;
    rootCause = `User attempted a tier-gated action (.mq5 export or Advanced preset) while credit_wallets.subscription_tier = '${tier}'.`;
    adminSteps = [
      "Verify Stripe PaymentIntent / PromptPay receipt in Stripe Dashboard for user email.",
      `Run SQL: UPDATE public.credit_wallets SET subscription_tier = 'advanced_99' WHERE user_id = '<USER_ID>';`,
      "Notify user to refresh Studio session and re-test .mq5 export.",
    ];
  } else if (lower.includes("mt5") || lower.includes("compile") || lower.includes("ex5") || lower.includes("drawdown") || lower.includes("close")) {
    category = "compiler_mql5";
    severity = "medium";
    frontlineFix =
      `To run your **${market}** robot in MetaTrader 5: (1) Open **File → Open Data Folder → MQL5 → Experts**, (2) paste your downloaded file and click **Refresh** in Navigator, and (3) enable **Algo Trading** on the top toolbar. Note: Your **${dd}% Drawdown Guardrail** defaults to **Notification-Only** (\`InpAutoCloseOnDrawdown = false\`) unless you explicitly enable auto-close in the EA inputs.`;
    rootCause = `MT5 installation, Algo Trading toggle, or Drawdown Guardrail input configuration query on ${market}.`;
    adminSteps = [
      `Inspect compiled MQL5 parameters for ${market} (Drawdown Guardrail: ${dd}%, CTrade PositionModify/PositionClosePartial).`,
      "Check MetaEditor build logs if user reported a specific line/syntax warning.",
      "Send step-by-step MT5 Navigator screenshot guide or patched .mq5 template.",
    ];
  } else if (lower.includes("pine") || lower.includes("tradingview") || lower.includes("v6")) {
    category = "compiler_pine";
    severity = "low";
    frontlineFix =
      `In TradingView, open the **Pine Editor** tab at the bottom, paste your downloaded \`.pine\` code (which uses \`//@version=6\` and non-repainting \`request.security()\`), and click **Add to Chart**. To receive phone/email alerts at your **${dd}%** drawdown threshold, click the **Alert (Clock)** icon on the strategy and select **Any alert() function call**.`;
    rootCause = "TradingView Pine Script v6 chart attachment or alert() webhook setup question.";
    adminSteps = [
      "Verify generated Pine v6 script compiles cleanly in TradingView Pine Editor.",
      "Confirm user enabled 'Any alert() function call' in TradingView Alert modal.",
    ];
  } else {
    category = "general";
    severity = "medium";
    frontlineFix =
      `I've analyzed your workspace state (**${market}**, **${dd}%** non-custodial drawdown alert, **${tier.toUpperCase()}** plan). Try refreshing your Visual Flow nodes or re-running the Step 4 AI Assembly check. If the issue persists, click **Escalate to Backoffice** below—I have already prepared a diagnostic report for our engineering team.`;
    rootCause = `Unclassified user issue: "${issue.slice(0, 140)}"`;
    adminSteps = [
      "Review attached workspace_snapshot JSON in support_tickets.",
      "Reproduce user configuration in Studio Step 5 and reply with targeted fix.",
    ];
  }

  return {
    category,
    frontlineFix,
    backofficeActionPlan: {
      severity,
      detectedCategory: category,
      rootCauseHypothesis: rootCause,
      actionableSteps: adminSteps,
      suggestedReplyToUser: `Hi! Our TradeaiWorkSpace team reviewed your diagnostic report regarding ${category.replace("_", " ")}. ${frontlineFix}`,
    },
  };
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const body = (await req.json()) as TriagePayload;
    const { action = "triage", ticketId, userIssue, workspaceContext } = body;

    if (!userIssue || !userIssue.trim()) {
      return NextResponse.json({ error: "MISSING_USER_ISSUE" }, { status: 400 });
    }

    const { category, frontlineFix, backofficeActionPlan } = generateAiResolutionAndPlan(
      userIssue,
      workspaceContext
    );

    // Tier 2: Escalate existing or new ticket directly to Backoffice Management
    if (action === "escalate") {
      if (ticketId) {
        const { data: updated, error } = await supabase
          .from("support_tickets")
          .update({
            status: "escalated_backoffice",
            updated_at: new Date().toISOString(),
          })
          .eq("id", ticketId)
          .select("id, status, backoffice_action_plan")
          .single();

        if (!error && updated) {
          return NextResponse.json({
            escalated: true,
            ticketId: updated.id,
            status: updated.status,
            backofficeActionPlan: updated.backoffice_action_plan,
          });
        }
      }

      const { data: inserted, error: insertErr } = await supabase
        .from("support_tickets")
        .insert({
          user_id: user?.id ?? null,
          user_email: user?.email ?? "guest@tradeaiworkspace.com",
          user_tier: workspaceContext?.tier ?? "free",
          category,
          status: "escalated_backoffice",
          user_issue: userIssue,
          ai_first_response: frontlineFix,
          workspace_snapshot: workspaceContext ?? {},
          backoffice_action_plan: backofficeActionPlan,
        })
        .select("id, status, backoffice_action_plan")
        .single();

      if (insertErr) {
        console.error("Backoffice escalation DB error:", insertErr);
      }

      return NextResponse.json({
        escalated: true,
        ticketId: inserted?.id ?? `TWS-${Date.now()}`,
        status: "escalated_backoffice",
        backofficeActionPlan,
      });
    }

    // Tier 1: Log AI attempt & return immediate resolution + escalation option
    const { data: created } = await supabase
      .from("support_tickets")
      .insert({
        user_id: user?.id ?? null,
        user_email: user?.email ?? "guest@tradeaiworkspace.com",
        user_tier: workspaceContext?.tier ?? "free",
        category,
        status: "ai_attempted",
        user_issue: userIssue,
        ai_first_response: frontlineFix,
        workspace_snapshot: workspaceContext ?? {},
        backoffice_action_plan: backofficeActionPlan,
      })
      .select("id")
      .maybeSingle();

    return NextResponse.json({
      escalated: false,
      ticketId: created?.id ?? null,
      category,
      resolution: frontlineFix,
      backofficeActionPlan,
    });
  } catch (err) {
    console.error("Support triage error:", err);
    return NextResponse.json({ error: "SUPPORT_TRIAGE_FAILED" }, { status: 500 });
  }
}
