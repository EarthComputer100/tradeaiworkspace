import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { STRIPE_PRICE_TO_TIER } from '@/lib/billing/tier-grants';

function getStripe() { return new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
  apiVersion: '2026-10-28.endive',
}); }

// Service-role client bypasses RLS to update user_workspaces & append credit_ledger
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid signature';
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      // 1. Handles both Card Subscriptions & Thai PromptPay One-Time Credit Top-Ups
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.user_id;
        if (!userId) break;

        // Case A: PromptPay / One-Time Workspace Credit Top-Up Pack
        if (session.mode === 'payment' && session.metadata?.credit_pack_amount) {
          const creditsToAdd = parseInt(session.metadata.credit_pack_amount, 10);
          const amountPaidUsd = Number(session.metadata.amount_usd ?? (session.amount_total ?? 0) / 100);

          const { data: ws } = await supabaseAdmin
            .from('user_workspaces')
            .select('credits_balance')
            .eq('user_id', userId)
            .single();

          const currentBalance = ws?.credits_balance ?? 0;

          await supabaseAdmin
            .from('user_workspaces')
            .upsert({
              user_id: userId,
              credits_balance: currentBalance + creditsToAdd,
              updated_at: new Date().toISOString(),
            });

          await supabaseAdmin.from('credit_ledger').insert({
            user_id: userId,
            action_type: 'credit_topup',
            credits_delta: creditsToAdd,
            estimated_compute_cost_usd: 0,
            metadata: {
              stripe_session_id: session.id,
              payment_method_types: session.payment_method_types, // e.g., ['promptpay']
              amount_usd: amountPaidUsd,
            },
          });
        }

        // Case B: New Recurring Subscription ($9 / $29 / $49 / $99)
        if (session.mode === 'subscription' && session.subscription) {
          const subscription = await getStripe().subscriptions.retrieve(session.subscription as string);
          const priceId = subscription.items.data[0]?.price.id;
          const grant = STRIPE_PRICE_TO_TIER[priceId];

          if (grant) {
            await applySubscriptionGrant(userId, grant.planTier, grant.monthlyCredits, subscription.id);
          }
        }
        break;
      }

      // 2. Handles Monthly Subscription Renewals
      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.billing_reason !== 'subscription_cycle' || !(invoice as any).subscription) break;

        const subscription = await getStripe().subscriptions.retrieve((invoice as any).subscription as string);
        const userId = subscription.metadata?.user_id;
        const priceId = subscription.items.data[0]?.price.id;
        const grant = STRIPE_PRICE_TO_TIER[priceId];

        if (userId && grant) {
          await applySubscriptionGrant(userId, grant.planTier, grant.monthlyCredits, subscription.id);
        }
        break;
      }

      // 3. Handles Subscription Cancellation -> Downgrade to Free Tier
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.user_id;
        if (!userId) break;

        await supabaseAdmin
          .from('user_workspaces')
          .update({
            plan_tier: 'free',
            monthly_credit_allowance: 25,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', userId);
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook handler failure';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function applySubscriptionGrant(
  userId: string,
  planTier: string,
  monthlyCredits: number,
  subscriptionId: string
) {
  const { data: ws } = await supabaseAdmin
    .from('user_workspaces')
    .select('credits_balance')
    .eq('user_id', userId)
    .single();

  const existingCredits = ws?.credits_balance ?? 0;

  await supabaseAdmin.from('user_workspaces').upsert({
    user_id: userId,
    plan_tier: planTier,
    credits_balance: existingCredits + monthlyCredits,
    monthly_credit_allowance: monthlyCredits,
    billing_cycle_reset_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  });

  await supabaseAdmin.from('credit_ledger').insert({
    user_id: userId,
    action_type: 'monthly_grant',
    credits_delta: monthlyCredits,
    estimated_compute_cost_usd: 0,
    metadata: {
      plan_tier: planTier,
      stripe_subscription_id: subscriptionId,
    },
  });
}
