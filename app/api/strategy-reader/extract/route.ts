import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

const SYSTEM_PROMPT = `You are the TradeaiWorkSpace Strategy Graph Compiler.
Return ONLY valid JSON with "nodes" and "edges" matching Builder 2.0:
- "marketNode" (data: { label, symbol, timeframe })
- "indicatorNode" (data: { label, indicatorCode: "EMA" | "SMA" | "RSI" | "MACD" | "ATR" | "BBANDS" | "PSAR" | "AO" | "STDDEV" | "DEMARKER" | "STOCHASTIC" | "OBV" | "MFI" | "ADX" | "ICHIMOKU", indicator, params: { period?, deviation?, step?, maximum?, kPeriod?, dPeriod?, slowing? }, timeframeOverride? })
- "conditionNode" (data: { label, operator: "AND" | "OR" | "CROSS_ABOVE" | "CROSS_BELOW" | "GT" | "LT" })
- "patternNode" (data: { label })
- "sessionFilterNode" (data: { label, startUtc, endUtc })
- "tradeExecutionNode" (data: { label, orderType: "MARKET" | "LIMIT" | "STOP", direction: "BUY" | "SELL" | "BOTH", lotSize })
- "positionManagementNode" (data: { label, stopLossPips, takeProfitPips, breakEvenPips?, trailingStopPips? })
- "riskPortfolioNode" (data: { label, drawdownAlertPct, drawdownAction: "alert_only", userOptInAutoClose: false })
- "alertNode" (data: { label })
3. NON-CUSTODIAL SAFETY INVARIANT:
- Every graph MUST include a "riskPortfolioNode".
- "drawdownAlertPct" MUST be clamped between 1 and 15 (default 5).
- "drawdownAction" MUST be "alert_only" and "userOptInAutoClose" MUST be false.
- Space nodes horizontally by ~260px (x: 60, 320, 580, 840, 1100) so they render cleanly on the canvas.`;

function compileLocalFallbackGraph(text: string) {
  const upper = text.toUpperCase();
  const symbolMatch = upper.match(/\b(XAUUSD|EURUSD|GBPUSD|USDJPY|BTCUSD|ETHUSD|US30|NAS100|SPX500|DE40)\b/);
  const symbol = symbolMatch ? symbolMatch[1] : 'XAUUSD';

  const tfMatch = upper.match(/\b(M1|M5|M15|M30|H1|H4|D1|W1)\b/);
  const timeframe = tfMatch ? tfMatch[1] : 'H1';

  const ddMatch = text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:drawdown|dd|risk|loss|alert)?/i);
  const rawDd = ddMatch ? Math.round(Number(ddMatch[1])) : 5;
  const drawdownAlertPct = Math.min(15, Math.max(1, Number.isFinite(rawDd) ? rawDd : 5));

  const direction = upper.includes('SELL') && !upper.includes('BUY')
    ? 'SELL'
    : upper.includes('BUY') && !upper.includes('SELL')
      ? 'BUY'
      : 'BOTH';

  const indicatorMatches = [...text.matchAll(/\b(\d{1,3})\s*(EMA|SMA|RSI|ATR|MACD|BBANDS|BOLLINGER|PSAR|PARABOLIC SAR|SAR|AO|AWESOME OSCILLATOR|STDDEV|STANDARD DEVIATION|DEMARKER|DEM|STOCHASTIC|STOCH|OBV|ON BALANCE VOLUME|MFI|MONEY FLOW INDEX)\b|\b(EMA|SMA|RSI|ATR|MACD|BBANDS|BOLLINGER|PSAR|PARABOLIC SAR|SAR|AO|AWESOME OSCILLATOR|STDDEV|STANDARD DEVIATION|DEMARKER|DEM|STOCHASTIC|STOCH|OBV|ON BALANCE VOLUME|MFI|MONEY FLOW INDEX)\s*\(?\s*(\d{1,3})\s*\)?/gi)];
  const parsedIndicators = indicatorMatches.slice(0, 2).map((m, idx) => {
    const indicator = (m[2] || m[3] || 'EMA').toUpperCase();
    const period = Number(m[1] || m[4] || (idx === 0 ? 9 : 21));
    return { indicator, period };
  });

  if (parsedIndicators.length === 0) {
    parsedIndicators.push({ indicator: 'EMA', period: 9 }, { indicator: 'EMA', period: 21 });
  }

  const nodes: any[] = [
    {
      id: 'node-market-1',
      type: 'marketNode',
      position: { x: 60, y: 140 },
      data: { label: `${symbol} (${timeframe})`, symbol, timeframe },
    },
  ];

  const edges: any[] = [];

  parsedIndicators.forEach((ind, idx) => {
    const id = `node-ind-${idx + 1}`;
    nodes.push({
      id,
      type: 'indicatorNode',
      position: { x: 320, y: 80 + idx * 140 },
      data: {
        label: `${ind.indicator} (${ind.period})`,
        indicator: ind.indicator,
        period: ind.period,
        timeframe,
      },
    });
    edges.push({ id: `edge-mkt-${idx + 1}`, source: 'node-market-1', target: id });
  });

  const operator = upper.includes('CROSS') && upper.includes('BELOW')
    ? 'CROSS_BELOW'
    : upper.includes('CROSS')
      ? 'CROSS_ABOVE'
      : 'AND';

  nodes.push({
    id: 'node-cond-1',
    type: 'conditionNode',
    position: { x: 580, y: 140 },
    data: { label: `Trigger (${operator})`, operator },
  });

  parsedIndicators.forEach((_, idx) => {
    edges.push({ id: `edge-ind-cond-${idx + 1}`, source: `node-ind-${idx + 1}`, target: 'node-cond-1' });
  });

  nodes.push(
    {
      id: 'node-exec-1',
      type: 'tradeExecutionNode',
      position: { x: 840, y: 140 },
      data: { label: `${direction} Market Order`, orderType: 'MARKET', direction, lotSize: 0.1 },
    },
    {
      id: 'node-risk-1',
      type: 'riskPortfolioNode',
      position: { x: 1100, y: 140 },
      data: {
        label: `Drawdown Alert (${drawdownAlertPct}%)`,
        drawdownAlertPct,
        drawdownAction: 'alert_only',
        userOptInAutoClose: false,
      },
    }
  );

  edges.push(
    { id: 'edge-cond-exec', source: 'node-cond-1', target: 'node-exec-1' },
    { id: 'edge-exec-risk', source: 'node-exec-1', target: 'node-risk-1' }
  );

  return { nodes, edges };
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const firstStringVal = Object.values(body || {}).find((v) => typeof v === "string" && v.trim().length > 0);
    const strategyText = String(body?.rawText || body?.description || body?.strategyText || body?.strategy || body?.prompt || body?.text || body?.content || firstStringVal || "").trim();
    if (!strategyText) {
      return NextResponse.json({ error: 'Strategy description is required.' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      const graph = compileLocalFallbackGraph(strategyText);
      return NextResponse.json({ ...graph, mode: 'local_compiler' });
    }

    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: strategyText },
        ],
        temperature: 0.2,
      }),
    });

    if (!openaiRes.ok) {
      const graph = compileLocalFallbackGraph(strategyText);
      return NextResponse.json({ ...graph, mode: 'local_compiler_fallback' });
    }

    const completion = await openaiRes.json();
    const parsed = JSON.parse(completion.choices?.[0]?.message?.content || '{}');
    return NextResponse.json(parsed);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Extraction failed' }, { status: 500 });
  }
}

