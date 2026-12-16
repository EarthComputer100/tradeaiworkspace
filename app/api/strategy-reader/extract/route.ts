import { NextResponse } from 'next/server';
import { walletFor } from '@/lib/billing/wallet';
import {z} from 'zod';

const Graph = z.object({
 robotName:z.string().max(120).optional(),
 nodes:z.array(z.object({
   id:z.string().min(1),type:z.enum(['marketNode','indicatorNode','conditionNode','patternNode','sessionFilterNode','tradeExecutionNode','positionManagementNode','riskPortfolioNode','alertNode']),
   position:z.object({x:z.number(),y:z.number()}),data:z.record(z.string(),z.unknown())
 })).min(1).max(80),
 edges:z.array(z.object({id:z.string(),source:z.string(),target:z.string()})).max(200)
}).refine(({nodes,edges})=>{
 const ids=new Set(nodes.map(n=>n.id));
 return ids.size===nodes.length && edges.every(e=>ids.has(e.source)&&ids.has(e.target)) &&
 nodes.some(n=>n.type==='indicatorNode') && nodes.some(n=>n.type==='riskPortfolioNode') &&
 nodes.filter(n=>n.type==='riskPortfolioNode').every(({data:d})=>d.userOptInAutoClose===false && d.drawdownAction==='alert_only' &&
 typeof d.drawdownAlertPct==='number' && d.drawdownAlertPct>=1 && d.drawdownAlertPct<=15);
});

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
 return null;
 }

 const nodes: import('@xyflow/react').Node[] = [
 {
 id: 'node-market-1',
 type: 'marketNode',
 position: { x: 60, y: 140 },
 data: { label: `${symbol} (${timeframe})`, symbol, timeframe },
 },
 ];

 const edges: import('@xyflow/react').Edge[] = [];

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
 const body=await req.json().catch(()=>null);
 const text=z.string().trim().min(5).max(12000).safeParse(body?.content);
 if(!text.success || /^https?:/i.test(text.data)) return NextResponse.json({error:'Paste your strategy text, including indicator periods. Links cannot be imported.'},{status:400});
 const strategyText=text.data;
 const spend=await walletFor(body.sourceType==='youtube'?'youtube_extract':body.sourceType==='pdf'?'pdf_extract':'ai_strategy_gen');
 if (spend instanceof Response) return spend;
 const deliver=async (value:unknown,mode:string)=>{
 const graph=Graph.safeParse(value);
 if(!graph.success) return NextResponse.json({error:'No usable strategy found. Include an indicator and period such as EMA 20. No credits charged.'},{status:422});
 const result=await spend();
 if(result instanceof Response) return result;
 return NextResponse.json({...graph.data,mode,remainingCredits:result.remainingCredits});
 };
 const apiKey = process.env.OPENAI_API_KEY?.trim();
 if (!apiKey) {
 const graph = compileLocalFallbackGraph(strategyText);
 return await deliver(graph,'local_compiler');
 }

 const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
 method: 'POST', signal:AbortSignal.timeout(20000),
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
 return NextResponse.json({error:'Strategy Reader unavailable. No credits charged.'},{status:503});
 }

 const completion = await openaiRes.json();
 const parsed = JSON.parse(completion.choices?.[0]?.message?.content || '{}');
 return await deliver(parsed,'ai');
 } catch {
 return NextResponse.json({ error: 'Extraction failed' }, { status: 500 });
 }
}

