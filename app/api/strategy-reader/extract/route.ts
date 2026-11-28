import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

const SYSTEM_PROMPT = `You are the TradeaiWorkSpace Strategy Graph Compiler.
Convert raw trading rules (from YouTube transcripts, PDF text, or strategy notes) into a valid Builder 2.0 React Flow graph JSON object.

STRICT RULES:
1. Return ONLY valid JSON with keys: "robotName" (string), "nodes" (array), and "edges" (array).
2. Allowed node types:
   - "marketNode" (data: { label, symbol, timeframe })
   - "indicatorNode" (data: { label, indicator, period, slowPeriod?, timeframeOverride: "CHART", shift: 0 })
   - "conditionNode" (data: { label, operator: "AND" | "OR" | "CROSS_ABOVE" | "CROSS_BELOW" })
   - "patternNode" (data: { label })
   - "sessionFilterNode" (data: { label, startUtc, endUtc })
   - "tradeExecutionNode" (data: { label, orderType: "MARKET" | "LIMIT" | "STOP", brokerSymbol, maxSpreadPoints: 35, slippagePoints: 10 })
   - "positionManagementNode" (data: { label, stopLossPips, takeProfitPips, breakEvenPips, trailingStopPips, partialClosePct, maxHoldingMinutes, oppositeSignalExit })
   - "riskPortfolioNode" (data: { label, drawdownAlertPct, drawdownAction: "alert_only", userOptInAutoClose: false, maxRiskPerTradePct: 1.0 })
   - "alertNode" (data: { label })
3. NON-CUSTODIAL SAFETY INVARIANT:
   - Every graph MUST include a "riskPortfolioNode".
   - "drawdownAlertPct" MUST be clamped between 1 and 15 (default 5).
   - "drawdownAction" MUST be "alert_only" and "userOptInAutoClose" MUST be false.
   - Space nodes horizontally by ~260px (x: 60, 320, 580, 840, 1100) so they render cleanly.`;

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const body = await req.json();
    const sourceType = String(body.sourceType || 'text');
    const rawContent = String(body.content || body.url || '').trim();

    if (!rawContent) {
      return NextResponse.json(
        { error: 'Please provide a YouTube URL, PDF text, or strategy description.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY is not configured in environment variables.' },
        { status: 500 }
      );
    }

    const llmRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Source Type: ${sourceType}\nUser ID: ${user?.id ?? 'guest'}\n\nStrategy Content:\n${rawContent.slice(0, 12000)}`,
          },
        ],
      }),
    });

    if (!llmRes.ok) {
      const errText = await llmRes.text();
      return NextResponse.json(
        { error: `LLM extraction request failed: ${errText}` },
        { status: 502 }
      );
    }

    const completion = await llmRes.json();
    const parsed = JSON.parse(completion.choices?.[0]?.message?.content || '{}');

    // Enforce non-custodial 1%-15% alert-only invariant on any riskPortfolioNode
    const sanitizedNodes = (Array.isArray(parsed.nodes) ? parsed.nodes : []).map((node: any) => {
      if (node.type === 'riskPortfolioNode') {
        const rawDd = Number(node.data?.drawdownAlertPct ?? 5);
        const clampedDd = Math.min(15, Math.max(1, Number.isFinite(rawDd) ? rawDd : 5));
        return {
          ...node,
          data: {
            ...node.data,
            drawdownAlertPct: clampedDd,
            drawdownAction: 'alert_only',
            userOptInAutoClose: false,
          },
        };
      }
      return node;
    });

    return NextResponse.json({
      robotName: parsed.robotName || 'Extracted_Strategy_EA',
      nodes: sanitizedNodes,
      edges: Array.isArray(parsed.edges) ? parsed.edges : [],
    });
  } catch (err: unknown) {
    console.error('Strategy Reader Extraction Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to extract strategy graph.' },
      { status: 500 }
    );
  }
}
