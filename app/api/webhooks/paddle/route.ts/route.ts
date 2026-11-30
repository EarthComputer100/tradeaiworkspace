import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function verifyPaddleSignature(rawBody: string, signatureHeader: string | null, secret: string): boolean {
  if (!signatureHeader) return false;
  const parts = Object.fromEntries(signatureHeader.split(';').map((p) => p.split('=')));
  const ts = parts['ts'];
  const h1 = parts['h1'];
  if (!ts || !h1) return false;

  const payload = `${ts}:${rawBody}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(h1), Buffer.from(expected));
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('paddle-signature');

  if (!verifyPaddleSignature(rawBody, signature, process.env.PADDLE_WEBHOOK_SECRET!)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  const { event_id, event_type, data } = event;

  // 1. Idempotency check
  const { error: dupError } = await supabaseAdmin
    .from('paddle_webhook_events')
    .insert({ event_id, event_type });

  if (dupError) {
    // Already processed
    return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
  }

  const userId: string | undefined = data?.custom_data?.user_id;

  // 2. Handle paid transactions (both subscription renewals and one-time top-ups)
  if (event_type === 'transaction.completed' && userId) {
    const lineItem = data.items?.[0];
    const priceMeta = lineItem?.price?.custom_data ?? {};

    if (priceMeta.billing_type === 'subscription') {
      await supabaseAdmin.from('user_entitlements').upsert({
        user_id: userId,
        paddle_customer_id: data.customer_id,
        paddle_subscription_id: data.subscription_id,
        plan_tier: priceMeta.plan_tier,
        subscription_status: 'active',
        monthly_credits: Number(priceMeta.monthly_credits ?? 0),
        max_projects: Number(priceMeta.max_projects ?? 10),
        current_period_end: data.billing_period?.ends_at ?? null,
        updated_at: new Date().toISOString(),
      });
    } else if (priceMeta.billing_type === 'one_time') {
      const bonusToAdd = Number(priceMeta.bonus_credits ?? 0);
      const { data: current } = await supabaseAdmin
        .from('user_entitlements')
        .select('bonus_credits')
        .eq('user_id', userId)
        .single();

      await supabaseAdmin.from('user_entitlements').upsert({
        user_id: userId,
        paddle_customer_id: data.customer_id,
        bonus_credits: (current?.bonus_credits ?? 0) + bonusToAdd,
        updated_at: new Date().toISOString(),
      });
    }
  }

  // 3. Handle subscription cancellation / downgrade at period end
  if (event_type === 'subscription.canceled') {
    await supabaseAdmin
      .from('user_entitlements')
      .update({
        plan_tier: 'free',
        subscription_status: 'canceled',
        monthly_credits: 0,
        max_projects: 2,
        updated_at: new Date().toISOString(),
      })
      .eq('paddle_subscription_id', data.id);
  }

  return NextResponse.json({ received: true }, { status: 200 });
}