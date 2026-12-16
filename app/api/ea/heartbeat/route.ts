import { matchesSecret } from "@/lib/auth/telemetry";
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
 process.env.NEXT_PUBLIC_SUPABASE_URL!,
 process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
 try {
 const body = await request.json();
 const strategyId = String(body?.strategyId ?? '');
 const secret = String(body?.secret ?? '');

 if (!strategyId || !secret) {
 return NextResponse.json({ error: 'Missing strategyId or secret' }, { status: 400 });
 }

 // 1. Authenticate EA instance via per-strategy webhook secret
 const { data: monitor, error: lookupError } = await supabaseAdmin
 .from('ea_heartbeats')
 .select('strategy_id, user_id, webhook_secret')
 .eq('strategy_id', strategyId)
 .single();

 if (lookupError || !monitor?.user_id || !matchesSecret(monitor.webhook_secret,secret)) {
 return NextResponse.json({ error: 'Invalid EA credentials' }, { status: 401 });
 }

 const currentEquity = Number(body?.equity ?? 0);
 const peakEquity = Number(body?.peakEquity ?? currentEquity);
 const drawdownPct = Number(body?.drawdownPct ?? 0);
 const openPositions = Number(body?.openPositions ?? 0);
 const lastErrorCode = Number(body?.lastErrorCode ?? 0);
 const brokerSymbol = String(body?.symbol ?? '');

 // 2. Update live EA heartbeat state
 const { error: updateError, data: saved } = await supabaseAdmin
 .from('ea_heartbeats')
 .update({
 broker_symbol: brokerSymbol,
 current_equity: currentEquity,
 peak_equity: peakEquity,
 current_drawdown_pct: drawdownPct,
 open_positions_count: openPositions,
 last_error_code: lastErrorCode,
 last_heartbeat_at: new Date().toISOString(),
 })
 .eq('strategy_id', strategyId).eq('user_id',monitor.user_id).select('strategy_id').maybeSingle();
 if (updateError || !saved) return NextResponse.json({error:'Telemetry unavailable'}, {status:503});

 // 3. Check user's 1%–15% drawdown alert threshold
 const { data: strategy } = await supabaseAdmin
 .from('strategies')
 .select('robot_name, drawdown_guardrail')
 .eq('id', strategyId)
 .single();

 const guardrail = strategy?.drawdown_guardrail as {
 alert_threshold_pct?: number;
 notify_email?: boolean;
 notify_push?: boolean;
 } | null;

 const threshold = Math.min(15, Math.max(1, Number(guardrail?.alert_threshold_pct ?? 5)));
 let alertTriggered = false;

 if (drawdownPct >= threshold) {
 alertTriggered = true;
 // Dispatch Push / Email notification via configured provider (e.g., Resend / Web Push)
 // Trades remain open under user control unless user opted into local EA auto-close
 }

 return NextResponse.json({
 ok: true,
 alertTriggered,
 thresholdPct: threshold,
 });
 } catch {
 return NextResponse.json({ error: 'Malformed heartbeat payload' }, { status: 400 });
 }
}